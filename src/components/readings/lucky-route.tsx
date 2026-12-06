import { styled } from 'styled-components';
import { ArrowTopRightOnSquareIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { useI18n } from '../../i18n/i18n';
import { directionFrom, luckyRoute, mapsLink, type Place } from '../../product/offers';
import Locked from './locked';

// REQ-19 "Lucky route" (행운 동선): the professor's "go north and you'll meet someone who helps you",
// made concrete. The fortune's lucky direction becomes one real place in Seoul for free, and a full-day
// route behind the Travel pass. Public places only: no shop or coupon is shown until a real partner exists.

const Card = styled.section`
  border: 1px solid var(--st-line);
  border-radius: 20px;
  padding: 18px;
  display: grid;
  gap: 12px;
  .k { margin: 0; font: 700 11px/1.4 Inter, sans-serif; letter-spacing: 1.2px; text-transform: uppercase; color: var(--st-action); }
  h3 { margin: 0; font: 500 26px/1.2 'Cormorant Garamond', serif; color: var(--st-ink); }
  .line { margin: 0; font-size: 14px; line-height: 1.55; color: var(--st-muted); }
  .note { margin: 0; font-size: 12px; line-height: 1.5; color: var(--st-faint); }
`;

const Spot = styled.a`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--st-accent);
  color: var(--st-ink);
  text-decoration: none;
  > svg { width: 20px; color: var(--st-action); }
  b { display: block; font: 650 15px/1.35 Inter, sans-serif; }
  small { display: block; font-size: 12px; line-height: 1.45; color: var(--st-muted); }
  .open { width: 16px; color: var(--st-faint); }
`;

const Stops = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
  li { display: grid; grid-template-columns: 84px minmax(0, 1fr); gap: 10px; align-items: start; }
  .slot { font: 700 11px/1.9 Inter, sans-serif; letter-spacing: 1px; text-transform: uppercase; color: var(--st-faint); }
  h4 { margin: 0 0 8px; font: 650 15px/1.35 Inter, sans-serif; color: var(--st-ink); }
`;

function PlaceLink({ place }: { place: Place }) {
  const { t, language } = useI18n();
  return (
    <Spot href={mapsLink(place)} target="_blank" rel="noopener noreferrer">
      <MapPinIcon aria-hidden="true"/>
      <span>
        <b>{t(place.name)}{language !== 'ko' && <> <span lang="ko">{place.nameKo}</span></>}</b>
        <small>{t(place.note)} · {t(place.area)}</small>
      </span>
      <ArrowTopRightOnSquareIcon className="open" aria-label={t('Open in maps')}/>
    </Spot>
  );
}

export function LuckyRoute({ direction, seed }: { direction: string; seed: number }) {
  const { t } = useI18n();
  const dir = directionFrom(direction);
  if (!dir) return null;
  const route = luckyRoute(dir, seed);
  const where = t(dir);

  return (
    <>
      <Card aria-labelledby="lucky-route-title" data-direction={dir}>
        <p className="k">{t('Lucky route')}</p>
        <h3 id="lucky-route-title">{t('Today, luck lies to the {direction}').replace('{direction}', where)}</h3>
        <p className="line">{t('Head {direction} from Gwanghwamun. Someone who helps you may be on the way.').replace('{direction}', where)}</p>
        <PlaceLink place={route.highlight}/>
        <p className="note">{t('Places are public spots in Seoul. For fun, not advice.')}</p>
      </Card>

      <Locked offer="travelPass" title="Travel pass" teaser="A full-day route toward your lucky direction, for every day of your trip.">
        <Stops>
          {route.stops.map(stop => (
            <li key={stop.place.id}>
              <span className="slot">{t(stop.slot)}</span>
              <div><h4>{t(stop.place.name)}</h4><PlaceLink place={stop.place}/></div>
            </li>
          ))}
        </Stops>
      </Locked>
    </>
  );
}
