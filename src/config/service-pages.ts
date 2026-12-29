import type { Tone } from '@/components/brand';

import { aiFeatureMillion, priceInMillions, productPrices, servicePricesMillion } from './offers';
import type { ServiceDetailPageId } from './site-profile';
import type { SpotlightSlug } from './spotlight';

// What the service pages show around their CMS sections (hero, plan-*, why-*, lifecycle-*, cta).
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

/** AI that can be added to what the page sells. Each row: [feature, what AI does]. */
export type ServiceHelper = {
  heading: string;
  lead: string;
  price: string;
  link: string;
  /** A sample chatbot conversation, shown next to the heading. */
  chat?: {
    title: string;
    lines: Array<{ from: 'buyer' | 'shop'; text: string }>;
    note: string;
    cta: string;
    message: string;
  };
  groups: Array<{ title?: string; rows: Array<[string, string]> }>;
};

export type ServicePageConfig = {
  /** Used in WhatsApp messages: "… plan (online shop)". */
  noun: string;
  message: string;
  tone: Tone;
  whyTone: Tone;
  stepsTone: Tone;
  /** `replaces`: earlier pictures of ours that a database may still hold; they give way to this one. */
  heroImage?: { src: string; alt: string; position: string; replaces?: string[] };
  /** Replaces the hero picture with something the visitor can try. */
  tool?: 'app-check' | 'email-name' | 'ai-tasks' | 'videos';
  plansHeading: string;
  plansIntro: string;
  /** Each answer lights up one CMS plan; it is hidden when that plan does not exist. */
  answers: Array<{ label: string; plan: string }>;
  quote?: boolean;
  helper?: ServiceHelper;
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
const noDomain = {
  question: 'I don’t have a domain yet. Can you still build it?',
  answer: 'Yes. Your site can start at vanaila.com/w/your-business. Hosting there is free for the first year: it is part of your project fee. When you have a domain, we move the site and the old address sends people to the new one.'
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
    heroImage: {
      src: '/templates-static/previews/selasar.jpg',
      alt: 'Website design for a building services company, with the staff shown on every floor',
      position: 'top',
      replaces: ['/templates-static/previews/kantor-hukum.jpg', '/templates-static/previews/masuk-senin.jpg']
    },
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
      { question: 'Who owns it when it is done?', answer: 'You do, including the code.' },
      noDomain
    ]
  },
  'service-secure-online-shops': {
    noun: 'online shop',
    message: 'Hi Vanaila, I want a quote for an online shop.',
    tone: 'coral',
    whyTone: 'plum',
    stepsTone: 'mango',
    heroImage: { src: '/templates-static/previews/satu-seragam.jpg', alt: 'Uniform shop design with a logo tried on a shirt', position: 'top' },
    plansHeading: 'Where is your shop today?',
    plansIntro: 'The price grows with the features you need. You see the full amount before we start.',
    answers: [
      { label: 'We are just starting', plan: 'plan-small-shop' },
      { label: 'We have up to 50 products', plan: 'plan-1' },
      { label: 'Payments and stock take too long', plan: 'plan-2' },
      { label: 'We sell to other businesses too', plan: 'plan-3' }
    ],
    helper: {
      heading: 'Your shop can answer, too.',
      lead: 'Add a chatbot for your buyers, or AI help with your product pages. The shop works without either.',
      price: `From ${million(aiFeatureMillion)} per AI feature, on any plan`,
      link: 'Want AI for your team’s work? See AI for business',
      chat: {
        title: 'What a buyer could see',
        lines: [
          { from: 'buyer', text: 'Is the blue shirt still available in L?' },
          { from: 'shop', text: 'Yes, there are 4 left in L. Would you like the link?' },
          { from: 'buyer', text: 'What if it’s too small?' },
          { from: 'shop', text: 'You can swap it within 7 days, with the label still on.' },
          { from: 'buyer', text: 'Any discount for 10?' },
          { from: 'shop', text: 'Our team decides that. I’ll pass this chat to them now.' }
        ],
        note: 'An example. Yours would use your own products, stock and rules.',
        cta: 'Ask about a chatbot',
        message: 'Hi Vanaila, I want a chatbot for my online shop. Buyers often ask: '
      },
      groups: [
        {
          title: 'For your customers',
          rows: [
            ['Chat replies', 'Answers questions about products, delivery and returns, day and night.'],
            ['Order status', 'Looks up an order number and says where the order is.'],
            ['Handover', 'Passes discounts and complaints to your team, with the chat summed up.']
          ]
        },
        {
          title: 'For your products',
          rows: [
            ['Descriptions', 'Writes a first draft from your photos and notes.'],
            ['Search', 'Finds products when buyers describe them in their own words.'],
            ['Reviews', 'Sums up what buyers like and what they complain about.']
          ]
        }
      ]
    },
    relatedHeading: 'Find a look you like.',
    related: [
      templateCard('Rak Miring', 'A bookshop shelf where every book opens.', 'rak-miring'),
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
      {
        question: 'What if the chatbot gets it wrong?',
        answer: 'It can happen. We build it to answer only from details you approve and to call your team when it isn’t sure. You can read the chats and step in.'
      },
      {
        question: 'Does the chatbot cost extra each month?',
        answer: 'Yes. The AI provider charges for what you use, straight to your own account. We set a monthly limit with you first.'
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
      groups: [
        {
          rows: [
            ['Dashboard', 'Explains what changed this week.'],
            ['Forms', 'Fills in the fields from a photo or PDF.'],
            ['Search', 'Finds records from a normal question.'],
            ['Approvals', 'Sums up the request and points out what is missing.'],
            ['Reports', 'Writes the first draft for you to edit.']
          ]
        }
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
  'service-marketing-videos': {
    noun: 'marketing videos',
    message: 'Hi Vanaila, I want a marketing video for my brand. It should be about: ',
    tone: 'plum',
    whyTone: 'coral',
    stepsTone: 'sky',
    tool: 'videos',
    plansHeading: 'One video or a whole month?',
    plansIntro: 'The more videos you make, the less each one costs.',
    answers: [],
    relatedHeading: 'Give viewers somewhere to go.',
    related: [
      {
        title: 'Business website',
        text: 'Tell them more on a page of your own.',
        note: `From ${million(servicePricesMillion['service-website-development'])}`,
        priced: true,
        href: '/website-development',
        image: '/portfolio/maza.jpg',
        alt: 'Maza Adventure website',
        position: 'center'
      },
      {
        title: 'Online shop',
        text: 'Let them buy right after they watch.',
        note: `From ${million(servicePricesMillion['service-secure-online-shops'])}`,
        priced: true,
        href: '/secure-online-shops',
        image: '/portfolio/Greenretech.jpg',
        alt: 'Greenretech online shop',
        position: 'center 62%'
      },
      {
        title: 'Vanaila Studio',
        text: 'Design the posts between your videos yourself.',
        note: 'Free',
        priced: true,
        href: '/atelier',
        image: '/atelier/atelier-home.png',
        alt: 'Vanaila Studio start screen',
        position: 'top left'
      }
    ],
    faqHeading: 'Before we start.',
    faq: [
      {
        question: 'What kinds of videos can you make?',
        answer: 'Product launches, promos, product explainers, educational videos, brand stories and company announcements. Not sure which one fits? Tell us your goal and we’ll suggest one.'
      },
      {
        question: 'Can each video have a different style?',
        answer: 'Yes, up to three styles, depending on the package: one for a single video, two for a series of 4 and three for 8 every month.'
      },
      {
        question: 'Do I need to film anything?',
        answer: 'No. We animate everything, so there is no camera and no actor. Photos of your product help if you have them.'
      },
      {
        question: 'Is there a voice-over?',
        answer: 'The price covers music and on-screen text, like the examples on this page. We quote a voice-over, extra revisions and videos of up to 60 seconds separately.'
      },
      {
        question: 'Can you post for us?',
        answer: 'You post them. We send each video ready to upload, with its caption.'
      },
      {
        question: 'Who checks the facts?',
        answer: 'You confirm the facts about your business. We check any other numbers against studies, official guidance or news reports, and name the source in the video. If we can’t find a good one, we leave the claim out.'
      },
      { question: 'Who owns the videos?', answer: 'You do. Post them where you like, as often as you like.' }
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
      {
        question: 'Is the Google Workspace subscription included?',
        answer: 'No. Our price is for the setup, including several accounts. Google’s subscription fee is paid separately.'
      },
      { question: 'Can my team use it on their phones?', answer: 'Yes. The same inbox works on phones and computers.' },
      startingPrice
    ]
  }
};
