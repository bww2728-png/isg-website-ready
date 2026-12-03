import {
  buildLogoutCookie,
  buildSessionCookie,
  createSessionToken,
  extractSessionFromRequest,
  isAdminAuthConfigured,
  verifyAdminPassword,
} from "@/lib/assistant/auth";
import { listStaff, recordAuditLog } from "@/lib/assistant/store";
import type { StaffRole } from "@/lib/assistant/types";

export async function GET(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  if (!isAdminAuthConfigured()) {
    return Response.json(
      {
        ok: true,
        configured: false,
        demoMode: true,
        authenticated: true,
        session: {
          actor: "معاينة تجريبية",
          role: "system_admin",
          exp: Date.now() + 8 * 60 * 60 * 1000,
        },
      },
      { headers },
    );
  }
  const session = extractSessionFromRequest(request);
  return Response.json(
    { ok: true, configured: true, authenticated: Boolean(session), session },
    { headers },
  );
}

export async function POST(request: Request) {
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (!isAdminAuthConfigured()) {
    return Response.json(
      {
        ok: false,
        configured: false,
        message: "يلزم ضبط ADMIN_PASSWORD و ADMIN_SESSION_SECRET في متغيرات البيئة.",
      },
      { status: 503, headers },
    );
  }

  const body = await request.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!verifyAdminPassword(password)) {
    await recordAuditLog(email || "unknown", "system", "admin_login_failed", "auth");
    return Response.json({ ok: false, message: "بيانات الدخول غير صحيحة." }, { status: 401, headers });
  }

  let actor = "مدير النظام";
  let role: StaffRole = "system_admin";
  if (email) {
    const staff = await listStaff();
    const matched = staff.find((s) => s.email.toLowerCase() === email && s.active);
    if (matched) {
      actor = matched.name;
      role = matched.role;
    }
  }

  const token = createSessionToken(actor, role);
  if (!token) {
    return Response.json({ ok: false, message: "تعذر إنشاء الجلسة." }, { status: 500, headers });
  }

  await recordAuditLog(actor, role, "admin_login", "auth");
  headers["Set-Cookie"] = buildSessionCookie(token);
  return Response.json({ ok: true, actor, role }, { headers });
}

export async function DELETE(request: Request) {
  const session = extractSessionFromRequest(request);
  if (session) {
    await recordAuditLog(session.actor, session.role, "admin_logout", "auth");
  }
  return Response.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store", "Set-Cookie": buildLogoutCookie() } },
  );
}
