# 06 — AI Shopping Advisor and Market Comparison Agent

Agent that combines store catalogue tools with Tavily web search. Store facts come only from internal tools, and the web is searched only when the user asks for online prices or a market comparison.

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

Environment variables: `GEMINI_API_KEY`, `GEMINI_MODEL`, `TAVILY_API_KEY`, `PORT` (default 3006).

## Endpoint

`POST /shopping/chat` with body `{ "prompt": "Recommend an available 16GB laptop within INR 60,000" }`

The success response is `{ "response": "..." }`. An empty or too-long prompt returns 400; a model failure returns 502.

## Tools

| Tool | Type | Input | Notes |
| --- | --- | --- | --- |
| search_product | custom | `productName` | exact match first, then partial ("asus" → ASUS Vivobook); reports ambiguous or unknown names |
| filter_products | custom | `category`, `maxPrice?`, `minRamGB?` | maxPrice is inclusive; RAM parsed from "16GB"; items without RAM never match a RAM filter; results include `inStock` |
| check_stock | custom | `productName` | units in stock and In stock / Out of stock |
| calculate_bundle_price | custom (bonus) | `items[{productName, quantity}]`, `budget?` | exact combined total, budget check, flags quantities above stock |
| tavily_search | external | query | used only for online prices and market research |

- All filtering and price maths are in `src/catalog.js` (plain JavaScript, unit tested).
- Zod checks tool inputs: non-negative finite budget, positive whole-number RAM, 1–10 bundle items.
- The system prompt states where each kind of fact comes from, that out-of-stock items must not be recommended as buyable, that store and online prices must be shown separately with real source URLs, and that a comparison cannot be like-for-like because the catalogue has no model numbers.
- Every tool call is logged to the terminal so you can confirm which tools ran (for example, that no web search happens for a simple store price question).

## Acceptance tests

| Prompt | Expected |
| --- | --- |
| Price of MacBook Air? | search_product → INR 90,000 |
| Laptops ≤ INR 60,000? | Lenovo, ASUS, Dell (Dell out of stock) |
| Is Dell Inspiron available? | Out of stock |
| Available 16GB laptop ≤ 60,000 | ASUS Vivobook |
| Compare ASUS Vivobook with online prices | store tool + Tavily, with model uncertainty disclosed |
| Laptop and accessories ≤ 60,000 | filter + bundle tool, e.g. ASUS + mouse + keyboard = 60,000 |
| What is an operating system? | Answered directly, no tools |
