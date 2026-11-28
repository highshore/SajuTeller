// End-to-end check for Cycle 3 free vs paid (REQ-18) and the lucky route (REQ-19).
// Renders the real Today's fortune and /pricing routes; Supabase is mocked, nothing is charged or stored remotely.
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const server = await createServer({ server: { host: '127.0.0.1', port: 5187 } });
await server.listen();
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] });
const out = '/tmp/saju-offers-qa';
await mkdir(out, { recursive: true });
const base = 'http://127.0.0.1:5187';

try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/https:\/\/(fonts\.|images\.)/, r => r.abort());
  await page.route('https://jbwuefecydjkieplftia.supabase.co/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  const noOverflow = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'document overflow');

  // A remembered profile pre-fills the form; the reading appears after the short generation wait.
  await page.addInitScript(() => localStorage.setItem('st.todayFortune.profile', JSON.stringify({ name: 'QA', birthDate: '1999-03-14', birthTime: '', birthTimeUnknown: true })));
  await page.goto(base + '/today-fortune', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Show today’s fortune' }).click();
  await page.locator('[data-lock="report"]').waitFor({ timeout: 15000 });

  // [AC-19c] The free lucky route names a direction and one public place with a maps link.
  const route = page.locator('[data-direction]');
  await route.waitFor();
  assert.match(await route.getByRole('heading').innerText(), /^Today, luck lies to the (North|East|South|West)$/);
  const place = route.locator('a[href^="https://www.google.com/maps/search/"]');
  assert.equal(await place.count(), 1);
  assert.equal(await page.getByText(/coupon|% off/i).count(), 0, 'no partner offers before a real partner exists');
  await page.screenshot({ path: out + '/lucky-route.jpg', fullPage: true, type: 'jpeg', quality: 55 });

  // [AC-18a] [AC-18b] Both locks name their price; locked content is hidden from assistive tech and not focusable.
  const report = page.locator('[data-lock="report"]');
  const pass = page.locator('[data-lock="travelPass"]');
  assert.equal(await report.getAttribute('data-state'), 'closed');
  assert.ok((await report.getByRole('button').innerText()).includes('₩4,900'));
  assert.ok((await pass.getByRole('button').innerText()).includes('₩9,900'));
  const hidden = report.locator('.content');
  assert.equal(await hidden.getAttribute('aria-hidden'), 'true');
  assert.equal(await hidden.evaluate(el => el.inert), true);
  assert.equal(await report.getByText('Work', { exact: true }).isVisible(), true, 'blurred preview still renders under the cover');

  // [AC-18b] Unlock says payments are not live first, never asks for card details, then opens a labelled preview.
  await report.getByRole('button', { name: /Unlock for/ }).click();
  await report.getByText('Payments aren’t live yet. While SajuTeller is in preview, this opens without charge.').waitFor();
  assert.equal(await page.locator('input[autocomplete^="cc-"], input[name*="card" i]').count(), 0);
  await page.screenshot({ path: out + '/lock-notice.jpg' });
  await report.getByRole('button', { name: 'Not now' }).click();
  assert.equal(await report.getAttribute('data-state'), 'closed');
  await report.getByRole('button', { name: /Unlock for/ }).click();
  await report.getByRole('button', { name: 'Open the preview' }).click();
  assert.equal(await report.getAttribute('data-state'), 'open');
  await report.getByText('Full reading: preview, no charge').waitFor();
  assert.equal(await report.locator('[aria-hidden="true"].content').count(), 0);
  await noOverflow();
  await page.screenshot({ path: out + '/full-reading-preview.jpg', fullPage: true, type: 'jpeg', quality: 55 });

  // [AC-18c] /pricing lists free and paid for every feature with the same prices, and fits the mobile column.
  await page.goto(base + '/pricing', { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Try it free. Pay for depth and for people.' }).waitFor();
  const rows = page.locator('li[data-offer]');
  assert.ok(await rows.count() >= 6);
  for (let i = 0; i < await rows.count(); i++) {
    assert.ok(await rows.nth(i).getByText('Free', { exact: true }).isVisible());
    assert.ok(await rows.nth(i).getByText('Paid', { exact: true }).isVisible());
  }
  assert.ok((await page.locator('li[data-offer="report"]').first().innerText()).includes('₩4,900'));
  assert.ok((await page.locator('li[data-offer="travelPass"]').innerText()).includes('₩9,900'));
  await noOverflow();
  await page.screenshot({ path: out + '/pricing.jpg', fullPage: true, type: 'jpeg', quality: 55 });

  for (const name of ['lucky-route', 'lock-notice', 'full-reading-preview', 'pricing']) {
    const { readFileSync } = await import('node:fs');
    const b64 = readFileSync(`${out}/${name}.jpg`).toString('base64');
    for (let i = 0; i * 4000 < b64.length; i++) console.log(`QA-SHOT ${name} ${i} ${b64.slice(i * 4000, (i + 1) * 4000)}`);
  }
  assert.deepEqual(errors, []);
  console.log('Offers check passed');
} finally {
  await browser.close();
  await server.close();
}
