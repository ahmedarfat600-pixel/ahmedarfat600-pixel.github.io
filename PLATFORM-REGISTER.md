# Platform register — what exists, measured

Baseline file. Everything below was read out of the shipped build or counted from the app's own data files. 
Anything that disappears later is a loss against this file.

Build measured: live https://faslna.pages.dev, bundle `main-b63737c1.js` (v937) + `style-1e914d46.js`, service worker `fasluna-v942`-era, 
captured 27 Dec 2026 at 390x844, guest profile.


## 1. Routes that exist in the current build

67 route paths are declared in the bundle:

```
/, /ai, /arena, /daily, /dictionary, /foundations, /games, /homework, /logout, /materials, /me, /mindmaps, /news, /notifications, /prep1, /prep1/book, /prep1/exam, /prep1/games, /prep1/gem, /prep1/grammar, /prep1/read, /prep1/words, /prep2, /prep2/assess, /prep2/exam, /prep2/games, /prep2/passages, /prep2/sheet, /prep2/timed, /prep2/words, /prep3, /prep3/assess, /prep3/exam, /prep3/games, /prep3/passages, /prep3/sheet, /prep3/timed, /prep3/words, /prim4, /prim4/assess, /prim4/exam, /prim4/games, /prim4/passages, /prim4/sheet, /prim4/timed, /prim4/words, /prim5, /prim5/assess, /prim5/exam, /prim5/games, /prim5/passages, /prim5/sheet, /prim5/timed, /prim5/words, /prim6, /prim6/assess, /prim6/exam, /prim6/games, /prim6/passages, /prim6/sheet, /prim6/timed, /prim6/words, /quiz, /remind, /report, /schedule, /weekly
```


## 2. Grades and their content

| grade | route | words | assess units | assess blocks | Al-Moasser files |
| --- | --- | --- | --- | --- | --- |
| أولى ابتدائي | `#/prim1` | 173 | 9 | 69 | 0 |
| تانية ابتدائي | `#/prim2` | 102 | 6 | 56 | 0 |
| تالتة ابتدائي | `#/prim3` | 97 | 0 | 0 | 0 |
| رابعة ابتدائي | `#/prim4` | 215 | 11 | 515 | 10 |
| خامسة ابتدائي | `#/prim5` | 717 | 7 | 192 | 15 |
| سادسة ابتدائي | `#/prim6` | 781 | 6 | 167 | 14 |
| أولى إعدادي | `#/prep1` | 1396 | 1 | 6 | 1 |
| تانية إعدادي | `#/prep2` | 602 | 6 | 36 | 0 |
| تالتة إعدادي | `#/prep3` | 616 | 6 | 38 | 0 |

Unit chips as rendered on each grade page (live):

- أولى إعدادي (`#/prep1`): 1 · 274 · 2 · 254 · 3 · 243 · 4 · 184 · 5 · 205 · 6 · 236
- تانية إعدادي (`#/prep2`): 1 · 60 · 2 · 45 · 3 · 58 · 4 · 47 · 5 · 41 · 6 · 58 · 7 · 51 · 8 · 52 · بدون وحدة · 190
- تالتة إعدادي (`#/prep3`): 1 · 56 · 2 · 59 · 3 · 53 · 4 · 56 · 5 · 54 · 6 · 41 · 7 · 81 · بدون وحدة · 216
- رابعة ابتدائي (`#/prim4`): 1 · 27 · 2 · 40 · 3 · 29 · 4 · 22 · 5 · 25 · 6 · 19 · بدون وحدة · 56 · 1 · 15 · 2 · 20 · 3 · 23 · 4 · 22 · 5 · 25 · 6 · 19 · 7 · 90
- خامسة ابتدائي (`#/prim5`): 1 · 137 · 2 · 155 · 3 · 158 · 4 · 76 · 5 · 146 · 6 · 45 · 1 · 137 · 2 · 153 · 3 · 147 · 4 · 91 · 5 · 138 · 6 · 40
- سنة ستة ابتدائي (`#/prim6`): 1 · 132 · 2 · 217 · 3 · 84 · 4 · 98 · 5 · 35 · 6 · 69 · بدون وحدة · 193
- أولى ابتدائي (`#/prim1`): no unit chips rendered
- تانية ابتدائي (`#/prim2`): no unit chips rendered
- تالتة ابتدائي (`#/prim3`): no unit chips rendered

