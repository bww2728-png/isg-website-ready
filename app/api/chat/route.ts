import { randomUUID } from "node:crypto";
import {
  respondWithContext,
  initialChatState,
  type ChatClientState,
} from "@/lib/assistant/engine";
import {
  appendMessage,
  getPersonalityConfig,
  hasProcessedRequest,
  listKnowledgeDocuments,
  markProcessedRequest,
  recordAuditLog,
  recordUnansweredQuestion,
  saveQualifiedLead,
  upsertConversation,
} from "@/lib/assistant/store";
import type { ExplanationDepth, Language } from "@/lib/assistant/types";

type Bucket = { count: number; resetAt: number };

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 30;
const MAX_BODY_BYTES = 12_288;

const buckets = new Map<string, Bucket>();

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const cf = request.headers.get("cf-connecting-ip");
  if (cf) return cf;
  return request.headers.get("x-real-ip") ?? "unknown";
}

function rateLimited(key: string): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  bucket.count += 1;
  return bucket.count > MAX_REQUESTS;
}

function parseState(raw: unknown): ChatClientState {
  if (!raw || typeof raw !== "object") return initialChatState;
  const s = raw as Partial<ChatClientState>;
  const lead = s.lead && typeof s.lead === "object" ? s.lead : { step: "idle" as const };
  const triage = s.triage && typeof s.triage === "object" ? s.triage : { step: "idle" as const };
  const allowedSteps = ["idle", "name", "email", "stage", "consent"] as const;
  const allowedTriageSteps = ["idle", "stage", "challenge"] as const;
  const step = allowedSteps.includes(lead.step as never) ? lead.step : "idle";
  const triageStep = allowedTriageSteps.includes(triage.step as never) ? triage.step : "idle";
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : undefined);
  const topicsHistory = Array.isArray(s.topicsHistory)
    ? s.topicsHistory.filter((t): t is string => typeof t === "string").slice(-6).map((t) => t.slice(0, 100))
    : undefined;
  const language: Language = s.language === "en" ? "en" : "ar";
  const depth: ExplanationDepth =
    s.depth === "brief" || s.depth === "detailed" ? s.depth : "standard";

  return {
    language,
    depth,
    lastTopic: str(s.lastTopic, 120),
    topicsHistory,
    triage: {
      step: triageStep as NonNullable<ChatClientState["triage"]>["step"],
      stage: str(triage.stage, 80),
    },
    lead: {
      step: step as ChatClientState["lead"]["step"],
      name: str(lead.name, 80),
      email: str(lead.email, 120),
      stage: str(lead.stage, 80),
      preferredChannel: lead.preferredChannel,
      preferredSlot: str(lead.preferredSlot, 80),
    },
  };
}

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const startedAt = Date.now();

  if (rateLimited(clientKey(request))) {
    return Response.json(
      { ok: false, message: "عدد الرسائل كبير جداً، يرجى المحاولة بعد دقيقة." },
      { status: 429, headers },
    );
  }

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) {
    return Response.json({ ok: false, message: "الرسالة كبيرة جداً." }, { status: 413, headers });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ ok: false, message: "طلب غير صالح." }, { status: 400, headers });
  }

  const requestKey = typeof body.requestId === "string" ? body.requestId.slice(0, 80) : null;
  if (requestKey && hasProcessedRequest(requestKey)) {
    return Response.json({ ok: false, duplicate: true, message: "تمت معالجة هذه الرسالة مسبقاً." }, { status: 409, headers });
  }
  if (requestKey) markProcessedRequest(requestKey);

  const message = typeof body.message === "string" ? body.message : "";
  const state = parseState(body.state);
  const sessionId = typeof body.sessionId === "string" && body.sessionId.trim()
    ? body.sessionId.trim().slice(0, 80)
    : randomUUID();
  const currentPath = typeof body.currentPath === "string" ? body.currentPath.slice(0, 120) : undefined;
  const trafficSource = typeof body.trafficSource === "string" ? body.trafficSource.slice(0, 80) : undefined;
  const depthOverride: ExplanationDepth | undefined =
    body.depth === "brief" || body.depth === "detailed" || body.depth === "standard"
      ? body.depth
      : undefined;
  const langOverride: Language | undefined =
    body.language === "ar" || body.language === "en" ? body.language : undefined;

  const [extraKnowledge, personality] = await Promise.all([
    listKnowledgeDocuments(),
    getPersonalityConfig(),
  ]);

  const result = respondWithContext(message, state, {
    currentPath,
    depth: depthOverride,
    language: langOverride,
    extraKnowledge,
    personality,
  });
  const responseTimeMs = Math.max(1, Date.now() - startedAt);

  const conv = await upsertConversation(sessionId, {
    language: result.language,
    currentPath,
    trafficSource,
    topic: result.state.lastTopic,
    status: result.handoffRequested ? "handoff_requested" : "active",
    requiresFollowUp: Boolean(result.handoffRequested || result.abstained),
    summary: result.handoffSummary,
    handoffReason: result.handoffRequested ? "طلب تحويل بشري من الزائر" : undefined,
    visitorName: result.state.lead.name ?? result.submit?.name,
  });

  if (message.trim()) {
    await appendMessage(conv.id, {
      sender: "user",
      content: message.slice(0, 1000),
      language: result.language,
    });
  }

  const assistantMsg = await appendMessage(conv.id, {
    sender: "assistant",
    content: result.paragraphs.join("\n"),
    language: result.language,
    topic: result.state.lastTopic,
    sourceRef: result.sourceRef,
    abstained: result.abstained,
    responseTimeMs,
  });

  if (result.abstained && message.trim()) {
    await recordUnansweredQuestion(
      message.trim(),
      result.language,
      result.abstainReason ?? "out_of_scope",
      conv.id,
    );
  }

  if (result.securityBlocked) {
    await recordAuditLog("visitor", "system", "security_injection_blocked", conv.id, message.slice(0, 120));
  }

  if (result.submit) {
    await saveQualifiedLead({
      conversationId: conv.id,
      name: result.submit.name,
      email: result.submit.email,
      stage: result.submit.stage,
      challenge: result.submit.challenge,
      recommendedService: result.submit.recommendedService,
      priority: result.submit.priority ?? "initial",
      pipelineStage: result.submit.preferredChannel === "virtual_meeting" ? "meeting_requested" : "new",
      preferredChannel: result.submit.preferredChannel,
      preferredSlot: result.submit.preferredSlot,
      meetingStatus: result.submit.preferredChannel === "virtual_meeting" ? "pending_confirmation" : "none",
      summary: result.handoffSummary ?? result.submit.challenge,
    });
  }

  return Response.json(
    {
      ok: true,
      ...result,
      conversationId: conv.id,
      messageId: assistantMsg.id,
      sessionId,
      responseTimeMs,
    },
    { headers },
  );
}
