# Port state — end of night, build fasluna-v1231

## Numbers
- Routes that render in the shell without the old bundle: **29** (route-table.json on the live site agrees, 29 of 87).
- Routes on the live site that stop loading the bundle: **0**. index.html still boots it until cutover.
- Build ids: index.html and sw.js both `fasluna-v1231`. Bump both on every push.

## Ported (rendered by shell.html)
- `#/grades` hub; six grade pages (`#/prep1..prep3`, `#/prim4..prim6`), each listing only the sections that grade actually has.
- Words: nine screens (`#/<grade>/words`, and `#/prim1..prim3` land on words).
- Passages: `#/prep1|prep2|prep3|prim5|prim6/passages` (333 passages; listen enabled only where a recording exists).
- Exam: `#/prep2|prep3|prim6/exam` (bank lifted from the bundle) and `#/prep1/exam` (assembled from the lifted curriculum).
- Sheet: `#/prep2|prep3|prim6/sheet` (printable; print output verified as a PDF, answer key checked against the printed page).
- Grammar: `#/prep1/grammar` (lifted curriculum units).

## Extracted, not yet wired
- `curriculum-prep1-units.json` — 6 units: 89 words, 30 quiz questions, 11 rules, 12 ordering items.
- `curriculum-prep1-passages.json` — 6 passages: 18 true/false, 12 MCQ, 6 open, 12 mistakes, 6 dialogues, 6 writing tasks.
Both lifted from the bundle as pure literals (no functions in the extracted text), evaluated in node, written as JSON.

## Findings this pass
- `Oe` in the bundle is the speech function (device TTS), not data. The old read screen's «اسمع القطعة» therefore speaks with the **device voice** - a fault in the old app, recorded in cutover-fixes.md.
- The six curriculum passages now have Ava recordings: `/words/<slug>.mp3`, slug = the passage text through the shell's own `slugOf` (lower case, non-alphanumerics to dashes, first 120 chars). All six in `passages-audio-index.json` (index now 37). Coverage for the read screen is therefore **6 of 6**, so its listen button can play a recording and never the device voice.
- The read screen (`pn`) renders: unit chips + header, the curriculum passage, then `mn` (المعاصر passages with audio + notes) and `xn` (true/false, MCQ, open, mistakes, dialogue) and the writing task. `mn` reads two data structures (`ys`, `ws`) whose declarations are not in `main-81b8aa96.js` under those names — still to be traced.
- **gem** is not a screen of its own: the route mounts the same component as prep1's book screen, `function vy({which:e="moasser"})` in `assets/style-1e914d46.js`. With `which:"gem"` it points at a different unit data set (minified name `ff`) with its own unit labels (`Sf`, `Ff`). So "what gem is" = the book/unit browser on a second data set. That means porting it later is mostly **reading that second data set**, not building another screen: the screen already exists (prep1's book screen, unported), and gem is that screen with a different units prop.
- The option order on the grammar screen is the old screen's deterministic seed (hash of question text), copied rather than re-randomised.
- No item in the lifted curriculum has two right answers: 12 «Find the correct sentence» items, 0 duplicate options; 15 near-identical minimal-pair distractors, all with exactly one correct answer. Same scan on quiz/MCQ/dialogue: 16 near-identical pairs, 0 identical.

## Next, in order
1. Trace `ys`/`ws` for the read screen, then build it with no device-voice button (and report the audio coverage).
2. Read the `ff` data set behind gem before touching that route.
3. Offline manifest: 409 live files missing from the service worker's list.
4. The 34 foundation sections' content.
5. رابعة's المعاصر passages/vocabulary: wire only when the files land, quoting the line that names the book.

## Waiting on Ahmed
- The name gate. Home stays on the old bundle until he answers.

## Read screen (v1233) and gem data
- The two structures behind the read screen's المعاصر half were imported bindings, not locals: `ys`/`ws` are `I`/`J` re-exported from `assets/style-1e914d46.js` as `af`/`nf`. Both lifted cleanly as pure literals into `elmoasser-reading-prep1-moasser.json` (32 passages, every one with a recording in `/audio/<au>.mp3`) and `elmoasser-notes-prep1-moasser.json` (38 note rows).
- `#/prep1/read` is live: unit chips, the curriculum passage with its Ava recording, the المعاصر passages with their recordings and an Arabic translation toggle, the book notes with the same toggle, then true/false, choose, answer, find-the-mistake, complete-the-dialogue and the writing task. Every listen button plays a recording; nothing falls back to the device voice.
- gem's data set is `ff` in the same chunk, lifted to `curriculum-prep1-gem-units.json`: 6 units, each with `vocab` (word, pos, Arabic, definition), `col` (collocations), `syn`, `aff`, `irr` and `secs`. That is the whole content behind gem, so the remaining work on that route is a screen over this file, not new content.

