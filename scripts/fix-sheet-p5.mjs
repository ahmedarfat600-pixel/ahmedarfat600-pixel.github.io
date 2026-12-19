// Rebuilds the Grade 5 booklet sheet (assess-p5.json + assess-p5-ans.json) from the verified row files:
// - strips editorial notes from block text
// - fixes the stray exclamation and dedupes repeated cards / repeated items
// - rebuilds reorder / punctuate blocks from the rows
// - rebuilds word-box (cloze) blocks from the rows, with every gap present and the box kept
// - puts the book's group label (Group (A)/(B)/(C)) on the card header
// - keeps answer keys attached to the right blocks after any card is dropped
// Usage: node scripts/fix-sheet-p5.mjs [--write]
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const write = args.includes('--write');
const ROOT = process.cwd();
const sheetPath = path.join(ROOT, 'assess-p5.json');
const ansPath = path.join(ROOT, 'assess-p5-ans.json');
const sheet = JSON.parse(fs.readFileSync(sheetPath, 'utf8'));
const ans = JSON.parse(fs.readFileSync(ansPath, 'utf8'));
const rows = ['elmoasser-typed-prim5.json', 'elmoasser-questions-prim5.json'].flatMap(f => {
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
  return Array.isArray(j) ? j : (j.rows || []);
});

const norm = t => String(t || '').toLowerCase().replace(/[\u2018\u2019\u02bc]/g, "'").replace(/[.!?\u061f]+$/g, '').replace(/\s+/g, ' ').trim();
const countGaps = t => (String(t).match(/\.{4,}|_{3,}/g) || []).length;
const countItems = t => ((String(t).match(/(^|\n)\s*\d+[\)\.]/g) || []).length);
const kindOf = t => (/correct order/i.test(String(t)) ? 'order' : /Punctuate/i.test(String(t)) ? 'punct' : null);
const pageOf = h => { const m = String(h).match(/p\.\s*(\d+)/); return m ? m[1] : null; };
const isSlash = t => / \/ /.test(String(t)) && !/\[.*\|/.test(String(t));
const hasOpts = r => Array.isArray(r.o) && r.o.length > 0;
const isGap = t => /_{3,}|\.{4,}/.test(String(t));
const isWordBox = t => /\[[^\]]*\|[^\]]*\]/.test(String(t));
const rowPage = r => { const m = String(r.tag || '').match(/MA(\d+)/); return m ? m[1] : null; };

// ---------- 1. clean block text ----------
const EDITORIAL = /\((?:[^()]*\b(?:OCR|garbled|illegible|could not be read|not questions|printed in the display font|the box prints|note|legible|unreadable|Headed|Recorded|platform|sic|Continues|not built|held pronunciation|sits with)\b[^()]*)\)/gi;
const EDITORIAL_SQ = /\[[^\[\]]*\b(?:OCR|garbled|illegible|legible|unreadable|could not be read|printed in the display font)\b[^\[\]]*\]/gi;
let notesRemoved = 0, bangFixed = 0, itemsDeduped = 0;
for (const s of sheet) for (const b of (s.blocks || [])) {
  let t = String(b.t);
  const before = t;
  t = t.replace(EDITORIAL, '').replace(EDITORIAL_SQ, '');
  t = t.replace(/(\.{4,}|_{3,})!/g, '$1');
  if (/(\.{4,}|_{3,})!/.test(before)) bangFixed++;
  // drop lines that only held a removed note
  const NOTE_LINE = /^\s*\(.*\b(OCR|garbled|illegible|could not be read|not questions|printed in the display font|the box prints|note|legible|unreadable|Headed|Recorded|platform|sic|Continues|not built|held pronunciation|sits with)\b.*\)\s*$/i;
  t = t.split('\n').map(l => l.replace(/[ \t]+$/g, '')).filter(l => l.trim() !== '' && !NOTE_LINE.test(l)).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  // repeated numbered items inside one block (the first line is the instruction, never renumber it)
  const lines = t.split('\n');
  const seen = new Set();
  const kept = [lines[0]];
  let n = 0;
  for (const line of lines.slice(1)) {
    const m = line.match(/^\s*(\d+)[\)\.]\s*(.*)$/);
    if (m) {
      const key = norm(m[2]);
      if (seen.has(key)) { itemsDeduped++; continue; }
      seen.add(key); n++;
      kept.push(`${n}) ${m[2]}`);
    } else kept.push(line);
  }
  t = kept.join('\n');
  if (t !== before) { b.t = t; notesRemoved++; }
}

