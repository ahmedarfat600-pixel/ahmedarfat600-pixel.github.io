# Offline manifest job — notes for when Ahmed approves it

Status: **not started, nothing deployed.** Waiting on his yes. These notes correct
`offline-manifest-gaps.md` (measured against a clone 17 commits behind upstream)
so the job is done against current main.

## What the job is

1. Regenerate `offline-manifest.json` from the files actually deployed.
2. Take in the files that belong in the cache list; keep out the dev-only artifacts,
   `sw.js`, `offline-manifest.json` and `offline-info.json`.
3. Make the count in `offline-info.json` match the manifest's entry count.
4. One capture of the download screen showing the corrected count.

## Corrections to the audit's list

- **The number is 409, not 207.** The first pass ran against a clone 17 commits
  behind upstream. Against current main, 409 live files are absent from the
  manifest. The extra 202 are 133 word mp3s, 40 svg icons, 12 json, 10 js,
  6 css and 1 redirecting html — all fetched, all live. A large difference from
  409 when the regeneration runs means something else moved; stop and look.
- **The 53 long mp3s are not missing content.** They are the same audio under a
  slug cut at 122 characters instead of 123. All 53 exist live; 52 are
  byte-identical to the package copy and one is a different take. Do not upload
  them and do not add them to the manifest.
- **The peer banks are the real gap:** `peer/A1.json` … `C2.json` are absent from
  the manifest while their 1,070 `/peer-audio/` files are live and already listed.
  The peer fix is those six json files plus the regeneration, nothing more.
- **The assess answer files stay in the manifest.** The package README says they
  are excluded "for security". That reasoning is wrong: those files are live and
  downloadable by URL today, so leaving them out of the cache hides nothing and
  only breaks them for the offline student. Whether the answers should be
  reachable at all is a separate question and it is Ahmed's to decide.

## Standing rules that apply

- Free only, nothing paid.
- Additive: nothing deleted or renamed.
- Proof is rendered pixels at 390 off the live page, light and dark, with the
  build id in the note.
- No platform change goes live before Ahmed says yes.
