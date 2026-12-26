'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';

import { HeroCut, type Tone } from '@/components/brand';
import { portfolioCopy } from '@/content/portfolio';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';

export type WorkHeroProject = { slug: string; title: string; summary: string; image: string; imagePosition?: string };

const tones: Tone[] = ['violet', 'coral', 'plum', 'ink', 'pink', 'sky', 'mango'];

/** The portfolio hero: pick a project and its picture and summary take the stage. */
export function WorkHero({ projects, children }: { projects: WorkHeroProject[]; children: ReactNode }) {
  const t = useCopy(portfolioCopy);
  const [active, setActive] = useState(0);
  const project = projects[active];
  return (
    <section className="b-hero" data-tone={tones[active % tones.length]} style={{ '--next': 'var(--b-paper)' } as CSSProperties}>
      {children}
      {projects.length > 1 ? (
        <div role="group" aria-label={t.list.pick} className="b-pills wk-pick">
          {projects.map((item, index) => (
            <button key={item.slug} type="button" className="b-pill" aria-pressed={index === active} onClick={() => setActive(index)}>
              {item.title}
            </button>
          ))}
        </div>
      ) : null}
      <div className="b-stage">
        <div className="b-say wk-say" aria-live="polite">
          <h2>
            <span className="b-serif">{project.title}</span>
          </h2>
          <p className="wk-sum">{project.summary}</p>
          <Link className="b-link" href={`/portfolio/${project.slug}`}>
            {t.seeProject}
          </Link>
        </div>
        <img className="b-screen" src={project.image} alt={t.picture(project.title)} style={{ objectPosition: project.imagePosition }} fetchPriority="high" />
      </div>
      <HeroCut />
    </section>
  );
}
