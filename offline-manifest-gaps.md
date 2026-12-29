# Live files missing from /offline-manifest.json

Measured against https://faslna.pages.dev on 2026-12-27, build `main-b63737c1.js?v=951`, service worker `fasluna-v1030`.

The offline download-all flow caches exactly the entries in `offline-manifest.json` (`FDOffAll` fetches it and caches `mf.f`), so anything absent from that list is on the site but not on a student device. Manifest today: **15,921 entries**. `offline-info.json` reports `count: 15886`, which is **35 behind**.

**207 live files are absent from the manifest.** All were fetched directly: 202 return 200 and 5 return 308 (permanent redirect that strips `.html` - the three page files below are listed under their clean URLs, which all return 200).

## A. Belongs in the cache list (198)

### standalone pages (clean URLs) (3)
```
/appauth
/ctl-9d561a7f5e5aa149
/iphone
```

### root-level phrase audio (60)
```
/arrivals.mp3
/ballet.mp3
/be-quiet.mp3
/belly.mp3
/boiled.mp3
/boot.mp3
/bowling.mp3
/cafe.mp3
/centre.mp3
/cheddar.mp3
/children.mp3
/close-your-book.mp3
/cocoa.mp3
/cooker.mp3
/couch.mp3
/coworker.mp3
/curtains.mp3
/daylight.mp3
/dining.mp3
/downstairs.mp3
/drugstore.mp3
/dustbin.mp3
/eggs.mp3
/fourth.mp3
/granddad.mp3
/granny.mp3
/gulf.mp3
/hairstyle.mp3
/hamster.mp3
/he-is-my-brother.mp3
/hiccup.mp3
/lightbulb.mp3
/matches.mp3
/meatball.mp3
/midday.mp3
/moonlight.mp3
/moustache.mp3
/mozzarella.mp3
/my-father.mp3
/my-friend.mp3
/my-mother.mp3
/my-sister.mp3
/my-teacher.mp3
/oats.mp3
/pair.mp3
/policewoman.mp3
/pretty.mp3
/raisin.mp3
/sesame.mp3
/she-is-a-teacher.mp3
/shorts.mp3
/slipper.mp3
/t-shirt.mp3
/tangerine.mp3
/teaspoon.mp3
/thigh.mp3
/this-is-my-friend.mp3
/tortoise.mp3
/traveller.mp3
/very-good.mp3
```

### root json (data + answer keys + mind maps) (13)
```
/assess-p2-ans.json
/assess-p3-ans.json
/assess-p4-ans.json
/assess-p5-ans.json
/elmoasser-questions-prep1.json
/foundation-a1u3.json
/foundation-a1u4.json
/mindmaps-prim1.json
/mindmaps-prim2.json
/mindmaps-prim3.json
/mindmaps-prim4.json
/mindmaps-prim5.json
/word-photos.json
```

### assets (1)
```
/assets/fd-mmnote.js
```

### foundation data (18)
```
/foundation/clinic-a1.json
/foundation/clinic-a2.json
/foundation/clinic-b1.json
/foundation/clinic-b2.json
/foundation/clinic-c1.json
/foundation/clinic-c2.json
/foundation/dialogues.json
/foundation/games-questions.json
/foundation/grammar-a1.json
/foundation/grammar-a2.json
/foundation/grammar-b1.json
/foundation/grammar-b2.json
/foundation/grammar-c1.json
/foundation/grammar-c2.json
/foundation/question-bank.json
/foundation/readings.json
/foundation/unit-index.json
/foundation/wordbank.json
```

### game sound effects (4)
```
/fx/correct.mp3
/fx/levelup.mp3
/fx/tap.mp3
/fx/wrong.mp3
```

### word photos (used by word-photos.json) (21)
```
/img/word/axe.jpg
/img/word/bun.jpg
/img/word/cow.jpg
/img/word/cup.jpg
/img/word/eggplant.jpg
/img/word/fan.jpg
/img/word/fork.jpg
/img/word/grass.jpg
/img/word/jellyfish.jpg
/img/word/jungle.jpg
/img/word/mango.jpg
/img/word/meat.jpg
/img/word/olive.jpg
/img/word/ostrich.jpg
/img/word/panda.jpg
/img/word/parrot.jpg
/img/word/rabbit.jpg
/img/word/rose.jpg
/img/word/ruler.jpg
/img/word/spoon.jpg
/img/word/whale.jpg
```