## 3. Sections reachable per grade

prep1, prep2, prep3 and prim4, prim5, prim6 carry the full section set in the grade sub-nav:
خريطة المنهج · كتاب المعاصر · كتاب جيم (prep1 only) · الكلمات · القطع والأسئلة · القواعد · الألعاب · امتحان · امتحان بوقت · ورقة عمل PDF · التقييمات

prim1, prim2, prim3 carry four: خريطة المنهج · الكلمات · التقييمات · ألعاب (rendered by the additive layer, not the bundle).


## 4. Games (live /games page, guest profile)

Rendered names, in order: ألعاب جديدة · ألعاب لكل الصفوف · نظّم ألعابك · الكل · كلمات · قواعد · استماع · سرعة · ذاكرة · 
نجاة الكلمات · رتّب الجملة · صنّف الكلمة · كلمات بتطير · معركة الزعيم (list continues below the first screen; counted 1378 characters of content).


## 5. Counts that should only go up

| measure | value | source |
| --- | --- | --- |
| curriculum words, nine grades | 4,699 | words-*.json |
| words with a recorded audio file | 4,441 | words/ folder match |
| words with an icon | 4,696 | word-icons.json (3 remain without) |
| words with a real photograph | 21 | word-photos.json |
| dictionary entries | 17,565 | wordcard-dict.json |
| dictionary entries with audio | 5,195 | words/ match |
| foundation words A1-C2 | 9,550 | foundation-words-*.json |
| foundation units / lessons | 86 / 1,032 | foundation-map.json |
| Al-Moasser Prep 1 questions (in bundle) | 3,225 | style bundle, Pa |
| Gem Prep 1 questions (in bundle) | 1,937 | style bundle, ff |
| Al-Moasser prim4 / prim5 / prim6 questions | 1,565+590 / 1,431+1,006 / 595 | elmoasser-questions-*.json, typed |

## 6. Loss check against the eleven older bundles in the repo

Every older `assets/main-*.js` in the repo was parsed and its Arabic UI strings and route paths compared with the current build.

- Route paths lost: **none**. All 67 paths in the current build existed before, and no older bundle declares a path the current one lacks.
- Arabic UI strings lost: **one**, and it was removed on purpose: «كتاب المعاصر: الوحدات بتتضاف تدريجياً» (the misleading tile). 
  Two more appear only in `main-50be02fd.js`: «العناصر: » and «نموذج الكتاب: » - the source badges hidden in v932, hidden not deleted.
- No page name, section label or game name present in any older bundle is absent from the current one.


## 7. Fault list — what a student hits, worst first

1. **207 live files are missing from the offline list, so a student who downloads the platform for offline use loses content that is still on the site.** `/offline-manifest.json` (built 2026-12-27 04:38 EET, `t=1798339134613`) lists **15,921 entries**, 445 MB; `/offline-info.json` reports `count: 15886`, which is **35 behind** the manifest sitting next to it. The download-all flow caches exactly the manifest's entries, so anything absent from that list is on the site and not on the device. Measured against the live site: **207 files are deployed and reachable but absent from the list**; fetched directly, 202 return 200 and 5 return 308 (a permanent redirect that strips `.html` - `appauth.html`, `iphone.html`, `ctl-9d561a7f5e5aa149.html`, `preview-app/index.html`, `preview-nav/index.html`; the clean URLs `/appauth` and `/iphone` both return 200). By category: 69 `/listen_audio/*.mp3` (long-form listening audio), 60 root-level phrase mp3s, 21 `/img/word/*.jpg`, 18 `/foundation/*.json`, 13 root json (including `word-photos.json`, `mindmaps-prim1..5.json`, `elmoasser-questions-prep1.json`, `assess-p2..p5-ans.json`), 6 `/peer/A1..C2.json` (the foundation question banks), 4 `/fx/*.mp3`, 3 root js (`wordcard.js`, `passagemap.js`, `passagelayout.js`), 3 standalone pages, 1 `/assets/fd-mmnote.js`; 9 more must stay out (6 dev-only artifacts plus `sw.js`, `offline-manifest.json`, `offline-info.json`). Not a deploy fault - every one of the 207 is live. The manifest generator's file list has not kept up: the manifest itself was rebuilt this morning and still omits them. The word audio is complete and unaffected: all 13,369 `/words/*.mp3` are listed, 0 missing. This is invisible online and only bites the offline student. Full list, split into the two groups: `offline-manifest-gaps.md`.
6. **Console 404 and 400 on every grade-page load.** One resource 404s and one request 400s; not yet identified.

