'use client';

import { useLocale, useTranslations } from 'next-intl';
import { type CSSProperties, type FormEvent, useRef, useState } from 'react';

import { Action, Closing, Corners, useWhatsApp } from '@/components/brand';
import { priceInMillions, servicePricesMillion } from '@/config/offers';
import type { LandingPage, SiteSettings } from '@/features/cms/types';
import { trackClientAnalyticsEvent } from '@/lib/analyticsClient';
import { formConsentCopy } from '@/content/legal/formConsent';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';
import { csrfFetch } from '@/lib/clientCsrf';
import { plainHeading } from './sectionContent';

import './contact.css';

type ContactPageViewProps = {
  page: LandingPage;
  settings?: Pick<SiteSettings, 'contact'>;
  initialInterest?: string;
  initialOverview?: string;
  /** Raw ?interest= key. */
  interestKey?: string;
};

// `category` is the value /api/contact accepts; `need` is the matching answer in the message sentence.
const services = [
  { key: 'website', category: 'Website Development', need: 0 },
  { key: 'landing', category: 'High-Conversion Landing Page', need: 0 },
  { key: 'shop', category: 'Online Shop / E-Commerce', need: 1 },
  { key: 'tool', category: 'Custom Web App Development', need: 2 },
  { key: 'ai', category: 'AI for Business', need: 10 },
  { key: 'video', category: 'Marketing Videos', need: 11 },
  { key: 'mobile', category: 'Mobile App Development (React Native)', need: 3 },
  { key: 'email', category: 'Professional Business Email', need: 4 },
  { key: 'partnership', category: 'Partnership / Referral', need: 9 }
] as const;

type Blank = 'business' | 'need' | 'start';

// Product links (?interest=…) that have their own answer in the sentence.
const needByInterest: Record<string, number> = { psikotest: 5, hris: 6, 'hris-custom': 6, flowraze: 7, lms: 8 };

type Status = 'idle' | 'saving' | 'success' | 'error';

// The form is taller than the thank-you card, so bring the card into view on phones.
const focusOnMount = (element: HTMLElement | null) => element?.focus();

