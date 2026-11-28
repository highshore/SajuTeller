// E9: "What's on your mind?" on the fortune page (천명's 관심고민 sheet). Each chip opens the studio list in
// matched mode, ranked for that topic and the reader's app language, with a reason on every card.
import { Link } from 'react-router-dom';
import { styled } from 'styled-components';
import { useI18n } from '../../i18n/i18n';

const CONCERNS: readonly (readonly [string, string])[] = [['love', 'Love'], ['career', 'Work'], ['wealth', 'Money'], ['general', 'A first reading']];

const Box = styled.div`
  display:grid;gap:10px;margin-top:4px;
  .q{font-size:14px;font-weight:600;color:var(--st-ink);}
  .chips{display:flex;flex-wrap:wrap;gap:8px;}
  .chips a{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--st-accent-line);background:rgb(11 6 16 / 50%);color:var(--st-ink);font-size:14px;font-weight:600;}
  .chips a:focus-visible{outline:2px solid var(--st-action);outline-offset:2px;}
`;

const concernLink = (topic: string, language: string) => `/experiences?${new URLSearchParams({ matched: '1', topic, language })}`;

export default function ConcernChips() {
  const { t, language } = useI18n();
  return <Box>
    <p className="q" id="concern-q">{t('What’s on your mind?')}</p>
    <div className="chips" role="group" aria-labelledby="concern-q">
      {CONCERNS.map(([topic, label]) => <Link key={topic} to={concernLink(topic, language)}>{t(label)}</Link>)}
    </div>
    <p>{t('We’ll list the studios that fit first and say why.')}</p>
  </Box>;
}
