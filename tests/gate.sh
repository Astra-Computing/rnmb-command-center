#!/bin/sh
# The gate: syntax, unit tests and the browser smoke test. Exits 0 only if all pass.
# Run it in the dev-env container: sh tests/gate.sh
cd "$(dirname "$0")/.." || exit 1
port="${GATE_PORT:-3917}"

for file in *.js api/*.js; do
  node --check "$file" || exit 1
done
node --test tests/*.test.js || exit 1

python3 -m http.server "$port" --bind 127.0.0.1 >/dev/null 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null' EXIT
tries=0
until curl -fs "http://127.0.0.1:$port/index.html" >/dev/null; do
  tries=$((tries + 1))
  if [ "$tries" -ge 25 ] || ! kill -0 "$server" 2>/dev/null; then echo "gate: the web server did not start on port $port" >&2; exit 1; fi
  sleep 0.2
done
export PLAYWRIGHT_BROWSERS_PATH="${PLAYWRIGHT_BROWSERS_PATH:-/workspace/tools/playwright/browsers}"
node tests/browser/host-mode.smoke.js "http://127.0.0.1:$port" || exit 1
echo "gate: all checks passed"
