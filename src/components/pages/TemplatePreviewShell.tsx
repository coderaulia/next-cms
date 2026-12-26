'use client';

import type { ReactNode } from 'react';

import { Action, useWhatsApp } from '@/components/brand';
import type { TemplateMetadata } from '@/components/templates/registry';
import { templatesCopy } from '@/content/templates';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';

import './template-preview.css';

type TemplatePreviewShellProps = {
  template: TemplateMetadata;
  children: ReactNode;
};

/** Full-screen preview: a slim Vanaila bar above the live design. Needs a BrandContactProvider around it. */
export function TemplatePreviewShell({ template, children }: TemplatePreviewShellProps) {
  const whatsApp = useWhatsApp();
  const { all, preview: t } = useCopy(templatesCopy);
  const isApp = template.group === 'Mobile apps';

  return (
    <div className="b-site pg-preview">
      <header className="pv-bar" data-tone="mango">
        <Link href={isApp ? '/templates?for=mobile-apps#designs' : '/templates#designs'} className="b-link">
          {all}
        </Link>
        <div className="pv-name">
          <h1>{template.name}</h1>
          <span>{template.trade}</span>
        </div>
        <div className="pv-go">
          <strong>{isApp ? t.from.app : t.from.website}</strong>
          <Action
            href={whatsApp(t.message(template.name, isApp))}
            track={`Template preview: ${template.name}`}
            className="b-btn b-btn--sm"
          >
            {t.cta}
          </Action>
        </div>
      </header>
      <main className="pv-body">{children ?? <p>{t.notReady}</p>}</main>
    </div>
  );
}
