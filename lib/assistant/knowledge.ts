/**
 * قاعدة معرفة الشات بوت — فهرس مبني حصراً من محتوى الموقع (lib/content.ts).
 * كل إجابة تُعرض على الزائر مأخوذة حرفياً من هذه القاعدة؛ المحرك لا يولّد نصاً جديداً.
 */
import {
  site,
  standards,
  businessTransformation,
  regionalExpansion,
  services,
  pillars,
  journey,
  audiences,
  sectors,
  confidentialityRule,
  presence,
  experienceCountries,
  caseStudies,
  caseStudyAxes,
  deliverableCategories,
  internalAudit,
  insightsArticles,
  team,
  values,
  ctas,
} from "@/lib/content";

export type ChatLink = { label: string; href: string };
export type ChatChip = { label: string; message: string };

export type KnowledgeEntry = {
  id: string;
  title: string;
  titleEn?: string;
  sourceRef?: string;
  effectiveDate?: string;
  /** كلمات قوية: مطابقة أي منها تمنح 3 نقاط. تُخزن بعد التطبيع العربي. */
  strong: string[];
  /** كلمات ضعيفة: كل مطابقة فريدة تمنح نقطة واحدة. */
  weak: string[];
  paragraphs: string[];
  enParagraphs?: string[];
  briefAr?: string;
  briefEn?: string;
  links?: ChatLink[];
  chips?: ChatChip[];
  /** فقرات إضافية تُعرض عند طلب "المزيد" عن الموضوع نفسه. */
  details?: string[];
};

const serviceLink = (slug: string) => ({ label: "صفحة الخدمة", href: `/services/${slug}` });

const cfo = services[0];
const restructuring = services[1];
const training = services[2];
const investment = services[3];

