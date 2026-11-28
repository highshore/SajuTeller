import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { styled } from 'styled-components';
import { PlusIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useI18n } from '../../i18n/i18n';
import { BRANCHES, ELEMENTS, STEMS, chartFor, stemElement, type Pillar } from '../../product/saju';
import { bestGroupDay, fiveDayTrend, rankForDay, type Band, type DayScore, type Factor, type Person } from '../../product/daily';

// E1 "Daily report" and E4 "Travelling together" on Today's fortune.
// Borrowed from 점신's 보고서 (one big score + a 5-day curve) and 운세 랭킹 (compare with people you know),
// reworked for visitors: every point is explained, and the comparison ends in one shared session request.

const LOCALES: Record<string, string> = { en: 'en-GB', ko: 'ko-KR', zh: 'zh-CN', ja: 'ja-JP', es: 'es-ES' };
const BAND_COPY: Record<Band, string> = { bright: 'A bright day', good: 'A good day', steady: 'A steady day', gentle: 'Take it gently' };
const ELEMENT_LINE: Record<string, string> = {
  bFeedsA: 'Today’s {today} feeds your {you}',
  same: 'Today shares your element, {you}',
  aShapesB: 'Your {you} keeps today’s {today} in check',
  aFeedsB: 'Your {you} feeds today’s {today}',
  bShapesA: 'Today’s {today} presses on your {you}',
};

const Card = styled.section`
  border: 1px solid var(--st-line);
  border-radius: 20px;
  padding: 18px;
  display: grid;
  gap: 16px;
  .head { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
  .k { margin: 0 0 4px; font: 700 11px/1.4 Inter, sans-serif; letter-spacing: 1.2px; text-transform: uppercase; color: var(--st-action); }
  h3 { margin: 0; font: 500 24px/1.2 'Cormorant Garamond', serif; color: var(--st-ink); }
  .score { text-align: right; font: 600 48px/1 Inter, sans-serif; letter-spacing: -1.5px; color: var(--st-ink); font-variant-numeric: tabular-nums; }
  .score small { font-size: 14px; font-weight: 500; letter-spacing: 0; color: var(--st-faint); }
  .note { margin: 0; font-size: 12px; line-height: 1.5; color: var(--st-faint); }
`;

const Trend = styled.figure`
  margin: 0;
  svg { display: block; width: 100%; height: auto; overflow: visible; }
  .line { fill: none; stroke: var(--st-brand); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .area { fill: color-mix(in srgb, var(--st-brand) 9%, transparent); }
  .dot { fill: #fff; stroke: var(--st-brand); stroke-width: 2; }
  .dot.today { fill: var(--st-brand); }
  .val { font: 600 11px/1 Inter, sans-serif; fill: var(--st-muted); text-anchor: middle; }
  .val.today { fill: var(--st-ink); font-size: 12px; }
  figcaption { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); margin-top: 6px; }
  figcaption span { text-align: center; font-size: 12px; color: var(--st-faint); }
  figcaption span.today { color: var(--st-ink); font-weight: 650; }
`;

