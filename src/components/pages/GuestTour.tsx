'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { designExample, invitationDesigns, type InvitationDesign } from '@/config/invitation-designs';
import { invitationsCopy } from '@/content/invitations';
import { useCopy } from '@/i18n/pageCopy';

/** What the guest of an example gets on WhatsApp: the message, and the card WhatsApp draws of the link. */
export type ExampleMessage = { text: string; title: string; about: string; picture: string };
export type ExampleMessages = Record<InvitationDesign, ExampleMessage>;

type FrameWindow = Window & { invMusic?: { play: (on: boolean) => void } };
const message = 0, cover = 1, inside = 2, answer = 3, code = 4;

/**
 * An invitation the way a guest goes through it: the message, the cover, the page, the answer and the code for the
 * door. From the cover on it is the real example page in a frame, so the visitor may also do every step in the phone.
 */
export function GuestTour({ design, onDesign, messages, english }: { design: InvitationDesign; onDesign: (design: InvitationDesign) => void; messages: ExampleMessages; english: boolean }) {
  const t = useCopy(invitationsCopy).tour;
  const [step, setStep] = useState(message);
  const phone = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const wanted = useRef(message);
  const address = designExample(design) + (english ? '?lang=en' : '');
  const sent = messages[design];

  /** Brings the page in the frame to the step that was asked for. */
  const show = useCallback(() => {
    const page = frame.current?.contentDocument;
    const view = frame.current?.contentWindow;
    if (!page?.body || !view || wanted.current < inside) return;
    const open = page.querySelector<HTMLButtonElement>('[data-open]');
    if (!page.body.classList.contains('open')) {
      if (!page.body.classList.contains('opening')) open?.click();
      return; // `inv:open` calls this again.
    }
    if (wanted.current === inside) return view.scrollTo({ top: 0 });
    const form = page.querySelector<HTMLFormElement>('form.rsvp');
    if (wanted.current === code && form && !form.hidden) {
      page.querySelector<HTMLInputElement>('#yes')!.checked = true;
      return form.requestSubmit(); // The page itself scrolls to the code. An example keeps no answers.
    }
    const target = page.querySelector(wanted.current === code ? '.pass' : '[data-part="rsvp"]');
    if (target) view.scrollTo({ top: target.getBoundingClientRect().top + view.scrollY - (wanted.current === code ? 80 : 0) });
  }, []);

  /** Scrolls the opened invitation slowly down to the answer, so its animations are seen. Any touch ends it. */
  const film = useRef(0);
  const cut = useCallback(() => window.clearInterval(film.current), []);
  const play = useCallback(() => {
    cut();
    const view = frame.current?.contentWindow;
    const page = frame.current?.contentDocument;
    const target = page?.querySelector('[data-part="rsvp"]');
    if (!view || !page || !target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const touch of ['pointerdown', 'wheel', 'touchstart', 'keydown']) page.addEventListener(touch, cut, { once: true, passive: true });
    const starts = performance.now() + 1500;
    let before = starts;
    let top = 0;
    film.current = window.setInterval(() => {
      const now = performance.now();
      if (now < starts) return;
      top += Math.min(now - before, 50) * 0.11;
      before = now;
      view.scrollTo({ top, behavior: 'instant' });
      if (target.getBoundingClientRect().top > 0) return;
      cut();
      wanted.current = answer;
      setStep(answer);
    }, 16);
  }, [cut]);

  const go = (next: number) => {
    cut();
    wanted.current = next;
    // The cover comes back by loading the page again.
    if (next === cover && step > cover) frame.current?.contentWindow?.location.reload();
    setStep(next);
    if (next > cover) show();
    if (next === inside && frame.current?.contentDocument?.body?.classList.contains('open')) play();
  };

  // On a small screen the phone is below the steps: bring both into view.
  const tap = (next: number) => {
    go(next);
    if (window.matchMedia('(max-width: 1000px)').matches) list.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };

  const loaded = () => {
    const page = frame.current?.contentDocument;
    if (!page) return;
    page.addEventListener('inv:open', () => {
      if (wanted.current < inside) { wanted.current = inside; setStep(inside); } else show();
      if (wanted.current === inside) play();
    });
    page.addEventListener('inv:answered', () => { wanted.current = code; cut(); setStep(code); });
    show();
  };

  // The song stops when the visitor reads on.
  useEffect(() => {
    if (!phone.current) return;
    const away = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) return;
      cut();
      (frame.current?.contentWindow as FrameWindow | null)?.invMusic?.play(false);
    });
    away.observe(phone.current);
    return () => { away.disconnect(); cut(); };
  }, [cut]);

  const pick = (id: InvitationDesign) => {
    cut();
    onDesign(id);
    if (step > cover) { wanted.current = cover; setStep(cover); }
  };

  return (
    <div className="ivp-tour">
      <div className="b-stack ivp-tour__side">
        <div className="b-stack ivp-lead">
          <h2 className="b-h2--big">{t.heading}</h2>
          <p className="b-lead">{t.text}</p>
        </div>
        <ol className="ivp-tour__steps" ref={list}>
          {t.steps.map(([title, text], index) => (
            <li key={title}>
              <button type="button" aria-current={index === step ? 'step' : undefined} onClick={() => tap(index)}>
                <b aria-hidden="true">{index + 1}</b><span><strong>{title}</strong><small>{text}</small></span>
              </button>
            </li>
          ))}
        </ol>
        <p className="ivp-tour__now" aria-live="polite"><strong>{t.steps[step][0]}</strong>{t.steps[step][1]}</p>
        <p className="b-note ivp-tour__full"><a className="b-link" href={address} target="_blank" rel="noopener noreferrer">{t.full}</a><br />{t.note}</p>
      </div>
      <div className="ivp-tour__show">
        <div className="ivp-tour__designs" role="group" aria-label={t.design}>
          {invitationDesigns.map(({ id, name }) => <button key={id} type="button" aria-pressed={id === design} onClick={() => pick(id)}>{name}</button>)}
        </div>
        <div className="ivp-tour__phone" ref={phone}>
          {step === message ? (
            <div className="ivp-chat">
              <p className="ivp-chat__top">WhatsApp</p>
              <div className="ivp-chat__bubble">
                <button type="button" onClick={() => go(cover)}>
                  <img src={sent.picture} alt="" width={600} height={315} loading="lazy" />
                  <strong>{sent.title}</strong><small>{sent.about}</small>
                </button>
                <p>{sent.text.split(/(\*[^*\n]+\*|https?:\/\/\S+)/).map((part, index) => {
                  if (index % 2 === 0) return part;
                  return part.startsWith('*') ? <strong key={index}>{part.slice(1, -1)}</strong> : <button key={index} type="button" onClick={() => go(cover)}>{part}</button>;
                })}</p>
              </div>
              <div className="ivp-chat__foot"><button type="button" className="b-btn" onClick={() => go(cover)}>{t.open}</button></div>
            </div>
          ) : (
            <iframe key={address} ref={frame} src={address} title={t.frame} onLoad={loaded} />
          )}
        </div>
      </div>
    </div>
  );
}
