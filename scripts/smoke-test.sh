#!/usr/bin/env bash
# Checks that the running site and its services work together.
# Usage: scripts/smoke-test.sh [address]   (default: http://localhost:8080)
set -euo pipefail

url="${1:-http://localhost:8080}"
json='content-type: application/json'
email="smoke-$(date +%s)@example.com"

# check NAME EXPECTED_STATUS CURL_ARGUMENTS...
check() {
  local name="$1" expected="$2" status
  shift 2
  status="$(curl -s -o /dev/null -m 15 -w '%{http_code}' "$@" || true)"
  if [ "$status" != "$expected" ]; then
    echo "FAIL  $name: expected $expected, got $status"
    exit 1
  fi
  echo "ok    $name"
}

check "website loads" 200 "$url/"
check "page addresses work after a refresh" 200 -H 'accept: text/html' "$url/news/sports"

token="$(curl -s -m 15 -H "$json" "$url/api/auth/register" \
  -d "{\"name\":\"Smoke\",\"email\":\"$email\",\"password\":\"smoke-test-password\"}" \
  | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')"
if [ -z "$token" ]; then
  echo "FAIL  signup returned no token"
  exit 1
fi
echo "ok    signup"

check "login" 200 -H "$json" "$url/api/auth/login" \
  -d "{\"email\":\"$email\",\"password\":\"smoke-test-password\"}"
check "news needs a login" 401 "$url/api/news/general"
# An unknown category gets past the login check without calling NewsAPI.
check "news accepts the login token" 404 -H "Authorization: Bearer $token" "$url/api/news/unknown"
check "opened article is saved" 201 -H "$json" -H "Authorization: Bearer $token" "$url/api/clicks" \
  -d '{"title":"Smoke test","category":"general","url":"https://example.com"}'

echo "All checks passed"
