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

const isSlash = t => / \/ /.test(String(t)) && !/\[.*\|/.test(String(t));
const hasOpts = r => Array.isArray(r.o) && r.o.length > 0;
const isGap = t => /_{3,}|\.{4,}/.test(String(t));

function rowsOnPage(page) {
  const seen = new Set();
  return rows.map((r, i) => ({ r, i }))
    .filter(({ r }) => {
      const m = String(r.tag || '').match(/MA(\d+)/);
      return m && m[1] === String(page);
    })
    .sort((a, b) => a.i - b.i)
    .map(({ r }) => r)
    .filter(r => {
      const k = String(r.q || '').toLowerCase().replace(/[\u2018\u2019\u02bc]/g, "'").replace(/\s+/g, ' ').replace(/[.!?\u061f]+$/, '').trim();
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
}

// split an ordered list into n chunks, as evenly as possible, keeping book order
function chunk(list, n) {
  const out = Array.from({ length: n }, () => []);
  list.forEach((x, i) => out[Math.floor(i * n / list.length)].push(x));
  return out;
}

function assign(page, kind, blockCount) {
  const onPage = rowsOnPage(page);
  if (kind === 'order') {
    const items = onPage.filter(r => !hasOpts(r) && isSlash(r.q)).map(r => String(r.q));
    if (!items.length) return [];
    if (blockCount === 1) return [items];
    if (items.length === blockCount) return items.map(x => [x]);
    return chunk(items, blockCount);
  }
  const tagged = onPage.filter(r => /Punctuate/i.test(String(r.tag || ''))).map(r => String(r.q));
  const plain = onPage.filter(r => !hasOpts(r) && !isSlash(r.q) && !isGap(r.q) && String(r.q).length > 10).map(r => String(r.q));
  const pick = tagged.length === blockCount ? tagged : plain.length === blockCount ? plain : blockCount === 1 && tagged.length ? tagged : plain.length === blockCount ? plain : [];
  if (!pick.length) return [];
  if (blockCount === 1) return [pick];
  return pick.map(x => [x]);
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
for (const sheetUnit of sheet) {
  const byPageKind = new Map();
  (sheetUnit.blocks || []).forEach((b, i) => {
    const kind = kindOf(b.t);
    if (!kind) return;
    const page = pageOf(b.h);
    if (!page) return;
    const k = page + '|' + kind;
    if (!byPageKind.has(k)) byPageKind.set(k, []);
    byPageKind.get(k).push({ b, i, kind, page });
  });
  for (const [k, list] of byPageKind) {
    const groups = assign(list[0].page, list[0].kind, list.length);
    list.forEach((entry, idx) => {
      blocks++;
      const items = (groups[idx] || []).map(x => String(x).replace(/\s+/g, ' ').trim());
      if (!items.length) return;
      const have = countItems(entry.b.t);
      if (items.length < have) return;
      const title = String(entry.b.t).split('\n')[0].trim();
      const rebuilt = title + '\n' + items.map((q, i2) => `${i2 + 1}) ${q}`).join('\n');
      if (rebuilt === String(entry.b.t)) return;
      changedList.push({ header: entry.b.h, kind: entry.kind, page: entry.page, before: have, after: items.length });
      entry.b.t = rebuilt;
      changed++;
      filled += items.length - have;
    });
  }
}
// guard 1: every reorder / punctuate block holds at least two items
for (const s of sheet) for (const b of (s.blocks || [])) {
  if (!kindOf(b.t)) continue;
  if (countItems(b.t) < 2) single.push({ header: b.h, items: countItems(b.t), text: String(b.t).replace(/\s+/g, ' ').slice(0, 70) });
}
// guard 2: the fault that matters - a page holds more items for that kind than its blocks print
const shortBlocks = [];
for (const s of sheet) {
  const groups = new Map();
  (s.blocks || []).forEach((b, i) => {
    const kind = kindOf(b.t); if (!kind) return;
    const page = pageOf(b.h); if (!page) return;
    const k = page + '|' + kind;
    if (!groups.has(k)) groups.set(k, { page, kind, blocks: [], printed: 0 });
    const g = groups.get(k);
    g.blocks.push({ id: String(s.n) + '.' + i, printed: countItems(b.t), header: b.h });
    g.printed += countItems(b.t);
  });
  for (const g of groups.values()) {
    const available = assign(g.page, g.kind, g.blocks.length).reduce((a, x) => a + (x ? x.length : 0), 0);
    if (available > g.printed) shortBlocks.push({ page: g.page, kind: g.kind, available, printed: g.printed, ids: g.blocks.map(b => b.id) });
  }
}
if (write) fs.writeFileSync(path.join(ROOT, sheetFile), JSON.stringify(sheet));
console.log(JSON.stringify({
  sheet: sheetFile, rows: rowsFile, blocks, editorialNotesRemoved: notes, changed, itemsAdded: filled,
  guardSingleItemBlocks: single.length,
  guardShortOfPageItems: shortBlocks.length,
  shortBlocks,
  changedBlocks: changedList.slice(0, 10),
  guardSamples: single.slice(0, 10)
}, null, 1));
