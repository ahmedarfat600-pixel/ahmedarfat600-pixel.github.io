// Rebuilds the reorder / punctuate blocks of a Grade sheet from the row data, so a block
// carries every printed item instead of only the first one, in book order.
// Usage: node scripts/build-sheet-blocks.mjs [--sheet assess-p5.json] [--rows elmoasser-typed-prim5.json] [--write]
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const get = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const sheetFile = get('sheet', 'assess-p5.json');
const rowsFile = get('rows', 'elmoasser-typed-prim5.json,elmoasser-questions-prim5.json');
const write = args.includes('--write');
const ROOT = process.cwd();
const sheet = JSON.parse(fs.readFileSync(path.join(ROOT, sheetFile), 'utf8'));
const rows = rowsFile.split(',').flatMap(f => {
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, f.trim()), 'utf8'));
  return Array.isArray(j) ? j : (j.rows || []);
});

const countItems = t => ((String(t).match(/(^|\n)\s*\d+[\)\.]/g) || []).length);
const kindOf = t => (/correct order/i.test(String(t)) ? 'order' : /Punctuate/i.test(String(t)) ? 'punct' : null);
const pageOf = h => { const m = String(h).match(/p\.\s*(\d+)/); return m ? m[1] : null; };

function itemsFor(page, kind) {
  return rows
    .map((r, i) => ({ r, i }))
    .filter(({ r }) => {
      const tag = String(r.tag || '');
      const m = tag.match(/MA(\d+)/);
      if (!m || m[1] !== String(page)) return false;
      const text = String(r.q || '');
      const hasOpts = Array.isArray(r.o) && r.o.length > 0;
      if (kind === 'order') {
        // a reorder item is a run of words separated by slashes, whatever its tag says
        return !hasOpts && / \/ /.test(text) && !/\[.*\|/.test(text);
      }
      return /Punctuate/i.test(tag);
    })
    .sort((a, b) => a.i - b.i)
    .map(({ r }) => String(r.q).replace(/\s+/g, ' ').trim());
}

const EDITORIAL = /\((?:[^()]*\b(?:OCR|garbled|illegible|could not be read|not questions|printed in the display font|the box prints|note|legible|unreadable)\b[^()]*)\)/gi;
const EDITORIAL_SQ = /\[[^\[\]]*\b(?:OCR|garbled|illegible|legible|unreadable|could not be read|printed in the display font)\b[^\[\]]*\]/gi;
const EDITORIAL_TAIL = /\n?\(The [^\n]*(?:OCR|display font)[^\n]*$/i;
let notes = 0;
for (const s2 of sheet) for (const b of (s2.blocks || [])) {
  const before = String(b.t);
  const after = before.replace(EDITORIAL_TAIL, '').replace(EDITORIAL, '').replace(EDITORIAL_SQ, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (after !== before) { b.t = after; notes++; }
}
let blocks = 0, changed = 0, filled = 0, single = [];
const changedList = [];
for (const s of sheet) {
  for (const b of (s.blocks || [])) {
    blocks++;
    const kind = kindOf(b.t);
    if (!kind) continue;
    const page = pageOf(b.h);
    if (!page) continue;
    const items = itemsFor(page, kind);
    if (!items.length) continue;
    const have = countItems(b.t);
    const title = String(b.t).split('\n')[0].trim();
    if (items.length < have) continue; // never shrink a block that already holds more
    if (items.length === have && String(b.t) === title + '\n' + items.map((q, i) => `${i + 1}) ${q}`).join('\n')) continue;
    const rebuilt = title + '\n' + items.map((q, i) => `${i + 1}) ${q}`).join('\n');
    changedList.push({ header: b.h, kind, page, before: have, after: items.length });
    b.t = rebuilt;
    changed++;
    filled += items.length - have;
  }
}
// guard: every reorder / punctuate block must hold more than one item
for (const s of sheet) for (const b of (s.blocks || [])) {
  if (!kindOf(b.t)) continue;
  if (countItems(b.t) < 2) single.push({ header: b.h, items: countItems(b.t), text: String(b.t).replace(/\s+/g, ' ').slice(0, 70) });
}
if (write) fs.writeFileSync(path.join(ROOT, sheetFile), JSON.stringify(sheet));
console.log(JSON.stringify({
  sheet: sheetFile, rows: rowsFile, blocks, editorialNotesRemoved: notes, changed, itemsAdded: filled,
  guardSingleItemBlocks: single.length,
  changedBlocks: changedList.slice(0, 10),
  guardSamples: single.slice(0, 10)
}, null, 1));
