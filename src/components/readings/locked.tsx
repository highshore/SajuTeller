import { useId, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { styled } from 'styled-components';
import { LockClosedIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { useI18n } from '../../i18n/i18n';
import { money } from '../../product/data';
import { lockStep, priceLabel, type LockState, type OfferKey } from '../../product/offers';

// REQ-18: "a rough look is free, the detail is paid" (Cycle 3 feedback).
// Payments are not live, so a lock never charges and never asks for card details: opening it shows the
// content as a labelled preview. Until it is opened the content is blurred, hidden from screen readers
// and not focusable, so nobody reads it by accident and nobody is told it costs money when it did not.

const Box = styled.section`
  position: relative;
  border: 1px solid var(--st-line);
  border-radius: 20px;
  overflow: hidden;
  .content { padding: 18px; }
  .content.closed { filter: blur(6px); opacity: .55; user-select: none; pointer-events: none; max-height: 220px; overflow: hidden; }
  .cover { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 8px; padding: 20px; text-align: center;
    background: linear-gradient(180deg, color-mix(in srgb, var(--st-paper) 40%, transparent) 0%, var(--st-paper) 70%); }
  .cover svg { width: 22px; color: var(--st-action); }
  .cover h3 { margin: 0; font: 500 24px/1.2 'Cormorant Garamond', serif; color: var(--st-ink); }
  .cover p { margin: 0; max-width: 300px; font-size: 13px; line-height: 1.5; color: var(--st-muted); }
  .cover button, .ask button { min-height: 48px; border-radius: 14px; padding: 10px 18px; font: 650 15px/1.3 Inter, sans-serif; cursor: pointer; }
  .cover button { border: 0; background: var(--st-action); color: var(--st-on-action); margin-top: 4px; }
  .ask { display: grid; gap: 10px; }
  .ask .row { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
  .ask button.go { border: 0; background: var(--st-action); color: var(--st-on-action); }
  .ask button.later { border: 1px solid var(--st-accent-line); background: transparent; color: var(--st-ink); }
  .ask a { font-size: 13px; color: var(--st-action); text-decoration: underline; }
  .badge { display: inline-flex; align-items: center; gap: 6px; margin: 14px 18px 0; padding: 4px 10px; border-radius: 999px;
    background: var(--st-accent); color: var(--st-muted); font: 600 12px/1.4 Inter, sans-serif; }
  .badge svg { width: 14px; }
`;

type Props = { offer: OfferKey; title: string; teaser: string; children: ReactNode };

export default function Locked({ offer, title, teaser, children }: Props) {
  const { t, language } = useI18n();
  const [state, setState] = useState<LockState>('closed');
  const headingId = useId();
  const price = priceLabel(offer, n => money(n, language)) ?? '';

  if (state === 'open') {
    return (
      <Box aria-labelledby={headingId} data-lock={offer} data-state="open">
        <span className="badge"><SparklesIcon aria-hidden="true"/><span id={headingId}>{t('{name}: preview, no charge').replace('{name}', t(title))}</span></span>
        <div className="content">{children}</div>
      </Box>
    );
  }

  return (
    <Box aria-labelledby={headingId} data-lock={offer} data-state={state}>
      <div className="content closed" aria-hidden="true" inert>{children}</div>
      <div className="cover">
        <LockClosedIcon aria-hidden="true"/>
        <h3 id={headingId}>{t(title)}</h3>
        {state === 'closed' ? <>
          <p>{t(teaser)}</p>
          <button type="button" onClick={() => setState(s => lockStep(s, 'unlock'))}>{t('Unlock for {price}').replace('{price}', price)}</button>
        </> : (
          <div className="ask" role="status">
            <p>{t('Payments aren’t live yet. While SajuTeller is in preview, this opens without charge.')}</p>
            <div className="row">
              <button type="button" className="go" onClick={() => setState(s => lockStep(s, 'confirm'))}>{t('Open the preview')}</button>
              <button type="button" className="later" onClick={() => setState(s => lockStep(s, 'cancel'))}>{t('Not now')}</button>
            </div>
            <Link to="/pricing">{t('See what’s free and what’s paid')}</Link>
          </div>
        )}
      </div>
    </Box>
  );
}
