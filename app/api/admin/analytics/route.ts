import { authorizeAdmin } from "@/lib/assistant/auth";
import { computeRealAnalytics } from "@/lib/assistant/store";

export async function GET(request: Request) {
  const auth = authorizeAdmin(request, "analytics:read");
  if (!auth.ok) return auth.response;

  const analytics = await computeRealAnalytics();
  return Response.json({ ok: true, analytics }, { headers: { "Cache-Control": "no-store" } });
}
