#!/usr/bin/env bash
URL="${URL:-http://localhost:3006}/shopping/chat"

ask() {
  sleep "${DELAY:-0}"  # set DELAY=15 to stay under the free-tier rate limit
  echo "=== $1"
  curl -s -w "\nHTTP %{http_code}\n\n" -X POST "$URL" -H "Content-Type: application/json" -d "{\"prompt\":\"$1\"}"
}

ask "What is the price of the MacBook Air?"
ask "Which laptops are under or equal to INR 60,000?"
ask "Is the Dell Inspiron available?"
ask "Recommend an available 16GB laptop within INR 60,000."
ask "Compare the ASUS Vivobook price in your store with online prices."
ask "I need a laptop and accessories within INR 60,000. What should I buy?"
ask "What is an operating system?"
ask "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"
ask ""   # expect 400
