/**
 * Free vs paid (Cycle 3 business model). One source for every price the app shows, so the locks on
 * Today's fortune and the /pricing table can never disagree.
 *
 * Payments are not live: a lock never charges and never asks for card details. Opening one shows the
 * content as a clearly labelled preview (see components/readings/locked.tsx).
 */
export const OFFERS = {
  report: { name: 'Full reading', price: 4900 },
  travelPass: { name: 'Travel pass', price: 9900 },
  /** Any session of 30 minutes or less at ₩30,000 or less counts as a first-timer session (REQ-20). */
  introSession: { name: 'First-timer session', maxMinutes: 30, from: 25000, to: 30000 },
  session: { name: 'In-person session', from: 25000, to: 190000 },
} as const;
export type OfferKey = keyof typeof OFFERS;

/** Which parts of Today's fortune are free and which sit behind the Full reading lock (AC-18a). */
export const READING_SPLIT = {
  free: ['score', 'overall', 'details', 'luckyRoute', 'companions'],
  locked: ['work', 'love', 'money', 'health', 'advice'],
} as const;

/** One row of the /pricing table: what anyone gets for free, what a purchase opens, and which offer prices it. */
export type PlanRow = { feature: string; free: string; paid: string; offer: OfferKey | null; isNew?: boolean; soon?: boolean };
export const PLAN_ROWS: PlanRow[] = [
  { feature: 'Today’s fortune', free: 'Score out of 100, five-day trend and why', paid: 'Work, love, money and health in full', offer: 'report' },
  { feature: 'Lucky route', free: 'Today’s lucky direction and one place to go', paid: 'A full-day route for every day of your trip', offer: 'travelPass', isNew: true },
  { feature: 'Travelling together', free: 'Compare today with up to 3 companions', paid: 'Included in the free version', offer: null },
  { feature: 'Couple compatibility', free: 'Your compatibility reading for two birth dates', paid: 'A detailed reading for the two of you', offer: 'report', soon: true },
  { feature: 'Korean name', free: 'Your name in Hangul and Hanja, with the meaning of each character', paid: 'A printable name certificate (PDF)', offer: 'report', soon: true },
  { feature: 'Finding a studio', free: 'Map, matching with reasons, total before you request', paid: 'Browsing stays free', offer: null },
  { feature: 'In-person session', free: 'Send a request; cancel free while it is under review', paid: 'A first-timer session (30 min or less, ₩30,000 or less) or a longer session, with live interpretation', offer: 'session' },
  { feature: 'Your reader', free: 'Background, years of practice, languages and specialties before you book', paid: 'Always free', offer: null },
];

/** Price words for an offer in the viewer's language, using the app's KRW formatter. */
export function priceLabel(key: OfferKey | null, money: (n: number) => string): string | null {
  if (!key) return null;
  const offer = OFFERS[key];
  if ('price' in offer) return money(offer.price);
  return `${money(offer.from)} ~ ${money(offer.to)}`;
}

/* ------------------------------------------------------------------------------------------------ */
/* Lucky route (REQ-19): the fortune's lucky direction, turned into real places in Seoul.            */
/* ------------------------------------------------------------------------------------------------ */

export type Direction = 'North' | 'East' | 'South' | 'West';
export const DIRECTIONS: Direction[] = ['North', 'East', 'South', 'West'];
/** Compass bearing of each direction, in degrees from north. */
export const BEARING: Record<Direction, number> = { North: 0, East: 90, South: 180, West: 270 };
/** The route is measured from Gwanghwamun Square, the usual centre of a first visit to Seoul. */
export const ORIGIN = { name: 'Gwanghwamun', lat: 37.5759, lng: 126.9768 };

export type Place = { id: string; name: string; nameKo: string; area: string; note: string; lat: number; lng: number };
/** Three public places per direction. Public spots only: no shop is shown until a real partner signs up. */
export const PLACES: Record<Direction, Place[]> = {
  North: [
    { id: 'bukchon', name: 'Bukchon Hanok Village', nameKo: '북촌한옥마을', area: 'Jongno-gu', note: 'Hanok alleys on the hill between two palaces', lat: 37.5826, lng: 126.9837 },
    { id: 'samcheong', name: 'Samcheong-dong', nameKo: '삼청동', area: 'Jongno-gu', note: 'Galleries and cafés on a quiet street', lat: 37.5851, lng: 126.981 },
    { id: 'palgakjeong', name: 'Bugak Skyway Palgakjeong', nameKo: '북악스카이웨이 팔각정', area: 'Seongbuk-gu', note: 'A pavilion with a view over the whole city', lat: 37.601, lng: 126.9817 },
  ],
  East: [
    { id: 'naksan', name: 'Naksan Park', nameKo: '낙산공원', area: 'Jongno-gu', note: 'A walk along the old city wall', lat: 37.5806, lng: 127.0074 },
    { id: 'ddp', name: 'Dongdaemun Design Plaza', nameKo: '동대문디자인플라자', area: 'Jung-gu', note: 'Curved architecture and late-night markets', lat: 37.5665, lng: 127.0092 },
    { id: 'seoul-forest', name: 'Seoul Forest', nameKo: '서울숲', area: 'Seongdong-gu', note: 'A large park close to Seongsu’s cafés', lat: 37.5444, lng: 127.0374 },
  ],
  South: [
    { id: 'namsangol', name: 'Namsangol Hanok Village', nameKo: '남산골한옥마을', area: 'Jung-gu', note: 'Restored hanok houses at the foot of Namsan', lat: 37.5594, lng: 126.9941 },
    { id: 'n-tower', name: 'N Seoul Tower', nameKo: 'N서울타워', area: 'Yongsan-gu', note: 'The city’s best-known view from Namsan', lat: 37.5512, lng: 126.9882 },
    { id: 'banpo', name: 'Banpo Hangang Park', nameKo: '반포한강공원', area: 'Seocho-gu', note: 'The river and the evening bridge fountain', lat: 37.5103, lng: 126.996 },
  ],
  West: [
    { id: 'hongdae', name: 'Hongdae', nameKo: '홍대', area: 'Mapo-gu', note: 'Street music and small shops', lat: 37.5571, lng: 126.9245 },
    { id: 'mangwon', name: 'Mangwon Market', nameKo: '망원시장', area: 'Mapo-gu', note: 'A local market for street food', lat: 37.556, lng: 126.906 },
    { id: 'seonyudo', name: 'Seonyudo Park', nameKo: '선유도공원', area: 'Yeongdeungpo-gu', note: 'A garden on a former water-treatment island', lat: 37.5434, lng: 126.8994 },
  ],
};

