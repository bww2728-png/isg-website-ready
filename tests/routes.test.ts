import { test } from "node:test";
import assert from "node:assert/strict";
import * as React from "react";
import { services, insightsArticles } from "../lib/content";

/**
 * ملاحظة بيئة التشغيل: tsconfig يستخدم `jsx: preserve` (وهو ما يتوقعه Next)، بينما
 * tsx يحوّل JSX إلى `React.createElement`. لذلك نضع React على النطاق العام قبل
 * استيراد مكوّنات الصفحة. هذا تهيئة بيئة اختبار فقط، ولا يعدّل أي ملف من ملفات الكود
 * ولا يعطّل أي تأكيد: نستدعي الدالة الحقيقية ونقارن ناتجها ببيانات المحتوى.
 */
(globalThis as unknown as { React: typeof React }).React = React;

test("app/services/[slug] generateStaticParams matches the services slugs", async () => {
  const mod = await import("../app/services/[slug]/page");
  const params = mod.generateStaticParams();

  assert.deepEqual(
    params.map((p) => p.slug).sort(),
    services.map((s) => s.slug).sort(),
    "static params must cover every service slug exactly once",
  );
  assert.equal(new Set(params.map((p) => p.slug)).size, params.length, "duplicate service slug in params");
});

test("app/insights/[slug] generateStaticParams matches the published article slugs", async () => {
  const mod = await import("../app/insights/[slug]/page");
  const params = mod.generateStaticParams();

  assert.deepEqual(
    params.map((p) => p.slug).sort(),
    insightsArticles.map((a) => a.slug).sort(),
    "static params must cover every published article slug exactly once",
  );
  assert.equal(new Set(params.map((p) => p.slug)).size, params.length, "duplicate article slug in params");
});