## Offline manifest — analysis, not shipped
- CORE holds 915 entries. Against the repo, **302 served files are missing** from it, 29.0 MB in total, after excluding superseded bundle builds (only `main-b63737c1.js` and `style-1e914d46.js` are live now).
- Largest: `/assets/word-illus/manifest.json` 4.96 MB, `/foundation/question-bank.json` 2.32 MB, `/foundation/wordbank.json` 1.76 MB, `/wordcard-dict.json` 0.98 MB, `/placement-pool.json` 0.83 MB, `/offline-manifest.json` 0.69 MB.
- Not shipped: measured and reported, waiting on the owner's call.
- **Measured cold-install figures** (precache = shell + the 47 content JSONs the wired screens read + illustration manifest + all audio those screens can play): **43.3 MB total**, of which **audio 31.2 MB (72%)**. Audio split: 2,836 word clips 15.6 MB, 37 passage clips 9.3 MB, 32 read-screen clips 6.4 MB. The rest: content JSON 6.7 MB, illustration manifest 5.0 MB, pages 0.3 MB. Runtime cache (foundation question-bank + wordbank): 4.1 MB. CORE today is 915 entries / 12.7 MB, so this is ~30 MB more than a pupil downloads now.
- Word-clip audio by grade: أولى إعدادي 6.0 MB, تانية إعدادي 2.5, تالتة إعدادي 2.6, أولى ابتدائي 0.7, تانية ابتدائي 0.4, تالتة ابتدائي 0.4, رابعة 1.3, خامسة 4.0, سادسة 4.3 (31 MB across all nine with passages and read clips on top).
- **The decision (main's, 29 Dec):** precache the shell, the 47 content JSONs, the passages and the illustration manifest; a pupil's own grade's word clips arrive through a deliberate download button on that grade's words screen, not a silent runtime cache, because a browser evicts under storage pressure.
- **Settled cold-install figure, parts next to the sum:** JSON 6.73 + passage clips 9.32 + illustration manifest 4.96 + pages 0.32 + the read screen's 32 recordings 6.36 = **27.69 MB**. The read clips are in because the read screen is a wired route and a listen button that needs data is the fault we are removing.
- Deliberate per-grade download: 0.4 to 6.0 MB (أولى إعدادي 6.0, تانية إعدادي 2.5, تالتة إعدادي 2.6, أولى ابتدائي 0.7, تانية ابتدائي 0.4, تالتة ابتدائي 0.4, رابعة 1.3, خامسة 4.0, سادسة 4.3).

## سادسة's two book files (measured 29 Dec, 00:26)
The book screen reads files, never the bundle:
- «أسئلة الاختيار» → `elmoasser-questions-p6.json`: 1,130 rows, **530 with options**; the other 600 are short-answer 278, write 133, untagged 171, punctuation 18, each rendered as «سؤال مكتوب، مش اختيار من متعدد» with the answer on reveal.
- «تمارين مكتوبة» → `elmoasser-typed-p6.json`: 429 rows, **0 with options**, units 2:117, 3:162, 4:34, 5:115, 6:1, **no unit 1**; the unit-6 row is a cloze passage tagged `text`, not an exercise.
- Distinct printed pages: written file 69, multiple-choice file 133.
- The bundle's 2,588 سادسة questions are the **exam** screen's bank (`P6X` → `exam-bank-prim6.json`): units 1:648, 2:469, 3:495, 4:444, 5:451, 6:81.
Conclusion for the morning report: MCQ coverage is broad; the written-answer dimension is 429 rows over units 2-6 with nothing for unit 1. Incomplete in one dimension, not an empty unit.

## سادسة merged book file (v1235-v1237, behind a flag)
- File: `elmoasser-merged-p6.json`, **v2 live at v1239**, md5 d5215df782aaab3cf3eba9a3225bfd00, **1,909 rows** (the first version, 1,867, had dropped the 42 writing tasks). Reached only as `/book?g=prim6&merged=elmoasser-merged-p6.json`; the default path still loads the old two files, so nothing changed on the live app.
- Split rule: **presence of options and nothing else.** Questions tab 496 (101/105/113/93/80/4 by unit), written tab **1,413** (289/395/473/343/394/15). 496 + 1,413 = 1,909.
- Writing tasks: 42 rows, 20 with `model_sb`/`model_title` (the item now says which printed page holds the model) and 22 with a note saying the book promises a model and does not print it, or prints the task with empty lines only.
- Shape difference that would have broken the screen: MCQ rows keep options in `options` with the printed letters inside them ("a. bracelet") and the answer in `a` as text ("c. necklace"), while the screen expects `o` plus an answer index. The merged path strips the letters, matches the answer text back to its option (496/496 matched, 0 unresolved, printed letter as fallback), and the page then marks exactly one ✓ per question (unit 4: 93 items, 372 options, 93 marks).
- Notes on a pupil's screen (v1240): every note renders as one Arabic line derived from the file's own note - model page, listening text, worked example, reading text, teacher-side answer, or «الكتاب مش مطبوع فيه مفتاح للسؤال ده». Unclassified notes show nothing rather than a guess. No note mentions a file, JSON, script, row, field or build.
- Found and passed to the book side, not fixed here: 41 written items have prompts that describe the page instead of instructing the pupil (e.g. «Accumulative dictation, Lesson 1: the page prints the Arabic "مهندس موارد مائية" and a dotted line for the English word.»). That is the item's own text; question text was not rewritten.
- Written rows: 264 have a blank answer and all 264 carry a note. The written tab did not render notes before; it now shows them under the item in the file's own words (unit 4 shows 214).
- Timing at 390: unit 4's 244 written items paint in ~1.6 s; the full 1,371-item tab is about the same. No hang.
- Pages in this file are the book's own (159/160 in unit 4), fixing the old file's 165/185 shift.
- `elmoasser-merged-p6-dryrun.json` is the local merge built to prove the mechanism before the real file arrived; it goes at cutover.

## Words pages: units and the two word counts (v1241)
- The header counted every distinct `u` as a unit, so reviews/stories (7, 8, 10) and no-unit rows inflated it: تانية showed 10 units, تالتة 9, سادسة 7. Now only units 1-6 count; rows with a review/story number go to «مراجعات وقصص» and rows with no unit to «ملحق (بدون وحدة)». Both stay on the screen and in the total; neither counts as a unit.
- Live counts (guest, 390, both themes): أولى إعدادي 6 units / 1,347 words / no extras / card 743 · تانية 6 / 599 / مراجعات 109 + ملحق 14 / card 689 · تالتة 6 / 615 / 100 + 33 / card 604 · أولى ابتدائي 6 / 173 / – / no card · تانية ابتدائي 6 / 102 / – / no card · تالتة ابتدائي 6 / 96 / – / no card · رابعة 6 / 209 / ملحق 56 / card 694 · خامسة 6 / 619 / – / card 866 · سادسة 6 / 824 / ملحق 94 / card 574.
- The two numbers are two different lists and each screen now says which: the grade card counts the المعاصر vocabulary file («كلمة في كتاب المعاصر»), the words page counts the grade's word list («قائمة كلمات الصف»). أولى وتانية وتالتة ابتدائي have no card figure (their grade route is the words screen).

## Reachability: تانية وتالتة إعدادي's book screen (v1242)
- Both grade pages now carry the same «كتاب المعاصر» link رابعة has. Verified cold, both themes, 390: /book?g=prep2 opens populated (أسئلة الاختيار 641 items, 9 sections) and /book?g=prep3 opens populated (834 items, 8 sections). All six grades with a book screen can now reach it from their grade page.

## Decision for the morning report: رابعة's drill list vs the book's vocabulary
- رابعة's drill list (`words-prim4.json`) holds 209 words; the المعاصر vocabulary file behind the book screen's كلمات tab holds 694. Two screens, two sizes, and neither says so.
- The right shape is to build the drill list from the book's 694 rows, but it is **not a data swap**: the drill screen is what the word cards and the recorded audio were built on, so the 485 words without a recording would arrive as silent cards, and «كل الصوت شغال» is one of his conditions.
- Size of the audio job: 485 clips at the existing average (6,013 bytes per clip on رابعة's current set) ≈ **2.9 MB**, plus generation and the same Ava pipeline check.
- For him, in one line: the drill list covers 209 of the book's 694 words; extending it means recording the rest, about 2.9 MB of audio, not just adding rows.

## سادسة book screen: passages, scripts, models (v1243-v1246)
- Merged file v3 live at v1246: `elmoasser-merged-p6.json` md5 a031088a2eb073d4babcd8c00cd5cc58, **1,758 rows** (151 doubled rows removed from units 2 and 3, 54 prompts rewritten to instruct). Live counts: questions 496, written 1,262 (188/247/252/250/314/11).
- «قطع» tab reads the book's own 98 passages (`elmoasser-passages-p6-moasser.json`): 13 end-of-book texts under «بدون وحدة», 26/11/9/17/19/3 across units 1-6. The shell's passages screen still reads the older `elmoasser-passages-p6.json` (72 rows) because its audio slugs are built on that file - two lists, reported.
- Listening join: a written row that reads as listening gets «اقرأ نص الاستماع», opening the book's script in place (title, printed page, English sentences, Arabic where printed). Join = u + question section prefix, as specified. **99 buttons; 147 rows read as listening**, the other 48 are «II Listening and Reading» / «Lesson 1 - Listening and Reading» sections whose script rows carry a different section string, so they get no button rather than a wrong one. Scripts are text, not recordings.
- Reading-text fallback (v1247): a comprehension item with no listening script reaches its lesson's reading text by unit + lesson, one candidate only. 36 rows resolve, 31 render in the written tab's first view; **4 skipped as ambiguous** (unit 5 «Skills 1 - Reading Comprehension», two candidate passages on the same unit+lesson); the rest of the 147 listening-or-reading rows have no candidate passage.
- Toggle labels (v1248): «اقرأ/اخفي نص الدرس» for a reading text, «اقرأ/اخفي نص الاستماع» for a script.
- Writing models: all 20 prompts with `model_sb` resolve to a model by u + model_sb + topic and show the book's model text; the page-pointer line is suppressed where the model itself shows.
