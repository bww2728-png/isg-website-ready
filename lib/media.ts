/**
 * فهرس الصور المحلية للموقع — المصدر الوحيد لمسارات الصور ونصوصها البديلة.
 * نصوص alt وُصفت هنا بدقة بحسب دور الصورة؛ أُضيفت عبارة «صورة توضيحية» لصور المخزون لأن ملف الشركة 2026 لا يحوي صوراً حقيقية لمشاريع الشركة أو عملائها أو منشآتها، وصور القيادات هي الصور الرسمية من صفحة 16.
 * الأبعاد مقيسة من ملفات WebP الفعلية على القرص، وبعضها مُصغّر بعد التصدير
 * فأرقامه تختلف عن أبعاد المصدر المسجلة في الملف.
 * الصور محلية فقط بحكم سياسة CSP: img-src 'self' data: — لا استضافة خارجية.
 */

export type SiteImage = {
  path: string;
  alt: string;
  license: string;
  source?: string | null;
  creator?: string | null;
  landing?: string | null;
  w: number;
  h: number;
};

export const images = {
  hero: {
    path: "/images/hero.webp",
    alt: "صورة توضيحية — أفق الحي المالي الحديث بالرياض عند الغسق",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1376,
    h: 768,
  },
  regional: {
    path: "/images/regional.webp",
    alt: "صورة توضيحية — أفق مدينة الكويت والواجهة البحرية عند الغسق",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1376,
    h: 768,
  },
  about: {
    path: "/images/about.webp",
    alt: "صورة توضيحية — فريق عمل تنفيذي يراجع الأرقام والبيانات",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  boardroom: {
    path: "/images/boardroom.webp",
    alt: "صورة توضيحية — قاعة اجتماعات تنفيذية حديثة لمجالس الإدارة",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1376,
    h: 768,
  },
  cfo: {
    path: "/images/cfo.webp",
    alt: "صورة توضيحية — مكتب المدير المالي التنفيذي ولوحة المؤشرات",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  restructuring: {
    path: "/images/restructuring.webp",
    alt: "صورة توضيحية — خطوط تشغيل وإنتاج حديثة منظمة",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  training: {
    path: "/images/training.webp",
    alt: "صورة توضيحية — ورشة تدريب وتأهيل مؤسسي حديثة",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  investment: {
    path: "/images/investment.webp",
    alt: "صورة توضيحية — مصافحة تنفيذية لإتمام صفقة استثمارية",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  control: {
    path: "/images/control.webp",
    alt: "صورة توضيحية — توقيع ومراجعة سياسات الرقابة الداخلية والحوكمة",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  audit: {
    path: "/images/audit.webp",
    alt: "صورة توضيحية — مراجعة السجلات والتقارير المالية الدورية",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  warehouse: {
    path: "/images/warehouse.webp",
    alt: "صورة توضيحية — مستودع لوجستي حديث وإدارة مخزون ذكية",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  restaurants: {
    path: "/images/restaurants.webp",
    alt: "صورة توضيحية — مطعم ضيافة راقٍ بتصميم خليجي معاصر",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  wellness: {
    path: "/images/wellness.webp",
    alt: "صورة توضيحية — مركز عافية وتغذية علاجية حديث",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  kitchen: {
    path: "/images/kitchen.webp",
    alt: "صورة توضيحية — مطبخ مركزي تجاري حديث من الستانلس ستيل",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  oilgas: {
    path: "/images/oilgas.webp",
    alt: "صورة توضيحية — منشأة صناعية حديثة لقطاع النفط والغاز",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  health: {
    path: "/images/health.webp",
    alt: "صورة توضيحية — مركز رعاية صحية وتأهيل طبي حديث",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  fintech: {
    path: "/images/fintech.webp",
    alt: "صورة توضيحية — بيئة عمل التقنية المالية وتحليل البيانات",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  ai: {
    path: "/images/ai.webp",
    alt: "صورة توضيحية — مركز بيانات وبنية ذكاء اصطناعي حديثة",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  legal: {
    path: "/images/legal.webp",
    alt: "صورة توضيحية — مكتب استشارات قانونية مؤسسي حديث",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  retail: {
    path: "/images/retail.webp",
    alt: "صورة توضيحية — متجر تجزئة حديث لمنتجات الأم والطفل",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  manufacturing: {
    path: "/images/manufacturing.webp",
    alt: "صورة توضيحية — مصنع حديث بخطوط إنتاج مؤتمتة",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  vending: {
    path: "/images/vending.webp",
    alt: "صورة توضيحية — أجهزة بيع ذاتي ذكية حديثة",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  natural: {
    path: "/images/natural.webp",
    alt: "صورة توضيحية — منتجات طبيعية فاخرة بتصميم عصري",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  media: {
    path: "/images/media.webp",
    alt: "صورة توضيحية — استوديو إعلام وإنتاج فني حديث",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1264,
    h: 848,
  },
  contact: {
    path: "/images/contact.webp",
    alt: "صورة توضيحية — صالة استقبال استشارات تنفيذية حديثة",
    license: "internal",
    source: "isg-studio",
    creator: null,
    landing: null,
    w: 1376,
    h: 768,
  },
} satisfies Record<string, SiteImage>;

export type ImageKey = keyof typeof images;

/**
 * أغلفة المقالات: مفتاح الصورة لكل مقال، والبديل صورة التدريب.
 * مفاتيح ImageKey فقط — تُقرأ عبر images[...] في الصفحات.
 */
// أغلفة المقالات ودراسات الحالة — قيمة فريدة لكل slug، وكلها مفاتيح ImageKey موجودة.
export const articleCovers: Record<string, ImageKey> = {
  // المقالات (قائمة كما هي)
  "who-we-are": "about",
  "sales-growth-performance": "cfo",
  "external-cfo": "boardroom",
  // دراسات الحالة الـ13 (المصدر: صفحات 13–15 من الملف)
  "restaurants-sa": "restaurants",
  "hospitality-equipment-kw": "kitchen",
  "oil-gas-support-kw": "oilgas",
  "healthcare-rehab-kw": "health",
  "wellness-nutrition-kw": "natural",
  "fintech-kw": "fintech",
  "ai-business-kw": "ai",
  "legal-services-kw": "legal",
  "mother-baby-qa": "retail",
  "specialty-retail-gcc": "warehouse",
  "manufacturing-kw": "manufacturing",
  "vending-kw": "vending",
  "natural-products-kw": "restructuring",
};

export const articleCoverFallback: ImageKey = "training";

export type TeamKey = "mina-samuel" | "ahmed-ashraf" | "ilyia-boutros" | "yasmin-rajab" | "abdullah-ayyad";

/**
 * مصدر الصور صفحة 16 من ملف الشركة 2026؛ الصور المضمّنة في الصفحة استُخرجت
 * وقُورنت بالملفات المحلية بارتباط 1.000؛ أسماء الملفات القديمة (ayman / saudi-bd / data)
 * أُبقيت كما هي لتجنب تغيير أصول ثنائية، ومفاتيح الخمسة في `lib/content.ts` مربوطة بأسماء الأشخاص الصحيحة.
 */
export const teamPhotos: Record<TeamKey, SiteImage> = {
  "mina-samuel": {
    path: "/team/mina.webp",
    alt: "مينا صموئيل عبد الملك — الرئيس التنفيذي",
    license: "internal",
    source: null,
    creator: null,
    landing: null,
    w: 395,
    h: 493,
  },
  "ahmed-ashraf": {
    path: "/team/ahmed-ashraf.webp",
    alt: "أحمد أشرف — الرئيس التنفيذي للعمليات",
    license: "internal",
    source: null,
    creator: null,
    landing: null,
    w: 395,
    h: 493,
  },
  "ilyia-boutros": {
    path: "/team/ayman.webp",
    alt: "إيليا بطرس — مدير تطوير الأعمال — الكويت",
    license: "internal",
    source: null,
    creator: null,
    landing: null,
    w: 395,
    h: 493,
  },
  "yasmin-rajab": {
    path: "/team/saudi-bd.webp",
    alt: "ياسمين رجب — مدير تطوير الأعمال — السعودية",
    license: "internal",
    source: null,
    creator: null,
    landing: null,
    w: 395,
    h: 493,
  },
  "abdullah-ayyad": {
    path: "/team/data.webp",
    alt: "عبدالله عياد — مدير تحليل البيانات المالية",
    license: "internal",
    source: null,
    creator: null,
    landing: null,
    w: 395,
    h: 493,
  },
};

/**
 * إسناد الحقوق: التراخيص التي تُلزم بالنسب (by) أو الملكية العامة (pdm) فقط.
 * تراخيص CC0 لا تتطلب إسناداً.
 */
export const imageCredits: { label: string; license: string; creator: string; landing: string }[] = [];
