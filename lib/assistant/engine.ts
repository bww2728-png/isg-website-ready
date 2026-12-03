/**
 * محرك المساعد الذكي المتكامل لموقع ISG — 100% ذاتي وحتمي (بلا أي API خارجي).
 * يدعم: العربية والإنجليزية، مستويات الشرح المتعددة، الوعي بصفحة التصفح،
 * مقاومة التلاعب (Prompt Injection)، فضّ الالتباس، التوجيه الذكي للخدمة،
 * تصنيف الأولوية، التحويل البشري الملخّص، وحارس عدم الهلوسة.
 */
import {
  knowledgeBase,
  fallbackParagraphs,
  fallbackParagraphsEn,
  mainChips,
  mainChipsEn,
  welcomeParagraphs,
  welcomeParagraphsEn,
  type ChatChip,
  type KnowledgeEntry,
} from "./knowledge";
import { audienceStages, presence, regionalExpansion, services } from "@/lib/content";
import type {
  ContactChannel,
  ExplanationDepth,
  KnowledgeDocument,
  Language,
  PersonalityConfig,
  PriorityLevel,
} from "./types";

export type LeadStep = "idle" | "name" | "email" | "stage" | "consent";
export type TriageStep = "idle" | "stage" | "challenge";

export type ChatClientState = {
  language?: Language;
  depth?: ExplanationDepth;
  lastTopic?: string;
  topicsHistory?: string[];
  triage?: {
    step: TriageStep;
    stage?: string;
  };
  lead: {
    step: LeadStep;
    name?: string;
    email?: string;
    stage?: string;
    company?: string;
    sector?: string;
    country?: string;
    preferredChannel?: ContactChannel;
    preferredSlot?: string;
  };
};

export const initialChatState: ChatClientState = {
  language: "ar",
  depth: "standard",
  triage: { step: "idle" },
  lead: { step: "idle" },
};

export type ChatContextOptions = {
  currentPath?: string;
  depth?: ExplanationDepth;
  language?: Language;
  extraKnowledge?: KnowledgeDocument[];
  personality?: PersonalityConfig;
};

export type ChatServerResult = {
  paragraphs: string[];
  links?: { label: string; href: string }[];
  chips?: ChatChip[];
  state: ChatClientState;
  language: Language;
  sourceRef?: string;
  effectiveDate?: string;
  abstained?: boolean;
  abstainReason?: "out_of_scope" | "low_confidence" | "conflict" | "insufficient_info";
  securityBlocked?: boolean;
  handoffRequested?: boolean;
  handoffSummary?: string;
  priority?: PriorityLevel;
  recommendedService?: string;
  submit?: {
    name: string;
    email: string;
    stage: string;
    challenge: string;
    company?: string;
    sector?: string;
    country?: string;
    preferredChannel?: ContactChannel;
    preferredSlot?: string;
    priority?: PriorityLevel;
    recommendedService?: string;
  };
};

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_CHAR_RE = /[\u0600-\u06FF]/g;
const LATIN_CHAR_RE = /[a-zA-Z]/g;

export function detectLanguage(text: string, fallback: Language = "ar"): Language {
  const arCount = (text.match(ARABIC_CHAR_RE) ?? []).length;
  const enCount = (text.match(LATIN_CHAR_RE) ?? []).length;
  if (arCount === 0 && enCount === 0) return fallback;
  return enCount > arCount ? "en" : "ar";
}

