'use client';

import { useState, type ReactNode } from 'react';

import { Action, useWhatsApp } from '@/components/brand';
import { blogCopy } from '@/content/blog';
import { useCopy } from '@/i18n/pageCopy';

type WhatsAppActionProps = { message: string; track: string; className?: string; children: ReactNode };

/** A call-to-action that opens WhatsApp with the message already written. */
export function WhatsAppAction({ message, track, className, children }: WhatsAppActionProps) {
  const whatsApp = useWhatsApp();
  return (
    <Action href={whatsApp(message)} track={track} className={className}>
      {children}
    </Action>
  );
}

export type AnswerOption = {
  label: string;
  message: string;
  /** Shown instead of the message, e.g. the starting price of the picked service. */
  note?: string;
};

type AnswerPickerProps = {
  question: string;
  heading: 'h2' | 'h3';
  options: AnswerOption[];
  cta: string;
  track: string;
};

/** One question with ready answers; the picked answer writes the WhatsApp message. */
export function AnswerPicker({ question, heading: Heading, options, cta, track }: AnswerPickerProps) {
  const [picked, setPicked] = useState(0);
  const option = options[picked];

  return (
    <div className="b-card wk-ask" data-tone="white">
      <Heading className="b-h3">{question}</Heading>
      <div role="group" aria-label={question} className="b-pills">
        {options.map((item, index) => (
          <button key={item.label} type="button" className="b-pill" aria-pressed={index === picked} onClick={() => setPicked(index)}>
            {item.label}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="b-well">
        {option.note ?? `“${option.message}”`}
      </div>
      <WhatsAppAction message={option.message} track={track}>
        {cta}
      </WhatsAppAction>
    </div>
  );
}

/** Free question about a post; the visitor's text is added to the WhatsApp message. */
export function PostQuestion({ postTitle }: { postTitle: string }) {
  const t = useCopy(blogCopy).post;
  const [question, setQuestion] = useState('');
  const text = question.trim();
  const intro = t.questionIntro(postTitle);

  return (
    <div className="b-card wk-ask" data-tone="white">
      <label className="b-field">
        <span>{t.questionLabel}</span>
        <textarea
          className="b-input"
          rows={4}
          maxLength={1000}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder={t.questionExample}
        />
      </label>
      <WhatsAppAction message={text ? `${intro}. ${text}` : `${intro}${t.questionEmpty}`} track="Insights post question">
        {t.sendWhatsApp}
      </WhatsAppAction>
    </div>
  );
}
