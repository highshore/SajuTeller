import { describe, expect, it } from 'vitest';
import { BRANCHES, STEMS, dayPillar, type Pillar } from './saju';
import { bandOf, bestGroupDay, fiveDayTrend, rankForDay, scoreDay, type Person } from './daily';

const pillar = (text: string): Pillar => ({ stem: STEMS.indexOf(text[0] as typeof STEMS[number]), branch: BRANCHES.indexOf(text[1] as typeof BRANCHES[number]) });
const day = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

describe('scoreDay — published rules', () => {
  // 2000-01-01 is a 戊午 day (Earth stem, Horse branch).
  it('[AC-15a] 癸未 on 戊午: Earth presses Water 46, 未午 harmony +12, 戊癸 combine +8 = 66 (good)', () => {
    const s = scoreDay(pillar('癸未'), day('2000-01-01'));
    expect(s.factors).toEqual([
      { kind: 'element', relation: 'bShapesA', points: 46 },
      { kind: 'branch', relation: 'harmony', points: 12 },
      { kind: 'combine', points: 8 },
    ]);
    expect(s.score).toBe(66);
    expect(s.band).toBe('good');
  });
  it('[AC-15a] 甲子 on 戊午: Wood keeps Earth in check 64, 子午 clash −14 = 50 (steady)', () => {
    const s = scoreDay(pillar('甲子'), day('2000-01-01'));
    expect(s.score).toBe(50);
    expect(s.band).toBe('steady');
  });
  it('[AC-15a] 庚申 on 戊午: Earth feeds Metal 80, no branch relation, no combination = 80 (bright)', () => {
    expect(scoreDay(pillar('庚申'), day('2000-01-01'))).toMatchObject({ score: 80, band: 'bright', factors: [{ kind: 'element', relation: 'bFeedsA', points: 80 }] });
  });
  it('[AC-15a] is deterministic and always within 32–100 for every Day pillar on 60 consecutive days', () => {
    const seen = new Set<number>();
    for (let p = 0; p < 60; p++) {
      const you = dayPillar(2000, 1, 1 + p);
      for (let i = 0; i < 60; i++) {
        const date = day(iso(new Date(2026, 10, 1 + i)));
        const a = scoreDay(you, date).score;
        expect(scoreDay(you, date).score).toBe(a);
        expect(a).toBeGreaterThanOrEqual(32);
        expect(a).toBeLessThanOrEqual(100);
        seen.add(a);
      }
    }
    expect(seen.size).toBeGreaterThan(5); // the score actually varies
  });
});

// Boundary value analysis on the band thresholds.
describe('bandOf — thresholds', () => {
  it.each([[100, 'bright'], [80, 'bright'], [79, 'good'], [65, 'good'], [64, 'steady'], [50, 'steady'], [49, 'gentle'], [32, 'gentle']] as const)(
    '[AC-15b] %i is %s', (score, band) => { expect(bandOf(score)).toBe(band); });
});

describe('fiveDayTrend', () => {
  it('[AC-15c] gives five consecutive real dates centred on today, across a month end', () => {
    const trend = fiveDayTrend(pillar('甲子'), day('2026-11-30'));
    expect(trend.map(d => iso(d.date))).toEqual(['2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02']);
    expect(trend[2].score).toBe(scoreDay(pillar('甲子'), day('2026-11-30')).score);
  });
});

describe('companions', () => {
  const people: Person[] = [
    { id: 'me', name: 'Me', pillar: pillar('甲子') },
    { id: 'a', name: 'Alex', pillar: pillar('庚申') },
    { id: 'b', name: 'Bo', pillar: pillar('甲子') },
  ];
  it('[AC-15d] ranks the group for a day, highest first, ties in the order people were added', () => {
    const ranked = rankForDay(people, day('2000-01-01'));
    expect(ranked.map(r => [r.person.id, r.score])).toEqual([['a', 80], ['me', 50], ['b', 50]]);
  });
  it('[AC-15e] picks the week day with the best average (then best lowest score, then earliest)', () => {
    const start = day('2026-11-11');
    const best = bestGroupDay(people, start)!;
    const all = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(2026, 10, 11 + i);
      const s = people.map(p => scoreDay(p.pillar, d).score);
      return { d: iso(d), avg: Math.round(s.reduce((a, b) => a + b, 0) / s.length), low: Math.min(...s) };
    });
    const top = Math.max(...all.map(x => x.avg));
    const candidates = all.filter(x => x.avg === top);
    const lowTop = Math.max(...candidates.map(x => x.low));
    expect(iso(best.date)).toBe(candidates.find(x => x.low === lowTop)!.d);
    expect(best.average).toBe(top);
    expect(bestGroupDay([], start)).toBeNull();
  });
});
