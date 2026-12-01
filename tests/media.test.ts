import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, extname, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { images, teamPhotos, imageCredits, type SiteImage } from "../lib/media";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const PUBLIC_DIR = join(ROOT, "public");

const MAX_WEBP_BYTES = 400 * 1024;
const MIN_ALT_LENGTH = 12;
const ARABIC = /[\u0600-\u06FF]/;

const allImages: { key: string; image: SiteImage }[] = [
  ...Object.entries(images).map(([key, image]) => ({ key, image })),
  ...Object.entries(teamPhotos).map(([key, image]) => ({ key: `team:${key}`, image })),
];

/** Resolve a site-relative media path to an on-disk path, or null if the value is not a local asset path. */
function resolveLocalAsset(path: string): string | null {
  if (!path.startsWith("/")) return null;
  if (path.startsWith("//")) return null;
  if (path.includes("..")) return null;
  const resolved = join(PUBLIC_DIR, path);
  // فحص محكم: المسار الناتج يجب أن يبقى داخل public فعلاً (لا خروج بـ .. ولا مسار مطلق).
  const rel = relative(PUBLIC_DIR, resolved);
  if (rel.startsWith("..") || isAbsolute(rel)) return null;
  return resolved;
}

/**
 * يقرأ أبعاد ملف WebP من رأسه: VP8X (ممتد) و VP8 (ضغط فاقد قديم) و VP8L (فاقد بلا فقد).
 * يُعيد null إذا لم يكن الملف WebP صالحاً أو كان نوع الشريحة غير معروف.
 */
function webpSize(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 16) return null;
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") return null;
  const chunk = buf.toString("ascii", 12, 16);

  if (chunk === "VP8X") {
    if (buf.length < 30) return null;
    // flags(1) + reserved(3) ثم عرض-1 (3 بايت LE) ثم ارتفاع-1 (3 بايت LE) عند 24 و27.
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }
  if (chunk === "VP8 ") {
    if (buf.length < 30) return null;
    // frame tag(3) + start code 9D 01 2A(3) ثم 14 بت عرضاً و14 بت ارتفاعاً.
    const width = buf.readUInt16LE(26) & 0x3fff;
    const height = buf.readUInt16LE(28) & 0x3fff;
    return { width, height };
  }
  if (chunk === "VP8L") {
    if (buf.length < 25) return null;
    // signature(1) ثم 14 بت عرض-1 و14 بت ارتفاع-1.
    const bits = buf.readUInt32LE(21);
    const width = 1 + (bits & 0x3fff);
    const height = 1 + ((bits >> 14) & 0x3fff);
    return { width, height };
  }
  return null;
}

/** يبني رأس WebP صناعي باسم الشريحة وحِملها — لاختبار فروع VP8X/VP8L التي لا تغطيها أصول المستودع. */
function webpHeader(chunk: string, payload: Buffer): Buffer {
  const head = Buffer.alloc(20);
  head.write("RIFF", 0, "ascii");
  head.writeUInt32LE(4 + 8 + payload.length, 4);
  head.write("WEBP", 8, "ascii");
  head.write(chunk, 12, "ascii");
  head.writeUInt32LE(payload.length, 16);
  return Buffer.concat([head, payload]);
}

test("images index is non-empty and every entry is a WebP file that exists on disk", () => {
  assert.ok(Object.keys(images).length > 0, "expected at least one image in the index");
  assert.ok(Object.keys(teamPhotos).length > 0, "expected at least one team photo in the index");

  for (const { key, image } of allImages) {
    const diskPath = resolveLocalAsset(image.path);
    assert.ok(diskPath, `image "${key}" must use a local path, got: ${image.path}`);
    assert.equal(extname(diskPath as string).toLowerCase(), ".webp", `image "${key}" must be WebP`);
    assert.ok(existsSync(diskPath as string), `missing file for "${key}": ${image.path}`);
    assert.ok(statSync(diskPath as string).size > 0, `empty file for "${key}": ${image.path}`);
  }
});

test("image paths are unique (no two keys point to the same file)", () => {
  const seen = new Map<string, string>();
  for (const { key, image } of allImages) {
    const previous = seen.get(image.path);
    assert.equal(previous, undefined, `duplicate path ${image.path} used by "${previous}" and "${key}"`);
    seen.set(image.path, key);
  }
});

test("every image has an Arabic alt text of at least 12 characters", () => {
  for (const { key, image } of allImages) {
    const alt = image.alt.trim();
    assert.ok(alt.length >= MIN_ALT_LENGTH, `alt too short for "${key}": "${alt}"`);
    assert.ok(ARABIC.test(alt), `alt must contain Arabic text for "${key}": "${alt}"`);
  }
});

test("no alt text contains the placeholder word \"image\"", () => {
  for (const { key, image } of allImages) {
    assert.equal(
      /image/i.test(image.alt),
      false,
      `alt for "${key}" must describe the subject, not say "image": ${image.alt}`,
    );
  }
});

test("every WebP asset is smaller than 400KB", () => {
  for (const { key, image } of allImages) {
    const diskPath = resolveLocalAsset(image.path) as string;
    const size = statSync(diskPath).size;
    assert.ok(
      size < MAX_WEBP_BYTES,
      `"${key}" is ${(size / 1024).toFixed(1)}KB, over the ${MAX_WEBP_BYTES / 1024}KB budget`,
    );
  }
});

