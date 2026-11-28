import { describe, expect, it, vi } from 'vitest';
vi.mock('../supabase', () => ({ supabase: {} }));
import { filterStudios, type Studio } from './data';
import { fitFor, rankByFit, readWish, withoutPreferences } from './fit';

const studio = (over: Partial<Studio>): Studio => ({
  id: over.slug ?? 'x', slug: 'x', name: 'Studio', name_ko: '스튜디오', latitude: 37.5, longitude: 127, tagline: '', description: '', neighborhood: 'Insadong', district: 'Jongno-gu',
  city: 'Seoul', address_line1: '', phone: null, email: null, website: null, nearest_station: '', station_walk_minutes: 5, base_price: 30000, min_duration_minutes: 30, max_guests: 1,
  min_age: 0, specialties: ['love'], modalities: ['saju'], ai_interpretation_available: true, wheelchair_accessible: false, average_rating: 0, review_count: 0, is_mock: true,
  demo_chat_enabled: false, verified: false, is_featured: false, studio_images: [], studio_languages: [{ language_code: 'ko', support_type: 'native' }], ...over,
} as Studio);
const ja = (support_type: string) => [{ language_code: 'ko', support_type: 'native' }, { language_code: 'ja', support_type }];
const wish = readWish(new URLSearchParams('matched=1&topic=love&language=ja&budget=50000'))!;

describe('readWish', () => {
  it('[AC-17d] is off unless the list was opened in matched mode', () => {
    expect(readWish(new URLSearchParams('topic=love&language=ja'))).toBeNull();
  });
  it('[AC-17a] reads topic, language and budget; "all", a missing or a non-numeric budget mean no preference', () => {
    expect(wish).toEqual({ topic: 'love', language: 'ja', budget: 50000 });
    expect(readWish(new URLSearchParams('matched=1&topic=all&budget=abc'))).toEqual({ topic: '', language: '', budget: Infinity });
    expect(readWish(new URLSearchParams('matched=1&budget=0'))?.budget).toBe(Infinity);
  });
});

describe('rankByFit', () => {
  const all = [
    studio({ slug: 'off-topic-dear', specialties: ['career'], base_price: 90000 }),
    studio({ slug: 'love-no-ja', studio_languages: ja('').slice(0, 1) }),
    studio({ slug: 'love-ja-interpreter', studio_languages: ja('interpreter') }),
    studio({ slug: 'love-ja-native', studio_languages: ja('native') }),
  ];
  const order = (list: Studio[]) => rankByFit(list, wish).map(r => r.studio.slug);
  it('[AC-17a] puts studios meeting more answers first, and a reader who speaks the language above an interpreter', () => {
    expect(order(all)).toEqual(['love-ja-native', 'love-ja-interpreter', 'love-no-ja', 'off-topic-dear']);
  });
  it('[AC-17a] keeps catalogue order for an equal fit', () => {
    const twins = [studio({ slug: 'first', studio_languages: ja('ai_interpreter') }), studio({ slug: 'second', studio_languages: ja('interpreter') })];
    expect(order(twins)).toEqual(['first', 'second']);
  });
  // Decision table on the three answers: each met answer adds its weight, so the score orders every combination.
  it.each([
    [true, 'native', true, 8], [true, 'native', false, 6], [true, '', true, 5], [false, 'native', true, 5],
    [true, 'conversational', true, 6], [false, '', false, 0],
  ] as const)('[AC-17a] topic %s · Japanese %j · in budget %s scores %i', (topic, support, inBudget, score) => {
    const s = studio({ specialties: topic ? ['love'] : ['career'], studio_languages: support ? ja(support) : ja('').slice(0, 1), base_price: inBudget ? 50000 : 50001 });
    expect(fitFor(s, wish).score).toBe(score);
  });
});

describe('matched mode keeps studios visible', () => {
  const list = [
    studio({ slug: 'love-insadong' }),
    studio({ slug: 'career-insadong', specialties: ['career'], base_price: 120000 }),
    studio({ slug: 'love-hongdae', neighborhood: 'Hongdae' }),
    studio({ slug: 'love-for-two', max_guests: 2 }),
  ];
  const shown = (q: string) => filterStudios(list, withoutPreferences(new URLSearchParams(q))).map(s => s.slug);
  it('[AC-17b] topic, language and budget rank but never hide', () => {
    expect(shown('matched=1&topic=love&language=ja&budget=50000')).toEqual(['love-insadong', 'career-insadong', 'love-hongdae', 'love-for-two']);
  });
  it('[AC-17b] area, search text and party size still filter', () => {
    expect(shown('matched=1&topic=love&area=Hongdae')).toEqual(['love-hongdae']);
    expect(shown('matched=1&q=career')).toEqual(['career-insadong']);
    expect(shown('matched=1&guests=2')).toEqual(['love-for-two']);
  });
  it('[AC-17d] without matched mode the topic still filters', () => {
    expect(filterStudios(list, new URLSearchParams('topic=career')).map(s => s.slug)).toEqual(['career-insadong']);
  });
});

describe('fitFor', () => {
  it('[AC-17c] gives one line per answered question, met or not, with the reason', () => {
    const f = fitFor(studio({ studio_languages: ja('ai_interpreter'), base_price: 60000 }), wish);
    expect(f.parts).toEqual([
      { key: 'topic', ok: true, text: 'Reads for {topic}', vars: { topic: 'Love & soul ties' } },
      { key: 'language', ok: true, text: '{language} with AI interpretation', vars: { language: 'ja' } },
      { key: 'budget', ok: false, text: 'From {price}, above your budget', vars: { price: '60000' } },
    ]);
    expect(f.met).toBe(2);
  });
  it('[AC-17c] skips questions the traveller left open and never shows a percentage', () => {
    const f = fitFor(studio({ specialties: ['career'] }), { topic: 'love', language: '', budget: Infinity });
    expect(f.parts.map(p => p.key)).toEqual(['topic']);
    expect(f.parts[0]).toMatchObject({ ok: false, text: 'Doesn’t list {topic}' });
    expect(JSON.stringify(f)).not.toContain('%');
  });
  it('[AC-17c] says plainly when a language is not supported', () => {
    expect(fitFor(studio({}), { topic: '', language: 'es', budget: Infinity }).parts[0]).toMatchObject({ ok: false, text: 'No {language} support listed' });
  });
});