// ---------- 2. rebuild reorder / punctuate blocks from rows ----------
function rowsOnPage(page) {
  const seen = new Set();
  return rows.map((r, i) => ({ r, i }))
    .filter(({ r }) => rowPage(r) === String(page))
    .sort((a, b) => a.i - b.i)
    .map(({ r }) => r)
    .filter(r => { const k = norm(r.q); if (!k || seen.has(k)) return false; seen.add(k); return true; });
}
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
  const pick = tagged.length === blockCount ? tagged : plain.length === blockCount ? plain : blockCount === 1 && tagged.length ? tagged : [];
  if (!pick.length) return [];
  if (blockCount === 1) return [pick];
  return pick.map(x => [x]);
}
let rebuilt = 0, itemsAdded = 0;
for (const s of sheet) {
  const byPageKind = new Map();
  (s.blocks || []).forEach((b, i) => {
    const kind = kindOf(b.t); if (!kind) return;
    const page = pageOf(b.h); if (!page) return;
    const k = page + '|' + kind;
    if (!byPageKind.has(k)) byPageKind.set(k, []);
    byPageKind.get(k).push({ b, i, kind, page });
  });
  for (const [, list] of byPageKind) {
    const groups = assign(list[0].page, list[0].kind, list.length);
    list.forEach((entry, idx) => {
      const items = (groups[idx] || []).map(x => String(x).replace(/\s+/g, ' ').trim());
      if (!items.length) return;
      const have = countItems(entry.b.t);
      if (items.length < have) return;
      const title = String(entry.b.t).split('\n')[0].trim();
      const rebuiltText = title + '\n' + items.map((q, i2) => `${i2 + 1}) ${q}`).join('\n');
      if (rebuiltText === String(entry.b.t)) return;
      itemsAdded += Math.max(0, items.length - have);
      entry.b.t = rebuiltText;
      rebuilt++;
    });
  }
}

// ---------- 3. rebuild word-box (cloze) blocks from the rows ----------
// each passage is its own exercise: group the page's gap rows by their word list AND their tag,
// then pair the page's word-box cards with those groups in page order.
let clozeRebuilt = 0, clozeUnmatched = 0;
for (const s of sheet) {
  const byPage = new Map();
  for (const b of (s.blocks || [])) {
    if (!isWordBox(b.t)) continue;
    const page = pageOf(b.h); if (!page) continue;
    if (!byPage.has(page)) byPage.set(page, []);
    byPage.get(page).push(b);
  }
  for (const [page, list] of byPage) {
    const groups = [];
    const seen = new Map();
    for (const r of rowsOnPage(page)) {
      if (!hasOpts(r) || !isGap(r.q)) continue;
      const k = r.o.map(norm).sort().join('|') + '||' + String(r.tag || '').replace(/\s*·\s*MA\d+$/, '');
      if (!seen.has(k)) { seen.set(k, groups.length); groups.push([]); }
      groups[seen.get(k)].push(r);
    }
    const used = new Set();
    const pickFor = (b) => {
      const m = String(b.t).match(/\[([^\]]*\|[^\]]*)\]/);
      const words = m ? m[1].split('|').map(norm).sort().join('|') : '';
      for (let i = 0; i < groups.length; i++) {
        if (used.has(i)) continue;
        if (groups[i][0].o.map(norm).sort().join('|') === words) return i;
      }
      for (let i = 0; i < groups.length; i++) if (!used.has(i)) return i;
      return -1;
    };
    // first pass: match by word list, second pass: leftovers in order
    for (const b of list) {
      const gi = pickFor(b);
      if (gi < 0) { clozeUnmatched++; continue; }
      used.add(gi);
      const mine = groups[gi];
      const printedGaps = countGaps(String(b.t).replace(/\[[^\]]*\]/, ''));
      if (mine.length < printedGaps) continue;   // never print fewer gaps than the book page has
      const title = String(b.t).split('\n')[0].trim();
      let n = 0;
      const passage = mine.map(r => String(r.q).replace(/(_{3,}|\.{4,})/g, () => `(${++n}) .............`)).join(' ');
      const next = `${title}\n${passage}  [${mine[0].o.join(' | ')}]`;
      if (next !== String(b.t)) { b.t = next; clozeRebuilt++; }
    }
  }
}

