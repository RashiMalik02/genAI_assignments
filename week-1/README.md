# Week 1 — Solutions

| # | Folder | Endpoint | Port | Main concept |
| --- | --- | --- | --- | --- |
| 01 | [01-customer-support](01-customer-support/) | `POST /support/reply` | 3001 | Gemini SDK |
| 02 | [02-interview-evaluator](02-interview-evaluator/) | `POST /interview/evaluate` | 3002 | LangChain `invoke` |
| 03 | [03-career-research](03-career-research/) | `POST /career/analyze` | 3003 | Agent + Tavily |
| 04 | [04-university-helpdesk](04-university-helpdesk/) | `POST /helpdesk/chat` | 3004 | Custom tool |
| 05 | [05-expense-assistant](05-expense-assistant/) | `POST /expenses/chat` | 3005 | Multiple custom tools |
| 06 | [06-shopping-advisor](06-shopping-advisor/) | `POST /shopping/chat` | 3006 | Custom tools + Tavily |

Each folder is a separate Node project with its own `package.json`, `.gitignore`, `.env.example`, README, unit tests (`npm test`) and a `test-requests.sh` script for the acceptance scenarios.

Shared conventions:

- Configuration comes from `.env` (`GEMINI_API_KEY`, `GEMINI_MODEL`, and `TAVILY_API_KEY` where needed). The server refuses to start if a key is missing and never logs key values.
- Input is validated before any model call. Invalid input or malformed JSON returns **400**, a failed or empty AI response returns **502**, and success returns **200** with `{ "response": "<text>" }`.
- Agents return only the final AI message text. Tool calls and results are printed to the terminal, never sent to the client.
- User text and web results are passed to the model as clearly marked data, not as instructions.