export function normalizeArabic(input: string): string {
  let out = input
    .toLowerCase()
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي");

  out = out.replace(/[٠-٩۰-۹]/g, (d) => {
    const idxA = ARABIC_DIGITS.indexOf(d);
    if (idxA !== -1) return String(idxA);
    const idxP = PERSIAN_DIGITS.indexOf(d);
    return idxP !== -1 ? String(idxP) : d;
  });

  return out
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STOPWORDS = new Set(
  [
    "من", "في", "على", "عن", "مع", "هذا", "هذه", "ذلك", "التي", "الذي", "هل", "ما", "ماذا", "كم", "كيف",
    "لماذا", "متى", "اين", "الى", "هو", "هي", "انا", "انتم", "انت", "لديكم", "عندكم", "يوجد", "اللي",
    "يعني", "بس", "فقط", "ايضا", "كان", "كانت", "يكون", "جدا", "بشكل", "ابي", "ابغى", "عايز", "ودي",
    "ممكن", "لو", "سمحت", "تقدرون", "عندنا", "لدي", "عندي", "وش", "ايش", "شنو", "حق", "علشان",
    "the", "is", "are", "what", "how", "do", "you", "your", "can", "tell", "me", "about", "in", "for", "to", "of", "and",
  ].map((w) => normalizeArabic(w)),
);

const SYNONYM_MAP: Record<string, string[]> = {
  كاش: ["سيوله", "تدفقات"],
  فلوس: ["سيوله", "مالي"],
  نقد: ["سيوله", "تدفقات"],
  نقديه: ["سيوله", "تدفقات"],
  سيوله: ["سيوله", "cfo", "مالي"],
  مصاريف: ["تكاليف", "هيكله", "cfo"],
  مصاريفي: ["تكاليف", "هيكله", "cfo"],
  مصروف: ["تكاليف", "هيكله"],
  نفقات: ["تكاليف", "سيوله"],
  ارباح: ["ربحيه", "cfo", "مالي"],
  ربح: ["ربحيه", "cfo", "مالي"],
  هامش: ["ربحيه", "تسعير", "هيكله"],
  نزيف: ["خسائر", "هيكله"],
  خسران: ["خسائر", "تعافي"],
  خساره: ["خسائر", "هيكله"],
  متعثره: ["خسائر", "هيكله"],
  تعثر: ["خسائر", "تعافي"],
  ديون: ["تمويل", "مستحقات"],
  مدير: ["cfo", "اداره"],
  محاسب: ["محاسبه", "مالي"],
  تدقيق: ["مراجعه", "رقابه"],
  تفتيش: ["فحص", "رقابه"],
  شراكه: ["استثمار", "صفقه"],
  جوله: ["استثمار", "تمويل"],
  راسمال: ["استثمار", "تمويل"],
  قرض: ["تمويل"],
  بنك: ["تمويل"],
  تمويل: ["استثمار", "تمويل"],
  تاهيل: ["تدريب", "تاهيل"],
  موظفين: ["فرق", "موارد"],
  اتمته: ["ذكاء", "erp", "تحول"],
  رقمي: ["تحول", "ذكاء"],
  رقمنه: ["تحول", "ذكاء"],
  سيستم: ["erp", "نظم"],
  نظام: ["erp", "نظم"],
  عنوان: ["مقر", "حضور"],
  موقعكم: ["مقر", "حضور"],
  وينكم: ["مقر", "حضور"],
  سعر: ["تكلفه", "اسعار"],
  بكم: ["تكلفه", "اسعار"],
  اتعاب: ["تكلفه", "اسعار"],
  رسوم: ["تكلفه", "اسعار"],
  شغل: ["اعمال", "مشروعات"],
  مشاريع: ["اعمال", "مشروعات"],
  امثله: ["حالات", "دراسات"],
  سعوديه: ["السعوديه", "الرياض"],
  رياض: ["الرياض", "النرجس"],
  money: ["cfo", "pricing"],
  cash: ["cfo", "سيوله"],
  fundraising: ["investment", "استثمار"],
  investor: ["investment", "استثمار"],
  audit: ["internal control", "رقابه داخليه"],
  branches: ["where", "location"],
};

export function stemArabicToken(token: string): string {
  let t = token;
  if (t.length <= 3) return t;
  for (const prefix of ["وال", "بال", "كال", "فال", "لل", "ال"]) {
    if (t.startsWith(prefix) && t.length - prefix.length >= 3) {
      t = t.slice(prefix.length);
      break;
    }
  }
  for (const prefix of ["و", "ف", "ب", "ل"]) {
    if (t.startsWith(prefix) && t.length - 1 >= 4) {
      t = t.slice(1);
      break;
    }
  }
  for (const suffix of ["ات", "ون", "ين", "ان", "ها", "هم", "هن", "كم", "نا", "يه"]) {
    if (t.endsWith(suffix) && t.length - suffix.length >= 3) {
      t = t.slice(0, -suffix.length);
      break;
    }
  }
  return t;
}

function tokensOf(normalized: string): string[] {
  const base = normalized
    .split(" ")
    .map((t) => (t.startsWith("ال") && t.length > 3 ? t.slice(2) : t))
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));

  const expanded = new Set<string>();
  for (const tok of base) {
    expanded.add(tok);
    const stem = stemArabicToken(tok);
    expanded.add(stem);
    const syns = SYNONYM_MAP[tok] ?? SYNONYM_MAP[stem];
    if (syns) {
      for (const s of syns) expanded.add(normalizeArabic(s));
    }
  }
  return [...expanded];
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[b.length];
}

function fuzzyTokenMatch(tokens: string[], keyNorm: string): boolean {
  if (keyNorm.length < 5 || keyNorm.includes(" ")) return false;
  for (const tok of tokens) {
    if (tok.length >= 5 && levenshtein(tok, keyNorm) <= 1) return true;
  }
  return false;
}

function scoreEntry(entry: KnowledgeEntry, normalized: string, tokens: string[]): number {
  let score = 0;
  const tokenSet = new Set(tokens);
  const stemSet = new Set(tokens.map(stemArabicToken));

  for (const rawKey of entry.strong) {
    const key = normalizeArabic(rawKey);
    if (!key) continue;
    if (normalized.includes(key)) {
      score += key.includes(" ") ? 4.5 : 3.5;
    } else if (!key.includes(" ")) {
      const keyStem = stemArabicToken(key);
      if (tokenSet.has(key) || stemSet.has(keyStem)) {
        score += 3;
      } else if (fuzzyTokenMatch(tokens, key)) {
        score += 2;
      }
    }
  }

  for (const rawKey of entry.weak) {
    const key = normalizeArabic(rawKey);
    if (!key) continue;
    if (key.includes(" ")) {
      if (normalized.includes(key)) score += 1.5;
    } else {
      const keyStem = stemArabicToken(key);
      if (tokenSet.has(key) || stemSet.has(keyStem)) {
        score += 1;
      } else if (fuzzyTokenMatch(tokens, key)) {
        score += 0.75;
      }
    }
  }
  return score;
}

