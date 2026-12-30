import { z } from 'zod';

import { env } from '@/services/env';

import { findApp, type AppId, type AppResult, type AppSummary } from './apps';

const TIMEOUT_MS = 8000;
const MAX_BYTES = 256 * 1024;
const KEEP_MS = 5 * 60 * 1000;
const REFRESH_EVERY_MS = 15 * 1000;

const text = z.string().max(200);
const whole = z.number().int();
const figure = { id: text, label: text };

// The answer comes from another server: anything not listed here is dropped, anything odd rejects it all.
const summarySchema = z.object({
  version: z.literal(1),
  app: z.enum(['studio', 'psikotest']),
  generatedAt: z.iso.datetime({ offset: true }),
  stats: z.array(z.object({ ...figure, value: whole, kind: z.literal('count') })).max(12),
  money: z.array(z.object({ ...figure, value: z.number(), kind: z.enum(['idr', 'count']) })).max(12),
  days: z.object({
    label: text,
    points: z.array(z.object({ date: z.iso.date(), value: whole.nonnegative() })).length(30)
  }),
  top: z.object({ label: text, rows: z.array(z.object({ label: text, value: whole })).max(8) }),
  attention: z.object({
    total: whole.nonnegative(),
    items: z
      .array(
        z.object({
          id: text,
          kind: z.enum(['payment', 'bug']),
          title: text,
          detail: text.default(''),
          at: z.iso.datetime({ offset: true }),
          url: z.string().max(500).optional()
        })
      )
      .max(20)
  })
});

/** Only a link into that app's own admin may be shown. */
function ownUrl(url: string | undefined, adminUrl: string) {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    return parsed.origin === new URL(adminUrl).origin && !parsed.username && !parsed.password ? parsed.href : undefined;
  } catch {
    return undefined;
  }
}

async function readLimited(response: Response) {
  if (!response.body) return '';
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let result = '';

  for (;;) {
    const { done, value } = await reader.read();
    if (done) return result + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new Error('answer too large');
    }
    result += decoder.decode(value, { stream: true });
  }
}

type Fetched = { status: 'ok'; data: AppSummary } | { status: 'not_connected' | 'wrong_key' | 'unavailable' };

async function fetchSummary(id: AppId, base: string, key: string): Promise<Fetched> {
  try {
    const response = await fetch(`${base.replace(/\/+$/, '')}/vanaila/summary`, {
      headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });

    if (response.status === 401) return { status: 'wrong_key' };
    if (response.status === 503) {
      const body = JSON.parse(await readLimited(response)) as { error?: unknown } | null;
      if (body?.error === 'not_configured') return { status: 'not_connected' };
    }
    if (response.status !== 200) throw new Error(`status ${response.status}`);

    const data = summarySchema.parse(JSON.parse(await readLimited(response)));
    if (data.app !== id) throw new Error('answer of another app');

    const { adminUrl } = findApp(id)!;
    const items = data.attention.items.map((item) => ({ ...item, url: ownUrl(item.url, adminUrl) }));
    return { status: 'ok', data: { ...data, attention: { ...data.attention, items } } };
  } catch (error) {
    // The name only for schema errors: their message repeats what the app sent.
    const reason = error instanceof z.ZodError ? 'unexpected answer' : error instanceof Error ? error.message : 'unknown';
    console.error(`[apps] ${id} summary failed: ${reason}`);
    return { status: 'unavailable' };
  }
}

type Entry = {
  good?: { data: AppSummary; at: number };
  failed: boolean;
  refreshedAt: number;
  pending?: Promise<AppResult>;
};

const cache = new Map<AppId, Entry>();

const answer = (good: NonNullable<Entry['good']>, stale: boolean): AppResult => ({
  status: 'ok',
  data: good.data,
  ageSeconds: Math.max(0, Math.round((Date.now() - good.at) / 1000)),
  stale
});

export async function getAppSummary(id: AppId, { refresh = false } = {}): Promise<AppResult> {
  const key = id === 'studio' ? env.studioSummaryKey : env.psikotestSummaryKey;
  const base = id === 'studio' ? env.studioApiUrl : env.psikotestApiUrl;
  if (!key) {
    cache.delete(id);
    return { status: 'not_connected' };
  }

  let entry = cache.get(id);
  if (!entry) {
    entry = { failed: false, refreshedAt: -Infinity };
    cache.set(id, entry);
  }
  if (entry.pending) return entry.pending;

  const now = Date.now();
  const skip = refresh && now - entry.refreshedAt >= REFRESH_EVERY_MS;
  if (!skip && entry.good && now - entry.good.at < KEEP_MS) return answer(entry.good, entry.failed);
  if (skip) entry.refreshedAt = now;

  const current = entry;
  current.pending = fetchSummary(id, base, key)
    .then((result): AppResult => {
      current.failed = result.status !== 'ok';
      if (result.status === 'ok') {
        current.good = { data: result.data, at: Date.now() };
        return answer(current.good, false);
      }
      if (result.status === 'unavailable') return current.good ? answer(current.good, true) : result;
      // A key that is gone or wrong must show as such, not hide behind old numbers.
      current.good = undefined;
      return result;
    })
    .finally(() => {
      current.pending = undefined;
    });
  return current.pending;
}
