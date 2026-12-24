'use client';

import { useLocale } from 'next-intl';

import { Action, Closing, Corners, useWhatsApp, type Tone } from '@/components/brand';
import { englishPagePrice, productPrices, servicePricesMillion } from '@/config/offers';
import { Link } from '@/i18n/navigation';

import './notfound.css';

type Problem = { tone: Tone; href: string; problem: string; answer: string; price: string };

const problems = (price: (amount: number) => string): Problem[] => [
  { tone: 'violet', href: '/psikotest', problem: 'Hiring takes too long', answer: 'See Psikotest', price: `From ${price(productPrices.psikotestMonthlyMillion)} a month` },
  { tone: 'coral', href: '/hris', problem: 'I manage my team in spreadsheets', answer: 'See Vanaila HRIS', price: `From ${price(productPrices.hrisLifetimeMillion)}, lifetime` },
  { tone: 'mango', href: '/flowraze', problem: 'Leads get lost before we reply', answer: 'See Flowraze', price: 'Coming soon' },
  { tone: 'sky', href: '/lms', problem: 'Training my people is messy', answer: 'See Vanaila LMS', price: `From ${price(productPrices.lmsLifetimeMillion)}, lifetime` },
  { tone: 'plum', href: '/service', problem: 'No software fits how we work', answer: 'See custom builds', price: `From ${price(servicePricesMillion['service-website-development'])}, fixed quote` }
];

export function NotFoundPageView() {
  const whatsApp = useWhatsApp();
  const price = englishPagePrice(useLocale());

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
        {problems(price).map(({ tone, href, problem, answer, price: cost }) => (
          <Link key={href} href={href} data-tone={tone}>
            <strong>{problem}</strong>
            <span>
              <b>{answer}</b>
              {cost}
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
