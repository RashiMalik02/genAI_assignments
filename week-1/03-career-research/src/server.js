import express from "express";
import { MODEL } from "./llm.js";
import { careerAgent, buildProfileMessage, SEARCH_TOOL_NAME } from "./agent.js";
import { validateProfile } from "./validate.js";
import { extractFinalText, collectToolCalls, logToolTrace } from "./agent-utils.js";
import { retrievedUrls, urlsInText, searchSucceeded } from "./sources.js";

const app = express();
app.use(express.json({ limit: "20kb" }));

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.post("/career/analyze", async (req, res) => {
  const { errors, value } = validateProfile(req.body);
  if (errors.length) {
    return res.status(400).json({ error: "Invalid request", details: errors });
  }

  try {
    console.log(`[career] analysing role="${value.targetRole}" location="${value.location}" weeks=${value.weeksAvailable}`);

    const result = await careerAgent.invoke(
      { messages: [{ role: "user", content: buildProfileMessage(value) }] },
      { recursionLimit: 15 }
    );

    const calls = collectToolCalls(result.messages);
    logToolTrace("career", calls);

    let answer = extractFinalText(result.messages);
    if (!answer) {
      console.error("[career] agent finished without a text answer");
      return res.status(502).json({ error: "AI service returned an empty response" });
    }

    const searches = calls.filter((c) => c.name === SEARCH_TOOL_NAME);
    const found = retrievedUrls(searches);

    // Guard against links the search never returned.
    const unverified = urlsInText(answer).filter((url) => !found.has(url));
    if (unverified.length) {
      console.warn("[career] answer contains URLs not returned by search:", unverified);
    }

    // If research did not happen or failed, the client is told so explicitly.
    if (!searchSucceeded(searches)) {
      console.warn(`[career] no successful search results (searches attempted: ${searches.length})`);
      answer =
        "Note: live job-market search was unavailable for this request, so the market section could not be verified with current sources. Treat the plan below as general guidance.\n\n" +
        answer;
    } else if (urlsInText(answer).length === 0) {
      answer += `\n\nSources:\n${[...found].slice(0, 5).join("\n")}`;
    }

    return res.json({ response: answer });
  } catch (error) {
    console.error("[career] agent run failed:", error.message);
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

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => {
  console.log(`Career research assistant running on http://localhost:${PORT} (model: ${MODEL})`);
});
