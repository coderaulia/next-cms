# Deployment + Handoff Notes

This document reflects the current production shape of the repository.

## Required Environment Variables

Core runtime:
- `NEXT_PUBLIC_SITE_URL`
- `CMS_ADMIN_EMAIL`
- `CMS_ADMIN_PASSWORD`
- `CMS_ADMIN_NAME`
- `PASSWORD_PEPPER`
- `DATABASE_URL`

Recommended runtime extras:
- `CMS_DB_POOL_MAX`
- `CMS_ORG_NAME`
- `CMS_ORG_LOGO`
- `CONTACT_NOTIFICATION_WEBHOOK_URL`
- `CONTACT_NOTIFICATION_WEBHOOK_METHOD`
- `CONTACT_NOTIFICATION_WEBHOOK_TOKEN`

Schema / migration:
- `DATABASE_URL_MIGRATION`

Supabase media storage (option A):
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_STORAGE_BUCKET`
- `MEDIA_PUBLIC_BASE_URL`

Cloudflare R2 media storage (option B — takes priority over Supabase if all five are set):
- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_BUCKET`
- `R2_PUBLIC_URL` — custom domain or `https://pub-xxx.r2.dev` URL for the bucket

Only wedding invitation photos in R2 (the rest stays in Supabase): set the first four and leave `R2_PUBLIC_URL` empty. The bucket stays private; the website shows the photos at `/media/invitations/<file>`.

Storage quota (applies to all providers):
- `CMS_STORAGE_QUOTA_MB` — total media storage cap in MB, default `1000` (1 GB). Set to `900` for Supabase free tier safety margin, `10000` for R2 free tier.

## Connection Strategy

Recommended split for Supabase:
- `DATABASE_URL`: session pooler / pooled runtime connection
- `DATABASE_URL_MIGRATION`: direct connection if reachable from your machine or deployment runner

If the direct URI is not reachable from the environment where you run Drizzle, it is acceptable to reuse the working pooled URL for `DATABASE_URL_MIGRATION`.

For constrained hosting, set:

```bash
CMS_DB_POOL_MAX=2
```

## Build + Verify

```bash
npm install
npm run check:deploy
npm audit --omit=dev --audit-level=high
npm run start
```

Current expected validation:
- ESLint passes
- TypeScript passes
- Vitest passes
- Next production build succeeds
- Build size audit completes
- Production audit has no critical or high findings. Moderate advisories should still be reviewed, but should not block this critical/high gate by themselves.

Current note: the app intentionally uses nonce-based CSP for inline JSON-LD and the chunk recovery script. This keeps XSS defenses stronger, but public pages are rendered dynamically instead of as fully static CDN HTML.

## Database + Media Cutover

Recommended order:
1. Set database env vars.
2. Set cloud media storage env vars (R2 or Supabase) — do not rely on local disk in production.
3. Run `npm run db:push` against the target database when schema changed.
4. Seed content if needed with `npm run db:seed:file`.
5. If migrating existing local media to Supabase: `npm run media:migrate:supabase:dry`, then `npm run media:migrate:supabase`.

Media storage provider priority at runtime: **R2 → Supabase → local disk**.

## Hosting Notes

Recommended production setup:
- Supabase Postgres for CMS data, sessions, analytics, audit logs, and rate limits
- Supabase Storage for uploaded media
- Hostinger Node.js hosting (Node.js >= 22.23.4 LTS or >= 24.22.1) for the Next.js app

Important:
- Do not rely on local file writes for long-term production media persistence (ephemeral on containers/Vercel).
- Do not use local JSON persistence for client production. It is useful for development and demos, but database mode is required for shared editing, durable sessions, audit logs, contact leads, and rate limits.
- Runtime DB should normally use the pooled URL.
- The app now includes one-time stale chunk recovery for deploy propagation issues, but clean deploys and consistent CDN caching are still preferred.
- R2 has no egress fees; preferred for high-traffic or cost-sensitive deployments.
- Supabase free tier: 1 GB storage — set `CMS_STORAGE_QUOTA_MB=900`.
- R2 free tier: 10 GB storage — set `CMS_STORAGE_QUOTA_MB=10000`.

## Current Admin Handoff Checklist

1. Rotate bootstrap admin credentials after first production login.
2. Confirm at least one `super_admin` account exists in `/admin/team`.
3. Update default placeholder images and content.
4. Validate `/sitemap.xml` and `/robots.txt`.
5. Verify Dashboard, Analytics, Audit Log, Media Library, and Team pages load correctly.
6. Verify direct image upload from page/post/portfolio editors.
7. Verify revision restore works for settings and at least one content type.
8. Verify scheduled publish/unpublish behavior if your team uses scheduling.
9. Verify old `/media/...` and `/portfolio/...` assets have been migrated or rewritten.
10. Confirm `npm audit --omit=dev` has no critical or high findings.
11. Train content team on:
   - page/post/portfolio editing
   - preview and scheduling
   - media upload + replacement
   - revision restore
   - settings usage
   - analytics and audit review
