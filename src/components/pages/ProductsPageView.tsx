'use client';

import { useState } from 'react';

import { Action, Closing, Corners, useWhatsApp, type Tone } from '@/components/brand';
import { productLinks, productPrices } from '@/config/offers';
import { Link } from '@/i18n/navigation';

import './products.css';

const psikotestPrice = `IDR ${productPrices.psikotestMonthlyThousand}k`;
const hrisPrice = `IDR\u00a0${productPrices.hrisLifetimeMillion}\u00a0million`;
const lmsPrice = `IDR\u00a0${productPrices.lmsLifetimeMillion}\u00a0million`;

type BusinessProduct = {
  id: string;
  tone: Tone;
  name: string;
  job: string;
  jobPrice: string;
  image: string;
  problem: string;
  fix: string;
  price: string;
  cta: string;
  /** Without an href, the button opens WhatsApp with this message. */
  href?: string;
  message?: string;
};

const businessProducts: BusinessProduct[] = [
  {
    id: 'psikotest',
    tone: 'violet',
    name: 'Psikotest',
    job: 'Hire people',
    jobPrice: `from ${psikotestPrice} a month`,
    image: '/psikotest/dashboard.png',
    problem: 'You have more candidates than time.',
    fix: 'Send one link with the tests you choose. Scores arrive ready to compare on one hiring board.',
    price: `From ${psikotestPrice} a month`,
    cta: 'Try Psikotest',
    href: productLinks.psikotest
  },
  {
    id: 'hris',
    tone: 'coral',
    name: 'Vanaila HRIS',
    job: 'Review my team',
    jobPrice: `from ${hrisPrice}, lifetime`,
    image: '/hris/hris-documents.jpeg',
    problem: 'Your reviews and HR letters live in ten files.',
    fix: 'Keep targets, skill reviews, probation and contracts in one employee record.',
    price: `From ${hrisPrice}, lifetime, on premise`,
    cta: 'Book an HRIS demo',
    message: 'Hi Vanaila, I want an HRIS demo.'
  },
  {
    id: 'flowraze',
    tone: 'mango',
    name: 'Flowraze',
    job: 'Follow up leads',
    jobPrice: 'coming soon',
    image: '/flowraze/leads.png',
    problem: 'Leads go cold in someone’s inbox.',
    fix: 'See every lead and deal in one pipeline, and open WhatsApp from the lead list.',
    price: 'Coming soon',
    cta: 'Tell me when it opens',
    message: 'Hi Vanaila, please tell me when Flowraze opens.'
  },
  {
    id: 'lms',
    tone: 'sky',
    name: 'Vanaila LMS',
    job: 'Train people',
    jobPrice: `from ${lmsPrice}, lifetime`,
    image: '/lms/lms-live.jpg',
    problem: 'You repeat the same training every month.',
    fix: 'Put it in a course with video lessons, a quiz and a certificate. See it live at briliamind.asia.',
    price: `From ${lmsPrice}, lifetime, on premise`,
    cta: 'See the LMS live',
    href: productLinks.lms
  }
];

const freeTools: Array<{ tone: Tone; name: string; image: string; text: string; cta: string; href: string; page: string }> = [
  {
    tone: 'pink',
    name: 'Vanaila Studio',
    image: '/atelier/atelier-home.png',
    text: 'CVs, PDFs, documents and social posts, all from one browser tab.',
    cta: 'Open Studio free',
    href: productLinks.studio,
    page: '/atelier'
  },
  {
    tone: 'ink',
    name: 'VanailaChat',
    image: '/vanailachat/workspace-chat.png',
    text: 'An AI workspace for your own computer. Run local models offline, or connect the cloud models you already use.',
    cta: 'Download VanailaChat',
    href: productLinks.vanailachat,
    page: '/vanailachat'
  },
  {
    tone: 'magenta',
    name: 'MuzikPlayer',
    image: '/muzikplayer/muzikplayer-hero.png',
    text: 'A Linux music player for the files you own, with bit-perfect sound and synced lyrics.',
    cta: 'Get MuzikPlayer',
    href: productLinks.muzikplayer,
    page: '/muzikplayer'
  }
];

type Filter = 'all' | 'online' | 'own' | 'free';

const filters: Array<{ id: Filter; label: string }> = [
  { id: 'all', label: 'Show all' },
  { id: 'online', label: 'Opens online' },
  { id: 'own', label: 'Runs on our own machines' },
  { id: 'free', label: 'Free to start' }
];

const columns = ['For', 'What you pay', 'Where it runs', 'How you start'];

