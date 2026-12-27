'use client';

import { useId, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Plus, Trash2, X } from 'lucide-react';

import type { EditorCopy } from '@/content/invitationEditor';

import type { Answer } from './api';

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: number;
  hint?: string;
  error?: string;
  placeholder?: string;
  type?: 'text' | 'date' | 'time' | 'url' | 'email' | 'tel' | 'password' | 'number';
  area?: number;
  disabled?: boolean;
  required?: boolean;
  autoComplete?: string;
  minLength?: number;
  inputMode?: 'numeric' | 'text' | 'url' | 'tel';
  low?: string | number;
  high?: string | number;
};

export function Field({ label, value, onChange, max, hint, error, area, type = 'text', low, high, ...rest }: FieldProps) {
  const id = useId();
  const note = error || hint;
  const shared = {
    id, value, maxLength: max, className: 'iw-input', 'aria-describedby': note ? `${id}-note` : undefined, 'aria-invalid': error ? true : undefined, ...rest
  };
  return (
    <div className="iw-field">
      <label htmlFor={id}>{label}</label>
      {area ? (
        <textarea {...shared} rows={area} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input {...shared} type={type} min={low} max={high} onChange={(event) => onChange(event.target.value)} />
      )}
      {note ? <small id={`${id}-note`} className={error ? 'iw-error' : undefined}>{note}</small> : null}
    </div>
  );
}

