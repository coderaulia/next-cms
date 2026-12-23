import type { Tone } from '@/components/brand';

import { aiFeatureMillion, priceInMillions, productPrices, servicePricesMillion } from './offers';
import type { ServiceDetailPageId } from './site-profile';
import type { SpotlightSlug } from './spotlight';

// What the six service pages show around their CMS sections (hero, plan-*, why-*, lifecycle-*, cta).
// The Indonesian words are in src/content/servicePagesId.ts: change both together.

export type ServiceRelatedItem = {
  title: string;
  text: string;
  /** A price, or the words of the link. */
  note: string;
  priced?: boolean;
  href: string;
  image: string;
  alt: string;
  position: string;
};

export type ServicePageConfig = {
  /** Used in WhatsApp messages: "… plan (online shop)". */
  noun: string;
  message: string;
  tone: Tone;
  whyTone: Tone;
  stepsTone: Tone;
  heroImage?: { src: string; alt: string; position: string };
  /** Replaces the hero picture with something the visitor can try. */
  tool?: 'app-check' | 'email-name' | 'ai-tasks';
  plansHeading: string;
  plansIntro: string;
  /** Each answer lights up one CMS plan; it is hidden when that plan does not exist. */
  answers: Array<{ label: string; plan: string }>;
  quote?: boolean;
  /** What AI adds to features the tool already has: [feature, what AI does]. */
  helper?: { heading: string; lead: string; price: string; link: string; rows: Array<[string, string]> };
  relatedHeading: string;
  related: ServiceRelatedItem[];
  /** A link under the related cards. */
  relatedAll?: { label: string; href: string };
  /** Shows the five featured templates, starting with this one. */
  spotlight?: SpotlightSlug;
  faqHeading: string;
  faq: Array<{ question: string; answer: string }>;
};

const million = priceInMillions.en;

const startingPrice = {
  question: 'Is the starting price the final price?',
  answer: 'It is where the plan begins. We read what you need, then send one fixed quote before any work starts. You decide after that.'
};
const extras = {
  question: 'What if I need something that is not on the list?',
  answer: 'Tell us in the first message. We quote extra features separately, so you can keep them or drop them.'
};

const templateCard = (title: string, text: string, slug: string, preview = slug): ServiceRelatedItem => ({
  title,
  text,
  note: 'See this design',
  href: `/templates/${slug}`,
  image: `/templates-static/previews/${preview}.jpg`,
  alt: `${title} shop design`,
  position: 'top'
});

