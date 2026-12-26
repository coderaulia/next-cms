import { useLocale } from 'next-intl';
import type { CSSProperties } from 'react';

import { Action, Closing, Corners, HeroCut } from '@/components/brand';
import { englishPagePrice, servicePricesMillion } from '@/config/offers';
import type { PortfolioProject, ServiceDetailPageId } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';

import { AnswerPicker, WhatsAppAction } from './AskOnWhatsApp';
import { hasRealCover, isConceptProject, isOwnProject, ownProjectInfo, ProjectGrid, titleText } from './listing';
import './work-detail.css';

type PortfolioProjectViewProps = {
  project: PortfolioProject;
  related: PortfolioProject[];
  relatedServiceLink?: {
    href: string;
    label: string;
  } | null;
};

type ServiceCopy = {
  cta: string;
  link: string;
  cost: (price: string) => string;
  question: string;
  /** Button text, then how it continues "I want …" in the message. */
  answers: Array<[string, string]>;
  closing: string;
};

const fixedQuote = 'You get a fixed quote before we start, and the code is yours.';

const serviceCopy: Record<ServiceDetailPageId, ServiceCopy> = {
  'service-website-development': {
    cta: 'Get a website like this',
    link: 'How we build business websites',
    cost: (price) => `Business websites start at ${price} for a landing page. ${fixedQuote}`,
    question: 'What should your website do first?',
    answers: [
      ['Show what we offer', 'a website that shows what we offer'],
      ['Bring in bookings', 'a website that brings in bookings'],
      ['Sell products online', 'a website that sells our products'],
      ['Something else', 'a website']
    ],
    closing: 'Your website could look this good.'
  },
  'service-secure-online-shops': {
    cta: 'Get a shop like this',
    link: 'How we build online shops',
    cost: (price) => `Online shops start at ${price} for a small business. Extra features are quoted before we start.`,
    question: 'What should your shop do first?',
    answers: [
      ['Sell to local buyers', 'an online shop for local buyers'],
      ['Reach buyers abroad', 'an online shop for buyers abroad'],
      ['Add to our marketplace store', 'our own online shop next to our marketplace store'],
      ['Something else', 'an online shop']
    ],
    closing: 'Your shop could look this good.'
  },
  'service-custom-business-tools': {
    cta: 'Get a tool like this',
    link: 'How we build business tools',
    cost: (price) => `Custom business tools start at ${price}. ${fixedQuote}`,
    question: 'What should your tool fix first?',
    answers: [
      ['Replace our spreadsheets', 'a tool that replaces our spreadsheets'],
      ['Track team targets', 'a tool that tracks team targets'],
      ['Show clear reports', 'a tool that shows clear reports'],
      ['Something else', 'a business tool']
    ],
    closing: 'Your team could have this too.'
  },
  'service-ai-for-business': {
    cta: 'Get AI help like this',
    link: 'How we build AI for business',
    cost: (price) => `AI for business starts at ${price}. You get a fixed quote before we start.`,
    question: 'Which task should AI take first?',
    answers: [
      ['Draft replies', 'AI that drafts our replies'],
      ['Read documents', 'AI that reads our documents'],
      ['Write reports', 'AI that drafts our reports'],
      ['Something else', 'AI for a task in our business']
    ],
    closing: 'Your team could have this help too.'
  },
  'service-marketing-videos': {
    cta: 'Get videos like this',
    link: 'How we make marketing videos',
    cost: (price) => `Marketing videos start at ${price} each. You approve the script before we animate.`,
    question: 'What should your first video do?',
    answers: [
      ['Launch something new', 'a launch video'],
      ['Promote an offer', 'a promo video'],
      ['Explain our product', 'a video that explains our product'],
      ['Something else', 'a marketing video']
    ],
    closing: 'Your brand could have videos too.'
  },
  'service-mobile-business-app': {
    cta: 'Get an app like this',
    link: 'How we build mobile apps',
    cost: (price) => `Mobile apps start at ${price}. ${fixedQuote}`,
    question: 'What should your app do first?',
    answers: [
      ['Take orders', 'an app that takes orders'],
      ['Take bookings', 'an app that takes bookings'],
      ['Help our team at work', 'an app that helps our team at work'],
      ['Something else', 'a mobile app']
    ],
    closing: 'Your app could be next.'
  },
  'service-official-business-email': {
    cta: 'Set up my business email',
    link: 'How we set up business email',
    cost: (price) => `Business email setup starts at ${price}. You get a fixed quote before we start.`,
    question: 'What do you need first?',
    answers: [
      ['Email on our own domain', 'email on our own domain'],
      ['Move our old email', 'to move our old email'],
      ['Something else', 'help with business email']
    ],
    closing: 'Your email could look this official.'
  }
};

const clientQuotes: Record<string, { text: string; name: string; role: string }> = {
  'maza-adventure': {
    text: 'Excellent service, and fast. Everything I wanted on my business website was delivered well.',
    name: 'Hawin',
    role: 'CEO, Maza Adventure'
  }
};

