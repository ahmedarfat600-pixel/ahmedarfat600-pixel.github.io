// Builds offline-manifest.json and offline-info.json from the live offline scope.
// The count and the total size come from the same pass over the same array, so they cannot disagree.
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SKIP_PAGES = new Set(['appauth.html', 'iphone.html']); // admin / device pages, not for pupils
const DIRS = ['assets', 'audio', 'words', 'peer-audio', 'videos', 'emoji', 'fonts', 'media', 'games', 'img'];

const urls = [];
function addFile(rel) {
  const abs = path.join(ROOT, rel);
  let st;
  try { st = fs.statSync(abs); } catch { return; }
  if (!st.isFile()) return;
  urls.push({ url: '/' + rel.split(path.sep).join('/'), size: st.size });
}
function walk(rel) {
  const abs = path.join(ROOT, rel);
  let ents;
  try { ents = fs.readdirSync(abs, { withFileTypes: true }); } catch { return; }
  for (const e of ents) {
    const r = path.join(rel, e.name);
    if (e.isDirectory()) walk(r); else addFile(r);
  }
}

for (const d of DIRS) walk(d);
for (const e of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if (!e.isFile()) continue;
  const n = e.name;
  if (/\.(json|png|webmanifest|html)$/.test(n)) {
    if (SKIP_PAGES.has(n) || /^ctl-.*\.html$/.test(n)) continue;
    if (n === 'offline-manifest.json' || n === 'offline-info.json') continue; // never list themselves
    if (/-ans\.json$/.test(n)) continue; // answer files stay out of the offline cache
    addFile(n);
  }
}

// dedupe, keep one entry per url
const seen = new Set();
const entries = [];
for (const x of urls) { if (seen.has(x.url)) continue; seen.add(x.url); entries.push(x); }
entries.sort((a, b) => (a.url < b.url ? -1 : a.url > b.url ? 1 : 0));

let total = 0;
for (const x of entries) total += x.size; // one pass, same array that is written

const manifest = { t: total, f: entries.map(x => [x.url, x.size]) };
fs.writeFileSync(path.join(ROOT, 'offline-manifest.json'), JSON.stringify(manifest));
fs.writeFileSync(path.join(ROOT, 'offline-info.json'), JSON.stringify({ total, count: entries.length }));

// self-check: the written file must agree with itself
const back = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-manifest.json'), 'utf8'));
const info = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-info.json'), 'utf8'));
const sum = back.f.reduce((a, x) => a + x[1], 0);
const ok = sum === back.t && back.t === info.total && back.f.length === info.count;
console.log(JSON.stringify({ entries: back.f.length, total_bytes: back.t, total_mb: +(back.t / 1048576).toFixed(2), info_count: info.count, sum_matches: sum === back.t, consistent: ok }));
