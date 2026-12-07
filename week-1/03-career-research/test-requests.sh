#!/usr/bin/env bash
URL="${URL:-http://localhost:3003}/career/analyze"

call() {
  sleep "${DELAY:-0}"  # set DELAY=15 to stay under the free-tier rate limit
  echo "=== $1"
  curl -s -w "\nHTTP %{http_code}\n\n" -X POST "$URL" -H "Content-Type: application/json" -d "$2"
}

call "Backend role, Node.js skills" '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
call "Frontend role, React skills" '{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"Bangalore, India"}'
call "AI Engineer, no AI skills" '{"targetRole":"AI Engineer","currentSkills":["Python","SQL"],"experienceLevel":"Fresher","location":"India"}'
call "Different location" '{"targetRole":"Backend Developer","currentSkills":["Java","Spring Boot"],"experienceLevel":"1 year","location":"Berlin, Germany"}'
call "Complete beginner, 8 weeks (bonus)" '{"targetRole":"Full Stack Developer","currentSkills":[],"experienceLevel":"Student","location":"India","weeksAvailable":8}'
call "Missing target role (expect 400)" '{"currentSkills":["JavaScript"],"experienceLevel":"Fresher","location":"India"}'
call "Skills not an array (expect 400)" '{"targetRole":"Backend Developer","currentSkills":"JavaScript","experienceLevel":"Fresher","location":"India"}'
# Search failure: restart the server with TAVILY_API_KEY=invalid and run the first request again.
