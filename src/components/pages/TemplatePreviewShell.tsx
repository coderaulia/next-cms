'use client';

import { useLocale } from 'next-intl';
import type { ReactNode } from 'react';

import { Action, useWhatsApp } from '@/components/brand';
import type { TemplateMetadata } from '@/components/templates/registry';
import { englishPagePrice, servicePricesMillion } from '@/config/offers';
import { Link } from '@/i18n/navigation';

import './template-preview.css';

type TemplatePreviewShellProps = {
  template: TemplateMetadata;
  children: ReactNode;
};

/** Full-screen preview: a slim Vanaila bar above the live design. Needs a BrandContactProvider around it. */
export function TemplatePreviewShell({ template, children }: TemplatePreviewShellProps) {
  const whatsApp = useWhatsApp();
  const isApp = template.group === 'Mobile apps';
  const price = englishPagePrice(useLocale())(servicePricesMillion[isApp ? 'service-mobile-business-app' : 'service-website-development']);

  return (
    <div className="b-site pg-preview">
      <header className="pv-bar" data-tone="mango">
        <Link href={isApp ? '/templates?for=mobile-apps#designs' : '/templates#designs'} className="b-link">
          All designs
        </Link>
        <div className="pv-name">
          <h1>{template.name}</h1>
          <span>{template.trade}</span>
        </div>
        <div className="pv-go">
          <strong>From {price}</strong>
          <Action
            href={whatsApp(`Hi Vanaila, I want the ${template.name} design for my ${isApp ? 'mobile app' : 'website'}.`)}
            track={`Template preview: ${template.name}`}
            className="b-btn b-btn--sm"
          >
            Get this design
          </Action>
        </div>
      </header>
      <main className="pv-body">{children ?? <p>This preview isn&apos;t ready yet.</p>}</main>
    </div>
  );
}