// ---------- 3b. where the key holds more items than the card prints, print the key's items ----------
let keyPrinted = 0;
for (const s of sheet) {
  const kindCount = new Map();
  (s.blocks || []).forEach(b => { const k = kindOf(b.t); if (k) { const p = pageOf(b.h) || '?'; kindCount.set(p + '|' + k, (kindCount.get(p + '|' + k) || 0) + 1); } });
  (s.blocks || []).forEach((b, i) => {
    const kind = kindOf(b.t); if (!kind) return;
    if (kindCount.get((pageOf(b.h) || '?') + '|' + kind) !== 1) return;  // several cards of this kind on the page: their keys overlap, leave the print alone
    const entries = ans[s.n + '.' + i] || [];
    if (entries.length <= countItems(b.t)) return;
    const title = String(b.t).split('\n')[0].trim();
    b.t = title + '\n' + entries.map((e, j) => `${j + 1}) ${String(e.q).replace(/^\s*\d+[\.\)]\s*/, '')}`).join('\n');
    keyPrinted++;
  });
}

// ---------- 4. group labels from the rows ----------
const groupByRow = new Map();
for (const r of rows) if (r.group) { const k = norm(r.q); if (k && !groupByRow.has(k)) groupByRow.set(k, String(r.group)); }
let labelled = 0;
for (const s of sheet) {
  for (const b of (s.blocks || [])) {
    const entries = ans[s.n + '.' + (s.blocks || []).indexOf(b)] || [];
    const found = new Set();
    for (const e of entries) { const g = groupByRow.get(norm(e.q)); if (g) found.add(g); }
    for (const line of String(b.t).split('\n')) {
      const m = line.match(/^\s*\d+[\)\.]\s*(.*)$/);
      if (m) { const g = groupByRow.get(norm(m[1])); if (g) found.add(g); }
    }
    if (found.size !== 1) continue;
    const g = [...found][0];
    if (String(b.h).includes(g)) continue;
    b.h = String(b.h).replace(/\s*·\s*Group \([A-C]\)\s*$/, '') + ' · ' + g;
    labelled++;
  }
}

// ---------- 5. drop duplicate cards, then renumber keys ----------
let dropped = 0;
for (const s of sheet) {
  const seen = new Map();
  const keep = [];
  const oldIndex = [];
  (s.blocks || []).forEach((b, i) => {
    const k = norm(String(b.t).replace(/\n/g, ' '));
    if (seen.has(k)) { dropped++; return; }
    seen.set(k, i);
    keep.push(b); oldIndex.push(i);
  });
  s.blocks = keep;
  s.__oldIndex = oldIndex;
}
const newAns = {};
for (const s of sheet) {
  const old = s.__oldIndex;
  (s.blocks || []).forEach((b, i) => {
    const from = ans[s.n + '.' + old[i]];
    if (from) newAns[s.n + '.' + i] = from;
  });
  delete s.__oldIndex;
}
for (const k of Object.keys(newAns)) {
  newAns[k] = newAns[k].map(e => ({ ...e, q: String(e.q).replace(/^\s*\d+[\.\)]\s*/, '') }));
}

const blocks = sheet.reduce((a, x) => a + (x.blocks || []).length, 0);
const entries = Object.values(newAns).reduce((a, x) => a + x.length, 0);
const single = [];
for (const s of sheet) for (const b of (s.blocks || [])) {
  if (!kindOf(b.t)) continue;
  const id = s.n + '.' + (s.blocks || []).indexOf(b);
  if (countItems(b.t) < 2) single.push(id);
}
console.log(JSON.stringify({
  blocks, entries, keyedBlocks: Object.keys(newAns).length,
  notesRemoved, bangFixed, itemsDeduped, rebuilt, itemsAdded, clozeRebuilt, labelled, dropped,
  guardSingleItemBlocks: single.length, guardIds: single
}, null, 1));

if (write) {
  fs.writeFileSync(sheetPath, JSON.stringify(sheet));
  fs.writeFileSync(ansPath, JSON.stringify(newAns));
  console.log('written');
}
