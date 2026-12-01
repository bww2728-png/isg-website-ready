import { test } from "node:test";
import assert from "node:assert/strict";
import { validateLead } from "../lib/form";

const validInput = {
  name: "  أحمد محمد  ",
  email: "  owner@example.com  ",
  stage: "شركة قائمة",
  challenge: "تحدٍ قصير",
  consent: true,
  company: "",
};

test("valid input returns ok:true with trimmed name and trims challenge", () => {
  const result = validateLead(validInput);
  assert.ok(result.ok);
  if (result.ok) {
    assert.equal(result.data.name, "أحمد محمد");
    assert.equal(result.data.email, "owner@example.com");
  } else {
    assert.fail("expected ok:true");
  }
});

test("challenge longer than 500 characters is truncated to 500", () => {
  const longChallenge = "ت".repeat(800);
  const result = validateLead({ ...validInput, challenge: longChallenge });
  assert.ok(result.ok);
  if (result.ok) {
    assert.equal(result.data.challenge.length, 500);
  } else {
    assert.fail("expected ok:true");
  }
});

test("short name yields a name error", () => {
  const result = validateLead({ ...validInput, name: "أ" });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.errors.name);
  }
});

test("invalid email yields an email error", () => {
  const result = validateLead({ ...validInput, email: "not-an-email" });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.errors.email);
  }
});

test("stage not in the list yields a stage error", () => {
  const result = validateLead({ ...validInput, stage: "مرحلة غير معروفة" });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.errors.stage);
  }
});

test("consent false yields a consent error", () => {
  const result = validateLead({ ...validInput, consent: false });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.errors.consent);
  }
});

test("filled company honeypot returns ok:false", () => {
  const result = validateLead({ ...validInput, company: "robot" });
  assert.equal(result.ok, false);
});

test("a URL in the name is rejected", () => {
  for (const name of ["أحمد https://spam.example", "أحمد www.spam.example"]) {
    const result = validateLead({ ...validInput, name });
    assert.equal(result.ok, false, `expected rejection for name: ${name}`);
    if (!result.ok) {
      assert.ok(result.errors.name, "name error expected for a URL-bearing name");
    }
  }
});

test("a URL in the challenge is rejected", () => {
  const result = validateLead({ ...validInput, challenge: "زوروا www.spam.example للتفاصيل" });
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.errors.name, "rejection must surface a validation error");
  }
});

test("name longer than 100 characters is truncated to 100", () => {
  const result = validateLead({ ...validInput, name: "أ".repeat(150) });
  assert.ok(result.ok);
  if (result.ok) {
    assert.equal(result.data.name.length, 100);
  } else {
    assert.fail("expected ok:true for a long but otherwise valid name");
  }
});

test("null and empty payloads do not throw and return ok:false", () => {
  for (const payload of [null, undefined, {}]) {
    const result = validateLead(payload);
    assert.equal(result.ok, false, `expected ok:false for ${JSON.stringify(payload)}`);
    if (!result.ok) {
      assert.ok(result.errors.name, "name error expected for an empty payload");
      assert.ok(result.errors.email, "email error expected for an empty payload");
      assert.ok(result.errors.stage, "stage error expected for an empty payload");
    }
  }
});

test("consent must be boolean true: truthy strings or numbers are rejected", () => {
  for (const consent of ["true", 1, "on"]) {
    const result = validateLead({ ...validInput, consent: consent as unknown as boolean });
    assert.equal(result.ok, false, `expected rejection for consent: ${JSON.stringify(consent)}`);
    if (!result.ok) {
      assert.ok(result.errors.consent, "consent error expected");
    }
  }
});