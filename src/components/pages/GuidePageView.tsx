import { useLocale } from 'next-intl';
import type { CSSProperties } from 'react';

import { Action, Closing, Corners } from '@/components/brand';
import { GuideBody, sectionId, type LinkTo } from '@/components/guides/GuideBody';
import { guideFiles, guides, guidesCopy } from '@/content/guides';
import type { Guide } from '@/content/guides/types';
import { Link } from '@/i18n/navigation';
import { copyFor, useCopy } from '@/i18n/pageCopy';

import { WhatsAppAction } from './AskOnWhatsApp';
import { GuideCards } from './GuideCards';
import { formatDateLabel } from './sectionContent';
import './guides.css';

const link: LinkTo = ({ href = '', children }) => <Action href={href} className="">{children}</Action>;

export function GuidePageView({ guide }: { guide: Guide }) {
  const locale = useLocale();
  const t = useCopy(guidesCopy);
  const copy = copyFor(guide.copy, locale);
  const file = guideFiles(guide.slug, locale);
  const download = (place: string) => (
    <a className="b-btn" href={file.pdf} target="_blank" rel="noopener" data-analytics-event="cta_click" data-analytics-label={`Guide PDF ${place}: ${guide.slug}`}>
      {t.download}
    </a>
  );

  return (
    <main className="pg-guides">
      <section className="b-hero b-hero--plain" data-tone={guide.tone} style={{ '--next': 'var(--b-paper)' } as CSSProperties}>
        <div className="b-hero__top gd-top">
          <div className="b-col">
            <nav className="b-crumb" aria-label={t.breadcrumb}><Link href="/guides">{t.name}</Link></nav>
            <h1 className="b-h1--mid">{copy.title}</h1>
            <p className="b-lead">{copy.lead}</p>
            {download('hero')}
            <span className="b-note">{t.size(file.pages, file.kb)}</span>
          </div>
          <img src={file.cover} alt="" width={595} height={842} decoding="async" />
        </div>
        <Corners />
      </section>

      <section className="b-sec" data-tone="paper">
        <div className="gd-body">
          <article className="b-prose"><GuideBody sections={copy.sections} link={link} /></article>
          <aside className="gd-side">
            <nav aria-labelledby="guide-contents">
              <h2 className="b-h4" id="guide-contents">{t.contents}</h2>
              <ol>{copy.sections.map(({ title }, index) => <li key={title}><a href={`#${sectionId(index)}`}>{title}</a></li>)}</ol>
            </nav>
            {download('side')}
            <span className="b-note">{t.updated} {formatDateLabel(guide.updated, locale)}</span>
          </aside>
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="lilac">
        <h2 className="b-h2">{t.others}</h2>
        <GuideCards guides={guides.filter(({ slug }) => slug !== guide.slug)} heading="h3" />
      </section>

      <Closing tone={guide.tone === 'coral' ? 'mango' : 'coral'} title={copy.offer.title}>
        <p>{copy.offer.text}</p>
        <WhatsAppAction message={copy.offer.message} track={`Guide closing: ${guide.slug}`} className="b-btn b-btn--lg">{copy.offer.cta}</WhatsAppAction>
        <span>{t.closing.note}</span>
      </Closing>
    </main>
  );
}
