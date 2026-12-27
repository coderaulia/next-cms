'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';

import { designPicture } from '@/config/invitation-designs';
import { albumPhotosPerGuest, fontSetIds, fontSets, tuneIds, tunes, type FontSetId, type TuneId } from '@/config/invitation-options';
import type { InvitationPlan } from '@/config/invitation-plans';
import type { EditorCopy } from '@/content/invitationEditor';
import type { InvitationData } from '@/features/invitations/types';

import type { Answer } from './api';
import { Choices, Field, Switch } from './fields';

// --- letters

/** Only the letters of the names are needed here, and only once per visit. */
const lettersSheet = `https://fonts.googleapis.com/css2?${Object.values(fontSets).map((set) => `family=${set.google.split('&')[0]}`).join('&')}&display=swap`;

export function LetterCards({ data, onChange, t }: { data: InvitationData; onChange: (fonts: FontSetId) => void; t: EditorCopy }) {
  useEffect(() => {
    if (document.getElementById('iw-letters')) return;
    document.head.append(Object.assign(document.createElement('link'), { id: 'iw-letters', rel: 'stylesheet', href: lettersSheet }));
  }, []);
  const names = [data.bride.short.trim() || t.fonts.sample[0], data.groom.short.trim() || t.fonts.sample[1]].join(' & ');
  return (
    <div className="iw-letters" role="radiogroup" aria-label={t.sections.fonts[0]}>
      {fontSetIds.map((id) => {
        const set = id === 'own' ? null : fontSets[id];
        return (
          <label key={id}>
            <input type="radio" name="fonts" checked={data.fonts === id} onChange={() => onChange(id)} />
            {set ? (
              <b style={{ fontFamily: set.head, fontStyle: set.headStyle, fontSize: `${Math.round(30 * set.scale)}px` }}>{names}</b>
            ) : (
              <img src={designPicture(data.design)} alt="" width={390} height={800} />
            )}
            <span>{set ? set.name : t.fonts.own}</span>
          </label>
        );
      })}
    </div>
  );
}

// --- music

declare global {
  interface Window {
    /** From public/invitations/music.js */
    invTunes?: { listen: (tune: string) => void; stop: () => void };
  }
}

const version = process.env.NEXT_PUBLIC_INVITATIONS_VERSION;
const player = `/invitations/music.js${version ? `?v=${version}` : ''}`;

/** Resolves once the melodies can be played. */
function loadTunes() {
  return new Promise<void>((done) => {
    if (window.invTunes) return done();
    const script = document.querySelector<HTMLScriptElement>(`script[src="${player}"]`) ?? document.body.appendChild(Object.assign(document.createElement('script'), { src: player }));
    script.addEventListener('load', () => done());
    // Left out, so that the next try asks again.
    script.addEventListener('error', () => script.remove());
  });
}

const clockOf = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
/** "1:05" or "65" → 65; null when it is not a time. */
function secondsOf(text: string) {
  const found = /^(?:(\d{1,2})[:.])?(\d{1,4})$/.exec(text.trim());
  return found ? Math.min(1200, Number(found[1] ?? 0) * 60 + Number(found[2])) : null;
}

export type SendSong = (file: File) => Promise<Answer<{ url: string }>>;
type Music = InvitationData['music'];
type Change = (make: (music: Music) => Music) => void;

export function MusicFields({ music, change, send, t }: { music: Music; change: Change; send: SendSong; t: EditorCopy }) {
  const words = t.music;
  const set = (patch: Partial<Music>) => change((old) => ({ ...old, ...patch }));
  const [playing, setPlaying] = useState<TuneId | null>(null);

  useEffect(() => {
    void loadTunes();
    return () => window.invTunes?.stop();
  }, []);

  const stop = () => {
    window.invTunes?.stop();
    setPlaying(null);
  };
  const listen = (tune: TuneId) => {
    if (playing === tune) return stop();
    setPlaying(tune);
    void loadTunes().then(() => window.invTunes?.listen(tune));
  };

  return (
    <>
      <Choices
        legend={words.which} name="music" value={music.kind} onChange={(kind) => { stop(); set({ kind }); }}
        options={(['ours', 'own', 'none'] as const).map((kind) => ({ value: kind, label: words[kind], help: words[`${kind}Help`] }))}
      />
      {music.kind === 'ours' ? (
        <fieldset className="iw-tunes">
          <legend>{words.pick}</legend>
          {tuneIds.map((tune) => (
            <div key={tune}>
              <label>
                <input type="radio" name="tune" checked={music.tune === tune} onChange={() => { if (playing && playing !== tune) listen(tune); set({ tune }); }} />
                <span>{tunes[tune]}</span>
              </label>
              <button type="button" className="iw-btn iw-btn--soft" aria-pressed={playing === tune} aria-label={`${playing === tune ? words.stop : words.listen}: ${tunes[tune]}`} onClick={() => listen(tune)}>
                {playing === tune ? <Square size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />} {playing === tune ? words.stop : words.listen}
              </button>
            </div>
          ))}
        </fieldset>
      ) : null}
      {music.kind === 'own' ? <OwnSong music={music} change={change} send={send} t={t} /> : null}
    </>
  );
}

