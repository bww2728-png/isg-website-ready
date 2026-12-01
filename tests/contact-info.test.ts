import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { site, toWaNumber } from "../lib/content";
import { knowledgeBase } from "../lib/assistant/knowledge";
import { organizationJsonLd } from "../lib/seo";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

/**
 * الرقم القديم المحذوف `966502817792` بأي صيغة بشرية.
 *
 * لماذا هذا الشكل:
 * - `(?<!\d)` و`(?!\d)` حدّان رقميان على النص الخام: يمنعان التقاط الرقم داخل
 *   سلسلة أطول (`9665028177921`, `966 50 281 77920`, `1966502817792`).
 * - لا نطبّع الملف كاملاً بـ`digitsOnly` لأن ذلك يدمج أرقاماً غير مترابطة
 *   ويولّد إيجابيات كاذبة جديدة.
 * - الفواصل مسموحة بين كل رقمين لا بين المجموعات فقط، لأن التجميع الحقيقي
 *   3-3-3-3 (`966.502.817.792`) يقع فيه الفاصل داخل المجموعة (`...50|2.8...`)
 *   فيفوت النمط لو قُيّد الفاصل بين المجموعات.
 * - الصنف `SEP` يحصر الفواصل المسموحة في: فراغ، `-`, `(`, `)`, `.`, en dash
 *   (U+2013) وem dash (U+2014). الشرطة الطويلة ليست زخرفة: الرقم القديم كان في
 *   ملف PDF/Word، واللصق من تلك الملفات يحوّل `-` إلى `\u2013`/`\u2014` تلقائياً،
 *   فهو مسار إعادة الإدخال الأرجح (ثقب حقيقي أُغلق).
 * - الحد الأقصى 8 فواصل بدل 4: النسخ من PDF/Word يُدخل فراغات مضاعفة بين
 *   المجموعات؛ القياس أثبت بقاء الأداء خطياً بهذا الحد (لا backtracking كارثي).
 */
const SEP = "[\\s\\-().\\u2013\\u2014]{0,8}";
const LEGACY_NUMBER_PATTERN = new RegExp(
  `(?<!\\d)(?:\\+|00)?966${SEP}5${SEP}0${SEP}2${SEP}8${SEP}1${SEP}7${SEP}7${SEP}9${SEP}2(?!\\d)`,
);

/**
 * صيغة عرض الأرقام المعتمدة: مفتاح الدولة (+ و3 أرقام) ثم مجموعات من 2-4 أرقام.
 * ملاحظة: النمط الحرفي `^\+\d{3} \d{4} \d{4}$` يصلح للكويت فقط،
 * أما رقم السعودية فيُعرض `+966 55 843 4757` (2+3+4) فلا يطابقه.
 */
const DISPLAY_PHONE = /^\+\d{3}( \d{2,4})+$/;

/** امتدادات الملفات النصية التي يجوز أن تحمل رقم هاتف (منع انحدار M1b). */
const SCANNED_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
  ".md",
  ".mdx",
  ".txt",
  ".html",
  ".css",
  ".yml",
  ".yaml",
  ".example",
]);

/** ملفات بلا امتداد (أو بامتداد غير مفيد) يجب مسحها صراحةً. */
const SCANNED_FILENAMES = new Set(["Dockerfile", ".env.example"]);

/** ملف قفل ضخم بلا أي صلة بمحتوى الموقع. */
const SKIPPED_FILENAMES = new Set(["package-lock.json"]);

/**
 * مجلدات مستبعدة من المسح: مخرجات توليد/تتبّع لا يجوز أن تُفشل الحارس.
 * `tests` غير مستبعد: نمسحه بالكامل ما عدا ملف الحارس نفسه.
 */
const EXCLUDED_DIRS = new Set(["node_modules", ".next", ".git"]);

/** استثناء الملف الوحيد الذي يحمل الرقم القديم كحالة اختبار. */
const EXCLUDED_FILES = new Set(["tests/contact-info.test.ts"]);

type ScannedFile = { relativePath: string; content: string };

function isScannableFile(name: string): boolean {
  if (SKIPPED_FILENAMES.has(name)) return false;
  if (SCANNED_FILENAMES.has(name) || name.startsWith(".env")) return true;
  // dotfiles بلا امتداد (`.gitignore`, `.dockerignore`, `.prettierrc`, `.nvmrc`):
  // `extname()` تُعيد "" لها فتفوت المسح رغم أنها ملفات نصية قد تحمل رقماً قديماً.
  if (name.startsWith(".") && extname(name) === "") return true;
  return SCANNED_EXTENSIONS.has(extname(name).toLowerCase());
}

