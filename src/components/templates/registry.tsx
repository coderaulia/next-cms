import type { ComponentType } from 'react';
import { HtmlTemplateViewer } from './HtmlTemplateViewer';

export type TemplateMetadata = {
  slug: string;
  name: string;
  category: string;
  description: string;
  tags: string[];
  previewImage?: string;
};

export type TemplateEntry = TemplateMetadata & {
  component?: ComponentType;
};

const MaritimCorp = () => (
  <HtmlTemplateViewer src="/templates-static/maritim-corp.html" title="Maritim Corp" />
);

const Vela = () => (
  <HtmlTemplateViewer src="/templates-static/vela.html" title="Vela" />
);

const KantorHukum = () => (
  <HtmlTemplateViewer src="/templates-static/kantor-hukum.html" title="Kantor Hukum" />
);

const Dcosta = () => (
  <HtmlTemplateViewer src="/templates-static/dcosta.html" title="D'costa" />
);

const AuraProperty = () => (
  <HtmlTemplateViewer src="/templates-static/aura-property.html" title="AURA. Property" />
);

const Javanesa = () => (
  <HtmlTemplateViewer src="/templates-static/javanesa.html" title="Javanesa." />
);

const BdoClth = () => (
  <HtmlTemplateViewer src="/templates-static/bdo-clth.html" title="BDO.CLTH" />
);

const PoBusBahariAlam = () => (
  <HtmlTemplateViewer src="/templates-static/po-bus-bahari-alam.html" title="PO Bus Bahari Alam" />
);

const NusaJayaHeritage = () => (
  <HtmlTemplateViewer src="/templates-static/nusa-jaya-heritage.html" title="Nusa Jaya Heritage" />
);

const NusaJayaModern = () => (
  <HtmlTemplateViewer src="/templates-static/nusa-jaya-modern.html" title="Nusa Jaya Modern" />
);

const BudiMobil = () => (
  <HtmlTemplateViewer src="/templates-static/budi-mobil.html" title="Budi Mobil Shop" />
);

const TokoMeubelRahayu = () => (
  <HtmlTemplateViewer src="/templates-static/toko-meubel-rahayu.html" title="Toko Meubel Rahayu" />
);

const SinarAgenTravel = () => (
  <HtmlTemplateViewer src="/templates-static/sinar-agen-travel.html" title="Sinar Agen Travel" />
);

const CateringMamaFadil = () => (
  <HtmlTemplateViewer src="/templates-static/catering-mama-fadil.html" title="Catering Mama Fadil" />
);

/** Landing-page templates generated from docs/marketing/landing (single-file HTML in /templates-static). */
const staticTemplate = (src: string, title: string) =>
  function StaticTemplate() {
    return <HtmlTemplateViewer src={src} title={title} />;
  };

