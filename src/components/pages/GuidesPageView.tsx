import type { CSSProperties } from 'react';

import { Closing, Corners } from '@/components/brand';
import { guides, guidesCopy } from '@/content/guides';
import { useCopy } from '@/i18n/pageCopy';

import { WhatsAppAction } from './AskOnWhatsApp';
import { GuideCards } from './GuideCards';
import './guides.css';

export function GuidesPageView() {
  const t = useCopy(guidesCopy);
  return (
    <main className="pg-guides">
      <section className="b-hero b-hero--plain" data-tone="lilac" style={{ '--next': 'var(--b-paper)' } as CSSProperties}>
        <div className="b-hero__top">
          <h1 className="b-h1 b-h1--mid">{t.title}</h1>
          <p className="b-lead">{t.lead}</p>
        </div>
        <Corners />
      </section>
      <section className="b-sec" data-tone="paper" aria-label={t.name}>
        <GuideCards guides={guides} heading="h2" />
      </section>
      <Closing tone="mango" title={t.closing.title}>
        <WhatsAppAction message={t.closing.message} track="Guides closing" className="b-btn b-btn--lg">{t.closing.cta}</WhatsAppAction>
        <span>{t.closing.note}</span>
      </Closing>
    </main>
  );
}
