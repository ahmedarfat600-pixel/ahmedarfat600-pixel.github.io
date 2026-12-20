// Rebuilds the Grade 5 booklet sheet (assess-p5.json + assess-p5-ans.json) from the verified row files.
// The answer key is attached to the blocks by matching its entries to the block text, not by id,
// so cards can be rewritten or dropped without the keys sliding onto the wrong card.
// Usage: node scripts/fix-sheet-p5.mjs [--write]
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const write = args.includes('--write');
const contentMode = args.includes('--content');  // the sheet already carries the content side's card texts
const ROOT = process.cwd();
const sheetPath = path.join(ROOT, 'assess-p5.json');
const ansPath = path.join(ROOT, 'assess-p5-ans.json');
const sheet = JSON.parse(fs.readFileSync(sheetPath, 'utf8'));
const keyFile = JSON.parse(fs.readFileSync(ansPath, 'utf8'));
const rows = ['elmoasser-typed-prim5.json', 'elmoasser-questions-prim5.json'].flatMap(f => {
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
  return Array.isArray(j) ? j : (j.rows || []);
});
const patchFiles = ['g5-wb-passage-patches.json', 'g5-card-text-patches-2.json']
  .filter(f => fs.existsSync(path.join(ROOT, f)))
  .flatMap(f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')));

const norm = t => String(t || '').toLowerCase().replace(/[\u2018\u2019\u02bc]/g, "'").replace(/[.!?\u061f]+$/g, '').replace(/\s+/g, ' ').trim();
const toks = t => new Set(norm(t).replace(/[^a-z0-9 ]+/g, ' ').split(' ').filter(w => w.length > 2));
const overlap = (a, b) => { const A = toks(a), B = toks(b); let n = 0; for (const w of A) if (B.has(w)) n++; return n / Math.max(1, A.size); };
const countGaps = t => (String(t).match(/\.{4,}|_{3,}/g) || []).length;
const countItems = t => ((String(t).match(/(^|\n)\s*\d+[\)\.]/g) || []).length);
const kindOf = t => (/correct order/i.test(String(t)) ? 'order' : /Punctuate/i.test(String(t)) ? 'punct' : null);
const pageOf = h => { const m = String(h).match(/p\.\s*(\d+)/); return m ? m[1] : null; };
const isSlash = t => / \/ /.test(String(t)) && !/\[.*\|/.test(String(t));
const hasOpts = r => Array.isArray(r.o) && r.o.length > 0;
const isGap = t => /_{3,}|\.{4,}/.test(String(t));
const isWordBox = t => /\[[^\]]*\|[^\]]*\]/.test(String(t));
const rowPage = r => { const m = String(r.tag || '').match(/MA(\d+)/); return m ? m[1] : null; };

const origText = new Map();
for (const s of sheet) for (const b of (s.blocks || [])) origText.set(b, String(b.t));

