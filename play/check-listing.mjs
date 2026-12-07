// Mağaza metinlerinin Google Play sınırlarına uyduğunu denetler: başlık ≤ 30, kısa açıklama ≤ 80, tam açıklama ≤ 4000, yenilikler ≤ 500 karakter.
// Kullanım: node play/check-listing.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const LIMITS = { TITLE: 30, SHORT: 80, FULL: 4000, NEW: 500 };
export const LANGS = ['tr', 'en', 'de', 'ku', 'zh', 'ru'];

export function parseListing(text) {
  const out = {};
  let cur = null;
  for (const line of String(text).split(/\r?\n/)) {
    const m = /^#(TITLE|SHORT|FULL|NEW)\s*$/.exec(line);
    if (m) { cur = m[1]; out[cur] = []; continue; }
    if (cur) out[cur].push(line);
  }
  for (const k of Object.keys(out)) out[k] = out[k].join('\n').trim();
  return out;
}

// Play karakter sayısı: Unicode kod noktaları (Çince karakterler 1 sayılır)
export const len = (s) => [...String(s)].length;

export function checkListing(parsed) {
  const problems = [];
  for (const k of Object.keys(LIMITS)) {
    if (!parsed[k]) problems.push(`${k} yok`);
    else if (len(parsed[k]) > LIMITS[k]) problems.push(`${k} ${len(parsed[k])} karakter (sınır ${LIMITS[k]})`);
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'listing');
  let bad = 0;
  for (const l of LANGS) {
    const p = parseListing(fs.readFileSync(path.join(dir, `${l}.txt`), 'utf8'));
    const pr = checkListing(p);
    console.log(`${l}: başlık ${len(p.TITLE)}/30, kısa ${len(p.SHORT)}/80, tam ${len(p.FULL)}/4000${pr.length ? '  ✗ ' + pr.join('; ') : '  ✓'}`);
    bad += pr.length;
  }
  process.exit(bad ? 1 : 0);
}
