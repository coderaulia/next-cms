'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { Copy, Download, MoreHorizontal, Send } from 'lucide-react';

import { planOf } from '@/config/invitation-plans';
import { fillMessage, greetingStyles, messageFor, readyMessage, type EditorCopy } from '@/content/invitationEditor';
import { readGuestList } from '@/features/invitations/guestList';
import { maxSeats, type Invitation, type InvitationData, type InvitationGuest } from '@/features/invitations/types';

import { call } from './api';
import { Field } from './fields';

type Props = {
  invitation: Invitation;
  guests: InvitationGuest[];
  setGuests: (make: (guests: InvitationGuest[]) => InvitationGuest[]) => void;
  setInvitation: (invitation: Invitation) => void;
  admin: boolean;
  data: InvitationData;
  change: (make: (data: InvitationData) => InvitationData) => void;
  t: EditorCopy;
};

const filters = {
  all: () => true,
  unsent: (guest: InvitationGuest) => !guest.sentAt && !guest.openedAt,
  silent: (guest: InvitationGuest) => !guest.repliedAt,
  coming: (guest: InvitationGuest) => guest.coming > 0,
  declined: (guest: InvitationGuest) => Boolean(guest.repliedAt) && guest.coming === 0,
  arrived: (guest: InvitationGuest) => Boolean(guest.arrivedAt)
};
type Filter = keyof typeof filters;
const pageSize = 50;
const blank = { name: '', seats: '1', phone: '', groupName: '' };
const byGroupAndName = (a: InvitationGuest, b: InvitationGuest) => a.groupName.localeCompare(b.groupName) || a.name.localeCompare(b.name);

/** A cell that starts with = or + would run as a formula when the file is opened in a spreadsheet. */
const cell = (value: string | number) => `"${String(value).replace(/^(?=[=+\-@\t\r])/, "'").replace(/"/g, '""')}"`;

