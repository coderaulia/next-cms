'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Download, Eye, EyeOff, RotateCw, Trash2, X } from 'lucide-react';

import { invitationPlans, type InvitationPlan } from '@/config/invitation-plans';
import type { EditorCopy } from '@/content/invitationEditor';
import type { AlbumPhoto, InvitationData } from '@/features/invitations/types';

import { call } from './api';

/** Saves one photo as a file, also when the store is on another address. */
async function keep(photo: AlbumPhoto, name: string) {
  const response = await fetch(photo.url);
  if (!response.ok) throw new Error('missing');
  const blob = await response.blob();
  const ending = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
  const address = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: address, download: `${name}.${ending}` }).click();
  setTimeout(() => URL.revokeObjectURL(address), 30_000);
}

const fileName = (photo: AlbumPhoto, number: number) => `${String(number).padStart(3, '0')}-${photo.name.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 40) || 'foto'}`;

/** The photos guests sent from the photobooth. */
export function AlbumPanel({ id, admin, plan, booth, t, locale, toPlans }: {
  id: string; admin: boolean; plan: InvitationPlan; booth: InvitationData['booth']; t: EditorCopy; locale: string; toPlans: () => void;
}) {
  const words = t.album;
  const [album, setAlbum] = useState<{ photos: AlbumPhoto[]; limit: number } | null>(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [at, setAt] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const say = (problem: string) => setError(t.errors[problem] ?? t.errors.server);

  const load = useCallback(async () => {
    const answer = await call<{ photos: AlbumPhoto[]; limit: number }>(`/${id}/album`, admin);
    if (answer.ok) { setAlbum(answer); setError(''); }
    else setError(t.errors[answer.error] ?? t.errors.server);
  }, [id, admin, t]);
  useEffect(() => { void load(); }, [load]);

  const photos = album?.photos ?? [];
  const index = photos.findIndex((photo) => photo.id === open);
  const shown = photos[index];
  useEffect(() => {
    if (shown && !dialog.current?.open) dialog.current?.showModal();
  }, [shown]);

  const day = (photo: AlbumPhoto) => new Date(photo.createdAt).toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'short' });
  const who = (photo: AlbumPhoto) => photo.name || words.noName;

  const hide = async (photo: AlbumPhoto) => {
    const answer = await call(`/${id}/album`, admin, 'PUT', { photoId: photo.id, hidden: !photo.hidden });
    if (!answer.ok) return say(answer.error);
    setError('');
    setAlbum((old) => old && { ...old, photos: old.photos.map((item) => (item.id === photo.id ? { ...item, hidden: !photo.hidden } : item)) });
  };
  const remove = async (photo: AlbumPhoto) => {
    if (!window.confirm(words.removeSure(who(photo)))) return;
    const answer = await call(`/${id}/album`, admin, 'DELETE', { photoId: photo.id });
    if (!answer.ok) return say(answer.error);
    setError('');
    dialog.current?.close();
    setAlbum((old) => old && { ...old, photos: old.photos.filter((item) => item.id !== photo.id) });
  };
  const download = async (list: AlbumPhoto[]) => {
    let failed = false;
    setError('');
    for (const [number, photo] of list.entries()) {
      if (list.length > 1) setAt(number + 1);
      try {
        await keep(photo, fileName(photo, photos.indexOf(photo) + 1));
      } catch {
        failed = true;
      }
      // Browsers drop downloads that start at the same moment.
      if (list.length > 1) await new Promise((done) => setTimeout(done, 400));
    }
    setAt(0);
    if (failed) setError(words.failed);
  };

  const problem = <div role="status">{error ? <p className="iw-error">{error}</p> : null}</div>;
  if (!album) return error ? <div className="iw-form">{problem}<button type="button" className="iw-btn iw-btn--soft" onClick={() => { void load(); }}>{t.retry}</button></div> : <div className="iw-loading" role="status">…</div>;

  const noAlbum = !album.limit && !photos.length;
  return (
    <div className="iw-form">
      <section className="iw-card iw-pad">
        <h3>{words.heading}</h3>
        {noAlbum ? (
          <>
            <p>{words.notInPlan(plan.name, invitationPlans.find((item) => item.album > 0)?.name ?? '')}</p>
            <button type="button" className="iw-btn iw-btn--soft" onClick={toPlans}>{words.toPlans}</button>
          </>
        ) : (
          <>
            {booth.on ? null : <p className="iw-note">{words.off}</p>}
            <div className="iw-btns iw-albumbar">
              <p className="iw-count">{words.count(photos.length, album.limit)}</p>
              <button type="button" className="iw-btn iw-btn--text" onClick={() => { void load(); }}><RotateCw size={18} aria-hidden="true" /> {words.refresh}</button>
              {photos.length ? (
                <button type="button" className="iw-btn" disabled={at > 0} onClick={() => { void download(photos); }}>
                  <Download size={18} aria-hidden="true" /> {at ? words.downloading(at, photos.length) : words.downloadAll}
                </button>
              ) : null}
            </div>
            {photos.length ? (
              <ul className="iw-album">
                {photos.map((photo) => (
                  <li key={photo.id} className={photo.hidden ? 'is-hidden' : undefined}>
                    <button type="button" aria-label={words.open(who(photo))} onClick={() => setOpen(photo.id)}><img src={photo.url} alt="" loading="lazy" /></button>
                    <strong>{who(photo)}</strong>
                    <small>{day(photo)}{photo.hidden ? ` · ${words.hidden}` : ''}</small>
                  </li>
                ))}
              </ul>
            ) : <p>{words.none}</p>}
          </>
        )}
        {shown ? null : problem}
      </section>
      {shown ? (
        <dialog ref={dialog} className="iw-viewer" aria-label={words.open(who(shown))} onClose={() => setOpen(null)}>
          <header>
            <span><strong>{who(shown)}</strong><small>{day(shown)}{shown.hidden ? ` · ${words.hidden}` : ''}</small></span>
            <button type="button" className="iw-icon" aria-label={words.close} onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button>
          </header>
          <img src={shown.url} alt="" />
          <nav>
            <button type="button" className="iw-icon" aria-label={words.previous} disabled={index === 0} onClick={() => setOpen(photos[index - 1].id)}><ArrowLeft size={20} aria-hidden="true" /></button>
            <button type="button" className="iw-btn" onClick={() => { void download([shown]); }}><Download size={18} aria-hidden="true" /> {words.download}</button>
            <button type="button" className="iw-icon" aria-label={words.next} disabled={index === photos.length - 1} onClick={() => setOpen(photos[index + 1].id)}><ArrowRight size={20} aria-hidden="true" /></button>
          </nav>
          <div className="iw-btns">
            {booth.shared || shown.hidden ? (
              <button type="button" className="iw-btn iw-btn--soft" onClick={() => { void hide(shown); }}>
                {shown.hidden ? <Eye size={18} aria-hidden="true" /> : <EyeOff size={18} aria-hidden="true" />} {shown.hidden ? words.show : words.hide}
              </button>
            ) : null}
            <button type="button" className="iw-btn iw-btn--text iw-error" onClick={() => { void remove(shown); }}><Trash2 size={18} aria-hidden="true" /> {words.remove}</button>
          </div>
          {problem}
        </dialog>
      ) : null}
    </div>
  );
}
