import { authorizeAdmin } from "@/lib/assistant/auth";
import {
  getPersonalityConfig,
  recordAuditLog,
  updatePersonalityConfig,
} from "@/lib/assistant/store";

export async function GET(request: Request) {
  const auth = authorizeAdmin(request, "knowledge:read");
  if (!auth.ok) return auth.response;
  const personality = await getPersonalityConfig();
  return Response.json({ ok: true, personality }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: Request) {
  const auth = authorizeAdmin(request, "personality:write");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ ok: false, message: "بيانات غير صالحة." }, { status: 400 });
  }

  const updated = await updatePersonalityConfig({
    assistantNameAr: typeof body.assistantNameAr === "string" ? body.assistantNameAr.slice(0, 80) : undefined,
    assistantNameEn: typeof body.assistantNameEn === "string" ? body.assistantNameEn.slice(0, 80) : undefined,
    greetingAr: typeof body.greetingAr === "string" ? body.greetingAr.slice(0, 400) : undefined,
    greetingEn: typeof body.greetingEn === "string" ? body.greetingEn.slice(0, 400) : undefined,
    toneDescription: typeof body.toneDescription === "string" ? body.toneDescription.slice(0, 300) : undefined,
    allowedTopicsScope: typeof body.allowedTopicsScope === "string" ? body.allowedTopicsScope.slice(0, 500) : undefined,
    proactiveNextStep: typeof body.proactiveNextStep === "boolean" ? body.proactiveNextStep : undefined,
    retentionDays: typeof body.retentionDays === "number" ? Math.max(7, Math.min(3650, body.retentionDays)) : undefined,
  });

  await recordAuditLog(auth.session.actor, auth.session.role, "personality_updated", "personality");
  return Response.json({ ok: true, personality: updated }, { headers: { "Cache-Control": "no-store" } });
}
