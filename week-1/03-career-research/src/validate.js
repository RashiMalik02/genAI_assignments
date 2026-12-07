const TEXT_FIELDS = { targetRole: 80, experienceLevel: 40, location: 80 };
const MAX_SKILLS = 30;
const MAX_SKILL_LENGTH = 50;

export function validateProfile(body) {
  const data = body && typeof body === "object" ? body : {};
  const errors = [];
  const value = {};

  for (const [field, maxLength] of Object.entries(TEXT_FIELDS)) {
    const raw = data[field];
    if (typeof raw !== "string" || !raw.trim()) {
      errors.push(`${field} is required and must be a non-empty string`);
    } else if (raw.trim().length > maxLength) {
      errors.push(`${field} must be at most ${maxLength} characters`);
    } else {
      value[field] = raw.trim();
    }
  }

  // An empty array is allowed and means the student is starting from scratch.
  if (!Array.isArray(data.currentSkills)) {
    errors.push("currentSkills is required and must be an array of strings (it may be empty)");
  } else if (data.currentSkills.length > MAX_SKILLS) {
    errors.push(`currentSkills can contain at most ${MAX_SKILLS} items`);
  } else if (!data.currentSkills.every((s) => typeof s === "string" && s.trim() && s.trim().length <= MAX_SKILL_LENGTH)) {
    errors.push(`every item in currentSkills must be a non-empty string of at most ${MAX_SKILL_LENGTH} characters`);
  } else {
    // Trim and drop case-insensitive duplicates.
    const seen = new Set();
    value.currentSkills = data.currentSkills
      .map((s) => s.trim())
      .filter((s) => {
        const key = s.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  }

  // Bonus: optional number of weeks available (defaults to 4).
  if (data.weeksAvailable === undefined) {
    value.weeksAvailable = 4;
  } else if (!Number.isInteger(data.weeksAvailable) || data.weeksAvailable < 1 || data.weeksAvailable > 24) {
    errors.push("weeksAvailable, when provided, must be a whole number between 1 and 24");
  } else {
    value.weeksAvailable = data.weeksAvailable;
  }

  return errors.length ? { errors } : { errors: [], value };
}