// ---------- 1. clean block text ----------
const EDITORIAL = /\((?:[^()]*\b(?:OCR|garbled|illegible|could not be read|not questions|printed in the display font|the box prints|note|legible|unreadable|Headed|Recorded|platform|sic|Continues|not built|held pronunciation|sits with)\b[^()]*)\)/gi;
const EDITORIAL_SQ = /\[[^\[\]]*\b(?:OCR|garbled|illegible|legible|unreadable|could not be read|printed in the display font)\b[^\[\]]*\]/gi;
const NOTE_LINE = /^\s*\(.*\b(OCR|garbled|illegible|could not be read|not questions|printed in the display font|the box prints|note|legible|unreadable|Headed|Recorded|platform|sic|Continues|not built|held pronunciation|sits with)\b.*\)\s*$/i;
let notesRemoved = 0, bangFixed = 0, itemsDeduped = 0;
for (const s of sheet) for (const b of (s.blocks || [])) {
  let t = String(b.t);
  const before = t;
  t = t.replace(EDITORIAL, '').replace(EDITORIAL_SQ, '');
  if (/(\.{4,}|_{3,})!/.test(t)) bangFixed++;
  t = t.replace(/(\.{4,}|_{3,})!/g, '$1');
  const STRAY_NOTE = /^\s*(?:Picture items|Items? to be completed|To be completed)\b.*$/i;
  const NOTE_ANY = /^\s*\(.*\b(booklet|prints|items?|continues?|continuing|recorded|note|sic|headed|platform|page)\b.*\)\s*$/i;
  t = t.split('\n').map(l => l.replace(/[ \t]+$/g, '')).filter(l => l.trim() !== '' && !NOTE_LINE.test(l) && !STRAY_NOTE.test(l) && !NOTE_ANY.test(l)).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const lines = t.split('\n');
  const seen = new Set();
  const kept = [lines[0]];
  let n = 0;
  for (const line of lines.slice(1)) {
    const m = line.match(/^\s*(\d+)[\)\.]\s*(.*)$/);
    if (m) {
      const k = norm(m[2]);
      if (seen.has(k)) { itemsDeduped++; continue; }
      seen.add(k); n++;
      kept.push(`${n}) ${m[2]}`);
    } else kept.push(line);
  }
  t = kept.join('\n').replace(/^\s*Group \([A-C]\):\s*/i, '');
  if (t !== before) { b.t = t; notesRemoved++; }
}

