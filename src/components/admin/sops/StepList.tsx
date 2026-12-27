'use client';

import { useState } from 'react';

import { messageIn, readSteps, type Tick } from '@/features/sops/sop';

import { Markdown } from '../proposals/ProposalPreview';

function CopyMessage({ text }: { text: string }) {
  const [state, setState] = useState('Copy message');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('Copied');
    } catch {
      setState('Your browser does not allow copying');
    }
    setTimeout(() => setState('Copy message'), 2000);
  };
  return <button type="button" className="text-xs font-semibold text-blue-700 underline" onClick={copy}><span role="status">{state}</span></button>;
}

type Props = {
  text: string;
  part?: number;
  done?: Record<string, Tick>;
  /** Without this it is only for reading. */
  onTick?: (key: string, done: boolean) => void;
  disabled?: boolean;
  hideDone?: boolean;
};

/** The steps of one SOP, to read or to tick. */
export function StepList({ text, part = 0, done = {}, onTick, disabled, hideDone }: Props) {
  let index = -1;
  return readSteps(text).map(({ title, steps }, group) => {
    const rows = steps.map((step) => ({ ...step, key: `${part}.${(index += 1)}` })).filter(({ key }) => !hideDone || !done[key]);
    if (!rows.length) return null;
    return (
      <section key={group} className="mt-5">
        {title ? <h3 className="m-0">{title}</h3> : null}
        <ul className="list-none p-0 mt-2 mb-0">
          {rows.map((step) => {
            const tick = done[step.key];
            const message = messageIn(step.detail);
            const words = <span className={tick ? 'text-slate-500 line-through' : 'text-slate-900'}>{step.title}</span>;
            return (
              <li key={step.key} className="py-2.5 border-0 border-t border-solid border-slate-200 text-sm" style={{ overflowWrap: 'anywhere' }}>
                {onTick ? (
                  <label className="font-semibold cursor-pointer" style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                    <input type="checkbox" checked={Boolean(tick)} disabled={disabled} onChange={(event) => onTick(step.key, event.target.checked)} style={{ width: 20, height: 20, flex: 'none', margin: 0 }} />
                    {words}
                  </label>
                ) : <span className="font-semibold">{words}</span>}
                <div className={onTick ? 'pl-[30px]' : ''}>
                  {tick ? <p className="admin-subtle text-xs m-0 mt-1">{tick.by}, {new Date(tick.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p> : null}
                  {step.detail && !tick ? <div className="text-slate-600 leading-relaxed"><Markdown text={step.detail} />{message ? <CopyMessage text={message} /> : null}</div> : null}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    );
  });
}
