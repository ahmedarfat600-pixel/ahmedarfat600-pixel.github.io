# Picture work-list for review

One CSV per grade and per foundation level. Each row is a word that has **no picture of its own** in the app today.

Columns:
- `english` - the word as the app spells it
- `arabic` - its meaning as the app shows it
- `unit`, `lesson` - where it sits, where the app knows (blank for foundation words)
- `picture_file` - **empty, for the reviewer to fill in**

Fill `picture_file` with either a file name to add under `/img/words/` or an existing recording-style identifier, one per row. Rows left blank stay as they are; nothing is deleted.

What "no picture" means here, precisely:
- The app has two picture sources. A small set of words has a drawing cut from the book's own printed page (41 words across all four grades, listed in `window.__BOOKPIC`). Every other word falls back to a generic emoji icon from `word-icons.json`.
- The lists below are every word that has **no book drawing**. A word that already shows an emoji icon is included, because an emoji is not the book's picture.
- A word card only draws the book drawing. Words in these lists render as plain cards with no picture area.

Counts per file are in `_summary.json`. Totals: prep 1 1,395; primary 4 214; primary 5 706; primary 6 753; foundation a1 719, a2 1,618, b1 2,073, b2 2,863, c1 1,754, c2 303.
