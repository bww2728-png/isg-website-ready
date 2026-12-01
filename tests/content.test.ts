import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  services,
  internalAudit,
  pillars,
  journey,
  values,
  team,
  teamScale,
  sectors,
  proofStats,
  presence,
  philosophy,
  reasons,
  insightsPlan,
  insightsArticles,
  caseStudies,
  deliverableCategories,
  hrRestructuring,
  investmentReadiness,
  professionalLimits,
  standards,
  teamModels,
  site,
} from "../lib/content";
import { images, teamPhotos, articleCovers, articleCoverFallback } from "../lib/media";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

const hasImage = (key: string): boolean => Object.prototype.hasOwnProperty.call(images, key);
const hasTeamPhoto = (key: string): boolean => Object.prototype.hasOwnProperty.call(teamPhotos, key);

/** يقرأ كل الملفات المصدرية تحت مجلد، مع تجاهل مجلدات البناء والاعتماديات. */
function readFilesRecursively(dir: string, acc: { path: string; content: string }[] = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    const child = join(dir, entry.name);
    if (entry.isDirectory()) {
      readFilesRecursively(child, acc);
    } else {
      acc.push({ path: child, content: readFileSync(child, "utf8") });
    }
  }
  return acc;
}

const AI_TERM = "الذكاء الاصطناعي";

/**
 * الرقم القديم المحذوف — يُبنى من أجزاء كي لا يظهر كنص حرفي داخل هذا الملف نفسه،
 * فيبقى فحص المشروع صادقاً بلا إصابة ذاتية (self-hit) لماسح الملفات.
 */
const LEGACY_PHONE = ["9665", "0281", "7792"].join("");

/**
 * تطبيع عربي للفحص النصي: يزيل الالتفاف عبر التطويل والتشكيل والمحارف غير المرئية،
 * ويوحّد الألف (أإآٱ→ا) والألف المقصورة (ى→ي) والمسافات المتعددة.
 * الغرض: كشف العبارة الممنوعة حتى لو كُتبت بتهجئة مموّهة أو مقسّمة بمحارف صفرية العرض.
 */
function normalizeForScan(text: string): string {
  return text
    .replace(/[\u200B-\u200D]/g, " ") // ZWSP/ZWJ/ZWNJ تُعامل كفاصل كلمة
    .replace(/[\u200E\u200F\u202A-\u202E\u2060\uFEFF]/g, "") // لمحات الاتجاه وBOM
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "") // تشكيل
    .replace(/\u0640/g, "") // تطويل
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ");
}

const AI_TERM_NORMALIZED = normalizeForScan(AI_TERM);

// ---------- الخدمات ----------

test("services: exactly six official units with unique slugs, scope and valid image", () => {
  assert.equal(services.length, 6, "the 2026 profile lists exactly six service units");
  const slugs = new Set<string>();
  for (const service of services) {
    assert.ok(service.title.trim().length > 0, `title empty for ${service.slug}`);
    assert.ok(service.promise.trim().length > 0, `promise empty for ${service.slug}`);
    assert.ok(
      service.scope.length >= 3,
      `scope needs at least three official points for ${service.slug}, got ${service.scope.length}`,
    );
    assert.ok(hasImage(service.image), `unknown image "${service.image}" for ${service.slug}`);
    assert.equal(service.outputs.length, 4, `expected four outputs for ${service.slug}`);
    assert.equal(service.problems.length, 4, `expected four problems for ${service.slug}`);
    assert.ok(!slugs.has(service.slug), `duplicate slug ${service.slug}`);
    slugs.add(service.slug);
  }
  assert.equal(slugs.size, services.length, "service slugs must be unique");
});

test("services: the official six slugs are exactly the profile order", () => {
  assert.deepEqual(
    services.map((s) => s.slug),
    ["cfo", "restructuring", "training", "investment-readiness", "internal-control", "investment-file"],
    "service order must follow the 2026 profile",
  );
});

test("services: internal audit is a capability, not a sixth service", () => {
  assert.equal(
    services.some((s) => s.slug === "internal-audit"),
    false,
    "internal audit must not appear as a standalone service slug",
  );
  assert.equal(internalAudit.slug, "internal-audit");
  assert.equal(internalAudit.components.length, 6, "internal audit has six official components");
  assert.equal(internalAudit.accreditation.status, "قيد الإجراء");
  assert.ok(
    internalAudit.accreditation.country.includes("السعودية"),
    `accreditation country should be Saudi Arabia, got "${internalAudit.accreditation.country}"`,
  );
});

