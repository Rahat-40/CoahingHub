// QA screenshots of the production preview (replaces agent-browser): every page at 390 and 1440, EN and BN,
// plus the register story at fixed scroll steps (1440) and the reduced-motion home. Output: shots/
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
const base = process.argv[2] || 'http://127.0.0.1:4400';
const only = process.argv[3];
mkdirSync('shots', { recursive: true });
const pages = ['/', '/features/', '/pricing/', '/about/', '/contact/', '/privacy/', '/terms/', '/404'];
const b = await chromium.launch();
const shoot = async (name, url, w, opts = {}) => {
  const ctx = await b.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, reducedMotion: opts.rm ? 'reduce' : 'no-preference', hasTouch: w < 600 });
  const p = await ctx.newPage();
  await p.goto(base + url, { waitUntil: 'networkidle' });
  await p.waitForTimeout(2600);
  if (opts.steps) {
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (const s of opts.steps) {
      await p.evaluate((y) => window.scrollTo(0, y), Math.round(s * h));
      await p.waitForTimeout(1300);
      await p.screenshot({ path: `shots/${name}-${String(Math.round(s * 100)).padStart(3, '0')}.png` });
    }
  } else {
    if (opts.full) { // scroll through once so scroll-triggered entrances have played
      const h = await p.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += 500) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(250); }
      await p.waitForTimeout(2500); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(800);
    }
    await p.screenshot({ path: `shots/${name}.png`, fullPage: !!opts.full });
  }
  await ctx.close();
};
if (!only || only === 'pages') for (const l of ['', '/bn']) for (const u of pages) for (const w of [390, 1440]) {
  const url = l + (u === '/404' ? '/404' : u), n = `${l ? 'bn' : 'en'}${u.replace(/\//g, '_') || '_'}${w}`;
  await shoot(n, url === '/bn/404' ? '/bn/404/' : url, w, { full: true });
}
if (!only || only === 'story') {
  const steps = Array.from({ length: 20 }, (_, i) => i / 20);
  await shoot('story-en-1440', '/', 1440, { steps });
  await shoot('story-bn-1440', '/bn/', 1440, { steps: [0, 0.1, 0.2, 0.35, 0.5] });
}
if (!only || only === 'rm') { await shoot('rm-en-1440', '/', 1440, { rm: true, full: true }); await shoot('rm-en-390', '/', 390, { rm: true, full: true }); }
if (!only || only === 'mobile') await shoot('m-en-390', '/', 390, { full: true });
await b.close();
console.log('shots done');
