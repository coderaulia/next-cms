'use client';

import { useState } from 'react';

import { isSplit } from '@/features/proposals/proposal';

const read = (text: string) => text.split(/[^\d]+/).filter(Boolean).map(Number);
const write = (split: number[]) => split.join(' / ');

/** The payments in percent, typed as "50 / 50". Give it a new `key` when the value changes from outside. */
export function SplitField({ label, value, disabled, onChange }: { label: string; value: number[]; disabled?: boolean; onChange: (split: number[]) => void }) {
  const [text, setText] = useState(write(value));
  const valid = isSplit(read(text));
  return (
    <label>
      {label}
      <input
        value={text}
        disabled={disabled}
        aria-invalid={!valid}
        onChange={(event) => {
          setText(event.target.value);
          onChange(read(event.target.value));
        }}
      />
      {valid ? null : <span className="error text-xs text-rose-700">1 to 4 payments, 100% together, such as 50 / 50.</span>}
    </label>
  );
}
