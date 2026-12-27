import { useLocale } from 'next-intl';

import { guideFiles, guidesCopy } from '@/content/guides';
import type { Guide } from '@/content/guides/types';
import { Link } from '@/i18n/navigation';
import { copyFor, useCopy } from '@/i18n/pageCopy';

import './guides.css';

export function GuideCards({ guides, heading: Heading }: { guides: Guide[]; heading: 'h2' | 'h3' }) {
  const locale = useLocale();
  const t = useCopy(guidesCopy);
  return (
    <div className="b-cards gd-cards">
      {guides.map(({ slug, copy }) => {
        const { title, reader } = copyFor(copy, locale);
        return (
          <Link key={slug} href={`/guides/${slug}`} className="b-card gd-card" data-tone="white" data-cursor="view">
            <img src={guideFiles(slug, locale).cover} alt="" width={595} height={842} loading="lazy" decoding="async" />
            <Heading className="b-h4">{title}</Heading>
            <p>{reader}</p>
            <span className="b-link">{t.read}</span>
          </Link>
        );
      })}
    </div>
  );
}
