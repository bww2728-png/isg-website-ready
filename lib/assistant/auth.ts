import { createHmac, timingSafeEqual } from "node:crypto";
import type { Permission, StaffRole } from "./types";

const COOKIE_NAME = "isg_admin_session";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 ساعات

const ROLE_PERMISSIONS: Record<StaffRole, Permission[]> = {
  system_admin: [
    "conversations:read",
    "conversations:write",
    "leads:read",
    "leads:write",
    "knowledge:read",
    "knowledge:write",
    "personality:write",
    "staff:manage",
    "analytics:read",
  ],
  knowledge_manager: [
    "conversations:read",
    "knowledge:read",
    "knowledge:write",
    "analytics:read",
  ],
  leads_manager: [
    "conversations:read",
    "conversations:write",
    "leads:read",
    "leads:write",
    "analytics:read",
  ],
  consultant: [
    "conversations:read",
    "conversations:write",
    "leads:read",
    "leads:write",
    "knowledge:read",
  ],
  analytics_viewer: ["analytics:read", "conversations:read", "leads:read"],
};

export type AdminSession = {
  actor: string;
  role: StaffRole;
  exp: number;
};

export function isAdminAuthConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_SESSION_SECRET);
}

export function hasPermission(role: StaffRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

function sign(payloadB64: string, secret: string): string {
  return createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function createSessionToken(actor: string, role: StaffRole): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) return null;
  const session: AdminSession = {
    actor,
    role,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
  const sig = sign(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || !token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expected = sign(payloadB64, secret);
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as AdminSession;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    if (!ROLE_PERMISSIONS[parsed.role]) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !candidate) return false;
  const a = Buffer.from(candidate, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function extractSessionFromRequest(request: Request): AdminSession | null {
  const cookieHeader = request.headers.get("cookie") ?? "";
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === COOKIE_NAME) {
      return verifySessionToken(decodeURIComponent(rest.join("=")));
    }
  }
  return null;
}

export function buildSessionCookie(token: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}${secure}`;
}

export function buildLogoutCookie(): string {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function authorizeAdmin(
  request: Request,
  permission: Permission,
): { ok: true; session: AdminSession } | { ok: false; response: Response } {
  if (!isAdminAuthConfigured()) {
    return {
      ok: false,
      response: Response.json(
        {
          ok: false,
          configured: false,
          message: "لوحة الإدارة تتطلب ضبط ADMIN_PASSWORD و ADMIN_SESSION_SECRET في متغيرات البيئة.",
        },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }
  const session = extractSessionFromRequest(request);
  if (!session) {
    return {
      ok: false,
      response: Response.json(
        { ok: false, message: "يلزم تسجيل الدخول للوصول إلى هذه الواجهة." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }
  if (!hasPermission(session.role, permission)) {
    return {
      ok: false,
      response: Response.json(
        { ok: false, message: "ليست لديك الصلاحية الكافية لتنفيذ هذا الإجراء." },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }
  return { ok: true, session };
}
