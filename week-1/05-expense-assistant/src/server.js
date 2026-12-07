import express from "express";
import { MODEL } from "./llm.js";
import { expenseAgent } from "./agent.js";
import { extractFinalText, collectToolCalls, logToolTrace } from "./agent-utils.js";

const app = express();
app.use(express.json({ limit: "10kb" }));

const MAX_PROMPT_LENGTH = 1000;

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.post("/expenses/chat", async (req, res) => {
  const { prompt, authorizeChanges } = req.body ?? {};

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "prompt is required and must be a non-empty string" });
  }
  if (prompt.trim().length > MAX_PROMPT_LENGTH) {
    return res.status(400).json({ error: `prompt must be at most ${MAX_PROMPT_LENGTH} characters` });
  }
  if (authorizeChanges !== undefined && typeof authorizeChanges !== "boolean") {
    return res.status(400).json({ error: "authorizeChanges, when provided, must be true or false" });
  }

  try {
    console.log(`[expenses] prompt: ${prompt.trim()}${authorizeChanges ? " (changes authorised)" : ""}`);
    const result = await expenseAgent.invoke(
      { messages: [{ role: "user", content: prompt.trim() }] },
      {
        recursionLimit: 15,
        configurable: { allowExpenseChanges: authorizeChanges === true },
      }
    );

    logToolTrace("expenses", collectToolCalls(result.messages));

    const answer = extractFinalText(result.messages);
    if (!answer) {
      console.error("[expenses] agent finished without a text answer");
      return res.status(502).json({ error: "AI service returned an empty response" });
    }

    return res.json({ response: answer });
  } catch (error) {
    console.error("[expenses] agent run failed:", error.message);
    return res.status(502).json({ error: "AI service failed. Please try again later." });
  }
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  console.error("Unexpected error:", err.message);
  return res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 3005;
app.listen(PORT, () => {
  console.log(`Expense assistant running on http://localhost:${PORT} (model: ${MODEL})`);
});