**Corrected after re-testing, recorded here so it is not raised again:** the «أكّد اسمك» modal does cover the first screen of every page, but only while the profile is incomplete. Once name and grade are confirmed it never returns - verified: after confirming, /games (1,419 characters), /me (1,513) and /prim5 (20,345) all render with no modal. First-run behaviour, not a fault. My synthetic guest profile reproduced it because it was seeded without the confirmation keys (`loc:users/…`, `loc:profiles/…`, `study-local`).
**Also corrected:** «نجاة الكلمات» opens properly - title, lesson «تانية إعدادي · وحدة 1 · درس 1», speed buttons and «ابدأ اللعب» - on its own screen outside `main`. An empty text length from `main` does not mean an empty game. Capture: `v2/p2-game1.png`.

## 8. Games, walked one by one (12 standalone pages under /games/)

Every one of the twelve loads and reaches a real screen. What each showed after starting:

| game | screen reached | state |
| --- | --- | --- |
| 3d | «وقت الشاشة», word tiles (headphones, includes, constant) | working |
| boss-battle | «الزعيم» + «اختر المعنى الصحيح: emojis» with four Arabic options | working |
| flying-words | falling words (constantly, balance, generation) + «اسمع الكلمة» | working |
| letters | «تحدي الحروف» start screen with «يلا نبدأ» | working |
| listen-type | «اسمع واكتب الجملة» + grade picker | working |
| match-pairs | paired cards (memes/صور عززية, emojis/رموز تعبيرية…), «الجولة ١ من ٤ · ١٠ كلمة» | working |
| millionaire | «معنى: جيل» with A-D options and lifelines | working |
| race | «سباق العربيات» start screen with «ابدأ السباق» | working |
| story | «قصة تفاعلية» + grade picker | working |
| survival | «in common» with four Arabic options and a countdown | working |
| word-order | «رتّب الجملة» + grade picker | working |
| word-sort | «صنّف الكلمة» + «يلا نبدأ» | working |

**Fault found in this pass:** the grade pickers inside listen-type, word-order and story do not offer أولى, تانية or تالتة ابتدائي - they list أولى/تانية/تالتة إعدادي and رابعة/خامسة/ستة ابتدائي. The three grades that were built this week cannot play those three games, while their own grade pages advertise «ألعاب». Fix: add the three grades to those pickers.

### Scoring, played one answer in each

Confirmed by playing a real answer and watching the counter:

| game | what I did | result |
| --- | --- | --- |
| boss-battle | tapped «trends» for «موضة / توجه» | score 0 → 20, boss 100% → 80%, next question |
| letters | tapped A on «الكلمة دي بتبدأ بأنهي حرف؟» | advanced سؤال ١ → ٢ |
| survival | tapped an option | question advanced, countdown moved 10 → 12 |
| race | started the race | «أنت ٠ · عمر ٠» board and question ١ من ١٥ render |
| millionaire | tapped an answer | round ended with «خلصت الجولة · صفر من ١٥» |
| listen-type | typed an answer and pressed تحقق | marked wrong and showed the correct sentence |
| word-order | tapped words in order | words accumulate into the sentence |
| word-sort | tapped «فعل» for «worry» | score 0 → 1, next word |
| flying-words | tapped «generation» for «جيل» | score 0 → 13, next word |

Not confirmed, and honestly not because they failed: **3d, match-pairs, story**. In each of those my taps landed on the wrong element - a centre-of-screen tap in 3d, two cards that were not a pair in match-pairs, a paragraph rather than a choice in story - so I have no evidence either way for those three. They load and show real content; scoring is unverified.

Not yet walked: the sixteen games that live inside the bundle (reached from the /games list rather than a /games/<name>/ page), and whether an answer registers and scores in each.

## 8. Not verified in this pass

- Games opened and played to the first question (only the list was read).
- Arena, student records, settings, theme toggle, one unit page and one lesson page per grade, a word card and a question card.
- Dark theme captures.
- The two parked items from the build agent: the faces watermark behind unit chips, and the white blob at the top right of the dark grade page.