const Why = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--st-line);
  li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--st-line); font-size: 14px; line-height: 1.45; color: var(--st-ink); }
  li b { font: 600 14px/1.45 Inter, sans-serif; font-variant-numeric: tabular-nums; color: var(--st-muted); }
  li b.plus { color: #2f7a4a; }
  li b.minus { color: #b3261e; }
  li.total b { color: var(--st-ink); }
`;

function TrendChart({ days, labels }: { days: DayScore[]; labels: string[] }) {
  const W = 300, H = 96, top = 18, bottom = 8;
  const x = (i: number) => 18 + (i * (W - 36)) / (days.length - 1);
  const y = (score: number) => top + ((100 - score) / 70) * (H - top - bottom); // 30..100 fills the height
  const points = days.map((d, i) => `${x(i)},${y(Math.max(30, d.score))}`).join(' ');
  return (
    <Trend>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={days.map((d, i) => `${labels[i]} ${d.score}`).join(', ')}>
        <polygon className="area" points={`${x(0)},${H} ${points} ${x(days.length - 1)},${H}`}/>
        <polyline className="line" points={points}/>
        {days.map((d, i) => <g key={i}>
          <circle className={`dot${i === 2 ? ' today' : ''}`} cx={x(i)} cy={y(Math.max(30, d.score))} r={i === 2 ? 5 : 4}/>
          <text className={`val${i === 2 ? ' today' : ''}`} x={x(i)} y={y(Math.max(30, d.score)) - 10}>{d.score}</text>
        </g>)}
      </svg>
      <figcaption aria-hidden="true">{labels.map((l, i) => <span key={i} className={i === 2 ? 'today' : undefined}>{l}</span>)}</figcaption>
    </Trend>
  );
}

export function DailyReport({ you }: { you: Pillar }) {
  const { t, language } = useI18n();
  const today = useMemo(() => new Date(), []);
  const days = useMemo(() => fiveDayTrend(you, today), [you, today]);
  const now = days[2];
  const weekday = new Intl.DateTimeFormat(LOCALES[language] ?? 'en-GB', { weekday: 'short' });
  const labels = days.map((d, i) => (i === 1 ? t('Yesterday') : i === 2 ? t('Today') : i === 3 ? t('Tomorrow') : weekday.format(d.date)));
  const el = (stem: number) => t(ELEMENTS[stemElement(stem)]);
  const factorLine = (f: Factor) => {
    if (f.kind === 'element') return t(ELEMENT_LINE[f.relation]).replace('{you}', el(you.stem)).replace('{today}', el(now.pillar.stem));
    if (f.kind === 'branch') return t(f.relation === 'harmony' ? 'Your day branch {a} and today’s {b} pair up (六合)' : 'Your day branch {a} and today’s {b} clash (六冲)').replace('{a}', BRANCHES[you.branch]).replace('{b}', BRANCHES[now.pillar.branch]);
    return t('Your day stem {a} and today’s {b} combine (天干合)').replace('{a}', STEMS[you.stem]).replace('{b}', STEMS[now.pillar.stem]);
  };
  return (
    <Card aria-labelledby="daily-report-title">
      <div className="head">
        <div><p className="k">{t('Daily report')}</p><h3 id="daily-report-title">{t(BAND_COPY[now.band])}</h3></div>
        <p className="score" aria-label={t('{n} out of 100').replace('{n}', String(now.score))}>{now.score}<small>/100</small></p>
      </div>
      <TrendChart days={days} labels={labels}/>
      <div>
        <p className="k">{t('Why this score')}</p>
        <Why>
          {now.factors.map((f, i) => <li key={i}><span>{factorLine(f)}</span><b className={i === 0 ? undefined : f.points > 0 ? 'plus' : 'minus'}>{i === 0 ? f.points : `${f.points > 0 ? '+' : '−'}${Math.abs(f.points)}`}</b></li>)}
          <li className="total"><span>{t('Today')}</span><b>{now.score}</b></li>
        </Why>
      </div>
      <p className="note">{t('Worked out from the calendar, the same way every time: no AI, no luck of the draw.')}</p>
    </Card>
  );
}

// ---- E4: travelling together -------------------------------------------------------------------

const COMPANIONS_KEY = 'st.todayFortune.companions';
const MAX_COMPANIONS = 3;
type Companion = { id: string; name: string; birthDate: string };
function readCompanions(): Companion[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(COMPANIONS_KEY) || '[]') as Companion[];
    return Array.isArray(raw) ? raw.filter(c => typeof c?.name === 'string' && chartFor(c.birthDate)).slice(0, MAX_COMPANIONS) : [];
  } catch { return []; }
}
function writeCompanions(list: Companion[]) {
  try { window.localStorage.setItem(COMPANIONS_KEY, JSON.stringify(list)); } catch { /* storage unavailable */ }
}

const Group = styled(Card)`
  .lead { margin: 4px 0 0; font-size: 14px; line-height: 1.5; color: var(--st-muted); }
  ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  li { display: grid; grid-template-columns: 22px minmax(0, 1fr) 40px 32px; align-items: center; gap: 10px; }
  li .rank { font: 600 13px/1 Inter, sans-serif; color: var(--st-faint); }
  li .who { min-width: 0; }
  li .who b { display: block; font: 600 15px/1.3 Inter, sans-serif; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  li .bar { height: 6px; border-radius: 999px; background: var(--st-elevated); margin-top: 6px; overflow: hidden; }
  li .bar span { display: block; height: 100%; border-radius: inherit; background: var(--st-brand); }
  li .n { font: 600 15px/1 Inter, sans-serif; text-align: right; font-variant-numeric: tabular-nums; }
  li button { width: 32px; height: 32px; border: 0; border-radius: 50%; background: none; color: var(--st-faint); display: grid; place-items: center; cursor: pointer; }
  li button svg { width: 18px; }
  form { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 8px; }
  form input { min-width: 0; min-height: 44px; border: 1px solid var(--st-line); border-radius: 12px; padding: 0 12px; font: 400 15px/1 Inter, sans-serif; background: #fff; color: var(--st-ink); }
  form button { grid-column: 1 / -1; min-height: 44px; border: 1px dashed var(--st-accent-line, var(--st-line)); border-radius: 12px; background: none; color: var(--st-action); font: 650 14px/1 Inter, sans-serif; display: inline-flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; }
  form button svg { width: 17px; }
  .err { margin: 0; font-size: 13px; color: #b3261e; }
  .best { background: var(--st-accent); border-radius: 14px; padding: 14px; }
  .best p { margin: 0; font-size: 14px; line-height: 1.5; color: var(--st-ink); }
  .best strong { display: block; font: 600 17px/1.3 Inter, sans-serif; margin-bottom: 2px; }
  .cta { display: flex; align-items: center; justify-content: center; min-height: 48px; border-radius: 14px; background: var(--st-brand); color: #fff; font: 650 15px/1.2 Inter, sans-serif; text-decoration: none; }
`;

export function TravelTogether({ you, name }: { you: Pillar; name: string }) {
  const { t, language } = useI18n();
  const [list, setList] = useState<Companion[]>(readCompanions);
  const [draftName, setDraftName] = useState('');
  const [draftDate, setDraftDate] = useState('');
  const [error, setError] = useState('');
  const today = useMemo(() => new Date(), []);
  const people: Person[] = useMemo(() => [
    { id: 'you', name: name || t('You'), pillar: you },
    ...list.flatMap(c => { const chart = chartFor(c.birthDate); return chart ? [{ id: c.id, name: c.name, pillar: chart.day }] : []; }),
  ], [list, you, name, t]);
  const ranked = rankForDay(people, today);
  const best = list.length ? bestGroupDay(people, today) : null;
  const fmt = new Intl.DateTimeFormat(LOCALES[language] ?? 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  const save = (next: Companion[]) => { setList(next); writeCompanions(next); };
  const add = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim().slice(0, 40);
    if (!cleanName || !draftDate) { setError(t('Add a name and a birth date.')); return; }
    if (!chartFor(draftDate)) { setError(t('Use a real birth date between 1900 and today.')); return; }
    save([...list, { id: `${Date.now().toString(36)}${list.length}`, name: cleanName, birthDate: draftDate }].slice(0, MAX_COMPANIONS));
    setDraftName(''); setDraftDate(''); setError('');
  };

  return (
    <Group aria-labelledby="together-title">
      <div>
        <p className="k">{t('Travelling together?')}</p>
        <h3 id="together-title">{t('Compare today with your companions')}</h3>
        <p className="lead">{t('Add up to 3 people. Their dates stay on this phone.')}</p>
      </div>
      <ol aria-label={t('Today’s scores')}>
        {ranked.map((r, i) => <li key={r.person.id}>
          <span className="rank">{i + 1}</span>
          <div className="who"><b>{r.person.name}{r.person.id === 'you' && ` · ${t('You')}`}</b><div className="bar" aria-hidden="true"><span style={{ width: `${r.score}%` }}/></div></div>
          <span className="n">{r.score}</span>
          {r.person.id === 'you' ? <span/> : <button type="button" aria-label={t('Remove {name}').replace('{name}', r.person.name)} onClick={() => save(list.filter(c => c.id !== r.person.id))}><XMarkIcon/></button>}
        </li>)}
      </ol>
      {list.length < MAX_COMPANIONS && <form onSubmit={add} noValidate>
        <input aria-label={t('Companion’s name')} placeholder={t('Name')} value={draftName} maxLength={40} onChange={e => { setDraftName(e.target.value); setError(''); }}/>
        <input aria-label={t('Companion’s birth date')} type="date" value={draftDate} max={new Date().toISOString().split('T')[0]} onChange={e => { setDraftDate(e.target.value); setError(''); }}/>
        <button type="submit"><PlusIcon/>{t('Add a companion')}</button>
      </form>}
      {error && <p className="err" role="alert">{error}</p>}
      {best && <div className="best">
        <strong>{t('Best day this week for all of you')}</strong>
        <p>{fmt.format(best.date)} · {t('average {n}').replace('{n}', String(best.average))}</p>
      </div>}
      {list.length > 0 && <Link className="cta" to={`/experiences?guests=${people.length}`}>{t('Find a session for {n} people').replace('{n}', String(people.length))}</Link>}
    </Group>
  );
}
