import { Fragment, type ReactNode } from 'react';

import { Action, Closing, Corners } from '@/components/brand';
import { Link } from '@/i18n/navigation';

import './legal.css';

export type LegalSection = {
  heading: string;
  content: ReactNode;
};

type LegalPageLayoutProps = {
  title: string;
  subtitle: string;
  effectiveDate: string;
  email: string;
  sections: LegalSection[];
};

const legalPages = [
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Service' },
  { href: '/data-collection', label: 'Data Collection' }
];

const sectionId = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Scrolls sideways inside itself on narrow screens. */
export function LegalTable({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="lgl-table" role="region" aria-label={label} tabIndex={0}>
      <table>{children}</table>
    </div>
  );
}

export function LegalPageLayout({ title, subtitle, effectiveDate, email, sections }: LegalPageLayoutProps) {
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
          <nav className="b-pills" aria-label="Legal pages">
            {legalPages.map(({ href, label }) => (
              <Link key={href} className="b-pill" href={href} aria-current={label === title ? 'page' : undefined}>
                {label}
              </Link>
            ))}
          </nav>
          <p>Effective: {effectiveDate}</p>
        </div>
        <Corners />
      </section>

      <section className="b-sec" data-tone="paper">
        <div className="lgl">
          <nav className="lgl-side" aria-label="On this page">
            <h2 className="b-h4">On this page</h2>
            {contents}
          </nav>
          <details className="lgl-jump">
            <summary>On this page</summary>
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

      <Closing tone="violet" title="Questions or data requests?">
        <Action href={`mailto:${email}`} track="Legal closing" className="b-btn b-btn--lg">
          Email {email}
        </Action>
      </Closing>
    </main>
  );
}
