#!/usr/bin/env bash
# Every push goes through here: it bumps the build marker as part of the change,
# so a push that forgets version.json cannot happen.
set -euo pipefail
cd "$(dirname "$0")/.."
msg="${1:?usage: scripts/release.sh \"commit message\"}"
git add -A
if ! git diff --cached --quiet; then git commit -q -m "$msg"; fi
cur=$(python3 -c "import json;print(json.load(open('version.json'))['build'])")
next=$((cur+1))
printf '{"build":%d,"sw":"fasluna-v%d"}' "$next" "$next" > version.json
sed -i "1s/fasluna-v[0-9]*/fasluna-v$next/" sw.js
git add version.json sw.js
git commit -q -m "build $next"
git push -q origin main
echo "pushed build $next"
for i in $(seq 1 40); do
  v=$(curl -s https://faslna.pages.dev/version.json)
  case "$v" in *"\"build\":$next"*) echo "live: $v"; exit 0;; esac
  sleep 5
done
echo "NOT live yet: $(curl -s https://faslna.pages.dev/version.json)"; exit 1
