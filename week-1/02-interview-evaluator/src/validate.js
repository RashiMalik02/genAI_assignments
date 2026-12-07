import { DIFFICULTIES } from "./rubric.js";

const REQUIRED = {
  topic: 100,
  difficulty: 30,
  question: 1000,
  candidateAnswer: 4000,
};

export function validateEvaluationRequest(body) {
  const data = body && typeof body === "object" ? body : {};
  const errors = [];
  const value = {};

  for (const [field, maxLength] of Object.entries(REQUIRED)) {
    const raw = data[field];
    // Whitespace-only text is treated the same as empty.
    if (typeof raw !== "string" || !raw.trim()) {
      errors.push(`${field} is required and must be a non-empty string`);
      continue;
    }
    if (raw.trim().length > maxLength) {
      errors.push(`${field} must be at most ${maxLength} characters`);
      continue;
    }
    value[field] = raw.trim();
  }

  if (value.difficulty) {
    value.difficulty = value.difficulty.toLowerCase();
    if (!DIFFICULTIES.includes(value.difficulty)) {
      errors.push(`difficulty must be one of: ${DIFFICULTIES.join(", ")}`);
    }
  }

  // Bonus: optional reference answer.
  if (data.referenceAnswer !== undefined) {
    if (typeof data.referenceAnswer !== "string" || !data.referenceAnswer.trim()) {
      errors.push("referenceAnswer, when provided, must be a non-empty string");
    } else if (data.referenceAnswer.trim().length > 4000) {
      errors.push("referenceAnswer must be at most 4000 characters");
    } else {
      value.referenceAnswer = data.referenceAnswer.trim();
    }
  }

  return errors.length ? { errors } : { errors: [], value };
}
