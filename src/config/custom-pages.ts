/**
 * Custom TSX-rendered pages registry.
 *
 * Add one entry here to:
 *   1. Auto-upsert a DB row (with editable SEO fields) on next app start
 *   2. Wire the route in [slug]/page.tsx
 *
 * Never edit [slug]/page.tsx, types.ts, or default-content.json for custom pages.
 */
import type { SeoFields } from '@/features/cms/types';

export type CustomPageEntry = {
  id: string;
  slug: string;
  title: string;
  navLabel: string;
  seo: Omit<SeoFields, 'slug' | 'canonical'>;
  loadView: () => Promise<React.ComponentType>;
};

export const customPageRegistry: CustomPageEntry[] = [
  {
    id: 'flowraze',
    slug: 'flowraze',
    title: 'Flowraze',
    navLabel: 'Flowraze',
    seo: {
      metaTitle: 'Flowraze | Simple CRM for Growing Sales Teams',
      metaDescription:
        'Flowraze is a CRM for sales teams: lead management, a visual sales pipeline and WhatsApp follow-ups in one place. Free to try.',
      socialImage: '',
      noIndex: false,
      keywords: ['crm software', 'sales pipeline', 'lead management', 'flowraze'],
    },
    loadView: () =>
      import('@/components/pages/FlowrazePageView').then((m) => m.FlowrazePageView),
  },
  {
    id: 'atelier',
    slug: 'atelier',
    title: 'Vanaila Studio',
    navLabel: 'Vanaila Studio',
    seo: {
      metaTitle: 'Vanaila Studio | Free PDF, CV and document tools online',
      metaDescription:
        'Vanaila Studio puts document, CV, PDF, image, OCR and social post tools in one browser tab. Free to use, nothing to install, no account needed to begin.',
      socialImage: '/atelier/atelier-home.png',
      noIndex: false,
      keywords: ['vanaila studio', 'atelier', 'browser tools', 'pdf tools', 'online ocr', 'document studio', 'cv builder'],
    },
    loadView: () =>
      import('@/components/pages/AtelierPageView').then((m) => m.AtelierPageView),
  },
  {
    id: 'lms',
    slug: 'lms',
    title: 'Vanaila LMS',
    navLabel: 'Vanaila LMS',
    seo: {
      metaTitle: 'Vanaila LMS | Online Learning and Academy Platform',
      metaDescription:
        'Run online courses with video lessons, quizzes and certificates on your own learning platform. Live at briliamind.asia, from IDR 5 million, lifetime.',
      socialImage: '/lms/lms-live.jpg',
      noIndex: false,
      keywords: ['vanaila lms', 'learning management system', 'online academy', 'course platform', 'edtech indonesia'],
    },
    loadView: () =>
      import('@/components/pages/LmsPageView').then((m) => m.LmsPageView),
  },
  {
    id: 'muzikplayer',
    slug: 'muzikplayer',
    title: 'MuzikPlayer',
    navLabel: 'MuzikPlayer',
    seo: {
      metaTitle: 'MuzikPlayer | Bit-Perfect Music Player for Linux',
      metaDescription:
        'Free, open source music player for Linux. Plays your FLAC, DSD and MP3 files at original quality, with synced lyrics that scroll along.',
      socialImage: '/muzikplayer/muzikplayer-hero.png',
      noIndex: false,
      keywords: ['muzikplayer', 'linux audio player', 'pipewire direct', 'compose desktop', 'hi-fi music player', 'flac player', 'bit-perfect audio'],
    },
    loadView: () =>
      import('@/components/pages/MuzikPlayerPageView').then((m) => m.MuzikPlayerPageView),
  },
];

export const customPageIds = customPageRegistry.map((e) => e.id);
