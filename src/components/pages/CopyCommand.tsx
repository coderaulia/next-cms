'use client';

import { Fragment, useRef, useState, type ReactNode } from 'react';

type CopyCommandProps = { command: string; className?: string; children?: ReactNode };

/** A terminal command with a copy button; children sit in front of that button. Give it key={command} when the command can change, so the label resets. */
export function CopyCommand({ command, className = 'b-btn b-btn--sm', children }: CopyCommandProps) {
  const code = useRef<HTMLElement>(null);
  const [label, setLabel] = useState('Copy command');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setLabel('Copied');
    } catch {
      // The browser refused clipboard access: select the text so the visitor can copy it.
      if (code.current) window.getSelection()?.selectAllChildren(code.current);
      setLabel('Selected, now press Ctrl+C');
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
