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

## Open faults

- Ghost faces watermark behind the unit chips on grade routes and on the games page. Not an img, not a background-image on any element, not a mask, not a pseudo-element background. Parked.
- A small white pill clipped at the right edge of the dark grade page, under the dark toggle. Parked as cosmetic.
