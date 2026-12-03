import { authorizeAdmin } from "@/lib/assistant/auth";
import {
  listQualifiedLeads,
  recordAuditLog,
  updateQualifiedLead,
} from "@/lib/assistant/store";

export async function GET(request: Request) {
  const auth = authorizeAdmin(request, "leads:read");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const priority = url.searchParams.get("priority") ?? "";
  const stage = url.searchParams.get("pipelineStage") ?? "";

  let leads = await listQualifiedLeads();
  if (priority) leads = leads.filter((l) => l.priority === priority);
  if (stage) leads = leads.filter((l) => l.pipelineStage === stage);

  return Response.json({ ok: true, leads }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: Request) {
  const auth = authorizeAdmin(request, "leads:write");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  if (!id) {
    return Response.json({ ok: false, message: "معرف العميل مطلوب." }, { status: 400 });
  }

  const updated = await updateQualifiedLead(id, {
    priority: body.priority,
    pipelineStage: body.pipelineStage,
    assignedTo: typeof body.assignedTo === "string" ? body.assignedTo.slice(0, 80) : undefined,
    meetingStatus: body.meetingStatus,
  });

  if (!updated) {
    return Response.json({ ok: false, message: "السجل غير موجود." }, { status: 404 });
  }

  await recordAuditLog(auth.session.actor, auth.session.role, "lead_updated", id);
  return Response.json({ ok: true, lead: updated }, { headers: { "Cache-Control": "no-store" } });
}
