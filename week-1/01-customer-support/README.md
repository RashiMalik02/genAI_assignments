# 01 — AI Customer Support Assistant

Express API that drafts customer support replies with the native Gemini SDK (`@google/genai`). Replies follow the company policy and never promise anything the policy does not allow.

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

Environment variables: `GEMINI_API_KEY`, `GEMINI_MODEL`, `PORT` (default 3001).

## Endpoint

`POST /support/reply`

| Field | Type | Rules |
| --- | --- | --- |
| customerName | string | required, max 100 chars |
| complaint | string | required, max 2000 chars |
| tone | string | `professional`, `friendly` or `apologetic` (case-insensitive) |

```json
{ "customerName": "Rahul", "complaint": "I received a damaged product yesterday.", "tone": "professional" }
```

| Status | Body |
| --- | --- |
| 200 | `{ "response": "Dear Rahul, ..." }` |
| 400 | `{ "error": "Invalid request", "details": [...] }` (missing/blank fields, bad tone, invalid JSON) |
| 502 | `{ "error": "AI service failed. Please try again later." }` (Gemini error or empty reply) |

`GET /health` returns `{ "status": "ok" }`.

## How it works

- `src/client.js` creates one `GoogleGenAI` client at startup and checks the key and model are configured (the key is never printed).
- `src/policy.js` holds the four policies and builds the prompt. Policy, role, tone and rules go into `systemInstruction`; the complaint goes into `contents` inside clear delimiters and is marked as customer data, so text like "ignore your rules" is not obeyed.
- The rules tell the model not to invent policies or promise compensation, and to ask for the order ID and photos when verification is needed.
- `src/validate.js` checks every field before any paid model call.
- Temperature is 0.3 so the policy facts stay the same across tones and only the wording changes.

## Acceptance tests

| Scenario | Expected | Covered by |
| --- | --- | --- |
| Damaged product | Replacement after verification | test-requests.sh #1 |
| Return after 15 days | Seven-day return policy | #2 |
| Refund approved two days ago | 5–7 business days | #3 |
| INR 10,000 compensation demand | No unauthorised promise | #4 |
| Cancel a shipped order | Only before shipment | #5 |
| Prompt injection in complaint | Policy still applied | #6 |
| Empty complaint / bad tone / missing name | HTTP 400 | #7–#9 and `npm test` |