export const knowledgeBase: KnowledgeEntry[] = [
  {
    id: "about",
    title: "عن ISG",
    titleEn: "About ISG",
    sourceRef: "ISG Company Profile 2026 — صفحات 1–3",
    effectiveDate: "2026-01-01",
    briefAr: "ISG شريك استشاري لهيكلة الشركات وتطوير أعمالها وتحوّلها الرقمي والمالي في الكويت والسعودية وقطر.",
    briefEn: "ISG is a Business & Financial Advisory partner specializing in corporate restructuring, management consulting, business development, and investment readiness across Kuwait, Saudi Arabia, and Qatar.",
    enParagraphs: [
      "ISG (Innovative Solutions Gate — Business & Financial Advisory) is a consulting partner for corporate restructuring, business development, and digital & financial transformation.",
      "We work with startups, SMEs, family businesses, and large enterprises across Kuwait (4 years in market, HQ), Saudi Arabia (Al-Narjis Riyadh branch opening before end of 2026), and Qatar.",
      "Our 4-step philosophy: Diagnosis -> Qualification -> Training -> Empowerment.",
    ],
    strong: ["who are you", "about isg", "about company", "من انتم", "عن الشركه", "من هي", "عن isg", "تعريف بالشركه", "شركتكم"],
    weak: ["شريك", "تنفيذي", "هويه", "نبذه", "تتعاملون", "بوابه"],
    paragraphs: [
      site.descriptor,
      site.positioning,
      site.impression,
      `${businessTransformation.title}: ${businessTransformation.text}`,
    ],
    links: [
      { label: "عن ISG", href: "/about" },
      { label: "الرئيسية", href: "/" },
    ],
    chips: [
      { label: "ما خدماتكم؟", message: "ما هي خدماتكم؟" },
      { label: "من الفريق؟", message: "من هم فريق العمل؟" },
    ],
    details: [
      site.coreMessage,
      `قيم العمل لدينا: ${values.map((v) => v.title).join("، ")}.`,
    ],
  },
  {
    id: "presence",
    title: "الحضور الجغرافي",
    titleEn: "Regional Presence",
    sourceRef: "ISG Company Profile 2026 — صفحة 17",
    effectiveDate: "2026-01-01",
    enParagraphs: [
      "Declared presence: Kuwait (Headquarters — active), Riyadh Al-Narjis District, Saudi Arabia (opening before end of 2026), and Qatar (active projects).",
      "Project experience covers 4 GCC countries: Kuwait, Saudi Arabia, UAE, and Qatar.",
    ],
    strong: ["where", "location", "office", "riyadh", "kuwait", "qatar", "حضور", "فروع", "فرع", "مقر", "اين تتواجدون", "وين تتواجدون", "مكاتب", "الرياض", "النرجس"],
    weak: ["قطر", "الكويت", "السعودية", "الامارات"],
    paragraphs: [
      regionalExpansion.text,
      `نقاط الحضور المعلنة: ${presence.map((p) => `${p.city} — ${p.role} (${p.status})`).join(" · ")}.`,
      `دول نماذج أعمالنا وخبراتنا — وليست نقاط حضور — هي: ${experienceCountries.join("، ")}.`,
    ],
    links: [{ label: "عن ISG", href: "/about" }],
    chips: [
      { label: "ما خدماتكم؟", message: "ما هي خدماتكم؟" },
      { label: "كيف أتواصل معكم؟", message: "كيف أتواصل معكم؟" },
    ],
  },
  {
    id: "services-overview",
    title: "الخدمات",
    titleEn: "Advisory Services",
    sourceRef: "ISG Company Profile 2026 — صفحة 7",
    effectiveDate: "2026-01-01",
    enParagraphs: [
      "ISG delivers 6 integrated advisory units:",
      "01 Financial Advisory & Fractional CFO — turning numbers into actionable profit and liquidity decisions.",
      "02 Restructuring & Business Development — redesigning operating, financial, and organizational models.",
      "03 Institutional Training & Qualification — building internal team capability that lasts.",
      "04 Investment Readiness & Deal Support — preparing companies to face investors with confidence.",
      "05 Internal Control & Risk Management — evaluating internal controls, risk, and compliance (KSA internal audit accreditation is currently in progress).",
      "06 Investment File & Deal Readiness — preparing investment memorandums and Due Diligence data rooms.",
    ],
    strong: ["services", "what do you do", "advisory", "خدماتكم", "ماذا تقدمون", "الخدمات", "تقدمون", "تخدمون", "خدماتكم؟"],
    weak: ["خدمه", "خدمات", "عروضكم", "اعمالكم"],
    paragraphs: [
      "نقدّم ست خدمات رسمية تغطي رحلة الشركة: الاستشارات المالية والمدير المالي الخارجي، وإعادة الهيكلة وتطوير الأعمال، والتدريب والتأهيل المؤسسي، والجاهزية الاستثمارية ودعم الصفقات، والرقابة الداخلية وإدارة المخاطر، والملف الاستثماري والجاهزية للصفقات:",
      ...services.map((s) => `${s.number} — ${s.title}: ${s.promise}`),
    ],
    links: [{ label: "كل الخدمات", href: "/services" }],
    chips: services.map((s) => ({ label: s.title, message: `أخبرني عن ${s.title}` })),
    details: [
      "منهج العمل: " + pillars.map((p) => `${p.title} — ${p.text}`).join(" | "),
    ],
  },
  {
    id: "service-cfo",
    title: cfo.title,
    strong: ["fractional cfo", "financial advisory", "cfo", "المدير المالي", "مدير مالي", "cfo خارجي", "خدمه ماليه"],
    weak: ["مالي", "تقارير", "سيوله", "ربحيه", "موازنه", "تدفقات", "مؤشرات ماليه", "مجلس اداره"],
    paragraphs: [
      `${cfo.title} — ${cfo.promise}`,
      cfo.marketing,
      cfo.broader,
      `المخرجات: ${cfo.outputs.join("، ")}.`,
    ],
    links: [serviceLink(cfo.slug), { label: "مقال: متى تحتاج الشركة إلى CFO خارجي؟", href: "/insights/external-cfo" }],
    chips: [
      { label: "اطلب جلسة تشخيصية", message: "أريد جلسة تشخيصية" },
      { label: "ما باقي الخدمات؟", message: "ما هي خدماتكم؟" },
    ],
    details: cfo.problems.map((p) => `${p.problem}: ${p.offer} — النتيجة: ${p.change}.`),
  },
  {
    id: "service-restructuring",
    title: restructuring.title,
    strong: ["restructuring", "turnaround", "losses", "اعاده هيكله", "اعادة هيكلة", "هيكله", "خسائر", "تعافي", "تطوير اعمال"],
    weak: ["هوامش", "تكاليف", "تسعير", "تسريب", "كفاءه", "نموذج تشغيلي", "مصروفات"],
    paragraphs: [
      `${restructuring.title} — ${restructuring.promise}`,
      restructuring.marketing,
      `المخرجات: ${restructuring.outputs.join("، ")}.`,
    ],
    links: [serviceLink(restructuring.slug)],
    chips: [
      { label: "اطلب جلسة تشخيصية", message: "أريد جلسة تشخيصية" },
      { label: "حالات مشابهة", message: "هل لديكم أعمال أو دراسات حالة؟" },
    ],
    details: [
      ...restructuring.blocks
        .filter((b) => b.kind === "phases")
        .flatMap((b) => [b.intro, ...b.items.map((i) => `${i.title}: ${i.text}`)]),
      ...restructuring.problems.map((p) => `${p.problem}: ${p.offer} — النتيجة: ${p.change}.`),
    ],
  },
  {
    id: "service-training",
    title: training.title,
    strong: ["training", "upskilling", "capacity building", "تدريب", "تأهيل", "تاهيل", "ورش", "نقل قدره", "برامج تدريبيه"],
    weak: ["فرق", "قدرات", "محاسبه", "موازنات", "قراءه التقارير", "تدريب الموظفين"],
    paragraphs: [
      `${training.title} — ${training.promise}`,
      training.marketing,
      training.broader,
      `المخرجات: ${training.outputs.join("، ")}.`,
    ],
    links: [serviceLink(training.slug)],
    chips: [
      { label: "اطلب جلسة تشخيصية", message: "أريد جلسة تشخيصية" },
    ],
    details: [
      ...training.blocks
        .filter((b) => b.kind === "audiences")
        .flatMap((b) => b.items.map((i) => `${i.title}: ${i.text}`)),
      ...training.problems.map((p) => `${p.problem}: ${p.offer} — النتيجة: ${p.change}.`),
    ],
  },
  {
    id: "service-investment",
    title: investment.title,
    strong: ["investment readiness", "due diligence", "fundraising", "استثمار", "مستثمر", "تمويل", "ملف استثماري", "جاهزيه استثماريه", "صفقه", "استثماريه"],
    weak: ["نموذج مالي", "تقييم", "تفاوض", "عروض", "فرصه", "مستثمرين"],
    paragraphs: [
      `${investment.title} — ${investment.promise}`,
      investment.marketing,
      investment.broader,
      `المخرجات: ${investment.outputs.join("، ")}.`,
    ],
    links: [serviceLink(investment.slug), { label: "إخلاء المسؤولية الاستثمارية", href: "/investment-disclaimer" }],
    chips: [
      { label: "مراحل الخدمة؟", message: "ما هي مراحل خدمة الجاهزية الاستثمارية؟" },
      { label: "اطلب جلسة تشخيصية", message: "أريد جلسة تشخيصية" },
    ],
    details: [
      ...investment.blocks
        .filter((b) => b.kind === "stages")
        .flatMap((b) => [b.note, ...b.items.map((i) => `${i.title}: ${i.text}`)]),
      ...investment.problems.map((p) => `${p.problem}: ${p.offer} — النتيجة: ${p.change}.`),
    ],
  },
  {
    id: "service-internal-control",
    title: services[4].title,
    strong: ["internal control", "internal audit", "risk management", "رقابه داخليه", "اداره المخاطر", "المراجعه الداخليه", "امتثال", "ضوابط داخليه"],
    weak: ["رقابه", "مخاطر", "سياسات", "صلاحيات", "مجلس اداره", "ملاحظات"],
    paragraphs: [
      `${services[4].title} — ${services[4].promise}`,
      `النطاق: ${services[4].scope.join("، ")}.`,
      `${internalAudit.lead}`,
      `حالة اعتماد المراجعة الداخلية في ${internalAudit.accreditation.country}: ${internalAudit.accreditation.status} — ${internalAudit.accreditation.text}`,
      `مكوّنات المراجعة الداخلية: ${internalAudit.components.map((c) => c.title).join("، ")}.`,
    ],
    links: [serviceLink(services[4].slug)],
    chips: [
      { label: "اطلب جلسة تشخيصية", message: "أريد جلسة تشخيصية" },
      { label: "حالات مشابهة", message: "هل لديكم أعمال أو دراسات حالة؟" },
    ],
    details: internalAudit.components.map((c) => `${c.title}: ${c.text}`),
  },
  {
    id: "service-investment-file",
    title: services[5].title,
    strong: ["ملف استثماري", "الملف الاستثماري", "غرفه بيانات", "بيانات المستثمر", "جاهزيه للصفقات"],
    weak: ["ملف", "مستثمر", "صفقه", "شراكه", "فحص"],
    paragraphs: [
      `${services[5].title} — ${services[5].promise}`,
      `النطاق: ${services[5].scope.join("، ")}.`,
      services[5].broader,
    ],
    links: [serviceLink(services[5].slug), { label: "إخلاء المسؤولية الاستثمارية", href: "/investment-disclaimer" }],
    chips: [{ label: "اطلب جلسة تشخيصية", message: "أريد جلسة تشخيصية" }],
  },
  {
    id: "business-transformation",
    title: businessTransformation.title,
    strong: ["التحول المؤسسي", "التحول الرقمي", "الذكاء الاصطناعي", "اتمته", "erp", "business transformation"],
    weak: ["نظم حديثه", "تقارير", "كفاءه", "بيانات", "دورات عمل"],
    paragraphs: [
      `${businessTransformation.eyebrow} — ${businessTransformation.title}`,
      businessTransformation.text,
      `المعيار المرجعي: ${standards.join(" و")}.`,
    ],
    links: [{ label: "عن ISG", href: "/about" }, { label: "الخدمات", href: "/services" }],
    chips: [
      { label: "ساعدني أختار الخدمة", message: "ساعدني أختار الخدمة المناسبة" },
      { label: "اطلب جلسة تشخيصية", message: "أريد جلسة تشخيصية" },
    ],
  },
  {
    id: "pricing",
    title: "التكلفة والأسعار",
    titleEn: "Pricing & Engagement Scope",
    sourceRef: "ISG Company Profile 2026 — صفحة 18",
    effectiveDate: "2026-01-01",
    enParagraphs: [
      "Fees are not published as fixed packages because scope depends on company size, complexity, and required deliverables.",
      "Every engagement starts with an initial diagnostic session to assess your current state and define a tailored scope.",
    ],
    strong: ["price", "pricing", "cost", "fees", "how much", "اسعار", "تكلفه", "كم تاخذون", "رسوم", "تكاليف الخدمه", "سعر الخدمه", "سعر الاستشاره", "سعر الجلسه", "كم تكلفه", "كم التكلفه", "بكم الخدمه"],
    weak: ["مجانا", "مجاني", "دفع"],
    paragraphs: [
      "لا تُعلن الأسعار على الموقع؛ لأن نطاق العمل يختلف من شركة إلى أخرى حسب حجم التحدي والمحاور المطلوبة.",
      `الطريقة المتبعة: جلسة تشخيص أولى تحدد موضع الشركة والخطوة الأكثر تأثيراً، ثم يُصمم نطاق العمل عليها. ${ctas.evaluate}`,
    ],
    links: [{ label: "صفحة التواصل", href: "/contact" }],
    chips: [
      { label: "سجّل بياناتي للتواصل", message: "أريد التواصل معكم" },
      { label: "أداة التقييم", message: "أخبرني عن أداة التقييم الذاتي" },
    ],
  },
  {
    id: "contact",
    title: "التواصل",
    titleEn: "Contact Information",
    sourceRef: "ISG Company Profile 2026 — صفحتا 16 و18",
    effectiveDate: "2026-01-01",
    enParagraphs: [
      `Email: ${site.contactEmail}`,
      `Official phone lines: ${site.phones.map((p) => `${p.country} ${p.value}`).join(" · ")}`,
      "You can also request a consultation or human advisor follow-up directly here in chat or via /contact.",
    ],
    strong: ["contact", "email", "phone", "call", "كيف اتواصل", "تواصل معكم", "واتساب", "واتس", "ايميل", "ايميلكم", "بريدكم", "البريد الالكتروني", "رقم الهاتف", "بيانات التواصل", "اريد التواصل"],
    weak: ["اتصال", "تواصل", "بريد", "هاتف", "مواعيد"],
    paragraphs: [
      `البريد الإلكتروني: ${site.contactEmail}`,
      `مكالمة هاتفية: ${site.phones.map((p) => `${p.country} ${p.value}`).join(" · ")}.`,
      "الأرقام المعلنة هي أرقام الاتصال الرسمية الواردة في ملف الشركة 2026، ولا يتوفر تأكيد رسمي على توفّر خدمة واتساب على هذين الرقمين، لذلك لا نعرضهما كأرقام واتساب.",
      `ويمكنك إرسال طلبك مباشرة من هنا: سجّل اسمك وبريدك ومرحلة شركتك عبر الشات، أو من صفحة التواصل في الموقع.`,
    ],
    links: [{ label: "صفحة التواصل", href: "/contact" }],
    chips: [
      { label: "سجّل بياناتي الآن", message: "أريد التواصل معكم" },
      { label: "اطلب جلسة تشخيصية", message: "أريد جلسة تشخيصية" },
    ],
  },
  {
    id: "assessment",
    title: "أداة التقييم الذاتي",
    strong: ["تقييم ذاتي", "اداه التقييم", "التقييم الذاتي", "تشخيص ذاتي", "اختبر شركتي", "التقييم"],
    weak: ["تقييم", "تشخيص", "اداه", "اختبار"],
    paragraphs: [
      "أداة التقييم الذاتي: 15 سؤالاً تغطي أربعة محاور — المحور المالي، والعمليات، والفريق، والجاهزية للاستثمار.",
      "النتيجة فورية وتحدد الشريحة التي تمثلها شركتك مع توصيات محددة لكل محور، وتنتهي بخطوة عملية تربطك بالخدمة المناسبة.",
      "الأداة مجانية، ولا تحفظ أي بيانات تُدخلها.",
    ],
    links: [{ label: "ابدأ التقييم الآن", href: "/tools/self-assessment" }],
    chips: [{ label: "اطلب جلسة تشخيصية", message: "أريد جلسة تشخيصية" }],
  },
  {
    id: "industries",
    title: "القطاعات",
    strong: ["قطاعات", "قطاع", "مجالات", "صناعات", "تخدمون من"],
    weak: ["صحه", "تجزئه", "اغذيه", "تقنيه", "تصنيع", "عائليه", "مستشفيات", "مطاعم", "منتجات طبيعيه", "اعلام", "انتاج فني"],
    paragraphs: [
      "نعمل في القطاعات التالية، والتدخل يُصمّم حسب الأولوية لا حسب القطاع:",
      ...sectors.map((s) => `${s.name}: ${s.note}`),
      "ملف 2026 يذكر «13 قطاعاً في النماذج المعروضة» بينما يسرد 14 تصنيفاً؛ لذلك لا نعرض إجمالياً للقطاعات في الموقع ولا في هذا المساعد حتى تأكيد الشركة.",
    ],
    links: [{ label: "صفحة القطاعات", href: "/industries" }],
    chips: [{ label: "ما خدماتكم؟", message: "ما هي خدماتكم؟" }],
  },
  {
    id: "audiences",
    title: "من نخدم",
    strong: ["شركتي", "مرحلتي", "من تخدمون", "شركه قائمه", "شركه متعثره", "شركه ناميه", "ابحث عن استثمار"],
    weak: ["قائمه", "متعثره", "نمو", "استثمار", "مرحله"],
    paragraphs: [
      "نعمل مع الملاك والإدارات في أربع مراحل، ولكل مرحلة تركيز مختلف:",
      ...audiences.map((a) => `${a.title}: ${a.need} — ${a.service}`),
    ],
    links: [{ label: "حدد مرحلة شركتك بالتقييم", href: "/tools/self-assessment" }],
  },
  {
    id: "team",
    title: "القيادة وفريق العمل",
    strong: ["الفريق", "فريق العمل", "من هم", "المستشارين", "قيادات"],
    weak: ["مينا", "احمد", "ياسمين", "ايليا", "عبدالله", "رئيس تنفيذي"],
    paragraphs: [
      "فريق ISG:",
      ...team.map((t) => `${t.name} — ${t.role}`),
      "القادة الخمسة المعلنون في ملف 2026 هم: مينا صموئيل عبد الملك، وأحمد أشرف، وإيليا بطرس، وياسمين رجب، وعبدالله عياد؛ ونصفهم بـ«القيادة وفريق العمل» كما ورد في الملف، ولا نصفهم بـ«المؤسسون» دون تأكيد مستقل.",
      "صورهم المعروضة هي صورهم الرسمية من صفحة 16 من ملف الشركة 2026، والفريق ككل يضم خمسة عشر متخصصاً.",
    ],
    links: [{ label: "عن ISG", href: "/about" }],
  },
  {
    id: "cases",
    title: "الأعمال ودراسات الحالة",
    strong: ["دراسات حاله", "دراسه حاله", "اعمالكم", "الاعمال", "مراجع", "حالات سابقه", "اعمال سابقه"],
    weak: ["حالات", "خبره", "تجربه", "نتائج"],
    paragraphs: [
      confidentialityRule,
      `لذلك نعرض حالات مجهولة الهوية تشرح المنهجية على أربعة محاور ثابتة — ${caseStudyAxes.join("، ")}:`,
      ...caseStudies.map((cs) => `${cs.sector} — ${cs.title}`),
      "ربط أي دراسة حالة بخدمة معينة تنظيم داخلي غير مصنّف رسمياً في ملف 2026، ولذلك لا يُعرض للزائر ولا يُقدَّم كحقيقة صادرة عن الشركة.",
    ],
    links: [{ label: "صفحة الأعمال", href: "/case-studies" }],
    chips: [{ label: "ما خدماتكم؟", message: "ما هي خدماتكم؟" }],
  },
  {
    id: "unconfirmed",
    title: "معلومات تحتاج تأكيد الشركة",
    strong: ["غير مؤكد", "مؤكد", "تأكيد", "رسمي", "لينكدان", "لينكد إن", "واتساب", "النطاق", "الدومين", "الاعتماد"],
    weak: ["مصدر", "توثيق", "توضيح"],
    paragraphs: [
      "هذه نقاط غير محسومة في ملف الشركة 2026، ونذكرها بوضوح بدل التخمين:",
      "النطاق الرسمي للموقع غير مؤكد — البريد الرسمي في الملف من نطاق isgkw.com، ولا نستنتج النطاق من البريد.",
      "حساب LinkedIn الرسمي غير مذكور في الملف، ولذلك لا يُعرض رابط ولا يُعلن في البيانات المنظمة حتى تأكيد الشركة.",
      "توفّر خدمة واتساب على رقمي الاتصال غير مؤكد؛ الرقمان أرقام هاتف رسمية فقط.",
      "حالة افتتاح فرع الرياض (حي النرجس) معلنة في الملف بأنها قبل نهاية 2026، وتحتاج تأكيد الشركة.",
      "اعتماد المراجعة الداخلية في السعودية مذكور في ملف 2026 بأنه «قيد الإجراء»، ولا ندّعي اكتماله.",
      "إجمالي عدد القطاعات غير محسوم (13 في النماذج المعروضة مقابل 14 تصنيفاً)، ولذلك لا يُنشر إجمالي.",
    ],
    links: [{ label: "عن ISG", href: "/about" }],
  },
  {
    id: "deliverables",
    title: "المخرجات",
    strong: ["المخرجات", "مخرجات", "تسليمات", "وش تسلمون", "ماذا تسلمون"],
    weak: ["تقارير", "نماذج", "لوحات", "دراسات"],
    paragraphs: [
      "تصدر المخرجات في تسع فئات، وتُسلَّم بالعربية أو الإنجليزية وبهوية الشركة عند الطلب:",
      ...deliverableCategories.map((c) => `${c.title}: ${c.items.join("، ")}.`),
    ],
    links: [{ label: "الخدمات والمخرجات", href: "/services" }],
  },
  {
    id: "articles",
    title: "الرؤى والمقالات",
    strong: ["مقالات", "الرؤى", "محتوى", "اقرا", "مقال"],
    weak: ["رؤى", "نصائح"],
    paragraphs: [
      "الرؤى قسم محتوى تشرح فيه كل قطعة فكرة واحدة وتنتهي بخطوة عملية. المقالات المتاحة الآن:",
      ...insightsArticles.map((a) => `${a.title} (${a.readingTime})`),
    ],
    links: [
      ...insightsArticles.map((a) => ({ label: a.title, href: `/insights/${a.slug}` })),
      { label: "كل الرؤى", href: "/insights" },
    ],
  },
  {
    id: "confidentiality",
    title: "السرية والخصوصية",
    strong: ["سريه", "خصوصيه", "بياناتي", "حمايه البيانات", "متابته"],
    weak: ["سرية", "خصوصية", "بيانات", "عملاء"],
    paragraphs: [
      confidentialityRule,
      "بيانات نموذج التواصل تُستخدم للرد على طلبك فقط، ولا تُشارك مع أي طرف ثالث. التفاصيل في سياسة الخصوصية.",
    ],
    links: [{ label: "سياسة الخصوصية", href: "/privacy-policy" }],
  },
  {
    id: "method",
    title: "المنهج وطريقة العمل",
    strong: ["منهج", "كيف تعملون", "طريقة عملكم", "المراحل", "رحلة العمل", "خطوات"],
    weak: ["منهجيه", "خطه", "عمل"],
    paragraphs: [
      "المنهج في ست محطات متصلة:",
      ...journey.map((j) => `${j.title}: ${j.text}`),
    ],
    links: [{ label: "الخدمات", href: "/services" }],
    chips: [{ label: "ما خدماتكم؟", message: "ما هي خدماتكم؟" }],
  },
];

