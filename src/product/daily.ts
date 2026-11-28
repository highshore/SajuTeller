import { branchRelation, dayPillar, elementRelation, stemElement, stemsCombine, type ElementRelation, type Pillar } from './saju';

/**
 * Daily report (E1): a 0–100 score for how a calendar day meets one person's Day pillar.
 * Calendar maths only — no AI, no randomness — so the same birth date and day always give the same score.
 *
 *   Element of the day's stem against the person's Day-stem element (elementRelation(you, day)):
 *     day feeds you (bFeedsA) 80 · same element 70 · you keep the day in check (aShapesB) 64
 *     you feed the day (aFeedsB) 56 · the day presses on you (bShapesA) 46
 *   Day branch against the person's Day branch: 六合 harmony +12 · 六冲 clash −14 · otherwise 0
 *   Day stems combine (天干合): +8
 *   Result is clamped to 0..100 (the rules above already keep it within 32..100).
 *
 * Bands: ≥80 bright · ≥65 good · ≥50 steady · otherwise gentle.
 */
export const ELEMENT_BASE: Record<ElementRelation, number> = { bFeedsA: 80, same: 70, aShapesB: 64, aFeedsB: 56, bShapesA: 46 };
export const BRANCH_DELTA = { harmony: 12, clash: -14, neutral: 0 } as const;
export const COMBINE_DELTA = 8;

export type Band = 'bright' | 'good' | 'steady' | 'gentle';
export type Factor =
  | { kind: 'element'; relation: ElementRelation; points: number }
  | { kind: 'branch'; relation: 'harmony' | 'clash'; points: number }
  | { kind: 'combine'; points: number };
export type DayScore = { date: Date; pillar: Pillar; score: number; band: Band; factors: Factor[] };

export const bandOf = (score: number): Band => (score >= 80 ? 'bright' : score >= 65 ? 'good' : score >= 50 ? 'steady' : 'gentle');

const at = (date: Date, offset = 0) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);

export function scoreDay(you: Pillar, date: Date): DayScore {
  const day = at(date);
  const pillar = dayPillar(day.getFullYear(), day.getMonth() + 1, day.getDate());
  const relation = elementRelation(stemElement(you.stem), stemElement(pillar.stem));
  const factors: Factor[] = [{ kind: 'element', relation, points: ELEMENT_BASE[relation] }];
  const branch = branchRelation(you.branch, pillar.branch);
  if (branch !== 'neutral') factors.push({ kind: 'branch', relation: branch, points: BRANCH_DELTA[branch] });
  if (stemsCombine(you.stem, pillar.stem)) factors.push({ kind: 'combine', points: COMBINE_DELTA });
  const score = Math.max(0, Math.min(100, factors.reduce((sum, f) => sum + f.points, 0)));
  return { date: day, pillar, score, band: bandOf(score), factors };
}

/** Five days centred on `today`: the day before yesterday … the day after tomorrow (점신 보고서-style trend). */
export function fiveDayTrend(you: Pillar, today: Date): DayScore[] {
  return [-2, -1, 0, 1, 2].map(offset => scoreDay(you, at(today, offset)));
}

/**
 * Companion comparison (E4). Everyone's score for one day, highest first; ties keep the order people were added.
 */
export type Person = { id: string; name: string; pillar: Pillar };
export function rankForDay(people: Person[], date: Date) {
  return people
    .map((person, order) => ({ person, order, ...scoreDay(person.pillar, date) }))
    .sort((a, b) => b.score - a.score || a.order - b.order);
}

/**
 * The best day for the whole group in the next `count` days (starting today): highest average score,
 * and on a tie the day with the higher lowest score (nobody has a rough day), then the earliest day.
 */
export function bestGroupDay(people: Person[], start: Date, count = 7) {
  if (!people.length) return null;
  const days = Array.from({ length: count }, (_, i) => {
    const date = at(start, i);
    const scores = people.map(p => scoreDay(p.pillar, date).score);
    return { date, average: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length), lowest: Math.min(...scores) };
  });
  return days.reduce((best, d) => (d.average > best.average || (d.average === best.average && d.lowest > best.lowest) ? d : best));
}
