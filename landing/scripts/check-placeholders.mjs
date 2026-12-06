// Lists every [PLACEHOLDER] and `placeholder: true` entry (06 §9).
// With STRICT=1 (npm run build:release) it fails while any remain, unless ALLOW_PLACEHOLDERS=1.
import { readFileSync } from 'node:fs';

const files = ['src/i18n/en.json', 'src/i18n/bn.json', 'src/content/site.ts'];
const found = new Map();
for (const f of files) {
  const text = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  text.split('\n').forEach((line, i) => {
    if (line.trim().startsWith('//')) return;
    for (const m of line.matchAll(/\[([A-Z0-9][A-Z0-9 ]*)\]/g)) {
      const k = m[0];
      if (!found.has(k)) found.set(k, []);
      found.get(k).push(`${f}:${i + 1}`);
    }
    if (/placeholder:\s*true/.test(line)) {
      const k = 'placeholder: true';
      if (!found.has(k)) found.set(k, []);
      found.get(k).push(`${f}:${i + 1}`);
    }
  });
}
for (const [k, where] of found) console.log(`${k.padEnd(26)} ${where.length}x  ${where.slice(0, 3).join(', ')}${where.length > 3 ? ' …' : ''}`);
const strict = process.env.STRICT === '1';
const allow = process.env.ALLOW_PLACEHOLDERS === '1';
const fail = strict && !allow && found.size > 0;
console.log(`check-placeholders: ${found.size} distinct placeholders. ${fail ? 'FAIL (release build refused; set ALLOW_PLACEHOLDERS=1 to override)' : 'ok'}`);
process.exit(fail ? 1 : 0);
