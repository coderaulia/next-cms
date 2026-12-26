'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import { Action, Closing, Corners, useWhatsApp } from '@/components/brand';
import { templateGroups, type TemplateMetadata } from '@/components/templates/registry';
import { templateAsset } from '@/config/template-asset';
import { templatesCopy } from '@/content/templates';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';

import './templates.css';

type TemplatesPageViewProps = {
  templates: TemplateMetadata[];
  /** The filter that is on when the page opens. */
  initialGroup?: Group | null;
};

type Group = (typeof templateGroups)[number];

const FIRST_SHOWN = 8;
const SUGGESTED = 'dapur-bunda';

const heroPictures = ['senyum-klinik', 'kopi-senja', 'iron-fit'];

export function TemplatesPageView({ templates, initialGroup = null }: TemplatesPageViewProps) {
  const whatsApp = useWhatsApp();
  const t = useCopy(templatesCopy);
  const [group, setGroup] = useState<Group | null>(initialGroup);
  const [showAll, setShowAll] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [need, setNeed] = useState(0);
  const [business, setBusiness] = useState('');
  const gridRef = useRef<HTMLDivElement>(null);
  const pickRef = useRef<HTMLHeadingElement>(null);

  const matching = useMemo(
    () => (group ? templates.filter((template) => template.group === group) : templates),
    [templates, group]
  );
  const shown = showAll ? matching : matching.slice(0, FIRST_SHOWN);
  const hidden = matching.length - shown.length;
  const choice =
    templates.find((template) => template.slug === (picked ?? SUGGESTED)) ?? templates[0];

  // The "show more" button disappears, so keyboard users continue at the first design it added.
  useEffect(() => {
    if (showAll) gridRef.current?.querySelectorAll('button')[FIRST_SHOWN]?.focus({ preventScroll: true });
  }, [showAll]);

  const options = choice?.group === 'Mobile apps' ? t.appNeeds : t.needs;

  const choose = (slug: string) => {
    setPicked(slug);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    pickRef.current?.focus({ preventScroll: true });
    pickRef.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  };

  const message = choice ? t.message(choice.name, options[need].words, business.trim()) : '';

  return (
    <main className="pg-templates">
      <section className="b-hero b-hero--plain" data-tone="mango" style={{ '--next': 'var(--b-paper)' } as React.CSSProperties}>
        <div className="b-hero__top tpl-top">
          <h1 className="b-h1">
            {t.title[0]}
            <br />
            {t.title[1]}
          </h1>
          <div className="b-col">
            <p className="b-lead">{t.lead(templates.length)}</p>
            <strong className="b-price">{t.price}</strong>
            <Action href="#designs" track="Templates hero" className="b-btn b-btn--lg">
              {t.see}
            </Action>
          </div>
        </div>
        <div className="tpl-trio">
          {heroPictures.map((slug, index) => (
            <img
              key={slug}
              src={templateAsset(`/templates-static/previews/${slug}.jpg`)}
              alt={t.heroPictures[index]}
              width={1440}
              height={900}
              {...(index === 1 ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })}
            />
          ))}
        </div>
        <Corners />
      </section>

      <section className="b-sec b-stack" data-tone="paper" id="designs">
        <div className="b-head">
          <h2 className="b-h2">{t.filterHeading}</h2>
          <div role="group" aria-label={t.filterLabel} className="b-pills">
            {[null, ...templateGroups].map((option) => (
              <button
                key={option ?? 'all'}
                type="button"
                className="b-pill"
                aria-pressed={option === group}
                onClick={() => setGroup(option)}
              >
                {option ? t.groups[option] : t.all}{' '}
                <span className="tpl-n">
                  {option ? templates.filter((template) => template.group === option).length : templates.length}
                </span>
              </button>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">
            {t.showing(shown.length, matching.length)}
          </p>
        </div>

        <div className="b-cards tpl-grid" ref={gridRef}>
          {shown.map((template) => {
            const isPicked = template.slug === picked;
            return (
              <article key={template.slug} className="b-card tpl-card" data-tone="white">
                <Link href={`/templates/${template.slug}`} tabIndex={-1} aria-hidden="true" data-cursor="view">
                  <img src={templateAsset(template.previewImage)} alt="" width={1440} height={900} loading="lazy" decoding="async" />
                </Link>
                <h3 className="b-h4">
                  {template.name} <span>{template.trade}</span>
                </h3>
                <p>{template.description}</p>
                <div className="tpl-do">
                  <button type="button" className="b-pill" aria-pressed={isPicked} onClick={() => choose(template.slug)}>
                    {isPicked ? t.chosen : t.choose}
                    <span className="sr-only"> {template.name}</span>
                  </button>
                  <Link className="b-link" href={`/templates/${template.slug}`}>
                    {t.live}<span className="sr-only"> {template.name}</span>
                  </Link>
                </div>
              </article>
            );
          })}
          <article className="b-card tpl-none" data-tone="pink">
            <h3 className="b-h3">{t.none.title}</h3>
            <p>{t.none.text}</p>
            <Action
              href={whatsApp(t.none.message)}
              track="Templates own design"
            >
              {t.none.cta}
            </Action>
          </article>
        </div>

        {hidden > 0 ? (
          <button type="button" className="b-btn b-btn--lg tpl-more" onClick={() => setShowAll(true)}>
            {t.more(hidden)}
          </button>
        ) : null}
      </section>

      {choice ? (
        <section className="b-sec" data-tone="plum" id="yours">
          <div className="b-two b-two--mid">
            <div className="b-col tpl-pick">
              <h2 className="b-h2--big" ref={pickRef} tabIndex={-1}>
                {picked ? t.picked(choice.name) : t.suggested(choice.name)}
              </h2>
              <img
                src={templateAsset(choice.previewImage)}
                alt={t.picture(choice.name)}
                width={1440}
                height={900}
                loading="lazy"
                decoding="async"
              />
              <a className="b-link" href="#designs">
                {t.another}
              </a>
            </div>
            <div className="b-card tpl-ask" data-tone="white">
              <h3 className="b-h4" id="tpl-need">
                {t.needHeading}
              </h3>
              <div role="group" aria-labelledby="tpl-need" className="tpl-opts">
                {options.map(({ label, price }, index) => (
                  <button
                    key={label}
                    type="button"
                    className="b-pill"
                    aria-pressed={index === need}
                    onClick={() => setNeed(index)}
                  >
                    <span>{label}</span> <span>{price}</span>
                  </button>
                ))}
              </div>
              <label className="b-field">
                {t.business}
                <input
                  className="b-input"
                  type="text"
                  placeholder={t.businessExample}
                  autoComplete="organization"
                  maxLength={80}
                  value={business}
                  onChange={(event) => setBusiness(event.target.value)}
                />
              </label>
              <div className="b-well" aria-live="polite">
                {message}
              </div>
              <Action href={whatsApp(message)} track={`Templates pick: ${choice.name}`}>
                {t.send}
              </Action>
            </div>
          </div>
        </section>
      ) : null}

      <section className="b-sec b-stack" data-tone="lilac">
        <div className="b-head">
          <h2 className="b-h2">{t.stepsHeading}</h2>
        </div>
        <ol className="b-steps">
          {t.steps.map((step) => (
            <li key={step.heading}>
              <h3 className="b-h4">{step.heading}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="b-sec" data-tone="white">
        <div className="b-two">
          <h2 className="b-h2">{t.questionsHeading}</h2>
          <div className="b-faq">
            {t.questions.map(({ ask, answer }, index) => (
              <details key={ask} open={index === 0}>
                <summary>{ask}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Closing tone="mango" title={t.closing.title}>
        <Action
          href={whatsApp(picked ? message : t.closing.message)}
          track="Templates closing"
          className="b-btn b-btn--lg"
        >
          {t.closing.cta}
        </Action>
        <span>{t.closing.note}</span>
      </Closing>
    </main>
  );
}
