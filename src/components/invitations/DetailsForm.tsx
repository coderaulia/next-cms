'use client';

import { useState, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';

import { designPicture, invitationDesigns, isRendaLook } from '@/config/invitation-designs';
import type { InvitationPlan } from '@/config/invitation-plans';
import { editorCopy, firstEvent, greetings, inLanguage, readyTexts, type EditorCopy, type GreetingStyle } from '@/content/invitationEditor';
import type { InvitationData, InvitationPerson, Zone } from '@/features/invitations/types';
import { invitationProblems, safeLink } from '@/features/invitations/validators';

import { BoothFields, LetterCards, MusicFields, type SendSong } from './choices';
import { Choices, Field, Gallery, PhotoField, Rows, Switch, type SendPhoto } from './fields';

type Props = {
  data: InvitationData;
  change: (make: (data: InvitationData) => InvitationData) => void;
  send: SendPhoto;
  /** Photos that still fit in the package */
  room: number;
  used: number;
  plan: InvitationPlan;
  sendSong: SendSong;
  /** Published: names and dates can no longer change */
  fixed: boolean;
  t: EditorCopy;
  /** Tells the preview which part to show */
  onPart: (part: string) => void;
};

type SectionId = keyof EditorCopy['sections'];

export function DetailsForm({ data, change, send, room, used, plan, sendSong, fixed, t, onPart }: Props) {
  const [open, setOpen] = useState<SectionId | null>('couple');
  const set = (patch: Partial<InvitationData>) => change((old) => ({ ...old, ...patch }));
  const setPerson = (who: 'bride' | 'groom', patch: Partial<InvitationPerson>) => change((old) => ({ ...old, [who]: { ...old[who], ...patch } }));
  const setNote = (patch: Partial<InvitationData['replyNote']>) => change((old) => ({ ...old, replyNote: { ...old.replyNote, ...patch } }));
  const photo = { send, room, t };
  const problems = invitationProblems(data);
  // Ready-made words and examples follow the language of the invitation, not that of the editor.
  const ready = readyTexts[data.language];
  const examples = editorCopy[data.language];
  const style = (['general', 'christian'] as const).find((name) => data.welcome === greetings[data.language][name].welcome) ?? 'islamic';

  const section = (id: SectionId, part: string, state: 'done' | 'todo' | 'optional', children: ReactNode, note?: string) => (
    <section className="iw-card" key={id}>
      <h3>
        <button type="button" className="iw-head" aria-expanded={open === id} aria-controls={`iw-${id}`} onClick={() => { setOpen(open === id ? null : id); onPart(part); }}>
          <span className={`iw-dot is-${state}`}>{state === 'done' ? <Check size={16} aria-hidden="true" /> : null}</span>
          <span>
            <strong>{t.sections[id][0]}</strong>
            <small>{t.sections[id][1]}</small>
          </span>
          <em>{note ?? (state === 'done' ? t.done : state === 'todo' ? t.required : t.optional)}</em>
          <ChevronDown size={20} aria-hidden="true" />
        </button>
      </h3>
      {open === id ? <div className="iw-body" id={`iw-${id}`}>{children}</div> : null}
    </section>
  );
  const optional = (filled: unknown) => (filled ? 'done' : 'optional');

  const person = (who: 'bride' | 'groom') => (
    <fieldset className="iw-row">
      <legend>{t.couple[who]}</legend>
      <div className="iw-two">
        <Field label={t.couple.short} hint={t.couple.shortHint} max={30} value={data[who].short} disabled={fixed} onChange={(short) => setPerson(who, { short })} />
        <Field label={t.couple.full} max={80} value={data[who].full} disabled={fixed} onChange={(full) => setPerson(who, { full })} />
      </div>
      <Field label={t.couple.parents} max={160} placeholder={who === 'bride' ? examples.couple.parentsExample : examples.couple.parentsExampleGroom} value={data[who].parents} onChange={(parents) => setPerson(who, { parents })} />
      <PhotoField label={t.couple.photo} url={data[who].photo} onChange={(url) => setPerson(who, { photo: url })} {...photo} />
    </fieldset>
  );

  const pickGreeting = (style: GreetingStyle) =>
    change((old) => ({
      ...old,
      ...greetings[old.language][style],
      // Only a name we filled in ourselves is replaced.
      events: old.events.map((event, index) =>
        index === 0 && (Object.values(firstEvent[old.language]) as string[]).includes(event.title) ? { ...event, title: firstEvent[old.language][style] } : event)
    }));

  return (
    <div className="iw-form">
      {fixed ? <p className="iw-note">{t.fixedNote}</p> : null}
      <fieldset className="iw-card iw-pad iw-designs">
        <legend>{t.design}</legend>
        <div>
          {[...invitationDesigns, ...(data.design === 'temu' ? [{ id: data.design, name: 'Temu' }] : [])].map(({ id, name }) => (
            <label key={id}>
              <input type="radio" name="design" checked={data.design === id} onChange={() => { set({ design: id }); onPart('opening'); }} />
              <img src={designPicture(id)} alt="" width={390} height={800} loading="lazy" />
              <span>{name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="iw-card iw-pad">
        <Choices
          legend={t.language} name="language" two value={data.language} onChange={(language) => change((old) => inLanguage(old, language))}
          options={[{ value: 'id', label: 'Bahasa Indonesia', lang: 'id' }, { value: 'en', label: 'English', lang: 'en' }]}
        />
        <small>{t.languageHelp}</small>
      </div>
      {section('couple', 'couple', problems.includes('names') ? 'todo' : 'done', (
        <>
          {isRendaLook(data.design) ? <Field label={t.couple.heading} hint={t.couple.headingHint} max={60} placeholder={examples.couple.headingExample} value={data.coupleTitle} onChange={(coupleTitle) => set({ coupleTitle })} /> : null}
          {person('bride')}
          {person('groom')}
        </>
      ))}

      {section('events', 'events', problems.includes('event') || problems.includes('map') ? 'todo' : 'done', (
        <>
          <Rows
            items={data.events} onChange={(events) => set({ events })} max={6} name={t.events.one} addLabel={t.events.add} removeLabel={t.remove} locked={fixed}
            blank={{ title: data.events.length ? ready.reception : firstEvent[data.language][style], date: data.events[0]?.date ?? '', from: '11:00', to: '14:00', zone: data.events[0]?.zone ?? 'WIB', place: data.events[0]?.place ?? '', address: data.events[0]?.address ?? '', map: data.events[0]?.map ?? '' }}
          >
            {(event, setEvent) => (
              <>
                <div className="iw-two">
                  <Field label={t.events.title} max={60} value={event.title} onChange={(title) => setEvent({ title })} />
                  <Field label={t.events.date} type="date" low="2020-01-01" high="2099-12-31" value={event.date} disabled={fixed} onChange={(date) => setEvent({ date })} />
                </div>
                <div className="iw-three">
                  <Field label={t.events.from} type="time" value={event.from} onChange={(from) => from && setEvent({ from })} />
                  <Field label={t.events.to} type="time" value={event.to} onChange={(to) => to && setEvent({ to })} />
                  <label className="iw-field">
                    <span className="iw-label">{t.events.zone}</span>
                    <select className="iw-input" value={event.zone} onChange={(change) => setEvent({ zone: change.target.value as Zone })}>
                      {['WIB', 'WITA', 'WIT'].map((zone) => <option key={zone}>{zone}</option>)}
                    </select>
                  </label>
                </div>
                <Field label={t.events.place} max={100} value={event.place} onChange={(place) => setEvent({ place })} />
                <Field label={t.events.address} max={200} area={2} value={event.address} onChange={(address) => setEvent({ address })} />
                <Field label={t.events.map} type="url" max={600} hint={t.events.mapHint} value={event.map} error={event.map.trim() && !safeLink(event.map, 'map') ? t.badLink : ''} onChange={(map) => setEvent({ map })} />
              </>
            )}
          </Rows>
          <Field label={t.events.city} max={60} value={data.city} onChange={(city) => set({ city })} />
        </>
      ))}

      {section('photos', 'gallery', optional(data.photo || data.gallery.length), (
        <>
          <p className="iw-count">{t.photos.count(used, plan.photos)}</p>
          <PhotoField label={t.photos.main} hint={t.photos.mainHint} url={data.photo} onChange={(url) => set({ photo: url })} {...photo} />
          <Gallery urls={data.gallery} change={(make) => change((old) => ({ ...old, gallery: make(old.gallery) }))} {...photo} />
        </>
      ))}

      {section('music', 'opening', data.music.kind !== 'own' || data.music.url ? 'done' : 'todo', (
        <MusicFields music={data.music} change={(make) => change((old) => ({ ...old, music: make(old.music) }))} send={sendSong} t={t} />
      ), data.music.kind === 'own' && !data.music.url ? t.music.missing : undefined)}

      {section('words', 'opening', problems.includes('welcome') ? 'todo' : 'done', (
        <>
          <div className="iw-field">
            <span className="iw-label">{t.words.style}</span>
            <div className="iw-chips">
              {(['islamic', 'general', 'christian'] as const).map((style) => (
                <button key={style} type="button" className="iw-chip" aria-pressed={data.welcome === greetings[data.language][style].welcome} onClick={() => pickGreeting(style)}>{t.words[style]}</button>
              ))}
            </div>
          </div>
          <Field label={t.words.welcome} hint={t.words.welcomeHint} area={3} max={500} value={data.welcome} onChange={(welcome) => set({ welcome })} />
          <Field label={t.words.verse} area={3} max={600} value={data.verse} onChange={(verse) => set({ verse })} />
          <Field label={t.words.source} max={80} value={data.verseSource} onChange={(verseSource) => set({ verseSource })} />
          <Field label={t.words.thanks} area={2} max={300} value={data.thanks} onChange={(thanks) => set({ thanks })} />
        </>
      ))}

      {section('fonts', 'opening', data.fonts === 'own' ? 'optional' : 'done', (
        <LetterCards data={data} onChange={(fonts) => { set({ fonts }); onPart('opening'); }} t={t} />
      ))}

      {section('story', 'stories', optional(data.stories.length || data.questions.length), (
        <>
          <Switch label={t.story.photos} help={t.story.photosHelp} checked={data.storyPhotos} onChange={(storyPhotos) => set({ storyPhotos })} />
          <Rows items={data.stories} onChange={(stories) => set({ stories })} max={12} name={t.story.moments} addLabel={t.story.addMoment} removeLabel={t.remove} blank={{ year: '', title: '', text: '', photo: '' }}>
            {(story, setStory) => (
              <>
                <div className="iw-two">
                  <Field label={t.story.year} max={20} value={story.year} onChange={(year) => setStory({ year })} />
                  <Field label={t.story.title} max={60} value={story.title} onChange={(title) => setStory({ title })} />
                </div>
                <Field label={t.story.text} area={2} max={300} value={story.text} onChange={(text) => setStory({ text })} />
                {data.storyPhotos ? <PhotoField label={t.story.photo} url={story.photo} onChange={(url) => setStory({ photo: url })} {...photo} /> : null}
              </>
            )}
          </Rows>
          <Rows items={data.questions} onChange={(questions) => set({ questions })} max={8} name={t.story.facts} addLabel={t.story.addFact} removeLabel={t.remove} blank={{ question: '', answer: '' }}>
            {(item, setItem) => (
              <div className="iw-two">
                <Field label={t.story.question} max={90} placeholder={examples.story.questionExample} value={item.question} onChange={(question) => setItem({ question })} />
                <Field label={t.story.answer} max={60} value={item.answer} onChange={(answer) => setItem({ answer })} />
              </div>
            )}
          </Rows>
        </>
      ))}

      {section('dress', 'dress', optional(data.dressText.trim() || data.dressColors.length), (
        <>
          <Field label={t.dress.text} area={2} max={300} placeholder={examples.dress.textExample} value={data.dressText} onChange={(dressText) => set({ dressText })} />
          <Rows items={data.dressColors} onChange={(dressColors) => set({ dressColors })} max={6} name={t.dress.colors} addLabel={t.dress.addColor} removeLabel={t.remove} blank={{ name: 'Burgundy', color: '#6b1626' }}>
            {(color, setColor) => (
              <div className="iw-color">
                <input type="color" aria-label={t.dress.colors} value={color.color} onChange={(event) => setColor({ color: event.target.value })} />
                <Field label={t.dress.name} max={30} value={color.name} onChange={(name) => setColor({ name })} />
              </div>
            )}
          </Rows>
          <Field label={t.dress.note} max={200} value={data.dressNote} onChange={(dressNote) => set({ dressNote })} />
        </>
      ))}

      {section('gifts', 'gifts', problems.includes('gift') ? 'todo' : optional(data.gifts.length), (
        <>
          <Field label={t.gifts.text} area={2} max={300} value={data.giftText} onChange={(giftText) => set({ giftText })} />
          <Rows items={data.gifts} onChange={(gifts) => set({ gifts })} max={4} name={t.sections.gifts[0]} addLabel={t.gifts.add} removeLabel={t.remove} blank={{ bank: '', number: '', name: '' }}>
            {(gift, setGift) => (
              <>
                <div className="iw-two">
                  <Field label={t.gifts.bank} max={40} value={gift.bank} onChange={(bank) => setGift({ bank })} />
                  <Field label={t.gifts.number} max={40} inputMode="numeric" value={gift.number} onChange={(number) => setGift({ number })} />
                </div>
                <Field label={t.gifts.name} max={80} value={gift.name} onChange={(name) => setGift({ name })} />
              </>
            )}
          </Rows>
        </>
      ))}

      {section('more', data.notes.length ? 'notes' : 'links', problems.includes('film') || problems.includes('live') ? 'todo' : optional(data.film.trim() || data.live.trim() || data.notes.length), (
        <>
          <Field label={t.more.film} type="url" max={600} hint={t.more.filmHint} error={data.film.trim() && !safeLink(data.film, 'film') ? t.badLink : ''} value={data.film} onChange={(film) => set({ film })} />
          <Field label={t.more.live} type="url" max={600} hint={t.more.liveHint} error={data.live.trim() && !safeLink(data.live, 'live') ? t.badLink : ''} value={data.live} onChange={(live) => set({ live })} />
          <Rows items={data.notes} onChange={(notes) => set({ notes })} max={10} name={t.more.notes} addLabel={t.more.addNote} removeLabel={t.remove} blank={{ title: '', text: '' }}>
            {(note, setNote) => (
              <>
                <Field label={t.more.noteTitle} max={40} placeholder={examples.more.noteTitleExample} value={note.title} onChange={(title) => setNote({ title })} />
                <Field label={t.more.noteText} area={2} max={200} value={note.text} onChange={(text) => setNote({ text })} />
              </>
            )}
          </Rows>
        </>
      ))}

      {section('booth', 'booth', data.booth.on ? 'done' : 'optional', (
        <BoothFields booth={data.booth} plan={plan} onChange={(booth) => { set({ booth }); onPart('booth'); }} t={t} />
      ))}

      {section('reply', 'rsvp', optional(data.replyUntil || data.replyNote.on), (
        <>
          <Field label={t.replyUntil} type="date" low="2020-01-01" high="2099-12-31" value={data.replyUntil} onChange={(replyUntil) => set({ replyUntil })} />
          <Switch label={t.replyNote.on} help={t.replyNote.onHelp} checked={data.replyNote.on} onChange={(on) => setNote({ on, text: data.replyNote.text.trim() || ready.replyNote })} />
          {data.replyNote.on ? (
            <>
              <Field label={t.replyNote.text} area={4} max={400} value={data.replyNote.text} onChange={(text) => setNote({ text })} />
              <Choices
                legend={t.replyNote.who} name="replyNote" two value={data.replyNote.who} onChange={(who) => setNote({ who })}
                options={[{ value: 'alone', label: t.replyNote.alone, help: t.replyNote.aloneHelp }, { value: 'all', label: t.replyNote.all, help: t.replyNote.allHelp }]}
              />
              <small>{t.replyNote.preview}</small>
            </>
          ) : null}
        </>
      ))}
    </div>
  );
}
