// Builds offline-manifest.json and offline-info.json from the live offline scope.
// One pass: the list, the count and the byte total all come from the same walk, so they
// cannot disagree. Sources of truth: sw.js (shell + per-grade data + shared data),
// audio-list.json and words-list.json. Sizes are read from the files on disk.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const sw = read('sw.js');
const grab = (name, re) => {
  const m = sw.match(re);
  if (!m) throw new Error(`${name} not found in sw.js`);
  return m[1];
};
const core = JSON.parse(grab('CORE', /const CORE=\[([\s\S]*?)\];/));
const gdRaw = grab('GRADEDATA', /const GRADEDATA=\{([\s\S]*?)\};/);
const gradedata = JSON.parse('{' + gdRaw.replace(/([A-Za-z0-9_]+):/g, '"$1":') + '}');
const shared = JSON.parse(grab('SHARED', /const SHARED=\[([\s\S]*?)\];/));

const audio = JSON.parse(read('audio-list.json')).map((u) => '/audio/' + u);
const words = JSON.parse(read('words-list.json')).map((w) => '/words/' + w + '.mp3');

const seen = new Set();
const files = [];
const add = (p) => {
  const key = p === '/' ? '/index.html' : p;
  if (seen.has(key)) return;
  const rel = key.replace(/^\//, '');
  if (!fs.existsSync(path.join(root, rel))) return;
  seen.add(key);
  files.push([key, fs.statSync(path.join(root, rel)).size]);
};

[...core, ...shared, ...Object.values(gradedata).flat(), ...audio, ...words].forEach(add);

files.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
const total = files.reduce((t, f) => t + f[1], 0);

fs.writeFileSync(path.join(root, 'offline-manifest.json'), JSON.stringify({ t: total, f: files }));
fs.writeFileSync(path.join(root, 'offline-info.json'), JSON.stringify({ total, count: files.length }));
console.log(JSON.stringify({ count: files.length, total, mb: +(total / 1048576).toFixed(2) }));
