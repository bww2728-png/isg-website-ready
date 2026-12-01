import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  services,
  pillars,
  journey,
  industries,
  team,
  teamScale,
  sectors,
  proofStats,
  insightsPlan,
  insightsArticles,
  caseStudies,
} from "../lib/content";
import { images, teamPhotos, articleCovers, articleCoverFallback } from "../lib/media";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

const hasImage = (key: string): boolean => Object.prototype.hasOwnProperty.call(images, key);
const hasTeamPhoto = (key: string): boolean => Object.prototype.hasOwnProperty.call(teamPhotos, key);

test("services: length 6, each with non-empty promise, 4 outputs, 4 problems, unique slug, valid image", () => {
  assert.equal(services.length, 6);
  const slugs = new Set<string>();
  for (const service of services) {
    assert.ok(service.promise.trim().length > 0, `promise empty for ${service.slug}`);
    assert.ok(service.outputs.length === 4, `outputs count for ${service.slug}`);
    assert.ok(service.problems.length === 4, `problems count for ${service.slug}`);
    assert.ok(!slugs.has(service.slug), `duplicate slug ${service.slug}`);
    slugs.add(service.slug);
    assert.ok(service.title.trim().length > 0, `title empty for ${service.slug}`);
    assert.ok(hasImage(service.image), `unknown image "${service.image}" for ${service.slug}`);
  }
  assert.equal(slugs.size, services.length, "slugs must be unique");
});

test("services: the two 2026 additions are present with their slugs", () => {
  const slugs = services.map((s) => s.slug);
  for (const slug of ["internal-control", "internal-audit"]) {
    assert.ok(slugs.includes(slug), `missing service slug ${slug}`);
  }
});

test("team: length 3, named leaders with a valid photo in teamPhotos", () => {
  assert.equal(team.length, 3);
  const photos = new Set<string>();
  for (const member of team) {
    assert.ok(member.name.trim().length > 0, "team member name must be non-empty");
    assert.ok(member.role.trim().length > 0, `role empty for ${member.name}`);
    assert.ok(hasTeamPhoto(member.photo), `unknown team photo "${member.photo}" for ${member.name}`);
    assert.ok(!photos.has(member.photo), `duplicate team photo ${member.photo}`);
    photos.add(member.photo);
    assert.ok(member.focus.length > 0, `focus empty for ${member.name}`);
  }
});

test("teamScale: states the 15-specialist total separately from the 3 leaders", () => {
  assert.ok(teamScale.includes("15"), `teamScale should mention 15 specialists, got: ${teamScale}`);
});

test("sectors: length 13, unique non-empty names, valid image key", () => {
  assert.equal(sectors.length, 13);
  const names = new Set<string>();
  for (const sector of sectors) {
    assert.ok(sector.name.trim().length > 0, "sector name must be non-empty");
    assert.ok(!names.has(sector.name), `duplicate sector name ${sector.name}`);
    names.add(sector.name);
    assert.ok(hasImage(sector.image), `unknown image "${sector.image}" for sector ${sector.name}`);
    assert.ok(sector.note.trim().length > 0, `empty note for sector ${sector.name}`);
  }
});

test("proofStats: length 4 with non-empty value and label", () => {
  assert.equal(proofStats.length, 4);
  const labels = new Set<string>();
  for (const stat of proofStats) {
    assert.ok(stat.value.trim().length > 0, "stat value must be non-empty");
    assert.ok(stat.label.trim().length > 0, "stat label must be non-empty");
    assert.ok(!labels.has(stat.label), `duplicate stat label ${stat.label}`);
    labels.add(stat.label);
  }
});

test("content collections have expected lengths", () => {
  assert.equal(pillars.length, 4);
  assert.equal(journey.length, 6);
  assert.equal(industries.length, 6);
  assert.equal(insightsPlan.length, 12);
});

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

test("content.ts contains no forbidden marketing phrases", () => {
  const file = join(ROOT, "lib", "content.ts");
  const content = readFileSync(file, "utf8");
  for (const phrase of ["حلول متكاملة", "نفخر", "خبراء متميزون"]) {
    assert.equal(content.includes(phrase), false, `found banned phrase: ${phrase}`);
  }
});

const AI_TERM = "الذكاء الاصطناعي";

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

function occurrences(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}

/** The only place the sector name may be mentioned: the `sectors` array literal itself. */
function sectorsBlock(source: string): string | null {
  const start = source.indexOf("export const sectors");
  if (start === -1) return null;
  const end = source.indexOf("\n];", start);
  if (end === -1) return null;
  return source.slice(start, end + 3);
}

/** The normalized source with the normalized sectors block removed (or null if the block is absent). */
function normalizedSourceOutsideSectors(source: string): string | null {
  const block = sectorsBlock(source);
  if (!block) return null;
  const normalizedBlock = normalizeForScan(block);
  const normalizedSource = normalizeForScan(source);
  const index = normalizedSource.indexOf(normalizedBlock);
  if (index === -1) return null;
  return normalizedSource.slice(0, index) + normalizedSource.slice(index + normalizedBlock.length);
}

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

test("AI term is confined to the sectors block in lib/content.ts (localized exception)", () => {
  const source = readFileSync(join(ROOT, "lib", "content.ts"), "utf8");
  const block = sectorsBlock(source);
  assert.ok(block, "expected `export const sectors` array in lib/content.ts");

  const inside = occurrences(normalizeForScan(block as string), AI_TERM_NORMALIZED);
  const outside = normalizedSourceOutsideSectors(source);
  assert.ok(outside !== null, "sectors block must survive normalization to be measurable");
  assert.equal(inside, 1, `the sector name should be mentioned exactly once inside sectors, found ${inside}`);
  assert.equal(
    occurrences(outside as string, AI_TERM_NORMALIZED),
    0,
    "the AI term must not leak outside the sectors block in lib/content.ts",
  );
});