function toRepoPath(fullPath: string): string {
  return relative(ROOT, fullPath).replace(/\\/g, "/");
}

/** يمسح جذر المستودع كاملاً (لا lib/app/components فقط) بنفس الاستثناءات. */
function scanRepository(dir: string, acc: ScannedFile[] = []): ScannedFile[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      scanRepository(join(dir, entry.name), acc);
    } else {
      const fullPath = join(dir, entry.name);
      const relativePath = toRepoPath(fullPath);
      if (EXCLUDED_FILES.has(relativePath)) continue;
      if (isScannableFile(entry.name)) {
        acc.push({ relativePath, content: readFileSync(fullPath, "utf8") });
      }
    }
  }
  return acc;
}

/**
 * المسح يُنفَّذ مرة واحدة على مستوى الموديول (لا في كل اختبار)،
 * والمسارات النسبية تُرتّب قبل أي مقارنة ليكون الترتيب مُثبَّتاً.
 */
const SCANNED_FILES = scanRepository(ROOT).sort((a, b) =>
  a.relativePath < b.relativePath ? -1 : a.relativePath > b.relativePath ? 1 : 0,
);

const SCANNED_PATHS = SCANNED_FILES.map((file) => file.relativePath);

/**
 * dotfiles بلا امتداد موجودة فعلاً في الجذر، تُشتق من القرص لا تُكتب يدوياً،
 * لتثبيت سلوك `isScannableFile` على الواقع (تغلق فجوة `extname() === ""`).
 */
