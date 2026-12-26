import { Fragment, type ReactNode } from 'react';

import { Action, Closing, Corners } from '@/components/brand';
import { policyVersion } from '@/features/privacy/consent';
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
    pages: { '/privacy-policy': 'Privacy Policy', '/cookie-policy': 'Cookie Policy', '/data-collection': 'Data Collection', '/data-requests': 'Your Data', '/terms': 'Terms of Service' },
    effective: 'In force since',
    contents: 'On this page',
    closing: 'Questions or data requests?',
    email: (address: string) => `Email ${address}`
  },
  id: {
    pagesLabel: 'Halaman legal',
    pages: { '/privacy-policy': 'Kebijakan Privasi', '/cookie-policy': 'Kebijakan Cookie', '/data-collection': 'Pengumpulan Data', '/data-requests': 'Data Anda', '/terms': 'Ketentuan Layanan' },
    effective: 'Berlaku sejak',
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

/** A table written as rows of text; the first row is the head. */
export function LegalRows({ label, rows: [head, ...rows], wide }: { label: string; rows: ReactNode[][]; wide?: boolean }) {
  return (
    <LegalTable label={label} wide={wide}>
      <thead>
        <tr>{head.map((cell, index) => <th key={index}>{cell}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>{row.map((cell, column) => <td key={column}>{cell}</td>)}</tr>
        ))}
      </tbody>
    </LegalTable>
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
          <p>{t.effective} {new Date(policyVersion).toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</p>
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
