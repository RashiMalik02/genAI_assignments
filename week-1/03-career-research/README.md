# 03 — AI Career Research Assistant

LangChain agent (`createAgent`) with the Tavily search tool. It researches current job requirements for a role and location, compares them with the student's skills and returns a roadmap with sources.

## Setup

```bash
npm install
cp .env.example .env   # then put your real keys in .env
```

## Run

```bash
npm start          # or: npm run dev  (restarts on file changes)
npm test           # unit tests, no API key needed
./test-requests.sh # sends the acceptance-test requests to the running server
```

Environment variables: `GEMINI_API_KEY`, `GEMINI_MODEL`, `TAVILY_API_KEY`, `PORT` (default 3003).

## Endpoint

`POST /career/analyze`

| Field | Type | Rules |
| --- | --- | --- |
| targetRole | string | required |
| currentSkills | string[] | required, may be empty; duplicates removed |
| experienceLevel | string | required |
| location | string | required |
| weeksAvailable | integer | optional, 1–24, default 4 (bonus) |

```json
{ "targetRole": "Backend Developer", "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"], "experienceLevel": "Fresher", "location": "India" }
```

The 200 response is `{ "response": "..." }` with six sections: market requirements, existing strengths, skill gaps and priorities, week-by-week roadmap, project ideas, and sources. Invalid input returns 400; an agent or model failure returns 502.

## How it works

- `src/agent.js` sets up `TavilySearch` (5 results, past year) and the agent. The system prompt requires searching before any market claim, citing only URLs that were actually returned, treating web text as untrusted, and saying so when evidence is thin.
- `src/server.js` invokes the agent, logs every tool call and its output to the terminal, and returns only the final AI text.
- **Source checks** (`src/sources.js`): URLs are collected from the actual Tavily results. A warning is logged if the answer cites a URL that was never retrieved. If no search succeeded (Tavily down, bad key, or the model skipped the search), the response starts with a note saying the market section could not be verified.

## Testing search failure

Start the server with an invalid Tavily key, for example `TAVILY_API_KEY=invalid npm start`, and send a valid request. The response begins with the "live job-market search was unavailable" note.

## Acceptance tests

`test-requests.sh`: backend + Node.js, frontend + React, AI Engineer with no AI skills, a different location (Berlin), a beginner with 8 weeks (bonus), missing role (400), and skills sent as a string instead of an array (400).