function OwnSong({ music, change, send, t }: { music: Music; change: Change; send: SendSong; t: EditorCopy }) {
  const words = t.music;
  const [allowed, setAllowed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  /** What is being typed; null shows the saved time */
  const [start, setStart] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const audio = useRef<HTMLAudioElement>(null);

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError('');
    const answer = await send(file);
    setBusy(false);
    if (!answer.ok) return setError(t.errors[answer.error] ?? t.errors.server);
    setAllowed(false);
    setStart(null);
    change((old) => ({ ...old, url: answer.url, name: file.name.replace(/\.mp3$/i, '').slice(0, 120), start: 0 }));
  };

  return (
    <div className="iw-song">
      {music.url ? (
        <>
          <p><strong>{music.name}</strong></p>
          <audio ref={audio} controls preload="metadata" src={music.url} aria-label={words.player} />
          <Field
            label={words.start} hint={words.startHint} max={6} value={start ?? clockOf(music.start)}
            onChange={(text) => { setStart(text); const seconds = secondsOf(text); if (seconds !== null) change((old) => ({ ...old, start: seconds })); }}
          />
          <button type="button" className="iw-btn iw-btn--text" onClick={() => { setStart(null); const at = Math.floor(audio.current?.currentTime ?? 0); change((old) => ({ ...old, start: Math.min(1200, at) })); }}>
            {words.startHere}
          </button>
        </>
      ) : null}
      <label className="iw-check">
        <input type="checkbox" checked={allowed} onChange={(event) => setAllowed(event.target.checked)} />
        <span><strong>{words.allow}</strong><small>{words.allowNote}</small></span>
      </label>
      <div className="iw-btns">
        <button type="button" className={`iw-btn${music.url ? ' iw-btn--soft' : ''}`} disabled={!allowed || busy} onClick={() => input.current?.click()}>
          {busy ? words.uploading : music.url ? words.replace : words.upload}
        </button>
        {music.url ? (
          <button type="button" className="iw-btn iw-btn--text" onClick={() => change((old) => ({ ...old, url: '', name: '', start: 0 }))}>{t.remove}</button>
        ) : null}
      </div>
      <small>{music.url ? words.limit : `${words.limit} ${words.fallback}`}</small>
      <input ref={input} type="file" accept="audio/*,.mp3,.m4a,.aac,.wav" hidden onChange={(event) => { void pick(event.target.files?.[0]); event.target.value = ''; }} />
      <div role="status">{error ? <p className="iw-error">{error}</p> : null}</div>
    </div>
  );
}

// --- photobooth

export function BoothFields({ booth, plan, onChange, t }: { booth: InvitationData['booth']; plan: InvitationPlan; onChange: (booth: InvitationData['booth']) => void; t: EditorCopy }) {
  const words = t.booth;
  return (
    <>
      <Switch label={words.on} help={words.onHelp} checked={booth.on} onChange={(on) => onChange({ ...booth, on })} />
      {booth.on ? (
        <>
          {plan.album ? (
            <Choices
              legend={words.seen} name="booth" two value={booth.shared ? 'all' : 'us'} onChange={(who) => onChange({ ...booth, shared: who === 'all' })}
              options={[{ value: 'us', label: words.us, help: words.usHelp }, { value: 'all', label: words.all, help: words.allHelp }]}
            />
          ) : null}
          <p className="iw-count">{plan.album ? words.stores(plan.name, plan.album, albumPhotosPerGuest) : words.noStore(plan.name)}</p>
        </>
      ) : null}
    </>
  );
}