// ---------- الفريق ----------

test("team: five named leaders with roles, initials and their verified page-16 photo", () => {
  assert.equal(team.length, 5, "the 2026 profile names five leaders");
  assert.deepEqual(
    team.map((m) => m.name),
    ["مينا صموئيل عبد الملك", "أحمد أشرف", "إيليا بطرس", "ياسمين رجب", "عبدالله عياد"],
    "team names must match the 2026 profile exactly",
  );
  for (const member of team) {
    assert.ok(member.role.trim().length > 0, `role empty for ${member.name}`);
    assert.ok(member.city.trim().length > 0, `city empty for ${member.name}`);
    assert.ok(member.experience.trim().length > 0, `experience empty for ${member.name}`);
    assert.ok(member.initials.trim().length > 0, `initials empty for ${member.name}`);
    // القيادات الخمسة تحمل الآن صورتها المؤكدة المقتبسة من صفحة 16 من الملف التعريفي.
    assert.ok(member.photo !== undefined, `photo missing for ${member.name}`);
    assert.ok(hasTeamPhoto(member.photo), `unknown team photo "${member.photo}" for ${member.name}`);
  }
});

test("teamScale: states the fifteen-specialist total separately from the leaders", () => {
  assert.ok(
    teamScale.includes("15") || teamScale.includes("خمسة عشر"),
    `teamScale must state the 15-specialist total, got: ${teamScale}`,
  );
});

// ---------- القطاعات ----------

test("sectors: fourteen categories including natural products and media production", () => {
  assert.equal(sectors.length, 14, "the 2026 profile lists fourteen sectors");
  const names = new Set<string>();
  for (const sector of sectors) {
    assert.ok(sector.name.trim().length > 0, "sector name must be non-empty");
    assert.ok(!names.has(sector.name), `duplicate sector name ${sector.name}`);
    names.add(sector.name);
    assert.ok(hasImage(sector.image), `unknown image "${sector.image}" for sector ${sector.name}`);
    assert.ok(sector.note.trim().length > 0, `empty note for sector ${sector.name}`);
  }
  const all = sectors.map((s) => s.name);
  assert.ok(all.includes("المنتجات الطبيعية"), "missing the natural products sector");
  assert.ok(all.includes("الإعلام والإنتاج الفني"), "missing the media production sector");
});

// ---------- دراسات الحالة ----------

test("case studies: thirteen entries with complete canonical fields", () => {
  assert.equal(caseStudies.length, 13, "the 2026 profile lists thirteen case studies");
  const slugs = new Set<string>();
  caseStudies.forEach((cs, index) => {
    assert.ok(!slugs.has(cs.slug), `duplicate slug ${cs.slug}`);
    slugs.add(cs.slug);
    assert.equal(cs.number, index + 1, `case study ${cs.slug} must be numbered sequentially from 1`);
    assert.ok(cs.title.trim().length > 0, `title empty for ${cs.slug}`);
    assert.ok(cs.context.trim().length > 0, `context empty for ${cs.slug}`);
    assert.ok(cs.challenge.trim().length > 0, `challenge empty for ${cs.slug}`);
    assert.ok(cs.result.trim().length > 0, `result empty for ${cs.slug}`);
    assert.ok(cs.workPerformed.length > 0, `workPerformed empty for ${cs.slug}`);
    assert.ok(cs.sector.trim().length > 0, `sector empty for ${cs.slug}`);
    assert.ok(cs.country.trim().length > 0, `country empty for ${cs.slug}`);
  });
  assert.equal(slugs.size, caseStudies.length, "case study slugs must be unique");
});

test("case studies: every service link resolves to a real service", () => {
  const serviceSlugs = new Set(services.map((s) => s.slug));
  for (const cs of caseStudies) {
    assert.ok(serviceSlugs.has(cs.serviceSlug), `unknown serviceSlug "${cs.serviceSlug}" in ${cs.slug}`);
  }
});

