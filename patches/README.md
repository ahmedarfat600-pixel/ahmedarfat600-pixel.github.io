# Direct edits to the built bundle

The app ships as a built bundle (`assets/main-*.js`). There is no source, so a few fixes
have to be made by editing the built file. Every such edit is recorded here so it cannot
be lost silently when the bundle is replaced.

## Rules

1. Every direct edit to a bundle gets an entry in `bundle-patches.json`: the file, the exact
   before and after text, a short reason, the date, and the file hash after patching.
2. Before every push, run the checker against the repo and against the live hosts:

   ```
   node patches/check-patches.mjs
   node patches/check-patches.mjs --served https://faslna.pages.dev
   node patches/check-patches.mjs --served https://ahmedarfat600-pixel.github.io
   ```

   It exits 1 when a patch is missing, doubled, or its target text has moved.
3. If a check fails, stop. Do not re-apply a patch by guessing: if the target text has moved,
   re-derive the patch against the current bundle and update this file.
4. A report that goes out after a deploy states the checker result for both hosts. A missing
   patch is reported loudly, not worked around.