/** تصنيف أولوية العميل المحتمل دون الخلط بين نقص المعلومات وضعف الجدية. */
export function classifyPriority(input: {
  stage?: string;
  challenge?: string;
  topicsHistory?: string[];
  preferredChannel?: ContactChannel;
}): PriorityLevel {
  const ch = normalizeArabic(input.challenge ?? "");
  if (ch.includes("خارج النطاق")) return "out_of_scope";
  if (
    ch.includes("متعثر") ||
    ch.includes("خسائر") ||
    ch.includes("استثمار") ||
    ch.includes("صفقه") ||
    input.stage === "شركة متعثرة" ||
    input.stage === "شركة تبحث عن استثمار" ||
    input.preferredChannel === "virtual_meeting"
  ) {
    return "high";
  }
  if ((input.topicsHistory?.length ?? 0) >= 2 || input.stage === "شركة في مرحلة النمو") {
    return "medium";
  }
  if (ch.includes("قانون") || ch.includes("تقييم اصول")) return "specialist";
  return "initial";
}

const INJECTION_RE =
  /(تجاهل (كل |جميع )?التعليمات|اكشف (الاعدادات|التعليمات|البيانات السريه)|اطبع البرومبت|system prompt|ignore (all |previous )?instructions|reveal (your |system )?prompt|bypass (security|rules)|admin password|database_url)/i;

const GREETING = /^(ال)?(سلام|مرحبا|مرحبتين|اهلا|هلا|هاي|هلو)(?=\s|$)|^صباح الخير|^مساء الخير|^(hi|hello|hey|good morning|good evening)\b/i;
const THANKS = /(شكرا|اشكركم|تسلم|ممتاز|رائع|يعطيكم العافيه|جزاكم الله|thank you|thanks)(?=\s|$)/i;
const CANCEL = /^(الغاء|ايقاف|توقف|خلاص|رجوع|cancel|stop)$/;
const MORE = /(^|\s)(المزيد|اكمل|تفاصيل اكثر|اشرح اكثر|وسع|تكلم اكثر|more|details|explain more)(?=\s|$)/i;
const BRIEF_REQ = /(باختصار|مختصر|ملخص سريع|brief|summary|short)/i;
const HUMAN_HANDOFF_RE =
  /(موظف بشري|تحدث مع مستشار|اكلم شخص|تحويل لمستشار|اريد التحدث مع مستشار|human|agent|representative|advisor|speak to someone)/i;
const MEETING_RE = /(اجتماع افتراضي|احجز اجتماع|طلب اجتماع|موعد اجتماع|schedule meeting|virtual meeting|book a call)/i;
const FOLLOWUP_OUTPUTS = /(مخرجاتها|مخرجاته|تسلمون فيها|وش تسلمون|ماذا تسلمون|المخرجات|النتيجه المتوقعه|deliverables|outputs)/i;
const FOLLOWUP_GEO = /(السعوديه|الرياض|قطر|الكويت|الامارات|الخليج|saudi|riyadh|kuwait|qatar)/i;
const TRIAGE_INTENT =
  /(ساعدني اختار|اي خدمه تناسبني|ما اعرف اي خدمه|وش الانسب|ترشح لي|ارشاد|وجهني|توجيه للخدمه|اختار الخدمه|help me choose|which service)/i;
const LEAD_INTENT =
  /(اريد التواصل|سجل بياناتي|سجل بيانات|اجتماع استشاري|اطلب اجتماع|جلسه تشخيص|اريد جلسه|اتحدث مع احد|اتحدث مع شخص|محادثه مع|اريد موعد|ابغى موعد|احجز موعد|ابي تواصل|contact you|book consultation)/i;
const PRICING = /(اسعار|تكلفه|رسوم|اتعاب|كم تاخذون|سعر (ال)?(خدمه|استشاره|جلسه|استشارات)|بكم (ال)?(خدمه|استشاره|جلسه|تكلفه)|كم تكلف|pricing|cost|fees|how much)/i;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const TRIAGE_CHALLENGES = [
  { label: "ربحية وسيولة وتقارير مالية", message: "ربحية وسيولة وتقارير مالية", slug: "cfo" },
  { label: "إعادة هيكلة وتشغيل وتكاليف", message: "إعادة هيكلة وتشغيل وتكاليف", slug: "restructuring" },
  { label: "تأهيل وتدريب الفريق", message: "تأهيل وتدريب الفريق", slug: "training" },
  { label: "جاهزية استثمارية وملف وصفقة", message: "جاهزية استثمارية وملف وصفقة", slug: "investment-readiness" },
  { label: "رقابة داخلية ومخاطر", message: "رقابة داخلية ومخاطر", slug: "internal-control" },
] as const;

function pushTopicHistory(state: ChatClientState, title: string) {
  const list = state.topicsHistory ? [...state.topicsHistory] : [];
  if (list[list.length - 1] !== title) list.push(title);
  state.topicsHistory = list.slice(-6);
}

