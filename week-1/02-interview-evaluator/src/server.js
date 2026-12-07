import express from "express";
import { llm, MODEL } from "./llm.js";
import { EVALUATOR_INSTRUCTIONS, buildEvaluationInput } from "./rubric.js";
import { validateEvaluationRequest } from "./validate.js";
import { extractText } from "./extract.js";

const app = express();
app.use(express.json({ limit: "30kb" }));

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.post("/interview/evaluate", async (req, res) => {
  const { errors, value } = validateEvaluationRequest(req.body);
  if (errors.length) {
    return res.status(400).json({ error: "Invalid request", details: errors });
  }

  try {
    const aiMessage = await llm.invoke([
      ["system", EVALUATOR_INSTRUCTIONS],
      ["human", buildEvaluationInput(value)],
    ]);

    const feedback = extractText(aiMessage);
    if (!feedback) {
      console.error("Model returned no text");
      return res.status(502).json({ error: "AI service returned an empty response" });
    }

    const scoreLine = feedback.split("\n").find((line) => line.startsWith("Score:"));
    console.log(`[evaluate] topic=${value.topic} difficulty=${value.difficulty} ${scoreLine ?? ""}`);

    return res.json({ response: feedback });
  } catch (error) {
    console.error("LangChain invoke failed:", error.message);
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

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Interview evaluator running on http://localhost:${PORT} (model: ${MODEL})`);
});
