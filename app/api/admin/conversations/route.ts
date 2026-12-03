import { authorizeAdmin } from "@/lib/assistant/auth";
import {
  getConversationMessages,
  listConversations,
  recordAuditLog,
  updateConversationAdmin,
} from "@/lib/assistant/store";

export async function GET(request: Request) {
  const auth = authorizeAdmin(request, "conversations:read");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (id) {
    const messages = await getConversationMessages(id);
    return Response.json({ ok: true, messages }, { headers: { "Cache-Control": "no-store" } });
  }

  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const status = url.searchParams.get("status") ?? "";
  const followUp = url.searchParams.get("followUp");

  let items = await listConversations();
  if (q) {
    items = items.filter(
      (c) =>
        (c.visitorName ?? "").toLowerCase().includes(q) ||
        (c.companyName ?? "").toLowerCase().includes(q) ||
        (c.topic ?? "").toLowerCase().includes(q) ||
        (c.summary ?? "").toLowerCase().includes(q),
    );
  }
  if (status) items = items.filter((c) => c.status === status);
  if (followUp === "true") items = items.filter((c) => c.requiresFollowUp);

  return Response.json({ ok: true, conversations: items }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: Request) {
  const auth = authorizeAdmin(request, "conversations:write");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  if (!id) {
    return Response.json({ ok: false, message: "معرف المحادثة مطلوب." }, { status: 400 });
  }

  const noteText = typeof body?.note === "string" ? body.note.trim().slice(0, 500) : "";
  const updated = await updateConversationAdmin(id, {
    status: body.status,
    assignedTo: typeof body.assignedTo === "string" ? body.assignedTo.slice(0, 80) : undefined,
    requiresFollowUp: typeof body.requiresFollowUp === "boolean" ? body.requiresFollowUp : undefined,
    note: noteText ? { author: auth.session.actor, text: noteText } : undefined,
  });

  if (!updated) {
    return Response.json({ ok: false, message: "المحادثة غير موجودة." }, { status: 404 });
  }

  await recordAuditLog(auth.session.actor, auth.session.role, "conversation_updated", id);
  return Response.json({ ok: true, conversation: updated }, { headers: { "Cache-Control": "no-store" } });
}