// Newest templates first: the /templates page lists entries in this order.
export const templateRegistry: TemplateEntry[] = [
  {
    slug: 'rawat-bulu',
    previewImage: '/templates-static/previews/rawat-bulu.jpg',
    name: 'Rawat Bulu',
    category: 'Pet Care',
    description:
      "Vet clinic organised by the pet's age. Illustrated life-stage hero, care calendar built from the birth month, price list per age, opening hours and emergency signs.",
    tags: ['vet', 'pets', 'green', 'calendar'],
    component: staticTemplate('/templates-static/rawat-bulu.html', 'Rawat Bulu'),
  },
  {
    slug: 'beres-rumah',
    previewImage: '/templates-static/previews/beres-rumah.jpg',
    name: 'Beres Rumah',
    category: 'Home Services',
    description:
      'Home repair service where the price list is the page. Tap jobs to build a receipt with a live total, pick a visit slot, 30-day guarantee and WhatsApp order.',
    tags: ['repair', 'home', 'price-list', 'yellow'],
    component: staticTemplate('/templates-static/beres-rumah.html', 'Beres Rumah'),
  },
  {
    slug: 'paham-dulu',
    previewImage: '/templates-static/previews/paham-dulu.jpg',
    name: 'Paham Dulu',
    category: 'Education',
    description:
      'Small-class tutoring centre. Opens with a real maths problem and explains every answer, plus parent report, program fees and a bookable class timetable.',
    tags: ['tutoring', 'school', 'timetable', 'crimson'],
    component: staticTemplate('/templates-static/paham-dulu.html', 'Paham Dulu'),
  },
  {
    slug: 'lumen-studio',
    previewImage: '/templates-static/previews/lumen-studio.jpg',
    name: 'Lumen',
    category: 'Interior Design',
    description:
      'Interior design studio. Large serif headline, arched hero, project gallery with filters, service packages, 4-step process and a brief form.',
    tags: ['interior', 'studio', 'serif', 'terracotta'],
    component: staticTemplate('/templates-static/lumen-studio.html', 'Lumen'),
  },
  {
    slug: 'distro-kota',
    previewImage: '/templates-static/previews/distro-kota.jpg',
    name: 'DISTRO KOTA',
    category: 'Streetwear',
    description:
      'Local streetwear store. Outlined mega headline, live marquee, product grid with category tabs, size-ready order form.',
    tags: ['streetwear', 'fashion', 'bold'],
    component: staticTemplate('/templates-static/distro-kota.html', 'DISTRO KOTA'),
  },
  {
    slug: 'dapur-bunda',
    previewImage: '/templates-static/previews/dapur-bunda.jpg',
    name: 'Dapur Bunda',
    category: 'Catering',
    description:
      'Home-style catering. Tumpeng hero, package pricing (nasi box, buffet, tumpeng), menu tabs, 3-step ordering and event request form.',
    tags: ['catering', 'food', 'orange'],
    component: staticTemplate('/templates-static/dapur-bunda.html', 'Dapur Bunda'),
  },
  {
    slug: 'rasa-nusantara',
    previewImage: '/templates-static/previews/rasa-nusantara.jpg',
    name: 'Rasa Nusantara',
    category: 'Restaurant',
    description:
      'Indonesian fine dining. Dark saffron palette, tasting-menu showcase by course, chef story, private dining and table reservation form.',
    tags: ['restaurant', 'fine-dining', 'dark'],
    component: staticTemplate('/templates-static/rasa-nusantara.html', 'Rasa Nusantara'),
  },
  {
    slug: 'firma-hukum',
    previewImage: '/templates-static/previews/firma-hukum.jpg',
    name: 'Wibisono & Rekan',
    category: 'Law Firm',
    description:
      'Modern law firm in navy and gold. Practice-area list with consultation buttons, firm story with counters, process steps and consultation form.',
    tags: ['law', 'corporate', 'navy', 'gold'],
    component: staticTemplate('/templates-static/firma-hukum.html', 'Wibisono & Rekan'),
  },
  {
    slug: 'hotel-arunika',
    previewImage: '/templates-static/previews/hotel-arunika.jpg',
    name: 'ARUNIKA',
    category: 'Hospitality',
    description:
      'Boutique resort. Full-bleed sunset hero with a working availability bar, room and villa showcase, amenities grid and reservation form.',
    tags: ['hotel', 'resort', 'luxury', 'dark'],
    component: staticTemplate('/templates-static/hotel-arunika.html', 'ARUNIKA'),
  },
  {
    slug: 'semesta-yoga',
    previewImage: '/templates-static/previews/semesta-yoga.jpg',
    name: 'semesta.yoga',
    category: 'Wellness',
    description:
      'Yoga and meditation studio. Pastel gradient hero, class schedule tabs, class packages, instructor story and first-class booking form.',
    tags: ['yoga', 'wellness', 'pastel'],
    component: staticTemplate('/templates-static/semesta-yoga.html', 'semesta.yoga'),
  },
  {
    slug: 'bumi-skincare',
    previewImage: '/templates-static/previews/bumi-skincare.jpg',
    name: 'bumi',
    category: 'E-commerce',
    description:
      'Natural skincare brand. Arched product hero, product tabs with add-to-order, 3-step routine, brand story and skin-consultation form.',
    tags: ['skincare', 'organic', 'green'],
    component: staticTemplate('/templates-static/bumi-skincare.html', 'bumi'),
  },
  {
    slug: 'bengkel-maju',
    previewImage: '/templates-static/previews/bengkel-maju.jpg',
    name: 'Bengkel Maju',
    category: 'Automotive',
    description:
      'Car workshop with transparent pricing. Booking form in the hero, service price tabs, guarantees, 4-step service flow and booking form.',
    tags: ['automotive', 'workshop', 'dark', 'orange'],
    component: staticTemplate('/templates-static/bengkel-maju.html', 'Bengkel Maju'),
  },
  {
    slug: 'iron-fit',
    previewImage: '/templates-static/previews/iron-fit.jpg',
    name: 'IRONFIT',
    category: 'Fitness',
    description:
      '24-hour gym. Neon-lime hero with a dumbbell, class tabs, bento facilities, monthly/yearly pricing toggle and free-trial form.',
    tags: ['gym', 'fitness', 'bold', 'lime'],
    component: staticTemplate('/templates-static/iron-fit.html', 'IRONFIT'),
  },
  {
    slug: 'senyum-klinik',
    previewImage: '/templates-static/previews/senyum-klinik.jpg',
    name: 'Klinik Senyum',
    category: 'Healthcare',
    description:
      'Family dental clinic. Booking widget in the hero, service cards, transparent treatment packages, doctor story and appointment form.',
    tags: ['dental', 'clinic', 'teal'],
    component: staticTemplate('/templates-static/senyum-klinik.html', 'Klinik Senyum'),
  },
  {
    slug: 'roti-pagi',
    previewImage: '/templates-static/previews/roti-pagi.jpg',
    name: 'Roti Pagi',
    category: 'Cafe & Bakery',
    description:
      'Neighbourhood bakery. Playful tile hero, product tabs, hamper and gathering packages, pre-order steps and pre-order form.',
    tags: ['bakery', 'food', 'pink', 'yellow'],
    component: staticTemplate('/templates-static/roti-pagi.html', 'Roti Pagi'),
  },
  {
    slug: 'kopi-senja',
    previewImage: '/templates-static/previews/kopi-senja.jpg',
    name: 'Kopi Senja',
    category: 'Cafe & Bakery',
    description:
      'Coffee roastery and cafe. Terracotta hero with floating cards, menu tabs with order buttons, story with counters, reviews slider and order form.',
    tags: ['cafe', 'coffee', 'warm'],
    component: staticTemplate('/templates-static/kopi-senja.html', 'Kopi Senja'),
  },
  {
    slug: 'maritim-corp',
    previewImage: '/templates-static/previews/maritim-corp.jpg',
    name: 'Maritim Corp',
    category: 'Corporate',
    description:
      'Professional consulting & advisory firm. Animated wave hero, navy palette, services grid, stats counter, testimonial carousel.',
    tags: ['consulting', 'corporate', 'navy'],
    component: MaritimCorp,
  },
  {
    slug: 'vela',
    previewImage: '/templates-static/previews/vela.jpg',
    name: 'Vela',
    category: 'SaaS',
    description:
      'Modern workspace platform landing page. Dashboard hero mockup, feature cards, 3-tier pricing table with toggle, testimonials.',
    tags: ['saas', 'startup', 'violet'],
    component: Vela,
  },
  {
    slug: 'kantor-hukum',
    previewImage: '/templates-static/previews/kantor-hukum.jpg',
    name: 'Kantor Hukum',
    category: 'Law Firm',
    description:
      'Indonesian law firm in serif + dark navy. Practice area grid, attorney profiles, stats band, bilingual nav tweaks.',
    tags: ['law', 'corporate', 'gold'],
    component: KantorHukum,
  },
  {
    slug: 'dcosta',
    previewImage: '/templates-static/previews/dcosta.jpg',
    name: "D'costa",
    category: 'FMCG',
    description:
      'Beauty & personal care brand. Vibrant gradient hero, product category cards, sustainability section, distribution breakdown.',
    tags: ['beauty', 'fmcg', 'colorful'],
    component: Dcosta,
  },
  {
    slug: 'aura-property',
    previewImage: '/templates-static/previews/aura-property.jpg',
    name: 'AURA.',
    category: 'Real Estate',
    description:
      'Luxury property showcase. Full-screen hero with gold accent, architectural spotlight grid, dark/light mode, elegant Playfair Display typography.',
    tags: ['luxury', 'property', 'gold'],
    component: AuraProperty,
  },
  {
    slug: 'javanesa',
    previewImage: '/templates-static/previews/javanesa.jpg',
    name: 'Javanesa.',
    category: 'E-commerce',
    description:
      'Javanese organic skincare brand. Earthy green palette, organic shapes, product grid, hero with illustrated botanicals.',
    tags: ['skincare', 'organic', 'green'],
    component: Javanesa,
  },
  {
    slug: 'bdo-clth',
    previewImage: '/templates-static/previews/bdo-clth.jpg',
    name: 'BDO.CLTH',
    category: 'Streetwear',
    description:
      'Bandung streetwear apparel. Bold Inter + Oswald type, horizontal scroll product strip, dark hero, testimonials, local brand vibes.',
    tags: ['fashion', 'streetwear', 'local'],
    component: BdoClth,
  },
  {
    slug: 'po-bus-bahari-alam',
    previewImage: '/templates-static/previews/po-bus-bahari-alam.png',
    name: 'PO Bus Bahari Alam',
    category: 'Transportation',
    description:
      'Executive bus transportation service. Animated hero with route highlights, fleet showcase, ticket booking CTA, Plus Jakarta Sans + Work Sans typography.',
    tags: ['transportation', 'travel', 'blue'],
    component: PoBusBahariAlam,
  },
  {
    slug: 'nusa-jaya-heritage',
    previewImage: '/templates-static/previews/nusa-jaya-heritage.png',
    name: 'Nusa Jaya Heritage',
    category: 'Restaurant',
    description:
      'Heritage Indonesian fine dining. EB Garamond serif headlines, gold accent palette, dark refined aesthetic, menu showcase and reservation flow.',
    tags: ['restaurant', 'fine-dining', 'gold'],
    component: NusaJayaHeritage,
  },
  {
    slug: 'nusa-jaya-modern',
    previewImage: '/templates-static/previews/nusa-jaya-modern.png',
    name: 'Nusa Jaya Modern',
    category: 'Restaurant',
    description:
      'Modern Nusantara dining. Animated slide-up hero, vertical progress bar, warm amber accents, EB Garamond + Plus Jakarta Sans pairing.',
    tags: ['restaurant', 'modern', 'amber'],
    component: NusaJayaModern,
  },
  {
    slug: 'budi-mobil',
    previewImage: '/templates-static/previews/budi-mobil.png',
    name: 'Budi Mobil Shop',
    category: 'Automotive',
    description:
      'Modern automotive workshop. Bold Montserrat + JetBrains Mono, dark mechanical hero, services grid, red accent CTA, trust-badge section.',
    tags: ['automotive', 'workshop', 'dark'],
    component: BudiMobil,
  },
  {
    slug: 'toko-meubel-rahayu',
    previewImage: '/templates-static/previews/toko-meubel-rahayu.png',
    name: 'Toko Meubel Rahayu',
    category: 'Furniture',
    description:
      'Jakarta heritage furniture store. Source Serif 4 + Work Sans, warm walnut palette, editorial product grid, generous whitespace, Heritage Modernist design system.',
    tags: ['furniture', 'e-commerce', 'walnut'],
    component: TokoMeubelRahayu,
  },
  {
    slug: 'sinar-agen-travel',
    previewImage: '/templates-static/previews/sinar-agen-travel.png',
    name: 'Sinar Agen Travel',
    category: 'Travel Agency',
    description:
      'Adventure travel agency. Bold orange primary, destination cards, package pricing, Plus Jakarta Sans + Work Sans, energetic hero with search widget.',
    tags: ['travel', 'adventure', 'orange'],
    component: SinarAgenTravel,
  },
  {
    slug: 'catering-mama-fadil',
    previewImage: '/templates-static/previews/catering-mama-fadil.png',
    name: 'Catering Mama Fadil',
    category: 'Catering',
    description:
      "Bogor home catering service. Warm coral palette, Literata + Be Vietnam Pro, menu gallery, testimonials, WhatsApp order CTA, home-cooked tradition story.",
    tags: ['catering', 'food', 'coral'],
    component: CateringMamaFadil,
  },
];

export function getTemplate(slug: string): TemplateEntry | null {
  return templateRegistry.find((t) => t.slug === slug) ?? null;
}

export function getAllTemplates(): TemplateEntry[] {
  return templateRegistry;
}

export function getTemplateMetadata(slug: string): TemplateMetadata | null {
  const entry = templateRegistry.find((t) => t.slug === slug);
  if (!entry) return null;
  const { component: _, ...meta } = entry;
  return meta;
}

export function getAllTemplateMetadata(): TemplateMetadata[] {
  return templateRegistry.map(({ component: _, ...meta }) => meta);
}
