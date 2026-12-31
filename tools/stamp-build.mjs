#!/usr/bin/env node
/* Every local script and stylesheet reference gets ?v=<build from version.json>.
   Run: node tools/stamp-build.mjs [--check]
   Without --check it rewrites the entry pages in place. With --check it exits 1 and
   lists the references whose ?v= does not match the build, so a commit can refuse. */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const check = process.argv.includes('--check');
const build = String(JSON.parse(readFileSync('version.json', 'utf8')).build);
const pages = readdirSync('.').filter(f => f.endsWith('.html'))
  .concat(readdirSync('games', { withFileTypes: true }).filter(d => d.isDirectory())
    .map(d => `games/${d.name}/index.html`).filter(f => { try { readFileSync(f); return true; } catch (e) { return false; } }));
const RE = /((?:src|href)\s*=\s*["'])((?!https?:|\/\/|data:|mailto:|#)[^"'?#]*\.(?:js|css))(?:\?v=([^"'&]*))?(["'])/g;
let changed = [], stale = [];
for (const p of pages) {
  const src = readFileSync(p, 'utf8');
  const out = src.replace(RE, (m, a, path, v, b) => {
    if (v !== build) { (check ? stale : changed).push(`${p}: ${path} (v=${v ?? 'none'})`); return `${a}${path}?v=${build}${b}`; }
    return m;
  });
  if (!check && out !== src) writeFileSync(p, out);
}
if (check) {
  if (stale.length) { console.error(`build ${build}: ${stale.length} reference(s) still on an older version:\n` + stale.join('\n')); process.exit(1); }
  console.log(`build ${build}: every local script/stylesheet reference matches`);
} else {
  console.log(`build ${build}: stamped ${changed.length} reference(s) across ${pages.length} pages`);
}
