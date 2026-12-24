'use client';

import { useLocale } from 'next-intl';

import { Action } from '@/components/brand';
import { appDesigns, appScreen, heroApps, type AppDesign } from '@/config/app-designs';
import { templateAsset } from '@/config/template-asset';
import { serviceDetailCopy } from '@/content/serviceDetail';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';
import type { Locale } from '@/i18n/routing';

function Phone({ design, screen, alt, eager }: { design: AppDesign; screen: 1 | 2 | 3; alt: string; eager?: boolean }) {
  return (
    <span className="ap-phone">
      <img
        src={templateAsset(appScreen(design.slug, screen))}
        alt={alt}
        width={585}
        height={1266}
        decoding="async"
        {...(eager ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })}
      />
    </span>
  );
}

/** Three phones in the hero of the mobile app page. */
export function HeroPhones() {
  const locale: Locale = useLocale() === 'id' ? 'id' : 'en';
  return (
    <div className="ap-trio">
      {heroApps.map((slug) => {
        const design = appDesigns.find((item) => item.slug === slug)!;
        return <Phone key={slug} design={design} screen={1} alt={`${design.name}: ${design.trade[locale]}`} eager />;
      })}
    </div>
  );
}

/** Every app design as a phone; each one opens the working prototype. */
export function AppGallery() {
  const locale: Locale = useLocale() === 'id' ? 'id' : 'en';
  const t = useCopy(serviceDetailCopy).apps;
  return (
    <section className="b-sec b-stack" data-tone="paper" id="apps">
      <div className="b-head">
        <h2 className="b-h2--big">{t.heading}</h2>
        <p className="b-lead">{t.lead}</p>
      </div>
      <div className="b-cards ap-grid">
        {appDesigns.map((design) => (
          <Link key={design.slug} className="ap-card" href={`/templates/${design.slug}`} data-cursor="view">
            <span className="ap-tile" data-tone={design.tone}>
              <Phone design={design} screen={design.screen} alt="" />
            </span>
            <h3 className="b-h4">{design.trade[locale]}</h3>
            <p>{design.line[locale]}</p>
            <strong className="b-link">
              {t.open}
              <span className="sr-only"> {design.name}</span>
            </strong>
          </Link>
        ))}
      </div>
      <div>
        <Action href="/templates?for=mobile-apps#designs" track="Service mobile app: all app designs" className="b-btn b-btn--line">
          {t.all}
        </Action>
      </div>
    </section>
  );
}
