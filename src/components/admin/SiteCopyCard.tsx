'use client';

import { useRef, useState, type ChangeEvent } from 'react';

import { AdminActionButton } from '@/components/admin/AdminActionButton';
import type { SiteCopyBackup, SiteCopyChange } from '@/features/cms/siteCopy';
import { csrfFetch } from '@/lib/clientCsrf';
import { downloadJson } from '@/lib/downloadJson';

type Preview = { changes: SiteCopyChange[]; fingerprint: string; backup: SiteCopyBackup };

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

function summary({ texts, other }: SiteCopyChange) {
  return [texts.length ? count(texts.length, 'text') : '', other ? `${count(other, 'setting')} (links, pictures, layout)` : ''].filter(Boolean).join(', ');
}

/** Updates the live page texts to the ones shipped with the code: look first, then back up and write. */
export function SiteCopyCard() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [busy, setBusy] = useState<'check' | 'apply' | 'restore' | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const run = async (action: 'check' | 'apply' | 'restore', work: () => Promise<string>) => {
    setBusy(action);
    setNotice('');
    setError('');
    try {
      setNotice(await work());
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Something went wrong. Try again.');
    }
    setBusy(null);
  };

  const read = async <T,>(response: Response): Promise<T> => {
    const body = (await response.json().catch(() => null)) as (T & { error?: string }) | null;
    if (!response.ok || !body) throw new Error(body?.error || 'The site did not answer. Try again.');
    return body;
  };

  const send = (body: object) =>
    csrfFetch('/api/admin/site-copy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then((response) => read<{ updated: string[] }>(response));

  const check = () =>
    run('check', async () => {
      const next = await csrfFetch('/api/admin/site-copy', { cache: 'no-store' }).then((response) => read<Preview>(response));
      setPreview(next);
      setSkipped([]);
      return next.changes.length ? '' : 'Everything is up to date.';
    });

  const chosen = preview?.changes.filter((change) => !skipped.includes(change.key)) ?? [];

  const apply = () =>
    run('apply', async () => {
      if (!preview) return '';
      downloadJson(`site-texts-backup-${preview.backup.savedAt.slice(0, 16).replace(/[:T]/g, '-')}.json`, preview.backup);
      const { updated } = await send({ action: 'apply', fingerprint: preview.fingerprint, keys: chosen.map((change) => change.key) });
      setPreview(null);
      return `Updated ${count(updated.length, 'item')}. The old texts are in the backup file you just downloaded.`;
    });

  const restore = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !window.confirm(`Put back the page texts from ${file.name}? This replaces the texts on the site now.`)) return;
    void run('restore', async () => {
      const backup = await file.text().then(JSON.parse).catch(() => null);
      const { updated } = await send({ action: 'restore', backup });
      setPreview(null);
      return updated.length ? `Restored ${count(updated.length, 'item')} from ${file.name}.` : 'The site already has these texts.';
    });
  };

  const toggle = (key: string) => setSkipped((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]));

  return (
    <section className="admin-card" aria-busy={busy !== null}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2>Update website texts</h2>
          <p className="admin-subtle">
            Bring page texts, plans and menu links up to the latest version. Contact details, posts, portfolio and media stay as they are.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <AdminActionButton variant={preview?.changes.length ? 'secondary' : 'primary'} onClick={check} disabled={busy !== null}>
            {busy === 'check' ? 'Checking...' : 'Check for updates'}
          </AdminActionButton>
          <AdminActionButton onClick={() => fileInput.current?.click()} disabled={busy !== null}>
            {busy === 'restore' ? 'Restoring...' : 'Restore a backup'}
          </AdminActionButton>
          <input ref={fileInput} type="file" accept="application/json,.json" onChange={restore} hidden />
        </div>
      </div>

      {preview?.changes.length ? (
        <>
          <p className="admin-subtle mt-4">Nothing has changed yet. Untick anything you want to keep as it is.</p>
          <ul className="mt-3 list-none space-y-2 p-0">
            {preview.changes.map((change) => (
              <li key={change.key} className="rounded-xl border border-solid border-slate-200 !p-3">
                <label className="!flex cursor-pointer !flex-row items-center !gap-3 text-sm font-semibold text-slate-900">
                  <input
                    type="checkbox"
                    className="!h-4 !w-4 shrink-0"
                    checked={!skipped.includes(change.key)}
                    onChange={() => toggle(change.key)}
                    disabled={busy !== null}
                  />
                  <span>
                    {change.title} <span className="font-normal text-slate-500">{summary(change)}</span>
                  </span>
                </label>
                {change.texts.length ? (
                  <details className="mt-2 pl-7 text-sm">
                    <summary className="cursor-pointer text-blue-700">See the changes</summary>
                    <dl className="mt-2 max-h-96 space-y-3 overflow-y-auto">
                      {change.texts.map((text) => (
                        <div key={text.where}>
                          <dt className="text-xs text-slate-500">{text.where}</dt>
                          <dd className="m-0 whitespace-pre-line break-words text-slate-500">Now: {text.before ?? '(nothing)'}</dd>
                          <dd className="m-0 whitespace-pre-line break-words text-slate-900">New: {text.after ?? '(removed)'}</dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                ) : null}
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <AdminActionButton variant="primary" onClick={apply} disabled={busy !== null || !chosen.length}>
              {busy === 'apply' ? 'Updating...' : `Download backup and update ${count(chosen.length, 'item')}`}
            </AdminActionButton>
          </div>
        </>
      ) : null}

      <div role="status">{notice ? <p className="mt-3 text-sm font-medium text-emerald-800">{notice}</p> : null}</div>
      {error ? (
        <p className="admin-error-text mt-3" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
