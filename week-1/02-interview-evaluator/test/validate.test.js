import { test } from "node:test";
import assert from "node:assert/strict";
import { validateEvaluationRequest } from "../src/validate.js";
import { extractText } from "../src/extract.js";

const valid = {
  topic: "JavaScript",
  difficulty: "Beginner",
  question: "What is a closure in JavaScript?",
  candidateAnswer: "A closure is when a function is inside another function.",
};

test("accepts a valid request", () => {
  const { errors, value } = validateEvaluationRequest(valid);
  assert.equal(errors.length, 0);
  assert.equal(value.difficulty, "beginner");
});

test("rejects an empty or whitespace answer", () => {
  assert.ok(validateEvaluationRequest({ ...valid, candidateAnswer: "" }).errors.length);
  assert.ok(validateEvaluationRequest({ ...valid, candidateAnswer: "   \n " }).errors.length);
});

test("rejects unknown difficulty and missing fields", () => {
  assert.ok(validateEvaluationRequest({ ...valid, difficulty: "expert-plus" }).errors.length);
  assert.equal(validateEvaluationRequest({}).errors.length, 4);
});

test("validates the optional reference answer", () => {
  assert.ok(validateEvaluationRequest({ ...valid, referenceAnswer: 5 }).errors.length);
  const { value } = validateEvaluationRequest({ ...valid, referenceAnswer: "A function plus its lexical scope." });
  assert.equal(value.referenceAnswer, "A function plus its lexical scope.");
});

test("extractText handles string and array content", () => {
  assert.equal(extractText({ content: " hi " }), "hi");
  assert.equal(extractText({ content: [{ type: "text", text: "a" }, { type: "text", text: "b" }] }), "ab");
  assert.equal(extractText({ content: [] }), "");
});
