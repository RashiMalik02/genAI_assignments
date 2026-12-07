import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is not set. Copy .env.example to .env and add your key.");
}
if (!process.env.GEMINI_MODEL) {
  throw new Error("GEMINI_MODEL is not set. Add the model name to your .env file.");
}

// Created once and shared by every request.
export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
export const MODEL = process.env.GEMINI_MODEL;
