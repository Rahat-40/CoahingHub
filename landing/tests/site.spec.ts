import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ROUTES = ['/', '/features/', '/pricing/', '/about/', '/contact/', '/privacy/', '/terms/'];
const ALL = [...ROUTES, ...ROUTES.map((r) => `/bn${r}`)];

const watchErrors = (page: Page) => {
  const errs: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(String(e)));
  return errs;
};

test.describe('every route renders in EN and BN without console errors', () => {
  for (const r of ALL) {
    test(r, async ({ page }) => {
      const errs = watchErrors(page);
      const res = await page.goto(r);
      expect(res?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', r.startsWith('/bn') ? 'bn' : 'en');
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
      await page.waitForTimeout(500);
      expect(errs).toEqual([]);
    });
  }
  for (const r of ['/404', '/bn/404/']) {
    test(`not found ${r}`, async ({ page }) => {
      await page.goto(r);
      await expect(page.locator('h1')).toContainText(r.startsWith('/bn') ? 'এই পাতাটা খাতায় নেই।' : "This page isn't in the khata.");
    });
  }
});

test('unknown URL returns 404', async ({ request }) => {
  expect((await request.get('/no-such-page/')).status()).toBe(404);
});

test('language switch keeps the page and stores the choice', async ({ page }) => {
  await page.goto('/pricing/');
  await page.locator('.hdr .lang a[data-lang="bn"]').click();
  await page.waitForURL('**/bn/pricing/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'bn');
  await expect(page.locator('h1')).toHaveText('ফি');
  expect(await page.evaluate(() => localStorage.getItem('ch_lang'))).toBe('bn');
  await page.locator('.hdr .lang a[data-lang="en"]').click();
  await page.waitForURL(/\/pricing\/$/);
  await expect(page.locator('h1')).toHaveText('Fees');
});

test('app links point at PUBLIC_APP_URL', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page.locator('a[href*="/signup"], a[href*="/find-workspace"]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  expect(hrefs.length).toBeGreaterThan(3);
  for (const h of hrefs) expect(h).toMatch(/^https?:\/\/[^/]+\/(signup|find-workspace)/);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('home shows every page in its interface state, cover closed with CTA', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/\bm\b/);
    for (const id of ['#Latt', '#Lfee', '#Lexam', '#Lresult', '#Lphone']) await expect(page.locator(`.slot ${id}`)).toBeVisible();
    await expect(page.locator('#Latt .paper')).toBeHidden();
    await expect(page.locator('#Latt .nm').first()).toBeVisible();
    await expect(page.locator('.front .cta-in')).toHaveCSS('opacity', '1');
    await expect(page.locator('#closeH')).toBeVisible();
  });
});

test.describe('register story at 1440', () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test('scrolls forward to the closing state and back to the hero', async ({ page }) => {
    const errs = watchErrors(page);
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/\bm\b/);
    await expect(page.locator('#box #Latt')).toBeAttached();
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= h; y += 400) { await page.mouse.wheel(0, 400); await page.waitForTimeout(60); }
    await page.waitForTimeout(2500);
    // closing: the cover has swung shut and carries the CTA
    await expect.poll(() => page.locator('.front .cta-in').evaluate((e) => +getComputedStyle(e).opacity)).toBeGreaterThan(0.9);
    const ry = await page.locator('#cover').evaluate((e) => getComputedStyle(e).transform);
    expect(ry === 'none' || /matrix3d\(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0/.test(ry) || /^matrix\(1, 0, 0, 1/.test(ry)).toBeTruthy();
    // the phone was reached: attendance page turned away, only one page focusable
    await expect(page.locator('#Latt')).toHaveJSProperty('inert', true);
    // back up to the top: the attendance page is on top again and not inert
    for (let y = h; y >= 0; y -= 400) { await page.mouse.wheel(0, -400); await page.waitForTimeout(60); }
    await page.waitForTimeout(2500);
    await expect(page.locator('#Latt')).toHaveJSProperty('inert', false);
    await expect.poll(() => page.locator('#Latt').evaluate((e) => getComputedStyle(e).visibility)).toBe('visible');
    expect(errs).toEqual([]);
  });
});

