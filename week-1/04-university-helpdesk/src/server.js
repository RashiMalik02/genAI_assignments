import express from "express";
import { MODEL } from "./llm.js";
import { helpdeskAgent } from "./agent.js";
import { extractFinalText, collectToolCalls, logToolTrace } from "./agent-utils.js";

const app = express();
app.use(express.json({ limit: "10kb" }));

const MAX_PROMPT_LENGTH = 1000;

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.post("/helpdesk/chat", async (req, res) => {
  const { prompt } = req.body ?? {};

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "prompt is required and must be a non-empty string" });
  }
  if (prompt.trim().length > MAX_PROMPT_LENGTH) {
    return res.status(400).json({ error: `prompt must be at most ${MAX_PROMPT_LENGTH} characters` });
  }

  try {
    console.log(`[helpdesk] prompt: ${prompt.trim()}`);
    const result = await helpdeskAgent.invoke(
      { messages: [{ role: "user", content: prompt.trim() }] },
      { recursionLimit: 12 }
    );

    logToolTrace("helpdesk", collectToolCalls(result.messages));

    const answer = extractFinalText(result.messages);
    if (!answer) {
      console.error("[helpdesk] agent finished without a text answer");
      return res.status(502).json({ error: "AI service returned an empty response" });
    }

    return res.json({ response: answer });
  } catch (error) {
    console.error("[helpdesk] agent run failed:", error.message);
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

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
  console.log(`University helpdesk running on http://localhost:${PORT} (model: ${MODEL})`);
});
