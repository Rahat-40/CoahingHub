// Fails when a key exists in one language file and not the other (06 §7).
// BN drafts ([BN-REVIEW]) warn; with STRICT=1 or STRICT_I18N=1 they fail.
import { readFileSync } from 'node:fs';

const load = (l) => JSON.parse(readFileSync(new URL(`../src/i18n/${l}.json`, import.meta.url), 'utf8'));
const en = load('en'), bn = load('bn');
const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => {
  if (k.startsWith('_')) return [];
  const key = p ? `${p}.${k}` : k;
  return v && typeof v === 'object' ? [key, ...keys(v, key)] : [key];
});
const a = new Set(keys(en)), b = new Set(keys(bn));
const missBn = [...a].filter((k) => !b.has(k)), missEn = [...b].filter((k) => !a.has(k));
missBn.forEach((k) => console.error(`missing in bn.json: ${k}`));
missEn.forEach((k) => console.error(`missing in en.json: ${k}`));
const strict = process.env.STRICT_I18N === '1';
const review = JSON.stringify(bn).includes('[BN-REVIEW]');
if (review) console.warn(`${strict ? 'error' : 'warning'}: bn.json is still marked [BN-REVIEW] (${b.size} keys need a native speaker).`);
const fail = missBn.length + missEn.length > 0 || (strict && review);
console.log(`check-i18n: ${a.size} keys in en, ${b.size} in bn, ${missBn.length + missEn.length} missing. ${fail ? 'FAIL' : 'ok'}`);
process.exit(fail ? 1 : 0);