export function GuestsPanel({ invitation, guests, setGuests, setInvitation, admin, data, change: changeData, t }: Props) {
  const words = t.guests;
  const plan = planOf(invitation.plan);
  const live = invitation.status === 'live';
  const [mode, setMode] = useState<'one' | 'paste'>('one');
  const [one, setOne] = useState(blank);
  const [paste, setPaste] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [shown, setShown] = useState(pageSize);
  const [copied, setCopied] = useState('');
  const [editing, setEditing] = useState<{ id: string; guest: typeof blank } | null>(null);
  // Before, a changed message stayed on the device where it was typed.
  const messageKey = `invitation-message-${invitation.id}`;
  const [typedBefore, setTypedBefore] = useState(() => localStorage.getItem(messageKey) ?? '');
  const message = data.message.trim() ? data.message : typedBefore || messageFor(data);
  const setMessage = (value: string) => {
    localStorage.removeItem(messageKey);
    setTypedBefore('');
    changeData((old) => ({ ...old, message: value }));
  };

  const read = useMemo(() => readGuestList(paste), [paste]);
  const names = useMemo(() => new Set(guests.map((guest) => guest.name.toLowerCase())), [guests]);
  const twice = read.guests.filter((guest) => names.has(guest.name.toLowerCase())).map((guest) => guest.name);
  const base = `/${invitation.id}/guests`;
  const link = (guest: InvitationGuest) => `${window.location.origin}/inv/${guest.key}`;
  const say = (code: string) => setError(t.errors[code] ?? t.errors.server);

  const add = async (list: ReturnType<typeof readGuestList>['guests']) => {
    setBusy(true);
    setError('');
    // The server takes at most a thousand at a time. When one part fails, the parts before it are on the list already.
    let problem = '';
    for (let from = 0; from < list.length && !problem; from += 500) {
      const answer = await call<{ guests: InvitationGuest[] }>(base, admin, 'POST', { guests: list.slice(from, from + 500) });
      if (answer.ok) setGuests((old) => [...old, ...answer.guests].sort(byGroupAndName));
      else problem = answer.error;
    }
    setBusy(false);
    if (problem) say(problem);
    return !problem;
  };
  const addOne = async (event: FormEvent) => {
    event.preventDefault();
    if (await add([{ ...one, seats: Number(one.seats) }])) setOne({ ...blank, groupName: one.groupName });
  };
  const change = async (guest: InvitationGuest, body: object) => {
    setError('');
    const answer = await call<{ guest: InvitationGuest }>(`${base}/${guest.id}`, admin, 'PUT', body);
    if (!answer.ok) { say(answer.error); return false; }
    setGuests((old) => old.map((item) => (item.id === guest.id ? answer.guest : item)));
    return true;
  };
  const remove = async (guest: InvitationGuest) => {
    if (!window.confirm(words.removeSure(guest.name))) return;
    const answer = await call(`${base}/${guest.id}`, admin, 'DELETE');
    if (answer.ok) setGuests((old) => old.filter((item) => item.id !== guest.id));
    else say(answer.error);
  };
  const copy = async (text: string, id: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(id); setTimeout(() => setCopied(''), 1800); } catch { window.prompt(words.copy, text); }
  };
  const whatsApp = (guest: InvitationGuest) =>
    `https://wa.me/${guest.phone}?text=${encodeURIComponent(fillMessage(message, data, guest.name, link(guest)))}`;
  const example = guests[0] ? { name: guests[0].name, link: link(guests[0]) } : { name: words.nameExample, link: `${window.location.origin}/inv/…` };
  const newDoor = async () => {
    if (!window.confirm(words.doorSure)) return;
    const answer = await call<{ invitation: Invitation }>(`/${invitation.id}`, admin, 'PUT', { newDoorKey: true });
    if (answer.ok) setInvitation(answer.invitation);
    else say(answer.error);
  };
  const download = () => {
    const head = [words.name, words.seats, words.phone, words.group, words.sent, words.opened, words.filters.coming, words.filters.arrived, 'Link'];
    const rows = guests.map((guest) => [
      guest.name, guest.seats, guest.phone, guest.groupName, guest.sentAt?.slice(0, 10) ?? '', guest.openedAt?.slice(0, 10) ?? '',
      guest.repliedAt ? guest.coming : '', guest.arrivedAt ? guest.arrived : '', link(guest)
    ]);
    const url = URL.createObjectURL(new Blob([`\ufeff${[head, ...rows].map((row) => row.map(cell).join(',')).join('\r\n')}`], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'tamu.csv' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const needle = query.trim().toLowerCase();
  const matching = guests.filter((guest) => filters[filter](guest) && `${guest.name} ${guest.groupName}`.toLowerCase().includes(needle));
  const total = (pick: (guest: InvitationGuest) => number) => guests.reduce((sum, guest) => sum + pick(guest), 0);
  const door = `${window.location.origin}/inv/pintu/${invitation.doorKey}`;

  const guestFields = (value: typeof blank, set: (value: typeof blank) => void) => (
    <div className="iw-guestfields">
      <Field label={words.name} placeholder={words.nameExample} max={80} required value={value.name} onChange={(name) => set({ ...value, name })} />
      <Field label={words.seats} type="number" low={1} high={maxSeats} required value={value.seats} onChange={(seats) => set({ ...value, seats })} />
      <Field label={words.phone} type="tel" max={24} placeholder="0812…" value={value.phone} onChange={(phone) => set({ ...value, phone })} />
      <Field label={words.group} max={40} placeholder={words.groupExample} value={value.groupName} onChange={(groupName) => set({ ...value, groupName })} />
    </div>
  );

  return (
    <div className="iw-form">
      <section className="iw-card iw-pad">
        <h3>{words.heading} <span className="iw-count">{words.used(guests.length, plan.guests === null ? '∞' : String(plan.guests))}</span></h3>
        <p>{words.lead}</p>
        {live ? null : <p className="iw-note">{words.notLive}</p>}
        <div className="iw-chips">
          <button type="button" className="iw-chip" aria-pressed={mode === 'one'} onClick={() => setMode('one')}>{words.addOne}</button>
          <button type="button" className="iw-chip" aria-pressed={mode === 'paste'} onClick={() => setMode('paste')}>{words.paste}</button>
        </div>
        {mode === 'one' ? (
          <form onSubmit={addOne} className="iw-form">
            {guestFields(one, setOne)}
            <button className="iw-btn" disabled={busy}>{t.add}</button>
          </form>
        ) : (
          <div className="iw-form">
            <Field label={words.pasteLabel} hint={words.pasteHint} area={7} placeholder={words.pasteExample} value={paste} onChange={setPaste} />
            {read.problems.slice(0, 8).map((problem) => <p key={problem.line} className="iw-error">{words.line(problem.line)}{words.problem[problem.what]}</p>)}
            {twice.length ? <p className="iw-note">{words.twice(twice.slice(0, 6).join(', ') + (twice.length > 6 ? '…' : ''))}</p> : null}
            <button type="button" className="iw-btn" disabled={busy || !read.guests.length || read.problems.length > 0} onClick={async () => { if (await add(read.guests)) setPaste(''); }}>
              {words.read(read.guests.length)}
            </button>
          </div>
        )}
        {error ? <p className="iw-error" role="alert">{error}</p> : null}
      </section>

      <section className="iw-card iw-pad">
        <dl className="iw-totals">
          <div><dd>{total((guest) => (guest.sentAt ? 1 : 0))}</dd><dt>{words.totals.sent}</dt></div>
          <div><dd>{total((guest) => (guest.openedAt ? 1 : 0))}</dd><dt>{words.totals.opened}</dt></div>
          <div><dd>{total((guest) => guest.coming)}</dd><dt>{words.totals.coming}</dt></div>
          {plan.door ? <div><dd>{total((guest) => guest.arrived)}</dd><dt>{words.totals.arrived}</dt></div> : null}
        </dl>
        {guests.length ? (
          <>
            <input type="search" className="iw-input" aria-label={words.search} placeholder={words.search} value={query} onChange={(event) => { setQuery(event.target.value); setShown(pageSize); }} />
            <div className="iw-chips">
              {(Object.keys(filters) as Filter[]).filter((key) => key !== 'arrived' || plan.door).map((key) => (
                <button key={key} type="button" className="iw-chip" aria-pressed={filter === key} onClick={() => { setFilter(key); setShown(pageSize); }}>
                  {words.filters[key]} {guests.filter(filters[key]).length}
                </button>
              ))}
            </div>
          </>
        ) : null}
        <ul className="iw-guests">
          {matching.slice(0, shown).map((guest) => (
            <li key={guest.id}>
              {editing?.id === guest.id ? (
                <form className="iw-form" onSubmit={async (event) => {
                  event.preventDefault();
                  if (await change(guest, { guest: { ...editing.guest, seats: Number(editing.guest.seats) } })) setEditing(null);
                }}>
                  {guestFields(editing.guest, (value) => setEditing({ id: guest.id, guest: value }))}
                  <div className="iw-btns">
                    <button className="iw-btn">{words.save}</button>
                    <button type="button" className="iw-btn iw-btn--text" onClick={() => setEditing(null)}>{words.cancel}</button>
                  </div>
                </form>
              ) : (
                <>
                  <div>
                    <strong>{guest.name}</strong>
                    <p className="iw-tags">
                      <span>{words.people(guest.seats)}</span>
                      {guest.groupName ? <span>{guest.groupName}</span> : null}
                      {guest.arrivedAt ? <span className="is-good">{words.arrived(guest.arrived)}</span>
                        : guest.repliedAt ? <span className={guest.coming ? 'is-good' : 'is-no'}>{guest.coming ? words.coming(guest.coming) : words.declined}</span>
                          : guest.openedAt ? <span className="is-on">{words.opened}</span>
                            : guest.sentAt ? <span className="is-on">{words.sent}</span> : null}
                    </p>
                    {guest.wish ? <p className={`iw-wish${guest.wishHidden ? ' is-hidden' : ''}`}>“{guest.wish}”</p> : null}
                  </div>
                  <div className="iw-btns">
                    {live ? (
                      <>
                        <a className="iw-btn" href={whatsApp(guest)} target="_blank" rel="noopener noreferrer" onClick={() => { void change(guest, { sent: true }); }}>
                          <Send size={17} aria-hidden="true" /> {words.send}
                        </a>
                        <button type="button" className="iw-btn iw-btn--soft" onClick={() => copy(link(guest), guest.id)}>
                          <Copy size={17} aria-hidden="true" /> {copied === guest.id ? words.copied : words.copy}
                        </button>
                      </>
                    ) : null}
                    <details className="iw-more">
                      <summary className="iw-icon" aria-label={`${words.more} ${guest.name}`}><MoreHorizontal size={20} aria-hidden="true" /></summary>
                      <div onClick={(event) => event.currentTarget.closest('details')?.removeAttribute('open')}>
                        <button type="button" onClick={() => setEditing({ id: guest.id, guest: { name: guest.name, seats: String(guest.seats), phone: guest.phone, groupName: guest.groupName } })}>{words.edit}</button>
                        {guest.wish ? <button type="button" onClick={() => change(guest, { wishHidden: !guest.wishHidden })}>{guest.wishHidden ? words.showWish : words.hideWish}</button> : null}
                        {live ? <button type="button" onClick={() => { if (window.confirm(words.newLinkSure(guest.name))) void change(guest, { newKey: true }); }}>{words.newLink}</button> : null}
                        <button type="button" className="iw-error" onClick={() => remove(guest)}>{words.remove}</button>
                      </div>
                    </details>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
        {matching.length ? null : <p className="iw-count">{guests.length ? words.noMatch : words.none}</p>}
        {matching.length > shown ? <button type="button" className="iw-btn iw-btn--soft" onClick={() => setShown(shown + pageSize)}>+{Math.min(pageSize, matching.length - shown)}</button> : null}
        {guests.length ? <button type="button" className="iw-btn iw-btn--text" onClick={download}><Download size={17} aria-hidden="true" /> {words.download}</button> : null}
      </section>

      <section className="iw-card iw-pad iw-form">
        <h3>{words.message}</h3>
        <div className="iw-field">
          <span className="iw-label">{words.messageStyle}</span>
          <div className="iw-chips">
            {greetingStyles.map((style) => (
              <button key={style} type="button" className="iw-chip" aria-pressed={message === readyMessage(data.language, style)} onClick={() => setMessage(readyMessage(data.language, style))}>{t.words[style]}</button>
            ))}
          </div>
        </div>
        <Field label={words.message} area={14} max={2500} value={message} hint={words.messageHint} error={message.includes('{link}') ? '' : words.messageNeeds} onChange={setMessage} />
        <div className="iw-field">
          <span className="iw-label">{words.messageExample(example.name)}</span>
          <p className="iw-chat">{fillMessage(message, data, example.name, example.link).split(/\*([^*\n]+)\*/).map((part, index) => (index % 2 ? <strong key={index}>{part}</strong> : part))}</p>
        </div>
      </section>

      <section className="iw-card iw-pad">
        <h3>{words.door}</h3>
        <p>{plan.door ? words.doorText : words.doorMissing}</p>
        {plan.door && live ? (
          <div className="iw-btns">
            <a className="iw-btn" href={door} target="_blank" rel="noopener noreferrer">{words.doorOpen}</a>
            <button type="button" className="iw-btn iw-btn--soft" onClick={() => copy(door, 'door')}>{copied === 'door' ? words.copied : words.copy}</button>
            <button type="button" className="iw-btn iw-btn--text" onClick={newDoor}>{words.doorNew}</button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
