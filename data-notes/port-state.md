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
