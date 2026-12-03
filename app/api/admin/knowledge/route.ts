import { authorizeAdmin } from "@/lib/assistant/auth";
import {
  deleteKnowledgeDocument,
  detectKnowledgeConflicts,
  listKnowledgeDocuments,
  listKnowledgeVersions,
  listUnansweredQuestions,
  markUnansweredResolved,
  recordAuditLog,
  restoreKnowledgeVersion,
  saveKnowledgeDocument,
} from "@/lib/assistant/store";

export async function GET(request: Request) {
  const auth = authorizeAdmin(request, "knowledge:read");
  if (!auth.ok) return auth.response;

  const [documents, versions, unanswered] = await Promise.all([
    listKnowledgeDocuments(),
    listKnowledgeVersions(),
    listUnansweredQuestions(),
  ]);
  const { conflicts, outdated } = detectKnowledgeConflicts(documents);

  return Response.json(
    { ok: true, documents, versions, unanswered, conflicts, outdated },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const auth = authorizeAdmin(request, "knowledge:write");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({ ok: false, message: "بيانات غير صالحة." }, { status: 400 });
  }

  if (body.action === "restore" && typeof body.versionId === "string") {
    const restored = await restoreKnowledgeVersion(body.versionId, auth.session.actor);
    if (!restored) {
      return Response.json({ ok: false, message: "الإصدار غير موجود." }, { status: 404 });
    }
    await recordAuditLog(auth.session.actor, auth.session.role, "knowledge_restored", restored.id);
    return Response.json({ ok: true, document: restored }, { headers: { "Cache-Control": "no-store" } });
  }

  if (body.action === "resolve_unanswered" && typeof body.unansweredId === "string") {
    const updated = await markUnansweredResolved(body.unansweredId, body.resolved !== false);
    if (!updated) {
      return Response.json({ ok: false, message: "السؤال غير موجود." }, { status: 404 });
    }
    await recordAuditLog(auth.session.actor, auth.session.role, "unanswered_resolved", updated.id);
    return Response.json({ ok: true, unanswered: updated }, { headers: { "Cache-Control": "no-store" } });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const contentAr = typeof body.contentAr === "string" ? body.contentAr.trim() : "";
  if (!title || !contentAr) {
    return Response.json({ ok: false, message: "العنوان والمحتوى العربي مطلوبان." }, { status: 400 });
  }

  const keywords = Array.isArray(body.keywords)
    ? body.keywords.filter((k: unknown): k is string => typeof k === "string" && k.trim().length > 0)
    : typeof body.keywords === "string"
      ? body.keywords.split(/[،,]/).map((s: string) => s.trim()).filter(Boolean)
      : [];

  const saved = await saveKnowledgeDocument(
    {
      id: typeof body.id === "string" ? body.id : undefined,
      title,
      titleEn: typeof body.titleEn === "string" ? body.titleEn.trim() : undefined,
      category: typeof body.category === "string" ? body.category.trim() : "عام",
      contentAr,
      contentEn: typeof body.contentEn === "string" ? body.contentEn.trim() : undefined,
      keywords,
      sourceRef: typeof body.sourceRef === "string" ? body.sourceRef.trim() : "مستند إداري معتمد",
      version: typeof body.version === "string" ? body.version.trim() : "1.0",
      effectiveDate: typeof body.effectiveDate === "string" ? body.effectiveDate.trim() : new Date().toISOString().slice(0, 10),
      confidentiality:
        body.confidentiality === "internal" || body.confidentiality === "confidential"
          ? body.confidentiality
          : "public",
      approved: body.approved === true,
      updatedBy: auth.session.actor,
    },
    auth.session.actor,
  );

  await recordAuditLog(auth.session.actor, auth.session.role, "knowledge_saved", saved.id, saved.title);
  return Response.json({ ok: true, document: saved }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(request: Request) {
  const auth = authorizeAdmin(request, "knowledge:write");
  if (!auth.ok) return auth.response;

  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!id) return Response.json({ ok: false, message: "المعرف مطلوب." }, { status: 400 });

  const deleted = await deleteKnowledgeDocument(id);
  await recordAuditLog(auth.session.actor, auth.session.role, "knowledge_deleted", id);
  return Response.json({ ok: deleted }, { headers: { "Cache-Control": "no-store" } });
}
