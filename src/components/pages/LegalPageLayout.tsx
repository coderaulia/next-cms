import { Fragment, type ReactNode } from 'react';

import { Action, Closing, Corners } from '@/components/brand';
import { Link } from '@/i18n/navigation';
import { copyFor, defineCopy } from '@/i18n/pageCopy';

import './legal.css';

export type LegalSection = {
  heading: string;
  content: ReactNode;
};

type LegalPageLayoutProps = {
  title: string;
  subtitle: string;
  locale: string;
  /** Address of this page, without the language. */
  path: string;
  email: string;
  sections: LegalSection[];
};

const words = defineCopy({
  en: {
    pagesLabel: 'Legal pages',
    pages: { '/privacy-policy': 'Privacy Policy', '/terms': 'Terms of Service', '/data-collection': 'Data Collection' },
    effective: 'Effective: January 1, 2025',
    contents: 'On this page',
    closing: 'Questions or data requests?',
    email: (address: string) => `Email ${address}`
  },
  id: {
    pagesLabel: 'Halaman legal',
    pages: { '/privacy-policy': 'Kebijakan Privasi', '/terms': 'Ketentuan Layanan', '/data-collection': 'Pengumpulan Data' },
    effective: 'Berlaku sejak: 1 Januari 2025',
    contents: 'Isi halaman ini',
    closing: 'Ada pertanyaan atau permintaan data?',
    email: (address) => `Email ${address}`
  }
});

const sectionId = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Scrolls sideways inside itself on narrow screens. */
export function LegalTable({ label, wide = false, children }: { label: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={`lgl-table${wide ? ' lgl-table--wide' : ''}`} role="region" aria-label={label} tabIndex={0}>
      <table>{children}</table>
    </div>
  );
}

export function LegalPageLayout({ title, subtitle, locale, path, email, sections }: LegalPageLayoutProps) {
  const t = copyFor(words, locale);
  const contents = (
    <ol className="b-plain">
      {sections.map(({ heading }) => (
        <li key={heading}>
          <a href={`#${sectionId(heading)}`}>{heading}</a>
        </li>
      ))}
    </ol>
  );

  return (
    <main className="pg-legal">
      <section className="b-hero b-hero--plain" data-tone="lilac" style={{ '--next': 'var(--b-paper)' } as React.CSSProperties}>
        <div className="b-hero__top">
          <h1 className="b-h1 b-h1--mid">{title}</h1>
          <p className="b-lead">{subtitle}</p>
          <nav className="b-pills" aria-label={t.pagesLabel}>
            {Object.entries(t.pages).map(([href, label]) => (
              <Link key={href} className="b-pill" href={href} aria-current={href === path ? 'page' : undefined}>
                {label}
              </Link>
            ))}
          </nav>
          <p>{t.effective}</p>
        </div>
        <Corners />
      </section>

      <section className="b-sec" data-tone="paper">
        <div className="lgl">
          <nav className="lgl-side" aria-label={t.contents}>
            <h2 className="b-h4">{t.contents}</h2>
            {contents}
          </nav>
          <details className="lgl-jump">
            <summary>{t.contents}</summary>
            {contents}
          </details>
          <div className="b-prose">
            {sections.map(({ heading, content }) => (
              <Fragment key={heading}>
                <h2 id={sectionId(heading)}>{heading}</h2>
                {content}
              </Fragment>
            ))}
          </div>
        </div>
      </section>

      <Closing tone="violet" title={t.closing}>
        <Action href={`mailto:${email}`} track="Legal closing" className="b-btn b-btn--lg">
          {t.email(email)}
        </Action>
      </Closing>
    </main>
  );
}
