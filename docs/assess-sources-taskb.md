# Assessment sources — Task B (2026-12-27, local only, not published)

## Prep 1 — units 2–6 added to `assess-p1.json`
- Official source (downloaded to /tmp only, not added to the app):
  https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Prepratory/Prepratory1/Term1/Book_of_Performance_and_Evaluations/English_prep1_t1_Assmt.pdf
- PDF: 74 pages, 56,459,002 bytes. `pdftotext` extracted 0 characters (image-only PDF).
- OCR: rendered printed pp.15–68 (PDF pp.16–69) at 200 dpi, threshold 170, Tesseract 5.3.4 (eng, --psm 6).
  Headers/footers/date lines removed; obvious OCR misreadings corrected to the readable printed word;
  dotted answer lines normalised to `................`. No answers were added or invented.
- Result: unit 1 unchanged (6 blocks); units 2–6 now 10/10/12/11/11 blocks
  (Learning to Learn / Role Models / Smart Choices / Future Dreams / Global Citizens),
  one block per printed page, pp.15–68. Final Revision (printed pp.69–71) was out of scope and not added.
- Uncertain / needs a human check against the printed page:
  - Grey Classroom/Home/Group labels are sometimes dropped by OCR; Group A/B/C and Home Performance
    were re-inserted only where clearly read visually. Some Classroom Performance labels may be missing.
  - Inline flags kept in the text: p.41 Activity 2 ending, p.49 Activity 2 blanks (4)–(5),
    p.55 General Practice text blank (4), p.62 dialog blank (3) — all marked `[uncertain OCR...]`.
  - Name spelling as OCR/read: Dr. Gamal Hemdan (p.27), Dr. Mohammed Ghoneim in the heading vs
    Ghoniem in the p.30 text, Amina/Amira in the p.68 dialog — kept as read, not harmonised.
  - Book's own numbering kept as printed, e.g. p.48 Activity 1 items numbered 1, 3, 5.

## Prim 6 / Gem — official links only, no commercial/Drive download
- Ministry assessments (official, verified 200, downloaded to /tmp only):
  https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Primary/Primary6/Term1/Book_of_Performance_and_Evaluations/English_prim6_t1_Assmt.pdf
  74 pages, 33,776,143 bytes; text layer extractable.
- Existing `assess-p6.json` already covers units 1–6 (167 blocks, printed pp.3–67) matching that book,
  so it was left unchanged (sha256 3ab4f026028544e4c25ff2b28efc1ebbb836de369918c878222f0ccc660e9374).
- Missing General Revision 1–2 (printed pp.68–71) added as a separate additive file
  `assess-p6-general-revision.json` (4 blocks) from the PDF text layer, with `_uncertain` flags;
  it is not wired into the UI yet. No answers added.
- Ministry student book (already referenced in `prim6-book-units.json`, verified 200):
  https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Primary/Primary6/Term1/StudentBook/English_Prim6_Tr1.pdf
  112 pages, 15,956,703 bytes; text layer extractable but reading order is unreliable, so no new
  book questions were extracted from it in this task. `book-prim6.json` left unchanged.
- Official interactive content index (verified 200):
  https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Primary/Primary6/Term1/InteractiveContent/English_prim6_t1/index.html
  Lesson pages had no extractable text via text fetch; nothing was taken from them.
- Gem: no Gem/El-Moasser commercial book was downloaded. Existing `gem-vocabulary-practice.json`
  (500 items, units 1–3) left unchanged; units 4–6 were not filled by inventing questions/answers.

## Verification
- `python3 -m json.tool` passes for `assess-p1.json`, `assess-p6.json`, `assess-p6-general-revision.json`.
- Nothing deleted; no photo/asset touched; nothing published; no login used.
