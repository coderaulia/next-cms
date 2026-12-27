import type { LegalCopy } from '@/content/legal/types';
import { getSiteSettings } from '@/features/cms/publicApi';
import { usesGoogleTag, usesMetaPixel } from '@/features/cms/tracking';
import { copyFor, type PageCopy } from '@/i18n/pageCopy';

import { LegalPageLayout } from './LegalPageLayout';

type LegalPageProps = { copy: PageCopy<LegalCopy>; locale: string; path: string };

/** One legal page, filled in with the company details from the CMS. */
export async function LegalPage({ copy, locale, path }: LegalPageProps) {
  const settings = await getSiteSettings();
  const { title, subtitle, sections } = copyFor(copy, locale);
  const facts = {
    companyName: settings.contact?.companyName || 'PT Vanaila Digital Vision',
    email: settings.contact?.emailValue || 'care@vanaila.com',
    address: settings.contact?.addressLine1 || 'Bogor, Indonesia',
    google: usesGoogleTag(settings),
    meta: usesMetaPixel(settings)
  };

  return (
    <LegalPageLayout
      title={title}
      subtitle={subtitle(facts.companyName)}
      locale={locale}
      path={path}
      email={facts.email}
      sections={sections(facts)}
    />
  );
}
