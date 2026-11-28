// E9: the "why it fits" lines under a studio card in matched mode.
import { styled } from 'styled-components';
import { CheckIcon, MinusIcon } from '@heroicons/react/24/outline';
import { money } from '../../product/data';
import type { Fit } from '../../product/fit';
import { useI18n } from '../../i18n/i18n';

const Note = styled.div`
  padding:10px 12px;border-radius:12px;background:var(--st-elevated);
  strong{display:block;font-size:13px;font-weight:700;color:var(--st-ink);margin-bottom:4px;}
  ul{list-style:none;margin:0;padding:0;display:grid;gap:3px;}
  li{display:flex;align-items:flex-start;gap:6px;font-size:13px;line-height:18px;color:var(--st-ink);}
  li[data-ok='false']{color:var(--st-faint);}
  svg{width:14px;flex:none;margin-top:2px;}
  li[data-ok='true'] svg{color:var(--st-brand);}
`;

export default function FitNote({ fit }: { fit: Fit }) {
  const { t, language } = useI18n();
  if (!fit.parts.length) return null;
  const names = new Intl.DisplayNames([language], { type: 'language' });
  const fill = (text: string, vars: Record<string, string>) => t(text)
    .replace('{topic}', vars.topic ? t(vars.topic) : '')
    .replace('{language}', vars.language ? names.of(vars.language) ?? vars.language : '')
    .replace('{price}', vars.price ? money(Number(vars.price), language) : '');
  const summary = fit.met === fit.parts.length
    ? t('Fits all your answers')
    : t('Fits {met} of your {n} answers').replace('{met}', String(fit.met)).replace('{n}', String(fit.parts.length));
  return <Note data-fit-note>
    <strong>{summary}</strong>
    <ul>{fit.parts.map(p => <li key={p.key} data-ok={p.ok}>{p.ok ? <CheckIcon aria-hidden="true"/> : <MinusIcon aria-hidden="true"/>}{fill(p.text, p.vars)}</li>)}</ul>
  </Note>;
}
