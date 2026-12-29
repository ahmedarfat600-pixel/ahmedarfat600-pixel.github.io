// Guard against drift between the static boot shell in index.html and the tiles
// the app itself renders on the home screen.
//
// The shell is plain HTML so a cold load shows the title and the grade tiles
// before the 1.2 MB bundle finishes downloading. That makes the shell a second
// copy of a list the app owns, which is exactly the kind of copy that silently
// goes stale. This script compares them and exits non-zero when they differ, so
// the mismatch shows up as a failed check instead of a pupil watching the home
// change its mind.
//
// Invariant: the shell must contain the app's tiles from the first one through
// the last grade tile (label ending in "إعدادي" or "ابتدائي"), in the same order,
// with the same label, subtitle, colour class and href. When a new grade is
// added to the app's home, it must be added to the shell in the same commit.
//
// Run: node scripts/check-boot-shell.mjs

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = join(root, 'index.html');
const html = readFileSync(indexPath, 'utf8');

function fail(lines) {
  console.error('BOOT SHELL DRIFT\n' + lines.join('\n'));
  process.exit(1);
}

// ---- the shell, as written in index.html -------------------------------
const shellStart = html.indexOf('id="fd-boot"');
if (shellStart < 0) fail(['index.html no longer has the boot shell (#fd-boot).',
  'If the shell was removed on purpose, delete this check in the same commit.']);

const tilesOpen = html.indexOf('<div class="hub-tiles">', shellStart);
if (tilesOpen < 0) fail(['the boot shell has no <div class="hub-tiles"> block.']);
const tilesClose = html.indexOf('</div>', tilesOpen);
const shellBlock = html.slice(tilesOpen, tilesClose);

const anchor = /<a class="hub-tile ([^"]*)" href="([^"]*)"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/a>/g;
const shellTiles = [];
for (const m of shellBlock.matchAll(anchor)) {
  shellTiles.push({ cls: m[1].trim(), href: m[2], label: m[3].trim(), sub: m[4].trim() });
}
if (!shellTiles.length) fail(['the boot shell\'s hub-tiles block has no tiles the check can read.',
  'The anchors must keep the shape <a class="hub-tile X" href="Y"><strong>label</strong><span>sub</span></a>.']);

// ---- the app's own home tiles, read from the bundle it ships -----------
const srcMatch = html.match(/src="\/(assets\/main-[^"]+\.js)"/);
if (!srcMatch) fail(['index.html does not reference an assets/main-*.js bundle.']);
const bundlePath = join(root, srcMatch[1]);
if (!existsSync(bundlePath)) fail([`index.html references ${srcMatch[1]} but the file is not in the repo.`]);
const bundle = readFileSync(bundlePath, 'utf8');

const appStart = bundle.indexOf('className:"hub-tiles"');
if (appStart < 0) fail([`could not find the home tile list in ${srcMatch[1]}.`,
  'The bundle may have been rebuilt with different minification: re-check the extractor before trusting this.']);
const appBlock = bundle.slice(appStart, appStart + 8000);

const appTile = /(?:to|href):"([^"]+)",className:"hub-tile ([a-z\- ]+)",children:\[e\.jsx\("strong",\{children:(\[[^\]]*\]|"[^"]*")\}\),e\.jsx\("span",\{children:"([^"]*)"\}\)/g;
const appTiles = [];
for (const m of appBlock.matchAll(appTile)) {
  let label = m[3];
  if (label.startsWith('[')) {
    // ["أولى إعدادي",o==="prep1"?" (سنتك)":""] -> the first string is the label,
    // the conditional appends the pupil's own grade marker.
    const first = label.match(/^\["([^"]*)"/);
    label = first ? first[1] : label;
  } else {
    label = label.replace(/^"|"$/g, '');
  }
  appTiles.push({ cls: m[2].trim(), href: m[1], label: label.trim(), sub: m[4].trim() });
}
if (!appTiles.length) fail([`could not read the home tiles out of ${srcMatch[1]}.`,
  'The extractor and the bundle have diverged; fix the extractor, do not skip the check.']);

// ---- compare through the last grade tile ------------------------------
const isGrade = (t) => /(إعدادي|ابتدائي)\s*$/.test(t.label);
let lastGrade = -1;
appTiles.forEach((t, i) => { if (isGrade(t)) lastGrade = i; });
if (lastGrade < 0) fail(['the app\'s home has no grade tiles any more, so the shell\'s invariant no longer means anything.']);

const expected = appTiles.slice(0, lastGrade + 1);

// the app's own router renders hash hrefs (#/prep1); the shell writes them the
// same way, so drop a leading # before comparing.
const norm = (t) => `${t.label} | ${t.sub} | ${t.href.replace(/^#/, '')} | hub-tile ${t.cls}`;
const want = expected.map(norm);
const got = shellTiles.map(norm);

if (JSON.stringify(want) !== JSON.stringify(got)) {
  const lines = ['The boot shell in index.html and the app\'s home tiles disagree.', '', 'app renders:'];
  want.forEach((l) => lines.push('  ' + l));
  lines.push('', 'shell shows:');
  got.forEach((l) => lines.push('  ' + l));
  lines.push('', 'Fix: make the shell\'s tiles match the app\'s, in the same commit as the app change.');
  fail(lines);
}

console.log(`boot shell matches the app: ${got.length} tile(s), through the last grade tile ("${expected[expected.length - 1].label}").`);