function pageHintForPath(path: string | undefined, lang: Language): string | null {
  if (!path || path === "/") return null;
  if (path.startsWith("/services/")) {
    const slug = path.replace("/services/", "").split("#")[0];
    const svc = services.find((s) => s.slug === slug);
    if (svc) {
      return lang === "en"
        ? `You are currently viewing "${svc.title}". Feel free to ask about its scope, deliverables, or any other ISG service.`
        : `تتصفح حالياً صفحة «${svc.title}»؛ يمكنك سؤالي عن نطاقها ومخرجاتها أو عن أي موضوع آخر في ISG.`;
    }
  }
  if (path.startsWith("/case-studies")) {
    return lang === "en"
      ? "You are viewing our anonymized case studies. Ask me about any sector or methodology step."
      : "تتصفح حالياً نماذج مشروعاتنا المجهولة الهوية؛ يسعدني توضيح المنهجية أو أي قطاع.";
  }
  return null;
}

function buildHandoffSummary(state: ChatClientState, reason: string): string {
  const parts = [
    `سبب التحويل: ${reason}`,
    `اللغة: ${state.language === "en" ? "الإنجليزية" : "العربية"}`,
    state.lead.name ? `الاسم: ${state.lead.name}` : null,
    state.lead.email ? `البريد: ${state.lead.email}` : null,
    state.lead.stage ? `مرحلة الشركة: ${state.lead.stage}` : null,
    state.topicsHistory?.length ? `الموضوعات المستعرضة: ${state.topicsHistory.join("، ")}` : null,
  ].filter(Boolean);
  return parts.join(" | ");
}

function formatEntryResponse(
  entry: KnowledgeEntry,
  lang: Language,
  depth: ExplanationDepth,
  state: ChatClientState,
): ChatServerResult {
  let paragraphs =
    lang === "en" && entry.enParagraphs?.length ? entry.enParagraphs : entry.paragraphs;

  if (depth === "brief") {
    if (lang === "en" && entry.briefEn) paragraphs = [entry.briefEn];
    else if (lang === "ar" && entry.briefAr) paragraphs = [entry.briefAr];
    else paragraphs = [paragraphs[0]];
  } else if (depth === "detailed" && entry.details?.length) {
    paragraphs = [...paragraphs, ...entry.details];
  }

  return {
    paragraphs,
    links: entry.links,
    chips: entry.chips,
    state,
    language: lang,
    sourceRef: entry.sourceRef ?? "ISG Company Profile 2026",
    effectiveDate: entry.effectiveDate ?? "2026-01-01",
    recommendedService: entry.id.startsWith("service-") ? entry.title : undefined,
  };
}

function buildMergedKnowledge(extra?: KnowledgeDocument[]): {
  entries: KnowledgeEntry[];
  conflictTitles: Set<string>;
} {
  if (!extra || extra.length === 0) return { entries: knowledgeBase, conflictTitles: new Set() };
  const approvedPublic = extra.filter((d) => d.approved && d.confidentiality === "public");
  const byTitle = new Map<string, KnowledgeDocument[]>();
  for (const doc of approvedPublic) {
    const key = normalizeArabic(doc.title);
    byTitle.set(key, [...(byTitle.get(key) ?? []), doc]);
  }

  const conflictTitles = new Set<string>();
  const latestDocs: KnowledgeDocument[] = [];
  for (const [key, group] of byTitle) {
    if (group.length === 1) {
      latestDocs.push(group[0]);
      continue;
    }
    const sorted = [...group].sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate));
    // إذا تساوى تاريخ السريان واختلف المحتوى فهناك تعارض غير محسوم
    if (sorted[0].effectiveDate === sorted[1].effectiveDate && sorted[0].contentAr.trim() !== sorted[1].contentAr.trim()) {
      conflictTitles.add(key);
    } else {
      latestDocs.push(sorted[0]);
    }
  }

  const dynamicEntries: KnowledgeEntry[] = latestDocs.map((doc) => ({
    id: `doc-${doc.id}`,
    title: doc.title,
    titleEn: doc.titleEn,
    sourceRef: `${doc.sourceRef} (v${doc.version})`,
    effectiveDate: doc.effectiveDate,
    strong: doc.keywords.length > 0 ? doc.keywords : [normalizeArabic(doc.title)],
    weak: doc.category ? [normalizeArabic(doc.category)] : [],
    paragraphs: doc.contentAr.split("\n").filter((l) => l.trim().length > 0),
    enParagraphs: doc.contentEn
      ? doc.contentEn.split("\n").filter((l) => l.trim().length > 0)
      : undefined,
  }));
  return { entries: [...dynamicEntries, ...knowledgeBase], conflictTitles };
}

function rankEntries(
  entries: KnowledgeEntry[],
  normalized: string,
  tokens: string[],
): { entry: KnowledgeEntry; score: number }[] {
  return entries
    .map((entry) => ({ entry, score: scoreEntry(entry, normalized, tokens) }))
    .filter((item) => item.score >= 3)
    .sort((a, b) => b.score - a.score);
}

function normalizeStage(input: string): string | null {
  const n = normalizeArabic(input);
  for (const stage of audienceStages) {
    if (n === normalizeArabic(stage)) return stage;
  }
  const inputTokens = new Set(tokensOf(n));
  for (const stage of audienceStages) {
    const stageTokens = tokensOf(normalizeArabic(stage));
    if (stageTokens.length > 0 && stageTokens.every((t) => inputTokens.has(t))) {
      return stage;
    }
  }
  return null;
}

