'use client';

import { useEffect, useState } from 'react';

import { Action, Closing, HeroCut, useWhatsApp } from '@/components/brand';
import { productLinks } from '@/config/offers';
import { muzikPlayerCopy } from '@/content/muzikplayer';
import { useCopy } from '@/i18n/pageCopy';

import { CopyCommand } from './CopyCommand';

import './muzikplayer.css';

const streaming = 'streaming';
const formats = ['FLAC', 'MP3', 'DSD', 'ALAC', 'WAV', 'OGG', 'AIFF', streaming];
const lossless = ['FLAC', 'ALAC', 'WAV', 'AIFF'];
const computers = ['Linux', 'Windows', 'Mac'];

// The lines shown in the player's own screenshot.
const lyrics = [
  'Shadows crawling down the ridge line slow',
  'Cold heather waking up to the dawn glow',
  'The mist recedes where the stone stands tall',
  'And the golden ray breaks over us all'
];
const lineDuration = 2400;

// Texts are in src/content/muzikplayer.ts, in the same order.
const installCommands = [
  'sudo apt install ./MuzikPlayer-*.deb',
  'sudo dnf install ./muzikplayer-*.x86_64.rpm',
  'flatpak install --user ./MuzikPlayer-*.flatpak',
  'tar -xzf MuzikPlayer-*-linux-amd64.tar.gz && cd MuzikPlayer && ./install.sh'
];

export function MuzikPlayerPageView() {
  const whatsApp = useWhatsApp();
  const t = useCopy(muzikPlayerCopy);
  const [format, setFormat] = useState(formats[0]);
  const [computer, setComputer] = useState(computers[0]);
  const [line, setLine] = useState(2);
  const [playing, setPlaying] = useState(false);
  const plays = computer === 'Linux' && format !== streaming;
  let verdict = t.check.plays(format, lossless.includes(format));
  if (computer !== 'Linux') verdict = t.check.linuxOnly(computer);
  else if (format === streaming) verdict = t.check.filesOnly;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setLine((current) => (current + 1) % lyrics.length), lineDuration);
    return () => window.clearInterval(timer);
  }, [playing]);

  const pills = (options: string[], selected: string, select: (option: string) => void) =>
    options.map((option) => (
      <button
        key={option}
        type="button"
        className="b-pill"
        aria-pressed={option === selected}
        onClick={() => select(option)}
      >
        {option === streaming ? t.check.streaming : option}
      </button>
    ));

  return (
    <main className="pg-muzikplayer">
      <section className="b-hero" data-tone="magenta">
        <div className="b-hero__top">
          <h1 className="b-h1">{t.hero.title}</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <div className="b-serif">{t.hero.accent}</div>
            <p>{t.hero.text}</p>
            <strong className="b-price">{t.hero.price}</strong>
            <Action href={productLinks.muzikplayer} track="MuzikPlayer hero">
              {t.get}
            </Action>
          </div>
          <img
            className="b-screen player"
            src="/muzikplayer/muzikplayer-now-playing.png"
            alt={t.hero.alt}
            width={472}
            height={376}
            fetchPriority="high"
          />
        </div>
        <HeroCut />
      </section>

      <section className="b-sec" data-tone="lilac">
        <div className="b-two b-two--mid">
          <div className="b-col check">
            <h2 className="b-h2--big">{t.check.heading}</h2>
            <div className="ask">
              <h3 className="b-h4" id="muzik-format">
                {t.check.format}
              </h3>
              <div className="b-pills" role="group" aria-labelledby="muzik-format">
                {pills(formats, format, setFormat)}
              </div>
            </div>
            <div className="ask">
              <h3 className="b-h4" id="muzik-computer">
                {t.check.computer}
              </h3>
              <div className="b-pills" role="group" aria-labelledby="muzik-computer">
                {pills(computers, computer, setComputer)}
              </div>
            </div>
          </div>
          <div className="b-card verdict" data-tone={plays ? 'magenta' : 'plum'} aria-live="polite">
            <strong className="yes">{plays ? t.check.yes : t.check.no}</strong>
            <p className="b-lead">{verdict}</p>
            {plays ? (
              <Action href="#install" track="MuzikPlayer check: installer">
                {t.check.installer}
              </Action>
            ) : (
              <Action href="/products" track="MuzikPlayer check: other products">
                {t.check.others}
              </Action>
            )}
          </div>
        </div>
      </section>

      <section className="b-sec lyrics" data-tone="ink">
        <div className="b-col">
          <h2 className="b-h2">{t.lyrics.heading}</h2>
          <p className="b-lead">{t.lyrics.lead}</p>
          <button type="button" className="b-btn b-btn--line" onClick={() => setPlaying(!playing)}>
            {playing ? t.lyrics.pause : t.lyrics.play}
          </button>
        </div>
        <div className="lines" role="group" aria-label={t.lyrics.label}>
          {lyrics.map((text, index) => (
            <button key={text} type="button" aria-current={index === line ? 'true' : undefined} onClick={() => setLine(index)}>
              {text}
            </button>
          ))}
        </div>
      </section>

      <section className="b-band" data-tone="mango">
        <div className="b-tell">
          <h2 className="b-h2--big">{t.library.heading}</h2>
          <p>{t.library.text}</p>
        </div>
        <div className="b-shot">
          <img
            src="/muzikplayer/muzikplayer-library.png"
            alt={t.library.alt}
            loading="lazy"
            decoding="async"
          />
        </div>
      </section>

      <section className="b-sec" data-tone="white">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2--big">{t.sound.heading}</h2>
            <p className="b-lead">{t.sound.lead}</p>
          </div>
          <div className="b-rows small">
            {t.sound.extras.map(([name, text]) => (
              <div className="b-row" key={name}>
                <span>{name}</span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="b-sec" data-tone="pink" id="install">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2--big">{t.install.heading}</h2>
            <p className="b-lead">{t.install.lead}</p>
            <Action href={productLinks.muzikplayer} track="MuzikPlayer install">
              {t.install.cta}
            </Action>
          </div>
          <div className="b-faq">
            {t.install.installers.map((name, index) => (
              <details key={name} open={index === 0}>
                <summary>{name}</summary>
                <div className="cmd">
                  <CopyCommand command={installCommands[index]} />
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="b-sec" data-tone="paper">
        <div className="b-two b-two--mid">
          <h2 className="b-h2">{t.custom.heading}</h2>
          <div className="b-col">
            <p className="b-lead">{t.custom.lead}</p>
            <Action
              href={whatsApp(t.custom.message)}
              track="MuzikPlayer custom software"
              className="b-btn b-btn--line"
            >
              {t.custom.cta}
            </Action>
          </div>
        </div>
      </section>

      <Closing tone="magenta" title={t.closing.title}>
        <Action href={productLinks.muzikplayer} track="MuzikPlayer closing" className="b-btn b-btn--lg">
          {t.get}
        </Action>
        <span>{t.closing.note}</span>
      </Closing>
    </main>
  );
}
