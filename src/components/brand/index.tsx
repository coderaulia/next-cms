'use client';

import { createContext, useContext, useMemo, type AnchorHTMLAttributes, type ReactNode } from 'react';

import { Link } from '@/i18n/navigation';

export type Tone =
  | 'violet' | 'coral' | 'mango' | 'sky' | 'pink' | 'plum' | 'ink' | 'magenta' | 'lilac' | 'white' | 'paper';

const WhatsAppContext = createContext('');

/** Holds the WhatsApp address from the CMS settings so any page can build a pre-filled chat link. */
export function BrandContactProvider({ whatsappHref, children }: { whatsappHref: string; children: ReactNode }) {
  const digits = /wa\.me\/(\d+)/.exec(whatsappHref)?.[1] ?? '';
  return <WhatsAppContext.Provider value={digits}>{children}</WhatsAppContext.Provider>;
}

/** Returns a function that turns a message into a WhatsApp link (or the contact page if no number is set). */
export function useWhatsApp() {
  const digits = useContext(WhatsAppContext);
  return useMemo(
    () => (message: string) => (digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : '/contact'),
    [digits]
  );
}

type ActionProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string;
  /** Name of this button in analytics, e.g. "Home hero". */
  track?: string;
};

/** Every call-to-action link: picks internal or external handling and reports the click. */
export function Action({ href, track, className = 'b-btn', children, ...rest }: ActionProps) {
  const tracking = track ? { 'data-analytics-event': 'cta_click', 'data-analytics-label': track } : {};
  // Sites under /w are whole pages of their own, without a language prefix.
  if (/^(https?:|mailto:|tel:|#|\/w\/)/.test(href)) {
    const external = /^(http|\/w\/)/.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
    return (
      <a href={href} className={className} {...external} {...tracking} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} {...tracking} {...rest}>
      {children}
    </Link>
  );
}

/** The hero's notch: the next section's colour rises beside the hanging picture. Use inside .b-hero with .b-stage. */
export function HeroCut() {
  return (
    <>
      <div className="b-cut" aria-hidden="true" />
      <div className="b-cut-end" aria-hidden="true" />
    </>
  );
}

/** Rounded bottom corners for a coloured section that sits on another colour (set --next on the section). */
export function Corners() {
  return (
    <>
      <i className="b-cut-end b-cut-start" aria-hidden="true" />
      <i className="b-cut-end" aria-hidden="true" />
    </>
  );
}

/** Last section of every page: one line, one button, opening onto the footer. */
export function Closing({ tone, title, children }: { tone: Tone; title: ReactNode; children: ReactNode }) {
  return (
    <section className="b-closing" data-tone={tone}>
      <h2>{title}</h2>
      <div className="b-closing__go">{children}</div>
      <Corners />
    </section>
  );
}
