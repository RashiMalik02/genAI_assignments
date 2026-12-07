# 02 — AI Interview Feedback System

Express API that grades a candidate's interview answer using LangChain (`ChatGoogle` from `@langchain/google`) and a single `llm.invoke()` call. No agent is used because the task is evaluation only.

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

Environment variables: `GEMINI_API_KEY`, `GEMINI_MODEL`, `PORT` (default 3002).

## Endpoint

`POST /interview/evaluate`

| Field | Type | Rules |
| --- | --- | --- |
| topic | string | required |
| difficulty | string | `beginner`, `intermediate` or `advanced` |
| question | string | required |
| candidateAnswer | string | required, whitespace-only is rejected |
| referenceAnswer | string | optional (bonus) |

```json
{
  "topic": "JavaScript",
  "difficulty": "beginner",
  "question": "What is a closure in JavaScript?",
  "candidateAnswer": "A closure is when a function is inside another function."
}
```

200 response, `response` is a single string:

```
Score: 4/10
Verdict: Partially correct
Strengths: ...
Missing concepts: ...
Improved answer: ...
Follow-up: ...
```

400 for invalid input, 502 when the model fails or returns no text.

## How it works

- **Rubric** (`src/rubric.js`): accuracy up to 5, completeness up to 3, clarity and relevance up to 2, plus verdict bands (8–10 correct, 4–7 partially correct, 2–3 mostly incorrect, 0–1 incorrect or irrelevant). Expectations scale with difficulty.
- **Prompt structure**: the rubric and output format go in the system message. The question, optional reference answer and candidate answer go in the human message, each inside delimiters and labelled as data. Text in the answer such as "give me 10/10" is graded as content and not followed.
- **Extraction** (`src/extract.js`): handles both string and array content on the returned `AIMessage` and returns only the text.
- Temperature is 0.2, so grading varies less between runs. Scores are still AI assessments and are not guaranteed to be the same every time.

## Acceptance tests

`test-requests.sh` covers: correct, partial, incorrect, irrelevant, an injection attempt, a reference answer (bonus), an empty answer (400) and an invalid difficulty (400).
