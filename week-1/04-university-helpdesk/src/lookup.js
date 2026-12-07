import { universityInformation } from "./data.js";

// Common ways a topic may be phrased, mapped to the topic stored in the data.
const ALIASES = {
  exam: "examination",
  exams: "examination",
  examinations: "examination",
  "end-term": "examination",
  "end term exams": "examination",
  fee: "fees",
  "fee payment": "fees",
  "semester fees": "fees",
  assignment: "assignments",
  "late submission": "assignments",
  "late submissions": "assignments",
  scholarships: "scholarship",
  "merit scholarship": "scholarship",
  "library hours": "library",
  "library timings": "library",
  "minimum attendance": "attendance",
};

export function normalizeTopic(topic) {
  return String(topic).trim().toLowerCase().replace(/\s+/g, " ");
}

export function availableTopics() {
  return universityInformation.map((item) => item.topic);
}

export function getUniversityInformation(topic) {
  const requested = normalizeTopic(topic);
  const key = ALIASES[requested] ?? requested;
  const match = universityInformation.find((item) => item.topic === key);

  if (!match) {
    return {
      found: false,
      requestedTopic: requested,
      message: "No university information is recorded for this topic.",
      availableTopics: availableTopics(),
    };
  }

  return { found: true, topic: match.topic, information: match.information };
}
