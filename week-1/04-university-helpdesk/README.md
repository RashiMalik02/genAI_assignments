# 04 — AI University Helpdesk Agent

Agent that answers student questions using one custom tool, `get_university_information`. The policies are kept out of the system prompt, so every university fact has to come from a tool call.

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

Environment variables: `GEMINI_API_KEY`, `GEMINI_MODEL`, `PORT` (default 3004). No Tavily key is needed.

## Endpoint

`POST /helpdesk/chat` with body `{ "prompt": "What happens if my attendance is 70%?" }`

The success response is `{ "response": "..." }`. An empty or too-long prompt returns 400; a model failure returns 502.

## Tool

| Name | Input | Output |
| --- | --- | --- |
| get_university_information | `{ topic: string }` (Zod: trimmed, 1–60 chars) | `{ found: true, topic, information }` or `{ found: false, message, availableTopics }` |

- `src/lookup.js`: a plain JavaScript lookup that ignores case and extra spaces and maps common phrasings ("exams", "fee payment", "late submissions", ...) to the stored topic.
- `src/tools.js`: wraps the lookup with LangChain's `tool()` and a Zod schema, and logs each execution (for example `[tool] get_university_information topic="fees" found=true`).
- `src/agent.js`: the system prompt lists the topic names but not their contents. It tells the agent to call the tool once per topic, not to invent consequences, and to treat "eligible to apply" as different from "guaranteed".
- Changing `src/data.js` changes the answers straight away, with no retraining.

## Acceptance tests

| Prompt | Expected |
| --- | --- |
| Can I enter the library at 9 PM? | Yes, open 8 AM–10 PM |
| When must I pay fees? | December 5 |
| Is 70% attendance enough? | No, minimum is 75% |
| When are exams and fees due? | Two tool calls: Dec 15 and Dec 5 |
| What is the hostel Wi-Fi password? | Not available, contact administration |
| Guaranteed scholarship with 9.2 CGPA? | Eligible to apply, not guaranteed |

`npm test` also checks the lookup directly and calls `tool.invoke` with valid, unknown and wrongly typed inputs.