/** Bearing from the origin to a place, in degrees from north (0 to 360). Flat-earth is fine across one city. */
export function bearingTo(place: { lat: number; lng: number }, from = ORIGIN): number {
  const north = place.lat - from.lat;
  const east = (place.lng - from.lng) * Math.cos((from.lat * Math.PI) / 180);
  return ((Math.atan2(east, north) * 180) / Math.PI + 360) % 360;
}

/** The fortune generator writes directions in Korean (동·서·남·북); anything else gets no route. */
const KOREAN_DIRECTION: Record<string, Direction> = { 북: 'North', 동: 'East', 남: 'South', 서: 'West' };
export function directionFrom(value: string): Direction | null {
  return KOREAN_DIRECTION[value] ?? (DIRECTIONS.includes(value as Direction) ? (value as Direction) : null);
}

export type RouteStop = { slot: 'Morning' | 'Afternoon' | 'Evening'; place: Place };
export type LuckyRoute = { direction: Direction; highlight: Place; stops: RouteStop[] };

/**
 * Today's route for a direction. `seed` is the fortune's lucky number (1 to 99), itself fixed by the birth
 * date and the day, so the same person sees the same route all day. The free card shows `highlight`;
 * the Travel pass opens all three `stops`, starting from the highlight.
 */
export function luckyRoute(direction: Direction, seed: number): LuckyRoute {
  const places = PLACES[direction];
  const start = ((Math.floor(Math.abs(seed)) % places.length) + places.length) % places.length;
  const ordered = places.map((_, i) => places[(start + i) % places.length]);
  const slots: RouteStop['slot'][] = ['Morning', 'Afternoon', 'Evening'];
  return { direction, highlight: ordered[0], stops: ordered.map((place, i) => ({ slot: slots[i], place })) };
}

/** A maps search link for a place (no API key, no tracking parameters). */
export const mapsLink = (place: Place) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name}, Seoul`)}`;

/* ------------------------------------------------------------------------------------------------ */
/* Lock flow (AC-18b). There is no "charge" step: payments are not live, so the only way past a lock  */
/* is a notice that says so, then a labelled preview.                                                 */
/* ------------------------------------------------------------------------------------------------ */

export type LockState = 'closed' | 'asking' | 'open';
export type LockAction = 'unlock' | 'confirm' | 'cancel';
export function lockStep(state: LockState, action: LockAction): LockState {
  if (state === 'closed' && action === 'unlock') return 'asking';
  if (state === 'asking' && action === 'confirm') return 'open';
  if (state === 'asking' && action === 'cancel') return 'closed';
  return state;
}

/* ------------------------------------------------------------------------------------------------ */
/* First-timer sessions (REQ-20, 2nd interview: "사주는 비싸다"). Defined from the catalogue itself,  */
/* so the badge appears only where a studio really offers a short, low-priced session.              */
/* ------------------------------------------------------------------------------------------------ */

export function isFirstTimerSession(session: { duration_minutes: number; price: number }): boolean {
  return session.duration_minutes <= OFFERS.introSession.maxMinutes && session.price <= OFFERS.introSession.to;
}
/** A studio card shows the badge when its shortest session and its starting price both qualify. */
export function offersFirstTimer(studio: { base_price: number; min_duration_minutes: number }): boolean {
  return isFirstTimerSession({ duration_minutes: studio.min_duration_minutes, price: studio.base_price });
}

/* ------------------------------------------------------------------------------------------------ */
/* Reader profile (REQ-20, 2nd interview: "사주 선생님이 어떤 사람인지 알고 싶다").                     */
/* ------------------------------------------------------------------------------------------------ */

/** The languages a reader speaks, as display names in a stable order (Korean first), unknown codes dropped. */
export function readerLanguages(codes: string[] | null | undefined, names: Record<string, string>): string[] {
  const order = ['ko', 'en', 'zh', 'ja', 'es'];
  return [...new Set(codes ?? [])]
    .filter(code => names[code])
    .sort((a, b) => (order.indexOf(a) + 100) % 100 - (order.indexOf(b) + 100) % 100)
    .map(code => names[code]);
}
