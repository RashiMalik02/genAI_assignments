import { ALLOWED_TONES } from "./policy.js";

const LIMITS = { customerName: 100, complaint: 2000 };

// Returns { errors, value }. value holds the cleaned fields when there are no errors.
export function validateSupportRequest(body) {
  const errors = [];
  const data = body && typeof body === "object" ? body : {};

  for (const field of ["customerName", "complaint", "tone"]) {
    if (typeof data[field] !== "string" || !data[field].trim()) {
      errors.push(`${field} is required and must be a non-empty string`);
    }
  }

  if (errors.length) return { errors };

  const customerName = data.customerName.trim();
  const complaint = data.complaint.trim();
  const tone = data.tone.trim().toLowerCase();

  if (customerName.length > LIMITS.customerName) {
    errors.push(`customerName must be at most ${LIMITS.customerName} characters`);
  }
  if (complaint.length > LIMITS.complaint) {
    errors.push(`complaint must be at most ${LIMITS.complaint} characters`);
  }
  if (!ALLOWED_TONES.includes(tone)) {
    errors.push(`tone must be one of: ${ALLOWED_TONES.join(", ")}`);
  }

  return errors.length ? { errors } : { errors: [], value: { customerName, complaint, tone } };
}
