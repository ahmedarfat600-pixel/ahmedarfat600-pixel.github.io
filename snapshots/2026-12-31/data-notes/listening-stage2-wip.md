# Listening stage 2 — wiring plan and the one blocker

## Blocker
`tools speak` is main-agent only. A task agent cannot generate audio, so the ~105 clips
(سادسة 35, رابعة 35, خامسة 35) have to be produced by main (or by a task that has speak access),
in the Ava voice with the settings the existing set used. Everything else in stage 2 I can do.

## What the clips need to be named after
The exam joins a listening item to its script by UNIT + PRINTED PAGE (the key that already resolves
27 of 28 listening groups on /book). The audio index should therefore be keyed the same way:

  listening-audio-index.json  ->  { "prim6": { "<u>:<sb>": "/listen_audio/<file>.mp3" }, ... }

so a script with no recording simply has no entry and the page shows no play button (owner's rule:
no dead buttons, and never the device voice).

## Wiring, once clips exist
1. Load listening-audio-index.json on the exam route (it is a few KB).
2. For a drawn item, resolve its script with the existing unit+page join against the grade's
   passages file (elmoasser-passages-p6-moasser.json / -prim4-moasser.json / -prim5.json).
3. Render a play button only when the index has an entry for that u:sb.
4. Delete the stage-1 skip filter in the same commit: the exam can then draw listening items again,
   because a pupil can hear them.
5. Test on a local copy first: a drawn exam where one listening item shows a button and another,
   unrecorded one, shows none.

## Current state
- Stage 1 is live (commit c067a3c6): the draw skips items that name themselves listening-dependent.
- /book already resolves the scripts as TEXT (the «اقرأ نص الاستماع» button); that path stays.

## Known gap, recorded 2026-12-29 18:20 (main's instruction: note it, do not guess)
The audio key is `<grade>:<unit>:<printed page>`. Coverage when the wiring was proved:
- رابعة 138 of 1,128 drawable rows resolve to a script.
- خامسة 19 of 1,245.
- سادسة **0**. Its exam bank (P6X, 2,503 rows) was assembled from a different source and its rows
  carry no printed page, so the unit+page join has nothing to key on. Do NOT invent a page for
  those rows. When the audio is in and working, main decides with the owner whether a different
  key for سادسة is worth building - that is a bigger change than a join.

## Voice
The recordings are a single consistent voice produced by main, and it is not Ava. Nothing in the
code, the index or the copy may call it Ava.
