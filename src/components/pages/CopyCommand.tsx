'use client';

import { Fragment, useRef, useState, type ReactNode } from 'react';

import { defineCopy, useCopy } from '@/i18n/pageCopy';

const labels = defineCopy({
  en: { copy: 'Copy command', copied: 'Copied', selected: 'Selected, now press Ctrl+C' },
  id: { copy: 'Salin perintah', copied: 'Tersalin', selected: 'Sudah dipilih, tekan Ctrl+C' }
});

type CopyCommandProps = { command: string; className?: string; children?: ReactNode };

/** A terminal command with a copy button; children sit in front of that button. Give it key={command} when the command can change, so the label resets. */
export function CopyCommand({ command, className = 'b-btn b-btn--sm', children }: CopyCommandProps) {
  const code = useRef<HTMLElement>(null);
  const t = useCopy(labels);
  const [label, setLabel] = useState(t.copy);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setLabel(t.copied);
    } catch {
      // The browser refused clipboard access: select the text so the visitor can copy it.
      if (code.current) window.getSelection()?.selectAllChildren(code.current);
      setLabel(t.selected);
    }
  };

  return (
    <>
      <code className="b-well" ref={code}>
        {command.split(' ').map((word, index) => (
          <Fragment key={index}>
            {index > 0 ? ' ' : null}
            <span>{word}</span>
          </Fragment>
        ))}
      </code>
      <div className="b-btns">
        {children}
        <button type="button" className={className} onClick={copy}>
          <span aria-live="polite">{label}</span>
        </button>
      </div>
    </>
  );
}
