'use client';

import { useLocale } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { cookieQuestionCopy } from '@/content/legal/cookieQuestion';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';
import { askAgain, currentConsent, onAskAgain, saveConsent } from '@/lib/consentClient';

import './cookie-question.css';

const purposes = ['statistics', 'marketing'] as const;

/** Asks what we may measure. Both answers are one press away and look the same, so saying no is as easy as yes. */
export function CookieQuestion({ google, meta }: { google: boolean; meta: boolean }) {
  const t = useCopy(cookieQuestionCopy);
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [choice, setChoice] = useState({ statistics: false, marketing: false });
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // A browser that sends "do not sell or share" has already answered; its owner can still allow more on the cookie page.
    const refused = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
    setOpen(!currentConsent() && !refused);
    return onAskAgain(() => {
      const { statistics = false, marketing = false } = currentConsent() ?? {};
      setChoice({ statistics, marketing });
      setChoosing(true);
      setOpen(true);
      requestAnimationFrame(() => title.current?.focus());
    });
  }, []);

  if (!open) return null;

  const answer = async (statistics: boolean, marketing: boolean) => {
    setBusy(true);
    const saved = await saveConsent({ statistics, marketing }, locale);
    setBusy(false);
    setFailed(!saved);
    if (saved) setOpen(false);
  };

  return (
    <section className="b-card g-ask" data-tone="white" aria-label={t.label}>
      <h2 className="b-h4" tabIndex={-1} ref={title}>{t.title}</h2>
      <p>{t.text} <Link href="/cookie-policy">{t.more}</Link></p>
      {choosing ? (
        <div className="g-ask__list">
          <label>
            <input type="checkbox" checked disabled readOnly />
            <span><strong>{t.necessary[0]}</strong> {t.necessary[1]}</span>
          </label>
          {purposes.map((purpose) => (
            <label key={purpose}>
              <input type="checkbox" checked={choice[purpose]} onChange={(event) => setChoice({ ...choice, [purpose]: event.target.checked })} />
              <span><strong>{t[purpose][0]}</strong> {t[purpose][1]} {google ? t.google[purpose] : ''} {meta && purpose === 'marketing' ? t.meta : ''}</span>
            </label>
          ))}
        </div>
      ) : null}
      {failed ? <p role="alert">{t.failed}</p> : null}
      <div className="g-ask__btns">
        <button type="button" className="b-btn b-btn--sm" disabled={busy} onClick={() => answer(true, true)}>{t.all}</button>
        <button type="button" className="b-btn b-btn--sm" disabled={busy} onClick={() => answer(false, false)}>{t.none}</button>
        {choosing ? (
          <button type="button" className="b-btn b-btn--sm b-btn--line" disabled={busy} onClick={() => answer(choice.statistics, choice.marketing)}>{t.save}</button>
        ) : (
          <button type="button" className="b-link" onClick={() => setChoosing(true)}>{t.choose}</button>
        )}
      </div>
    </section>
  );
}

/** Opens the question again: in the footer and on the privacy pages. */
export function CookieSettingsButton({ className = 'b-btn b-btn--sm' }: { className?: string }) {
  const t = useCopy(cookieQuestionCopy);
  return <button type="button" className={className} onClick={askAgain}>{t.settings}</button>;
}
