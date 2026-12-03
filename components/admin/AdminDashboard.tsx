"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  AnalyticsSnapshot,
  AuditLogEntry,
  ChatMessageRecord,
  ConversationRecord,
  KnowledgeDocument,
  KnowledgeVersionRecord,
  PersonalityConfig,
  QualifiedLeadRecord,
  StaffMember,
  StaffRole,
  UnansweredQuestion,
} from "@/lib/assistant/types";

type TabId = "analytics" | "conversations" | "leads" | "knowledge" | "personality" | "staff";

export function AdminDashboard() {
  const [authState, setAuthState] = useState<{
    loading: boolean;
    configured: boolean;
    demoMode?: boolean;
    authenticated: boolean;
    actor?: string;
    role?: StaffRole;
  }>({ loading: true, configured: true, authenticated: false });

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("analytics");

  const [analytics, setAnalytics] = useState<AnalyticsSnapshot | null>(null);
  const [conversations, setConversations] = useState<ConversationRecord[]>([]);
  const [convSearch, setConvSearch] = useState("");
  const [selectedConv, setSelectedConv] = useState<ConversationRecord | null>(null);
  const [convMessages, setConvMessages] = useState<ChatMessageRecord[]>([]);
  const [noteInput, setNoteInput] = useState("");
  const [assignInput, setAssignInput] = useState("");

  const [leads, setLeads] = useState<QualifiedLeadRecord[]>([]);
  const [docs, setDocs] = useState<KnowledgeDocument[]>([]);
  const [versions, setVersions] = useState<KnowledgeVersionRecord[]>([]);
  const [unanswered, setUnanswered] = useState<UnansweredQuestion[]>([]);
  const [conflicts, setConflicts] = useState<{ title: string; reason: string }[]>([]);
  const [outdated, setOutdated] = useState<KnowledgeDocument[]>([]);

  const [docForm, setDocForm] = useState({
    title: "",
    category: "خدمات",
    contentAr: "",
    contentEn: "",
    keywords: "",
    sourceRef: "مستند إداري معتمد",
    version: "1.0",
    effectiveDate: new Date().toISOString().slice(0, 10),
    confidentiality: "public" as "public" | "internal" | "confidential",
    approved: true,
  });

  const [personality, setPersonality] = useState<PersonalityConfig | null>(null);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [staffForm, setStaffForm] = useState({ name: "", email: "", role: "consultant" as StaffRole });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const checkAuth = useCallback(async () => {
    const res = await fetch("/api/admin/auth");
    const data = await res.json();
    setAuthState({
      loading: false,
      configured: Boolean(data.configured),
      demoMode: Boolean(data.demoMode),
      authenticated: Boolean(data.authenticated),
      actor: data.session?.actor,
      role: data.session?.role,
    });
  }, []);

  const loadTab = useCallback(async (activeTab: TabId) => {
    setStatusMsg(null);
    if (activeTab === "analytics") {
      const r = await fetch("/api/admin/analytics").then((x) => x.json());
      if (r.ok) setAnalytics(r.analytics);
    } else if (activeTab === "conversations") {
      const r = await fetch(`/api/admin/conversations?q=${encodeURIComponent(convSearch)}`).then((x) => x.json());
      if (r.ok) setConversations(r.conversations);
    } else if (activeTab === "leads") {
      const r = await fetch("/api/admin/leads").then((x) => x.json());
      if (r.ok) setLeads(r.leads);
    } else if (activeTab === "knowledge") {
      const r = await fetch("/api/admin/knowledge").then((x) => x.json());
      if (r.ok) {
        setDocs(r.documents);
        setVersions(r.versions);
        setUnanswered(r.unanswered);
        setConflicts(r.conflicts);
        setOutdated(r.outdated);
      }
    } else if (activeTab === "personality") {
      const r = await fetch("/api/admin/personality").then((x) => x.json());
      if (r.ok) setPersonality(r.personality);
    } else if (activeTab === "staff") {
      const r = await fetch("/api/admin/staff").then((x) => x.json());
      if (r.ok) {
        setStaff(r.staff);
        setAuditLogs(r.auditLogs);
      }
    }
  }, [convSearch]);

  useEffect(() => {
    void checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (authState.authenticated) {
      void loadTab(tab);
    }
  }, [authState.authenticated, tab, loadTab]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: loginEmail, password: loginPassword }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setAuthError(data.message ?? "تعذر تسجيل الدخول.");
      return;
    }
    setLoginPassword("");
    await checkAuth();
  };

  const openConversation = async (conv: ConversationRecord) => {
    setSelectedConv(conv);
    setAssignInput(conv.assignedTo ?? "");
    const r = await fetch(`/api/admin/conversations?id=${encodeURIComponent(conv.id)}`).then((x) => x.json());
    if (r.ok) setConvMessages(r.messages);
  };

  const saveConversationUpdate = async (patch: Record<string, unknown>) => {
    if (!selectedConv) return;
    const r = await fetch("/api/admin/conversations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selectedConv.id, ...patch }),
    }).then((x) => x.json());
    if (r.ok) {
      setSelectedConv(r.conversation);
      setNoteInput("");
      await loadTab("conversations");
    }
  };

  if (authState.loading) {
    return <div className="container" style={{ padding: "4rem 0" }}>جارٍ التحقق من الجلسة...</div>;
  }

  if (!authState.configured && !authState.demoMode) {
    return (
      <div className="container" style={{ padding: "4rem 0", maxWidth: "680px" }}>
        <div className="card accent-top">
          <h2>لوحة إدارة المساعد الذكي — يتطلب التهيئة</h2>
          <p>
            لحماية بيانات العملاء والمحادثات، تتطلب لوحة الإدارة ضبط متغيري البيئة التاليين على الخادم:
          </p>
          <ul>
            <li><code>ADMIN_PASSWORD</code> — كلمة مرور الدخول الإداري</li>
            <li><code>ADMIN_SESSION_SECRET</code> — مفتاح توقيع الجلسات</li>
          </ul>
          <p className="note">لا تُفتح اللوحة أو بيانات العملاء دون تفعيل المصادقة.</p>
        </div>
      </div>
    );
  }

  if (!authState.authenticated) {
    return (
      <div className="container" style={{ padding: "4rem 0", maxWidth: "480px" }}>
        <form className="card accent-top" onSubmit={(e) => void handleLogin(e)}>
          <h2 style={{ marginTop: 0 }}>دخول فريق ISG — لوحة المساعد</h2>
          <label className="mini-label" htmlFor="admin-email">البريد الوظيفي (اختياري لتحديد الدور)</label>
          <input
            id="admin-email"
            className="chat-input"
            style={{ width: "100%", marginBottom: "0.75rem" }}
            value={loginEmail}
            onChange={(e) => setLoginEmail(e.target.value)}
            placeholder="name@isgkw.com"
          />
          <label className="mini-label" htmlFor="admin-pass">كلمة المرور الإدارية</label>
          <input
            id="admin-pass"
            type="password"
            className="chat-input"
            style={{ width: "100%", marginBottom: "1rem" }}
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            required
          />
          {authError ? <p className="chat-error-note">{authError}</p> : null}
          <button type="submit" className="button button-primary" style={{ width: "100%" }}>
            تسجيل الدخول
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "2.5rem 0 4rem" }}>
      <div className="flex" style={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
        <div>
          <span className="eyebrow">منظومة إدارة المساعد الذكي</span>
          <h1 style={{ margin: "0.25rem 0 0" }}>لوحة التحكم والتحليلات — ISG</h1>
          <p className="note" style={{ margin: 0 }}>
            المستخدم: {authState.actor} ({authState.role})
          </p>
        </div>
        {!authState.demoMode ? (
          <button
            type="button"
            className="button button-outline"
            onClick={async () => {
              await fetch("/api/admin/auth", { method: "DELETE" });
              await checkAuth();
            }}
          >
            تسجيل الخروج
          </button>
        ) : null}
      </div>

      <div
        className="card"
        role="note"
        style={{
          marginBottom: "1.5rem",
          borderColor: "var(--gold)",
          background: "rgba(201, 169, 97, 0.08)",
        }}
      >
        <strong>عرض تجريبي للمعاينة فقط:</strong> هذه اللوحة ظاهرة ومرتبطة في القوائم العامة بشكل مؤقت
        وتجريبي فقط، وذلك لحين تأكيد توافق الموقع مع رؤية الشركة وإغلاق الوصول العام وتفعيل الضبط الأمني النهائي.
      </div>

      <div className="flex wrap gap-sm" style={{ marginBottom: "1.5rem" }}>
        {(
          [
            ["analytics", "التحليلات والتقارير"],
            ["conversations", "إدارة المحادثات"],
            ["leads", "العملاء والاجتماعات"],
            ["knowledge", "إدارة المعرفة"],
            ["personality", "شخصية المساعد"],
            ["staff", "الموظفون والتدقيق"],
          ] as [TabId, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`button ${tab === id ? "button-primary" : "button-outline"}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {statusMsg ? (
        <div className="card" style={{ marginBottom: "1rem", borderColor: "var(--gold)" }}>
          {statusMsg}
        </div>
      ) : null}

      {tab === "analytics" && analytics ? (
        <div style={{ display: "grid", gap: "1.25rem" }}>
          <p className="note" style={{ margin: 0 }}>
            جميع الأرقام التالية محسوبة مباشرة من السجلات الفعلية فقط (بدون بيانات تجريبية أو وهمية).
          </p>
          <div className="grid-4">
            <div className="card accent-top"><span className="mini-label">إجمالي المحادثات</span><h3>{analytics.totalConversations}</h3></div>
            <div className="card accent-top"><span className="mini-label">الزوار الفريدون</span><h3>{analytics.totalUniqueVisitors}</h3></div>
            <div className="card accent-top"><span className="mini-label">اليوم / الأسبوع / الشهر</span><h3>{analytics.conversationsToday} / {analytics.conversationsThisWeek} / {analytics.conversationsThisMonth}</h3></div>
            <div className="card accent-top"><span className="mini-label">متوسط زمن الاستجابة</span><h3>{analytics.avgResponseTimeMs} ms</h3></div>
            <div className="card accent-top"><span className="mini-label">نسبة الحل</span><h3>{analytics.resolutionRatePercent}%</h3></div>
            <div className="card accent-top"><span className="mini-label">التحويل البشري</span><h3>{analytics.handoffRatePercent}%</h3></div>
            <div className="card accent-top"><span className="mini-label">الامتناع عن الإجابة</span><h3>{analytics.abstentionCount} ({analytics.abstentionRatePercent}%)</h3></div>
            <div className="card accent-top"><span className="mini-label">رضا العملاء ({analytics.feedbackCount})</span><h3>{analytics.avgSatisfactionRating} / 5</h3></div>
            <div className="card accent-top"><span className="mini-label">العملاء المؤهلون (عالي/متوسط)</span><h3>{analytics.qualifiedHighMediumLeads} / {analytics.totalLeads}</h3></div>
            <div className="card accent-top"><span className="mini-label">طلبات الاجتماعات</span><h3>{analytics.meetingRequestsCount} ({analytics.meetingConversionPercent}%)</h3></div>
            <div className="card accent-top"><span className="mini-label">تعارضات/تقادم المعرفة</span><h3>{analytics.knowledgeConflictsCount}</h3></div>
            <div className="card accent-top"><span className="mini-label">متوسط طول المحادثة</span><h3>{analytics.avgMessagesPerConversation}</h3></div>
          </div>
          <div className="grid-3">
            <div className="card">
              <h3>أكثر الخدمات طلباً</h3>
              {analytics.topServices.length === 0 ? <p className="note">لا توجد بيانات مسجلة بعد.</p> : analytics.topServices.map((s) => <p key={s.name}>{s.name}: {s.count}</p>)}
            </div>
            <div className="card">
              <h3>مصادر الزيارات</h3>
              {analytics.trafficSources.length === 0 ? <p className="note">لا توجد بيانات مسجلة بعد.</p> : analytics.trafficSources.map((s) => <p key={s.source}>{s.source}: {s.leads}</p>)}
            </div>
            <div className="card">
              <h3>فجوات المعرفة (أسئلة بلا إجابة)</h3>
              {analytics.topUnanswered.length === 0 ? <p className="note">لا توجد أسئلة معلقة.</p> : analytics.topUnanswered.map((u) => <p key={u.id}>{u.question} ({u.count})</p>)}
            </div>
          </div>
        </div>
      ) : null}

      {tab === "conversations" ? (
        <div className="grid-2" style={{ alignItems: "start", gap: "1.5rem" }}>
          <div className="card">
            <div className="flex gap-sm" style={{ marginBottom: "1rem" }}>
              <input
                className="chat-input"
                style={{ flex: 1 }}
                placeholder="ابحث باسم العميل أو الموضوع..."
                value={convSearch}
                onChange={(e) => setConvSearch(e.target.value)}
              />
              <button type="button" className="button button-primary" onClick={() => void loadTab("conversations")}>
                بحث
              </button>
            </div>
            {conversations.length === 0 ? <p className="note">لا توجد محادثات مسجلة بعد.</p> : null}
            {conversations.map((c) => (
              <div
                key={c.id}
                onClick={() => void openConversation(c)}
                style={{ padding: "0.75rem", borderBottom: "1px solid var(--line)", cursor: "pointer" }}
              >
                <strong>{c.visitorName || "زائر"}</strong> · <span className="note">{c.topic || "استفسار عام"}</span>
                <div className="note">الحالة: {c.status} · الرسائل: {c.messageCount} {c.requiresFollowUp ? "· يتطلب متابعة" : ""}</div>
              </div>
            ))}
          </div>

          <div className="card">
            {!selectedConv ? (
              <p className="note">اختر محادثة لعرض تفاصيلها وإضافة الملاحظات أو الإسناد.</p>
            ) : (
              <div>
                <h3>تفاصيل المحادثة</h3>
                {selectedConv.summary ? <p className="quote">{selectedConv.summary}</p> : null}
                <div style={{ maxHeight: "260px", overflowY: "auto", marginBottom: "1rem" }}>
                  {convMessages.map((m) => (
                    <div key={m.id} style={{ marginBottom: "0.5rem", padding: "0.5rem", background: "var(--paper)", borderRadius: "8px" }}>
                      <strong>{m.sender === "user" ? "الزائر" : "المساعد"}:</strong> {m.content}
                    </div>
                  ))}
                </div>
                <div className="flex gap-sm" style={{ marginBottom: "0.5rem" }}>
                  <input className="chat-input" style={{ flex: 1 }} placeholder="إسناد إلى موظف..." value={assignInput} onChange={(e) => setAssignInput(e.target.value)} />
                  <button type="button" className="button button-outline" onClick={() => void saveConversationUpdate({ assignedTo: assignInput })}>إسناد</button>
                </div>
                <div className="flex gap-sm" style={{ marginBottom: "0.75rem" }}>
                  <input className="chat-input" style={{ flex: 1 }} placeholder="أضف ملاحظة داخلية..." value={noteInput} onChange={(e) => setNoteInput(e.target.value)} />
                  <button type="button" className="button button-primary" onClick={() => void saveConversationUpdate({ note: noteInput })}>حفظ ملاحظة</button>
                </div>
                <div className="flex gap-sm">
                  <button type="button" className="button button-outline" onClick={() => void saveConversationUpdate({ status: "resolved", requiresFollowUp: false })}>تم الحل</button>
                  <button type="button" className="button button-outline" onClick={() => void saveConversationUpdate({ requiresFollowUp: true })}>وسم للمتابعة</button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {tab === "leads" ? (
        <div className="card">
          <h3>العملاء المحتملون وطلبات الاجتماعات ({leads.length})</h3>
          {leads.length === 0 ? <p className="note">لا توجد طلبات مسجلة بعد.</p> : null}
          {leads.map((l) => (
            <div key={l.id} style={{ padding: "1rem 0", borderBottom: "1px solid var(--line)" }}>
              <strong>{l.name}</strong> ({l.email}) — <span className="note">{l.stage} | الأولوية: {l.priority}</span>
              <p className="note" style={{ margin: "0.25rem 0" }}>{l.challenge}</p>
              <div className="flex wrap gap-sm">
                <select
                  value={l.pipelineStage}
                  onChange={async (e) => {
                    await fetch("/api/admin/leads", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ id: l.id, pipelineStage: e.target.value }),
                    });
                    await loadTab("leads");
                  }}
                >
                  <option value="new">جديد</option>
                  <option value="contacted">تم التواصل</option>
                  <option value="qualified">مؤهل</option>
                  <option value="meeting_requested">طلب اجتماع</option>
                  <option value="closed">مغلق</option>
                </select>
                <select
                  value={l.priority}
                  onChange={async (e) => {
                    await fetch("/api/admin/leads", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ id: l.id, priority: e.target.value }),
                    });
                    await loadTab("leads");
                  }}
                >
                  <option value="high">أولوية عالية</option>
                  <option value="medium">متوسطة</option>
                  <option value="initial">استفسار أولي</option>
                  <option value="specialist">يحتاج متخصص</option>
                  <option value="out_of_scope">خارج النطاق</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "knowledge" ? (
        <div style={{ display: "grid", gap: "1.5rem" }}>
          {(conflicts.length > 0 || outdated.length > 0) ? (
            <div className="card" style={{ borderColor: "var(--danger)" }}>
              <h3>تنبيهات التعارض والتقادم</h3>
              {conflicts.map((c) => <p key={c.title}>{c.title}: {c.reason}</p>)}
              {outdated.map((d) => <p key={d.id}>مستند قديم ({d.effectiveDate}): {d.title}</p>)}
            </div>
          ) : null}

          <div className="grid-2" style={{ alignItems: "start", gap: "1.5rem" }}>
            <form
              className="card"
              onSubmit={async (e) => {
                e.preventDefault();
                const r = await fetch("/api/admin/knowledge", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(docForm),
                }).then((x) => x.json());
                if (r.ok) {
                  setStatusMsg("تم حفظ المستند في قاعدة المعرفة.");
                  setDocForm({ ...docForm, title: "", contentAr: "", contentEn: "", keywords: "" });
                  await loadTab("knowledge");
                }
              }}
            >
              <h3>إضافة مستند معرفة معتمد</h3>
              <input className="chat-input" style={{ width: "100%", marginBottom: "0.5rem" }} placeholder="العنوان" value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} required />
              <input className="chat-input" style={{ width: "100%", marginBottom: "0.5rem" }} placeholder="الكلمات المفتاحية (مفصولة بفاصلة)" value={docForm.keywords} onChange={(e) => setDocForm({ ...docForm, keywords: e.target.value })} />
              <textarea className="chat-input" style={{ width: "100%", marginBottom: "0.5rem" }} rows={3} placeholder="المحتوى العربي المعتمد" value={docForm.contentAr} onChange={(e) => setDocForm({ ...docForm, contentAr: e.target.value })} required />
              <textarea className="chat-input" style={{ width: "100%", marginBottom: "0.5rem" }} rows={2} placeholder="المحتوى الإنجليزي (اختياري)" value={docForm.contentEn} onChange={(e) => setDocForm({ ...docForm, contentEn: e.target.value })} />
              <div className="flex gap-sm" style={{ marginBottom: "0.75rem" }}>
                <select value={docForm.confidentiality} onChange={(e) => setDocForm({ ...docForm, confidentiality: e.target.value as "public" | "internal" | "confidential" })}>
                  <option value="public">منشور للزوار</option>
                  <option value="internal">داخلي فقط</option>
                  <option value="confidential">سري</option>
                </select>
                <input type="date" value={docForm.effectiveDate} onChange={(e) => setDocForm({ ...docForm, effectiveDate: e.target.value })} />
              </div>
              <button type="submit" className="button button-primary">اعتماد وحفظ</button>
            </form>

            <div className="card">
              <h3>المستندات المضافة ({docs.length}) والأسئلة المعلقة ({unanswered.length})</h3>
              {docs.map((d) => (
                <div key={d.id} style={{ padding: "0.5rem 0", borderBottom: "1px solid var(--line)" }}>
                  <strong>{d.title}</strong> ({d.confidentiality} · v{d.version})
                  <button
                    type="button"
                    className="chat-act-btn"
                    style={{ marginInlineStart: "0.5rem" }}
                    onClick={async () => {
                      await fetch(`/api/admin/knowledge?id=${encodeURIComponent(d.id)}`, { method: "DELETE" });
                      await loadTab("knowledge");
                    }}
                  >
                    حذف
                  </button>
                </div>
              ))}
              {versions.length > 0 ? (
                <div className="mt-4">
                  <strong>سجل الإصدارات:</strong>
                  {versions.slice(0, 5).map((v) => (
                    <div key={v.id} className="note">
                      {v.snapshot.title} (v{v.version})
                      <button
                        type="button"
                        className="chat-act-btn"
                        onClick={async () => {
                          await fetch("/api/admin/knowledge", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ action: "restore", versionId: v.id }),
                          });
                          await loadTab("knowledge");
                        }}
                      >
                        استعادة
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
              {unanswered.map((u) => (
                <div key={u.id} style={{ padding: "0.5rem 0", borderBottom: "1px solid var(--line)" }}>
                  <span>{u.question} ({u.count})</span>
                  {!u.resolved ? (
                    <button
                      type="button"
                      className="chat-act-btn"
                      onClick={async () => {
                        await fetch("/api/admin/knowledge", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ action: "resolve_unanswered", unansweredId: u.id }),
                        });
                        await loadTab("knowledge");
                      }}
                    >
                      تمت المعالجة
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {tab === "personality" && personality ? (
        <form
          className="card"
          onSubmit={async (e) => {
            e.preventDefault();
            const r = await fetch("/api/admin/personality", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(personality),
            }).then((x) => x.json());
            if (r.ok) {
              setPersonality(r.personality);
              setStatusMsg("تم تحديث إعدادات شخصية المساعد وسياسة الاحتفاظ.");
            }
          }}
        >
          <h3>إدارة شخصية المساعد وحدود صلاحياته</h3>
          <label className="mini-label">اسم المساعد (عربي)</label>
          <input className="chat-input" style={{ width: "100%", marginBottom: "0.5rem" }} value={personality.assistantNameAr} onChange={(e) => setPersonality({ ...personality, assistantNameAr: e.target.value })} />
          <label className="mini-label">رسالة الترحيب (عربي)</label>
          <textarea className="chat-input" style={{ width: "100%", marginBottom: "0.5rem" }} rows={2} value={personality.greetingAr} onChange={(e) => setPersonality({ ...personality, greetingAr: e.target.value })} />
          <label className="mini-label">رسالة الترحيب (إنجليزي)</label>
          <textarea className="chat-input" style={{ width: "100%", marginBottom: "0.5rem" }} rows={2} value={personality.greetingEn} onChange={(e) => setPersonality({ ...personality, greetingEn: e.target.value })} />
          <label className="mini-label">مدة الاحتفاظ بالمحادثات (بالأيام)</label>
          <input type="number" className="chat-input" style={{ width: "100%", marginBottom: "1rem" }} value={personality.retentionDays} onChange={(e) => setPersonality({ ...personality, retentionDays: Number(e.target.value) })} />
          <button type="submit" className="button button-primary">حفظ الإعدادات</button>
        </form>
      ) : null}

      {tab === "staff" ? (
        <div className="grid-2" style={{ alignItems: "start", gap: "1.5rem" }}>
          <div className="card">
            <h3>الموظفون والصلاحيات ({staff.length})</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const r = await fetch("/api/admin/staff", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(staffForm),
                }).then((x) => x.json());
                if (r.ok) {
                  setStaffForm({ name: "", email: "", role: "consultant" });
                  await loadTab("staff");
                }
              }}
              style={{ marginBottom: "1rem" }}
            >
              <input className="chat-input" style={{ width: "100%", marginBottom: "0.5rem" }} placeholder="اسم الموظف" value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })} required />
              <input className="chat-input" style={{ width: "100%", marginBottom: "0.5rem" }} placeholder="البريد الإلكتروني" value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} required />
              <select style={{ width: "100%", marginBottom: "0.5rem" }} value={staffForm.role} onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value as StaffRole })}>
                <option value="system_admin">مدير النظام</option>
                <option value="knowledge_manager">مسؤول المعرفة</option>
                <option value="leads_manager">مسؤول العملاء</option>
                <option value="consultant">مستشار</option>
                <option value="analytics_viewer">محلل تقارير</option>
              </select>
              <button type="submit" className="button button-primary">إضافة موظف</button>
            </form>
            {staff.map((m) => (
              <div key={m.id} className="note" style={{ padding: "0.35rem 0" }}>
                {m.name} ({m.email}) — {m.role}
              </div>
            ))}
            <div className="flex gap-sm mt-4">
              <button
                type="button"
                className="button button-outline"
                onClick={async () => {
                  const r = await fetch("/api/admin/staff?backup=true").then((x) => x.json());
                  if (r.ok) {
                    const blob = new Blob([JSON.stringify(r.snapshot, null, 2)], { type: "application/json" });
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(blob);
                    a.download = `isg-assistant-backup-${new Date().toISOString().slice(0, 10)}.json`;
                    a.click();
                  }
                }}
              >
                نسخ احتياطي (JSON)
              </button>
              <button
                type="button"
                className="button button-outline"
                onClick={async () => {
                  const r = await fetch("/api/admin/staff", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "purge_retention" }),
                  }).then((x) => x.json());
                  if (r.ok) setStatusMsg(`تم تنظيف ${r.removed} محادثة منتهية الصلاحية.`);
                }}
              >
                تطبيق سياسة الاحتفاظ
              </button>
            </div>
          </div>

          <div className="card">
            <h3>سجل العمليات الإدارية ({auditLogs.length})</h3>
            <div style={{ maxHeight: "380px", overflowY: "auto" }}>
              {auditLogs.map((log) => (
                <div key={log.id} className="note" style={{ padding: "0.4rem 0", borderBottom: "1px solid var(--line)" }}>
                  <strong>{log.actor}</strong> ({log.role}): {log.action} — {log.target}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
