'use client';

import { useLocale } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { spotlightClip, spotlightCopy, spotlightDesigns, type SpotlightDesign, type SpotlightSlug } from '@/config/spotlight';
import { templateAsset } from '@/config/template-asset';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

import { Action, useWhatsApp, type Tone } from './index';
import './template-spotlight.css';

type TemplateSpotlightProps = {
  /** Page name for analytics, e.g. "Home". */
  place: string;
  /** The design shown first. */
  first: SpotlightSlug;
  designs?: readonly SpotlightDesign[];
  tone?: Tone;
};

/** Designs to try, the featured ones unless the page brings its own list. Each one plays a short clip once when it is picked, so nothing keeps moving on its own. */
export function TemplateSpotlight({ place, first, designs = spotlightDesigns, tone = 'ink' }: TemplateSpotlightProps) {
  const language: Locale = useLocale() === 'id' ? 'id' : 'en';
  const copy = spotlightCopy[language];
  const whatsApp = useWhatsApp();
  const [active, setActive] = useState<SpotlightSlug>(first);
  const video = useRef<HTMLVideoElement>(null);
  const design = designs.find((item) => item.slug === active) ?? designs[0];

  useEffect(() => {
    const element = video.current;
    if (!element || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        // Browsers may refuse to autoplay (for example in low power mode); the still picture stays.
        element.play()?.catch(() => undefined);
      },
      { threshold: 0.5 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [active]);

  const pick = (slug: SpotlightSlug) => {
    setActive(slug);
    if (slug === active && video.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.current.currentTime = 0;
      video.current.play()?.catch(() => undefined);
    }
  };

  return (
    <section className="b-sec b-spot" data-tone={tone}>
      <div className="b-spot__top">
        <h2 className="b-h2--big">{copy.heading}</h2>
        <div className="b-col">
          <p className="b-lead">{copy.lead}</p>
          <strong className="b-price">{copy.price}</strong>
        </div>
      </div>
      <div className="b-spot__body">
        <div role="group" aria-label={copy.choose} className="b-spot__list">
          {designs.map((item) => (
            <button key={item.slug} type="button" aria-pressed={item.slug === active} onClick={() => pick(item.slug)}>
              {item.trade[language]}
            </button>
          ))}
        </div>
        <Link className="b-spot__shot" href={`/templates/${design.slug}`} tabIndex={-1} aria-hidden="true" data-cursor="view">
          <video
            key={design.slug}
            ref={video}
            src={templateAsset(spotlightClip(design.slug))}
            poster={templateAsset(design.image)}
            width={1440}
            height={900}
            preload="none"
            muted
            playsInline
          />
        </Link>
        <div className="b-spot__say">
          <p aria-live="polite">{design.line[language]}</p>
          <div className="b-btns">
            <Action href={`/templates/${design.slug}`} track={`${place} spotlight: ${design.name}`}>
              {copy.open}
              <span className="sr-only"> {design.name}</span>
            </Action>
            <Action
              href={whatsApp(copy.message(design.name))}
              track={`${place} spotlight, WhatsApp: ${design.name}`}
              className="b-btn b-btn--line"
            >
              {copy.want}
            </Action>
          </div>
          <Action href="/templates" track={`${place} spotlight: all designs`} className="b-link">
            {copy.all}
          </Action>
        </div>
      </div>
    </section>
  );
}
