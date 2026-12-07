import { test } from "node:test";
import assert from "node:assert/strict";
import { getUniversityInformation } from "../src/lookup.js";
import { universityInfoTool } from "../src/tools.js";

test("finds a topic regardless of case and spacing", () => {
  const result = getUniversityInformation("  Library  ");
  assert.equal(result.found, true);
  assert.match(result.information, /8 AM to 10 PM/);
});

test("maps common aliases to stored topics", () => {
  assert.equal(getUniversityInformation("exams").topic, "examination");
  assert.equal(getUniversityInformation("Fee Payment").topic, "fees");
  assert.equal(getUniversityInformation("late submissions").topic, "assignments");
});

test("returns a not-found result for unknown topics", () => {
  const result = getUniversityInformation("hostel wifi password");
  assert.equal(result.found, false);
  assert.ok(result.availableTopics.includes("attendance"));
});

test("tool returns JSON for a valid topic", async () => {
  const output = JSON.parse(await universityInfoTool.invoke({ topic: "fees" }));
  assert.equal(output.information, "The semester fee payment deadline is December 5.");
});

test("tool rejects an invalid argument type", async () => {
  await assert.rejects(() => universityInfoTool.invoke({ topic: 42 }));
  await assert.rejects(() => universityInfoTool.invoke({}));
});