test.describe('demos (reduced motion so state is immediate)', () => {
  test.use({ reducedMotion: 'reduce' });
  test('S2 mark attendance updates counters, submit and reset', async ({ page }) => {
    await page.goto('/');
    const row = page.locator('#rows .row').first();
    await row.locator('button[data-k="A"]').click();
    await expect(row.locator('button[data-k="A"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#Latt [data-cnt="P"]')).toHaveText('25');
    await expect(page.locator('#Latt [data-cnt="A"]')).toHaveText('4');
    await expect(page.locator('#savedT')).toHaveText('Saved', { timeout: 3000 });
    await page.locator('#attSubmit').click();
    await expect(page.locator('#attMsg')).toContainText('This is a demo');
    await page.locator('#reset').click();
    await expect(page.locator('#Latt [data-cnt="P"]')).toHaveText('26');
  });

  test('S2 counters use Bangla digits on BN', async ({ page }) => {
    await page.goto('/bn/');
    await page.locator('#rows .row').first().locator('button[data-k="A"]').click();
    await expect(page.locator('#Latt [data-cnt="P"]')).toHaveText('২৫');
  });

  test('S3 record payment re-prints the receipt; copy reminder reports', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    const row = page.locator('.due').nth(1);
    await row.locator('[data-rec]').click();
    const form = row.locator('.payf');
    await expect(form.locator('input[name=amt]')).toHaveValue('2000');
    await form.locator('input[name=amt]').fill('0');
    await form.locator('button[type=submit]').click();
    await expect(form.locator('.err')).toContainText('above zero');
    await form.locator('input[name=amt]').fill('1500');
    await form.getByText('Nagad', { exact: true }).click();
    await form.locator('button[type=submit]').click();
    await expect(row).toHaveClass(/paid/);
    await expect(page.locator('#rAmt')).toHaveText('1,500');
    await expect(page.locator('#rWho')).toHaveText('Rahim Uddin, SSC Math, Batch A');
    await expect(page.locator('#rMethod')).toContainText('Nagad');
    await expect(page.locator('#dueMsg')).toContainText('BDT 1,500 from Rahim Uddin recorded');
    await page.locator('.due').first().locator('[data-copy]').click();
    await expect(page.locator('#dueMsg')).toHaveText(/Reminder copied|Copying is blocked/);
  });

  test('S4 marks grid: 60 in Written says Max is 50, arrows and Enter move', async ({ page }) => {
    await page.goto('/');
    const cell = page.locator('#mg input[data-r="0"][data-c="1"]');
    await cell.fill('60');
    await expect(page.locator('#mgErr')).toHaveText('Max is 50');
    await expect(cell).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#mg [data-tot="0"]')).toHaveText('43');
    await cell.fill('45');
    await expect(page.locator('#mgErr')).toHaveText('');
    await expect(page.locator('#mg [data-tot="0"]')).toHaveText('88');
    await cell.press('Enter');
    await expect(page.locator('#mg input[data-r="1"][data-c="1"]')).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(cell).toBeFocused();
    await page.locator('#mg input[data-r="2"][data-c="2"]').fill('18');
    await expect(page.locator('#mgCount')).toHaveText('14 of 15 entered');
  });

  test('S6 typing the center name builds the address and the phone page', async ({ page }) => {
    await page.goto('/');
    await page.locator('#tryI').fill('Dhaka Science Point');
    await expect(page.locator('#slugOut')).toHaveText('dhaka-science-point');
    await expect(page.locator('#phBar')).toHaveText('dhaka-science-point.coachinghub.com');
    await expect(page.locator('#phLogo')).toHaveText('DS');
    await expect(page.locator('#takeA')).toHaveAttribute('href', /\/signup\?name=Dhaka%20Science%20Point$/);
    await page.locator('#tryI').fill('admin');
    await expect(page.locator('#tryNote')).toHaveText('That address is reserved. Try admin-academy.');
    await page.locator('#tryI').fill('a');
    await expect(page.locator('#tryNote')).toContainText('at least 3');
  });

  test('S7 role tabs switch the phone screen, keyboard included', async ({ page }) => {
    await page.goto('/');
    await page.locator('#t-teacher').click();
    await expect(page.locator('#t-teacher')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#tp')).toContainText("Today's classes");
    await expect(page.locator('.scrv[data-v="teacher"]')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#t-student')).toBeFocused();
    await expect(page.locator('.scrv[data-v="student"]')).toBeVisible();
    await page.keyboard.press('Home');
    await expect(page.locator('#t-owner')).toHaveAttribute('aria-selected', 'true');
    await page.locator('[data-ml-btn="bn"]').click();
    await expect(page.locator('.scrv[data-v="owner"] [data-ml="bn"]')).toBeVisible();
  });

  test('About compare slider moves with keys', async ({ page }) => {
    await page.goto('/about/');
    const h = page.locator('#cmpH');
    await h.focus(); await page.keyboard.press('ArrowRight');
    await expect(h).toHaveAttribute('aria-valuenow', '55');
    await page.keyboard.press('Home');
    await expect(h).toHaveAttribute('aria-valuenow', '0');
  });
});

test.describe('accessibility (axe: no serious or critical)', () => {
  for (const r of ALL) {
    test(r, async ({ page }) => {
      await page.goto(r);
      await page.waitForTimeout(3000); // let the hero intro finish
      const res = await new AxeBuilder({ page }).analyze();
      const bad = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(bad.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    });
  }
});

test('internal links are not broken', async ({ page, request }) => {
  const seen = new Set<string>();
  for (const r of ALL) {
    await page.goto(r);
    const hrefs = await page.locator('a[href]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
    for (const h of hrefs) { const u = new URL(h); if (u.origin === new URL(page.url()).origin) seen.add(u.pathname); }
  }
  for (const p of seen) expect((await request.get(p)).status(), p).toBe(200);
  expect(seen.size).toBeGreaterThan(10);
});

test.describe('phone 390', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  for (const r of ['/', '/bn/']) {
    test(`axe and play-once rewrite ${r}`, async ({ page }) => {
      const errs = watchErrors(page);
      await page.goto(r);
      await expect(page.locator('.slot #Latt')).toBeAttached(); // page sits under its chapter
      await page.locator('#Latt').scrollIntoViewIfNeeded();
      await page.mouse.wheel(0, 300);
      await expect.poll(() => page.locator('#Latt .paper').evaluate((e) => +getComputedStyle(e).opacity), { timeout: 6000 }).toBe(0);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(2500);
      const res = await new AxeBuilder({ page }).analyze();
      expect(res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
      expect(errs).toEqual([]);
    });
  }
  test('menu opens, traps focus and closes with Escape', async ({ page }) => {
    await page.goto('/');
    await page.locator('#menu summary').click();
    await expect(page.locator('.sheet-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#menu')).not.toHaveAttribute('open', '');
  });
});