const comparison: Array<{ name: string; cells: string[]; tags: Filter[] }> = [
  { name: 'Psikotest', cells: ['Hiring', `Monthly, from ${psikotestPrice}`, 'Online', 'Create an account'], tags: ['online'] },
  { name: 'Vanaila HRIS', cells: ['Reviews and HR letters', `Lifetime, from ${hrisPrice}`, 'Your own server', 'Book a demo'], tags: ['own'] },
  { name: 'Flowraze', cells: ['Leads and sales', 'Coming soon', 'Online', 'Ask us to tell you when it opens'], tags: ['online'] },
  { name: 'Vanaila LMS', cells: ['Training', `Lifetime, from ${lmsPrice}`, 'Your own server', 'Look around the live version'], tags: ['own'] },
  { name: 'Vanaila Studio', cells: ['Documents and posts', 'Free', 'Your browser', 'Open it'], tags: ['online', 'free'] },
  { name: 'VanailaChat', cells: ['Private AI chat', 'Free', 'Your own computer', 'Download it'], tags: ['own', 'free'] },
  { name: 'MuzikPlayer', cells: ['Music', 'Free', 'Your Linux computer', 'Download it'], tags: ['own', 'free'] }
];

export function ProductsPageView() {
  const whatsApp = useWhatsApp();
  const [filter, setFilter] = useState<Filter>('all');
  const rows = comparison.filter((row) => filter === 'all' || row.tags.includes(filter));

  return (
    <main className="pg-products">
      <section className="b-hero b-hero--plain" data-tone="lilac" style={{ '--next': 'var(--b-paper)' } as React.CSSProperties}>
        <div className="b-hero__top pick">
          <div className="b-col">
            <h1 className="b-h1 b-h1--mid">Software for the work you’re tired of.</h1>
            <p className="b-lead">Four products to run your business: three with their price on this page, and Flowraze coming soon. Three more are free.</p>
          </div>
          <nav className="jobs" aria-labelledby="products-jobs">
            <p className="b-h4" id="products-jobs">
              What do you want to do?
            </p>
            {businessProducts.map((product) => (
              <Action
                key={product.id}
                href={`#${product.id}`}
                track={`Products hero: ${product.name}`}
                className="b-card job"
                data-tone={product.tone}
              >
                <strong>{product.job}</strong>
                <span>
                  {product.name}, {product.jobPrice}
                </span>
              </Action>
            ))}
            <Action href="#free" track="Products hero: free tools" className="b-link more">
              I just want a free tool
            </Action>
          </nav>
        </div>
        <Corners />
      </section>

      <section className="b-sec b-stack" data-tone="paper">
        <div className="b-head">
          <h2 className="b-h2">Four that run your business.</h2>
        </div>
        <div className="prods">
          {businessProducts.map((product) => (
            <article key={product.id} className="prod" id={product.id} data-tone="white">
              <div className="prod__pic" data-tone={product.tone}>
                <img src={product.image} alt={`${product.name} screenshot`} loading="lazy" decoding="async" />
              </div>
              <div className="prod__say">
                <h3 className="b-h3">{product.name}</h3>
                <p>
                  <strong>{product.problem}</strong> {product.fix}
                </p>
                <strong className="b-price">{product.price}</strong>
                <div className="b-btns">
                  <Action href={product.href ?? whatsApp(product.message ?? '')} track={`Products card: ${product.name}`}>
                    {product.cta}
                  </Action>
                  <Link className="b-link" href={`/${product.id}`}>
                    See {product.name} in detail
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="plum" id="free">
        <div className="b-head">
          <h2 className="b-h2">Three you can have for free.</h2>
        </div>
        <div className="frees">
          {freeTools.map((tool) => (
            <article key={tool.name} className="b-card free" data-tone={tool.tone}>
              <img src={tool.image} alt={`${tool.name} screenshot`} loading="lazy" decoding="async" />
              <div className="free__say">
                <h3 className="b-h3">{tool.name}</h3>
                <p>{tool.text}</p>
              </div>
              <div className="free__go">
                <Action href={tool.href} track={`Products free tool: ${tool.name}`}>
                  {tool.cta}
                </Action>
                <Link className="b-link" href={tool.page} aria-label={`See ${tool.name} details`}>
                  See details
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="lilac" id="compare">
        <div className="b-head">
          <h2 className="b-h2">Compare all seven.</h2>
          <div role="group" aria-label="Filter the table" className="b-pills">
            {filters.map(({ id, label }) => (
              <button key={id} type="button" className="b-pill" aria-pressed={id === filter} onClick={() => setFilter(id)}>
                {label}
              </button>
            ))}
          </div>
          <p className="b-note" role="status">
            Showing {rows.length} of {comparison.length} products
          </p>
        </div>
        <div className="b-card" data-tone="white">
          <table className="cmp">
            <thead>
              <tr>
                <th scope="col">Product</th>
                {columns.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.name}>
                  <th scope="row">{row.name}</th>
                  {row.cells.map((cell, index) => (
                    <td key={columns[index]} data-label={columns[index]}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Closing tone="violet" title="Not sure which one? Ask us.">
        <p>Tell us the job. If none of the seven fits, we can build it for you, with a fixed quote first.</p>
        <Action
          href={whatsApp('Hi Vanaila, help me choose the right product. The job I want to fix is: ')}
          track="Products closing"
          className="b-btn b-btn--lg"
        >
          Chat on WhatsApp
        </Action>
        <span>A founder replies within 24 business hours.</span>
      </Closing>
    </main>
  );
}