export function ContactPageView({ page, settings, initialInterest, initialOverview, interestKey = '' }: ContactPageViewProps) {
  const t = useTranslations('contact');
  const legal = useCopy(formConsentCopy);
  const locale = useLocale();
  const price = locale === 'id' ? priceInMillions.id : priceInMillions.en;
  const whatsApp = useWhatsApp();
  const contact = settings?.contact;
  const emailValue = contact?.emailValue || 'care@vanaila.com';
  const emailHref = contact?.emailHref || 'mailto:care@vanaila.com';
  const whatsappValue = contact?.whatsappValue || '+62 851 7441 3323';

  const linked = services.find((service) => service.category === initialInterest);

  const [picks, setPicks] = useState<Record<Blank, number>>({
    business: 0,
    need: needByInterest[interestKey] ?? linked?.need ?? 0,
    start: 0
  });
  const [interests, setInterests] = useState<string[]>(linked ? [linked.category] : []);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [emailField, setEmailField] = useState('');
  const [overview, setOverview] = useState(initialOverview ?? '');
  const [offers, setOffers] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [needsInterest, setNeedsInterest] = useState(false);
  const firstChip = useRef<HTMLButtonElement>(null);

  // The CMS holds one language: its texts lead in English, the translations lead elsewhere.
  const section = (id: string) => (locale === 'en' ? page.sections.find((item) => item.id === id) : undefined);
  const hero = section('contact-hero');
  const brief = section('contact-form');

  const options = t.raw('options') as Record<Blank, string[]>;
  const sentence = t.raw('sentence') as string;
  const sentenceParts = sentence.split(/\{(\w+)\}/);
  const message = sentence.replace(/\{(\w+)\}/g, (_, blank: Blank) => options[blank][picks[blank]]);
  const questions = t.raw('faq') as Array<{ ask: string; answer: string }>;
  const steps = t.raw('steps') as Array<{ heading: string; body: string }>;
  const closing = t('closingTitle').split('|');

  const toggle = (category: string) => {
    setNeedsInterest(false);
    setInterests((prev) => (prev.includes(category) ? prev.filter((item) => item !== category) : [...prev, category]));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (interests.length === 0) {
      setNeedsInterest(true);
      firstChip.current?.focus();
      return;
    }
    setStatus('saving');
    setErrorMsg('');
    try {
      const res = await csrfFetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          company,
          email: emailField,
          serviceCategory: interests.join(', '),
          projectOverview: overview,
          offers
        })
      });
      if (!res.ok) {
        setStatus('error');
        setErrorMsg(t(res.status === 429 ? 'errorTooMany' : 'errorSend'));
        return;
      }
      setStatus('success');
      void trackClientAnalyticsEvent('contact_submit', interests.join(', '));
    } catch {
      setStatus('error');
      setErrorMsg(t('errorSend'));
    }
  };

  return (
    <main className="pg-contact">
      <section className="b-hero b-hero--plain" data-tone="lilac">
        <div className="b-hero__top">
          <h1 className="b-h1 b-h1--mid">{plainHeading(hero?.heading || t('title'))}</h1>
          <div className="co-say" role="group" aria-label={t('sentenceLabel')}>
            <p>
              {sentenceParts.map((part, index) => {
                if (index % 2 === 0) return part;
                const blank = part as Blank;
                return (
                  <select
                    key={blank}
                    aria-label={t(`blanks.${blank}`)}
                    value={picks[blank]}
                    onChange={(event) => setPicks({ ...picks, [blank]: Number(event.target.value) })}
                  >
                    {options[blank].map((option, value) => (
                      <option key={option} value={value}>
                        {option}
                      </option>
                    ))}
                  </select>
                );
              })}
            </p>
          </div>
          <div className="b-btns">
            <Action href={whatsApp(message)} track="Contact hero WhatsApp" className="b-btn b-btn--lg">
              {t('sendWhatsApp')}
            </Action>
            <Action href="#brief" track="Contact hero brief anchor" className="b-btn b-btn--lg b-btn--line">
              {t('writeBrief')}
            </Action>
          </div>
          <p>{hero?.body || t('heroNote')}</p>
        </div>
        <Corners />
      </section>

      <section className="b-sec" data-tone="violet" id="brief">
        <div className="co-brief">
          <div className="b-col">
            <h2 className="b-h2--big">{plainHeading(brief?.heading || t('briefHeading'))}</h2>
            <p className="b-lead">{brief?.body || t('briefBody')}</p>
            <ul className="b-ticks">
              {(t.raw('briefTips') as string[]).map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
          {status === 'success' ? (
            <div className="b-card co-done" data-tone="white" role="status" tabIndex={-1} ref={focusOnMount}>
              <p className="b-serif">{t('successTitle')}</p>
              <p className="b-lead">{t('successBody', { email: emailField })}</p>
            </div>
          ) : (
            <form className="b-card" data-tone="white" onSubmit={handleSubmit}>
              <div className="co-pair">
                <label className="b-field">
                  {t('labelName')}
                  <input
                    className="b-input"
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </label>
                <label className="b-field">
                  {t('labelEmail')}
                  <input
                    className="b-input"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder={t('placeholderEmail')}
                    required
                    maxLength={254}
                    value={emailField}
                    onChange={(event) => setEmailField(event.target.value)}
                  />
                </label>
              </div>
              <label className="b-field">
                {t('labelCompany')}
                <input
                  className="b-input"
                  type="text"
                  name="company"
                  autoComplete="organization"
                  maxLength={160}
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                />
              </label>
              <fieldset aria-describedby={needsInterest ? 'contact-interest-error' : undefined}>
                <legend>{t('labelInterest')}</legend>
                <div className="b-pills">
                  {services.map((service, index) => (
                    <button
                      key={service.key}
                      ref={index === 0 ? firstChip : undefined}
                      type="button"
                      className="b-pill"
                      aria-pressed={interests.includes(service.category)}
                      onClick={() => toggle(service.category)}
                    >
                      {t(`services.${service.key}`)}
                    </button>
                  ))}
                </div>
                {needsInterest ? (
                  <p className="co-error" id="contact-interest-error" role="alert">
                    {t('errorInterest')}
                  </p>
                ) : null}
              </fieldset>
              <label className="b-field">
                {t('labelOverview')}
                <textarea
                  className="b-input"
                  name="projectOverview"
                  rows={5}
                  placeholder={t('placeholderOverview')}
                  required
                  maxLength={5000}
                  value={overview}
                  onChange={(event) => setOverview(event.target.value)}
                />
              </label>
              <label className="b-tick">
                <input type="checkbox" name="offers" checked={offers} onChange={(event) => setOffers(event.target.checked)} />
                <span>{legal.offers}</span>
              </label>
              {errorMsg ? (
                <p className="co-error" role="alert">
                  {errorMsg}{' '}
                  <Action className="b-link" href={whatsApp(overview)} track="Contact form error WhatsApp">
                    {t('errorWhatsApp')}
                  </Action>
                </p>
              ) : null}
              <button type="submit" className="b-btn b-btn--lg" disabled={status === 'saving'}>
                {status === 'saving' ? t('submitting') : brief?.ctaLabel || t('submit')}
              </button>
              <p className="co-small">
                {legal.contact} <Link href="/privacy-policy">{legal.policy}</Link>.
              </p>
            </form>
          )}
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="white">
        <div className="b-head">
          <h2 className="b-h2">{t('stepsHeading')}</h2>
        </div>
        <ol className="b-steps" style={{ '--cols': 3 } as CSSProperties}>
          {steps.map((step) => (
            <li key={step.heading}>
              <h3 className="b-h4">{plainHeading(step.heading)}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="b-sec" data-tone="mango">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2--big">{t('channelsHeading')}</h2>
            <p className="b-lead">{t('channelsBody')}</p>
          </div>
          <div className="b-rows">
            <Action className="b-row" href={whatsApp(t('message'))} track="Contact WhatsApp channel">
              <span>WhatsApp</span>
              <span>{whatsappValue}</span>
            </Action>
            <Action className="b-row" href={emailHref} track="Contact email channel">
              <span>Email</span>
              <span>{emailValue}</span>
            </Action>
            <Action
              className="b-row"
              href={`mailto:${emailValue}?subject=${encodeURIComponent(t('meetSubject'))}&body=${encodeURIComponent(t('meetMessage'))}`}
              track="Contact meet invite CTA"
            >
              <span>Google Meet</span>
              <span>{t('meetValue')}</span>
            </Action>
            <div className="b-row">
              <span>{t('officeLabel')}</span>
              <span>{t('officeValue')}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="b-sec" data-tone="paper">
        <div className="b-two">
          <h2 className="b-h2">{t('faqHeading')}</h2>
          <div className="b-faq">
            <details open>
              <summary>{t('costQuestion')}</summary>
              <p>
                {t('costAnswer', {
                  website: price(servicePricesMillion['service-website-development']),
                  shop: price(servicePricesMillion['service-secure-online-shops']),
                  tool: price(servicePricesMillion['service-custom-business-tools']),
                  ai: price(servicePricesMillion['service-ai-for-business']),
                  video: price(servicePricesMillion['service-marketing-videos']),
                  mobile: price(servicePricesMillion['service-mobile-business-app'])
                })}
              </p>
            </details>
            {questions.map((question) => (
              <details key={question.ask}>
                <summary>{question.ask}</summary>
                <p>{question.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Closing
        tone="pink"
        title={
          <>
            {closing[0]}
            <br />
            {closing[1]}
          </>
        }
      >
        <Action href={whatsApp(t('message'))} track="Contact closing" className="b-btn b-btn--lg">
          {t('closingCta')}
        </Action>
        <span>{t('closingNote')}</span>
      </Closing>
    </main>
  );
}