// counters shared with the report
let rebuilt = 0, itemsAdded = 0, clozeRebuilt = 0, clozeUnmatched = 0;
const patched = [], patchMissed = [], patchedBlocks = [];
// ---------- 2. rebuild reorder / punctuate blocks from the rows ----------
if (!contentMode) {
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
      const next = title + '\n' + items.map((q, i2) => `${i2 + 1}) ${q}`).join('\n');
      if (next === String(entry.b.t)) return;
      itemsAdded += Math.max(0, items.length - have);
      entry.b.t = next;
      rebuilt++;
    });
  }
}

}
// ---------- 3. rebuild word-box (cloze) blocks from the rows ----------
if (!contentMode) {
for (const s of sheet) {
  const byPage = new Map();
  (s.blocks || []).forEach((b, i) => {
    if (!isWordBox(b.t)) return;
    const page = pageOf(b.h); if (!page) return;
    if (!byPage.has(page)) byPage.set(page, []);
    byPage.get(page).push(b);
  });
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
    const wordKey = b => { const m = String(b.t).match(/\[([^\]]*\|[^\]]*)\]/); return m ? m[1].split('|').map(norm).sort().join('|') : ''; };
    for (const b of list) {
      // pair the card with its own passage: the word list decides, and a used group is never reused
      let gi = -1;
      const w = wordKey(b);
      for (let i = 0; i < groups.length; i++) if (!used.has(i) && groups[i][0].o.map(norm).sort().join('|') === w) { gi = i; break; }
      if (gi < 0) for (let i = 0; i < groups.length; i++) if (!used.has(i)) { gi = i; break; }
      if (gi < 0) { clozeUnmatched++; continue; }
      used.add(gi);
      const mine = groups[gi];
      const printedPassage = String(b.t).split('\n').slice(1).join(' ').replace(/\[[^\]]*\]/, '');
      const printedGaps = countGaps(printedPassage);
      if (mine.length < printedGaps) continue;
      const rowPassage = mine.map(r => String(r.q)).join(' ');
      if (mine.length === printedGaps && printedPassage.length > rowPassage.length * 1.05) continue;  // the rows are thinner than the book page: keep the book's text
      const title = String(b.t).split('\n')[0].trim();
      let n = 0;
      const passage = mine.map(r => String(r.q).replace(/(_{3,}|\.{4,})/g, () => `(${++n}) .............`)).join(' ');
      const next = `${title}\n${passage}  [${mine[0].o.join(' | ')}]`;
      if (next !== String(b.t)) { b.t = next; clozeRebuilt++; }
    }
  }
}

}
// ---------- 4. card-text patches from the content side ----------
{
for (const pt of patchFiles) {
  if (contentMode && !isWordBox(pt.old_t)) continue;   // the sheet already carries the card text patches
  const page = String(pt.printed_page || pageOf(pt.h));
  const wantBox = isWordBox(pt.old_t);
  const taken = new Set(patchedBlocks);
  const candidates = [];
  for (const s2 of sheet) for (const b of (s2.blocks || [])) {
    if (pageOf(b.h) !== page) continue;
    if (taken.has(b)) continue;
    if (wantBox && !isWordBox(origText.get(b) || b.t)) continue;
    candidates.push(b);
  }
  // anchor on the patched text when it names the card (a patch whose old text was copied from
  // the neighbouring card still lands on the right one), otherwise anchor on the old text
  let best = null, bestScore = -1;
  const newBody = String(pt.t).replace(/^\s*Group \([A-C]\):\s*/i, '');
  for (const b of candidates) {
    const cur = String(b.t).replace(/^\s*Group \([A-C]\):\s*/i, '');
    const sc = Math.max(overlap(newBody, cur), overlap(pt.old_t, origText.get(b) || cur));
    if (sc > bestScore) { bestScore = sc; best = b; }
  }
  if (!best || bestScore < 0.45) { patchMissed.push(pt.id + ' (' + bestScore.toFixed(2) + ')'); continue; }
  best.t = pt.t;
  patchedBlocks.push(best);
  patched.push(pt.id);
}

}
// ---------- 0. attach the key to blocks by content ----------
// Ids drift whenever a card is dropped or rewritten, so each key is matched to the card whose text
// it actually belongs to: same kind of exercise, the passage's opening sentence counts double, and
// a tie goes to the card nearest the key's own id.
const cosine = (a, b) => { const A = toks(a), B = toks(b); let n = 0; for (const w of A) if (B.has(w)) n++; return n / Math.sqrt(Math.max(1, A.size) * Math.max(1, B.size)); };
const keyEntries = sheet.map(s => (s.blocks || []).map(() => null));
let keyMapped = 0, keyUnmapped = [];
for (const s of sheet) {
  const blocks = (s.blocks || []).map((b, i) => ({ i, text: String(b.t) }));
  const ids = Object.keys(keyFile).filter(id => String(id).split('.')[0] === String(s.n));
  const pairs = [];
  for (const id of ids) {
    const entries = keyFile[id];
    if (!Array.isArray(entries) || !entries.length) continue;
    const keyIdx = Number(String(id).split('.')[1]);
    const hasGap = entries.some(e => /_{3,}|\.{4,}/.test(String(e.q)) && Array.isArray(e.o) && e.o.length > 1);
    const allW = entries.every(e => e.k === 'w' && !Array.isArray(e.o));
    const isOrder = allW && entries.some(e => / \/ /.test(String(e.q)));
    const kindFilter = hasGap ? (t => isWordBox(t)) : allW ? (t => kindOf(t) === (isOrder ? 'order' : 'punct')) : (() => true);
    for (const bl of blocks) {
      if (!kindFilter(bl.text)) continue;
      let mx = 0;
      for (const e of entries) { const v = cosine(e.q, bl.text); if (v > mx) mx = v; }
      const first = cosine(entries[0].q, bl.text);
      pairs.push({ id, i: bl.i, sc: 2 * first + mx, dist: Math.abs(bl.i - keyIdx) });
    }
  }
  pairs.sort((a, b) => (b.sc - a.sc) || (a.dist - b.dist));
  const usedK = new Set(), usedB = new Set();
  for (const p of pairs) {
    if (p.sc < 0.4) continue;
    if (usedK.has(p.id) || usedB.has(p.i)) continue;
    usedK.add(p.id); usedB.add(p.i);
    keyEntries[s.n][p.i] = keyFile[p.id];
    keyMapped++;
  }
  // second pass: a key still unplaced goes to a card of the same shape whose gap count matches
  for (const id of ids) {
    if (usedK.has(id)) continue;
    const entries = keyFile[id];
    if (!Array.isArray(entries) || !entries.length) continue;
    const keyIdx = Number(String(id).split('.')[1]);
    const want = entries.filter(e => /_{3,}|\.{4,}/.test(String(e.q))).length;
    let best = null, bestSc = 0.3;
    for (const bl of blocks) {
      if (usedB.has(bl.i)) continue;
      if (!/\[[^\]]*\|[^\]]*\]/.test(bl.text)) continue;
      if (countGaps(String(bl.text).replace(/\[[^\]]*\]/, '')) !== want) continue;
      let sc = 0;
      for (const e of entries) { const v = cosine(e.q, bl.text); if (v > sc) sc = v; }
      sc += cosine(entries[0].q, bl.text);
      if (sc > bestSc) { bestSc = sc; best = bl; }
    }
    if (best) { usedK.add(id); usedB.add(best.i); keyEntries[s.n][best.i] = entries; keyMapped++; }
  }
  for (const id of ids) {
    if (usedK.has(id)) continue;
    const entries = keyFile[id];
    if (!Array.isArray(entries) || !entries.length) continue;
    const hasGap = entries.some(e => /_{3,}|\.{4,}/.test(String(e.q)) && Array.isArray(e.o) && e.o.length > 1);
    const allW = entries.every(e => e.k === 'w' && !Array.isArray(e.o));
    const isOrder = allW && entries.some(e => / \/ /.test(String(e.q)));
    let best = null, bestSc = 0.15;
    for (const bl of blocks) {
      if (usedB.has(bl.i)) continue;
      const kind = kindOf(bl.text);
      const okKind = hasGap ? /\[[^\]]*\|[^\]]*\]/.test(bl.text) : allW ? kind === (isOrder ? 'order' : 'punct') : true;
      if (!okKind) continue;
      let sc = 0;
      for (const e of entries) { const v = cosine(e.q, bl.text); if (v > sc) sc = v; }
      sc += cosine(entries[0].q, bl.text);
      if (sc > bestSc) { bestSc = sc; best = bl; }
    }
    if (best) { usedK.add(id); usedB.add(best.i); keyEntries[s.n][best.i] = entries; keyMapped++; }
  }
  for (const id of ids) if (!usedK.has(id)) keyUnmapped.push(id);
}

