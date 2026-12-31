#!/usr/bin/env bash
# Every push goes through here.
#  - it bumps the build marker as part of the change, so a push that forgets it cannot happen
#  - it refuses to publish commits written by someone else until a human/agent has said
#    they were verified on screen, so a build can never quietly ship another agent's work
set -euo pipefail
cd "$(dirname "$0")/.."
msg="${1:?usage: scripts/release.sh \"commit message\" [--carry-verified]}"
carry="${2:-}"

git add -A
if ! git diff --cached --quiet; then git commit -q -m "$msg"; fi

git fetch -q origin main
behind=$(git rev-list --count HEAD..origin/main)
if [ "$behind" -gt 0 ]; then
  if [ "$carry" != "--carry-verified" ]; then
    echo "origin/main has $behind commit(s) that are not yours:" >&2
    git log --oneline HEAD..origin/main >&2
    echo "files they touch:" >&2
    git diff --name-only HEAD..origin/main >&2
    echo "Rebase, capture the screen those files change, then re-run with --carry-verified." >&2
    exit 2
  fi
  git rebase -q origin/main
  echo "rebased onto origin/main"
fi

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
