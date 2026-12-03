"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { ChatClientState, ChatServerResult } from "@/lib/assistant/engine";
import { initialChatState } from "@/lib/assistant/engine";
import type { ExplanationDepth, Language } from "@/lib/assistant/types";

type ChatMessage = {
  id?: string;
  from: "bot" | "user";
  paragraphs: string[];
  language?: Language;
  sourceRef?: string;
  effectiveDate?: string;
  links?: { label: string; href: string }[];
  chips?: { label: string; message: string }[];
  rated?: 1 | 5;
};

type SubmitPayload = { name: string; email: string; stage: string; challenge: string };

const STORAGE_KEY = "isg-chat-state";
const SESSION_KEY = "isg-chat-session-id";

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "ssr";
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    window.sessionStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return `${Date.now()}`;
  }
}

function loadState(): ChatClientState {
  if (typeof window === "undefined") return initialChatState;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return initialChatState;
    const parsed = JSON.parse(raw) as ChatClientState;
    if (!parsed || typeof parsed !== "object" || !parsed.lead) return initialChatState;
    return parsed;
  } catch {
    return initialChatState;
  }
}

function saveState(state: ChatClientState) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // التخزين اختياري فقط لاستمرار المحادثة داخل الجلسة
  }
}

export function Chatbot() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chips, setChips] = useState<{ label: string; message: string }[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedText, setLastFailedText] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [lang, setLang] = useState<Language>("ar");
  const [depth, setDepth] = useState<ExplanationDepth>("standard");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [bubbleAdjust, setBubbleAdjust] = useState<{ x: number; maxW?: number }>({ x: 0 });

  const chatState = useRef<ChatClientState>(initialChatState);
  const welcomed = useRef(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatState.current = loadState();
    const pulseTimer = window.setTimeout(() => setPulse(true), 5000);
    const showTimer = window.setTimeout(() => setShowBubble(true), 4000);
    const hideTimer = window.setTimeout(() => setShowBubble(false), 10000);
    return () => {
      window.clearTimeout(pulseTimer);
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    if (!showBubble || open) return;
    const clampToViewport = () => {
      const el = bubbleRef.current;
      if (!el) return;
      const vw = window.visualViewport?.width ?? document.documentElement.clientWidth;
      const margin = 12;
      const maxW = Math.min(260, Math.max(180, vw - margin * 2));
      const currentTransform = el.style.transform;
      el.style.transform = "";
      const baseRect = el.getBoundingClientRect();
      el.style.transform = currentTransform;

      let shiftX = 0;
      if (baseRect.left < margin) {
        shiftX = margin - baseRect.left;
      } else if (baseRect.right > vw - margin) {
        shiftX = vw - margin - baseRect.right;
      }
      setBubbleAdjust({ x: Math.round(shiftX), maxW });
    };

    const raf = window.requestAnimationFrame(clampToViewport);
    window.addEventListener("resize", clampToViewport, { passive: true });
    window.addEventListener("orientationchange", clampToViewport, { passive: true });
    window.visualViewport?.addEventListener("resize", clampToViewport, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", clampToViewport);
      window.removeEventListener("orientationchange", clampToViewport);
      window.visualViewport?.removeEventListener("resize", clampToViewport);
    };
  }, [showBubble, open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, busy, open]);

  useEffect(() => {
    if (!open) return;
    setPulse(false);
    setShowBubble(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const send = useCallback(
    async (text: string, opts?: { isInit?: boolean; langOverride?: Language; depthOverride?: ExplanationDepth }) => {
      const trimmed = text.trim();
      if ((!trimmed && !opts?.isInit) || busy) return;

      setError(null);
      setLastFailedText(null);
      setBusy(true);
      if (trimmed) {
        setInput("");
        setMessages((prev) => [...prev, { from: "user", paragraphs: [trimmed], language: opts?.langOverride ?? lang }]);
      }
      setChips([]);

      const sessionId = getOrCreateSessionId();
      const requestId = `${sessionId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const trafficSource =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("utm_source") || document.referrer || "direct"
          : "direct";

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            state: chatState.current,
            sessionId,
            requestId,
            currentPath: pathname,
            trafficSource,
            language: opts?.langOverride,
            depth: opts?.depthOverride ?? depth,
          }),
        });
        const data = (await res.json()) as
          | ({ ok: true; conversationId?: string; messageId?: string } & ChatServerResult)
          | { ok: false; message?: string };

        if (!("ok" in data) || data.ok !== true) {
          setError(data.message ?? "تعذر إرسال الرسالة، يرجى المحاولة مجدداً.");
          if (trimmed) setLastFailedText(trimmed);
          return;
        }

        if (data.conversationId) setConversationId(data.conversationId);
        chatState.current = data.state;
        setLang(data.language ?? "ar");
        saveState(data.state);
        setMessages((prev) => [
          ...prev,
          {
            id: data.messageId,
            from: "bot",
            paragraphs: data.paragraphs,
            language: data.language,
            sourceRef: data.sourceRef,
            effectiveDate: data.effectiveDate,
            links: data.links,
          },
        ]);
        setChips(data.chips ?? []);

        if (data.submit) {
          const payload: SubmitPayload & { consent: boolean; company: string } = {
            name: data.submit.name,
            email: data.submit.email,
            stage: data.submit.stage,
            challenge: data.submit.challenge,
            consent: true,
            company: "",
          };
          const contactRes = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const contactData = (await contactRes.json()) as {
            ok?: boolean;
            referenceId?: number | null;
          };
          if (contactRes.ok && contactData.ok) {
            const ref =
              contactData.referenceId != null ? ` (#${contactData.referenceId})` : "";
            setMessages((prev) => [
              ...prev,
              {
                from: "bot",
                language: data.language,
                paragraphs: [
                  data.language === "en"
                    ? `Your request has been saved and sent successfully${ref}. An ISG advisor will contact you soon.`
                    : `تم استلام طلبك وحفظه بنجاح${ref}. سيتواصل معك فريق ISG على بريدك في أقرب وقت.`,
                ],
              },
            ]);
          } else {
            setMessages((prev) => [
              ...prev,
              {
                from: "bot",
                language: data.language,
                paragraphs: [
                  "تم تسجيل طلبك في سجل المحادثات، ولكن تعذر إرسال التنبيه البريدي الفوري. يمكنك استخدام صفحة التواصل مباشرة.",
                ],
                links: [{ label: "صفحة التواصل", href: "/contact" }],
              },
            ]);
          }
          setChips([]);
        }
      } catch {
        setError("حدث خطأ في الاتصال. تحقق من الشبكة وحاول مجدداً.");
        if (trimmed) setLastFailedText(trimmed);
      } finally {
        setBusy(false);
      }
    },
    [busy, depth, lang, pathname],
  );

  const toggle = useCallback(() => {
    setOpen((prev) => {
      const next = !prev;
      if (next && !welcomed.current) {
        welcomed.current = true;
        void send("", { isInit: true });
      }
      if (next) {
        window.setTimeout(() => inputRef.current?.focus(), 250);
      }
      return next;
    });
  }, [send]);

  const startNewChat = () => {
    try {
      const nextId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      window.sessionStorage.setItem(SESSION_KEY, nextId);
    } catch {
      // تجاهل عند تعذر الوصول للتخزين
    }
    setConversationId(null);
    chatState.current = { ...initialChatState, language: lang, depth };
    saveState(chatState.current);
    setMessages([]);
    setChips([]);
    setError(null);
    setLastFailedText(null);
    welcomed.current = true;
    void send("", { isInit: true, langOverride: lang });
  };

  const handleRate = async (idx: number, msgId: string | undefined, rating: 1 | 5) => {
    setMessages((prev) => prev.map((m, i) => (i === idx ? { ...m, rated: rating } : m)));
    if (!conversationId) return;
    await fetch("/api/chat/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId, messageId: msgId, rating }),
    }).catch(() => {});
  };

  const handleCopy = async (idx: number, paragraphs: string[]) => {
    try {
      await navigator.clipboard.writeText(paragraphs.join("\n"));
      setCopiedIdx(idx);
      window.setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      // Clipboard غير متاح
    }
  };

  return (
    <div className={`chat-root${open ? " open" : ""}`}>
      <div
        className="chat-panel"
        role="dialog"
        aria-label="محادثة مساعد ISG الإلكتروني"
        aria-hidden={!open}
      >
        <div className="chat-header">
          <span className="chat-header-dot" aria-hidden="true" />
          <div style={{ flex: 1 }}>
            <p className="chat-header-title">
              {lang === "en" ? "ISG Advisory Assistant" : "مساعد ISG الاستشاري"}
            </p>
            <p className="chat-header-sub">
              {lang === "en"
                ? "Verified ISG knowledge — zero guessing"
                : "مرجع معتمد من ملف الشركة — بلا تخمين"}
            </p>
          </div>
          <div className="chat-header-tools">
            <button
              type="button"
              className="chat-tool-btn"
              title={lang === "en" ? "Switch to Arabic" : "التبديل للإنجليزية"}
              onClick={() => {
                const nextLang: Language = lang === "ar" ? "en" : "ar";
                setLang(nextLang);
                chatState.current.language = nextLang;
              }}
            >
              {lang === "ar" ? "EN" : "ع"}
            </button>
            <button
              type="button"
              className="chat-tool-btn"
              title="مستوى التفصيل"
              onClick={() => setDepth((d) => (d === "brief" ? "detailed" : d === "detailed" ? "standard" : "brief"))}
            >
              {depth === "brief" ? "مختصر" : depth === "detailed" ? "مفصّل" : "قياسي"}
            </button>
            <button
              type="button"
              className="chat-tool-btn"
              title="محادثة جديدة"
              onClick={startNewChat}
            >
              جديد
            </button>
          </div>
        </div>

        <div className="chat-messages" ref={scrollRef} aria-live="polite">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`chat-msg ${msg.from}`}
              dir={msg.language === "en" ? "ltr" : "rtl"}
            >
              {msg.paragraphs.map((p, j) => (
                <p key={j}>{p}</p>
              ))}
              {msg.sourceRef ? (
                <div className="chat-msg-source">
                  <span>المصدر: {msg.sourceRef}</span>
                  {msg.effectiveDate ? <span> · اعتماد: {msg.effectiveDate}</span> : null}
                </div>
              ) : null}
              {msg.links?.length ? (
                <div className="chat-msg-links">
                  {msg.links.map((link) => (
                    <a key={link.href + link.label} className="chat-link" href={link.href}>
                      {link.label}
                    </a>
                  ))}
                </div>
              ) : null}
              {msg.from === "bot" ? (
                <div className="chat-msg-actions">
                  <button
                    type="button"
                    className="chat-act-btn"
                    onClick={() => void handleCopy(i, msg.paragraphs)}
                    aria-label="نسخ الإجابة"
                  >
                    {copiedIdx === i ? "تم النسخ" : "نسخ"}
                  </button>
                  <button
                    type="button"
                    className={`chat-act-btn${msg.rated === 5 ? " active" : ""}`}
                    onClick={() => void handleRate(i, msg.id, 5)}
                    aria-label="إجابة مفيدة"
                  >
                    مفيدة
                  </button>
                  <button
                    type="button"
                    className={`chat-act-btn${msg.rated === 1 ? " active" : ""}`}
                    onClick={() => void handleRate(i, msg.id, 1)}
                    aria-label="إجابة غير مفيدة"
                  >
                    غير واضحة
                  </button>
                </div>
              ) : null}
            </div>
          ))}
          {busy ? (
            <div className="chat-msg bot chat-typing" aria-label="المساعد يكتب">
              <span />
              <span />
              <span />
            </div>
          ) : null}
        </div>

        {chips.length ? (
          <div className="chat-msg-links" style={{ padding: "0.5rem 0.75rem 0" }}>
            {chips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                className="chat-link"
                style={{ background: "none", cursor: "pointer", fontFamily: "inherit" }}
                disabled={busy}
                onClick={() => void send(chip.message)}
              >
                {chip.label}
              </button>
            ))}
            <button
              type="button"
              className="chat-link"
              style={{ background: "none", cursor: "pointer", fontFamily: "inherit" }}
              disabled={busy}
              onClick={() => void send(lang === "en" ? "Speak to a human advisor" : "أريد التحدث مع مستشار بشري")}
            >
              {lang === "en" ? "Human Advisor" : "مستشار بشري"}
            </button>
          </div>
        ) : null}

        {error ? (
          <div className="chat-error-row">
            <p className="chat-error-note">{error}</p>
            {lastFailedText ? (
              <button
                type="button"
                className="chat-act-btn"
                onClick={() => void send(lastFailedText)}
              >
                إعادة المحاولة
              </button>
            ) : null}
          </div>
        ) : null}

        <form
          className="chat-input-row"
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
        >
          <input
            ref={inputRef}
            className="chat-input"
            dir={lang === "en" ? "ltr" : "rtl"}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={lang === "en" ? "Type your question..." : "اكتب سؤالك هنا..."}
            maxLength={1000}
            aria-label="رسالتك إلى مساعد ISG"
            disabled={busy}
          />
          <button type="submit" className="chat-send" disabled={busy || !input.trim()}>
            {lang === "en" ? "Send" : "إرسال"}
          </button>
        </form>
      </div>

      {showBubble && !open ? (
        <div
          ref={bubbleRef}
          className="chat-bubble"
          role="status"
          aria-live="polite"
          style={{
            transform: bubbleAdjust.x ? `translateX(${bubbleAdjust.x}px)` : undefined,
            maxWidth: bubbleAdjust.maxW ? `${bubbleAdjust.maxW}px` : undefined,
            ["--bubble-arrow-shift" as string]: `${-bubbleAdjust.x}px`,
          }}
        >
          <span>تحتاج مساعدة؟ اسألنا عن أي خدمة.</span>
          <button
            type="button"
            className="chat-bubble-close"
            aria-label="إغلاق الرسالة"
            onClick={() => setShowBubble(false)}
          >
            ×
          </button>
        </div>
      ) : null}

      <button
        type="button"
        className={`chat-fab${pulse && !open ? " pulse" : ""}`}
        onClick={toggle}
        aria-expanded={open}
        aria-label={open ? "إغلاق المحادثة" : "افتح المحادثة مع مساعد ISG"}
      >
        {!open ? <span className="chat-fab-badge" aria-hidden="true" /> : null}
        <svg className="chat-fab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
        <svg className="chat-fab-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
