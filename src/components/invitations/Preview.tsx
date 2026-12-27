'use client';

import { useEffect, useRef, useState } from 'react';

import type { EditorCopy } from '@/content/invitationEditor';
import { wordsFor } from '@/content/invitationPage';
import type { InvitationData } from '@/features/invitations/types';
import { csrfFetch } from '@/lib/clientCsrf';

type Drawing = { id: number; html: string };

/**
 * The invitation as a guest sees it, drawn by the server from what is on the form right now. A new drawing loads behind
 * the old one and takes its place at the same height, so nothing jumps or blinks while typing.
 */
export function Preview({ id, admin, data, plan, part, t }: { id: string; admin: boolean; data: InvitationData; plan: string; part: { name: string; at: number }; t: EditorCopy }) {
  const [drawings, setDrawings] = useState<Drawing[]>([]);
  const [shown, setShown] = useState(0);
  const [envelope, setEnvelope] = useState(false);
  const [failed, setFailed] = useState(false);
  const frames = useRef(new Map<number, HTMLIFrameElement>());
  const count = useRef(0);
  const scrolledFor = useRef(0);

  useEffect(() => {
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await csrfFetch(`/api/invitations/${id}/preview${admin ? '?as=admin' : ''}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data, open: !envelope }), signal: stop.signal
        });
        if (!response.ok) return setFailed(true);
        const html = await response.text();
        if (stop.signal.aborted) return;
        setFailed(false);
        const drawing = { id: ++count.current, html };
        setDrawings((old) => [...old.slice(-1), drawing]);
      } catch {
        if (!stop.signal.aborted) setFailed(true);
      }
    }, count.current ? 700 : 0);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [id, admin, data, plan, envelope]);

  const toPart = (frame: HTMLIFrameElement | undefined, name: string) => {
    const target = frame?.contentDocument?.querySelector(`[data-part="${name}"]`);
    if (target) frame!.contentWindow!.scrollTo({ top: target.getBoundingClientRect().top + frame!.contentWindow!.scrollY });
    return Boolean(target);
  };

  const loaded = (drawing: number) => {
    const next = frames.current.get(drawing);
    const old = frames.current.get(shown);
    if (scrolledFor.current !== part.at && toPart(next, part.name)) scrolledFor.current = part.at;
    else if (old && next && !envelope) next.contentWindow?.scrollTo(0, old.contentWindow?.scrollY ?? 0);
    setShown(drawing);
    setDrawings((list) => list.filter((item) => item.id >= drawing));
  };

  useEffect(() => {
    if (part.at && toPart(frames.current.get(shown), part.name)) scrolledFor.current = part.at;
    // Only when another section is opened, not for every new drawing.
  }, [part]);

  return (
    <div className="iw-preview">
      <div className="iw-phone">
        {drawings.map((drawing) => (
          <iframe
            key={drawing.id} title={t.preview} srcDoc={drawing.html} className={drawing.id === shown ? 'is-shown' : ''} onLoad={() => loaded(drawing.id)}
            ref={(frame) => { if (frame) frames.current.set(drawing.id, frame); else frames.current.delete(drawing.id); }}
          />
        ))}
      </div>
      <button type="button" className="iw-btn iw-btn--soft" onClick={() => setEnvelope(!envelope)}>{envelope ? t.insideOnly : t.fromEnvelope}</button>
      <small>{failed ? t.errors.server : t.previewNote(wordsFor(data.language).guestName)}</small>
    </div>
  );
}
