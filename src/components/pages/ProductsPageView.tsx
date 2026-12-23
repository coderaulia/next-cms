'use client';

import { useState } from 'react';

import { Action, Closing, Corners, useWhatsApp, type Tone } from '@/components/brand';
import { productLinks } from '@/config/offers';
import { productsCopy } from '@/content/products';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';

import './products.css';

// Texts are in src/content/products.ts, in the same order.
// Without an href, the button opens WhatsApp with the product's message.
const businessProducts: Array<{ id: string; tone: Tone; name: string; image: string; href?: string }> = [
  { id: 'psikotest', tone: 'violet', name: 'Psikotest', image: '/psikotest/dashboard.png', href: productLinks.psikotest },
  { id: 'hris', tone: 'coral', name: 'Vanaila HRIS', image: '/hris/hris-documents.jpeg' },
  { id: 'flowraze', tone: 'mango', name: 'Flowraze', image: '/flowraze/leads.png' },
  { id: 'lms', tone: 'sky', name: 'Vanaila LMS', image: '/lms/lms-live.jpg', href: productLinks.lms }
];

const freeTools: Array<{ tone: Tone; name: string; image: string; href: string; page: string }> = [
  { tone: 'pink', name: 'Vanaila Studio', image: '/atelier/atelier-home.png', href: productLinks.studio, page: '/atelier' },
  { tone: 'ink', name: 'VanailaChat', image: '/vanailachat/workspace-chat.png', href: productLinks.vanailachat, page: '/vanailachat' },
  { tone: 'magenta', name: 'MuzikPlayer', image: '/muzikplayer/muzikplayer-hero.png', href: productLinks.muzikplayer, page: '/muzikplayer' }
];

type Filter = 'all' | 'online' | 'own' | 'free';

const filters: Filter[] = ['all', 'online', 'own', 'free'];

const comparison: Array<{ name: string; tags: Filter[] }> = [
  { name: 'Psikotest', tags: ['online'] },
  { name: 'Vanaila HRIS', tags: ['own'] },
  { name: 'Flowraze', tags: ['online'] },
  { name: 'Vanaila LMS', tags: ['own'] },
  { name: 'Vanaila Studio', tags: ['online', 'free'] },
  { name: 'VanailaChat', tags: ['own', 'free'] },
  { name: 'MuzikPlayer', tags: ['own', 'free'] }
];

export function ProductsPageView() {
  const t = useCopy(productsCopy);
  const whatsApp = useWhatsApp();
  const [filter, setFilter] = useState<Filter>('all');
  const rows = comparison
    .map((row, index) => ({ ...row, cells: t.compare.rows[index] }))
    .filter((row) => filter === 'all' || row.tags.includes(filter));

  return (
    <main className="pg-products">
      <section className="b-hero b-hero--plain" data-tone="lilac" style={{ '--next': 'var(--b-paper)' } as React.CSSProperties}>
        <div className="b-hero__top pick">
          <div className="b-col">
            <h1 className="b-h1 b-h1--mid">{t.title}</h1>
            <p className="b-lead">{t.lead}</p>
          </div>
          <nav className="jobs" aria-labelledby="products-jobs">
            <p className="b-h4" id="products-jobs">
              {t.jobsLabel}
            </p>
            {businessProducts.map((product, index) => (
              <Action
                key={product.id}
                href={`#${product.id}`}
                track={`Products hero: ${product.name}`}
                className="b-card job"
                data-tone={product.tone}
              >
                <strong>{t.business[index].job}</strong>
                <span>
                  {product.name}, {t.business[index].jobPrice}
                </span>
              </Action>
            ))}
            <Action href="#free" track="Products hero: free tools" className="b-link more">
              {t.justFree}
            </Action>
          </nav>
        </div>
        <Corners />
      </section>

      <section className="b-sec b-stack" data-tone="paper">
        <div className="b-head">
          <h2 className="b-h2">{t.businessHeading}</h2>
        </div>
        <div className="prods">
          {businessProducts.map((product, index) => (
            <article key={product.id} className="prod" id={product.id} data-tone="white">
              <div className="prod__pic" data-tone={product.tone}>
                <img src={product.image} alt={t.screenshot(product.name)} loading="lazy" decoding="async" />
              </div>
              <div className="prod__say">
                <h3 className="b-h3">{product.name}</h3>
                <p>
                  <strong>{t.business[index].problem}</strong> {t.business[index].fix}
                </p>
                <strong className="b-price">{t.business[index].price}</strong>
                <div className="b-btns">
                  <Action href={product.href ?? whatsApp(t.business[index].message)} track={`Products card: ${product.name}`}>
                    {t.business[index].cta}
                  </Action>
                  <Link className="b-link" href={`/${product.id}`}>
                    {t.seeProduct(product.name)}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="plum" id="free">
        <div className="b-head">
          <h2 className="b-h2">{t.freeHeading}</h2>
        </div>
        <div className="frees">
          {freeTools.map((tool, index) => (
            <article key={tool.name} className="b-card free" data-tone={tool.tone}>
              <img src={tool.image} alt={t.screenshot(tool.name)} loading="lazy" decoding="async" />
              <div className="free__say">
                <h3 className="b-h3">{tool.name}</h3>
                <p>{t.free[index].text}</p>
              </div>
              <div className="free__go">
                <Action href={tool.href} track={`Products free tool: ${tool.name}`}>
                  {t.free[index].cta}
                </Action>
                <Link className="b-link" href={tool.page} aria-label={t.seeDetailsOf(tool.name)}>
                  {t.seeDetails}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="b-sec b-stack" data-tone="lilac" id="compare">
        <div className="b-head">
          <h2 className="b-h2">{t.compare.heading}</h2>
          <div role="group" aria-label={t.compare.filterLabel} className="b-pills">
            {filters.map((id) => (
              <button key={id} type="button" className="b-pill" aria-pressed={id === filter} onClick={() => setFilter(id)}>
                {t.compare.filters[id]}
              </button>
            ))}
          </div>
          <p className="b-note" role="status">
            {t.compare.showing(rows.length, comparison.length)}
          </p>
        </div>
        <div className="b-card" data-tone="white">
          <table className="cmp">
            <thead>
              <tr>
                <th scope="col">{t.compare.product}</th>
                {t.compare.columns.map((column) => (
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
                    <td key={t.compare.columns[index]} data-label={t.compare.columns[index]}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Closing tone="violet" title={t.closing.title}>
        <p>{t.closing.text}</p>
        <Action
          href={whatsApp(t.closing.message)}
          track="Products closing"
          className="b-btn b-btn--lg"
        >
          {t.closing.cta}
        </Action>
        <span>{t.closing.note}</span>
      </Closing>
    </main>
  );
}
