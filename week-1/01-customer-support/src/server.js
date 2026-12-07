import express from "express";
import { ai, MODEL } from "./client.js";
import { buildSystemInstruction, buildUserContent } from "./policy.js";
import { validateSupportRequest } from "./validate.js";

const app = express();
app.use(express.json({ limit: "20kb" }));

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.post("/support/reply", async (req, res) => {
  const { errors, value } = validateSupportRequest(req.body);
  if (errors.length) {
    return res.status(400).json({ error: "Invalid request", details: errors });
  }

  const { customerName, complaint, tone } = value;

  try {
    const result = await ai.models.generateContent({
      model: MODEL,
      contents: buildUserContent(customerName, complaint),
      config: {
        systemInstruction: buildSystemInstruction(tone),
        temperature: 0.3,
        maxOutputTokens: 400,
      },
    });

    const reply = result.text?.trim();
    if (!reply) {
      console.error("Gemini returned an empty reply");
      return res.status(502).json({ error: "AI service returned an empty response" });
    }

    console.log(`[support] tone=${tone} chars=${reply.length}`);
    return res.json({ response: reply });
  } catch (error) {
    console.error("Gemini request failed:", error.message);
    return res.status(502).json({ error: "AI service failed. Please try again later." });
  }
});

// Malformed JSON bodies and anything else that slips through.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }
  console.error("Unexpected error:", err.message);
  return res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Customer support assistant running on http://localhost:${PORT} (model: ${MODEL})`);
});
