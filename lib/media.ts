/**
 * فهرس الصور المحلية للموقع — المصدر الوحيد لمسارات الصور ونصوصها البديلة.
 * المسارات ونصوص alt منقولة حرفياً من manifest_final.json (لا تُعاد صياغتها).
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
    alt: "أفق مدينة الرياض — سوق تنمو فيه الشركات",
    license: "pdm",
    source: "flickr",
    creator: "MNmagic",
    landing: "https://www.flickr.com/photos/21416599@N08/19635135252",
    w: 936,
    h: 527,
  },
  regional: {
    path: "/images/regional.webp",
    alt: "واجهة بحرية لمدينة خليجية — حضور إقليمي",
    license: "by",
    source: "flickr",
    creator: "Francisco Anzola",
    landing: "https://www.flickr.com/photos/10345599@N03/26923980721",
    w: 1024,
    h: 576,
  },
  about: {
    path: "/images/about.webp",
    alt: "فريق عمل حول طاولة اجتماعات يدرس الأرقام",
    license: "cc0",
    source: "stocksnap",
    creator: "Startup Stock Photos",
    landing: "https://stocksnap.io/photo/team-meeting-69TMH4ITIE",
    w: 960,
    h: 640,
  },
  boardroom: {
    path: "/images/boardroom.webp",
    alt: "قاعة اجتماعات جاهزة للقرار",
    license: "cc0",
    source: "rawpixel",
    creator: null,
    landing: "https://www.rawpixel.com/image/5950785/free-public-domain-cc0-photo",
    w: 1024,
    h: 576,
  },
  cfo: {
    path: "/images/cfo.webp",
    alt: "تقارير مالية وآلة حاسبة على مكتب",
    license: "cc0",
    source: "stocksnap",
    creator: "Negative Space",
    landing: "https://stocksnap.io/photo/calculator-numbers-Y2GUBQIPXD",
    w: 960,
    h: 640,
  },
  restructuring: {
    path: "/images/restructuring.webp",
    alt: "خط إنتاج في مصنع بعد إعادة هيكلة التشغيل",
    license: "cc0",
    source: "rawpixel",
    creator: "U.S. Department of Agriculture",
    landing: "https://www.rawpixel.com/image/3307063/free-photo-image-production-line-assembly-production-worker",
    w: 1273,
    h: 849,
  },
  training: {
    path: "/images/training.webp",
    alt: "ورشة تدريب مؤسسي أمام شاشة عرض",
    license: "cc0",
    source: "rawpixel",
    creator: "Bureau of Educational and Cultural Affairs",
    landing: "https://www.rawpixel.com/image/6200667/iwoc-2018-exchange-usa-march-29-2018",
    w: 1200,
    h: 799,
  },
  investment: {
    path: "/images/investment.webp",
    alt: "مصافحة بين طرفي صفقة على طاولة عمل",
    license: "cc0",
    source: "stocksnap",
    creator: "Kristin Hardwick",
    landing: "https://stocksnap.io/photo/work-business-J5LXKNDREC",
    w: 960,
    h: 640,
  },
  control: {
    path: "/images/control.webp",
    alt: "توقيع مستندات ضبط وحوكمة",
    license: "cc0",
    source: "rawpixel",
    creator: null,
    landing: "https://www.rawpixel.com/image/5942999/free-public-domain-cc0-photo",
    w: 1024,
    h: 682,
  },
  audit: {
    path: "/images/audit.webp",
    alt: "مراجعة مستندات ومحاضر مالية",
    license: "cc0",
    source: "stocksnap",
    creator: "Matt Moloney",
    landing: "https://stocksnap.io/photo/paperwork-desk-A5DG6YREVH",
    w: 960,
    h: 640,
  },
  warehouse: {
    path: "/images/warehouse.webp",
    alt: "رفوف مستودع منظمة — إدارة مخزون",
    license: "by",
    source: "flickr",
    creator: "USDAgov",
    landing: "https://www.flickr.com/photos/41284017@N08/6098233848",
    w: 954,
    h: 636,
  },
  restaurants: {
    path: "/images/restaurants.webp",
    alt: "صالة مطعم — قطاع المطاعم والضيافة",
    license: "cc0",
    source: "rawpixel",
    creator: null,
    landing: "https://www.rawpixel.com/image/5905263/photo-image-public-domain-table-room",
    w: 972,
    h: 648,
  },
  kitchen: {
    path: "/images/kitchen.webp",
    alt: "مطبخ احترافي — معدات وتشغيل",
    license: "cc0",
    source: "rawpixel",
    creator: "libraryofcongress",
    landing: "https://www.rawpixel.com/image/6290889/barrys-pastry-shop-lowell-massachusetts",
    w: 1024,
    h: 682,
  },
  oilgas: {
    path: "/images/oilgas.webp",
    alt: "منشأة صناعية للنفط والغاز",
    license: "cc0",
    source: "rawpixel",
    creator: "Carol M Highsmith",
    landing: "https://www.rawpixel.com/image/3094090/free-photo-image-oil-industry-energy",
    w: 1024,
    h: 682,
  },
  health: {
    path: "/images/health.webp",
    alt: "رعاية صحية — رعاية المريض",
    license: "cc0",
    source: "stocksnap",
    creator: "Direct Media",
    landing: "https://stocksnap.io/photo/senior-doctor-TMNVHGYBTL",
    w: 900,
    h: 1200,
  },
  fintech: {
    path: "/images/fintech.webp",
    alt: "بطاقة دفع وهاتف — تقنية مالية",
    license: "cc0",
    source: "flickr",
    creator: "rkztcxab30",
    landing: "https://www.flickr.com/photos/193956704@N03/51488976478",
    w: 864,
    h: 576,
  },
  ai: {
    path: "/images/ai.webp",
    alt: "ممر خوادم مركز بيانات",
    license: "cc0",
    source: "rawpixel",
    creator: "U.S. Department of Energy",
    landing: "https://www.rawpixel.com/image/3322350/free-photo-image-server-computer-supercomputer",
    w: 1200,
    h: 799,
  },
  legal: {
    path: "/images/legal.webp",
    alt: "مجلدات قانونية في مكتب محاماة",
    license: "cc0",
    source: "rawpixel",
    creator: null,
    landing: "https://www.rawpixel.com/image/5962285/free-public-domain-cc0-photo",
    w: 1024,
    h: 682,
  },
  retail: {
    path: "/images/retail.webp",
    alt: "رفوف متجر تجزئة",
    license: "cc0",
    source: "stocksnap",
    creator: "Mali Maeder",
    landing: "https://stocksnap.io/photo/containers-bins-N2BQ8LTZWT",
    w: 957,
    h: 638,
  },
  manufacturing: {
    path: "/images/manufacturing.webp",
    alt: "ماكينة تصنيع دقيقة",
    license: "cc0",
    source: "rawpixel",
    creator: null,
    landing: "https://www.rawpixel.com/image/5943482/free-public-domain-cc0-photo",
    w: 1024,
    h: 682,
  },
  vending: {
    path: "/images/vending.webp",
    alt: "آلة بيع ذاتي — تشغيل آلي",
    license: "cc0",
    source: "stocksnap",
    creator: "Tim Sullivan",
    landing: "https://stocksnap.io/photo/vending-machine-QQTMJUHBEK",
    w: 957,
    h: 638,
  },
  natural: {
    path: "/images/natural.webp",
    alt: "شتلة في تربة — منتجات طبيعية",
    license: "cc0",
    source: "rawpixel",
    creator: null,
    landing: "https://www.rawpixel.com/image/5906012/photo-image-white-background-public-domain-leaf",
    w: 1018,
    h: 679,
  },
  media: {
    path: "/images/media.webp",
    alt: "كاميرا تصوير — إعلام وإنتاج فني",
    license: "cc0",
    source: "stocksnap",
    creator: "Jakob Owens",
    landing: "https://stocksnap.io/photo/people-man-CCYJRTQEF7",
    w: 900,
    h: 1125,
  },
  contact: {
    path: "/images/contact.webp",
    alt: "أفق مدينة خليجية عند الغروب",
    license: "by",
    source: "flickr",
    creator: "JackVersloot",
    landing: "https://www.flickr.com/photos/80749232@N00/5023996893",
    w: 652,
    h: 367,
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

export type TeamKey = "mina" | "ahmed-ashraf" | "saudi-bd" | "data";

/**
 * صور الفريق. ملف manifest_final.json لا يحمل بيانات ترخيص لها، لذلك تُعامل
 * كأصول داخلية مخصّصة للمشروع (license: "internal") ولا تدخل في صفحة الحقوق.
 */
