# 05 — AI Smart Expense Assistant

Agent with four read-only calculation tools, plus an optional `add_expense` tool. All arithmetic is done in JavaScript, and the model only explains the numbers the tools return.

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

Environment variables: `GEMINI_API_KEY`, `GEMINI_MODEL`, `PORT` (default 3005).

## Endpoint

`POST /expenses/chat`

| Field | Type | Rules |
| --- | --- | --- |
| prompt | string | required, max 1000 chars |
| authorizeChanges | boolean | optional; must be `true` for `add_expense` to write (bonus) |

The success response is `{ "response": "..." }`. Invalid input returns 400; an agent failure returns 502.

## Tools

| Tool | Input | Returns |
| --- | --- | --- |
| get_total_expenses | `{}` | total spent, number of transactions |
| get_category_expenses | `{ category }` | category total, or `found: false` plus the recorded categories |
| get_expense_breakdown | `{}` | categories sorted high to low with % share |
| get_budget_status | `{ proposedAmount? }` | budget, spent, remaining; with an amount it also returns whether it fits and by how much it would exceed |
| add_expense (bonus) | `{ category, amount }` | adds to the in-memory list only when the request authorised it |

- `src/expenses.js`: pure functions using `filter`/`reduce`. They work on a copy, so the frozen starter data in `src/data.js` is never changed.
- `get_budget_status` takes an optional `proposedAmount`, so "Can I spend another INR 8,000?" is answered by code (exceeds by INR 1,500) and not by model arithmetic.
- **Authorization for writes is enforced in code.** The server passes `configurable.allowExpenseChanges` into the agent run, and the tool refuses unless it is `true`. Added expenses are lost when the server restarts.

## Reference values (checked by `npm test`)

Food 2,200 · Travel 1,800 · Shopping 5,500 · Entertainment 2,200 · Utilities 1,800 · **Total 13,500** · **Remaining 6,500**

## Acceptance tests

`test-requests.sh` covers: total spent, food total, highest category, remaining budget, an INR 8,000 purchase, saving tips, rent (not recorded), a combined question, add_expense with and without authorization, and two 400 cases.
