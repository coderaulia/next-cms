'use client';

import { Action, Closing, Corners, useWhatsApp, type Tone } from '@/components/brand';
import { notFoundCopy } from '@/content/notFound';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';

import './notfound.css';

const places: { tone: Tone; href: string }[] = [
  { tone: 'violet', href: '/psikotest' },
  { tone: 'coral', href: '/hris' },
  { tone: 'mango', href: '/flowraze' },
  { tone: 'sky', href: '/lms' },
  { tone: 'plum', href: '/service' }
];

export function NotFoundPageView() {
  const whatsApp = useWhatsApp();
  const t = useCopy(notFoundCopy);

  return (
    <main className="pg-notfound">
      <section className="b-hero b-hero--plain" data-tone="lilac" style={{ '--next': '#5b2be0' } as React.CSSProperties}>
        <div className="b-hero__top">
          <h1 className="b-h1">{t.title}</h1>
          <p className="b-lead">{t.lead}</p>
          <div className="b-btns">
            <Action href="/" track="404 homepage" className="b-btn b-btn--lg">
              {t.home}
            </Action>
          </div>
        </div>
        <Corners />
      </section>

      <nav className="nf" aria-label={t.problemsLabel}>
        {places.map(({ tone, href }, index) => {
          const { problem, answer, price } = t.problems[index];
          return (
            <Link key={href} href={href} data-tone={tone}>
              <strong>{problem}</strong>
              <span>
                <b>{answer}</b>
                {price}
              </span>
            </Link>
          );
        })}
      </nav>

      <Closing
        tone="pink"
        title={
          <>
            {t.closing.title[0]}
            <br />
            {t.closing.title[1]}
          </>
        }
      >
        <Action href={whatsApp(t.closing.message)} track="404 closing" className="b-btn b-btn--lg">
          {t.closing.cta}
        </Action>
        <span>{t.closing.note}</span>
      </Closing>
    </main>
  );
}
