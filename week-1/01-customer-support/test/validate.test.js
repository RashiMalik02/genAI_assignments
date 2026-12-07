import { test } from "node:test";
import assert from "node:assert/strict";
import { validateSupportRequest } from "../src/validate.js";

test("accepts a valid request and normalises tone", () => {
  const { errors, value } = validateSupportRequest({
    customerName: " Rahul ",
    complaint: "I received a damaged product yesterday.",
    tone: "Professional",
  });
  assert.equal(errors.length, 0);
  assert.equal(value.customerName, "Rahul");
  assert.equal(value.tone, "professional");
});

test("rejects an empty complaint", () => {
  const { errors } = validateSupportRequest({ customerName: "Rahul", complaint: "   ", tone: "friendly" });
  assert.ok(errors.some((e) => e.startsWith("complaint")));
});

test("rejects an unsupported tone", () => {
  const { errors } = validateSupportRequest({ customerName: "Rahul", complaint: "Late order", tone: "angry" });
  assert.ok(errors.some((e) => e.startsWith("tone")));
});

test("rejects non-string fields and a missing body", () => {
  assert.equal(validateSupportRequest({ customerName: 42, complaint: [], tone: null }).errors.length, 3);
  assert.equal(validateSupportRequest(undefined).errors.length, 3);
});
