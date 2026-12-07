import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is not set. Copy .env.example to .env and add your key.");
}
if (!process.env.GEMINI_MODEL) {
  throw new Error("GEMINI_MODEL is not set. Add the model name to your .env file.");
}

// One chat model instance shared across requests.
// Low temperature keeps grading more consistent (not identical) between runs.
export const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2,
  maxOutputTokens: 800,
  maxRetries: 2,
});

export const MODEL = process.env.GEMINI_MODEL;
