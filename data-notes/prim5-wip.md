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

## Decisions from main (2026-12-29 15:27)
- Colour: **hub-yellow**, not pink. Pink on a grade tile reads as a girls' grade in this context.
  If yellow collides with something already on the home, pick the next neutral from his palette and
  say which and why in the report.
- No games route and no games word for خامسة, confirmed; recorded in the cutover list so the games
  commit adds رابعة and خامسة in one pass.

## Before cloning: find the third closed-over constant
Both of رابعة's leaks came from a prim6 component reading something we had not cloned:
1. the passages ternary falling through to prep3's data, and
2. `P6TR` carrying the passage bodies separately from `P6PP`, so the bodies stayed سادسة's.
So, before copying anything: for each of K6M, K6PP, K6W, K6X, K6H, K6 and the exam/words engines they
call, list every constant and helper it closes over, and check each one has a K5/P5 counterpart.
Do this by reading the components, not by finding out on the live site.

## Enumeration done (2026-12-29 15:52) — what each prim6 component closes over
Read out of the bundle, not guessed:

| component | what it is | grade-specific things it closes over |
|---|---|---|
| `K6` | subnav + route switch (`{v}`) | none itself; it *mounts* the others and ends with `<js grade="prim6"/>` |
| `K6M` | unit chips | `P6W` |
| `K6P` | one unit card | `P6W` row passed as prop |
| `K6W` | words screen | `P6W`, `K6M`, `K6P`, `Oe` |
| `K6X` | exam screen | `P6X`, `P6W`, `KLQ`, `V` |
| `K6H` | hub screen | `P6W`, `K6P` |
| `K6G` | games | `P6W` — throws on another grade's data, so no games route for خامسة |
| `KPP` | passages screen (shared) | `P6PP`/`P2PP`/`P3PP` chosen by its `g` prop |

رابعة's clone solved the passages problem by making `K4PP` ignore its `g` prop entirely and use
`const L=P4PP`. خامسة does the same with `P5PP`. (Note: `K4` still passes `g:"p6"` to `K4PP` — vestigial
and harmless, but do not copy that prop into `K5`.)

Shared helpers every one of these uses, and which must NOT be cloned: `D`, `$`, `E`, `L`, `h`, `V`,
`KLQ`, `Oe`, `js`.

## Data shapes to generate (same transforms رابعة used)
- `P5W` = `words-prim5.json` (619 rows, `{en,ar,u,l}`) grouped by `u` into
  `[{n, color, title:"Unit N", titleAr:"الوحدة …", words:[{en,ar}]}]`.
- `P5X` = `elmoasser-questions-prim5.json` (1,431 rows) → `[{u:Number, q, o:[…], a:Number}]`.
  Careful: in the JSON, `o` is a *string* holding a Python list and `a` is a string. Both need parsing.
- `P5PP` = `elmoasser-passages-prim5.json` (111 rows, with `tr`) → `[{u, l, t, sb, k:"Reading", x:[…], g:[[word,ar],…]}]`.
Unit spread to check after generating: words 1:119 2:130 3:135 4:70 5:120 6:45; questions
1:238 2:246 3:308 4:233 5:303 6:95 (+8 with u 0); passages 1:21 2:20 3:21 4:20 5:25 6:4.
