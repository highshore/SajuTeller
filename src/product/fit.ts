// E9: rank studios by what the traveller told us (topic, language, budget) and say why each one fits.
// Borrowed from 천명's "관심고민" sheet, which re-sorts counsellors by a match percentage. We don't show a
// percentage, because nothing behind it could be explained; each studio lists the answers it meets and misses.
// Studios that miss an answer stay in the list, lower down, so a narrow answer never leads to an empty page.
import { topicMatches, topics, type Studio } from './data';

export type Wish = { topic: string; language: string; budget: number };
export type FitKey = 'topic' | 'language' | 'budget';
/** One answer checked against one studio. `text` is an i18n key; `vars` fill its {placeholders}. */
export type FitPart = { key: FitKey; ok: boolean; text: string; vars: Record<string, string> };
export type Fit = { parts: FitPart[]; met: number; score: number };

// A reader who speaks the language beats an interpreter, which beats getting by in conversation.
export const LANGUAGE_WEIGHT: Record<string, number> = { native: 3, interpreter: 2, ai_interpreter: 2, conversational: 1 };
export const TOPIC_WEIGHT = 3;
export const BUDGET_WEIGHT = 2;

/** The answers from "Find my reading" (or the fortune page's concern chips); null outside matched mode. */
export function readWish(params: URLSearchParams): Wish | null {
  if (!params.get('matched')) return null;
  const budget = Number(params.get('budget'));
  const topic = params.get('topic') || '';
  return { topic: topic === 'all' ? '' : topic, language: params.get('language') || '', budget: budget > 0 ? budget : Infinity };
}

/** Matched mode treats topic, language and budget as preferences, so they are not used to hide studios. */
export function withoutPreferences(params: URLSearchParams) {
  const hard = new URLSearchParams(params);
  for (const key of ['topic', 'language', 'budget']) hard.delete(key);
  return hard;
}

const topicLabel = (id: string) => topics.find(x => x.id === id)?.label ?? id;

export function fitFor(s: Studio, wish: Wish): Fit {
  const parts: FitPart[] = [];
  let score = 0;
  if (wish.topic) {
    const ok = topicMatches(s, wish.topic);
    parts.push({ key: 'topic', ok, text: ok ? 'Reads for {topic}' : 'Doesn’t list {topic}', vars: { topic: topicLabel(wish.topic) } });
    if (ok) score += TOPIC_WEIGHT;
  }
  if (wish.language) {
    const support = s.studio_languages?.find(l => l.language_code === wish.language)?.support_type;
    const text = !support ? 'No {language} support listed'
      : support === 'native' ? 'Reader speaks {language}'
      : support === 'interpreter' ? '{language} with a human interpreter'
      : support === 'ai_interpreter' ? '{language} with AI interpretation'
      : 'Conversational {language}';
    parts.push({ key: 'language', ok: Boolean(support), text, vars: { language: wish.language } });
    if (support) score += LANGUAGE_WEIGHT[support] ?? 1;
  }
  if (Number.isFinite(wish.budget)) {
    const ok = s.base_price <= wish.budget;
    parts.push({ key: 'budget', ok, text: ok ? 'From {price}, within your budget' : 'From {price}, above your budget', vars: { price: String(s.base_price) } });
    if (ok) score += BUDGET_WEIGHT;
  }
  return { parts, met: parts.filter(p => p.ok).length, score };
}

/** Best fit first; ties keep the catalogue order (featured studios first). */
export function rankByFit(studios: Studio[], wish: Wish) {
  return studios
    .map((studio, i) => ({ studio, fit: fitFor(studio, wish), i }))
    .sort((a, b) => b.fit.score - a.fit.score || b.fit.met - a.fit.met || a.i - b.i)
    .map(({ studio, fit }) => ({ studio, fit }));
}
