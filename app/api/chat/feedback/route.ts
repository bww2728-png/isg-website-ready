import { recordFeedback } from "@/lib/assistant/store";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ ok: false, message: "طلب غير صالح." }, { status: 400, headers });
  }

  const conversationId = typeof body.conversationId === "string" ? body.conversationId.slice(0, 80) : "";
  const messageId = typeof body.messageId === "string" ? body.messageId.slice(0, 80) : undefined;
  const ratingNum = Number(body.rating);
  const comment = typeof body.comment === "string" ? body.comment.trim().slice(0, 400) : undefined;

  if (!conversationId || ![1, 2, 3, 4, 5].includes(ratingNum)) {
    return Response.json({ ok: false, message: "بيانات التقييم غير مكتملة." }, { status: 400, headers });
  }

  const saved = await recordFeedback({
    conversationId,
    messageId,
    rating: ratingNum as 1 | 2 | 3 | 4 | 5,
    comment,
  });

  return Response.json({ ok: true, id: saved.id }, { headers });
}