export function PortfolioProjectView({ project, related, relatedServiceLink = null }: PortfolioProjectViewProps) {
  const locale = useLocale();
  const own = isOwnProject(project) ? ownProjectInfo(project, locale) : null;
  const concept = isConceptProject(project);
  const wanted = project.relatedServicePageIds?.[0];
  const serviceId = wanted && serviceCopy[wanted] ? wanted : 'service-website-development';
  const copy = serviceCopy[serviceId];
  const cost = copy.cost(englishPagePrice(locale)(servicePricesMillion[serviceId], serviceId));
  const quote = clientQuotes[project.seo.slug];
  const message = (want: string) => `Hi Vanaila, I saw your ${project.title} project. I want ${want}.`;
  const picture = hasRealCover(project.coverImage);
  const gallery = project.gallery.filter((url) => hasRealCover(url) && url !== project.coverImage);

  const facts = [
    // Our own products have no client.
    concept ? ['Concept project', 'The company is made up'] : ['Client', own ? '' : project.clientName],
    ['Service', project.serviceType],
    ['Industry', project.industry]
  ].filter(([, value]) => value);
  const story = [
    ['The problem', project.challenge],
    ['What we built', project.solution],
    [concept ? 'What you can try' : own ? 'The result' : 'What changed', project.outcome]
  ].filter(([, value]) => value);

  const mainAction = (place: string, large = false) => {
    const className = large ? 'b-btn b-btn--lg' : 'b-btn';
    return own ? (
      <Action href={own.href} track={`Project ${place}: ${project.title}`} className={className}>
        {own.cta}
      </Action>
    ) : (
      <WhatsAppAction message={message(copy.answers[copy.answers.length - 1][1])} track={`Project ${place}: ${project.title}`} className={className}>
        {copy.cta}
      </WhatsAppAction>
    );
  };

  const factList = (
    <dl className="wk-facts">
      {facts.map(([name, value]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
  const liveSite = concept || /^https?:/.test(project.projectUrl) ? (
    <Action className="b-link" href={project.projectUrl} track={`Project live site: ${project.title}`}>
      {concept ? 'Open the finished site' : 'Visit the live site'}
    </Action>
  ) : null;

  return (
    <main className="pg-work-detail">
      <section
        className={`b-hero${picture ? '' : ' b-hero--plain'}`}
        data-tone="plum"
        style={{ '--next': 'var(--b-paper)' } as CSSProperties}
      >
        <div className="b-hero__top">
          <nav className="b-crumb" aria-label="Breadcrumb">
            {concept ? <Link href="/portfolio#concepts">Concept projects</Link> : <Link href="/portfolio">Client work</Link>}
            <span aria-current="page">{project.title}</span>
          </nav>
          <h1 className={`b-h1 wk-h1${project.title.length > 28 ? ' wk-h1--long' : ''}`}>{titleText(project.title)}</h1>
          <p className="b-lead wk-lead">{project.summary}</p>
        </div>
        {picture ? (
          <>
            <div className="b-stage">
              <div className="b-say">
                {factList}
                {mainAction('hero')}
                {liveSite}
              </div>
              <img
                className="b-screen"
                src={project.coverImage}
                alt={`${project.title} project`}
                style={concept ? { objectPosition: 'left top' } : undefined}
                fetchPriority="high"
              />
            </div>
            <HeroCut />
          </>
        ) : (
          <>
            <div className="wk-line">
              {factList}
              <div className="b-col">
                {mainAction('hero')}
                {liveSite}
              </div>
            </div>
            <Corners />
          </>
        )}
      </section>

      {story.length > 0 ? (
        <section className="b-sec wk-story" data-tone="paper">
          {story.map(([heading, text]) => (
            <div className="b-two" key={heading}>
              <h2 className="b-h2">{heading}</h2>
              <p>{text}</p>
            </div>
          ))}
        </section>
      ) : null}

      {gallery.length > 0 ? (
        <section className="b-sec b-stack" data-tone={quote ? 'white' : 'sky'}>
          <h2 className="b-h2">A closer look.</h2>
          <div className="wk-gallery">
            {gallery.map((url, index) => (
              <img key={url} src={url} alt={`${project.title}, picture ${index + 2}`} loading="lazy" decoding="async" />
            ))}
          </div>
        </section>
      ) : null}

      {quote ? (
        <section className="b-sec wk-praise" data-tone="pink">
          <figure>
            <blockquote>“{quote.text}”</blockquote>
            <figcaption>
              <strong>{quote.name}</strong>, {quote.role}
            </figcaption>
          </figure>
        </section>
      ) : null}

      <section className="b-sec" data-tone="lilac">
        <div className="b-two b-two--mid">
          <div className="b-col">
            <h2 className="b-h2--big">What would yours cost?</h2>
            <p className="b-lead wk-lead">{cost}</p>
            {relatedServiceLink ? (
              <Link className="b-link" href={relatedServiceLink.href}>
                {copy.link}
              </Link>
            ) : null}
          </div>
          <AnswerPicker
            question={copy.question}
            heading="h3"
            options={copy.answers.map(([label, want]) => ({ label, message: message(want) }))}
            cta="Send this on WhatsApp"
            track={`Project picker: ${project.title}`}
          />
        </div>
      </section>

      {related.length > 0 ? (
        <section className="b-sec b-stack" data-tone="paper">
          <div className="wk-tools__top">
            <h2 className="b-h2">See more of our work.</h2>
            <Link className="b-link" href="/portfolio">
              All projects
            </Link>
          </div>
          <ProjectGrid projects={related} />
        </section>
      ) : null}

      <Closing tone="violet" title={own ? 'Have a look for yourself.' : copy.closing}>
        {mainAction('closing', true)}
        {own ? null : <span>A founder replies within 24 business hours.</span>}
      </Closing>
    </main>
  );
}
