# Fixed in the new screens, still wrong in the old bundle until cutover

These are faults found while porting. Each one is fixed in the shell/new screens; the old bundle is
left untouched (the parent's instruction: no edits to the minified bundle, fixes land at cutover).

| # | Where | What was wrong | Fixed in | Lands on the old app at cutover |
|---|-------|----------------|----------|--------------------------------|
| 1 | سادسة worksheet (`KWS`, title ternary knows only p2/p3) | Printed «English Worksheet - Prep 3» on a سادسة sheet | shell `screenSheet` prints «Primary 6» | yes |
| 2 | تالتة grade card | Printed 520 written exercises; the file it draws from has 604 | shell grade page reads the file at load (604) | yes |
| 3 | سادسة grade card | Omitted the written-exercise count entirely (429) | shell grade page shows it | yes |
| 4 | رابعة passages screen | Wired to `elmoasser-passages-prim4.json`, which is the ministry student book, not المعاصر | route not ported; replaced when the المعاصر passages file lands | yes, when the right file exists |
| 5 | Shell grade pages (mine, not the bundle's) | A uniform section list linked every grade to routes that do not exist (grammar for سادسة, exam/sheet for رابعة وخامسة) | v1229: per-grade section lists built from the old app's real routes | n/a (shell only) |
| 6 | أولى إعدادي read screen (`pn` → `Oe`) | «اسمع القطعة» reads the passage with the device voice, not a recording | six passages recorded in the Ava voice (Aug pipeline, `/words/<slug>.mp3`); the read screen is not ported yet | yes |

## To build with the cutover (not faults; planned work)
- **Per-grade words download.** One button on each grade's words screen: «حمّل كلمات صفك للاستخدام من غير نت». It shows the size before it starts, shows real progress, fetches that grade's clips, and asks the browser for persistent storage so the cache is not evicted. Reason: a pupil who downloaded his grade in September must still have it in December, and a silent runtime cache does not guarantee that.
- **Offline manifest split.** Precache shell + 47 content JSONs + passage clips + illustration manifest = 21.34 MB (27.69 MB including the read screen's 32 recordings). Leave foundation question-bank.json and wordbank.json (4.1 MB) to the runtime cache. Word clips for grades a pupil is not in (22 MB across nine grades) never land on his phone unless he asks.
- **سادسة's book screen now reads the merged file by default (v1238).** The old pair stays in the repo; `?g=prim6&data=old` reaches them live with no rebuild, and the revert is one line (`if(G==='prim6') return '/elmoasser-merged-p6.json';`).
- **Paint timing to watch with him:** unit 4's 244 written items paint in ~1.6 s at 390; the full 1,371-item written tab is about the same. No hang. If his pupils' phones feel slow, the answer is pagination or lazy blocks, and that is a decision to take from him rather than guess.

## Cutover list — added 2026-12-29
- The grade constant in assets/style-6c3a3b76.js (dt) feeds the sign-up chips, the «إنت في سنة كام؟» step, the teacher student editor, the leaderboard filter and homework targeting. It is NOT the only place grade names live: the navigation grade strip is a separate list and still shows four grades. When رابعة/خامسة screens exist, adding those grades is TWO edits in his bundle, not one.
- Chips for a grade must only ship in the same pass as that grade's screens: a chip that opens an empty shell was proved live (2026-12-29, #/prim4, page height 844, no content) and reverted.

## prim4 screen pass — state 2026-12-29 11:00
Built and tested locally only (never shipped past a wrong-content version that was reverted within minutes):
- Cloned his prim6 family inside main-5d22f673.js: K6M→K4M, KPP→K4PP, K6W→K4W, K6X→K4X, K6H→K4H, K6→K4 with P6W/P6X/P6PP replaced by P4W/P4X/P4PP, and routes /prim4, /prim4/words, /prim4/passages, /prim4/exam.
- Data: P4W from words-prim4.json (209 cards, 7 units: 1-6 plus «ملحق (بدون وحدة)»), P4X from elmoasser-questions-prim4.json (1,141 MCQs with options), P4PP from elmoasser-passages-prim4.json (37 passages).
- Work-in-progress bundle saved here as prim4-bundle-wip.txt (rename to assets/main-<hash>.js to use).
- What still fails: the passages page renders a سادسة passage body («Last summer my family visited Luxor») although P4PP contains no such text, and the unit strip on the words page labels the 7th unit «القصة». Something in that path still reads the p6 constants - trace it before the next attempt. The games route throws (K6G needs more than P6W) and timed/sheet engines have no p4 map, so this pass carried hub + words + passages + exam only.
- Grades prep1/prep2/prep3/prim6 stayed byte-identical throughout (md5 dadfacb7 / 83afb9a7 / 558bb126 / 60ee7125 before and after).

## Copy that must change with the screens — added 2026-12-29 (afternoon)
- **Games on رابعة.** رابعة has no games screen (the cloned games component throws). Its home tile subtitle and its own screen line therefore say only what exists: كلمات، قطع قراءة، كروت الكلمات، امتحان تجريبي. When رابعة's games screen ships, «ألعاب» goes back into BOTH lines in the same commit — same rule as the chip and the nav strip. Checked the other grades at the same time: تانية/تالتة/سنة ستة all have ألعاب الوحدة, so their wording is true, and سنة ستة's screen uses the same sentence رابعة used to use, correctly.
- **Games on رابعة AND خامسة.** Neither has a games route (the cloned games component throws on their data). Both their screen lines and home tile subtitles say only what exists. The games commit adds both grades in one pass: routes, the word «ألعاب» in both lines and both subtitles, and the games tile copy if it lists grades. One pass, not one grade now and the other later.
