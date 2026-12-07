import "dotenv/config";
import { ChatGoogle } from "@langchain/google";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is not set. Copy .env.example to .env and add your key.");
}
if (!process.env.GEMINI_MODEL) {
  throw new Error("GEMINI_MODEL is not set. Add the model name to your .env file.");
}

export const MODEL = process.env.GEMINI_MODEL;

// Shared chat model used by the agent.
export const llm = new ChatGoogle({
  model: MODEL,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2,
  maxOutputTokens: 2048,
  maxRetries: 2,
});
