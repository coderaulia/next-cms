import { useLocale } from 'next-intl';
import type { CSSProperties } from 'react';

import { Action, Closing, Corners, HeroCut } from '@/components/brand';
import { portfolioCopy } from '@/content/portfolio';
import type { PortfolioProject } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';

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

export function PortfolioProjectView({ project, related, relatedServiceLink = null }: PortfolioProjectViewProps) {
  const locale = useLocale();
  const { project: t, services, clientQuotes, name, picture: pictureOf, reply } = useCopy(portfolioCopy);
  const own = isOwnProject(project) ? ownProjectInfo(project, locale) : null;
  const concept = isConceptProject(project);
  const wanted = project.relatedServicePageIds?.[0];
  const serviceId = wanted && services[wanted] ? wanted : 'service-website-development';
  const copy = services[serviceId];
  const quote = clientQuotes[project.seo.slug];
  const message = (want: string) => t.message(project.title, want);
  const picture = hasRealCover(project.coverImage);
  const gallery = project.gallery.filter((url) => hasRealCover(url) && url !== project.coverImage);

  const facts = [
    // Our own products and showcase work have no client.
    [t.client, own || concept ? '' : project.clientName],
    [t.service, project.serviceType],
    [t.industry, project.industry]
  ].filter(([, value]) => value);
  const story = [
    [t.problem, project.challenge],
    [t.built, project.solution],
    [concept ? t.tryIt : own ? t.result : t.changed, project.outcome]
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
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
  const liveSite = concept || /^https?:/.test(project.projectUrl) ? (
    <Action className="b-link" href={project.projectUrl} track={`Project live site: ${project.title}`}>
      {concept ? t.openSite : t.visitSite}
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
          <nav className="b-crumb" aria-label={t.breadcrumb}>
            <Link href="/portfolio">{name}</Link>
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
                alt={pictureOf(project.title)}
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
          <h2 className="b-h2">{t.closer}</h2>
          <div className="wk-gallery">
            {gallery.map((url, index) => (
              <img key={url} src={url} alt={t.galleryPicture(project.title, index + 2)} loading="lazy" decoding="async" />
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
            <h2 className="b-h2--big">{t.cost}</h2>
            <p className="b-lead wk-lead">{copy.cost}</p>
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
            cta={t.send}
            track={`Project picker: ${project.title}`}
          />
        </div>
      </section>

      {related.length > 0 ? (
        <section className="b-sec b-stack" data-tone="paper">
          <div className="wk-tools__top">
            <h2 className="b-h2">{t.more}</h2>
            <Link className="b-link" href="/portfolio">
              {t.all}
            </Link>
          </div>
          <ProjectGrid projects={related} />
        </section>
      ) : null}

      <Closing tone="violet" title={own ? t.ownClosing : copy.closing}>
        {mainAction('closing', true)}
        {own ? null : <span>{reply}</span>}
      </Closing>
    </main>
  );
}