/** A few clear choices, one of them chosen. */
export function Choices<T extends string>({ legend, name, value, options, onChange, two }: {
  legend: string; name: string; value: T; onChange: (value: T) => void; two?: boolean;
  options: { value: T; label: string; help?: string; lang?: string }[];
}) {
  return (
    <fieldset className="iw-choices">
      <legend>{legend}</legend>
      <div className={two ? 'is-two' : undefined}>
        {options.map((option) => (
          <label key={option.value}>
            <input type="radio" name={name} checked={value === option.value} onChange={() => onChange(option.value)} />
            <span lang={option.lang}><strong>{option.label}</strong>{option.help ? <small>{option.help}</small> : null}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** On or off, with one line about what it does. */
export function Switch({ label, help, checked, onChange }: { label: string; help: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId();
  return (
    <label className="iw-switch">
      <span><strong>{label}</strong><small id={id}>{help}</small></span>
      <input type="checkbox" role="switch" aria-label={label} aria-describedby={id} checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

/** A list the couple can add to, such as events or bank accounts. */
export function Rows<T>({ items, onChange, blank, max, addLabel, removeLabel, name, locked, children }: {
  items: T[];
  onChange: (items: T[]) => void;
  blank: T;
  max: number;
  addLabel: string;
  removeLabel: string;
  name: string;
  /** Rows can still be changed, but not added or removed */
  locked?: boolean;
  children: (item: T, set: (patch: Partial<T>) => void, index: number) => ReactNode;
}) {
  return (
    <div className="iw-rows">
      {items.map((item, index) => (
        <fieldset key={index} className="iw-row">
          <legend>{name} {index + 1}</legend>
          {locked ? null : (
            <button type="button" className="iw-icon iw-row__x" aria-label={`${removeLabel}: ${name} ${index + 1}`} onClick={() => onChange(items.filter((_, i) => i !== index))}>
              <Trash2 size={18} aria-hidden="true" />
            </button>
          )}
          {children(item, (patch) => onChange(items.map((old, i) => (i === index ? { ...old, ...patch } : old))), index)}
        </fieldset>
      ))}
      {items.length < max && !locked ? (
        <button type="button" className="iw-btn iw-btn--soft" onClick={() => onChange([...items, blank])}>
          <Plus size={18} aria-hidden="true" /> {addLabel}
        </button>
      ) : null}
    </div>
  );
}

const accept = 'image/jpeg,image/png,image/webp';
export type SendPhoto = (file: File) => Promise<Answer<{ url: string }>>;

export function PhotoField({ label, hint, url, onChange, send, room, t }: {
  label: string; hint?: string; url: string; onChange: (url: string) => void; send: SendPhoto; room: number; t: EditorCopy;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const pick = async (file?: File) => {
    if (!file) return;
    if (!url && room < 1) return setError(t.photos.full);
    setBusy(true);
    setError('');
    const answer = await send(file);
    setBusy(false);
    if (answer.ok) onChange(answer.url);
    else setError(t.errors[answer.error] ?? t.errors.server);
  };
  return (
    <div className="iw-field">
      <span className="iw-label">{label}</span>
      <div className="iw-photo">
        {url ? <img src={url} alt="" /> : <span className="iw-photo__none"><ImagePlus size={26} aria-hidden="true" /></span>}
        <div>
          <button type="button" className="iw-btn iw-btn--soft" disabled={busy} onClick={() => input.current?.click()} aria-label={`${url ? t.photos.replace : t.photos.chooseOne}: ${label}`}>
            {busy ? t.photos.busy(1) : url ? t.photos.replace : t.photos.chooseOne}
          </button>
          {url ? (
            <button type="button" className="iw-btn iw-btn--text" onClick={() => onChange('')} aria-label={`${t.remove}: ${label}`}>{t.remove}</button>
          ) : null}
          {hint ? <small>{hint}</small> : null}
        </div>
        <input ref={input} type="file" accept={accept} hidden onChange={(event) => { void pick(event.target.files?.[0]); event.target.value = ''; }} />
      </div>
      {error ? <p className="iw-error" role="alert">{error}</p> : null}
    </div>
  );
}

/** Takes many photos at once, sends two at a time, and keeps the ones that worked when another fails. */
export function Gallery({ urls, change, send, room, t }: {
  urls: string[]; change: (make: (urls: string[]) => string[]) => void; send: SendPhoto; room: number; t: EditorCopy;
}) {
  const [waiting, setWaiting] = useState(0);
  const [problems, setProblems] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const add = async (list: File[]) => {
    if (waiting || !list.length) return;
    const queue = list.slice(0, Math.max(0, room));
    setProblems(list.length > queue.length ? [t.photos.skipped(list.length - queue.length)] : []);
    setWaiting(queue.length);
    // Kept in the order they were chosen, however fast each one arrives.
    const found: (string | null)[] = queue.map(() => null);
    let next = 0;
    const work = async () => {
      while (next < queue.length) {
        const index = next++;
        const answer = await send(queue[index]);
        if (answer.ok) {
          found[index] = answer.url;
          const all = found.filter((url): url is string => url !== null);
          change((old) => [...old.filter((url) => !all.includes(url)), ...all]);
        } else {
          setProblems((old) => [...old, t.photos.failed(queue[index].name) + (t.errors[answer.error] ?? t.errors.server)]);
        }
        setWaiting((count) => count - 1);
      }
    };
    await Promise.all([work(), work()]);
  };

  const move = (index: number, by: number) =>
    change((old) => {
      const list = [...old];
      [list[index], list[index + by]] = [list[index + by], list[index]];
      return list;
    });

  return (
    <div className="iw-field">
      <span className="iw-label">{t.photos.gallery}</span>
      {urls.length ? (
        <ul className="iw-tiles">
          {urls.map((url, index) => (
            <li key={url}>
              <img src={url} alt="" loading="lazy" />
              <button type="button" className="iw-tile__x" aria-label={`${t.remove}: ${t.photos.gallery} ${index + 1}`} onClick={() => change((old) => old.filter((item) => item !== url))}>
                <X size={18} aria-hidden="true" />
              </button>
              <span>
                <button type="button" disabled={index === 0} aria-label={`${t.photos.earlier}: ${index + 1}`} onClick={() => move(index, -1)}><ArrowLeft size={18} aria-hidden="true" /></button>
                <button type="button" disabled={index === urls.length - 1} aria-label={`${t.photos.later}: ${index + 1}`} onClick={() => move(index, 1)}><ArrowRight size={18} aria-hidden="true" /></button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <div
        className={`iw-drop${over ? ' is-over' : ''}`}
        onDragOver={(event) => { event.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => { event.preventDefault(); setOver(false); void add([...event.dataTransfer.files].filter((file) => file.type.startsWith('image/'))); }}
      >
        <button type="button" className="iw-btn" disabled={waiting > 0 || room < 1} onClick={() => input.current?.click()}>
          <ImagePlus size={20} aria-hidden="true" /> {waiting ? t.photos.busy(waiting) : t.photos.choose}
        </button>
        <small>{room < 1 && !waiting ? t.photos.full : t.photos.galleryHint}</small>
        <input ref={input} type="file" accept={accept} multiple hidden onChange={(event) => { void add([...(event.target.files ?? [])]); event.target.value = ''; }} />
      </div>
      <div role="status">{problems.map((problem, index) => <p key={index} className="iw-error">{problem}</p>)}</div>
    </div>
  );
}
