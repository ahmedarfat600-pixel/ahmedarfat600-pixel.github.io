#!/usr/bin/env node
/* Verify every direct edit to the built bundle is still in place.
   Usage: node patches/check-patches.mjs [--served https://host]
   Exits 1 and prints FAIL lines when a patch is missing, doubled, or its target vanished. */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..');
const spec = JSON.parse(readFileSync(resolve(here, 'bundle-patches.json'), 'utf8'));
const servedArg = process.argv.indexOf('--served');
const served = servedArg > 0 ? process.argv[servedArg + 1] : null;

function count(hay, needle) {
  let n = 0, i = 0;
  while ((i = hay.indexOf(needle, i)) !== -1) { n++; i += needle.length; }
  return n;
}

let failed = 0;
for (const p of spec.patches) {
  let text;
  if (served) {
    const url = served.replace(/\/$/, '') + '/' + p.file;
    const res = await fetch(url, { cache: 'reload' });
    if (!res.ok) { console.log(`FAIL ${p.id}: cannot fetch ${url} (${res.status})`); failed++; continue; }
    text = await res.text();
  } else {
    text = readFileSync(resolve(repo, p.file), 'utf8');
  }
  const where = served || 'repo';
  const before = count(text, p.before);
  const after = count(text, p.after);
  if (after === 0 && before === 0) {
    const m = p.marker ? count(text, p.marker) : 0;
    const why = m > 1 ? `the patched fragment appears ${m}x - applied twice or duplicated, stop`
              : m === 1 ? 'the patched fragment is there but the full target text is not - the bundle changed around it, stop'
              : 'target text not found at all - the bundle changed, stop and re-derive the patch';
    console.log(`FAIL ${p.id} [${where}]: ${why}`);
    failed++;
  } else if (after === 0) {
    console.log(`FAIL ${p.id} [${where}]: patch is missing (found the original text ${before}x) - re-apply it before shipping`);
    failed++;
  } else if (after > 1) {
    console.log(`FAIL ${p.id} [${where}]: patch appears ${after}x - applied twice, stop and inspect`);
    failed++;
  } else if (before > 0) {
    console.log(`FAIL ${p.id} [${where}]: both original and patched text present - inconsistent file, stop`);
    failed++;
  } else {
    console.log(`ok   ${p.id} [${where}]`);
  }
  if (!served && p.sha256_after) {
    const sha = createHash('sha256').update(readFileSync(resolve(repo, p.file))).digest('hex');
    if (sha !== p.sha256_after) console.log(`note ${p.id}: file hash differs from the recorded one (${sha.slice(0,12)} vs ${p.sha256_after.slice(0,12)}) - fine if you made a newer change, but update the record`);
  }
}
if (failed) { console.log(`\n${failed} bundle patch check(s) FAILED`); process.exit(1); }
console.log('\nall bundle patches present');