// ---------- 4b. a key of the wrong kind sits on a card of the wrong kind: move it to its own kind ----------
let keysMoved = 0;
for (const s of sheet) {
  const cards = (s.blocks || []).map((b, i) => ({ b, i, kind: kindOf(b.t), page: pageOf(b.h) }));
  for (const c of cards) {
    const e = keyEntries[s.n][c.i];
    if (!e || !e.length) continue;
    const keyKind = e.every(x => x.k === 'w' && !Array.isArray(x.o)) ? (e.some(x => / \/ /.test(String(x.q))) ? 'order' : 'punct') : null;
    if (!keyKind || c.kind === keyKind) continue;
    const target = cards.find(o => o !== c && o.kind === keyKind && o.page === c.page && !(keyEntries[s.n][o.i] || []).length);
    if (!target) continue;
    keyEntries[s.n][target.i] = e;
    keyEntries[s.n][c.i] = null;
    keysMoved++;
  }
}

// ---------- 4b2. a card line the rows do not support is put back to the rows' wording ----------
// printed 69 item 4 printed "We have a first lesson ... Monday." while the key, built from the page's
// rows, said "We have a test ... Monday.". The card and the key must print the same sentence.
const CARD_FIXES = [
  { page: '69', from: 'We have a first lesson', to: 'We have a test' },
  // printed 4: the warm-up box prints a second line under its question, "You are a ......",
  // which the card did not carry at all. The page is the authority; the blank stays a blank.
  { page: '4', from: "Do you know who I'm?", to: "Do you know who I'm?\nYou are a ......................" }
];
let cardFixes = 0;
for (const s of sheet) {
  for (const b of (s.blocks || [])) {
    const pg = pageOf(b.h); if (!pg) continue;
    for (const f of CARD_FIXES) {
      if (f.page !== pg) continue;
      if (String(b.t).includes(f.to)) continue;              // already applied, keep it idempotent
      if (String(b.t).includes(f.from)) { b.t = String(b.t).split(f.from).join(f.to); cardFixes++; }
    }
  }
}

