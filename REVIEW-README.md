# Faslna teaching platform - code review snapshot

Faslna is a single-page English-learning site for one teacher's pupils: grades 4, 5 and 6 primary, and prep 1, 2 and 3. Everything is static files served by Cloudflare Pages. There is no server and no build step for the site itself.

## How the site is built and published

- `index.html` is the app shell: it loads `/assets/main-b63737c1.js` (a prebuilt, minified React bundle) and then a series of inline `<script>` blocks that patch behaviour on top of the bundle. The bundle has no source tree in this repository; the inline blocks in `index.html` are the working layer.
- `sw.js` is the service worker. It caches the app for offline use and carries a version constant (`const C='fasluna-vNNN'`) that must be bumped together with the `?v=` query on the bundle in `index.html`.
- `scripts/build-offline-manifest.mjs` walks the offline scope and writes `offline-manifest.json` and `offline-info.json` (entry count, total bytes, and a sum check).
- Publishing: push to `main` on GitHub (`ahmedarfat600-pixel/ahmedarfat600-pixel.github.io`). Cloudflare Pages builds and serves `https://faslna.pages.dev`; the GitHub Pages mirror serves `https://ahmedarfat600-pixel.github.io`.
- Firebase (Firestore) holds pupil profiles, points, the arena rooms and submissions. The web config in `students.html` and in the bundle is public by design (a Firebase web API key is a project identifier, not a credential); access is controlled by `firestore.rules`.

## Directory map

- `index.html` - app shell, route table lives in the bundle, the inline patch blocks live here.
- `students.html` - teacher-only student records page: PIN lock, marks, attendance, payments. Reads and writes Firestore.
- `cards.html` - printable word-card page.
- `install.html`, `iphone.html`, `appauth.html` - device install and auth handoff pages.
- `ctl-*.html`, `preview-nav/`, `preview-app/` - teacher dashboard and the reviewer's two preview pages.
- `sw.js`, `offline-manifest.json`, `offline-info.json` - offline layer.
- `firestore.rules` - the deployed security rules (a stricter candidate is under `firestore/`).
- `firestore/` - rules history and a written list of known exposures.
- `assets/` - the current React bundle (`main-b63737c1.js`), its style bundle, and small helper modules. Older `main-*.js` builds are deliberately not included.
- `scripts/` - build helpers, including the offline manifest generator.
- `patches/` - the individual patch scripts used to modify the minified bundle in place, one per change.
- `build/` - generated per-unit data used by the book sections.
- `foundation/` - the "foundations" section data: question banks, readings, dialogues, grammar and clinic files per CEFR level.
- `docs/` - notes on the audio pipeline.
- `preview-*/` - standalone preview pages.

## Data files (per grade)

Naming: `p1` = prep 1, `p2`/`p3` = prep 2/3, `p4`/`p5`/`p6` = primary 4/5/6.

- `assess-p1.json` ... `assess-p5.json` - the assessment booklet content per grade, as text blocks (unit, lesson, page reference, exercise text). `assess-p*-ans.json` are the answer keys.
- `words-prep1.json`, `words-prim4.json`, `words-prim5.json`, `words-prim6.json` - the word banks per grade; each row carries the English word, the Arabic gloss, and its unit/lesson tag where one is known.
- `words-list.json` - the index of every word that has a recorded audio file.
- `elmoasser-*.json` - Al-Moasser workbook content per grade: questions, vocabulary, passages, typing, listening, writing, definitions, corrections.
- `curriculum-index.json` - the grade/unit/lesson index the app routes from.
- `foundation-map.json`, `foundation-*.json` - the foundations section index and content.
- `prim6-book-units.json` - the Grade 6 book's six units and their official vocabulary, transcribed from the ministry student book.
- `prim6-word-units.json` - the derived Grade 6 word placement, with the source of each placement (ministry list, Al-Moasser box, or unassigned).
- `cards-data.json`, `wordcard-dict.json`, `word-icons.json` - word-card and icon data.
- `passage-map.json`, `placement-pool.json`, `mock-pool.json`, `songs-extra.json` - supporting content pools.

## What is deliberately not in this archive

Audio (about 15,000 recordings), images and book scans, fonts, video, and the older compiled bundles. They are large, they are not readable code, and none of them affects how the app behaves. The data files that reference them (for example `words-list.json`) are included.

## Secrets

The tree was scanned for private keys, service-account files, tokens, client secrets and passwords before this archive was made. None were found. The only credential-like string is the Firebase **web** config (project id and web API key) in `students.html` and the bundle; that is public by design and is not a leak. No admin credential and no service-account JSON exists in this tree.

## How to send a change back

- Send **whole files**, at their **original paths**, in one archive.
- Do not delete, rename or move anything.
- Include a short list of what changed in each file and why.
- A returned package is applied file by file against the current tree: a file is taken only if it is newer than ours and actually better, and everything refused is reported back with the reason. Packages built on an older copy of `index.html`, `sw.js` or the bundle will be refused on those files.
