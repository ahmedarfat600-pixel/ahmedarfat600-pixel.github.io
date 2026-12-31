#!/bin/bash
# content-snapshot.sh - take a dated snapshot of every content file the platform serves.
#
# It reads the deploy tree and writes nothing to it. The snapshot is committed to a
# separate branch (content-snapshots) so it can never end up in a deploy, and the
# branch is the restore source: git checkout content-snapshots -- snapshots/<date>/<file>
#
# usage: scripts/content-snapshot.sh [YYYY-MM-DD]
set -eu
REPO=$(cd "$(dirname "$0")/.." && pwd)
BRANCH=content-snapshots
WT=${SNAP_DIR:-/tmp/faslna-snap}
DATE=${1:-$(date +%F)}
DEST="snapshots/$DATE"

# the repo's own copy of the branch must be the tip that is really on the remote before we
# build on it. Without this the new commit is based on whatever the repo last saw, the push is
# rejected as non-fast-forward, and the snapshot has to be rebased by hand afterwards.
if git -C "$REPO" fetch -q --depth 50 origin "$BRANCH" 2>/dev/null; then
  git -C "$REPO" branch -f "$BRANCH" FETCH_HEAD 2>/dev/null || true
fi

# a shallow working copy that holds only the snapshot branch
if [ ! -d "$WT/.git" ]; then
  git clone -q --depth 1 "file://$REPO" "$WT"
fi
cd "$WT"
if git fetch -q --depth 1 origin "$BRANCH" 2>/dev/null; then
  git checkout -q -B "$BRANCH" FETCH_HEAD
else
  git checkout -q --orphan "$BRANCH"
  git rm -rq --cached . 2>/dev/null || true
  find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
fi

# the content: every JSON the app loads (words, questions, passages, writing models,
# listening scripts and indexes, book units, mindmaps, assessments, dictionaries,
# foundation banks, the maps that join them) plus the notes that describe them
cat > README.md <<'README'

# content-snapshots

A dated copy of every content file the platform serves: the words, questions, passages and
their translations, the writing models, the listening scripts and their index, the book units,
the mindmaps, the assessment files, the dictionaries and the maps that join them. Taken from
the deploy tree, never written back to it. Each snapshot carries a sha256 MANIFEST.txt.

نسخة كاملة من كل ملفات محتوى المنصة، بتاريخها، على فرع منفصل لا يُنشر.

Restore one file:

    git checkout content-snapshots -- snapshots/<date>/<path>
    cp snapshots/<date>/<path> <path>          # over the live copy
    git add <path> && git commit -m "restore <path> from snapshot <date>" && git push

Take a new snapshot: `scripts/content-snapshot.sh` on main (it uses /tmp/faslna-snap).
README
rm -rf "$DEST"; mkdir -p "$DEST"
cd "$REPO"
git ls-files -z '*.json' 'data-notes/*.md' | while IFS= read -r -d '' f; do
  mkdir -p "$WT/$DEST/$(dirname "$f")"
  cp "$f" "$WT/$DEST/$f"
done
cd "$WT"
find "$DEST" -type f ! -name MANIFEST.txt -print0 | sort -z | xargs -0 sha256sum > "$DEST/MANIFEST.txt"
FILES=$(find "$DEST" -type f | wc -l)
BYTES=$(du -sb "$DEST" | cut -f1)
git add -A
if git diff --cached --quiet; then
  echo "snapshot $DATE is already recorded"
else
  git commit -q -m "content snapshot $DATE - $FILES files, $BYTES bytes. Every content JSON the platform serves, with a sha256 manifest. Restore one file with: git checkout $BRANCH -- $DEST/<path>"
fi
# the clone's origin is this repo, so the snapshot goes there first and is then
# pushed to GitHub from the repo itself
push=1
if git push -q "$REPO" "$BRANCH" 2>/dev/null; then
  git -C "$REPO" push -q origin "$BRANCH"
else
  # something moved under us: take the branch tip again, put our commit on top of it, retry once
  git -C "$REPO" fetch -q --depth 50 origin "$BRANCH" 2>/dev/null && git -C "$REPO" branch -f "$BRANCH" FETCH_HEAD 2>/dev/null || true
  if git fetch -q "$REPO" "$BRANCH" && git rebase -q FETCH_HEAD && git push -q "$REPO" "$BRANCH" 2>/dev/null; then
    git -C "$REPO" push -q origin "$BRANCH"
  else
    echo "snapshot committed but not pushed" >&2; push=0
  fi
fi
echo "snapshot $DATE: $FILES files, $BYTES bytes"
