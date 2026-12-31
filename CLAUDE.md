# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Dev
npm run dev           # Start dev server (localhost:3000)
npm run build         # Production build
npm run check         # lint + typecheck + test (run before committing)
npm run lint          # ESLint
npm run typecheck     # TypeScript strict check

# Testing
npm run test                                              # Vitest (run once)
npx vitest run src/tests/contentStore.test.ts             # Single test file
npx vitest run --watch                                    # Watch mode

# Database (Drizzle ORM)
npm run db:generate   # Generate migration from schema changes
npm run db:migrate    # Apply migrations
npm run db:push       # Push schema directly (dev, no migration file)
npm run db:studio     # Drizzle Studio UI
npm run db:reseed     # Full reset: purge + migrate + seed
npm run db:seed:file -- --fixture <name>   # Seed with preset fixture

# Media
npm run media:migrate:supabase:dry   # Preview local→Supabase media migration
npm run media:migrate:supabase       # Execute local→Supabase media migration

# Bundle / size auditing
npm run analyze       # Bundle analyzer (sets ANALYZE=true)
npm run audit:src     # Report src/ file sizes with gzip estimates
npm run audit:size    # Report build output sizes (raw + gzip)
npm run build:audit   # build + audit:size in one pass
```

## Architecture

Next.js 16.2 App Router, TypeScript strict, React 19, Tailwind CSS 3.4, Drizzle ORM, Vitest.

**Dual persistence layer** — controlled by `src/features/cms/storeAdapter.ts`:
- `DATABASE_URL` set → PostgreSQL via Drizzle (`dbStore.ts`)
- `DATABASE_URL` not set → local JSON file at `data/content.json` (`fileStore.ts`, concurrent-safe with write lock)

All read/write goes through `contentStore.ts`, which delegates to the active store.

### Key directories

```
src/
  app/
    page.tsx          # Home — uses VanailaRedesignHome (homepage block system)
    about/            # About page
    blog/             # Blog listing + post detail
    contact/          # Contact page
    portfolio/        # Portfolio listing + project detail
    service/          # Service listing page
    [slug]/           # Catch-all for dynamic CMS pages (partnership, product-hris, etc.)
    admin/            # Admin shell and all admin pages
    api/admin/        # REST API (requires auth)
    api/public/       # Public REST API (contact form, etc.)
  components/
    admin/            # Admin UI components
    brand/            # Shared parts of the brand kit: Action, HeroCut, Closing, useWhatsApp
    home/             # Homepage
    pages/            # Per-page view components (AboutPageView, ServicePageView, etc.)
    ui/               # Generic reusable UI
    AppShell.tsx      # Public layout wrapper (SiteHeader + SiteFooter + CustomCursor)
    CustomCursor.tsx  # Branded custom cursor (Vanaila design system)
    SiteHeader.tsx    # Navigation header
    SiteFooter.tsx    # Site footer
    MarketingPageRenderer.tsx  # Generic section renderer for CMS-managed pages
  features/cms/       # Core CMS logic — start here for any data/content work
    storeAdapter.ts   # DB vs file store switch
    contentStore.ts   # Unified read/write API
    dbStore.ts        # Drizzle queries
    fileStore.ts      # JSON file persistence
    publicApi.ts      # Published-content-only API (public pages use this)
    publicCache.ts    # Next.js ISR revalidation
    adminAuth.ts      # Sessions, password hashing, audit logs, lockouts
    validators.ts     # Input validation — return null on failure (callers check null → 400)
    types.ts          # Core types: BlogPost, Page, PortfolioProject, etc.
    seo.ts            # SEO metadata builder
  db/
    schema.ts         # Drizzle schema (all tables)
    client.ts         # Pool config (2 conns build / 5 prod / 4 dev)
  services/
    env.ts            # All env var parsing lives here
    mediaStorage.ts   # File upload (local or Supabase Storage)
    requestSecurity.ts # CSRF, rate limiting, client ID
  content/            # Page texts in English and Indonesian
  config/
    site-profile.ts   # Brand, navigation, routing config — customize per client
