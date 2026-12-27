// Draws the pictures shown when a page is shared: public/og/<name>-<locale>.jpg, 1200 × 630.
// The names match src/features/cms/sharePictures.ts. Run: node scripts/capture-share-pictures.mjs [name ...]
// The guides show their covers, so make those first with scripts/make-guide-pdfs.tsx.
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const file = (path) => {
  const type = path.split('.').pop().replace('jpg', 'jpeg');
  return `data:image/${type};base64,${readFileSync(new URL(`../public/${path}`, import.meta.url)).toString('base64')}`;
};
const logo = file('brand/vanaila-logo.png');
const violet = ['#5b2be0', '#fff'];
const mango = ['#ffc83d', '#1d1333'];
const coral = ['#ff7a66', '#1d1333'];
const sky = ['#62d2f2', '#1d1333'];
const pink = ['#ffa8d9', '#1d1333'];
const plum = ['#33206b', '#fff'];

/** name: [colours, picture, tall picture?, English words, Indonesian words] */
const pictures = {
  home: [violet, 'templates-static/previews/kantor-hukum.jpg', false, 'What’s slowing your business down today?', 'Apa yang menghambat bisnis Anda hari ini?'],
  'website-development': [violet, 'templates-static/previews/kantor-hukum.jpg', false, 'A website your customers remember.', 'Website yang diingat pelanggan.'],
  'secure-online-shops': [mango, 'templates-static/previews/rak-miring.jpg', false, 'An online shop that is really yours.', 'Toko online milik Anda sendiri.'],
  'custom-business-tools': [coral, 'portfolio/wei-hr-system.jpg', false, 'Software shaped like your business.', 'Aplikasi yang mengikuti cara kerja Anda.'],
  'ai-for-business': [plum, 'videos/teach-once.jpg', true, 'Give AI one task. Get your hours back.', 'Beri AI satu tugas. Waktu Anda kembali.', 'videos/copy-paste.jpg'],
  'marketing-videos': [mango, 'videos/marketplace-fees.jpg', true, 'Videos people stop scrolling for.', 'Video yang bikin orang berhenti scroll.', 'videos/order-ready.jpg'],
  'mobile-business-app': [sky, 'templates-static/apps/giliran-1.webp', true, 'Your business, on their home screen.', 'Bisnis Anda di layar utama mereka.'],
  'official-business-email': [pink, 'videos/check-the-sender.jpg', true, 'Email with your own business name.', 'Email dengan nama bisnis Anda sendiri.', 'videos/name-taken.jpg'],
  partnership: [coral, 'templates-static/previews/semalam.jpg', false, 'Bring a client. We build it.', 'Bawa klien. Kami yang buat.'],
  templates: [plum, 'templates-static/previews/satu-seragam.jpg', false, 'Website and app designs, ready to use.', 'Desain website dan aplikasi, siap pakai.'],
  'wedding-invitations': [plum, 'invitations/screens/gate.webp', true, 'One wedding. A link for every guest.', 'Satu pernikahan. Satu tautan per tamu.', 'invitations/screens/gate.webp'],
  guides: [violet, 'downloads/vanaila-website-or-online-shop-id.jpg', true, 'Free guides for small businesses.', 'Panduan gratis untuk bisnis kecil.', 'downloads/vanaila-website-or-online-shop-en.jpg'],
  ...Object.fromEntries([
    ['website-or-online-shop', plum, 'A website or an online shop?', 'Website atau toko online?'],
    ['from-spreadsheet-to-business-tool', violet, 'From spreadsheet to business tool.', 'Dari spreadsheet ke aplikasi sendiri.'],
    ['using-ai-safely', mango, 'Using AI safely in a small business.', 'Memakai AI dengan aman di bisnis kecil.']
  ].map(([slug, tone, en, id]) => [`guide-${slug}`, [tone, `downloads/vanaila-${slug}-id.jpg`, true, en, id, `downloads/vanaila-${slug}-en.jpg`]]))
};

const card = ([bg, fg], picture, tall, words, cover) => `<!doctype html><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;background:${bg};color:${fg};font-family:'Inter Tight','Inter Display',Inter,Arial,sans-serif;overflow:hidden;position:relative}
.l{position:absolute;left:64px;top:52px;height:84px;padding:15px 22px;background:#fff;border-radius:22px}
h1{position:absolute;left:64px;bottom:60px;width:${tall ? 640 : 560}px;font-size:68px;line-height:1.02;letter-spacing:-.045em;font-weight:600;text-wrap:balance}
.p{position:absolute;object-fit:cover;object-position:left top;box-shadow:0 30px 60px -20px rgba(29,19,51,.6)}
.w{right:-90px;top:110px;width:600px;height:410px;border-radius:24px}
.t{right:70px;top:48px;width:300px;height:534px;border-radius:30px}.g{right:70px;top:48px;height:534px;border-radius:16px}</style>
<img class="l" src="${logo}"><h1>${words}</h1><img class="p ${cover ? 'g' : tall ? 't' : 'w'}" src="${picture}">`;

mkdirSync(new URL('../public/og/', import.meta.url), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, [colours, picture, tall, en, id, englishPicture]] of Object.entries(pictures)) {
  if (process.argv.length > 2 && !process.argv.includes(name)) continue;
  for (const [locale, words] of [['en', en], ['id', id]]) {
    await page.setContent(card(colours, file(locale === 'en' && englishPicture ? englishPicture : picture), tall, words, picture.startsWith('downloads/')), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: new URL(`../public/og/${name}-${locale}.jpg`, import.meta.url).pathname, type: 'jpeg', quality: 82 });
  }
}
await browser.close();
