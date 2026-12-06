// Renders the 1200x630 OG images (06 §8): ruled paper, margin line, logo, the page H1 in Anek.
// Run after changing an H1: `node scripts/og.mjs` (writes public/og/<page>-<lang>.png, committed with the site).
import { chromium } from '@playwright/test';
import { readFileSync, mkdirSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const font = (p) => `data:font/woff2;base64,${readFileSync(new URL(`node_modules/${p}`, root)).toString('base64')}`;
const anek = font('@fontsource-variable/anek-latin/files/anek-latin-latin-standard-normal.woff2');
const anekBn = font('@fontsource-variable/anek-bangla/files/anek-bangla-bengali-wght-normal.woff2');
const h1 = { home: 'home.hero.h1', features: 'features.h1', pricing: 'pricing.h1', about: 'about.h1', contact: 'contact.h1', privacy: 'legal.privacy.h1', terms: 'legal.terms.h1', notFound: 'notFound.h1' };
const get = (o, k) => k.split('.').reduce((a, b) => a[b], o);
mkdirSync(new URL('public/og/', root), { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const l of ['en', 'bn']) {
  const d = JSON.parse(readFileSync(new URL(`src/i18n/${l}.json`, root), 'utf8'));
  for (const [page, key] of Object.entries(h1)) {
    await p.setContent(`<!doctype html><html lang="${l}"><style>
      @font-face{font-family:A;src:url(${anek})}@font-face{font-family:B;src:url(${anekBn})}
      body{margin:0;width:1200px;height:630px;background:#F7F8FA linear-gradient(to bottom,transparent 35px,#DCE4EE 35px) 0 0/100% 36px;position:relative;font-family:${l === 'bn' ? 'B' : 'A'},sans-serif;color:#0B1220}
      body::before{content:"";position:absolute;top:0;bottom:0;left:96px;width:2px;background:#F2A38F}
      .logo{position:absolute;left:140px;top:72px;display:flex;gap:16px;align-items:center;font:600 40px ${l === 'bn' ? 'B' : 'A'}}
      h1{position:absolute;left:140px;right:100px;bottom:110px;margin:0;font-size:${l === 'bn' ? 76 : 84}px;line-height:1.1;font-weight:700;letter-spacing:${l === 'bn' ? 0 : '-0.025em'};font-stretch:108%}
    </style><div class="logo"><svg width="52" height="52" viewBox="0 0 28 28"><rect width="28" height="28" rx="8" fill="#0E6B4F"/><rect x="8" y="8" width="12" height="2" rx="1" fill="#F7F8FA"/><rect x="8" y="13" width="12" height="2" rx="1" fill="#F7F8FA"/><path d="M8.5 19.2l2.2 2.1 4.6-4.6" stroke="#F7F8FA" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>${l === 'bn' ? 'কোচিংহাব' : 'CoachingHub'}</div><h1>${get(d, key)}</h1>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: new URL(`public/og/${page}-${l}.png`, root).pathname });
  }
}
await b.close();
console.log('og images written');