test("no AI references anywhere in app/, components/, and lib/ (sectors exception above)", () => {
  const dirs = ["app", "components", "lib"];
  const files: { path: string; content: string }[] = [];
  for (const d of dirs) {
    readFilesRecursively(join(ROOT, d), files);
  }
  assert.ok(files.length > 0, "expected at least one source file to scan");

  const contentTs = join(ROOT, "lib", "content.ts");
  for (const file of files) {
    // For lib/content.ts, scan everything except the sectors array literal.
    let content = normalizeForScan(file.content);
    if (file.path === contentTs) {
      const outside = normalizedSourceOutsideSectors(file.content);
      assert.ok(outside !== null, "expected `export const sectors` array in lib/content.ts");
      content = outside as string;
    }
    for (const phrase of [AI_TERM_NORMALIZED, "AI Chatbot", "chatbot"]) {
      assert.equal(
        content.includes(phrase),
        false,
        `found banned term "${phrase}" in ${file.path}`,
      );
    }
  }
});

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
      for (const p of section.paragraphs) assert.ok(p.trim().length > 0);
    }
    assert.ok(article.closing.trim().length > 0);
  }
  const planWeek1 = insightsPlan.filter((p) => p.week === "الأسبوع الأول").map((p) => p.title).sort();
  const publishedTitles = insightsArticles.map((a) => a.title).sort();
  assert.deepEqual(publishedTitles, planWeek1);
});

test("case studies: unique slugs, four axes content, valid service link, honesty note", () => {
  assert.equal(caseStudies.length, 3);
  const serviceSlugs = new Set(services.map((s) => s.slug));
  const slugs = new Set<string>();
  for (const cs of caseStudies) {
    assert.ok(!slugs.has(cs.slug), `duplicate slug ${cs.slug}`);
    slugs.add(cs.slug);
    assert.ok(cs.headline.trim().length > 0);
    assert.ok(cs.context.trim().length > 0);
    assert.ok(cs.challenge.trim().length > 0);
    assert.ok(cs.intervention.length > 0);
    assert.ok(cs.impact.length > 0);
    assert.ok(serviceSlugs.has(cs.serviceSlug), `unknown serviceSlug ${cs.serviceSlug}`);
    assert.ok(cs.note.includes("مجهولة"), `honesty note for ${cs.slug}`);
  }
});

/**
 * التعيين الثابت لصور دراسات الحالة (مكتوب هنا لا مشتقاً من الكود) — يثبّت الإصلاح.
 * `sector` هو اسم القطاع في `sectors` الذي يحمل الصورة نفسها، لأن تسمية حقل
 * `sector` في دراسة الحالة أوسع من أسماء القطاعات ولا تتقاطع لفظياً معها دائماً.
 */
const EXPECTED_CASE_STUDY_MEDIA: Record<string, { image: string; sector: string }> = {
  "retail-margins": { image: "retail", sector: "تجارة منتجات الأم والطفل" },
  "food-cash-discipline": { image: "restaurants", sector: "المطاعم والضيافة" },
  "platform-investor-ready": { image: "fintech", sector: "التقنية المالية" },
};

test("case studies: image key is valid and locked to the fixed slug→image table", () => {
  assert.equal(caseStudies.length, Object.keys(EXPECTED_CASE_STUDY_MEDIA).length);

  for (const cs of caseStudies) {
    const expected = EXPECTED_CASE_STUDY_MEDIA[cs.slug];
    assert.ok(expected, `case study "${cs.slug}" is not in the expected media table`);
    assert.equal(cs.image, expected.image, `wrong image key for ${cs.slug}`);
    assert.ok(hasImage(cs.image), `unknown image "${cs.image}" for ${cs.slug}`);

    // القطاع الذي يحمل الصورة نفسها يجب أن يكون واحداً فقط وبالاسم المتوقع.
    const owners = sectors.filter((s) => s.image === cs.image);
    assert.equal(owners.length, 1, `expected exactly one sector with image "${cs.image}"`);
    assert.equal(
      owners[0].name,
      expected.sector,
      `image "${cs.image}" should belong to sector "${expected.sector}", got "${owners[0].name}"`,
    );
    assert.ok(cs.sector.trim().length > 0, `empty sector label for ${cs.slug}`);
  }
});

test("articleCovers: six unique valid covers for published articles and case studies, valid fallback", () => {
  const entries = Object.entries(articleCovers);
  assert.equal(entries.length, 6, "expected exactly six article covers");

  for (const [slug, key] of entries) {
    assert.ok(hasImage(key), `articleCovers["${slug}"] points to unknown image "${key}"`);
  }

  const values = entries.map(([, key]) => key);
  assert.equal(new Set(values).size, values.length, `duplicate cover image in articleCovers: ${values.join(", ")}`);

  const coveredSlugs = entries.map(([slug]) => slug).sort();
  const expectedSlugs = [
    ...insightsArticles.map((a) => a.slug),
    ...caseStudies.map((cs) => cs.slug),
  ].sort();
  assert.deepEqual(coveredSlugs, expectedSlugs, "every published article and case study needs exactly one cover");

  assert.ok(hasImage(articleCoverFallback), `unknown fallback cover "${articleCoverFallback}"`);
  assert.equal(
    values.includes(articleCoverFallback),
    false,
    "the fallback cover must not duplicate an assigned cover",
  );
});
