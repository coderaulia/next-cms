import * as React from 'react';
import ReactMarkdown from 'react-markdown';

import type { GuideSection } from '@/content/guides/types';

export type LinkTo = (props: { href?: string; children?: React.ReactNode }) => React.ReactNode;

const Text = ({ children, link }: { children: string; link: LinkTo }) => <ReactMarkdown components={{ a: link }}>{children}</ReactMarkdown>;
export const sectionId = (index: number) => `part-${index + 1}`;

/** The guide itself. The page and the PDF (scripts/make-guide-pdfs.tsx) both use this. */
export function GuideBody({ sections, link }: { sections: GuideSection[]; link: LinkTo }) {
  return sections.map(({ title, text, table, checks, after }, index) => (
    <section key={title} id={sectionId(index)} className="gd-part" aria-labelledby={`${sectionId(index)}-title`}>
      <h2 id={`${sectionId(index)}-title`}>{title}</h2>
      {text ? <Text link={link}>{text}</Text> : null}
      {table ? (
        <div className={table.head[0] ? 'gd-table gd-table--lists' : 'gd-table'} role="region" aria-label={title} tabIndex={0}>
          <table>
            <thead><tr>{table.head.map((cell, column) => <th key={column} scope="col">{cell}</th>)}</tr></thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, column) => (column || table.head[0]
                    ? <td key={column} data-label={table.head[column]}>{cell}</td>
                    : <th key={column} scope="row">{cell}</th>))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {checks ? (
        <ul className="gd-checks">
          {checks.map((item) => <li key={item}><label><input type="checkbox" /><span>{item}</span></label></li>)}
        </ul>
      ) : null}
      {after ? <Text link={link}>{after}</Text> : null}
    </section>
  ));
}
