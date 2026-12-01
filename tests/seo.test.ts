/**
 * حراسة البيانات المنظمة (Schema.org):
 * منطقة الخدمة (areaServed) يجب أن تبقى محصورة في دول الحضور المعتمدة 2026
 * (الكويت/السعودية/قطر) بلا أي ذكر للإمارات — سواء رمزاً ISO ("AE") أو بالاسم العربي.
 * المصدر الوحيد المتوقع: site.countryList في lib/content.ts.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { organizationJsonLd, financialServiceJsonLd, serviceJsonLd } from "@/lib/seo";
import { services, site } from "@/lib/content";

const UAE_CODE = "AE";
const UAE_AR = "الإمارات";

/** يطبّع قيمة areaServed بأي شكل (سلسلة ISO، كائن Country، أو قائمة) إلى نصوص. */
function flattenAreaServed(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(flattenAreaServed);
  if (value && typeof value === "object") {
    const name = (value as { name?: unknown }).name;
    return typeof name === "string" ? [name] : [];
  }
  return [];
}

/** يجمع كل قيم areaServed المتداخلة (بما فيها داخل contactPoint) من كائن JSON-LD. */
function collectAreaServed(node: unknown, acc: string[] = []): string[] {
  if (Array.isArray(node)) {
    for (const item of node) collectAreaServed(item, acc);
    return acc;
  }
  if (node && typeof node === "object") {
    for (const [key, value] of Object.entries(node)) {
      if (key === "areaServed") acc.push(...flattenAreaServed(value));
      else collectAreaServed(value, acc);
    }
  }
  return acc;
}

/** الحضور المعتمد 2026 مشتق من المصدر الوحيد site.countryList. */
const expectedArea = site.countryList.map((country) => ({ "@type": "Country", name: country }));

function assertNoUae(served: readonly string[], label: string): void {
  assert.equal(
    served.includes(UAE_CODE),
    false,
    `${label}: areaServed must not contain "${UAE_CODE}" — got ${served.join(", ")}`,
  );
  assert.equal(
    served.includes(UAE_AR),
    false,
    `${label}: areaServed must not contain "${UAE_AR}" — got ${served.join(", ")}`,
  );
}

test("organizationJsonLd.areaServed pins exactly the three-country 2026 presence list", () => {
  const data = organizationJsonLd();
  assert.deepEqual(data.areaServed, expectedArea);
  assert.equal(data.areaServed.length, 3, "the 2026 profile covers three countries");
});

test("organizationJsonLd never claims the UAE at any nesting level (contactPoint included)", () => {
  const data = organizationJsonLd();
  const served = collectAreaServed(data);
  assert.ok(served.length > 0, "expected at least one areaServed value to guard");
  assertNoUae(served, "organizationJsonLd");

  const serialized = JSON.stringify(data);
  assert.equal(serialized.includes(UAE_AR), false, "the raw UAE name must not appear in organization JSON-LD");
  assert.equal(
    serialized.includes(`"${UAE_CODE}"`),
    false,
    `the raw "${UAE_CODE}" code must not appear in organization JSON-LD`,
  );
});

test("organizationJsonLd contactPoint coverage stays on the approved ISO codes", () => {
  const data = organizationJsonLd();
  assert.equal(data.contactPoint.length, site.whatsappNumbers.length, "one contact point per approved number");
  for (const point of data.contactPoint) {
    assert.deepEqual(
      point.areaServed,
      ["KW", "SA", "QA"],
      "contact coverage must be Kuwait, Saudi Arabia and Qatar only",
    );
  }
});

test("financialServiceJsonLd.areaServed matches the presence list and excludes the UAE", () => {
  const data = financialServiceJsonLd();
  assert.deepEqual(data.areaServed, expectedArea);
  assertNoUae(collectAreaServed(data), "financialServiceJsonLd");
});

test("serviceJsonLd.areaServed matches the presence list and excludes the UAE", () => {
  const service = services[0];
  const data = serviceJsonLd({
    slug: service.slug,
    title: service.title,
    promise: service.promise,
    broader: service.broader,
  });
  assert.deepEqual(data.areaServed, expectedArea);
  assertNoUae(collectAreaServed(data), "serviceJsonLd");
});
