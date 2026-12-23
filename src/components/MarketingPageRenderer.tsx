import type { CSSProperties } from 'react';

import type { LandingPage, PageSection } from '@/features/cms/types';

import { Action, Closing, Corners, HeroCut, type Tone } from './brand';
import { WhatsAppAction } from './pages/AskOnWhatsApp';
import { hasRealCover } from './pages/listing';
import { paragraphs } from './pages/sectionContent';
import { plainHeading } from '@/components/pages/sectionContent';
import './pages/marketing.css';

type MarketingPageRendererProps = {
  page: LandingPage;
};

const sectionTones: Tone[] = ['paper', 'lilac'];

const hasPicture = (section: PageSection) => section.layout === 'split' && hasRealCover(section.mediaImage ?? '');

function SectionText({ section }: { section: PageSection }) {
  return (
    <div className="b-lead mk-text">
      {paragraphs(section.body).map((text, index) => (
        <p key={index}>{text}</p>
      ))}
    </div>
  );
}

function SectionAction({ section }: { section: PageSection }) {
  if (!section.ctaHref) return null;
  return (
    <Action href={section.ctaHref} track={section.ctaLabel || section.heading || 'Marketing section CTA'}>
      {section.ctaLabel || 'Learn more'}
    </Action>
  );
}

function PageHero({ section, next }: { section: PageSection; next: string }) {
  const style = { '--next': next } as CSSProperties;
  if (hasPicture(section)) {
    return (
      <section className="b-hero" data-tone="violet" style={style} id={section.id}>
        <div className="b-hero__top">
          <h1 className="b-h1--mid">{plainHeading(section.heading)}</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <SectionText section={section} />
            <SectionAction section={section} />
          </div>
          <img className="b-screen" src={section.mediaImage} alt={section.mediaAlt || section.heading} fetchPriority="high" />
        </div>
        <HeroCut />
      </section>
    );
  }
  return (
    <section className="b-hero b-hero--plain" data-tone="violet" style={style} id={section.id}>
      <div className="b-hero__top">
        <h1 className="b-h1--mid">{plainHeading(section.heading)}</h1>
        <SectionText section={section} />
        <div className="b-btns">
          <SectionAction section={section} />
        </div>
      </div>
      <Corners />
    </section>
  );
}

/** Any CMS page without its own design: first section as the hero, the others below it, then the closing. */
export function MarketingPageRenderer({ page }: MarketingPageRendererProps) {
  const [hero, ...sections] = page.sections;

  return (
    <main className="pg-marketing">
      {hero ? <PageHero section={hero} next={sections.length > 0 ? 'var(--b-paper)' : '#ffc83d'} /> : null}
      {sections.map((section, index) => (
        <section className="b-sec" key={section.id} data-tone={sectionTones[index % 2]} id={section.id}>
          <div className={`b-two${hasPicture(section) ? ' b-two--mid' : ''}`}>
            {hasPicture(section) ? (
              <>
                <div className="b-col">
                  <h2 className="b-h2--big">{plainHeading(section.heading)}</h2>
                  <SectionText section={section} />
                  <SectionAction section={section} />
                </div>
                <img className="mk-image" src={section.mediaImage} alt={section.mediaAlt || section.heading} loading="lazy" decoding="async" />
              </>
            ) : (
              <>
                <h2 className="b-h2--big">{plainHeading(section.heading)}</h2>
                <div className="b-col">
                  <SectionText section={section} />
                  <SectionAction section={section} />
                </div>
              </>
            )}
          </div>
        </section>
      ))}
      <Closing tone="mango" title="Questions? Ask us directly.">
        <WhatsAppAction message={`Hi Vanaila, I have a question about: ${page.title}.`} track={`Page closing: ${page.title}`} className="b-btn b-btn--lg">
          Chat on WhatsApp
        </WhatsAppAction>
        <span>A founder replies within 24 business hours.</span>
      </Closing>
    </main>
  );
}
