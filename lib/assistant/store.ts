/**
 * طبقة التخزين الموحدة لمنظومة المساعد الذكي ولوحة الإدارة.
 * تستخدم PostgreSQL عبر getPool() عند ضبط DATABASE_URL، وتعمل بذاكرة محلية نظيفة
 * في بيئات الاختبار أو عند غياب القاعدة — دون أي بيانات وهمية أو أرقام تجريبية.
 */
import { randomUUID } from "node:crypto";
import { getPool, isDbConfigured } from "@/lib/db";
import type {
  AnalyticsSnapshot,
  AuditLogEntry,
  ChatMessageRecord,
  ConversationRecord,
  FeedbackRecord,
  KnowledgeDocument,
  KnowledgeVersionRecord,
  PersonalityConfig,
  QualifiedLeadRecord,
  StaffMember,
  StaffRole,
  UnansweredQuestion,
} from "./types";

const DEFAULT_PERSONALITY: PersonalityConfig = {
  assistantNameAr: "مساعد ISG الاستشاري",
  assistantNameEn: "ISG Advisory Assistant",
  greetingAr:
    "أهلاً بك. أنا مساعد ISG الاستشاري — أجيبك من المصادر الرسمية المعتمدة للشركة بالعربية أو الإنجليزية دون تخمين.",
  greetingEn:
    "Welcome. I am the ISG Advisory Assistant — I answer exclusively from ISG's approved official profile and services in Arabic or English, without guessing.",
  toneDescription: "لغة تنفيذية مهنية تعكس الثقة، دقيقة ومسؤولة وبلا حشو.",
  supportedLanguages: ["ar", "en"],
  allowedTopicsScope:
    "الاستشارات المالية، إعادة الهيكلة، التدريب المؤسسي، الجاهزية الاستثمارية، الرقابة الداخلية، القطاعات، الخبرات، القيادة، والتواصل.",
  handoffTriggers: [
    "طلب العميل التحدث مع مستشار أو موظف بشري",
    "طلب تقييم أصول مرخّص أو استشارة قانونية متخصصة",
    "وجود فجوة معلوماتية أو سؤال خارج نطاق المعرفة المعتمدة",
  ],
  proactiveNextStep: true,
  retentionDays: 180,
  updatedAt: new Date(0).toISOString(),
};

type MemoryStore = {
  conversations: Map<string, ConversationRecord>;
  messages: Map<string, ChatMessageRecord[]>;
  leads: Map<string, QualifiedLeadRecord>;
  knowledge: Map<string, KnowledgeDocument>;
  knowledgeVersions: KnowledgeVersionRecord[];
  unanswered: Map<string, UnansweredQuestion>;
  feedback: FeedbackRecord[];
  personality: PersonalityConfig;
  staff: Map<string, StaffMember>;
  auditLogs: AuditLogEntry[];
  processedRequestKeys: Set<string>;
};

declare global {
  var __ISG_ASSISTANT_STORE__: MemoryStore | undefined;
}

function getMem(): MemoryStore {
  if (!global.__ISG_ASSISTANT_STORE__) {
    global.__ISG_ASSISTANT_STORE__ = {
      conversations: new Map(),
      messages: new Map(),
      leads: new Map(),
      knowledge: new Map(),
      knowledgeVersions: [],
      unanswered: new Map(),
      feedback: [],
      personality: { ...DEFAULT_PERSONALITY, updatedAt: new Date().toISOString() },
      staff: new Map(),
      auditLogs: [],
      processedRequestKeys: new Set(),
    };
  }
  return global.__ISG_ASSISTANT_STORE__;
}

let tablesEnsured = false;

