'use client';

import { useState } from 'react';

import { Action, Closing, HeroCut, useWhatsApp } from '@/components/brand';
import { productLinks } from '@/config/offers';
import { vanailaChatCopy } from '@/content/vanailachat';
import { Link } from '@/i18n/navigation';
import { useCopy } from '@/i18n/pageCopy';

import { CopyCommand } from './CopyCommand';

import './vanailachat.css';

const sourceLink = productLinks.vanailachat.replace('/releases/latest', '');

// `name` is what analytics calls the system. Texts are in src/content/vanailachat.ts, in the same order.
const systems = [
  { name: 'Ubuntu, Debian or Mint', command: 'sudo apt install ./vanaila-chat_*_amd64.deb', href: productLinks.vanailachat },
  { name: 'Fedora or openSUSE', command: 'sudo dnf install ./vanaila-chat-*.x86_64.rpm', href: productLinks.vanailachat },
  { name: 'Arch or Manjaro', command: 'yay -S vanaila-chat-bin', href: sourceLink },
  { name: 'Another Linux', command: 'chmod +x *.AppImage && ./*.AppImage', href: productLinks.vanailachat },
  { name: 'Windows', command: 'start.bat', href: sourceLink },
  { name: 'Mac', command: './start.sh', href: sourceLink }
];

export function VanailaChatPageView() {
  const whatsApp = useWhatsApp();
  const t = useCopy(vanailaChatCopy);
  const [routeIndex, setRouteIndex] = useState(0);
  const [systemIndex, setSystemIndex] = useState(0);
  const route = t.route.routes[routeIndex];
  const system = { ...systems[systemIndex], ...t.install.systems[systemIndex] };

  return (
    <main className="pg-vanailachat">
      <section className="b-hero" data-tone="ink" style={{ '--next': 'var(--b-paper)' } as React.CSSProperties}>
        <div className="b-hero__top">
          <h1 className="b-h1">{t.hero.title}</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <div className="b-serif">{t.hero.accent}</div>
            <p>{t.hero.text}</p>
            <strong className="b-price">{t.hero.price}</strong>
            <Action href={productLinks.vanailachat} track="VanailaChat hero">
              {t.download}
            </Action>
          </div>
          <img
            className="b-screen"
            src="/vanailachat/workspace-chat.png"
            alt={t.hero.alt}
            width={1024}
            height={640}
            fetchPriority="high"
          />
        </div>
        <HeroCut />
      </section>

      <section className="b-sec b-stack" data-tone="paper">
        <div className="b-two b-two--mid">
          <h2 className="b-h2--big">{t.route.heading}</h2>
          <p className="b-lead">{t.route.lead}</p>
        </div>
        <div className="b-card route" data-tone="white">
          <div className="b-pills" role="group" aria-label={t.route.label}>
            {t.route.routes.map(({ label }, index) => (
              <button
                key={label}
                type="button"
                className="b-pill"
                aria-pressed={index === routeIndex}
                onClick={() => setRouteIndex(index)}
              >
                {label}
              </button>
            ))}
          </div>
          <dl aria-live="polite">
            <div>
              <dt>{t.route.messages}</dt>
              <dd>{route.messages}</dd>
            </div>
            <div>
              <dt>{t.route.fee}</dt>
              <dd>{route.fee}</dd>
            </div>
            <div>
              <dt>{t.route.need}</dt>
              <dd>{route.need}</dd>
            </div>
            <div>
              <dt>{t.route.offline}</dt>
              <dd>{route.offline}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="b-sec projects" data-tone="violet">
        <div className="b-two b-two--mid">
          <h2 className="b-h2--big">{t.projects.heading}</h2>
          <p className="b-lead">{t.projects.lead}</p>
        </div>
        <picture>
          <source media="(max-width: 740px)" srcSet="/vanailachat/workspaces-hub-phone.png" />
          <img
            src="/vanailachat/workspaces-hub.png"
            alt={t.projects.alt}
            loading="lazy"
            decoding="async"
          />
        </picture>
        <ul className="b-plain keeps">
          {t.projects.keeps.map((item) => (
            <li key={item.title}>
              <h3 className="b-h4">{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="b-sec" data-tone="lilac">
        <div className="b-two b-two--mid">
          <div className="b-col">
            <h2 className="b-h2--big">{t.code.heading}</h2>
            <p className="b-lead">{t.code.lead}</p>
          </div>
          <ul className="b-ticks asks">
            {t.code.asks.map((item) => (
              <li key={item.title}>
                <strong>{item.title}</strong> {item.text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="b-sec" data-tone="mango" id="install">
        <div className="b-two b-two--mid">
          <div className="b-col">
            <h2 className="b-h2--big">{t.install.heading}</h2>
            <div className="b-pills" role="group" aria-label={t.install.label}>
              {t.install.systems.map(({ label }, index) => (
                <button
                  key={label}
                  type="button"
                  className="b-pill"
                  aria-pressed={index === systemIndex}
                  onClick={() => setSystemIndex(index)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="b-card setup" data-tone="white">
            <div aria-live="polite">
              <h3 className="b-h3">{system.title}</h3>
              <p>{system.text}</p>
            </div>
            <CopyCommand key={system.label} command={system.command} className="b-btn b-btn--line">
              <Action href={system.href} track={`VanailaChat install: ${system.name}`}>
                {system.cta}
              </Action>
            </CopyCommand>
          </div>
        </div>
      </section>

      <section className="b-sec" data-tone="white">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2">{t.team.heading}</h2>
            <p className="b-lead">{t.team.lead}</p>
            <strong className="b-price">{t.team.price}</strong>
            <Action
              href={whatsApp(t.team.message)}
              track="VanailaChat team version"
              className="b-btn b-btn--line"
            >
              {t.team.cta}
            </Action>
            <Link href="/ai-for-business" className="b-link">
              {t.team.more}
            </Link>
          </div>
          <div className="b-faq">
            {t.faq.map((item, index) => (
              <details key={item.question} open={index === 0}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
            <details>
              <summary>{t.codeQuestion.question}</summary>
              <p>
                {t.codeQuestion.before}{' '}
                <Action href={sourceLink} track="VanailaChat source code" className="b-link">
                  {t.codeQuestion.link}
                </Action>
                .
              </p>
            </details>
          </div>
        </div>
      </section>

      <Closing tone="plum" title={t.closing.title}>
        <Action href={productLinks.vanailachat} track="VanailaChat closing" className="b-btn b-btn--lg">
          {t.download}
        </Action>
        <span>{t.closing.note}</span>
      </Closing>
    </main>
  );
}
