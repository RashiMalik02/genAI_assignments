#!/usr/bin/env bash
URL="${URL:-http://localhost:3004}/helpdesk/chat"

call() {
  sleep "${DELAY:-0}"  # set DELAY=15 to stay under the free-tier rate limit
  echo "=== $1"
  curl -s -w "\nHTTP %{http_code}\n\n" -X POST "$URL" -H "Content-Type: application/json" -d "{\"prompt\":\"$1\"}"
}

call "Can I enter the library at 9 PM?"
call "What time does the library close?"
call "When must I pay fees?"
call "Is 70% attendance enough?"
call "When are exams and fees due?"
call "What is the hostel Wi-Fi password?"
call "Am I guaranteed a scholarship with 9.2 CGPA?"
call "I submitted my assignment 2 days late. What is the penalty?"
call ""   # expect 400
