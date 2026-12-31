#!/usr/bin/env bash
# Installs the guard that makes a marker-less push impossible. Run after a fresh clone.
set -euo pipefail
cd "$(dirname "$0")/.."
cat > .git/hooks/pre-push <<'HK'
#!/usr/bin/env bash
if git diff --quiet origin/main HEAD -- version.json; then
  echo "pre-push: version.json did not change - push through scripts/release.sh" >&2
  exit 1
fi
HK
chmod +x .git/hooks/pre-push
echo "pre-push guard installed"