### listen_audio (long-form listening audio) (69)
```
/listen_audio/g4-u1-listen-01.mp3
/listen_audio/g4-u1-listen-02.mp3
/listen_audio/g4-u1-listen-03.mp3
/listen_audio/g4-u1-listen-04.mp3
/listen_audio/g4-u1-listen-05.mp3
/listen_audio/g4-u1-listen-06.mp3
/listen_audio/g4-u1-listen-07.mp3
/listen_audio/g4-u2-listen-01.mp3
/listen_audio/g4-u2-listen-02.mp3
/listen_audio/g4-u2-listen-03.mp3
/listen_audio/g4-u2-listen-04.mp3
/listen_audio/g4-u2-listen-05.mp3
/listen_audio/g4-u2-listen-06.mp3
/listen_audio/g4-u3-listen-01.mp3
/listen_audio/g4-u3-listen-02.mp3
/listen_audio/g4-u3-listen-03.mp3
/listen_audio/g4-u3-listen-04.mp3
/listen_audio/g4-u3-listen-05.mp3
/listen_audio/g4-u3-listen-06.mp3
/listen_audio/g4-u3-listen-07.mp3
/listen_audio/g4-u3-listen-08.mp3
/listen_audio/g4-u4-listen-01.mp3
/listen_audio/g4-u4-listen-02.mp3
/listen_audio/g4-u4-listen-03.mp3
/listen_audio/g4-u4-listen-04.mp3
/listen_audio/g4-u4-listen-05.mp3
/listen_audio/g4-u4-listen-06.mp3
/listen_audio/g4-u4-listen-07.mp3
/listen_audio/g4-u5-listen-01.mp3
/listen_audio/g4-u5-listen-02.mp3
/listen_audio/g4-u5-listen-03.mp3
/listen_audio/g4-u5-listen-04.mp3
/listen_audio/g4-u5-listen-05.mp3
/listen_audio/g4-u5-listen-06.mp3
/listen_audio/u1_l0_sample-test-1-for-al-azhar-students-on-unit-1.mp3
/listen_audio/u1_l0_sample-test-1-on-unit-1.mp3
/listen_audio/u1_l0_sample-test-2-for-al-azhar-students-on-unit-1.mp3
/listen_audio/u1_l0_sample-test-2-on-unit-1.mp3
/listen_audio/u1_l1_general-exercises-on-lesson-1.mp3
/listen_audio/u1_l2_general-exercises-on-lesson-2.mp3
/listen_audio/u1_l3_general-exercises-on-lesson-3.mp3
/listen_audio/u2_l0_sample-test-1-for-al-azhar-students-on-unit-2.mp3
/listen_audio/u2_l0_sample-test-2-for-al-azhar-students-on-unit-2.mp3
/listen_audio/u2_l0_sample-test-3-on-unit-2.mp3
/listen_audio/u2_l0_sample-test-4-on-unit-2.mp3
/listen_audio/u2_l1_general-exercises-on-lesson-1.mp3
/listen_audio/u2_l2_general-exercises-on-lesson-2.mp3
/listen_audio/u2_l4-5_general-exercises-on-lessons-4-5.mp3
/listen_audio/u3_l0_sample-test-1-for-al-azhar-students-on-unit-3.mp3
/listen_audio/u3_l0_sample-test-2-for-al-azhar-students-on-unit-3.mp3
/listen_audio/u3_l0_sample-test-5-on-unit-3.mp3
/listen_audio/u3_l0_sample-test-6-on-unit-3.mp3
/listen_audio/u3_l1_general-exercises-on-lesson-1.mp3
/listen_audio/u3_l2_general-exercises-on-lesson-2.mp3
/listen_audio/u3_l3_general-exercises-on-lesson-3.mp3
/listen_audio/u3_l4-5_general-exercises-on-lessons-4-5.mp3
/listen_audio/u3_lpron_pop-quiz-on-pronunciation.mp3
/listen_audio/u4_l0_sample-test-1-for-al-azhar-students-on-unit-4.mp3
/listen_audio/u4_l0_sample-test-2-for-al-azhar-students-on-unit-4.mp3
/listen_audio/u4_l0_sample-test-7-on-unit-4.mp3
/listen_audio/u4_l0_sample-test-8-on-unit-4.mp3
/listen_audio/u4_l1_general-exercises-on-lesson-1.mp3
/listen_audio/u5_l0_sample-test-1-for-al-azhar-students-on-unit-5.mp3
/listen_audio/u5_l0_sample-test-10-on-unit-5.mp3
/listen_audio/u5_l0_sample-test-2-for-al-azhar-students-on-unit-5.mp3
/listen_audio/u5_l0_sample-test-9-on-unit-5.mp3
/listen_audio/u5_l1_general-exercises-on-lesson-1.mp3
/listen_audio/u5_l2_general-exercises-on-lesson-2.mp3
/listen_audio/u5_lpron_pop-quiz-on-pronunciation.mp3
```

### root js (wordcard, passage map/layout) (3)
```
/passagelayout.js
/passagemap.js
/wordcard.js
```

### peer (foundation question banks A1-C2) (6)
```
/peer/A1.json
/peer/A2.json
/peer/B1.json
/peer/B2.json
/peer/C1.json
/peer/C2.json
```

## B. Must stay out (9)

Dev-only build artifacts and files the service worker manages itself. Adding any of these to the cache list wastes a student's storage and can serve a stale worker or a stale manifest.

```
/audio-audit/objective-2026-12-11.json
/build/prim6-u1.json
/offline-info.json
/offline-manifest.json
/patches/bundle-patches.json
/preview-app/index.html
/preview-nav/index.html
/review-pictures/_summary.json
/sw.js
```

`/offline-manifest.json` and `/offline-info.json` are already fetched by the worker on demand and `/sw.js` must never be precached; they are excluded for that reason, not because they are dev files.
