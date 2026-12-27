// Makes the PDF and the cover picture of every guide, in both languages: public/downloads/vanaila-<slug>-<locale>.
// Run after changing a guide or a price in it: npx tsx scripts/make-guide-pdfs.tsx
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { GuideBody, type LinkTo } from '../src/components/guides/GuideBody';
import { guides, guidesCopy } from '../src/content/guides';
import { guideHash } from '../src/content/guides/hash';
import type { Guide } from '../src/content/guides/types';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = 'https://vanaila.com';
const colours: Record<string, [string, string]> = { mango: ['#ffc83d', '#1d1333'], coral: ['#ff7a66', '#1d1333'], plum: ['#33206b', '#f8f6fc'] };
const logo = `data:image/png;base64,${readFileSync(join(root, 'public/brand/vanaila-logo.png')).toString('base64')}`;

/** The font of the site, kept inside the file. */
async function fontFaces() {
  const answer = await fetch('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;600&display=swap', { headers: { 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) Chrome/140.0' } });
  if (!answer.ok) throw new Error(`The font could not be loaded (${answer.status}).`);
  let css = await answer.text();
  for (const url of new Set(css.match(/https:[^)]+/g))) {
    const font = Buffer.from(await (await fetch(url)).arrayBuffer()).toString('base64');
    css = css.replaceAll(url, `data:font/woff2;base64,${font}`);
  }
  return css;
}

function html(guide: Guide, locale: 'en' | 'id', fonts: string) {
  const copy = guide.copy[locale];
  const t = guidesCopy[locale];
  const base = locale === 'id' ? `${site}/id` : site;
  const page = `${base}/guides/${guide.slug}`;
  const [bg, fg] = colours[guide.tone];
  const link: LinkTo = ({ href = '', children }) => <a href={href.startsWith('/') ? `${base}${href}` : href}>{children}</a>;
  const date = new Date(`${guide.updated}T00:00:00Z`).toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const body = renderToStaticMarkup(
    <>
      <header className="cover">
        <img src={logo} alt="Vanaila" />
        <div>
          <h1>{copy.title}</h1>
          <p>{copy.lead}</p>
        </div>
        <p className="foot"><span>{copy.reader}</span><span>{date}</span></p>
      </header>
      <main><GuideBody sections={copy.sections} link={link} /></main>
      <footer className="offer">
        <h2>{copy.offer.title}</h2>
        <p>{copy.offer.text}</p>
        <p><a href={`${base}/contact`}>{t.pdf.contact}: {`${base}/contact`.replace('https://', '')}</a><br />{t.pdf.reply}</p>
        <p className="small">{t.pdf.latest} <a href={page}>{page.replace('https://', '')}</a>. {t.pdf.free}</p>
      </footer>
    </>
  );
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><title>${copy.title}</title><style>${fonts}
@page { size: A4; margin: 20mm 22mm 18mm; @bottom-left { content: "Vanaila"; font: 9pt 'Inter Tight'; color: #54486e } @bottom-right { content: counter(page); font: 9pt 'Inter Tight'; color: #54486e } }
@page :first { margin: 0; @bottom-left { content: none } @bottom-right { content: none } }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { margin: 0; font: 400 12pt/1.55 'Inter Tight', sans-serif; color: #1d1333 }
h1, h2, p, ul, ol { margin: 0 } h1, h2, strong, th { font-weight: 600 } a { color: inherit }
.cover { height: 297mm; padding: 22mm; background: ${bg}; color: ${fg}; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; break-after: page }
.cover img { height: 17mm; padding: 2.5mm 4mm; background: #fff; border-radius: 4.5mm }
.cover h1 { font-size: 50pt; line-height: 1; letter-spacing: -.045em; text-wrap: balance }
.cover div p { font-size: 16pt; line-height: 1.4; margin-top: 9mm; max-width: 135mm }
.foot { display: flex; justify-content: space-between; gap: 10mm; width: 100%; font-size: 11pt } .foot span:last-child { white-space: nowrap }
.gd-part { break-inside: avoid } .gd-part > * + * { margin-top: 3.4mm } .gd-part + .gd-part { margin-top: 10mm }
h2 { font-size: 20pt; line-height: 1.12; letter-spacing: -.03em; break-after: avoid }
p { break-inside: avoid } ul, ol { padding-left: 5.5mm } li { break-inside: avoid } li + li { margin-top: 1.4mm }
table { width: 100%; border-collapse: collapse; font-size: 10.5pt; line-height: 1.4 } tr { break-inside: avoid }
th, td { text-align: left; vertical-align: top; padding: 2.6mm 4mm 2.6mm 0; border-bottom: .3mm solid #cfc5e6 } thead th { border-color: #1d1333 }
.gd-table, .gd-checks { break-inside: avoid }
.gd-checks { list-style: none; padding: 0 } .gd-checks li + li { margin-top: 0 } .gd-checks label { display: flex; gap: 3.5mm; padding: 1.5mm 0 }
.gd-checks input { appearance: none; flex: none; width: 4.6mm; height: 4.6mm; margin: .6mm 0 0; border: .4mm solid #1d1333; border-radius: 1mm }
.offer { margin-top: 9mm; padding: 7mm 8mm; border-radius: 6mm; background: ${bg}; color: ${fg}; break-inside: avoid } .offer p { margin-top: 2.5mm } .small { font-size: 9.5pt }
</style></head><body>${body}</body></html>`;
}

async function main() {
  const fonts = await fontFaces();
  const folder = join(root, 'public/downloads');
  mkdirSync(folder, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  const files: Record<string, Record<string, { hash: string; pages: number; kb: number }>> = {};
  for (const guide of guides) {
    files[guide.slug] = {};
    for (const locale of ['en', 'id'] as const) {
      const path = join(folder, `vanaila-${guide.slug}-${locale}`);
      await page.setContent(html(guide, locale, fonts), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `${path}.jpg`, type: 'jpeg', quality: 84, clip: { x: 0, y: 0, width: 794, height: 1123 } });
      const pdf: Buffer = await page.pdf({ path: `${path}.pdf`, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
      files[guide.slug][locale] = { hash: guideHash(guide, locale), pages: pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g)?.length ?? 0, kb: Math.round(pdf.length / 1024) };
    }
  }
  await browser.close();
  writeFileSync(join(root, 'src/config/guide-files.json'), `${JSON.stringify(files, null, 2)}\n`);
  console.log(files);
}

void main();