// ---------- 4c. a reorder card is rebuilt from its own printed page's rows ----------
// the content side left some reorder cards holding a single stray item, or the exercise's own
// instruction line, with no key at all. The page's rows are the truth: same printed page,
// slash-separated, no options. Only a page with one reorder card is touched.
let reorderRebuilt = [];
for (const s of sheet) {
  const orderBlocks = (s.blocks || []).filter(b => kindOf(b.t) === 'order' && pageOf(b.h));
  const perPage = new Map();
  for (const b of orderBlocks) { const pg = pageOf(b.h); perPage.set(pg, (perPage.get(pg) || 0) + 1); }
  (s.blocks || []).forEach((b, i) => {
    if (kindOf(b.t) !== 'order') return;
    const page = pageOf(b.h); if (!page) return;
    if ((perPage.get(page) || 0) > 1) return;
    const seen = new Set();
    const items = rows
      .filter(r => rowPage(r) === page && !hasOpts(r) && isSlash(r.q))
      .map(r => ({ q: String(r.q).replace(/\s+/g, ' ').trim(), a: String(r.a || '').replace(/\s+/g, ' ').trim() }))
      .filter(x => { const k = norm(x.q); if (!k || seen.has(k)) return false; seen.add(k); return true; });
    if (items.length < 2) return;
    const cur = (keyEntries[s.n][i] || []).length;
    if (items.length <= cur) return;
    keyEntries[s.n][i] = items.map(x => ({ k: 'f', q: x.q, a: [x.a] }));
    reorderRebuilt.push(s.n + '.' + i + ' p' + page + ' ' + cur + '->' + items.length);
  });
}

// ---------- 4d. a key that belongs to no line of its card is rebuilt from the page's rows ----------
// content matching can slide a neighbouring exercise's entries onto a card (printed 68 card B held
// the reorder entries instead of its own three questions). If not one entry appears in the card
// text, and the page's rows answer at least two of the card's own lines, the rows win.
let keyRebuilt = [];
for (const s of sheet) {
  (s.blocks || []).forEach((b, i) => {
    const entries = keyEntries[s.n][i] || [];
    if (!entries.length) return;
    const page = pageOf(b.h); if (!page) return;
    const text = norm(b.t);
    const hit = entries.filter(e => text.includes(norm(e.q).slice(0, 40))).length;
    if (hit > 0) return;
    const items = String(b.t).split('\n').slice(1)
      .map(l => l.replace(/^\s*\d+[\)\.]\s*/, '').replace(/\[[^\]]*\]/g, '').trim())
      .filter(x => x.length > 8);
    if (items.length < 2) return;
    const built = [];
    for (const it of items) {
      const key = norm(it).slice(0, 40);
      const row = rows.find(r => rowPage(r) === page && !hasOpts(r) && r.a &&
        (norm(r.q) === norm(it) || norm(r.q).startsWith(key) || key.startsWith(norm(r.q).slice(0, 40))));
      if (row) built.push({ k: 'f', q: it, a: [String(row.a).replace(/\s+/g, ' ').trim()] });
    }
    if (built.length < 2) return;
    keyEntries[s.n][i] = built;
    keyRebuilt.push(s.n + '.' + i + ' p' + page + ' ' + entries.length + '->' + built.length);
  });
}

// ---------- 4e. a "choice" entry with no options is a free answer, not a choice ----------
// printed 69's punctuate entries were typed as multiple choice with an empty option list, so the
// interactive view drew nothing to answer and no key. With no options there is nothing to pick.
let kindFixed = 0;
for (const s of sheet) {
  (s.blocks || []).forEach((b, i) => {
    const entries = keyEntries[s.n][i] || [];
    entries.forEach(e => {
      if (e && e.k === 'm' && (!Array.isArray(e.o) || e.o.length === 0) && typeof e.a === 'string') {
        e.k = 'f'; e.a = [e.a]; delete e.o; kindFixed++;
      }
    });
  });
}

