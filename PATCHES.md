# Patch log

The app is shipped as an export: index.html plus a compiled bundle in assets/, with data in the JSON files at the root. Every change below is a patch applied to that export, not a source edit. One line per patch: what file, what changed, why, and the commit.

## 27 December 2026

| file | change | why | commit |
|---|---|---|---|
| index.html | `window.__VAR` gained 59 keys (Unit 5 and Unit 6 words) | every word card carries the book's Arabic; these had none | 5901e10 |
| index.html | gloss corrections: overflow يفيض / يطفح, luggage حقائب السفر, puddles برك ماء | the old values were our own wording, not the book's | fd8fedb |
| elmoasser-vocabulary-p6.json, elmoasser-u5-p6.json | same three glosses corrected | keep data and page in step | fd8fedb |
| assets/main-b63737c1.js | two unit headings plus the Unit 4 section set added for units 5 and 6 | Unit 5/6 content had nowhere to render | 62e72af |
| index.html | bundle query bumped, version string | cache busting for the bundle | 307b2bd |
| assets/main-b63737c1.js | the two new headings spaced like the four above them | cosmetic | 917ad43 |
| foundation-a1u5.json | eight emoji ids added (floor, roof, stairs, table, desk, cupboard, small, three) | words with no icon; taken from «حزمة فصلنا الواحدة» | b9f51f6 |
| assets/fd-nav-dd.js, fd-nav-dd.css (new) | bottom bar as the only navigation; «منهجي» opens a one-column list upward with grades then sections, current marked, remembered; page padded clear of the bar | his complaint: too many buttons taking the screen | b0cd58c |
| assets/fd-nav-dd.js | the pill layer removed from the DOM on grade routes | one nav layer only | b0cd58c |
| assets/fd-nav-dd.js | grade list: nine grades in order, every section, each group marking its own choice; bottom bar ignored when collecting | the list held a section name as a grade and a stray row | e9f72ef |
| assets/fd-nav-dd.js | review card becomes one slim line with its button inline | the top of منهجي pushed the units below the fold | e9f72ef |
| assets/fd-nav-dd.js | تحدي اليوم and the welcome card removed on grade routes | same | f9dec89 |
| assets/fd-nav-dd.js | `.fdm-hero` removed on grade routes | the illustration belongs to الرئيسية | f73d15a |
| assets/fd-nav-dd.js, fd-nav-dd.css | `.auth-brand`, the فصلنا logo image and the watermark painted by pseudo-elements removed on grade routes | same, and the ghost faces | c953dfe, 93a586c |
| assets/fd-nav-dd.js, fd-nav-dd.css | a `body.fd-grade` class drives the rules, so no render can bring the blocks back | the removal was losing a race with the render | ced6256 |
| assets/fd-nav-dd.js, fd-nav-dd.css | brand wrapper and its children hidden on grade routes | a white corner showed on the dark page | 5f53901 |
| assets/fd-nav-dd.js | the pill layer is only removed on grade routes | keep the games route's DOM untouched | aaa744b |
| assets/fd-layers-ours.css + index.html | one line of our own after fd-title.css: body padding-bottom 104px + safe-area, closed scrims get pointer-events none | Ahmed's layers package: the bottom bar is 82px and 96px left only 14px, which a notch phone eats; the rest of the package targets shells that do not exist in this build and its hide list would kill our bottom bar and the منهجي breadcrumb | 1fa09f0 |
| assets/fd-games-guest.js + .css + index.html | lists the twelve standalone games on #/games when the app renders no game link | the games route renders its tiles only for a profile, so a new visitor got an empty page (1146 chars, no list); the twelve pages already ship | bd62fb0, e84390d |
| assets/fd-games-guest.css | colours with !important in both themes | the app's dark rules beat ours on h2/p/a and the card's text vanished into its own background in dark | 01ca8d9 |
| assets/fd-nav-dd.js | hide a bottom-bar item that carries a <strong> child (the app's injected current-grade chip) | it took the slot of «تأسيس» and printed a grade chip inside the bar, so the bar read الرئيسية · منهجي · ألعاب · خامسة ابتدائي · أنا | 1978039 |
| assets/fd-routes-fix.js + .css + index.html | donor file 1: renders /<grade>/mock, /<grade>/assessments, prim1-3 and prep1/assess from the existing data files; keeps منهجي on the student's grade | those hashes rendered blank; page content only, no shell, no hiding - checked before loading | 0c95011 |
| assets/fd-wordimg.js + index.html | donor file 2: fills a src-less word image from word-icons.json, never replaces an existing src | prim1/2/3/prim5 cards had no picture outside cards-data.json | 2f72234 |
| assets/fd-mock-first.js + index.html | puts the mock/assessments card first on its route, under the breadcrumb | the sign-in panel met a no-profile visitor first, so the exam sat at y1675 and the route read as empty - the same complaint as the games tab | 1da65db |
| assets/fd-routes-fix.js | the mock/assessment header states the number of questions actually rendered, computed after the shuffle | it was a typed «١٥» that could disagree with the set, and ١٥/١٠ are hard to tell apart at that size - next step is words, «خمسة عشر سؤالًا» | 09618b8 |
| assets/fd-repairs.js + index.html | the «☰ الأقسام» button collapses the section chips and reopens them, and a section pick closes the row; the hero's A/B/C SVG letters are clamped inside the viewBox | the button flipped its own label and aria-expanded and hid nothing; one letter sat ~2px outside the frame at 390 | e9949fc, 9a42de9 |

## Open faults

- Ghost faces watermark behind the unit chips on grade routes and on the games page. Not an img, not a background-image on any element, not a mask, not a pseudo-element background. Parked.
- A small white pill clipped at the right edge of the dark grade page, under the dark toggle. Parked as cosmetic.

## Checked against this build (v1022)

- Ahmed's حزمة إصلاح الطبقات (3 files): read, not deployed. Its z-index scale, its sheet cap and its restore rules target .fdm2-*, .fdc2-*, .fds-*, .fdt-*, .fde-* and .fds-collapsed, all of which count 0 elements on the live pages. Its hide list names .fdm-bottomnav (our bottom bar, 1 live element) and .fd-crumb, so it is refused. Only the body padding was taken.
- Hidden content, measured on the live page at 390 with a seeded guest: #/prep1/games 5 cards 5 visible, #/prep1/read 10/10, #/prep2/passages 7/7, no clipped scroll box anywhere, no .fds-collapsed element. Nothing is hidden today.

## 30 December 2026

| file | change | why | commit |
|---|---|---|---|
| assets/fd-push.js, fd-push.css (new) + index.html | notifications card on #/remind and a server-backed announcements block on #/news; one gentle ask, never on first paint | Ahmed asked the app to send its own notifications | see above |
| sw.js | push and notificationclick handlers appended; cache and fetch logic untouched | Web Push needs a handler in the service worker; a missing file cannot break install this way | see above |
| worker faslna-push (Cloudflare) + D1 faslna-push | the sender: cron every 15 min decides who gets a revision reminder, exam alert, absence nudge or new-content announcement | automatic, free tier, no send button | n/a |
