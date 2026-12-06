// Rough CLS and LCP element check on the production preview (unthrottled Chromium; not a Lighthouse run).
import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const [url, w] of [['/', 1440], ['/', 390], ['/bn/', 390], ['/bn/', 1440]]) {
  const p = await b.newPage({ viewport: { width: w, height: w < 600 ? 844 : 900 } });
  await p.addInitScript(() => {
    window.__cls = 0; window.__lcp = null;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { const e = l.getEntries().at(-1); window.__lcp = { t: Math.round(e.startTime), el: e.element?.tagName + (e.element?.id ? '#' + e.element.id : '') + ' ' + (e.element?.textContent || '').slice(0, 40), size: e.size }; }).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  await p.goto('http://127.0.0.1:4400' + url, { waitUntil: 'networkidle' });
  await p.waitForTimeout(3000);
  console.log(url, w, JSON.stringify(await p.evaluate(() => ({ cls: +window.__cls.toFixed(4), lcp: window.__lcp }))));
  await p.close();
}
await b.close();
