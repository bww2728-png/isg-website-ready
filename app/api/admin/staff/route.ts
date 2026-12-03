import { authorizeAdmin } from "@/lib/assistant/auth";
import {
  exportBackupSnapshot,
  getPersonalityConfig,
  listAuditLogs,
  listStaff,
  purgeExpiredConversations,
  recordAuditLog,
  saveStaffMember,
} from "@/lib/assistant/store";
import type { StaffRole } from "@/lib/assistant/types";

const VALID_ROLES: StaffRole[] = [
  "system_admin",
  "knowledge_manager",
  "leads_manager",
  "consultant",
  "analytics_viewer",
];

export async function GET(request: Request) {
  const auth = authorizeAdmin(request, "staff:manage");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  if (url.searchParams.get("backup") === "true") {
    const snapshot = await exportBackupSnapshot();
    await recordAuditLog(auth.session.actor, auth.session.role, "backup_exported", "system");
    return Response.json({ ok: true, snapshot }, { headers: { "Cache-Control": "no-store" } });
  }

  const [staff, auditLogs] = await Promise.all([listStaff(), listAuditLogs()]);
  return Response.json({ ok: true, staff, auditLogs }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const auth = authorizeAdmin(request, "staff:manage");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  if (body?.action === "purge_retention") {
    const cfg = await getPersonalityConfig();
    const removed = await purgeExpiredConversations(cfg.retentionDays);
    await recordAuditLog(auth.session.actor, auth.session.role, "retention_purge", "conversations", `removed=${removed}`);
    return Response.json({ ok: true, removed }, { headers: { "Cache-Control": "no-store" } });
  }

  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const role = VALID_ROLES.includes(body?.role) ? (body.role as StaffRole) : null;

  if (!name || !email || !role) {
    return Response.json({ ok: false, message: "الاسم والبريد والدور مطلوبة." }, { status: 400 });
  }

  const member = await saveStaffMember({
    id: typeof body.id === "string" ? body.id : undefined,
    name,
    email,
    role,
    active: body.active !== false,
  });

  await recordAuditLog(auth.session.actor, auth.session.role, "staff_saved", member.id, `${member.name} (${member.role})`);
  return Response.json({ ok: true, member }, { headers: { "Cache-Control": "no-store" } });
}
