'use client';

import { useState } from 'react';

import { Action, Closing, HeroCut, useWhatsApp, type Tone } from '@/components/brand';
import { productLinks } from '@/config/offers';
import { studioCopy } from '@/content/studio';
import { useCopy } from '@/i18n/pageCopy';

import './studio.css';

// The tools carry the names they have inside Studio. Texts are in src/content/studio.ts, in the same order.
const tools: Array<{ tone: Tone; tool: string }> = [
  { tone: 'mango', tool: 'Document Studio' },
  { tone: 'sky', tool: 'CV & Resume Builder' },
  { tone: 'coral', tool: 'Social Content Generator' },
  { tone: 'violet', tool: 'PDF tools' },
  { tone: 'pink', tool: 'Image Converter' },
  { tone: 'lilac', tool: 'OCR Text Extractor' }
];

export function AtelierPageView() {
  const whatsApp = useWhatsApp();
  const t = useCopy(studioCopy);
  const [active, setActive] = useState(0);
  const current = { ...tools[active], ...t.finder.jobs[active] };

  return (
    <main className="pg-studio">
      <section className="b-hero" data-tone="pink" style={{ '--next': '#fff' } as React.CSSProperties}>
        <div className="b-hero__top">
          <h1 className="b-h1">{t.hero.title}</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <div className="b-serif">{t.hero.accent}</div>
            <p>{t.hero.text}</p>
            <strong className="b-price">{t.hero.price}</strong>
            <Action href={productLinks.studio} track="Studio hero">
              {t.open}
            </Action>
          </div>
          <img
            className="b-screen"
            src="/atelier/atelier-home.png"
            alt={t.hero.alt}
            width={1440}
            height={900}
            fetchPriority="high"
          />
        </div>
        <HeroCut />
      </section>

      <section className="b-sec b-sec--edge b-stack" data-tone="white">
        <div className="b-head">
          <h2 className="b-h2--big">{t.finder.heading}</h2>
          <p className="b-lead">{t.finder.lead}</p>
        </div>
        <div className="finder">
          <div className="jobs" role="group" aria-label={t.finder.label}>
            {t.finder.jobs.map(({ job }, index) => (
              <button
                key={job}
                type="button"
                className="job"
                data-tone={tools[index].tone}
                aria-pressed={index === active}
                onClick={() => setActive(index)}
              >
                {job}
              </button>
            ))}
          </div>
          <div className="answer" data-tone={current.tone} aria-live="polite">
            <h3 className="b-h2--big">{current.tool}</h3>
            <p className="b-lead">{current.text}</p>
            <div className="b-rows">
              <div className="b-row">
                <span>{t.finder.bring}</span>
                <span>{current.bring}</span>
              </div>
              <div className="b-row">
                <span>{t.finder.leave}</span>
                <span>{current.leave}</span>
              </div>
            </div>
            <Action href={productLinks.studio} track={`Studio finder: ${current.tool}`}>
              {t.open}
            </Action>
          </div>
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="plum">
        <div className="b-two b-two--mid">
          <h2 className="b-h2--big">{t.local.heading}</h2>
          <p className="b-lead">{t.local.lead}</p>
        </div>
        <ol className="b-steps" style={{ '--cols': 3 } as React.CSSProperties}>
          {t.local.steps.map((step) => (
            <li key={step.title}>
              <h3 className="b-h4">{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="b-sec b-stack" data-tone="lilac">
        <img
          className="desk"
          src="/atelier/atelier-workspace-tools.png"
          alt={t.workspace.alt}
          width={1140}
          height={420}
          loading="lazy"
          decoding="async"
        />
        <div className="b-two">
          <h2 className="b-h2">{t.workspace.heading}</h2>
          <p className="b-lead">{t.workspace.lead}</p>
        </div>
      </section>

      <section className="b-sec" data-tone="white">
        <div className="b-two faqs">
          <div className="b-col wide">
            <h2 className="b-h2">{t.faqHeading}</h2>
            <div className="b-faq">
              {t.faq.map((item, index) => (
                <details key={item.question} open={index === 0}>
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
          <aside className="b-card" data-tone="mango">
            <h2 className="b-h3">{t.custom.heading}</h2>
            <p>{t.custom.text}</p>
            <strong className="b-price">{t.custom.price}</strong>
            <Action href={whatsApp(t.custom.message)} track="Studio custom tool">
              {t.custom.cta}
            </Action>
          </aside>
        </div>
      </section>

      <Closing tone="pink" title={t.closing.title}>
        <Action href={productLinks.studio} track="Studio closing" className="b-btn b-btn--lg">
          {t.open}
        </Action>
        <span>{t.closing.note}</span>
      </Closing>
    </main>
  );
}