async function ensurePgTables(): Promise<boolean> {
  const pool = getPool();
  if (!pool) return false;
  if (tablesEnsured) return true;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS assistant_kv (
        bucket TEXT NOT NULL,
        id TEXT NOT NULL,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        PRIMARY KEY (bucket, id)
      );
      CREATE INDEX IF NOT EXISTS idx_assistant_kv_bucket ON assistant_kv (bucket);
    `);
    tablesEnsured = true;
    return true;
  } catch (err) {
    console.error("[ISG] ensurePgTables failed:", err);
    return false;
  }
}

async function pgPut(bucket: string, id: string, payload: unknown): Promise<void> {
  if (!isDbConfigured()) return;
  const ok = await ensurePgTables();
  if (!ok) return;
  const pool = getPool();
  if (!pool) return;
  try {
    await pool.query(
      `INSERT INTO assistant_kv (bucket, id, payload, updated_at)
       VALUES ($1, $2, $3::jsonb, now())
       ON CONFLICT (bucket, id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = now()`,
      [bucket, id, JSON.stringify(payload)],
    );
  } catch (err) {
    console.error(`[ISG] pgPut(${bucket}, ${id}) failed:`, err);
  }
}

async function pgDelete(bucket: string, id: string): Promise<void> {
  if (!isDbConfigured()) return;
  const ok = await ensurePgTables();
  if (!ok) return;
  const pool = getPool();
  if (!pool) return;
  try {
    await pool.query(`DELETE FROM assistant_kv WHERE bucket = $1 AND id = $2`, [bucket, id]);
  } catch (err) {
    console.error(`[ISG] pgDelete(${bucket}, ${id}) failed:`, err);
  }
}

async function pgList<T>(bucket: string): Promise<T[] | null> {
  if (!isDbConfigured()) return null;
  const ok = await ensurePgTables();
  if (!ok) return null;
  const pool = getPool();
  if (!pool) return null;
  try {
    const res = await pool.query(`SELECT payload FROM assistant_kv WHERE bucket = $1 ORDER BY updated_at DESC`, [
      bucket,
    ]);
    return res.rows.map((r) => r.payload as T);
  } catch (err) {
    console.error(`[ISG] pgList(${bucket}) failed:`, err);
    return null;
  }
}

export async function recordAuditLog(
  actor: string,
  role: StaffRole | "system",
  action: string,
  target: string,
  detail?: string,
): Promise<AuditLogEntry> {
  const entry: AuditLogEntry = {
    id: randomUUID(),
    actor,
    role,
    action,
    target,
    detail,
    createdAt: new Date().toISOString(),
  };
  const mem = getMem();
  mem.auditLogs.unshift(entry);
  if (mem.auditLogs.length > 500) mem.auditLogs.length = 500;
  await pgPut("audit", entry.id, entry);
  return entry;
}

export async function listAuditLogs(): Promise<AuditLogEntry[]> {
  const pg = await pgList<AuditLogEntry>("audit");
  if (pg) return pg;
  return [...getMem().auditLogs];
}

// ---------- Idempotency ----------
export function hasProcessedRequest(key: string): boolean {
  return getMem().processedRequestKeys.has(key);
}

export function markProcessedRequest(key: string): void {
  const mem = getMem();
  mem.processedRequestKeys.add(key);
  if (mem.processedRequestKeys.size > 2000) {
    const first = mem.processedRequestKeys.values().next().value;
    if (first) mem.processedRequestKeys.delete(first);
  }
}

// ---------- Conversations & Messages ----------
export async function upsertConversation(
  sessionId: string,
  patch: Partial<ConversationRecord>,
): Promise<ConversationRecord> {
  const mem = getMem();
  const now = new Date().toISOString();
  let existing = [...mem.conversations.values()].find((c) => c.sessionId === sessionId);
  if (!existing && isDbConfigured()) {
    const pgConvs = await pgList<ConversationRecord>("conversations");
    if (pgConvs) existing = pgConvs.find((c) => c.sessionId === sessionId);
  }

  const record: ConversationRecord = existing
    ? { ...existing, ...patch, updatedAt: now }
    : {
        id: randomUUID(),
        sessionId,
        language: patch.language ?? "ar",
        status: patch.status ?? "active",
        requiresFollowUp: patch.requiresFollowUp ?? false,
        notes: [],
        messageCount: 0,
        createdAt: now,
        updatedAt: now,
        ...patch,
      };

  mem.conversations.set(record.id, record);
  await pgPut("conversations", record.id, record);
  return record;
}

export async function appendMessage(
  conversationId: string,
  msg: Omit<ChatMessageRecord, "id" | "conversationId" | "createdAt">,
): Promise<ChatMessageRecord> {
  const mem = getMem();
  const record: ChatMessageRecord = {
    id: randomUUID(),
    conversationId,
    createdAt: new Date().toISOString(),
    ...msg,
  };
  const list = mem.messages.get(conversationId) ?? [];
  list.push(record);
  mem.messages.set(conversationId, list);

  const conv = mem.conversations.get(conversationId);
  if (conv) {
    conv.messageCount = list.length;
    conv.updatedAt = record.createdAt;
    if (msg.topic) conv.topic = msg.topic;
    await pgPut("conversations", conv.id, conv);
  }
  await pgPut("messages", record.id, record);
  return record;
}

export async function listConversations(): Promise<ConversationRecord[]> {
  const pg = await pgList<ConversationRecord>("conversations");
  if (pg) return pg;
  return [...getMem().conversations.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getConversationMessages(conversationId: string): Promise<ChatMessageRecord[]> {
  const pg = await pgList<ChatMessageRecord>("messages");
  if (pg) {
    return pg
      .filter((m) => m.conversationId === conversationId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }
  return [...(getMem().messages.get(conversationId) ?? [])];
}

export async function updateConversationAdmin(
  id: string,
  updates: {
    status?: ConversationRecord["status"];
    assignedTo?: string;
    requiresFollowUp?: boolean;
    note?: { author: string; text: string };
  },
): Promise<ConversationRecord | null> {
  const mem = getMem();
  let conv = mem.conversations.get(id);
  if (!conv) {
    const all = await listConversations();
    conv = all.find((c) => c.id === id);
  }
  if (!conv) return null;

  const updated: ConversationRecord = {
    ...conv,
    status: updates.status ?? conv.status,
    assignedTo: updates.assignedTo !== undefined ? updates.assignedTo : conv.assignedTo,
    requiresFollowUp:
      updates.requiresFollowUp !== undefined ? updates.requiresFollowUp : conv.requiresFollowUp,
    notes: updates.note
      ? [
          ...conv.notes,
          {
            id: randomUUID(),
            author: updates.note.author,
            text: updates.note.text,
            createdAt: new Date().toISOString(),
          },
        ]
      : conv.notes,
    updatedAt: new Date().toISOString(),
  };

  mem.conversations.set(updated.id, updated);
  await pgPut("conversations", updated.id, updated);
  return updated;
}

// ---------- Qualified Leads & Meetings ----------
export async function saveQualifiedLead(
  input: Omit<QualifiedLeadRecord, "id" | "createdAt" | "updatedAt">,
): Promise<QualifiedLeadRecord> {
  const mem = getMem();
  const existingLeads = await listQualifiedLeads();
  const dup = existingLeads.find(
    (l) =>
      l.email.toLowerCase() === input.email.toLowerCase() &&
      l.conversationId &&
      l.conversationId === input.conversationId &&
      Date.now() - new Date(l.createdAt).getTime() < 60_000,
  );
  if (dup) return dup;
  const now = new Date().toISOString();
  const record: QualifiedLeadRecord = {
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
    ...input,
  };
  mem.leads.set(record.id, record);
  await pgPut("leads", record.id, record);
  return record;
}

export async function listQualifiedLeads(): Promise<QualifiedLeadRecord[]> {
  const pg = await pgList<QualifiedLeadRecord>("leads");
  if (pg) return pg;
  return [...getMem().leads.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateQualifiedLead(
  id: string,
  patch: Partial<
    Pick<QualifiedLeadRecord, "priority" | "pipelineStage" | "assignedTo" | "meetingStatus">
  >,
): Promise<QualifiedLeadRecord | null> {
  const mem = getMem();
  let lead = mem.leads.get(id);
  if (!lead) {
    const all = await listQualifiedLeads();
    lead = all.find((l) => l.id === id);
  }
  if (!lead) return null;
  const updated: QualifiedLeadRecord = {
    ...lead,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  mem.leads.set(updated.id, updated);
  await pgPut("leads", updated.id, updated);
  return updated;
}

// ---------- Knowledge Documents & Versioning ----------
export async function listKnowledgeDocuments(): Promise<KnowledgeDocument[]> {
  const pg = await pgList<KnowledgeDocument>("knowledge");
  if (pg) return pg;
  return [...getMem().knowledge.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function saveKnowledgeDocument(
  doc: Omit<KnowledgeDocument, "id" | "createdAt" | "updatedAt"> & { id?: string },
  actor: string,
): Promise<KnowledgeDocument> {
  const mem = getMem();
  const now = new Date().toISOString();
  let existing = doc.id ? mem.knowledge.get(doc.id) : undefined;
  if (!existing && doc.id) {
    const allDocs = await listKnowledgeDocuments();
    existing = allDocs.find((d) => d.id === doc.id);
  }
  if (existing) {
    const ver: KnowledgeVersionRecord = {
      id: randomUUID(),
      documentId: existing.id,
      version: existing.version,
      snapshot: existing,
      savedAt: now,
      savedBy: actor,
    };
    mem.knowledgeVersions.unshift(ver);
    await pgPut("knowledge_versions", ver.id, ver);
  }
  const saved: KnowledgeDocument = {
    id: doc.id ?? randomUUID(),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    ...doc,
    updatedBy: actor,
  };
  mem.knowledge.set(saved.id, saved);
  await pgPut("knowledge", saved.id, saved);
  return saved;
}

export async function deleteKnowledgeDocument(id: string): Promise<boolean> {
  const mem = getMem();
  const existed = mem.knowledge.delete(id);
  await pgDelete("knowledge", id);
  return existed;
}

export async function listKnowledgeVersions(documentId?: string): Promise<KnowledgeVersionRecord[]> {
  const pg = await pgList<KnowledgeVersionRecord>("knowledge_versions");
  const list = pg ?? getMem().knowledgeVersions;
  return documentId ? list.filter((v) => v.documentId === documentId) : list;
}

export async function restoreKnowledgeVersion(versionId: string, actor: string): Promise<KnowledgeDocument | null> {
  const versions = await listKnowledgeVersions();
  const found = versions.find((v) => v.id === versionId);
  if (!found) return null;
  return saveKnowledgeDocument(
    {
      ...found.snapshot,
      id: found.documentId,
      version: `${found.version}-restored`,
    },
    actor,
  );
}

/** يكتشف المستندات المتعارضة في العنوان أو القديمة مقارنة بسنة الإصدار الحالية. */
export function detectKnowledgeConflicts(docs: KnowledgeDocument[]): {
  conflicts: { title: string; docIds: string[]; reason: string }[];
  outdated: KnowledgeDocument[];
} {
  const byTitle = new Map<string, KnowledgeDocument[]>();
  const currentYear = new Date().getFullYear();
  const outdated: KnowledgeDocument[] = [];

  for (const d of docs) {
    const key = d.title.trim().toLowerCase();
    byTitle.set(key, [...(byTitle.get(key) ?? []), d]);
    const effYear = Number(d.effectiveDate.slice(0, 4));
    if (Number.isFinite(effYear) && effYear > 0 && effYear < currentYear) {
      outdated.push(d);
    }
  }

  const conflicts: { title: string; docIds: string[]; reason: string }[] = [];
  for (const [title, group] of byTitle) {
    if (group.length > 1) {
      conflicts.push({
        title,
        docIds: group.map((g) => g.id),
        reason: "تعدد مستندات بالعنوان نفسه مع اختلاف الإصدار أو المحتوى.",
      });
    }
  }
  return { conflicts, outdated };
}

// ---------- Unanswered Questions ----------
export async function recordUnansweredQuestion(
  question: string,
  language: "ar" | "en",
  reason: UnansweredQuestion["reason"],
  conversationId?: string,
): Promise<UnansweredQuestion> {
  const mem = getMem();
  const norm = question.trim().toLowerCase();
  const now = new Date().toISOString();
  const existing = [...mem.unanswered.values()].find((u) => u.question.trim().toLowerCase() === norm);
  if (existing) {
    existing.count += 1;
    existing.lastAskedAt = now;
    await pgPut("unanswered", existing.id, existing);
    return existing;
  }
  const item: UnansweredQuestion = {
    id: randomUUID(),
    conversationId,
    question: question.slice(0, 500),
    language,
    reason,
    resolved: false,
    count: 1,
    createdAt: now,
    lastAskedAt: now,
  };
  mem.unanswered.set(item.id, item);
  await pgPut("unanswered", item.id, item);
  return item;
}

export async function listUnansweredQuestions(): Promise<UnansweredQuestion[]> {
  const pg = await pgList<UnansweredQuestion>("unanswered");
  if (pg) return pg;
  return [...getMem().unanswered.values()].sort((a, b) => b.count - a.count);
}

export async function markUnansweredResolved(id: string, resolved: boolean): Promise<UnansweredQuestion | null> {
  const mem = getMem();
  let item = mem.unanswered.get(id);
  if (!item) {
    const all = await listUnansweredQuestions();
    item = all.find((u) => u.id === id);
  }
  if (!item) return null;
  item.resolved = resolved;
  mem.unanswered.set(item.id, item);
  await pgPut("unanswered", item.id, item);
  return item;
}

// ---------- Feedback ----------
export async function recordFeedback(input: Omit<FeedbackRecord, "id" | "createdAt">): Promise<FeedbackRecord> {
  const mem = getMem();
  const rec: FeedbackRecord = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    ...input,
  };
  mem.feedback.unshift(rec);
  await pgPut("feedback", rec.id, rec);
  return rec;
}

export async function listFeedback(): Promise<FeedbackRecord[]> {
  const pg = await pgList<FeedbackRecord>("feedback");
  if (pg) return pg;
  return [...getMem().feedback];
}

// ---------- Personality ----------
export async function getPersonalityConfig(): Promise<PersonalityConfig> {
  const pg = await pgList<PersonalityConfig>("personality");
  if (pg && pg.length > 0) return pg[0];
  return getMem().personality;
}

export async function updatePersonalityConfig(
  patch: Partial<PersonalityConfig>,
): Promise<PersonalityConfig> {
  const current = await getPersonalityConfig();
  const updated: PersonalityConfig = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  getMem().personality = updated;
  await pgPut("personality", "active", updated);
  return updated;
}

// ---------- Staff ----------
export async function listStaff(): Promise<StaffMember[]> {
  const pg = await pgList<StaffMember>("staff");
  if (pg) return pg;
  return [...getMem().staff.values()];
}

export async function saveStaffMember(
  input: Omit<StaffMember, "id" | "createdAt"> & { id?: string },
): Promise<StaffMember> {
  const mem = getMem();
  const existing = input.id ? mem.staff.get(input.id) : undefined;
  const member: StaffMember = {
    id: input.id ?? randomUUID(),
    createdAt: existing?.createdAt ?? new Date().toISOString(),
    ...input,
  };
  mem.staff.set(member.id, member);
  await pgPut("staff", member.id, member);
  return member;
}

// ---------- Retention & Backup ----------
export async function purgeExpiredConversations(retentionDays: number): Promise<number> {
  const cutoff = Date.now() - Math.max(1, retentionDays) * 86_400_000;
  const mem = getMem();
  let removed = 0;
  for (const conv of await listConversations()) {
    if (new Date(conv.updatedAt).getTime() < cutoff) {
      mem.conversations.delete(conv.id);
      mem.messages.delete(conv.id);
      await pgDelete("conversations", conv.id);
      removed += 1;
    }
  }
  return removed;
}

export async function exportBackupSnapshot() {
  return {
    exportedAt: new Date().toISOString(),
    conversations: await listConversations(),
    leads: await listQualifiedLeads(),
    knowledge: await listKnowledgeDocuments(),
    unanswered: await listUnansweredQuestions(),
    personality: await getPersonalityConfig(),
    staff: await listStaff(),
    feedback: await listFeedback(),
  };
}

// ---------- Real Analytics (Zero Fake Data) ----------
export async function computeRealAnalytics(): Promise<AnalyticsSnapshot> {
  const [conversations, leads, unanswered, feedback, docs] = await Promise.all([
    listConversations(),
    listQualifiedLeads(),
    listUnansweredQuestions(),
    listFeedback(),
    listKnowledgeDocuments(),
  ]);

  const pgMsgs = await pgList<ChatMessageRecord>("messages");
  const allMsgs: ChatMessageRecord[] =
    pgMsgs ?? [...getMem().messages.values()].flat();

  const now = Date.now();
  const dayMs = 86_400_000;
  const totalConversations = conversations.length;
  const uniqueSessions = new Set(conversations.map((c) => c.sessionId)).size;
  const conversationsToday = conversations.filter((c) => now - new Date(c.createdAt).getTime() <= dayMs).length;
  const conversationsThisWeek = conversations.filter((c) => now - new Date(c.createdAt).getTime() <= 7 * dayMs).length;
  const conversationsThisMonth = conversations.filter((c) => now - new Date(c.createdAt).getTime() <= 30 * dayMs).length;

  const botMsgsWithTiming = allMsgs.filter((m) => m.sender === "assistant" && typeof m.responseTimeMs === "number");
  const avgResponseTimeMs =
    botMsgsWithTiming.length > 0
      ? Math.round(
          botMsgsWithTiming.reduce((sum, m) => sum + (m.responseTimeMs ?? 0), 0) / botMsgsWithTiming.length,
        )
      : 0;

  const avgMessagesPerConversation =
    totalConversations > 0
      ? Number((conversations.reduce((sum, c) => sum + c.messageCount, 0) / totalConversations).toFixed(1))
      : 0;

  const resolvedCount = conversations.filter((c) => c.status === "resolved").length;
  const handoffCount = conversations.filter((c) => c.status === "handoff_requested").length;
  const abstainedMsgs = allMsgs.filter((m) => m.sender === "assistant" && m.abstained).length;
  const totalBotMsgs = allMsgs.filter((m) => m.sender === "assistant").length;

  const avgSatisfactionRating =
    feedback.length > 0
      ? Number((feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(2))
      : 0;

  const serviceCounts = new Map<string, number>();
  for (const c of conversations) {
    if (c.topic) serviceCounts.set(c.topic, (serviceCounts.get(c.topic) ?? 0) + 1);
  }
  for (const l of leads) {
    if (l.recommendedService) {
      serviceCounts.set(l.recommendedService, (serviceCounts.get(l.recommendedService) ?? 0) + 1);
    }
  }

  const sectorCounts = new Map<string, number>();
  for (const l of leads) {
    if (l.sector) sectorCounts.set(l.sector, (sectorCounts.get(l.sector) ?? 0) + 1);
  }

  const sourceCounts = new Map<string, number>();
  for (const c of conversations) {
    const src = c.trafficSource || "direct";
    sourceCounts.set(src, (sourceCounts.get(src) ?? 0) + 1);
  }

  const meetingRequestsCount = leads.filter(
    (l) => l.meetingStatus && l.meetingStatus !== "none",
  ).length;

  const { conflicts, outdated } = detectKnowledgeConflicts(docs);

  return {
    totalConversations,
    totalUniqueVisitors: uniqueSessions,
    conversationsToday,
    conversationsThisWeek,
    conversationsThisMonth,
    avgResponseTimeMs,
    avgMessagesPerConversation,
    resolutionRatePercent: totalConversations ? Math.round((resolvedCount / totalConversations) * 100) : 0,
    handoffRatePercent: totalConversations ? Math.round((handoffCount / totalConversations) * 100) : 0,
    abstentionCount: abstainedMsgs,
    abstentionRatePercent: totalBotMsgs ? Math.round((abstainedMsgs / totalBotMsgs) * 100) : 0,
    avgSatisfactionRating,
    feedbackCount: feedback.length,
    totalLeads: leads.length,
    qualifiedHighMediumLeads: leads.filter((l) => l.priority === "high" || l.priority === "medium").length,
    meetingRequestsCount,
    meetingConversionPercent: leads.length ? Math.round((meetingRequestsCount / leads.length) * 100) : 0,
    topServices: [...serviceCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({ name, count })),
    topSectors: [...sectorCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({ name, count })),
    trafficSources: [...sourceCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([source, leadsCount]) => ({ source, leads: leadsCount })),
    topUnanswered: unanswered.filter((u) => !u.resolved).slice(0, 10),
    knowledgeConflictsCount: conflicts.length + outdated.length,
    feedbackNotes: feedback.filter((f) => f.comment).slice(0, 8).map((f) => f.comment as string),
  };
}