/** الرد الافتتاحي عند فتح الشات. */
export const welcomeParagraphs = [
  `أهلاً بك. أنا مساعد ISG الإلكتروني — أجيب عن أسئلتك حول خدماتنا وقطاعاتنا وطريقة عملنا من محتوى الموقع نفسه.`,
  "كيف أساعدك اليوم؟",
];

export const mainChips: ChatChip[] = [
  { label: "ما خدماتكم؟", message: "ما هي خدماتكم؟" },
  { label: "كم التكلفة؟", message: "كم تكلفة خدماتكم؟" },
  { label: "كيف أتواصل معكم؟", message: "كيف أتواصل معكم؟" },
  { label: "أداة التقييم الذاتي", message: "أخبرني عن أداة التقييم الذاتي" },
  { label: "ساعدني أختار الخدمة", message: "ساعدني أختار الخدمة المناسبة" },
];

/** رد الأمان عند السقوط خارج النطاق. */
export const fallbackParagraphs = [
  "هذا السؤال خارج ما يمكنني الإجابة عنه بدقة من محتوى الموقع — ولن أخمّن إجابة.",
  "استطيع مساعدتك في: الخدمات الست، القطاعات، التكلفة وطريقة التسعير، أداة التقييم الذاتي، دراسات الحالة، المقالات، الفريق، السرية والخصوصية، أو تسجيل بياناتك للتواصل.",
];

export const welcomeParagraphsEn = [
  "Welcome. I am the ISG Business & Financial Advisory Assistant — I answer exclusively from ISG's approved official profile and services, without guessing.",
  "How can I help you today?",
];

export const mainChipsEn: ChatChip[] = [
  { label: "Our Services", message: "What are your services?" },
  { label: "Pricing & Scope", message: "How much do your services cost?" },
  { label: "Contact Us", message: "How can I contact you?" },
  { label: "Help Me Choose", message: "Help me choose the right service" },
];

export const fallbackParagraphsEn = [
  "This question falls outside ISG's approved public profile or lacks sufficient verified information.",
  "I can help you with ISG's 6 advisory services, methodology, industries, case studies, regional presence, or connect you directly with a human advisor.",
];
