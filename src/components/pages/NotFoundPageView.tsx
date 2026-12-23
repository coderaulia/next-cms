'use client';

import { Action, Closing, Corners, useWhatsApp, type Tone } from '@/components/brand';
import { productPrices, servicePricesMillion } from '@/config/offers';
import { Link } from '@/i18n/navigation';

import './notfound.css';

const problems: Array<{ tone: Tone; href: string; problem: string; answer: string; price: string }> = [
  { tone: 'violet', href: '/psikotest', problem: 'Hiring takes too long', answer: 'See Psikotest', price: `From IDR ${productPrices.psikotestMonthlyThousand}k a month` },
  { tone: 'coral', href: '/hris', problem: 'I manage my team in spreadsheets', answer: 'See Vanaila HRIS', price: `From IDR ${productPrices.hrisLifetimeMillion} million, lifetime` },
  { tone: 'mango', href: '/flowraze', problem: 'Leads get lost before we reply', answer: 'See Flowraze', price: 'Free to try' },
  { tone: 'sky', href: '/lms', problem: 'Training my people is messy', answer: 'See Vanaila LMS', price: `From IDR ${productPrices.lmsLifetimeMillion} million, lifetime` },
  { tone: 'plum', href: '/service', problem: 'No software fits how we work', answer: 'See custom builds', price: `From IDR ${servicePricesMillion['service-website-development']} million, fixed quote` }
];

export function NotFoundPageView() {
  const whatsApp = useWhatsApp();

  return (
    <main className="pg-notfound">
      <section className="b-hero b-hero--plain" data-tone="lilac" style={{ '--next': '#5b2be0' } as React.CSSProperties}>
        <div className="b-hero__top">
          <h1 className="b-h1">This page isn&apos;t here.</h1>
          <p className="b-lead">
            The link may be old or mistyped. Pick the problem you came to fix, or start again from the homepage.
          </p>
          <div className="b-btns">
            <Action href="/" track="404 homepage" className="b-btn b-btn--lg">
              Go to the homepage
            </Action>
          </div>
        </div>
        <Corners />
      </section>

      <nav className="nf" aria-label="What do you want to fix?">
        {problems.map(({ tone, href, problem, answer, price }) => (
          <Link key={href} href={href} data-tone={tone}>
            <strong>{problem}</strong>
            <span>
              <b>{answer}</b>
              {price}
            </span>
          </Link>
        ))}
      </nav>

      <Closing
        tone="pink"
        title={
          <>
            Still can&apos;t find it?
            <br />
            Ask us.
          </>
        }
      >
        <Action
          href={whatsApp("Hi Vanaila, I hit a page that doesn't exist. I was looking for:")}
          track="404 closing"
          className="b-btn b-btn--lg"
        >
          Ask on WhatsApp
        </Action>
        <span>A founder replies within 24 business hours.</span>
      </Closing>
    </main>
  );
}