// ---------- 5. a punctuate or order card prints exactly the items its key holds ----------
let keyPrinted = 0, cardsWithoutKey = [];
for (const s of sheet) {
  (s.blocks || []).forEach((b, i) => {
    const kind = kindOf(b.t); if (!kind) return;
    const entries = keyEntries[s.n][i] || [];
    if (!entries.length) { cardsWithoutKey.push(s.n + '.' + i + ' p' + pageOf(b.h)); return; }
    const title = String(b.t).split('\n')[0].replace(/^\s*Group \([A-C]\):\s*/i, '').trim();
    const prefix = /^\s*Group \([A-C]\):/i.test(String(b.t)) ? String(b.t).match(/^\s*(Group \([A-C]\):)\s*/i)[1] + ' ' : '';
    const next = prefix + title + '\n' + entries.map((e, j) => `${j + 1}) ${String(e.q).replace(/^\s*\d+[\.\)]\s*/, '')}`).join('\n');
    if (next !== String(b.t)) { b.t = next; keyPrinted++; }
  });
}

// ---------- 6. group labels from the rows ----------
// a group label belongs to its own printed page only: the same sentence can appear on another page
const groupByPageRow = new Map();
for (const r of rows) {
  if (!r.group) continue;
  const pg = rowPage(r); if (!pg) continue;
  const k = norm(r.q); if (!k) continue;
  if (!groupByPageRow.has(pg)) groupByPageRow.set(pg, new Map());
  const m = groupByPageRow.get(pg);
  if (!m.has(k)) m.set(k, String(r.group));
}
const groupFor = (page, q) => { const m = groupByPageRow.get(String(page)); return m ? m.get(norm(q)) : undefined; };
let labelled = 0;
for (const s of sheet) {
  (s.blocks || []).forEach((b, i) => {
    const found = new Set();
    const page = pageOf(b.h);
    for (const e of (keyEntries[s.n][i] || [])) { const g = groupFor(page, e.q); if (g) found.add(g); }
    for (const line of String(b.t).split('\n')) {
      const m = line.match(/^\s*\d+[\)\.]\s*(.*)$/);
      if (m) { const g = groupFor(page, m[1]); if (g) found.add(g); }
    }
    const pref = String(b.t).match(/^\s*(Group \([A-C]\))\s*:/i);
    if (pref) found.add(pref[1].replace(/^group/i, 'Group'));
    if (found.size !== 1) {
      // no key on this card: read the label off the rows whose sentences sit in its text
      const flat = norm(String(b.t));
      const byText = new Set();
      for (const r of rows) if (r.group && rowPage(r) === String(page) && flat.includes(norm(r.q).slice(0, 40))) byText.add(String(r.group));
      if (byText.size === 1) found.add([...byText][0]);
    }
    if (found.size !== 1) return;
    const g = [...found][0];
    if (String(b.h).includes(g)) return;
    b.h = String(b.h).replace(/\s*·\s*Group \([A-C]\)\s*$/, '') + ' · ' + g;
    labelled++;
  });
}

// ---------- 6b. a title is only the printed page and the book's own heading ----------
const TITLE_NOTE = /\(\s*(?:headed|headed on the page|sic|note|our note|recorded|platform|not built|continues|printed)[^)]*\)/gi;
let titlesCleaned = 0;
for (const s of sheet) for (const b of (s.blocks || [])) {
  const before = String(b.h);
  const after = before.replace(TITLE_NOTE, '').replace(/\s{2,}/g, ' ').replace(/\s+·\s*$/, '').trim();
  if (after !== before) { b.h = after; titlesCleaned++; }
}

// the group label lives in the card title only, never at the start of the body
for (const s of sheet) for (const b of (s.blocks || [])) {
  const stripped = String(b.t).replace(/^\s*Group \([A-C]\):\s*/i, '');
  if (stripped !== String(b.t)) b.t = stripped;
}

