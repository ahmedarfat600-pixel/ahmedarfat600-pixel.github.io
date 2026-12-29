# خامسة (prim5) — work in progress

Started 2026-12-29 15:26 EET on main's instruction. Same method as رابعة: clone his own prim6
family inside his bundle, parameterise, keep the leak test as the gate.

## What رابعة did, exactly (the precedent to repeat)
- Components cloned: `K6M→K4M`, `K6PP→K4PP`, `K6W→K4W`, `K6X→K4X`, `K6H→K4H`, `K6→K4`.
- Data constants cloned: `P6W→P4W`, `P6X→P4X`, `P6PP→P4PP`, `P6TR→P4TR` (each `const Pn…=` in
  assets/main-d2eebb9c.js).
- Routes registered next to prim6's:
  `path:"/prim4"` → `K4`; `/prim4/passages` → `K4(v:"passages")`; `/prim4/words` → `K4(v:"words")`;
  `/prim4/exam` → `K4(v:"exam")`.
  prim6 also has `/prim6/games` → `K6(v:"games")`; `K6G` throws on prim4 data (`q.g.map`), so no
  games route was cloned. Same for prim5: no games route until the games screen is made to work.

## خامسة data on disk (all present in the repo)
- `elmoasser-questions-prim5.json` — 1,431 MCQs
- `elmoasser-passages-prim5.json` — 111 passages (with `tr`), so خامسة gets its قطع tab, unlike رابعة
- `words-prim5.json` / word cards — 619
- `elmoasser-vocabulary-prim5.json` — 866
- `elmoasser-writing-prim5.json` — 81
- listening — 35 sets
- Also present: `elmoasser-corrections-prim5.json`, `elmoasser-definitions-prim5.json`,
  `elmoasser-expressions-prim5.json`, `elmoasser-mainpoints-prim5.json`,
  `elmoasser-sentences-prim5.json`, `elmoasser-topics-prim5.json`, `elmoasser-typed-prim5.json`,
  `elmoasser-monthly-prim5.json`, `elmoasser-weekly-prim5.json`, `elmoasser-readingskill-prim5.json`,
  `elmoasser-notbuilt-prim5.json`, `mindmaps-prim5.json`, `sentences-prim5.json`.

## Screens to wire (same four رابعة got)
hub `/prim5`, `/prim5/words`, `/prim5/passages`, `/prim5/exam`. Joins keep the
exactly-one-or-nothing rule.

## One commit, all four of these together
1. sign-up chip — the grade constant `dt` in `assets/style-6c3a3b76.js`
2. nav strip entry — the strip is a separate list from `dt`
3. home tile — beside رابعة's, colour from his palette not already used by a grade
   (taken: prep1 purple, prep2 teal, prep3 orange, prim4 blue, prim6 green → pink or yellow)
4. boot shell entry in `index.html` — `scripts/check-boot-shell.mjs` fails until it is there
Subtitle lists only what exists. No games until the games screen ships.

## Gate
Leak test with prim4 AND prim6 forbidden strings on every prim5 route (two neighbours now), plus
the existing five grades byte-identical before/after at 390 light and dark.
