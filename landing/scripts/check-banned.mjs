// Banned-pattern grep (09 §3 step 4, 12-HUMAN-COPY §3): the mechanical tells only.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const errors = [];
const values = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? values(v, `${p}${k}.`) : [[`${p}${k}`, String(v)]]));

const WORDS = /\b(elevate|seamless(ly)?|unleash|cutting-edge|next-gen|revolutioni[sz]e|supercharge|empower|synergy|effortless(ly)?|all-in-one|powerful|robust|streamline|unlock|game-changer|delightful|magic(al)?|everything in one place)\b/i;
const OPENERS = /^(Meet |Introducing |Say goodbye to |Imagine |Welcome to )/;
for (const l of ['en', 'bn']) {
  const json = JSON.parse(readFileSync(join(root, `src/i18n/${l}.json`), 'utf8'));
  for (const [k, v] of values(json)) {
    if (k.startsWith('_')) continue;
    const at = `${l}.json ${k}`;
    if (/[–—]/.test(v)) errors.push(`${at}: em/en dash`);
    if (/\s·\s|·/.test(v)) errors.push(`${at}: "·" separator`);
    if (/!/.test(v)) errors.push(`${at}: exclamation mark`);
    if (/\p{Extended_Pictographic}/u.test(v)) errors.push(`${at}: emoji`);
    if (WORDS.test(v)) errors.push(`${at}: banned word "${v.match(WORDS)[0]}"`);
    if (OPENERS.test(v)) errors.push(`${at}: banned opener`);
  }
}

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const f of walk(join(root, 'src')).filter((f) => /\.(astro|css|ts)$/.test(f))) {
  const s = readFileSync(f, 'utf8'), rel = f.slice(root.length);
  // rotation only for the ink stamp (an ink mark) and the 3D page/cover turns driven by GSAP
  for (const m of s.matchAll(/rotate\(|-rotate-|\brotate:\s*-?[1-9]/g)) {
    const line = s.slice(s.lastIndexOf('\n', m.index) + 1, s.indexOf('\n', m.index));
    if (!/stampc|summary::after|rotateY|rotateX/.test(line)) errors.push(`${rel}: rotation outside handwriting/ink: ${line.trim().slice(0, 80)}`);
  }
  if (/<h[1-3][^>]*>[^<]*<mark/.test(s)) errors.push(`${rel}: <mark> inside a heading`);
  for (const m of s.matchAll(/backdrop-filter/g)) {
    const line = s.slice(s.lastIndexOf('\n', m.index) + 1, s.indexOf('\n', m.index));
    if (!/\.hdr/.test(line)) errors.push(`${rel}: backdrop-filter outside the header`);
  }
  if (/text-transform:\s*uppercase|\buppercase\b(?=[^\n]*class)|font-mono|monospace/.test(s)) errors.push(`${rel}: uppercase/mono`);
  if (/\bbg-gradient-|from-(purple|blue|violet)/.test(s)) errors.push(`${rel}: gradient utility`);
}
errors.forEach((e) => console.error(e));
console.log(`check-banned: ${errors.length} problem(s). ${errors.length ? 'FAIL' : 'ok'}`);
process.exit(errors.length ? 1 : 0);
