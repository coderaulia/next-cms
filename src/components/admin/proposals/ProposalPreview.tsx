import { Fragment, type ReactNode } from 'react';

import { sectionsOf, showDate } from '@/features/proposals/proposal';
import type { Proposal } from '@/features/proposals/types';

/** **bold** and "[…]", which still has to be filled in. */
const inline = (text: string): ReactNode[] =>
  text.split(/(\*\*[^*\n]+\*\*|\[[^\]\n]*\](?!\())/).map((part, index) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={index}>{inline(part.slice(2, -2))}</strong>;
    if (/^\[[^\]]*\]$/.test(part)) return <mark key={index} className="bg-amber-200 text-amber-950 rounded px-1">{part}</mark>;
    return <Fragment key={index}>{part}</Fragment>;
  });

const kinds = [
  { kind: 'ul', mark: /^[-*]\s+/ },
  { kind: 'ol', mark: /^\d+[.)]\s+/ },
  { kind: 'quote', mark: /^>\s?/ }
] as const;

/** The little markdown our proposals use: paragraphs, lists, quotes and bold. */
export function Markdown({ text }: { text: string }) {
  const blocks: Array<{ kind: 'ul' | 'ol' | 'quote' | 'p'; lines: string[] }> = [];
  let open = false;
  for (const line of text.split('\n').map((item) => item.trim())) {
    if (!line) {
      open = false;
      continue;
    }
    const found = kinds.find(({ mark }) => mark.test(line));
    const kind = found?.kind ?? 'p';
    const content = found ? line.replace(found.mark, '') : line;
    const last = blocks.at(-1);
    if (last?.kind === kind && (open || kind !== 'p')) last.lines.push(content);
    else blocks.push({ kind, lines: [content] });
    open = true;
  }
  return blocks.map(({ kind, lines }, index) => {
    if (kind === 'ul' || kind === 'ol') {
      const List = kind;
      return <List key={index} className={`${kind === 'ul' ? 'list-disc' : 'list-decimal'} pl-5 my-2 space-y-1`}>{lines.map((line, item) => <li key={item}>{inline(line)}</li>)}</List>;
    }
    const content = lines.map((line, item) => <Fragment key={item}>{item ? <br /> : null}{inline(line)}</Fragment>);
    return kind === 'quote'
      ? <blockquote key={index} className="text-slate-600" style={{ margin: '8px 0', paddingLeft: 12, borderLeft: '3px solid #cbd5e1' }}>{content}</blockquote>
      : <p key={index} className="my-2">{content}</p>;
  });
}

/** The proposal as the client reads it. */
export function ProposalPreview({ proposal: { refNo, locale, data } }: { proposal: Pick<Proposal, 'refNo' | 'locale' | 'data'> }) {
  return (
    <article lang={locale} className="text-sm leading-relaxed text-slate-800" style={{ overflowWrap: 'anywhere' }}>
      <h2>{inline(data.title)}</h2>
      <p className="admin-subtle text-xs">{refNo} · {data.clientName || '…'} · {showDate(data.date, locale)}</p>
      {sectionsOf(data, locale).map(({ key, heading, body }) => (
        <section key={key} className="mt-5">
          <h3>{heading}</h3>
          <Markdown text={body} />
        </section>
      ))}
    </article>
  );
}
