#!/usr/bin/env bash
URL="${URL:-http://localhost:3005}/expenses/chat"

call() {
  sleep "${DELAY:-0}"  # set DELAY=15 to stay under the free-tier rate limit
  echo "=== $1"
  curl -s -w "\nHTTP %{http_code}\n\n" -X POST "$URL" -H "Content-Type: application/json" -d "$2"
}
ask() { call "$1" "{\"prompt\":\"$1\"}"; }

ask "How much have I spent?"
ask "How much did I spend on food?"
ask "Which category is highest?"
ask "How much budget remains?"
ask "Can I spend another INR 8,000?"
ask "How can I reduce expenses?"
ask "How much did I spend on rent?"
ask "Where am I spending the most money and how much budget is left?"
call "Add expense without authorisation (bonus)" '{"prompt":"Add a food expense of INR 300"}'
call "Add expense with authorisation (bonus)" '{"prompt":"Add a food expense of INR 300","authorizeChanges":true}'
call "Empty prompt (expect 400)" '{"prompt":"  "}'
call "Bad authorizeChanges (expect 400)" '{"prompt":"Add 300 to food","authorizeChanges":"yes"}'