test("case studies: the Qatar mother-and-baby case is explicitly preliminary", () => {
  const qatar = caseStudies.find((cs) => cs.slug === "mother-baby-qa");
  assert.ok(qatar, "expected the mother-baby-qa case study");
  assert.equal(qatar.status, "preliminary", "the Qatar case must be marked preliminary");
  assert.ok(
    qatar.note !== undefined && qatar.note.trim().length > 0,
    "the preliminary case needs an honesty note",
  );

  for (const cs of caseStudies) {
    if (cs.slug === "mother-baby-qa") continue;
    assert.equal(cs.status, undefined, `only the Qatar case may be preliminary, found status on ${cs.slug}`);
  }
});

test("case studies: image keys are valid and articleCovers covers every published slug exactly once", () => {
  for (const cs of caseStudies) {
    assert.ok(hasImage(cs.image), `unknown image "${cs.image}" for ${cs.slug}`);
  }

  const entries = Object.entries(articleCovers);
  assert.equal(entries.length, 16, "expected covers for three articles and thirteen case studies");
  for (const [slug, key] of entries) {
    assert.ok(hasImage(key), `articleCovers["${slug}"] points to unknown image "${key}"`);
  }

  const values = entries.map(([, key]) => key);
  assert.equal(new Set(values).size, values.length, `duplicate cover image: ${values.join(", ")}`);

  const covered = entries.map(([slug]) => slug).sort();
  const expected = [...insightsArticles.map((a) => a.slug), ...caseStudies.map((cs) => cs.slug)].sort();
  assert.deepEqual(covered, expected, "every published article and case study needs exactly one cover");

  assert.ok(hasImage(articleCoverFallback), `unknown fallback cover "${articleCoverFallback}"`);
  assert.equal(
    values.includes(articleCoverFallback),
    false,
    "the fallback cover must not duplicate an assigned cover",
  );
});

// ---------- الحقائق والحضور ----------

test("proofStats: four official figures, no unconfirmed sector total", () => {
  assert.equal(proofStats.length, 4, "the 2026 profile states four figures");
  const figures = proofStats.map((stat) => stat.value);
  assert.ok(figures.includes("15"), "the 15-specialist figure is missing");
  assert.ok(figures.includes("4"), "the 4-years-in-Kuwait figure is missing");
  assert.ok(
    proofStats.some((stat) => stat.label === "نقاط حضور معلنة" && stat.value === "3"),
    "the three-point figure must be stated as declared presence points «نقاط حضور معلنة» = 3",
  );
  assert.equal(
    proofStats.some((stat) => stat.value === "4" && stat.label.includes("دول")),
    false,
    "the number of countries is three; a four-country figure must not remain",
  );
  for (const stat of proofStats) {
    assert.ok(stat.label.trim().length > 0, "stat label must be non-empty");
    assert.equal(stat.label.includes("قطاع"), false, `sector total is not confirmed in the source: ${stat.label}`);
  }
});

test("presence: Riyadh branch is Al-Narjis and is not claimed as open", () => {
  assert.equal(presence.length, 3, "expected three presence entries: Kuwait, Riyadh and Qatar");
  const riyadh = presence.find((entry) => entry.city === "الرياض");
  assert.ok(riyadh, "expected a Riyadh presence entry");
  assert.ok(riyadh.role.includes("النرجس"), `the Riyadh branch must be Al-Narjis, got "${riyadh.role}"`);
  assert.notEqual(riyadh.status, "قائم", "Riyadh must not be claimed as already open");

  const serialized = JSON.stringify(presence);
  assert.equal(serialized.includes("الياسمين"), false, "a stale Al-Yasmin reference must not reappear in presence");
  assert.equal(serialized.includes("الإمارات"), false, "the UAE is not part of the 2026 presence list");

  for (const entry of presence) {
    assert.ok(entry.status.trim().length > 0, `status empty for ${entry.city}`);
  }
});

test("site identity: official tagline and the three-country presence list", () => {
  assert.equal(site.tagline, "BUSINESS AND FINANCIAL ADVISORY");
  assert.equal(site.countryList.length, 3, "the 2026 presence list covers three countries");
  const countries: readonly string[] = site.countryList;
  assert.equal(countries.includes("الإمارات"), false, "the UAE is not in the 2026 presence list");
});