test("declared w/h match the real WebP pixel dimensions on disk (VP8X/VP8/VP8L)", () => {
  for (const { key, image } of allImages) {
    const diskPath = resolveLocalAsset(image.path) as string;
    const size = webpSize(readFileSync(diskPath));
    assert.ok(size, `"${key}" is not a readable WebP header (${image.path})`);
    assert.equal(
      `${size.width}x${size.height}`,
      `${image.w}x${image.h}`,
      `dimension mismatch for "${key}" (${image.path})`,
    );
  }
});

test("webpSize decodes VP8X, VP8L and VP8 headers and rejects non-WebP input", () => {
  const vp8x = Buffer.alloc(10);
  vp8x.writeUIntLE(640 - 1, 4, 3);
  vp8x.writeUIntLE(480 - 1, 7, 3);
  assert.deepEqual(webpSize(webpHeader("VP8X", vp8x)), { width: 640, height: 480 });

  const vp8l = Buffer.alloc(5);
  vp8l[0] = 0x2f; // signature
  vp8l.writeUInt32LE(((480 - 1) << 14) | (640 - 1), 1);
  assert.deepEqual(webpSize(webpHeader("VP8L", vp8l)), { width: 640, height: 480 });

  const vp8 = Buffer.alloc(10);
  vp8.writeUInt32LE(0x2a019d, 3); // start code 9D 01 2A
  vp8.writeUInt16LE(640, 6);
  vp8.writeUInt16LE(480, 8);
  assert.deepEqual(webpSize(webpHeader("VP8 ", vp8)), { width: 640, height: 480 });

  assert.equal(webpSize(Buffer.from("this is not a webp payload....", "ascii")), null);
  assert.equal(webpSize(Buffer.alloc(8)), null);
});

test("imageCredits covers exactly the by/pdm images and never internal ones", () => {
  const attributed = Object.entries(images).filter(
    ([, image]) => image.license === "by" || image.license === "pdm",
  );
  assert.ok(attributed.length > 0, "expected at least one attribution-required image");

  const creditedLandings = imageCredits.map((credit) => credit.landing);
  const attributedLandings = attributed.map(([, image]) => image.landing as string);

  // تقابل تام: لا صورة ملزمة بالنسب بلا إسناد، ولا إسناد زائد لصورة غير ملزمة.
  assert.deepEqual(
    [...creditedLandings].sort(),
    [...attributedLandings].sort(),
    "imageCredits must match the by/pdm images exactly (no gaps, no extras)",
  );

  for (const [key, image] of attributed) {
    assert.ok(image.landing, `"${key}" is ${image.license} but has no landing URL`);
    assert.ok(
      creditedLandings.includes(image.landing as string),
      `exact credit missing for "${key}" (${image.landing})`,
    );
  }

  // صور الفريق أصول داخلية: بلا ترخيص نسب وبلا إسناد في صفحة الحقوق.
  const internalLandings = Object.values(teamPhotos).map((photo) => photo.landing);
  for (const landing of internalLandings) {
    assert.equal(landing, null, "internal team photos must not declare a landing URL");
  }
  assert.equal(
    imageCredits.some((credit) => internalLandings.includes(credit.landing)),
    false,
    "imageCredits must not cover internal team photos",
  );
});

test("imageCredits has one complete entry for every attribution-required (\"by\") image", () => {
  const byImages = Object.entries(images).filter(([, image]) => image.license === "by");
  assert.ok(byImages.length > 0, "expected at least one image licensed \"by\"");

  for (const [key, image] of byImages) {
    assert.ok(image.creator && image.creator.trim().length > 0, `"${key}" is "by" but has no creator`);
    assert.ok(image.landing, `"${key}" is "by" but has no landing URL`);
    const credit = imageCredits.find((entry) => entry.landing === image.landing);
    assert.ok(credit, `missing credit entry for "${key}" (${image.landing})`);
    assert.equal(credit.creator, image.creator, `credit creator mismatch for "${key}"`);
    assert.ok(credit.license.trim().length > 0, `credit license empty for "${key}"`);
    assert.ok(credit.label.trim().length > 0, `credit label empty for "${key}"`);
  }
});

test("imageCredits entries are complete, unique, and only cover PDM/CC-BY images", () => {
  const landings = new Set<string>();
  const validLandings = new Set(
    Object.values(images)
      .filter((image) => image.license === "by" || image.license === "pdm")
      .map((image) => image.landing)
      .filter((landing): landing is string => Boolean(landing)),
  );

  for (const credit of imageCredits) {
    assert.ok(credit.label.trim().length > 0, "credit label must be non-empty");
    assert.ok(credit.license.trim().length > 0, "credit license must be non-empty");
    assert.ok(credit.creator.trim().length > 0, "credit creator must be non-empty");
    assert.ok(credit.landing.startsWith("https://"), `credit landing must be https: ${credit.landing}`);
    assert.ok(!landings.has(credit.landing), `duplicate credit for ${credit.landing}`);
    landings.add(credit.landing);
    assert.ok(validLandings.has(credit.landing), `credit for an unknown or CC0 image: ${credit.landing}`);
  }
});

test("local asset resolver rejects external URLs and path traversal", () => {
  assert.equal(resolveLocalAsset("https://cdn.example.com/hero.webp"), null);
  assert.equal(resolveLocalAsset("//cdn.example.com/hero.webp"), null);
  assert.equal(resolveLocalAsset("/images/../../etc/passwd"), null);
  assert.equal(resolveLocalAsset("images/hero.webp"), null);
  assert.ok(resolveLocalAsset("/images/hero.webp"));
});