export const servicePages: Record<ServiceDetailPageId, ServicePageConfig> = {
  'service-website-development': {
    noun: 'website',
    message: 'Hi Vanaila, I want a quote for a business website.',
    tone: 'mango',
    whyTone: 'violet',
    stepsTone: 'sky',
    heroImage: { src: '/portfolio/maza.jpg', alt: 'Maza Adventure website, built by Vanaila', position: 'center 42%' },
    plansHeading: 'What should your website do first?',
    plansIntro: 'Pick one. The plan that fits lights up.',
    answers: [
      { label: 'Sell one offer', plan: 'plan-landing' },
      { label: 'Explain my company', plan: 'plan-1' },
      { label: 'Get found on Google', plan: 'plan-2' },
      { label: 'Something bigger', plan: 'plan-3' }
    ],
    quote: true,
    relatedHeading: 'See what we made for others.',
    related: [
      {
        title: 'Rumah Psikologi',
        text: 'A calm site for a psychology practice that shows people how to start a consultation.',
        note: 'See client work',
        href: '/portfolio/rumah-psikologi',
        image: '/portfolio/rumah-psikologi.jpg',
        alt: 'Rumah Psikologi website',
        position: 'center 72%'
      },
      {
        title: 'Greenretech',
        text: 'An online shop for wood pellets, made for export inquiries.',
        note: 'See client work',
        href: '/portfolio/greenretech',
        image: '/portfolio/Greenretech.jpg',
        alt: 'Greenretech website',
        position: 'center 55%'
      }
    ],
    spotlight: 'semalam',
    faqHeading: 'Before you ask for a quote.',
    faq: [
      startingPrice,
      {
        question: 'Can I start with one page and grow later?',
        answer: 'Yes. Start with a landing page. When you need more pages, we quote the next step.'
      },
      { question: 'Who owns it when it is done?', answer: 'You do, including the code.' }
    ]
  },
  'service-secure-online-shops': {
    noun: 'online shop',
    message: 'Hi Vanaila, I want a quote for an online shop.',
    tone: 'coral',
    whyTone: 'plum',
    stepsTone: 'mango',
    heroImage: { src: '/portfolio/Greenretech.jpg', alt: 'Greenretech online shop, built by Vanaila', position: 'center 60%' },
    plansHeading: 'Where is your shop today?',
    plansIntro: 'The price grows with the features you need. You see the full amount before we start.',
    answers: [
      { label: 'We are just starting', plan: 'plan-small-shop' },
      { label: 'We have up to 50 products', plan: 'plan-1' },
      { label: 'Payments and stock take too long', plan: 'plan-2' },
      { label: 'We sell to other businesses too', plan: 'plan-3' }
    ],
    relatedHeading: 'Find a look you like.',
    related: [
      templateCard('Satu Seragam', 'Shoppers see their own name on the shirt before they order.', 'satu-seragam'),
      templateCard('BDO.CLTH', 'Bold streetwear, big product photos.', 'bdo-clth'),
      templateCard('Toko Meubel Rahayu', 'Calm rooms and clear collections for furniture.', 'toko-meubel-rahayu', 'toko-meubel-rahayu-card')
    ],
    relatedAll: { label: 'See all designs', href: '/templates' },
    faqHeading: 'What shop owners ask us.',
    faq: [
      {
        question: 'What makes the price go up?',
        answer: 'Features do. Automatic payments, stock sync, loyalty or your own app all add work. You see the full price in a fixed quote before we begin.'
      },
      {
        question: 'I only have a few products. Is that enough?',
        answer: 'Yes. We build small shops too. Send us your product list and we will tell you what it needs.'
      },
      extras
    ]
  },
  'service-custom-business-tools': {
    noun: 'custom tool',
    message: 'Hi Vanaila, my team repeats this job by hand: ',
    tone: 'violet',
    whyTone: 'ink',
    stepsTone: 'mango',
    heroImage: { src: '/portfolio/hris/employees.jpeg', alt: 'Staff directory in an HR tool built by Vanaila', position: 'top left' },
    plansHeading: 'What eats your team’s week?',
    plansIntro: 'Pick the closest one. We start from there.',
    answers: [
      { label: 'One job we repeat by hand', plan: 'plan-1' },
      { label: 'Work spread across many files', plan: 'plan-2' },
      { label: 'Old software we can’t leave', plan: 'plan-3' }
    ],
    helper: {
      heading: 'Your tool, with a helping hand.',
      lead: 'The tool works without AI. Add it to the features where it saves your team time.',
      price: `From ${million(aiFeatureMillion)} per AI feature, on any plan`,
      link: 'Only need the AI? See AI for business',
      rows: [
        ['Dashboard', 'Explains what changed this week.'],
        ['Forms', 'Fills in the fields from a photo or PDF.'],
        ['Search', 'Finds records from a normal question.'],
        ['Approvals', 'Sums up the request and points out what is missing.'],
        ['Reports', 'Writes the first draft for you to edit.']
      ]
    },
    relatedHeading: 'Maybe we already built it.',
    related: [
      {
        title: 'Vanaila HRIS',
        text: 'Targets, reviews and HR letters in one employee record.',
        note: `From ${million(productPrices.hrisLifetimeMillion)}, lifetime`,
        priced: true,
        href: '/hris',
        image: '/hris/hris-kpi-management.jpeg',
        alt: 'Vanaila HRIS screen',
        position: 'top left'
      },
      {
        title: 'Flowraze',
        text: 'Every lead in one pipeline, so you know who to call next.',
        note: 'Coming soon',
        priced: true,
        href: '/flowraze',
        image: '/flowraze/deals.png',
        alt: 'Flowraze deals screen',
        position: 'top left'
      },
      {
        title: 'Vanaila LMS',
        text: 'Courses, quizzes and certificates in one place.',
        note: `From ${million(productPrices.lmsLifetimeMillion)}, lifetime`,
        priced: true,
        href: '/lms',
        image: '/lms/lms-live.jpg',
        alt: 'Vanaila LMS, live at Briliamind',
        position: 'top'
      }
    ],
    faqHeading: 'What teams ask us first.',
    faq: [
      {
        question: 'Do I need to write a technical brief?',
        answer: 'No. Tell us what your team does, step by step, in your own words. We turn that into the plan.'
      },
      startingPrice,
      {
        question: 'Can we keep the software we already use?',
        answer: 'Often, yes. Tell us which systems you use and we check what we can connect.'
      }
    ]
  },
  'service-ai-for-business': {
    noun: 'AI for business',
    message: 'Hi Vanaila, this is the task I want AI to help with: ',
    tone: 'magenta',
    whyTone: 'plum',
    stepsTone: 'mango',
    tool: 'ai-tasks',
    plansHeading: 'Start with one task.',
    plansIntro: 'Add the next one when the first one works.',
    answers: [],
    relatedHeading: 'Maybe you need the tool first.',
    related: [
      {
        title: 'Custom business tool',
        text: 'Better when the work itself has no home yet. AI can join later.',
        note: `From ${million(servicePricesMillion['service-custom-business-tools'])}`,
        priced: true,
        href: '/custom-business-tools',
        image: '/portfolio/hris/kpi-records.jpeg',
        alt: 'KPI records in an HR tool',
        position: 'top left'
      },
      {
        title: 'VanailaChat',
        text: 'Better when you only want a private AI chat on your own Linux computer.',
        note: 'Free',
        priced: true,
        href: '/vanailachat',
        image: '/vanailachat/hero-mockup.png',
        alt: 'VanailaChat workspace',
        position: 'top left'
      },
      {
        title: 'Vanaila HRIS',
        text: 'Better when your HR records are still spread across spreadsheets.',
        note: `From ${million(productPrices.hrisLifetimeMillion)}, lifetime`,
        priced: true,
        href: '/hris',
        image: '/hris/hris-documents.jpeg',
        alt: 'Vanaila HRIS documents screen',
        position: 'top left'
      }
    ],
    faqHeading: 'Fair questions about AI.',
    faq: [
      {
        question: 'Can AI do the job without us?',
        answer: 'It drafts, sorts and summarises. AI can be wrong, so someone on your team checks the result before it is used.'
      },
      {
        question: 'Where does our data go?',
        answer: 'To the AI provider you approve. We can limit it to providers that don’t keep your data, or run a model on your own server.'
      },
      {
        question: 'What do we pay each month?',
        answer: 'The AI provider charges for what you use, straight to your own account. We set a monthly limit with you before you start.'
      },
      {
        question: 'Does it understand Indonesian?',
        answer: 'We test it on your own examples first, including mixed Indonesian and English. You see the quality before your team relies on it.'
      },
      startingPrice
    ]
  },
  'service-mobile-business-app': {
    noun: 'mobile app',
    message: 'Hi Vanaila, I want a quote for a mobile app.',
    tone: 'sky',
    whyTone: 'plum',
    stepsTone: 'mango',
    tool: 'app-check',
    plansHeading: 'Start small or go further.',
    plansIntro: 'Launch with the basics first, or add the features people use every day.',
    answers: [],
    relatedHeading: 'An app isn’t always the answer.',
    related: [
      {
        title: 'Business website',
        text: 'Better when people should find you through search.',
        note: `From ${million(servicePricesMillion['service-website-development'])}`,
        priced: true,
        href: '/website-development',
        image: '/portfolio/maza.jpg',
        alt: 'Maza Adventure website',
        position: 'center'
      },
      {
        title: 'Online shop',
        text: 'Better when customers buy now and then.',
        note: `From ${million(servicePricesMillion['service-secure-online-shops'])}`,
        priced: true,
        href: '/secure-online-shops',
        image: '/portfolio/Greenretech.jpg',
        alt: 'Greenretech online shop',
        position: 'center 62%'
      },
      {
        title: 'Custom business tool',
        text: 'Better when your team works at a desk.',
        note: `From ${million(servicePricesMillion['service-custom-business-tools'])}`,
        priced: true,
        href: '/custom-business-tools',
        image: '/portfolio/hris/kpi-records.jpeg',
        alt: 'KPI records in an HR tool',
        position: 'top left'
      }
    ],
    faqHeading: 'Good questions before an app.',
    faq: [
      {
        question: 'Do I need separate apps for iPhone and Android?',
        answer: 'No. We use React Native, so one build runs on both.'
      },
      startingPrice,
      extras
    ]
  },
  'service-official-business-email': {
    noun: 'business email',
    message: 'Hi Vanaila, I want business email on my own domain.',
    tone: 'pink',
    whyTone: 'plum',
    stepsTone: 'sky',
    tool: 'email-name',
    plansHeading: 'How much should we set up?',
    plansIntro: 'One owner or a whole company, the first step is the same: your own domain.',
    answers: [],
    relatedHeading: 'What to fix next.',
    related: [
      {
        title: 'A website to match',
        text: 'People will type your new domain into a browser. Give them something to see.',
        note: `From ${million(servicePricesMillion['service-website-development'])}`,
        priced: true,
        href: '/website-development',
        image: '/templates-static/previews/maritim-corp.jpg',
        alt: 'Maritim Corp website template',
        position: 'top'
      },
      {
        title: 'A better-looking quote',
        text: 'Make proposals, invoices and receipts in Vanaila Studio.',
        note: 'Free',
        priced: true,
        href: '/atelier',
        image: '/atelier/atelier-user.png',
        alt: 'Vanaila Studio document tools',
        position: 'top right'
      },
      {
        title: 'A list of who to answer',
        text: 'Keep every lead in Flowraze, so no message gets forgotten.',
        note: 'Coming soon',
        priced: true,
        href: '/flowraze',
        image: '/flowraze/leads.png',
        alt: 'Flowraze leads list',
        position: 'top left'
      }
    ],
    faqHeading: 'Easy to worry about. Easy to answer.',
    faq: [
      {
        question: 'Will I lose my old email?',
        answer: 'Moving your existing mailbox is part of the work. Tell us where your email is now and we plan the move with you.'
      },
      { question: 'Can my team use it on their phones?', answer: 'Yes. The same inbox works on phones and computers.' },
      startingPrice
    ]
  }
};