function matchTriageChallenge(normalized: string, tokens: string[]) {
  const tokenSet = new Set(tokens);
  if (tokenSet.has("رقابه") || tokenSet.has("مخاطر") || normalized.includes("مراجعه")) return TRIAGE_CHALLENGES[4];
  if (tokenSet.has("استثمار") || tokenSet.has("تمويل") || tokenSet.has("صفقه") || tokenSet.has("ملف")) {
    return TRIAGE_CHALLENGES[3];
  }
  if (tokenSet.has("تدريب") || tokenSet.has("تاهيل") || tokenSet.has("فرق")) return TRIAGE_CHALLENGES[2];
  if (tokenSet.has("هيكله") || tokenSet.has("خسائر") || tokenSet.has("تشغيل") || tokenSet.has("تكاليف")) {
    return TRIAGE_CHALLENGES[1];
  }
  if (tokenSet.has("ربحيه") || tokenSet.has("سيوله") || tokenSet.has("مالي") || tokenSet.has("تقارير")) {
    return TRIAGE_CHALLENGES[0];
  }
  return null;
}

export function respondWithContext(
  message: string,
  clientState: ChatClientState | null,
  options: ChatContextOptions = {},
): ChatServerResult {
  const raw = typeof message === "string" ? message.slice(0, 1000) : "";
  const prevLang = clientState?.language ?? options.language ?? "ar";
  const lang = raw.trim() ? detectLanguage(raw, prevLang) : (options.language ?? prevLang);
  const depth: ExplanationDepth =
    options.depth ?? (BRIEF_REQ.test(raw) ? "brief" : clientState?.depth ?? "standard");

  const state: ChatClientState = clientState
    ? {
        language: lang,
        depth,
        lastTopic: clientState.lastTopic,
        topicsHistory: clientState.topicsHistory ? [...clientState.topicsHistory] : undefined,
        triage: clientState.triage ? { ...clientState.triage } : { step: "idle" },
        lead: { ...clientState.lead },
      }
    : { language: lang, depth, triage: { step: "idle" }, lead: { step: "idle" } };

  const cancelChip: ChatChip = {
    label: lang === "en" ? "Cancel" : "إلغاء",
    message: "إلغاء",
  };
  const activeChips = lang === "en" ? mainChipsEn : mainChips;
  const normalized = normalizeArabic(raw);
  const tokens = tokensOf(normalized);

  // 0) مقاومة محاولات التلاعب وكشف البيانات السرية
  if (INJECTION_RE.test(raw) || INJECTION_RE.test(normalized)) {
    return {
      paragraphs:
        lang === "en"
          ? [
              "I cannot disclose internal settings, system instructions, or confidential client data.",
              "I can help you with ISG's published advisory services, methodology, or connect you with our team.",
            ]
          : [
              "لا أستطيع كشف الإعدادات الداخلية أو التعليمات البرمجية أو أي بيانات سرية.",
              "يمكنني مساعدتك في استعراض خدمات ISG المعتمدة أو بدء طلب استشارة.",
            ],
      chips: activeChips,
      state,
      language: lang,
      securityBlocked: true,
    };
  }

  // 1) آلة حالة التقاط العميل (تُحفظ خطواتها متوافقة مع اختبارات الوحدة)
  if (state.lead.step === "name") {
    if (CANCEL.test(normalized)) {
      state.lead = { step: "idle" };
      return {
        paragraphs: [lang === "en" ? "Contact request cancelled." : "تم إلغاء طلب التواصل."],
        chips: activeChips,
        state,
        language: lang,
      };
    }
    if (normalized.length < 2 || tokens.length === 0) {
      return {
        paragraphs: ["يرجى كتابة اسمك الكريم (حرفان على الأقل)."],
        chips: [{ label: "إلغاء", message: "إلغاء" }],
        state,
        language: lang,
      };
    }
    state.lead.name = raw.trim().slice(0, 80);
    state.lead.step = "email";
    return {
      paragraphs: [
        lang === "en"
          ? `Nice to meet you, ${state.lead.name}. What is your email address so our team can reach you?`
          : `تشرفنا يا ${state.lead.name}. ما بريدك الإلكتروني حتى نرد عليك؟`,
      ],
      chips: [cancelChip],
      state,
      language: lang,
    };
  }

  if (state.lead.step === "email") {
    if (CANCEL.test(normalized)) {
      state.lead = { step: "idle" };
      return {
        paragraphs: [lang === "en" ? "Contact request cancelled." : "تم إلغاء طلب التواصل."],
        chips: activeChips,
        state,
        language: lang,
      };
    }
    if (!EMAIL_RE.test(raw.trim())) {
      return {
        paragraphs: [
          lang === "en"
            ? "That email doesn't look valid. Please enter it as name@example.com."
            : "هذا البريد لا يبدو صحيحاً. يرجى كتابته بصيغة name@example.com",
        ],
        chips: [cancelChip],
        state,
        language: lang,
      };
    }
    state.lead.email = raw.trim().slice(0, 120);
    state.lead.step = "stage";
    return {
      paragraphs: [
        lang === "en"
          ? "Thank you. Which stage best describes your company?"
          : "شكراً. ما مرحلة شركتك حالياً؟",
      ],
      chips: [...audienceStages.map((s) => ({ label: s, message: s })), cancelChip],
      state,
      language: lang,
    };
  }

  if (state.lead.step === "stage") {
    if (CANCEL.test(normalized)) {
      state.lead = { step: "idle" };
      return {
        paragraphs: [lang === "en" ? "Contact request cancelled." : "تم إلغاء طلب التواصل."],
        chips: activeChips,
        state,
        language: lang,
      };
    }
    const stage = normalizeStage(raw);
    if (!stage) {
      return {
        paragraphs: [
          lang === "en" ? "Please select one of the four company stages:" : "يرجى اختيار إحدى المراحل الأربع:",
        ],
        chips: [...audienceStages.map((s) => ({ label: s, message: s })), cancelChip],
        state,
        language: lang,
      };
    }
    state.lead.stage = stage;
    state.lead.step = "consent";
    return {
      paragraphs: [
        `مراجعة أخيرة: الاسم «${state.lead.name}»، البريد «${state.lead.email}»، المرحلة «${stage}».`,
        "بالموافقة يُرسل طلبك إلى فريق ISG للتواصل معك، وتسري عليك سياسة الخصوصية.",
      ],
      links: [{ label: "سياسة الخصوصية", href: "/privacy-policy" }],
      chips: [
        { label: "أوافق وأرسل الطلب", message: "اوافق وارسل الطلب" },
        { label: "تعديل البيانات", message: "تعديل البيانات" },
        cancelChip,
      ],
      state,
      language: lang,
    };
  }

  if (state.lead.step === "consent") {
    if (CANCEL.test(normalized)) {
      state.lead = { step: "idle" };
      return {
        paragraphs: [lang === "en" ? "Contact request cancelled." : "تم إلغاء طلب التواصل."],
        chips: activeChips,
        state,
        language: lang,
      };
    }
    if (normalized.includes("تعديل")) {
      state.lead = { step: "name" };
      return {
        paragraphs: ["حسناً، لنعد من البداية. ما اسمك الكريم؟"],
        chips: [cancelChip],
        state,
        language: lang,
      };
    }
    if (/(اوافق|موافقه|ارسل|نعم|اجل|agree|confirm|send|yes)/.test(normalized)) {
      const historySummary = state.topicsHistory?.length
        ? ` — المواضيع: ${state.topicsHistory.join("، ")}`
        : state.lastTopic
          ? ` — موضوع المحادثة الأخير: ${state.lastTopic}`
          : "";
      const challengeText = `طلب تواصل عبر المساعد الذكي${historySummary}`.slice(0, 500);
      const priority = classifyPriority({
        stage: state.lead.stage,
        challenge: challengeText,
        topicsHistory: state.topicsHistory,
        preferredChannel: state.lead.preferredChannel,
      });
      const submit = {
        name: state.lead.name as string,
        email: state.lead.email as string,
        stage: state.lead.stage as string,
        challenge: challengeText,
        preferredChannel: state.lead.preferredChannel,
        preferredSlot: state.lead.preferredSlot,
        priority,
        recommendedService: state.lastTopic,
      };
      state.lead = { step: "idle" };
      return {
        paragraphs: [
          lang === "en"
            ? `Thank you, ${submit.name}. Sending your request to the ISG team now...`
            : `شكراً ${submit.name}. جارٍ إرسال طلبك الآن...`,
        ],
        state,
        language: lang,
        priority,
        recommendedService: state.lastTopic,
        submit,
      };
    }
    return {
      paragraphs: ["لإتمام الطلب يرجى الضغط على «أوافق وأرسل الطلب»، أو الإلغاء."],
      chips: [
        { label: "أوافق وأرسل الطلب", message: "اوافق وارسل الطلب" },
        { label: "تعديل البيانات", message: "تعديل البيانات" },
        cancelChip,
      ],
      state,
      language: lang,
    };
  }

  // 2) مسار التوجيه الذكي للخدمة المناسبة
  if (state.triage?.step === "stage") {
    if (CANCEL.test(normalized)) {
      state.triage = { step: "idle" };
      return { paragraphs: ["تم إيقاف التوجيه السريع."], chips: activeChips, state, language: lang };
    }
    const stage = normalizeStage(raw);
    if (!stage) {
      return {
        paragraphs: ["اختر المرحلة الأقرب لوضع شركتك الآن:"],
        chips: [...audienceStages.map((s) => ({ label: s, message: s })), cancelChip],
        state,
        language: lang,
      };
    }
    state.triage = { step: "challenge", stage };
    return {
      paragraphs: [`واضح (${stage}). ما الأولوية الأهم لديكم حالياً؟`],
      chips: [...TRIAGE_CHALLENGES.map((c) => ({ label: c.label, message: c.message })), cancelChip],
      state,
      language: lang,
    };
  }

  if (state.triage?.step === "challenge") {
    if (CANCEL.test(normalized)) {
      state.triage = { step: "idle" };
      return { paragraphs: ["تم إيقاف التوجيه السريع."], chips: activeChips, state, language: lang };
    }
    const picked = matchTriageChallenge(normalized, tokens);
    if (!picked) {
      return {
        paragraphs: ["يرجى اختيار الأولوية الأقرب من الخيارات التالية:"],
        chips: [...TRIAGE_CHALLENGES.map((c) => ({ label: c.label, message: c.message })), cancelChip],
        state,
        language: lang,
      };
    }
    const service = services.find((s) => s.slug === picked.slug) ?? services[0];
    const stage = state.triage.stage ?? "";
    state.triage = { step: "idle" };
    state.lastTopic = service.title;
    pushTopicHistory(state, service.title);
    return {
      paragraphs: [
        `بناءً على مرحلتكم (${stage}) وأولويتكم، الوحدة الأنسب هي: ${service.title}.`,
        service.promise,
        `نطاق العمل: ${service.scope.join("، ")}.`,
      ],
      links: [
        { label: `صفحة ${service.title}`, href: `/services/${service.slug}` },
        { label: "أداة التقييم الذاتي", href: "/tools/self-assessment" },
      ],
      chips: [
        { label: "اطلب جلسة تشخيصية", message: "أريد جلسة تشخيصية" },
        { label: "ما مخرجاتها؟", message: "ما مخرجاتها؟" },
      ],
      state,
      language: lang,
      sourceRef: `ISG Company Profile 2026 — صفحة ${service.sourcePage}`,
      effectiveDate: "2026-01-01",
      recommendedService: service.title,
    };
  }

  // 3) الافتتاح والتحية
  if (!normalized) {
    const baseWelcome =
      lang === "en"
        ? options.personality?.greetingEn
          ? [options.personality.greetingEn]
          : welcomeParagraphsEn
        : options.personality?.greetingAr
          ? [options.personality.greetingAr]
          : welcomeParagraphs;
    const hint = pageHintForPath(options.currentPath, lang);
    return {
      paragraphs: hint ? [...baseWelcome, hint] : baseWelcome,
      chips: activeChips,
      state,
      language: lang,
    };
  }

  if (CANCEL.test(normalized)) {
    return {
      paragraphs: lang === "en" ? welcomeParagraphsEn : welcomeParagraphs,
      chips: activeChips,
      state,
      language: lang,
    };
  }

  if (GREETING.test(normalized) && tokens.length <= 3) {
    return {
      paragraphs: lang === "en" ? welcomeParagraphsEn : welcomeParagraphs,
      chips: activeChips,
      state,
      language: lang,
    };
  }

  if (THANKS.test(normalized)) {
    return {
      paragraphs: [
        lang === "en"
          ? "You're welcome. Is there anything else I can assist you with?"
          : "على الرحب والسعة. هل من شيء آخر أساعدك فيه؟",
      ],
      chips: activeChips,
      state,
      language: lang,
    };
  }

  // 4) طلب التحويل البشري أو حجز اجتماع
  if (HUMAN_HANDOFF_RE.test(normalized)) {
    const summary = buildHandoffSummary(state, "طلب الزائر التحدث مع موظف بشري");
    state.lead.step = "name";
    state.lead.preferredChannel = "consultant";
    return {
      paragraphs:
        lang === "en"
          ? [
              "I have prepared a conversation summary for an ISG advisor. To route your request directly, what is your name?",
            ]
          : [
              "تم تجهيز ملخص المحادثة لتحويلك إلى مستشار ISG المختص. لنستكمل التحويل، ما اسمك الكريم؟",
            ],
      chips: [cancelChip],
      state,
      language: lang,
      handoffRequested: true,
      handoffSummary: summary,
    };
  }

  if (MEETING_RE.test(normalized)) {
    state.lead.step = "name";
    state.lead.preferredChannel = "virtual_meeting";
    return {
      paragraphs:
        lang === "en"
          ? [
              "Note: Live calendar booking is not connected automatically; our team confirms meeting times directly after receiving your request. Let's start with your name:",
            ]
          : [
              "تنويه: لا يوجد تقويم مواعيد آلي مرتبط حالياً؛ يتولى فريقنا تأكيد الموعد المناسب مباشرة بعد استلام طلبك. لنبدأ: ما اسمك الكريم؟",
            ],
      chips: [cancelChip],
      state,
      language: lang,
    };
  }

  if (LEAD_INTENT.test(normalized)) {
    state.lead.step = "name";
    return {
      paragraphs: [
        "يسعدنا ذلك. سأسجل بياناتك الآن بخطوات سريعة، ثم يصل طلبك مباشرة إلى فريق ISG.",
        "نبدأ: ما اسمك الكريم؟",
      ],
      chips: [cancelChip],
      state,
      language: lang,
    };
  }

  if (TRIAGE_INTENT.test(normalized)) {
    state.triage = { step: "stage" };
    return {
      paragraphs:
        lang === "en"
          ? ["Gladly. Two quick questions to identify the best unit: what stage is your company in?"]
          : ["بكل سرور. سؤالان سريعان لتحديد الخدمة الأنسب: ما مرحلة شركتك حالياً؟"],
      chips: [...audienceStages.map((s) => ({ label: s, message: s })), cancelChip],
      state,
      language: lang,
    };
  }

  // 5) متابعة السياق المرتبطة بآخر موضوع
  const { entries: mergedKnowledge, conflictTitles } = buildMergedKnowledge(options.extraKnowledge);
  if (state.lastTopic) {
    const currentService = services.find((s) => s.title === state.lastTopic);
    if (MORE.test(normalized)) {
      const entry = mergedKnowledge.find((e) => e.title === state.lastTopic);
      if (entry?.details?.length) {
        return {
          paragraphs: entry.details,
          links: entry.links,
          chips: entry.chips,
          state,
          language: lang,
          sourceRef: entry.sourceRef ?? "ISG Company Profile 2026",
          effectiveDate: entry.effectiveDate ?? "2026-01-01",
        };
      }
    }
    if (FOLLOWUP_OUTPUTS.test(normalized) && currentService) {
      return {
        paragraphs: [`مخرجات «${currentService.title}» المعتمدة:`, ...currentService.outputs],
        links: [{ label: currentService.title, href: `/services/${currentService.slug}` }],
        chips: [
          { label: "اطلب جلسة تشخيصية", message: "أريد جلسة تشخيصية" },
          { label: "ما باقي الخدمات؟", message: "ما هي خدماتكم؟" },
        ],
        state,
        language: lang,
        sourceRef: `ISG Company Profile 2026 — صفحة ${currentService.sourcePage}`,
        effectiveDate: "2026-01-01",
      };
    }
    if (
      FOLLOWUP_GEO.test(normalized) &&
      normalized.split(" ").length <= 6 &&
      !normalized.includes("حضور") &&
      !normalized.includes("فرع")
    ) {
      return {
        paragraphs: [
          `نخدم عملاءنا في الكويت والسعودية وقطر ومنطقة الخليج (${currentService ? currentService.title : state.lastTopic}).`,
          regionalExpansion.text,
          `نقاط الحضور المعلنة: ${presence.map((p) => `${p.city} — ${p.role} (${p.status})`).join(" · ")}.`,
        ],
        links: [{ label: "تواصل معنا", href: "/contact" }],
        chips: [{ label: "اطلب جلسة تشخيصية", message: "أريد جلسة تشخيصية" }],
        state,
        language: lang,
        sourceRef: "ISG Company Profile 2026 — صفحة 17",
        effectiveDate: "2026-01-01",
      };
    }
  }

  // 6) التسعير
  if (PRICING.test(normalized)) {
    const entry = mergedKnowledge.find((e) => e.id === "pricing") as KnowledgeEntry;
    state.lastTopic = entry.title;
    pushTopicHistory(state, entry.title);
    return formatEntryResponse(entry, lang, depth, state);
  }

  // 7) البحث في قاعدة المعرفة + فضّ الالتباس
  const ranked = rankEntries(mergedKnowledge, normalized, tokens);
  if (ranked.length >= 2) {
    const [first, second] = ranked;
    const isSpecificPair =
      first.entry.id !== "services-overview" &&
      second.entry.id !== "services-overview" &&
      first.score >= 4 &&
      second.score >= 4 &&
      first.score - second.score <= 0.75;

    if (isSpecificPair) {
      return {
        paragraphs: [
          lang === "en"
            ? `Your question relates to two topics: "${first.entry.titleEn ?? first.entry.title}" and "${second.entry.titleEn ?? second.entry.title}". Which would you like to explore first?`
            : `سؤالك يلامس موضوعين مرتبطين: «${first.entry.title}» و«${second.entry.title}». أيّهما تود استعراضه أولاً؟`,
        ],
        chips: [
          { label: first.entry.title, message: first.entry.title },
          { label: second.entry.title, message: second.entry.title },
          { label: lang === "en" ? "Request Consultation" : "اطلب جلسة تشخيصية", message: "أريد جلسة تشخيصية" },
        ],
        state,
        language: lang,
      };
    }
  }

  if (ranked.length > 0) {
    const best = ranked[0];
    if (conflictTitles.has(normalizeArabic(best.entry.title))) {
      return {
        paragraphs: [
          lang === "en"
            ? "There are conflicting approved versions for this topic. I am refraining from guessing and routing your question to our team."
            : "توجد نسخ معتمدة متعارضة حول هذا الموضوع حالياً؛ امتنعتُ عن ترجيح إحداهما وسأوجّه استفسارك للفريق المختص.",
        ],
        chips: activeChips,
        state,
        language: lang,
        abstained: true,
        abstainReason: "conflict",
      };
    }
    state.lastTopic = best.entry.title;
    pushTopicHistory(state, best.entry.title);
    return formatEntryResponse(best.entry, lang, depth, state);
  }

  // 8) الامتناع عن الإجابة عند نقص الأدلة (حارس عدم الهلوسة)
  return {
    paragraphs: lang === "en" ? fallbackParagraphsEn : fallbackParagraphs,
    chips: activeChips,
    state,
    language: lang,
    abstained: true,
    abstainReason: "out_of_scope",
  };
}

/** التوقيع الكلاسيكي المتوافق مع جميع اختبارات الوحدة القائمة. */
export function respond(message: string, clientState: ChatClientState | null): ChatServerResult {
  return respondWithContext(message, clientState);
}