export const teamPhotos: Record<TeamKey, SiteImage> = {
  mina: {
    path: "/team/mina.webp",
    alt: "مينا صموئيل — الرئيس التنفيذي",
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
  "saudi-bd": {
    path: "/team/saudi-bd.webp",
    alt: "مدير تطوير الأعمال — السعودية",
    license: "internal",
    source: null,
    creator: null,
    landing: null,
    w: 395,
    h: 493,
  },
  data: {
    path: "/team/data.webp",
    alt: "مدير تحليل البيانات المالية",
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
export const imageCredits: { label: string; license: string; creator: string; landing: string }[] = [
  {
    label: "الصورة الرئيسية",
    license: "PDM 1.0",
    creator: "MNmagic",
    landing: "https://www.flickr.com/photos/21416599@N08/19635135252",
  },
  {
    label: "الصورة الإقليمية",
    license: "CC BY 2.0",
    creator: "Francisco Anzola",
    landing: "https://www.flickr.com/photos/10345599@N03/26923980721",
  },
  {
    label: "صورة المستودع",
    license: "CC BY 2.0",
    creator: "USDAgov",
    landing: "https://www.flickr.com/photos/41284017@N08/6098233848",
  },
  {
    label: "صورة صفحة التواصل",
    license: "CC BY 2.0",
    creator: "JackVersloot",
    landing: "https://www.flickr.com/photos/80749232@N00/5023996893",
  },
];