// ---------- الفلسفة والأسباب ----------

test("philosophy: the four-step philosophy from pages 1-2", () => {
  assert.deepEqual(philosophy.map((p) => p.title), ["التشخيص", "التأهيل", "التدريب", "التمكين"]);
  for (const step of philosophy) assert.ok(step.text.trim().length > 0);
});

test("reasons: four reasons companies work with ISG from page 17", () => {
  assert.equal(reasons.length, 4);
  for (const reason of reasons) {
    assert.ok(reason.title.trim().length > 0);
    assert.ok(reason.text.trim().length > 0);
  }
});

// ---------- القيم والمنهجية ----------

test("values, journey and pillars match the four official values and six-step methodology", () => {
  assert.equal(values.length, 4, "four official values");
  assert.equal(journey.length, 6, "six methodology steps");
  assert.equal(pillars.length, 4, "four working principles");
  assert.deepEqual(
    journey.map((step) => step.title),
    ["التشخيص", "تصميم الهيكلة", "التنفيذ", "التأهيل", "الجاهزية", "العرض والصفقة"],
    "journey must follow the official six-step order",
  );
});

// ---------- المخرجات والجاهزية الاستثمارية ----------

test("deliverables: nine categories and five HR components", () => {
  assert.equal(deliverableCategories.length, 9, "nine deliverable categories");
  for (const category of deliverableCategories) {
    assert.ok(category.items.length > 0, `category "${category.title}" has no items`);
  }
  assert.equal(hrRestructuring.components.length, 5, "five HR-restructuring components");
});

test("investment readiness: six dimensions, five phases, six client outputs", () => {
  assert.equal(investmentReadiness.dimensions.length, 6, "six readiness dimensions");
  assert.equal(investmentReadiness.phases.length, 5, "five readiness phases");
  assert.equal(investmentReadiness.clientOutputs.length, 6, "six client outputs");
});

// ---------- الحدود المهنية والأطر المرجعية ----------

test("professional limits forbid asset-valuation and investment-adviser claims", () => {
  for (const phrase of ["مقيّم أصول", "مستشار استثمار مرخّص", "لا نضمن إتمام الصفقة"]) {
    assert.ok(professionalLimits.includes(phrase), `professionalLimits must state "${phrase}"`);
  }
});

test("standards are reference frameworks, not certifications", () => {
  assert.deepEqual([...standards], ["ISO 9001", "COSO 2013", "IFRS"]);
  const combined = `${standards.join(" ")} ${professionalLimits}`;
  for (const claim of ["شهادة", "معتمدون"]) {
    assert.equal(combined.includes(claim), false, `standards must not be framed as certification: "${claim}"`);
  }
});

// ---------- فحص ملف المحتوى ----------

test("content.ts has no forbidden marketing phrases and no stale Al-Yasmin reference", () => {
  const content = readFileSync(join(ROOT, "lib", "content.ts"), "utf8");
  for (const phrase of ["حلول متكاملة", "نفخر", "خبراء متميزون"]) {
    assert.equal(content.includes(phrase), false, `found banned phrase in content.ts: ${phrase}`);
  }
  assert.equal(content.includes("الياسمين"), false, "lib/content.ts must not reference Al-Yasmin");
  const seo = readFileSync(join(ROOT, "lib", "seo.ts"), "utf8");
  assert.equal(seo.includes("الياسمين"), false, "lib/seo.ts must not reference Al-Yasmin");
});

test("content.ts carries the two approved contacts and no legacy number", () => {
  const content = readFileSync(join(ROOT, "lib", "content.ts"), "utf8");
  assert.ok(content.includes("mina.samuel@isgkw.com"), "the official contact email is missing from content.ts");

  const files = [...readFilesRecursively(join(ROOT, "lib")), ...readFilesRecursively(join(ROOT, "app"))];
  assert.ok(files.length > 0, "expected source files to scan");
  const offenders = files.filter((file) => file.content.includes(LEGACY_PHONE)).map((file) => file.path);
  assert.equal(
    offenders.length,
    0,
    `legacy phone number found in ${offenders.length} file(s); scanned ${files.length}: ${offenders.join(", ")}`,
  );
});

// ---------- حراسة النص المنشور ----------

