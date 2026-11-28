import { describe, expect, it } from 'vitest';
import { productTranslations } from '../i18n/product-translations';
import {
  BEARING, DIRECTIONS, OFFERS, lockStep, PLACES, PLAN_ROWS, READING_SPLIT, bearingTo, directionFrom, luckyRoute, mapsLink, priceLabel,
} from './offers';

const won = (n: number) => `₩${n.toLocaleString('en-US')}`;
const angle = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

describe('Free vs paid', () => {
  it('[AC-18a] the free reading keeps the score, overall reading and details; work, love, money, health and advice are locked', () => {
    expect(READING_SPLIT.free).toEqual(expect.arrayContaining(['score', 'overall', 'details']));
    expect([...READING_SPLIT.locked].sort()).toEqual(['advice', 'health', 'love', 'money', 'work']);
    const overlap = READING_SPLIT.free.filter(part => (READING_SPLIT.locked as readonly string[]).includes(part));
    expect(overlap).toEqual([]);
  });
  it('[AC-18a] the Full reading lock is priced at ₩4,900 and the Travel pass at ₩9,900', () => {
    expect(priceLabel('report', won)).toBe('₩4,900');
    expect(priceLabel('travelPass', won)).toBe('₩9,900');
    expect(priceLabel('session', won)).toBe('₩50,000 ~ ₩120,000');
    expect(priceLabel(null, won)).toBeNull();
  });
  it('[AC-18c] every pricing row says what is free and what is paid, and every price comes from OFFERS', () => {
    expect(PLAN_ROWS.length).toBeGreaterThanOrEqual(6);
    for (const row of PLAN_ROWS) {
      expect(row.feature.trim()).not.toBe('');
      expect(row.free.trim()).not.toBe('');
      expect(row.paid.trim()).not.toBe('');
      if (row.offer) expect(Object.keys(OFFERS)).toContain(row.offer);
    }
    expect(PLAN_ROWS.find(r => r.feature === 'Today’s fortune')?.offer).toBe('report');
    expect(PLAN_ROWS.find(r => r.feature === 'Lucky route')).toMatchObject({ offer: 'travelPass', isNew: true });
  });
  it('[AC-18c] the first-timer session costs less than the cheapest full session', () => {
    expect(OFFERS.introSession.to).toBeLessThan(OFFERS.session.from);
    expect(OFFERS.report.price).toBeLessThan(OFFERS.introSession.from);
  });
});

describe('Lock flow', () => {
  it('[AC-18b] a lock opens only after the no-charge notice: closed, then asking, then open', () => {
    expect(lockStep('closed', 'confirm')).toBe('closed');
    expect(lockStep('closed', 'unlock')).toBe('asking');
    expect(lockStep('asking', 'cancel')).toBe('closed');
    expect(lockStep('asking', 'confirm')).toBe('open');
    expect(lockStep('open', 'cancel')).toBe('open');
  });
  it('[AC-18b] the no-charge notice and the preview label exist in all five languages', () => {
    for (const language of ['ko', 'zh', 'ja', 'es']) {
      expect(productTranslations[language]['Payments aren’t live yet. While SajuTeller is in preview, this opens without charge.']).toBeTruthy();
      expect(productTranslations[language]['{name}: preview, no charge']).toContain('{name}');
    }
  });
});

describe('Lucky route', () => {
  it('[AC-19a] every place lies in its direction from Gwanghwamun (within 60 degrees)', () => {
    for (const direction of DIRECTIONS) {
      expect(PLACES[direction]).toHaveLength(3);
      for (const place of PLACES[direction]) expect(angle(bearingTo(place), BEARING[direction]), place.name).toBeLessThanOrEqual(60);
    }
  });
  it('[AC-19a] reads the generator’s Korean directions and rejects anything else', () => {
    expect(directionFrom('북')).toBe('North');
    expect(directionFrom('동')).toBe('East');
    expect(directionFrom('남')).toBe('South');
    expect(directionFrom('서')).toBe('West');
    expect(directionFrom('North')).toBe('North');
    expect(directionFrom('북동')).toBeNull();
  });
  it('[AC-19b] the same direction and lucky number always give the same route', () => {
    for (let seed = 1; seed <= 99; seed++) expect(luckyRoute('North', seed)).toEqual(luckyRoute('North', seed));
  });
  it('[AC-19b] the full route visits each of the three places once, starting from the free highlight', () => {
    for (const direction of DIRECTIONS) {
      for (const seed of [1, 2, 3, 50, 99]) {
        const route = luckyRoute(direction, seed);
        expect(route.stops[0].place).toBe(route.highlight);
        expect(route.stops.map(s => s.slot)).toEqual(['Morning', 'Afternoon', 'Evening']);
        expect(new Set(route.stops.map(s => s.place.id)).size).toBe(3);
      }
    }
    const highlights = new Set([1, 2, 3].map(seed => luckyRoute('East', seed).highlight.id));
    expect(highlights.size).toBe(3);
  });
  it('[AC-19c] the place link is a plain maps search for the place in Seoul', () => {
    expect(mapsLink(PLACES.North[0])).toBe('https://www.google.com/maps/search/?api=1&query=Bukchon%20Hanok%20Village%2C%20Seoul');
  });
});
