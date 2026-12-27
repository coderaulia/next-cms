'use client';

import { useLocale } from 'next-intl';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ArrowLeft, Eye } from 'lucide-react';

import { planOf, type InvitationPlanId } from '@/config/invitation-plans';
import { editorCopy } from '@/content/invitationEditor';
import { picturesOf, type Invitation, type InvitationCustomer, type InvitationData, type InvitationGuest } from '@/features/invitations/types';
import type { LeadDetails } from '@/features/privacy/store';
import { useCopy } from '@/i18n/pageCopy';

import { AlbumPanel } from './AlbumPanel';
import { call, sendPhoto, sendSong } from './api';
import { DetailsForm } from './DetailsForm';
import { GuestsPanel } from './GuestsPanel';
import { OrderPanel } from './OrderPanel';
import { Preview } from './Preview';

import './workspace.css';

type Loaded = { invitation: Invitation; guests: InvitationGuest[]; lastDay: string; customer: InvitationCustomer | null; lead: LeadDetails | null };
export type AdminTools = { invitation: Invitation; data: InvitationData; customer: InvitationCustomer | null; lead: LeadDetails | null; lastDay: string; update: (body: object) => Promise<string | null> };

const wide = '(min-width: 1080px)';
const useWide = () =>
  useSyncExternalStore(
    (changed) => { const query = window.matchMedia(wide); query.addEventListener('change', changed); return () => query.removeEventListener('change', changed); },
    () => window.matchMedia(wide).matches,
    () => false
  );

/** Loads one invitation and opens the editor, for the customer or for an admin (`admin` draws the publishing tools). */
export function Workspace({ id, onBack, admin }: { id: string; onBack: () => void; admin?: (tools: AdminTools) => ReactNode }) {
  const t = useCopy(editorCopy);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState('');
  const isAdmin = Boolean(admin);
  useEffect(() => {
    void call<Loaded>(`/${id}`, isAdmin).then((answer) => (answer.ok ? setLoaded(answer) : setError(answer.error)));
  }, [id, isAdmin]);
  if (error) return <div className="iw"><p className="iw-error" role="alert">{t.errors[error] ?? t.errors.server}</p><button type="button" className="iw-btn iw-btn--soft" onClick={onBack}>{t.back}</button></div>;
  if (!loaded) return <div className="iw iw-loading" role="status">…</div>;
  return <Editor key={id} start={loaded} onBack={onBack} admin={admin} />;
}