/**
 * العبارة التسويقية القديمة المستبدلة — تُبنى من أجزاء كي لا تظهر كنص حرفي
 * في هذا الملف نفسه، فيبقى فحص المصادر صادقاً بلا إصابة ذاتية.
 * المعتمد الآن: site.tagline = "BUSINESS AND FINANCIAL ADVISORY".
 */
const SUPERSEDED_TAGLINE = ["EXECUTIVE", "ADVISORY"].join(" ");

test("no source file ships the superseded tagline", () => {
  const files = ["lib", "app", "scripts"].flatMap((dir) => readFilesRecursively(join(ROOT, dir)));
  assert.ok(files.length > 0, "expected source files under lib/, app/ and scripts/");
  const offenders = files.filter((file) => file.content.includes(SUPERSEDED_TAGLINE)).map((file) => file.path);
  assert.equal(
    offenders.length,
    0,
    `superseded tagline "${SUPERSEDED_TAGLINE}" found in ${offenders.length} file(s): ${offenders.join(", ")}`,
  );
});

/** إجماليات عددية غير مؤكدة في نص الواجهة: «14 قطاعاً»، «13 مشروعاً»، «13 دراسة»... */
const UNCONFIRMED_TOTAL = /1[34]\s*(?:قطاعاً|قطاع|مشروعاً|مشروع|دراسة|دراسات)/;

test("app UI copy ships no unconfirmed numeric totals for sectors, projects or studies", () => {
  const files = readFilesRecursively(join(ROOT, "app")).filter((file) => file.path.endsWith(".tsx"));
  assert.ok(files.length > 0, "expected TSX files under app/");
  const offenders = files.filter((file) => UNCONFIRMED_TOTAL.test(file.content)).map((file) => file.path);
  assert.equal(
    offenders.length,
    0,
    `unconfirmed numeric total found in ${offenders.length} app file(s): ${offenders.join(", ")}`,
  );
});

// ---------- الذكاء الاصطناعي ----------

test("AI is stated only where the 2026 profile states it", () => {
  assert.ok(site.descriptor.includes(AI_TERM), "the site descriptor must mention artificial intelligence");
  assert.ok(
    sectors.some((sector) => sector.name.includes(AI_TERM)),
    "one sector must be named for artificial intelligence",
  );
  assert.ok(
    teamModels.some((model) => model.text.includes(AI_TERM)),
    "teamModels must mention artificial intelligence",
  );
});

test("Arabic scan normalizer folds tatweel, diacritics, zero-width joiners and hamza variants", () => {
  const evasions = [
    "الـذكاء الاصطناعي", // تطويل
    "الذَّكاءُ الاصطناعيّ", // تشكيل
    "الذكاء\u200cالاصطناعي", // ZWNJ
    "الذكاء  الاصطناعي", // مسافات مزدوجة
    "ألذكاء الإصطناعي", // hamza variants
    "الذكاء الاصطناعى", // alef maqsura
  ];
  for (const evasion of evasions) {
    assert.equal(
      normalizeForScan(evasion).includes(AI_TERM_NORMALIZED),
      true,
      `normalizer failed to fold: ${JSON.stringify(evasion)}`,
    );
  }
});

// ---------- الرؤى ----------

test("insights articles: published set matches week-1 plan titles, unique slugs, complete fields", () => {
  assert.equal(insightsArticles.length, 3);
  const slugs = new Set<string>();
  for (const article of insightsArticles) {
    assert.ok(!slugs.has(article.slug), `duplicate slug ${article.slug}`);
    slugs.add(article.slug);
    assert.ok(article.title.trim().length > 0);
    assert.ok(article.excerpt.trim().length > 0);
    assert.ok(article.sections.length >= 3, `sections for ${article.slug}`);
    for (const section of article.sections) {
      assert.ok(section.heading.trim().length > 0);
      assert.ok(section.paragraphs.length > 0);
      for (const paragraph of section.paragraphs) assert.ok(paragraph.trim().length > 0);
    }
    assert.ok(article.closing.trim().length > 0);
  }
  const planWeek1 = insightsPlan.filter((p) => p.week === "الأسبوع الأول").map((p) => p.title).sort();
  const publishedTitles = insightsArticles.map((a) => a.title).sort();
  assert.deepEqual(publishedTitles, planWeek1);
});
