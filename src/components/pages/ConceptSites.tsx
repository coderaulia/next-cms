'use client';

import { useState } from 'react';

import { Action, useWhatsApp } from '@/components/brand';
import { clientSitePath, clientSites, type ClientSite } from '@/config/client-sites';
import type { ServiceDetailPageId } from '@/config/site-profile';
import { serviceDetailCopy } from '@/content/serviceDetail';
import type { PortfolioProject } from '@/features/cms/types';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';

import './concept-sites.css';

/** "PT Toko Sinar" becomes "toko-sinar". */
export function siteSlug(name: string) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/^\s*(pt|cv)\.?\s+/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 40)
    .replace(/^-+|-+$/g, '');
}

function FreeAddress() {
  const whatsApp = useWhatsApp();
  const t = useCopy(serviceDetailCopy).concepts;
  const [name, setName] = useState('');
  const address = `vanaila.com/w/${siteSlug(name) || 'toko-sinar'}`;
  return (
    <div className="b-two">
      <div className="b-col">
        <h2 className="b-h2--big">{t.heading}</h2>
        <p className="b-lead">{t.lead}</p>
      </div>
      <div className="b-card sv-ask" data-tone="white">
        <label className="b-field">
          <span className="b-h3">{t.label}</span>
          <input
            className="b-input"
            type="text"
            value={name}
            maxLength={60}
            placeholder="Toko Sinar"
            autoComplete="organization"
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <output className="b-well cs-address">{address}</output>
        <ul className="cs-points">
          {t.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <Action href={whatsApp(t.message(address))} track="Site without a domain">
          {t.ask}
        </Action>
      </div>
    </div>
  );
}

/** Cards that open the finished sites; with a case study link when the CMS has one. */
export function ConceptSiteCards({ sites, projects = [] }: { sites: ClientSite[]; projects?: PortfolioProject[] }) {
  const t = useCopy(serviceDetailCopy).concepts;
  return (
    <div className="cs-sites" data-count={sites.length}>
      {sites.map((site) => {
        const path = clientSitePath(site.slug);
        const study = projects.find((project) => project.projectUrl === path);
        return (
          <div key={site.slug} className="b-col cs-site">
            <Action href={path} track={`Concept site: ${site.name}`} className="cs-open" data-cursor="view">
              <img className="b-pic" src={`/portfolio/${site.slug}.jpg`} alt="" loading="lazy" decoding="async" />
              <h3 className="b-h4">{site.name}</h3>
              <span>{t.about[site.slug]}</span>
            </Action>
            <div className="cs-links">
              <Action href={path} track={`Concept site: ${site.name}`} className="b-link">
                {t.open}
                <span className="sr-only"> {site.name}</span>
              </Action>
              {study ? (
                <Link href={`/portfolio/${study.seo.slug}`} className="b-link">
                  {t.study}
                </Link>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Finished sites for made-up companies, and the address we lend to businesses without a domain. */
export function ConceptSites({ pageId, projects }: { pageId: ServiceDetailPageId; projects: PortfolioProject[] }) {
  const t = useCopy(serviceDetailCopy).concepts;
  const sites = clientSites.filter((site) => site.concept && site.service === pageId);
  if (sites.length === 0) return null;
  // Only plain websites can live at vanaila.com/w: shops and tools need a server of their own.
  const hosted = pageId === 'service-website-development';
  return (
    <section className="b-sec b-stack" data-tone={hosted ? 'lilac' : 'sky'} id="concepts">
      {hosted ? (
        <FreeAddress />
      ) : (
        <div className="b-head">
          <h2 className="b-h2--big">{t.tryHeading}</h2>
          <p className="b-lead">{t.tryLead}</p>
        </div>
      )}
      <div className="cs-examples">
        {hosted ? <h3 className="b-h3">{t.examples}</h3> : null}
        <ConceptSiteCards sites={sites} projects={projects} />
        <p className="b-note">{t.note}</p>
      </div>
    </section>
  );
}
