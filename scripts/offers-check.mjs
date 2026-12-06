// End-to-end check for Cycle 3 free vs paid (REQ-18) and the lucky route (REQ-19).
// Renders the real Today's fortune and /pricing routes; Supabase is mocked, nothing is charged or stored remotely.
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const server = await createServer({ server: { host: '127.0.0.1', port: 5187 } });
// A sample studio with one first-timer session (30 min, ₩25,000) and one longer session, plus its reader.
const studio = { id: '22222222-2222-4222-8222-222222222222', slug: 'qa-first-timer', name: 'Moon Gate Saju', name_ko: '문게이트 사주', latitude: 37.575, longitude: 126.983,
  tagline: 'A gentle first reading', description: 'A second-floor room above a tea shop, set up for first-timers.', neighborhood: 'Insadong', district: 'Jongno-gu', city: 'Seoul',
  address_line1: 'Illustrative location', phone: null, email: null, website: null, nearest_station: 'Anguk', station_walk_minutes: 4, base_price: 25000, min_duration_minutes: 30,
  max_guests: 1, min_age: 0, specialties: ['general', 'career'], modalities: ['saju'], ai_interpretation_available: true, wheelchair_accessible: false, average_rating: 0, review_count: 0,
  is_mock: true, demo_chat_enabled: false, verified: false, is_featured: true, studio_images: [], studio_languages: [{ language_code: 'ko', support_type: 'native' }, { language_code: 'en', support_type: 'interpreter' }] };
const services = [
  { id: 'first', studio_id: studio.id, name: 'First Saju Reading', description: 'A short introduction for first-timers.', duration_minutes: 30, price: 25000, max_guests: 1, requires_birth_date: true, birth_time_recommended: false },
  { id: 'full', studio_id: studio.id, name: 'Four Pillars Reading', description: 'Your chart laid out pillar by pillar.', duration_minutes: 60, price: 60000, max_guests: 1, requires_birth_date: true, birth_time_recommended: true },
];
const reader = { id: 'reader', display_name: 'Seo-yeon Park', display_name_ko: '박서연', title: 'Myeongri reader', bio: 'Trained under a Jongno master for eight years and now explains charts in plain language.',
  bio_i18n: null, avatar_url: null, years_experience: 14, languages: ['en', 'ko', 'en'], specialties: ['career', 'wealth'] };
await server.listen();
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] });
const out = '/tmp/saju-offers-qa';
await mkdir(out, { recursive: true });
const base = 'http://127.0.0.1:5187';

try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const phone = page;
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/https:\/\/(fonts\.|images\.)/, r => r.abort());
  await page.route('https://jbwuefecydjkieplftia.supabase.co/**', route => {
    const path = new URL(route.request().url()).pathname;
    const body = path.endsWith('/saju_studios') ? [studio] : path.endsWith('/studio_services') ? services : path.endsWith('/studio_practitioners') ? [reader] : [];
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  // Phone-sized shots for the Cycle 3 deck (viewport only, 2x).
  const shot = async (name, locator) => {
    if (locator) await locator.evaluate(el => {
      el.scrollIntoView({ block: 'start', behavior: 'instant' });
      let box = el.parentElement;
      while (box && !(box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
      (box || document.scrollingElement).scrollBy({ top: -72, behavior: 'instant' });
    });
    await page.waitForTimeout(400);
    await phone.screenshot({ path: `${out}/${name}.png` });
  };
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
  await page.screenshot({ path: out + '/lucky-route.png', fullPage: true });
  await shot('deck-daily-report', page.getByText('Daily report', { exact: true }).first());
  await shot('deck-lucky-route', route);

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
  await page.screenshot({ path: out + '/lock-notice.png' });
  await shot('deck-lock-notice', report);
  await report.getByRole('button', { name: 'Not now' }).click();
  assert.equal(await report.getAttribute('data-state'), 'closed');
  await report.getByRole('button', { name: /Unlock for/ }).click();
  await report.getByRole('button', { name: 'Open the preview' }).click();
  assert.equal(await report.getAttribute('data-state'), 'open');
  await report.getByText('Full reading: preview, no charge').waitFor();
  assert.equal(await report.locator('[aria-hidden="true"].content').count(), 0);
  await noOverflow();
  await page.screenshot({ path: out + '/full-reading-preview.png', fullPage: true });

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
  await page.screenshot({ path: out + '/pricing.png', fullPage: true });
  await shot('deck-pricing', page.locator('h1'));

  // [AC-20a] First-timer badge on the card (reached through the ₩30,000 budget link) and on the 30-minute session.
  await page.goto(base + '/experiences?budget=30000', { waitUntil: 'domcontentloaded' });
  await page.locator('[data-experience-card]').first().waitFor({ timeout: 15000 });
  assert.equal(await page.locator('[data-first-timer]').count(), 1);
  await shot('deck-first-timer-card', page.locator('[data-experience-card]').first());
  await page.goto(base + '/business/' + studio.id, { waitUntil: 'domcontentloaded' });
  await page.getByText('Four Pillars Reading').waitFor({ timeout: 15000 });
  assert.equal(await page.locator('.session .first').count(), 1);
  assert.ok((await page.locator('.session').filter({ hasText: 'First Saju Reading' }).innerText()).includes('First-timer'));
  await shot('deck-sessions', page.locator('.sessions'));
  // [AC-20b] The reader section lists languages (Korean first, no duplicates) and the reader's specialties.
  await page.locator('[data-reader-languages]').waitFor();
  assert.equal(await page.locator('[data-reader-languages]').innerText(), 'Speaks Korean · English');
  assert.equal(await page.locator('[data-reader-specialties] .pill').count(), 2);
  await noOverflow();
  await shot('deck-reader', page.getByRole('heading', { name: 'Your reader' }));

  assert.deepEqual(errors, []);
  console.log('Offers check passed');
} finally {
  await browser.close();
  await server.close();
}