// ---------- 7. drop duplicate cards, keeping each key with its own card ----------
let dropped = 0;
for (const s of sheet) {
  const seen = new Map();
  const keep = [], keepKey = [];
  (s.blocks || []).forEach((b, i) => {
    const k = norm(String(b.t).replace(/\n/g, ' '));
    if (seen.has(k)) { dropped++; return; }
    seen.set(k, i);
    keep.push(b); keepKey.push(keyEntries[s.n][i] || null);
  });
  s.blocks = keep;
  keyEntries[s.n] = keepKey;
}

const newAns = {};
for (const s of sheet) (s.blocks || []).forEach((b, i) => {
  const e = keyEntries[s.n][i];
  if (e) newAns[s.n + '.' + i] = e.map(x => ({ ...x, q: String(x.q).replace(/^\s*\d+[\.\)]\s*/, '') }));
});

// ---------- 7b. a gap question must not print the answer to its sibling ----------
// where one item's stem spells out another item's answer, the sibling's blank prints as dots,
// exactly as the page prints it.
let stemsMasked = 0;
for (const s of sheet) (s.blocks || []).forEach((b, i) => {
  const e = newAns[s.n + '.' + i];
  if (!e || e.length < 2) return;
  const box = String(b.t).match(/\[([^\]]*\|[^\]]*)\]/);
  if (!box) return;
  const words = box[1].split('|').map(x => x.trim().toLowerCase()).filter(Boolean);
  const answers = e.map(x => Array.isArray(x.o) && x.o.length ? String(x.o[x.a] || '').trim() : '').filter(Boolean);
  e.forEach((it, j) => {
    let q = String(it.q);
    for (const a of answers) {
      if (!a || a.length < 3) continue;
      if (String(it.o && it.o[it.a] || '').trim().toLowerCase() === a.toLowerCase()) continue;   // its own answer is not in its stem
      if (!words.includes(a.toLowerCase())) continue;
      const re = new RegExp('(^|[^A-Za-z])' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=[^A-Za-z]|$)', 'i');
      if (re.test(q)) { q = q.replace(re, (m0, pre) => pre + '…………'); stemsMasked++; }
    }
    if (q !== String(it.q)) it.q = q;
  });
});

// ---------- 8. report ----------
const blocks = sheet.reduce((a, x) => a + (x.blocks || []).length, 0);
const entries = Object.values(newAns).reduce((a, x) => a + x.length, 0);
const single = [];
for (const s of sheet) for (const b of (s.blocks || [])) {
  if (!kindOf(b.t)) continue;
  if (countItems(b.t) < 2) single.push(s.n + '.' + (s.blocks || []).indexOf(b));
}
const wbCheck = [];
let wbCards = 0;
for (const s of sheet) (s.blocks || []).forEach((b, i) => {
  if (!isWordBox(b.t)) return;
  wbCards++;
  const blanks = countGaps(String(b.t).replace(/\[[^\]]*\]/, ''));
  const qs = (newAns[s.n + '.' + i] || []).filter(e => /_{3,}|\\.{4,}/.test(String(e.q))).length;
  if (blanks !== qs) wbCheck.push({ id: s.n + '.' + i, page: pageOf(b.h), blanks, questions: qs });
});
console.log(JSON.stringify({
  blocks, keyedBlocks: Object.keys(newAns).length, entries,
  keyMapped, keyUnmapped,
  notesRemoved, bangFixed, itemsDeduped, rebuilt, itemsAdded, clozeRebuilt, clozeUnmatched,
  passagePatchesApplied: patched, passagePatchesMissed: patchMissed,
  keyPrinted, keysMoved, stemsMasked, reorderRebuilt, keyRebuilt, cardFixes, kindFixed, labelled, titlesCleaned, dropped,
  guardSingleItemBlocks: single.length, guardIds: single,
  wordBoxCards: wbCards, wordBoxMismatch: wbCheck.length, wordBoxMismatchDetail: wbCheck
}, null, 1));

if (write) {
  fs.writeFileSync(sheetPath, JSON.stringify(sheet));
  fs.writeFileSync(ansPath, JSON.stringify(newAns));
  console.log('written');
}