function Editor({ start, onBack, admin }: { start: Loaded; onBack: () => void; admin?: (tools: AdminTools) => ReactNode }) {
  const t = useCopy(editorCopy);
  const locale = useLocale();
  const isAdmin = Boolean(admin);
  const isWide = useWide();
  const [invitation, setInvitation] = useState(start.invitation);
  const [lastDay, setLastDay] = useState(start.lastDay);
  const [guests, setGuests] = useState(start.guests);
  const [data, setData] = useState(start.invitation.data);
  const [tab, setTab] = useState<'details' | 'guests' | 'album' | 'order'>('details');
  const [saving, setSaving] = useState<'saved' | 'unsaved' | 'saving' | 'failed'>('saved');
  const [problem, setProblem] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [part, setPart] = useState({ name: 'couple', at: 0 });

  const id = invitation.id;
  const plan = planOf(invitation.plan);
  const used = picturesOf(data).length;

  // --- saving by itself: a moment after the first change, one request at a time, always with the newest texts
  const latest = useRef(data);
  const stored = useRef(data);
  const running = useRef<Promise<boolean> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const save = useCallback((): Promise<boolean> => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (running.current) return running.current.then(() => save());
    if (stored.current === latest.current) return Promise.resolve(true);
    const sending = latest.current;
    setSaving('saving');
    running.current = call<{ invitation: Invitation; lastDay: string }>(`/${id}`, isAdmin, 'PUT', { data: sending }).then((answer) => {
      running.current = null;
      if (!answer.ok) {
        setProblem(answer.error);
        setSaving('failed');
        return false;
      }
      stored.current = sending;
      setProblem('');
      setInvitation((old) => ({ ...old, title: answer.invitation.title, updatedAt: answer.invitation.updatedAt }));
      setLastDay(answer.lastDay);
      setSaving(latest.current === sending ? 'saved' : 'unsaved');
      return true;
    });
    return running.current;
  }, [id, isAdmin]);

  const change = useCallback((make: (data: InvitationData) => InvitationData) => {
    latest.current = make(latest.current);
    setData(latest.current);
    setSaving('unsaved');
    timer.current ??= setTimeout(() => { void save(); }, 1200);
  }, [save]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (stored.current !== latest.current) event.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => { window.removeEventListener('beforeunload', warn); if (timer.current) void save(); };
  }, [save]);

  useEffect(() => {
    if (!previewOpen) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setPreviewOpen(false); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', close);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', close); };
  }, [previewOpen]);

  const update = async (body: object) => {
    if (!(await save())) return 'server';
    const answer = await call<{ invitation: Invitation; lastDay: string }>(`/${id}`, isAdmin, 'PUT', body);
    if (!answer.ok) return answer.error;
    setInvitation(answer.invitation);
    setLastDay(answer.lastDay);
    return null;
  };

  const showPreview = tab === 'details' && (isWide || previewOpen);

  return (
    <div className="iw">
      <header className="iw-top">
        <button type="button" className="iw-btn iw-btn--text" onClick={async () => { if (await save()) onBack(); }}><ArrowLeft size={18} aria-hidden="true" /> {t.back}</button>
        <h2>{invitation.title}</h2>
        <span className={`iw-status is-${invitation.status}`}>{t.status[invitation.status]}</span>
        <p role="status" className={saving === 'failed' ? 'iw-error' : ''}>
          {saving === 'failed' ? (t.errors[problem] ?? t.errors.server) : saving === 'saved' ? t.saved : saving === 'saving' ? t.saving : t.unsaved}
          {saving === 'failed' ? <button type="button" className="iw-btn iw-btn--text" onClick={() => { void save(); }}>{t.retry}</button> : null}
        </p>
      </header>
      {admin?.({ invitation, data, customer: start.customer, lead: start.lead, lastDay, update })}
      <nav className="iw-tabs">
        {(['details', 'guests', 'album', 'order'] as const).map((name) => (
          <button key={name} type="button" aria-current={tab === name ? 'page' : undefined} onClick={() => setTab(name)}>
            {t.tabs[name]}{name === 'guests' && guests.length ? ` ${guests.length}` : ''}
          </button>
        ))}
      </nav>
      {tab === 'details' ? (
        <div className="iw-split">
          <DetailsForm
            data={data} change={change} send={(file) => sendPhoto(id, isAdmin, file, plan.photoMb)} room={plan.photos - used} used={used} plan={plan} sendSong={(file) => sendSong(id, isAdmin, file)}
            fixed={Boolean(invitation.publishedAt) && !isAdmin} t={t} onPart={(name) => setPart({ name, at: Date.now() })}
          />
          <aside className={previewOpen && !isWide ? 'is-open' : ''}>
            {showPreview ? <Preview id={id} admin={isAdmin} data={data} plan={invitation.plan} part={part} t={t} /> : null}
          </aside>
          <button type="button" className="iw-btn iw-look" onClick={() => setPreviewOpen(!previewOpen)}>
            <Eye size={20} aria-hidden="true" /> {previewOpen ? t.closePreview : t.preview}
          </button>
        </div>
      ) : tab === 'guests' ? (
        <GuestsPanel invitation={invitation} guests={guests} setGuests={setGuests} setInvitation={setInvitation} admin={isAdmin} data={data} change={change} t={t} />
      ) : tab === 'album' ? (
        <AlbumPanel id={id} admin={isAdmin} plan={plan} booth={data.booth} t={t} locale={locale} toPlans={() => setTab('order')} />
      ) : (
        <OrderPanel
          invitation={invitation} data={data} lastDay={lastDay} admin={isAdmin} t={t} locale={locale} save={save} setInvitation={setInvitation}
          choose={(name: InvitationPlanId) => update({ plan: name })} onDeleted={onBack} toGuests={() => setTab('guests')}
        />
      )}
    </div>
  );
}