const ROOT_EXTENSIONLESS_DOTFILES = readdirSync(ROOT, { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.startsWith(".") && extname(entry.name) === "")
  .map((entry) => entry.name)
  .sort();

// ---------- حارس انحدار: النمط نفسه ----------

test("LEGACY_NUMBER_PATTERN matches the contiguous and every human-formatted legacy variant", (t) => {
  const legacyVariants = [
    // الصيغ الأصلية (كانت مغطاة قبل هذه الحلقة)
    "966502817792",
    "+966 50 281 7792",
    "966 50 281 7792",
    "+966-50-281-7792",
    "+966(50)281-7792",
    "966.502.817.792",
    "00966502817792",
    "اتصل على +966 50 281 7792 الآن",
    "https://wa.me/966502817792",
    // الثقب 1: en dash (U+2013) وem dash (U+2014) — مسار لصق PDF/Word
    "+966\u201350\u2013281\u20137792",
    "966\u201450\u2014281\u20147792",
    "966\u2013 50\u2013 281\u2013 7792",
    "+966\u201350\u2013281\u20137792\u00a0",
    // الثقب 2: فواصل أطول من 4 بين المجموعات (5 و8 و10)
    "+966    50    281    7792",
    "+966        50        281        7792",
    "966\u201450\u2014281        7792",
    // فواصل مدمجة
    "966\u201350\u2014281.77 92",
  ];
  t.diagnostic(`legacyPositiveCases=${legacyVariants.length}`);

  for (const sample of legacyVariants) {
    assert.ok(LEGACY_NUMBER_PATTERN.test(sample), `expected legacy pattern to match: ${sample}`);
  }
});

test("LEGACY_NUMBER_PATTERN ignores approved numbers, longer runs and other countries", (t) => {
  const notLegacy = [
    "9665028177921",
    "966 50 281 77920",
    "1966502817792",
    "+965 9963 8393",
    "96599638393",
    "+966 55 843 4757",
    "966558434757",
    // الأرقام المعتمدة لا تُطابق حتى بعد استبدال الشرطة بـ en/em dash:
    // الرقمان المعتمدان `55 84x` و`9963 x` يفترقان عن الرقم القديم من الرقم الثاني.
    "+966\u201355\u2013843\u20134757",
    "+965\u20149963\u20148393",
    "اتصل على 966\u201355\u2013843\u20134757",
    // سلسلة أطول بـ en dash تظل خارج النمط بفضل (?!\d)
    "966\u201350\u2013281\u201377921",
    "1966\u201350\u2013281\u20137792",
    // رقم ناقص لا يُطابق
    "966\u201350\u2013281\u2013779",
  ];
  t.diagnostic(`legacyNegativeCases=${notLegacy.length}`);

  for (const sample of notLegacy) {
    assert.ok(
      !LEGACY_NUMBER_PATTERN.test(sample),
      `sample must not match the legacy pattern: ${sample}`,
    );
  }
});

test("legacy pattern stays linear on a 100KB adversarial input (no catastrophic backtracking)", (t) => {
  // حمولة قريبة من المطابقة تتكرر بلا نهاية (تسعة أرقام ثم `966` بدل `2`):
  // تفرض أقصى تراجع جزئي وتمنع المطابقة الكاملة. لو وُجد backtracking أُسّي
  // لتوقّف الاختبار هنا، ولو كان خطياً لمرّ في زمن ميلي ثانية.
  const chunk = "966 5 0 2 8 1 7 7 9 ";
  const payload = chunk.repeat(Math.ceil(102_400 / chunk.length));
  assert.ok(payload.length >= 102_400, "payload must be at least 100KB");
  assert.ok(!LEGACY_NUMBER_PATTERN.test(payload), "adversarial payload must not match");

  const startedAt = process.hrtime.bigint();
  const matched = LEGACY_NUMBER_PATTERN.test(payload);
  const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
  t.diagnostic(`payloadBytes=${payload.length} elapsedMs=${elapsedMs.toFixed(3)}`);

  assert.ok(!matched, "adversarial payload must not match");
  assert.ok(
    elapsedMs < 1_000,
    `legacy pattern took ${elapsedMs.toFixed(1)}ms on ${payload.length} bytes — catastrophic backtracking suspected`,
  );
});


// ---------- حارس انحدار: مسح المستودع ----------

test("legacy whatsapp number is absent from every scannable file in the repository", (t) => {
  assert.ok(SCANNED_FILES.length > 0, "expected at least one scannable file in the repository");
  t.diagnostic(`filesScanned=${SCANNED_FILES.length}`);

  const offenders = SCANNED_FILES.filter((file) => LEGACY_NUMBER_PATTERN.test(file.content)).map(
    (file) => file.relativePath,
  );

  assert.deepEqual(
    offenders,
    [],
    `legacy number found in ${offenders.length} file(s); scanned ${SCANNED_FILES.length}: ${offenders.join(", ")}`,
  );
});

test("repository scan covers docs, config, root files and tests, excluding only the guard file", (t) => {
  t.diagnostic(`filesScanned=${SCANNED_FILES.length}`);

  assert.ok(SCANNED_FILES.length > 0, "expected at least one scannable file in the repository");
  assert.deepEqual(
    SCANNED_PATHS,
    [...SCANNED_PATHS].sort(),
    "scanned relative paths must be sorted before any comparison",
  );

  assert.ok(SCANNED_PATHS.includes(".env.example"), "expected .env.example to be scanned");
  assert.ok(SCANNED_PATHS.includes("Dockerfile"), "expected extension-less Dockerfile to be scanned");
  assert.ok(
    SCANNED_PATHS.some((path) => path.endsWith("docs/INTEGRATIONS.md")),
    "expected docs/INTEGRATIONS.md to be inside the scan scope (M1b)",
  );
  assert.ok(
    SCANNED_PATHS.includes("tests/chatbot.test.ts"),
    "expected the rest of tests/ to stay in scope (only the guard file is excluded)",
  );
  assert.ok(
    !SCANNED_PATHS.includes("tests/contact-info.test.ts"),
    "the guard file itself must be excluded from the scan",
  );
  assert.ok(
    !SCANNED_PATHS.includes("package-lock.json"),
    "package-lock.json must be skipped",
  );

  for (const prefix of ["node_modules/", ".git/", ".next/"]) {
    assert.ok(SCANNED_PATHS.every((path) => !path.startsWith(prefix)), `paths under ${prefix} must be excluded`);
  }
});

test("repository scan covers extension-less dotfiles (.gitignore/.dockerignore/.prettierrc/.nvmrc)", (t) => {
  // الفجوة 3: `extname(".gitignore") === ""` فكانت هذه الملفات تفوت المسح.
  const expected = [".dockerignore", ".gitignore", ".prettierignore", ".prettierrc"];
  t.diagnostic(`extensionlessDotfiles=${ROOT_EXTENSIONLESS_DOTFILES.join(",")}`);

  for (const name of expected) {
    assert.ok(
      ROOT_EXTENSIONLESS_DOTFILES.includes(name),
      `fixture drift: expected ${name} to exist as an extension-less dotfile`,
    );
    assert.ok(SCANNED_PATHS.includes(name), `expected extension-less dotfile ${name} to be scanned`);
  }

  // القائمة مشتقة من القرص: كل dotfile بلا امتداد في الجذر يجب أن يكون داخل المسح،
  // ما عدا ما يُستثنى صراحةً. هذا يمنع انحداراً صامتاً إذا أُضيف dotfile جديد.
  for (const name of ROOT_EXTENSIONLESS_DOTFILES) {
    assert.ok(SCANNED_PATHS.includes(name), `unscanned extension-less dotfile: ${name}`);
  }
});

// ---------- اتساق الأرقام ----------

test("phones, whatsappNumbers and phoneNote carry the approved 2026 values verbatim", () => {
  const approved = [
    { country: "الكويت", value: "+965 9963 8393" },
    { country: "السعودية", value: "+966 55 843 4757" },
  ];

  // توكيد قيمي صريح (لا مقارنة مرجعية دائرية بين phones وwhatsappNumbers).
  assert.deepEqual(site.phones, approved);
  assert.deepEqual(site.whatsappNumbers, approved);
  assert.equal(
    site.phoneNote,
    "الكويت +965 9963 8393 · السعودية +966 55 843 4757.",
  );

  for (const phone of site.phones) {
    assert.match(phone.value, DISPLAY_PHONE, `invalid display format for phone ${phone.value}`);
  }
});

test("whatsapp numbers are unique after digit normalization", () => {
  const digits = site.whatsappNumbers.map((number) => toWaNumber(number.value));
  assert.equal(new Set(digits).size, digits.length, "duplicate whatsapp number detected");
});

// ---------- toWaNumber ----------

test("toWaNumber converts the approved numbers to wa.me digits", () => {
  assert.deepEqual(
    site.whatsappNumbers.map((number) => toWaNumber(number.value)),
    ["96599638393", "966558434757"],
  );

  for (const number of site.whatsappNumbers) {
    const digits = toWaNumber(number.value);
    assert.ok(!digits.includes("+"), `no "+" allowed in ${digits}`);
    assert.ok(!digits.includes(" "), `no spaces allowed in ${digits}`);
    assert.ok(!digits.includes("-"), `no dashes allowed in ${digits}`);
    assert.match(digits, /^\d+$/, `expected digits only, got ${digits}`);
  }
});

test("toWaNumber leaves an already digits-only value unchanged", () => {
  assert.equal(toWaNumber("96599638393"), "96599638393");
  assert.equal(toWaNumber("1234567890"), "1234567890");
});

// ---------- مدخل التواصل في قاعدة المعرفة ----------

test("contact knowledge entry carries the official email and phones and makes no whatsapp claim", () => {
  const contact = knowledgeBase.find((entry) => entry.id === "contact");
  assert.ok(contact, "expected a `contact` entry in the knowledge base");

  const text = contact.paragraphs.join(" ");
  assert.ok(text.includes(site.contactEmail), "contact entry must include the official email");
  for (const number of site.phones) {
    assert.ok(
      text.includes(number.value),
      `missing official phone ${number.value} in the contact entry`,
    );
  }
  assert.ok(!text.includes("wa.me/"), "contact entry must make no whatsapp link claim");
  assert.ok(!LEGACY_NUMBER_PATTERN.test(text), "legacy number must not appear in the contact entry");
});

// ---------- SEO: contactPoint ----------

test("organizationJsonLd exposes one contactPoint per whatsapp number in strict E.164", () => {
  const jsonLd = organizationJsonLd();
  assert.ok(Array.isArray(jsonLd.contactPoint), "expected contactPoint to be an array");
  assert.equal(
    jsonLd.contactPoint.length,
    site.whatsappNumbers.length,
    "expected one contactPoint per whatsapp number",
  );

  // صارم: "+" ثم أرقام فقط، مطابق تماماً لـ toWaNumber — أي صيغة عرض
  // ("+965 9963 8393") أو غياب "+" ("96599638393") يُفشل الاختبار.
  for (let i = 0; i < jsonLd.contactPoint.length; i += 1) {
    const telephone = jsonLd.contactPoint[i].telephone;
    assert.equal(
      telephone,
      `+${toWaNumber(site.whatsappNumbers[i].value)}`,
      `contactPoint.telephone at index ${i} must be E.164: "+" followed by digits only`,
    );
    assert.match(telephone, /^\+\d{8,15}$/, `unexpected telephone format: ${telephone}`);
  }
});