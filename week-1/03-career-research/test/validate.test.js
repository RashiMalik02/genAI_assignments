import { test } from "node:test";
import assert from "node:assert/strict";
import { validateProfile } from "../src/validate.js";
import { retrievedUrls, urlsInText, searchSucceeded } from "../src/sources.js";

const profile = {
  targetRole: "Backend Developer",
  currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"],
  experienceLevel: "Fresher",
  location: "India",
};

test("accepts a valid profile and defaults to four weeks", () => {
  const { errors, value } = validateProfile(profile);
  assert.equal(errors.length, 0);
  assert.equal(value.weeksAvailable, 4);
});

test("allows an empty skills array", () => {
  assert.equal(validateProfile({ ...profile, currentSkills: [] }).errors.length, 0);
});

test("rejects a missing target role", () => {
  const { targetRole, ...rest } = profile;
  assert.ok(validateProfile(rest).errors.some((e) => e.startsWith("targetRole")));
});

test("rejects skills that are not an array of strings", () => {
  assert.ok(validateProfile({ ...profile, currentSkills: "JavaScript" }).errors.length);
  assert.ok(validateProfile({ ...profile, currentSkills: ["JS", 5] }).errors.length);
  assert.ok(validateProfile({ ...profile, currentSkills: ["JS", "  "] }).errors.length);
});

test("removes duplicate skills", () => {
  const { value } = validateProfile({ ...profile, currentSkills: ["React", "react ", "CSS"] });
  assert.deepEqual(value.currentSkills, ["React", "CSS"]);
});

test("validates weeksAvailable (bonus)", () => {
  assert.equal(validateProfile({ ...profile, weeksAvailable: 8 }).value.weeksAvailable, 8);
  assert.ok(validateProfile({ ...profile, weeksAvailable: 0 }).errors.length);
  assert.ok(validateProfile({ ...profile, weeksAvailable: "6" }).errors.length);
});

test("source helpers read Tavily output and detect failures", () => {
  const ok = { output: JSON.stringify({ results: [{ url: "https://example.com/job" }] }) };
  const failed = { output: JSON.stringify({ error: "No search results found" }) };
  assert.ok(retrievedUrls([ok]).has("https://example.com/job"));
  assert.equal(searchSucceeded([failed]), false);
  assert.equal(searchSucceeded([]), false);
  assert.deepEqual(urlsInText("See https://example.com/job. And (https://a.org/x)."), ["https://example.com/job", "https://a.org/x"]);
});
