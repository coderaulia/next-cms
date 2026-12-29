import type { ComponentType } from 'react';
import { HtmlTemplateViewer } from './HtmlTemplateViewer';

/** Filters on /templates, in this order. */
export const templateGroups = [
  'Food and drink',
  'Shops and brands',
  'Companies and law',
  'Jobs and hiring',
  'Health and fitness',
  'Travel and hotels',
  'Automotive',
  'Homes and property',
  'Schools and courses',
  'AI and apps',
  'Mobile apps'
] as const;

export type TemplateMetadata = {
  slug: string;
  name: string;
  category: string;
  /** The kind of business, as shown next to the name. */
  trade: string;
  group: (typeof templateGroups)[number];
  description: string;
  tags: string[];
  /** 16:10 picture of the design. */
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
    slug: 'arungi',
    previewImage: '/templates-static/previews/arungi.jpg',
    name: 'Arungi',
    category: 'Logistics',
    trade: 'Freight forwarder',
    group: 'Companies and law',
    description: 'Choose two ports to see the route, the days and the price by sea and by air. In English.',
    tags: ['logistics', 'corporate', 'map', 'blue'],
    component: staticTemplate('/templates-static/arungi.html', 'Arungi'),
  },
  {
    slug: 'selasar',
    previewImage: '/templates-static/previews/selasar.jpg',
    name: 'Selasar',
    category: 'Facility services',
    trade: 'Building services company',
    group: 'Companies and law',
    description: 'Drag the clock to see who is at work on each floor, then estimate the monthly cost. In Indonesian and English.',
    tags: ['services', 'corporate', 'calculator', 'teal'],
    component: staticTemplate('/templates-static/selasar.html', 'Selasar'),
  },
  {
    slug: 'ruang-periksa',
    previewImage: '/templates-static/previews/ruang-periksa.jpg',
    name: 'Ruang Periksa',
    category: 'Healthcare',
    trade: 'Medical check-up clinic',
    group: 'Health and fitness',
    description: 'Search a test or a complaint, get a package by age, and see what each result means.',
    tags: ['clinic', 'healthcare', 'search', 'light'],
    component: staticTemplate('/templates-static/ruang-periksa.html', 'Ruang Periksa'),
  },
  {
    slug: 'atap-surya',
    previewImage: '/templates-static/previews/atap-surya.jpg',
    name: 'Atap Surya',
    category: 'Energy',
    trade: 'Solar panels for factories',
    group: 'Companies and law',
    description: 'Set the electricity bill and see the savings, the number of panels and the payback time.',
    tags: ['energy', 'industrial', 'calculator', 'yellow'],
    component: staticTemplate('/templates-static/atap-surya.html', 'Atap Surya'),
  },
  {
    slug: 'dcosta',
    previewImage: '/templates-static/previews/dcosta.jpg',
    name: "D'costa",
    category: 'FMCG',
    trade: 'Body care brand',
    group: 'Shops and brands',
    description: 'A product range on the shelf, carton orders for shops with the profit, and a delivery map.',
    tags: ['beauty', 'fmcg', 'wholesale', 'burgundy'],
    component: staticTemplate('/templates-static/dcosta.html', "D'costa"),
  },
  {
    slug: 'firma-hukum',
    previewImage: '/templates-static/previews/firma-hukum.jpg',
    name: 'Wibisono & Rekan',
    category: 'Law Firm',
    trade: 'Law firm',
    group: 'Companies and law',
    description: 'Say what you need in one sentence and get the first steps, the papers to bring and an appointment.',
    tags: ['law', 'corporate', 'navy', 'serif'],
    component: staticTemplate('/templates-static/firma-hukum.html', 'Wibisono & Rekan'),
  },
  {
    slug: 'cuci-kilat',
    previewImage: '/templates-static/previews/cuci-kilat.jpg',
    name: 'Cuci Kilat',
    category: 'Laundry',
    trade: 'Laundry app',
    group: 'Mobile apps',
    description: 'Turn the dial on the machine and follow an order from wash to parcel.',
    tags: ['laundry', 'tracking', 'blue', 'playful'],
    component: staticTemplate('/templates-static/cuci-kilat.html', 'Cuci Kilat'),
  },
  {
    slug: 'rute-sales',
    previewImage: '/templates-static/previews/rute-sales.jpg',
    name: 'Rute',
    category: 'Field team',
    trade: 'Field sales app',
    group: 'Mobile apps',
    description: 'Visit shops along a road and keep saving orders without a signal.',
    tags: ['offline', 'sales team', 'route', 'green'],
    component: staticTemplate('/templates-static/rute-sales.html', 'Rute'),
  },
  {
    slug: 'giliran',
    previewImage: '/templates-static/previews/giliran.jpg',
    name: 'Giliran',
    category: 'Healthcare',
    trade: 'Clinic queue app',
    group: 'Mobile apps',
    description: 'Pull a paper queue ticket and see when it is time to leave home.',
    tags: ['clinic', 'queue', 'warm', 'illustrated'],
    component: staticTemplate('/templates-static/giliran.html', 'Giliran'),
  },
  {
    slug: 'tegak-karya',
    previewImage: '/templates-static/previews/tegak-karya.jpg',
    name: 'Tegak Karya',
    category: 'Construction',
    trade: 'House contractor',
    group: 'Homes and property',
    description: 'Set the house size and quality, then see what each part costs.',
    tags: ['contractor', 'construction', 'calculator', 'orange'],
    component: staticTemplate('/templates-static/tegak-karya.html', 'Tegak Karya'),
  },
  {
    slug: 'lintas-rent',
    previewImage: '/templates-static/previews/lintas-rent.jpg',
    name: 'Lintas Rent',
    category: 'Car Rental',
    trade: 'Car rental',
    group: 'Automotive',
    description: 'Pick the dates and see the full price for every car at once.',
    tags: ['car rental', 'transportation', 'booking', 'blue'],
    component: staticTemplate('/templates-static/lintas-rent.html', 'Lintas Rent'),
  },
  {
    slug: 'masuk-senin',
    previewImage: '/templates-static/previews/masuk-senin.jpg',
    name: 'Masuk Senin',
    category: 'Job board',
    trade: 'Job search platform',
    group: 'Jobs and hiring',
    description: 'Compare pay on one salary scale, apply with a prefilled form, and track applicants on a board.',
    tags: ['jobs', 'job board', 'platform', 'interactive'],
    component: staticTemplate('/templates-static/masuk-senin.html', 'Masuk Senin'),
  },
  {
    slug: 'adiwara',
    previewImage: '/templates-static/previews/adiwara.jpg',
    name: 'Adiwara',
    category: 'Recruitment',
    trade: 'Headhunting firm',
    group: 'Jobs and hiring',
    description: 'Executive search firm. Select the seat to be filled and post the position, in confidence if needed.',
    tags: ['headhunting', 'recruitment', 'corporate', 'interactive'],
    component: staticTemplate('/templates-static/adiwara.html', 'Adiwara'),
  },
  {
    slug: 'jadi',
    previewImage: '/templates-static/previews/jadi.jpg',
    name: 'Jadi',
    category: 'AI tool',
    trade: 'AI assistant',
    group: 'AI and apps',
    description: 'Type anything and thousands of 3D bricks fly in and build it.',
    tags: ['ai', '3d', 'playful', 'interactive'],
    component: staticTemplate('/templates-static/jadi.html', 'Jadi'),
  },
  {
    slug: 'kenapa',
    previewImage: '/templates-static/previews/kenapa.jpg',
    name: 'Kenapa',
    category: 'AI tool',
    trade: 'AI question app',
    group: 'AI and apps',
    description: 'One endless zoom: a child, an eye, the moon, the Earth, and back again.',
    tags: ['ai', 'illustration', 'storytelling', 'scroll'],
    component: staticTemplate('/templates-static/kenapa.html', 'Kenapa'),
  },
  {
    slug: 'satu-seragam',
    previewImage: '/templates-static/previews/satu-seragam.jpg',
    name: 'Satu Seragam',
    category: 'Apparel',
    trade: 'Uniform maker',
    group: 'Shops and brands',
    description: 'Try a logo on the shirt and see the price for each piece.',
    tags: ['uniform', 'apparel', 'configurator', 'pink'],
    component: staticTemplate('/templates-static/satu-seragam.html', 'Satu Seragam'),
  },
  {
    slug: 'semalam',
    previewImage: '/templates-static/previews/semalam.jpg',
    name: 'Semalam',
    category: 'Outdoor',
    trade: 'Campsite',
    group: 'Travel and hotels',
    description: 'One night at the camp from dusk to sunrise, and booking by moon phase.',
    tags: ['camping', 'nature', 'storytelling', 'night'],
    component: staticTemplate('/templates-static/semalam.html', 'Semalam'),
  },
  {
    slug: 'pagi-panen',
    previewImage: '/templates-static/previews/pagi-panen.jpg',
    name: 'Pagi Panen',
    category: 'Fresh food',
    trade: 'Vegetable order app',
    group: 'Mobile apps',
    description: 'Pull vegetables out of the soil and get them at the door by morning.',
    tags: ['vegetables', 'delivery', 'illustrated', 'ordering'],
    component: staticTemplate('/templates-static/pagi-panen.html', 'Pagi Panen'),
  },
  {
    slug: 'buku-penghubung',
    previewImage: '/templates-static/previews/buku-penghubung.jpg',
    name: 'Buku Penghubung',
    category: 'Education',
    trade: 'Kindergarten app',
    group: 'Mobile apps',
    description: 'Turn the pages of a paper pop-up book to see a child’s day.',
    tags: ['school', 'parents', 'paper', '3d'],
    component: staticTemplate('/templates-static/buku-penghubung.html', 'Buku Penghubung'),
  },
  {
    slug: 'potong-rapi',
    previewImage: '/templates-static/previews/potong-rapi.jpg',
    name: 'Potong Rapi',
    category: 'Barbershop',
    trade: 'Barbershop app',
    group: 'Mobile apps',
    description: 'Drag the clipper to try a cut, then book the chair and time.',
    tags: ['barber', 'booking', 'poster', 'red'],
    component: staticTemplate('/templates-static/potong-rapi.html', 'Potong Rapi'),
  },
  {
    slug: 'putar',
    previewImage: '/templates-static/previews/putar.jpg',
    name: 'Putar',
    category: 'Classes & Workshops',
    trade: 'Pottery studio',
    group: 'Schools and courses',
    description: 'Shape a pot on the wheel, then get a class that fits.',
    tags: ['pottery', 'class', '3d', 'craft'],
    component: staticTemplate('/templates-static/putar.html', 'Putar'),
  },
  {
    slug: 'rak-miring',
    previewImage: '/templates-static/previews/rak-miring.jpg',
    name: 'Rak Miring',
    category: 'Bookstore',
    trade: 'Bookshop',
    group: 'Shops and brands',
    description: 'A crooked shelf where every book opens to a page about the shop.',
    tags: ['books', 'shop', 'interactive', 'serif'],
    component: staticTemplate('/templates-static/rak-miring.html', 'Rak Miring'),
  },
  {
    slug: 'rawat-bulu',
    previewImage: '/templates-static/previews/rawat-bulu.jpg',
    name: 'Rawat Bulu',
    category: 'Pet Care',
    trade: 'Vet clinic',
    group: 'Health and fitness',
    description: 'Prices by the pet’s age, a care calendar and opening hours.',
    tags: ['vet', 'pets', 'green', 'calendar'],
    component: staticTemplate('/templates-static/rawat-bulu.html', 'Rawat Bulu'),
  },
  {
    slug: 'beres-rumah',
    previewImage: '/templates-static/previews/beres-rumah.jpg',
    name: 'Beres Rumah',
    category: 'Home Services',
    trade: 'Home repair',
    group: 'Homes and property',
    description: 'Tap jobs to build a price list, then pick a visit time.',
    tags: ['repair', 'home', 'price-list', 'yellow'],
    component: staticTemplate('/templates-static/beres-rumah.html', 'Beres Rumah'),
  },
  {
    slug: 'paham-dulu',
    previewImage: '/templates-static/previews/paham-dulu.jpg',
    name: 'Paham Dulu',
    category: 'Education',
    trade: 'Tutoring',
    group: 'Schools and courses',
    description: 'A sample lesson, class fees and a timetable to book from.',
    tags: ['tutoring', 'school', 'timetable', 'crimson'],
    component: staticTemplate('/templates-static/paham-dulu.html', 'Paham Dulu'),
  },
  {
    slug: 'lumen-studio',
    previewImage: '/templates-static/previews/lumen-studio.jpg',
    name: 'Lumen',
    category: 'Interior Design',
    trade: 'Interior design',
    group: 'Homes and property',
    description: 'Project gallery, service packages and a form for the design brief.',
    tags: ['interior', 'studio', 'serif', 'terracotta'],
    component: staticTemplate('/templates-static/lumen-studio.html', 'Lumen'),
  },
  {
    slug: 'distro-kota',
    previewImage: '/templates-static/previews/distro-kota.jpg',
    name: 'Distro Kota',
    category: 'Streetwear',
    trade: 'Clothing',
    group: 'Shops and brands',
    description: 'Products by category and an order form that asks for the size.',
    tags: ['streetwear', 'fashion', 'bold'],
    component: staticTemplate('/templates-static/distro-kota.html', 'DISTRO KOTA'),
  },
  {
    slug: 'dapur-bunda',
    previewImage: '/templates-static/previews/dapur-bunda.jpg',
    name: 'Dapur Bunda',
    category: 'Catering',
    trade: 'Catering',
    group: 'Food and drink',
    description: 'Package prices, a menu in tabs and a form for event requests.',
    tags: ['catering', 'food', 'orange'],
    component: staticTemplate('/templates-static/dapur-bunda.html', 'Dapur Bunda'),
  },
  {
    slug: 'rasa-nusantara',
    previewImage: '/templates-static/previews/rasa-nusantara.jpg',
    name: 'Rasa Nusantara',
    category: 'Restaurant',
    trade: 'Restaurant',
    group: 'Food and drink',
    description: 'The tasting menu by course, private dining and table booking.',
    tags: ['restaurant', 'fine-dining', 'dark'],
    component: staticTemplate('/templates-static/rasa-nusantara.html', 'Rasa Nusantara'),
  },
  {
    slug: 'hotel-arunika',
    previewImage: '/templates-static/previews/hotel-arunika.jpg',
    name: 'Arunika',
    category: 'Hospitality',
    trade: 'Resort',
    group: 'Travel and hotels',
    description: 'Rooms and villas, a date picker up front and a reservation form.',
    tags: ['hotel', 'resort', 'luxury', 'dark'],
    component: staticTemplate('/templates-static/hotel-arunika.html', 'ARUNIKA'),
  },
  {
    slug: 'semesta-yoga',
    previewImage: '/templates-static/previews/semesta-yoga.jpg',
    name: 'semesta.yoga',
    category: 'Wellness',
    trade: 'Yoga studio',
    group: 'Health and fitness',
    description: 'Class schedule, class packages and a form to book a first class.',
    tags: ['yoga', 'wellness', 'pastel'],
    component: staticTemplate('/templates-static/semesta-yoga.html', 'semesta.yoga'),
  },
  {
    slug: 'bumi-skincare',
    previewImage: '/templates-static/previews/bumi-skincare.jpg',
    name: 'bumi',
    category: 'E-commerce',
    trade: 'Skincare',
    group: 'Shops and brands',
    description: 'Products in tabs, a three-step routine and a consultation form.',
    tags: ['skincare', 'organic', 'green'],
    component: staticTemplate('/templates-static/bumi-skincare.html', 'bumi'),
  },
  {
    slug: 'bengkel-maju',
    previewImage: '/templates-static/previews/bengkel-maju.jpg',
    name: 'Bengkel Maju',
    category: 'Automotive',
    trade: 'Car workshop',
    group: 'Automotive',
    description: 'Service prices in tabs and a booking form right at the top.',
    tags: ['automotive', 'workshop', 'dark', 'orange'],
    component: staticTemplate('/templates-static/bengkel-maju.html', 'Bengkel Maju'),
  },
  {
    slug: 'iron-fit',
    previewImage: '/templates-static/previews/iron-fit.jpg',
    name: 'Ironfit',
    category: 'Fitness',
    trade: 'Gym',
    group: 'Health and fitness',
    description: 'Class list, membership prices by month or year and a free trial form.',
    tags: ['gym', 'fitness', 'bold', 'lime'],
    component: staticTemplate('/templates-static/iron-fit.html', 'IRONFIT'),
  },
  {
    slug: 'senyum-klinik',
    previewImage: '/templates-static/previews/senyum-klinik.jpg',
    name: 'Klinik Senyum',
    category: 'Healthcare',
    trade: 'Dental clinic',
    group: 'Health and fitness',
    description: 'Treatments, package prices, the doctors and booking up front.',
    tags: ['dental', 'clinic', 'teal'],
    component: staticTemplate('/templates-static/senyum-klinik.html', 'Klinik Senyum'),
  },
  {
    slug: 'roti-pagi',
    previewImage: '/templates-static/previews/roti-pagi.jpg',
    name: 'Roti Pagi',
    category: 'Cafe & Bakery',
    trade: 'Bakery',
    group: 'Food and drink',
    description: 'Products in tabs, hampers for events and a pre-order form.',
    tags: ['bakery', 'food', 'pink', 'yellow'],
    component: staticTemplate('/templates-static/roti-pagi.html', 'Roti Pagi'),
  },
  {
    slug: 'kopi-senja',
    previewImage: '/templates-static/previews/kopi-senja.jpg',
    name: 'Kopi Senja',
    category: 'Cafe & Bakery',
    trade: 'Coffee roastery',
    group: 'Food and drink',
    description: 'The menu in tabs, the story behind the beans and an order form.',
    tags: ['cafe', 'coffee', 'warm'],
    component: staticTemplate('/templates-static/kopi-senja.html', 'Kopi Senja'),
  },
  {
    slug: 'maritim-corp',
    previewImage: '/templates-static/previews/maritim-corp.jpg',
    name: 'Maritim Corp',
    category: 'Corporate',
    trade: 'Consulting',
    group: 'Companies and law',
    description: 'A sea chart where the ship finds a safe route to each service.',
    tags: ['consulting', 'maritime', 'map', 'interactive'],
    component: MaritimCorp,
  },
  {
    slug: 'vela',
    previewImage: '/templates-static/previews/vela.jpg',
    name: 'Vela',
    category: 'SaaS',
    trade: 'Software',
    group: 'Companies and law',
    description: 'The product shown up front, its features and a table of price plans.',
    tags: ['saas', 'startup', 'violet'],
    component: Vela,
  },
  {
    slug: 'kantor-hukum',
    previewImage: '/templates-static/previews/kantor-hukum.jpg',
    name: 'Kantor Hukum',
    category: 'Law Firm',
    trade: 'Law firm',
    group: 'Companies and law',
    description: 'Falling dominoes show how a legal problem grows and what stopping it costs.',
    tags: ['law', 'dominoes', '3d', 'interactive'],
    component: KantorHukum,
  },
  {
    slug: 'aura-property',
    previewImage: '/templates-static/previews/aura-property.jpg',
    name: 'Aura',
    category: 'Real Estate',
    trade: 'Property',
    group: 'Homes and property',
    description: 'One large photo up front, then each home with its picture and price.',
    tags: ['luxury', 'property', 'gold'],
    component: AuraProperty,
  },
  {
    slug: 'javanesa',
    previewImage: '/templates-static/previews/javanesa.jpg',
    name: 'Javanesa',
    category: 'E-commerce',
    trade: 'Skincare',
    group: 'Shops and brands',
    description: 'Shopping by category, products with prices and the brand story.',
    tags: ['skincare', 'organic', 'green'],
    component: Javanesa,
  },
  {
    slug: 'bdo-clth',
    previewImage: '/templates-static/previews/bdo-clth.jpg',
    name: 'BDO.CLTH',
    category: 'Streetwear',
    trade: 'Clothing',
    group: 'Shops and brands',
    description: 'A new arrival up front, a row of trending items and customer reviews.',
    tags: ['fashion', 'streetwear', 'local'],
    component: BdoClth,
  },
  {
    slug: 'po-bus-bahari-alam',
    previewImage: '/templates-static/previews/po-bus-bahari-alam-card.jpg',
    name: 'PO Bus Bahari Alam',
    category: 'Transportation',
    trade: 'Bus travel',
    group: 'Travel and hotels',
    description: 'A live departure board, a seat map and a ticket that fills itself in.',
    tags: ['transportation', 'bus', 'booking', 'red'],
    component: PoBusBahariAlam,
  },
  {
    slug: 'nusa-jaya-heritage',
    previewImage: '/templates-static/previews/nusa-jaya-heritage-card.jpg',
    name: 'Nusa Jaya Heritage',
    category: 'Restaurant',
    trade: 'Restaurant',
    group: 'Food and drink',
    description: 'The story of the kitchen, a photo menu and private dining.',
    tags: ['restaurant', 'fine-dining', 'gold'],
    component: NusaJayaHeritage,
  },
  {
    slug: 'nusa-jaya-modern',
    previewImage: '/templates-static/previews/nusa-jaya-modern-card.jpg',
    name: 'Nusa Jaya Modern',
    category: 'Restaurant',
    trade: 'Restaurant',
    group: 'Food and drink',
    description: 'A dark look with large food photos, signature dishes and brunch.',
    tags: ['restaurant', 'modern', 'amber'],
    component: NusaJayaModern,
  },
  {
    slug: 'budi-mobil',
    previewImage: '/templates-static/previews/budi-mobil-card.jpg',
    name: 'Budi Mobil Shop',
    category: 'Automotive',
    trade: 'Car workshop',
    group: 'Automotive',
    description: 'Set the mileage and see which car parts are worn and what they cost.',
    tags: ['automotive', 'workshop', 'mileage', 'calculator'],
    component: BudiMobil,
  },
  {
    slug: 'toko-meubel-rahayu',
    previewImage: '/templates-static/previews/toko-meubel-rahayu-card.jpg',
    name: 'Toko Meubel Rahayu',
    category: 'Furniture',
    trade: 'Furniture',
    group: 'Shops and brands',
    description: 'Featured furniture with prices, the workshop story and the showroom.',
    tags: ['furniture', 'e-commerce', 'walnut'],
    component: TokoMeubelRahayu,
  },
  {
    slug: 'sinar-agen-travel',
    previewImage: '/templates-static/previews/sinar-agen-travel-card.jpg',
    name: 'Sinar Agen Travel',
    category: 'Travel Agency',
    trade: 'Travel agency',
    group: 'Travel and hotels',
    description: 'Trip search up front, tour packages with photos and a newsletter.',
    tags: ['travel', 'adventure', 'orange'],
    component: SinarAgenTravel,
  },
  {
    slug: 'catering-mama-fadil',
    previewImage: '/templates-static/previews/catering-mama-fadil-card.jpg',
    name: 'Catering Mama Fadil',
    category: 'Catering',
    trade: 'Catering',
    group: 'Food and drink',
    description: 'Event types, the family story and best-selling dishes with prices.',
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
