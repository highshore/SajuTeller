import { styled } from 'styled-components';
import { ArrowRightIcon, CheckIcon, LockClosedIcon } from '@heroicons/react/24/outline';
import { useI18n } from '../i18n/i18n';
import { money } from '../product/data';
import { OFFERS, PLAN_ROWS, priceLabel } from '../product/offers';
import { ButtonLink, Page, Wrap } from '../product/ui';

// REQ-18 (AC-18c): one page that says what is free and what is paid, with the same prices as the locks.
// Cycle 3 feedback: "대강 보고 디테일은 유료" and "무료/유료 기능을 나눈 표".

const Root = styled.div`
  .kicker { font-size: 12px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: var(--st-brand); }
  .lead { font-size: 15px; line-height: 1.55; color: var(--st-muted); margin: 0 0 20px; }
  .rows { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
  .row { border: 1px solid var(--st-line); border-radius: 18px; overflow: hidden; }
  .row h2 { display: flex; align-items: center; gap: 8px; margin: 0; padding: 14px 16px 10px; font-size: 17px; letter-spacing: -.2px; }
  .new { padding: 2px 8px; border-radius: 999px; background: var(--st-action); color: var(--st-on-action); font: 700 10px/1.6 Inter, sans-serif; letter-spacing: .8px; }
  .side { display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 10px; padding: 10px 16px; font-size: 14px; line-height: 1.5; }
  .side svg { width: 18px; margin-top: 2px; }
  .side .label { display: block; font: 700 11px/1.4 Inter, sans-serif; letter-spacing: 1px; text-transform: uppercase; color: var(--st-faint); }
  .free svg { color: #2f7a4a; }
  .paid { background: var(--st-accent); }
  .paid svg { color: var(--st-action); }
  .price { display: block; margin-top: 2px; font-weight: 650; color: var(--st-action); }
  .included { color: var(--st-faint); }
  .soon { font-weight: 500; color: var(--st-faint); }
  .note { margin: 20px 0; padding: 16px; border-radius: 14px; background: var(--st-elevated); font-size: 13px; line-height: 1.55; color: var(--st-muted); }
  .actions { display: grid; gap: 10px; }
`;

export default function Pricing() {
  const { t, language } = useI18n();
  const price = (n: number) => money(n, language);

  return (
    <Page>
      <Wrap>
        <Root>
          <p className="kicker">{t('Free and paid')}</p>
          <h1>{t('Try it free. Pay for depth and for people.')}</h1>
          <p className="lead">{t('Every reading starts free. A purchase opens the full detail, and a session puts you in front of a reader in Seoul.')}</p>

          <ul className="rows">
            {PLAN_ROWS.map(row => {
              const label = priceLabel(row.offer, price);
              return (
                <li className="row" key={row.feature} data-offer={row.offer ?? 'free'}>
                  <h2>{t(row.feature)}{row.isNew && <span className="new">{t('NEW')}</span>}</h2>
                  <div className="side free">
                    <CheckIcon aria-hidden="true"/>
                    <span><span className="label">{t('Free')}</span>{t(row.free)}</span>
                  </div>
                  <div className="side paid">
                    <LockClosedIcon aria-hidden="true"/>
                    <span>
                      <span className="label">{t('Paid')}</span>
                      <span className={row.offer ? undefined : 'included'}>{t(row.paid)}</span>
                      {label && row.offer && <span className="price">{t(OFFERS[row.offer].name)} · {label}{row.soon && <span className="soon"> · {t('Coming soon')}</span>}</span>}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="note">
            {t('First-timer sessions are {minutes} minutes or less and {price} or less; look for the First-timer badge. Prices are samples while SajuTeller is in preview, and payments aren’t live yet: nothing here charges you.')
              .replace('{minutes}', String(OFFERS.introSession.maxMinutes)).replace('{price}', price(OFFERS.introSession.to))}
          </p>

          <div className="actions">
            <ButtonLink to="/today-fortune">{t('Start with today’s fortune, free')}<ArrowRightIcon/></ButtonLink>
            <ButtonLink to={`/experiences?budget=${OFFERS.introSession.to}`} $secondary>{t('See first-timer sessions')}</ButtonLink>
          </div>
        </Root>
      </Wrap>
    </Page>
  );
}