```

### Data flow

**Public page render:** `app/page.tsx` (or `app/[slug]/page.tsx`) → `publicApi.getPublishedPage()` → storeAdapter → DB or file store → ISR cached

**Admin mutation:** `app/admin/` page → `fetch('/api/admin/...')` → API route → `assertAdminPermission()` → `contentStore` → `publicCache.revalidate()` (triggers ISR)

**API route pattern:**
```ts
const session = await getAdminSession(req);
if (!session) return unauthorized();
const data = validate(await req.json());
if (!data) return badRequest('Invalid input');
const result = await contentStore.updateX(data);
await revalidateCache();
return NextResponse.json(result);
```

### Homepage block system

`pagesTable.homeBlocks` stores a typed discriminated union: `hero | value_triplet | solutions_grid | why_split | logo_cloud | primary_cta`. The home page is rendered by `VanailaRedesignHome`, a custom component: `solutions_grid` feeds the services list, `why_split` shows as cards when enabled, `primary_cta` feeds the closing. The other block types are not shown. The product and problem copy lives in `messages/*.json` (`home`). Its eight problems follow the order of `problemLooks` in the component; the ones with a `card` picture also appear as products.

### Vanaila design system

Public pages use one brand kit. Read these before changing a public page:

- `src/app/brand.css` — the kit: tones (`data-tone="violet|coral|mango|sky|pink|plum|ink|magenta|lilac|paper|white"`), type, shadows, buttons, pills, hero with cut-out, bands, cards, header and footer. All classes start with `b-` and work inside `.b-site`
- `src/components/brand/index.tsx` — `Action` (every call to action, with tracking), `HeroCut`, `Closing`, `useWhatsApp()` (builds WhatsApp links from the CMS contact settings; never hard-code the number)
- `src/config/offers.ts` — starting prices and product links used across pages. Prices are kept in millions of rupiah; the `dollars` list gives the set price in US dollars that English pages show (it is not an exchange rate); `serviceDollars` holds the exceptions of one service, such as business email. CMS plan prices stay in rupiah and are converted with `pricesToDollars`; a price missing from the list stays in rupiah, and a plan can set its own as `IDR 2 million / $450`. In blog posts write our own prices as `from IDR …`; only those are converted
- `src/config/spotlight.ts` — the featured templates (the first, Arungi, is the headline: it also leads the home hero, `/templates` and the website development page) and their copy (both languages), shown by `TemplateSpotlight` on home, service, website development and portfolio, and as one card on blog posts; `websiteDesigns` adds two more on the website development page only. Each needs a preview picture and a short clip in `public/templates-static/previews/<slug>.mp4`
- `src/config/app-designs.ts` — the mobile app designs (template group "Mobile apps") shown as phones on the mobile app page. Each needs `public/templates-static/<slug>.html`, a preview picture and three screens in `public/templates-static/apps/` (open the design with `?shot=1..3` at 390 × 844)
- `src/services/domainCheck.ts` — the domain check on the business email and website pages (`GET /api/domain-check?name=`). It asks the official registries over RDAP and never shows who owns a domain
- `src/config/videos.ts` — the sample videos on `/marketing-videos` (files in `public/videos/`). Made-up brands must keep `demo: true`, which labels them. `homeVideos` picks the four on the home page per language; English ones carry `english: true` and stay off the `/marketing-videos` grid
- `src/config/client-sites.ts` — websites at `/w/<slug>`, for businesses without a domain (offered on the website page only: online shops and business tools need a server, so they cannot be hosted here; hosting is free for the first year, as part of the project fee; only sites we build). Each is `public/sites/<slug>/index.html` plus its own files. `src/proxy.ts` serves them in a sandbox, cut off from the admin: no cookies, no browser storage, no requests to other places. Set `movedTo` when the client gets a domain, and the old address redirects there. The six with `concept: true` are made-up companies: they stay out of search engines, load `/sites/contoh.js` (the bar that says so) and each has a case study in `portfolioProjects` whose `projectUrl` is `/w/<slug>`, and which hides the client line (the owner wants them shown next to other work without a label, so describe them as work we created, never as client work)
- `src/features/invitations/` — wedding invitations. Customers register at `/my-invitations`, fill in a draft and order it; an admin publishes it after the payment (Admin → Invitations, same editor with `?as=admin`), or earlier and unfinished with `override`, but never without a date (`liveRefusal`). Where customers pay is set in Admin → Settings → Payment (`src/features/cms/payment.ts`): shown only after ordering (`/api/invitations/<id>/payment`) and taken out of the settings that public pages get, because those reach every visitor's browser. Every order gets 1 to 999 rupiah on top of its price (`paymentDigits` in `store.ts`, no two orders share them), so a transfer can be matched to its order. `/inv/<key>` is one guest's page, `/inv/pintu/<key>` the guest book at the door, `/inv/contoh` the example (also shown step by step, from the WhatsApp message to the door code, by `GuestTour` on the sales page; only the examples may be framed, see `src/proxy.ts`). The key is random and looked up in the database: never put a name or number of seats in the address. These pages are HTML written by route handlers, so they don't load the public styles. There are six designs to choose from (`src/config/invitation-designs.ts`): one file each in `designs/` (Mawar, Mutiara and Zamrud are Renda in other cloth, see `rendaLooks`: all are drawn by `renda.ts` and `renda.css`, and their own CSS file mostly changes the variables). A seventh, Temu, is no longer offered; keep its files, because saved invitations can still have it. Each design comes with `<id>.css`, `<id>.js` and pictures in `public/invitations/`; `page.ts` and `parts.ts` hold what they share, and `inv.js` the behaviour of every page. A new design also needs a cover in `public/invitations/screens/`, its fonts in `page.ts`, an example in `example.ts` (`/inv/contoh/<id>`) and words in `src/content/invitations.ts`. Couples also choose language, letters, music, photos in the story and the photobooth (`src/config/invitation-options.ts`; `choices.tsx` in `src/components/invitations/`). The WhatsApp message to guests is `message` in `InvitationData` (Tamu tab); empty means ours, in the style of the greeting (`messageFor`, `fillMessage` in `invitationEditor.ts`). A new field in `InvitationData` needs a default for invitations saved earlier (`withNewChoices`). Every word we write is in `src/content/invitationPage.ts` (`wordsFor`; its `script` part reaches the browser), the photobooth's in `invitationBooth.ts`. Large texts take `data-fit="N"`: `inv.js` shrinks them to N lines (send `inv:fit` after showing new content). The photobooth is `booth.ts` (markup) with `booth.js` and `booth.css`: the picture is made on the guest's phone and sent only on request to `/inv/<key>/foto`, where it is redrawn without its metadata (`album.ts`; the couple's Album tab hides and deletes). `music.js` plays our six melodies, written as notes in the file, or the couple's MP3 (`song.ts`: sound frames only, after they confirm they may use it; a file that is too large or not an MP3, such as M4A, is made into one in the browser by `makeMp3.ts`); without `#inv` it gives the editor `window.invTunes`. Guest pages may use the camera and media from our storage (`src/proxy.ts`). Without a photo the couple sees "Foto Anda" where it goes; guests never see an empty frame. The gallery comes last, and sections such as the dress code only show when filled in. Prices, packages and limits (guests, photos, MB per photo, guests' album) are in `src/config/invitation-plans.ts`, words in `src/content/invitations.ts` and `invitationEditor.ts`. Needs `DATABASE_URL`; the tables, also those of the album and songs, make themselves on first use (`store.ts`), so change that together with `src/db/schema.ts`. Photos and songs go to a private Cloudflare R2 bucket when the `R2_*` keys are set and `R2_PUBLIC_URL` is not; `src/app/media/invitations/[file]` shows them. Everything else stays in Supabase storage
- `src/features/proposals/` — proposals for clients (Admin → Documents, or "Create proposal" on a lead). `build.ts` makes the first version from the plan, price and steps on the service page in the CMS, our own words in `src/content/proposals.ts` (changed in Admin → Documents → Templates and terms; only the changes are saved) and the lead's message. `proposal.ts` holds the money, the statuses and what stops a proposal from being sent; the price section is always written from the numbers. "Design and PDF in Studio" (`studio.ts`) opens the proposal in Vanaila Studio, a separate repository, in the part of the address after `#`; the two designs (with cover, compact) are there. "Agreement in Studio" does the same for the agreement (`agreement.ts`, text in `src/content/agreement.ts`): always in Indonesian, with English next to it for an English proposal, because Law 24/2009 asks for it. Tax is 0% unless someone chooses PPN, which only a company registered as PKP may add. Text in `[square brackets]` has to be replaced before sending, so put one wherever we would otherwise promise something we do not know. Only drafts can be edited. A status moves its lead along (`setProposalStatus`), and deleting a lead deletes its proposals. Lead statuses and the services of the contact form are in `src/features/cms/leads.ts`. Needs `DATABASE_URL`; the tables, and the phone number of a lead (`ensureLeadPhone`), make themselves on first use, so change those together with `src/db/schema.ts`. This repository is public: SOPs, margins and discounts belong in the database, never in the code
- `src/features/sops/` — SOPs as checklists (Admin → SOPs). The words are only in the database: this repository is public, so never add them here; they come in with "Add from a file". `sop.ts` reads the text of an SOP (`# ` part, `- ` step, indented lines how to do it, `> ` a message to copy) and holds every rule. A checklist keeps the text it started with, and its ticks are saved by position (`0.3`), so never change `parts` of one that exists. Winning a lead, by hand or with an accepted proposal, starts one project checklist from all SOPs with `onWin` for that service, once per client and service (`startKey`). Tick in one statement (`tickStep`), never read first and write later. Deleting a lead deletes its checklists. Needs `DATABASE_URL`; the tables make themselves on first use, so change `store.ts` together with `src/db/schema.ts`
- `src/features/apps/` — numbers from our other apps, Vanaila Studio and Psikotest, on the dashboard and in Admin → Apps (admin and super_admin only, `apps:view`). `apps.ts` lists them; `summary.ts` asks each app's `GET /vanaila/summary` from the server with its key (`STUDIO_SUMMARY_KEY`, `PSIKOTEST_SUMMARY_KEY`, the same value as `VANAILA_SUMMARY_KEY` in that Worker), checks the answer as untrusted data and keeps it in memory for 5 minutes. Keys never reach the browser. Read only: nothing is stored here
- `src/features/alerts/` — `alertAdmins()` writes to the bell of every admin and sends a browser alert to the devices they switched on (service worker `public/admin-sw.js`, only for `/admin`). The signing keys make themselves in `push_keys`. An alert can show on a locked screen: a name and what it is about, never an email, phone number or message. Deleting a lead, invitation or customer deletes its alerts
- `src/features/mail/` — our own mailbox in Admin → Email Inbox (`mail:manage`, admin and super_admin), over IMAP and SMTP with `MAILBOX_USER` and `MAILBOX_PASSWORD`. Emails stay at the provider: never store them. An email is hostile input: its HTML is shown only in a sandboxed frame without scripts, and outside pictures stay blocked until someone asks. `sendMail` in `src/services/mail.ts` also sends the link for a new password to invitation customers; without a mailbox that goes by WhatsApp
- `src/lib/xlsx.ts` — makes the spreadsheets (leads, a couple's guest list) in the browser. Cells are text or numbers, never formulas
- `src/content/guides/` — the free guides (whitepapers) at `/guides`, one file each with both languages. The page and the PDF come from the same text (`GuideBody`), so after changing a guide, or a price it mentions, run `npx tsx scripts/make-guide-pdfs.tsx` (a test fails when a PDF is older than its page), and `node scripts/capture-share-pictures.mjs guide-<slug>` when the cover changes. A new guide also needs a line in `index.ts` and in `sharePictures.ts`. `guides` holds all the texts, so import it only in server components. Facts about the law need the article they come from
- `src/config/template-asset.ts` — wrap every `/templates-static/...` address in `templateAsset()`; browsers cache those files for a week and this gives a changed file a new address
- `src/components/pages/<name>.css` — layout of one page, classes scoped under `.pg-<name>`
- `src/components/CustomCursor.tsx` — add `data-cursor="view"` to large picture links

Home, about, service and contact are bilingual: their copy lives in `messages/en.json` and `messages/id.json`. On the English page CMS text wins where a field exists; on the Indonesian page the messages win. Every other public page keeps both languages in `src/content/`, so a new page needs its Indonesian version too.

The product pages, templates, portfolio, partnership, legal pages (`legal/`) and the 404 page keep both languages side by side in `src/content/<page>.ts` (`defineCopy({ en, id })`, read with `useCopy`), so a missing translation fails the typecheck. On the service pages, English comes from the CMS plus `src/config/service-pages.ts`; the Indonesian words are in `src/content/servicePagesId.ts`, keyed by CMS section id, while the plans shown and their prices always come from the CMS. The partnership page works like home: CMS text wins in English, `src/content/partnership.ts` wins in Indonesian.

Content that lives elsewhere has its Indonesian words by address: designs in `templatesId` (`src/content/templates.ts`, a test checks that none is missing) and portfolio projects in `src/content/projectsId.ts`. A project that is not in the list stays English under `/id`; when its English text changes in the CMS, change the Indonesian one too.

A database keeps its own page texts, so new ones in `data/default-content.json` do not reach an existing site by themselves. The admin does that in Data & Backup → Update website texts (`src/features/cms/siteCopy.ts`): preview, backup, then write. From the command line, `npx tsx scripts/update-site-copy.ts` previews bringing a live database's page texts and menus in line with `data/default-content.json`; add `--apply` to write (it saves a backup first).

### Search engines and ads

- `src/app/sitemap.ts` — every public address in both languages. Pages with `noIndex` or a canonical to another page are left out
- `src/features/cms/structuredData.ts` — schema.org data (company, services, products, videos, posts). Company facts are in `organization` in `src/config/site-profile.ts`
- `src/features/cms/sharePictures.ts` — the picture shown when a page is shared, `public/og/<name>-<locale>.jpg`, drawn by `node scripts/capture-share-pictures.mjs`. A picture set in the CMS wins
- `src/content/postsId.ts` — Indonesian versions of blog posts, by the address of the English post; a post without one stays English under `/id`. A post written only in Indonesian has its canonical set to `https://vanaila.com/id/blog/<slug>` in the CMS: it shows only under `/id`, and its English address redirects there. Its links start with `/id/`. Blog page words are in `src/content/blog.ts`
- `src/features/cms/tracking.ts` + `src/components/GoogleTag.tsx` — Google Ads and Analytics, set in Admin → Settings → Google, Bing & Meta. The script loads only after the visitor allows it (Analytics needs statistics, Ads needs marketing); WhatsApp clicks and sent forms count as conversions. The legal pages change their wording by themselves
- `src/components/MetaPixel.tsx` — the Meta Pixel for Facebook and Instagram ads, id in the same settings. It needs marketing permission and sends only `PageView`, `Contact` (WhatsApp click), `Lead` (contact form) and `CompleteRegistration` (new invitation account), never names, emails or numbers; `autoConfig` stays off so Meta collects nothing by itself
- Our own statistics (Admin → Analytics): a browser that was ever logged in to the admin carries `vanaila_team` (`teamDevice.ts`) and is excluded, with its earlier visits. A lead is a sent form, a WhatsApp chat button (`wa.me/<number>`, labelled by `AnalyticsTracker`) or an invitation start (`analyticsSources.ts`, which also names the sources). `ShareLinks` makes the tagged links to post
- `src/i18n/visitorCountry.ts` — visitors from Indonesia see `/id` first, by IP address, unless they chose a language; search engines and link previews are left out. The address ranges are in `src/config/indonesia-ips.json`; refresh them a few times a year with `node scripts/update-indonesia-ips.mjs`
- `src/proxy.ts` sends `www.` to the main address. Each demo page in `public/templates-static/` needs `<meta name="robots" content="noindex">`, because the host serves those files without the proxy

Admin styles are in `src/app/admin/admin.css` with their own `tailwind.admin.config.mjs`; public pages don't load them. Below 900px admin tables turn into cards: give each `td` a `data-label` with its column name (`data-actions` for the buttons), and none for the title cell.

### Privacy and cookies

- `src/features/privacy/` — what a visitor allows. `CookieQuestion` asks, `POST /api/consent` sets the cookie `vanaila_consent` and keeps the proof. Nothing may be stored or recorded for statistics or marketing without it: the server checks the cookie itself (`readTracking`, `consentOf`), and withdrawing deletes what was collected. A new cookie, tracker or use of data goes behind one of the two purposes, and into the legal pages
- `policyVersion` in `consent.ts` — the date on the legal pages. Changing it asks every visitor again, so only when we collect or use something new
- `lead_details` — how a contact message or an invitation customer found us (only with both permissions) and whether they ticked the box for offers. Never send offers to someone without it
- `cleanUp()` in `store.ts` deletes old data once a day; its periods must match the ones in `src/content/legal/`. The privacy tables make themselves on first use, like those of the invitations
- Legal pages: `/privacy-policy`, `/cookie-policy`, `/data-collection`, `/data-requests`, `/terms`, all in `src/content/legal/`, both languages. They describe what the code does: change both together

### Auth

- Cookie-based sessions (`cms_admin_session`, httpOnly, 7-day TTL)
- scrypt password hashing
- Roles: `super_admin | admin | editor | analyst` with action-gated permissions (`content:edit`, `settings:manage`, `team:manage`)
- Login lockout after 5 tries (15-min window), counted before the password is checked (`countLogin` in `requestSecurity.ts`). Limits are per visitor address, so `TRUSTED_PROXY_COUNT` must match the host; count in one statement (`countAttempt`), never read first and write later
- An editor may not publish, delete or import: check `changesPublishing` on every new content route. Which stored file belongs to a media asset comes from the upload only, never from the request
- CSRF: token in cookie, must be sent as header on POST/PUT/DELETE
- First-run bootstrap: if `admin_users` table empty, creates admin from `CMS_ADMIN_EMAIL` + `CMS_ADMIN_PASSWORD` env vars

### Validator pattern

Validators return `null` on invalid input (never throw). Always check null before using:

```ts
const validated = validateBlogPost(body);
if (!validated) return NextResponse.json({ error: 'Invalid' }, { status: 400 });
```

### Testing

Tests live in `src/tests/`. Uses jsdom environment. `vitest.setup.ts` mocks `IntersectionObserver`. Test the store layer directly; no database needed for file store tests.

### Client generation

`npm run bootstrap:client -- --output ../acme-cms --site-name "Name"` scaffolds a new client site from this repo. Entry point: `src/features/bootstrap/`.

<!-- rtk-instructions v2 -->
# RTK (Rust Token Killer) - Token-Optimized Commands

## Golden Rule

**Always prefix commands with `rtk`**. If RTK has a dedicated filter, it uses it. If not, it passes through unchanged. This means RTK is always safe to use.

**Important**: Even in command chains with `&&`, use `rtk`:
```bash
# ❌ Wrong
git add . && git commit -m "msg" && git push

# ✅ Correct
rtk git add . && rtk git commit -m "msg" && rtk git push
```

## RTK Commands by Workflow

### Build & Compile (80-90% savings)
```bash
rtk cargo build         # Cargo build output
rtk cargo check         # Cargo check output
rtk cargo clippy        # Clippy warnings grouped by file (80%)
rtk tsc                 # TypeScript errors grouped by file/code (83%)
rtk lint                # ESLint/Biome violations grouped (84%)
rtk prettier --check    # Files needing format only (70%)
rtk next build          # Next.js build with route metrics (87%)
```

### Test (60-99% savings)
```bash
rtk cargo test          # Cargo test failures only (90%)
rtk go test             # Go test failures only (90%)
rtk jest                # Jest failures only (99.5%)
rtk vitest              # Vitest failures only (99.5%)
rtk playwright test     # Playwright failures only (94%)
rtk pytest              # Python test failures only (90%)
rtk rake test           # Ruby test failures only (90%)
rtk rspec               # RSpec test failures only (60%)
rtk test <cmd>          # Generic test wrapper - failures only
```

### Git (59-80% savings)
```bash
rtk git status          # Compact status
rtk git log             # Compact log (works with all git flags)
rtk git diff            # Compact diff (80%)
rtk git show            # Compact show (80%)
rtk git add             # Ultra-compact confirmations (59%)
rtk git commit          # Ultra-compact confirmations (59%)
rtk git push            # Ultra-compact confirmations
rtk git pull            # Ultra-compact confirmations
rtk git branch          # Compact branch list
rtk git fetch           # Compact fetch
rtk git stash           # Compact stash
rtk git worktree        # Compact worktree
```

Note: Git passthrough works for ALL subcommands, even those not explicitly listed.

### GitHub (26-87% savings)
```bash
rtk gh pr view <num>    # Compact PR view (87%)
rtk gh pr checks        # Compact PR checks (79%)
rtk gh run list         # Compact workflow runs (82%)
rtk gh issue list       # Compact issue list (80%)
rtk gh api              # Compact API responses (26%)
```

### JavaScript/TypeScript Tooling (70-90% savings)
```bash
rtk pnpm list           # Compact dependency tree (70%)
rtk pnpm outdated       # Compact outdated packages (80%)
rtk pnpm install        # Compact install output (90%)
rtk npm run <script>    # Compact npm script output
rtk npx <cmd>           # Compact npx command output
rtk prisma              # Prisma without ASCII art (88%)
```

### Files & Search (60-75% savings)
```bash
rtk ls <path>           # Tree format, compact (65%)
rtk read <file>         # Code reading with filtering (60%)
rtk grep <pattern>      # Search grouped by file (75%)
rtk find <pattern>      # Find grouped by directory (70%)
```

### Analysis & Debug (70-90% savings)
```bash
rtk err <cmd>           # Filter errors only from any command
rtk log <file>          # Deduplicated logs with counts
rtk json <file>         # JSON structure without values
rtk deps                # Dependency overview
rtk env                 # Environment variables compact
rtk summary <cmd>       # Smart summary of command output
rtk diff                # Ultra-compact diffs
```

### Infrastructure (85% savings)
```bash
rtk docker ps           # Compact container list
rtk docker images       # Compact image list
rtk docker logs <c>     # Deduplicated logs
rtk kubectl get         # Compact resource list
rtk kubectl logs        # Deduplicated pod logs
```

### Network (65-70% savings)
```bash
rtk curl <url>          # Compact HTTP responses (70%)
rtk wget <url>          # Compact download output (65%)
```

### Meta Commands
```bash
rtk gain                # View token savings statistics
rtk gain --history      # View command history with savings
rtk discover            # Analyze Claude Code sessions for missed RTK usage
rtk proxy <cmd>         # Run command without filtering (for debugging)
rtk init                # Add RTK instructions to CLAUDE.md
rtk init --global       # Add RTK to ~/.claude/CLAUDE.md
```

## Token Savings Overview

| Category | Commands | Typical Savings |
|----------|----------|-----------------|
| Tests | vitest, playwright, cargo test | 90-99% |
| Build | next, tsc, lint, prettier | 70-87% |
| Git | status, log, diff, add, commit | 59-80% |
| GitHub | gh pr, gh run, gh issue | 26-87% |
| Package Managers | pnpm, npm, npx | 70-90% |
| Files | ls, read, grep, find | 60-75% |
| Infrastructure | docker, kubectl | 85% |
| Network | curl, wget | 65-70% |

Overall average: **60-90% token reduction** on common development operations.
<!-- /rtk-instructions -->