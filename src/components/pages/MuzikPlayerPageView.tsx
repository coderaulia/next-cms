'use client';

import { useEffect, useState } from 'react';

import { Action, Closing, HeroCut, useWhatsApp } from '@/components/brand';
import { productLinks, servicePricesMillion } from '@/config/offers';

import { CopyCommand } from './CopyCommand';

import './muzikplayer.css';

const streaming = 'Streaming only';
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

const extras = [
  ['Media keys', 'Play, pause and skip from your keyboard or lock screen'],
  ['A-B loop', 'Repeat one passage while you learn it'],
  ['Waveform', 'See the loud part coming before you reach it'],
  ['ListenBrainz', 'Keep a history of what you played'],
  ['Light and dark', 'Follows your desktop theme, or the one you choose']
];

const installers = [
  ['Ubuntu, Debian or Mint', 'sudo apt install ./MuzikPlayer-*.deb'],
  ['Fedora or openSUSE', 'sudo dnf install ./muzikplayer-*.x86_64.rpm'],
  ['Flatpak', 'flatpak install --user ./MuzikPlayer-*.flatpak'],
  ['Any other Linux, no admin rights', 'tar -xzf MuzikPlayer-*-linux-amd64.tar.gz && cd MuzikPlayer && ./install.sh']
];

function getVerdict(format: string, computer: string) {
  if (computer !== 'Linux') {
    return { plays: false, text: `MuzikPlayer is made for Linux, so it won't run on ${computer}.` };
  }
  if (format === streaming) {
    return { plays: false, text: 'MuzikPlayer plays music files saved on your computer, not streaming services.' };
  }
  const quality = lossless.includes(format) ? ' at its original quality, up to 24-bit and 192 kHz' : '';
  return { plays: true, text: `${format} plays on Linux${quality}. Point the player at your music folder and press play.` };
}

export function MuzikPlayerPageView() {
  const whatsApp = useWhatsApp();
  const [format, setFormat] = useState(formats[0]);
  const [computer, setComputer] = useState(computers[0]);
  const [line, setLine] = useState(2);
  const [playing, setPlaying] = useState(false);
  const verdict = getVerdict(format, computer);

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
        {option}
      </button>
    ));

  return (
    <main className="pg-muzikplayer">
      <section className="b-hero" data-tone="magenta">
        <div className="b-hero__top">
          <h1 className="b-h1">Your music files, played bit for bit.</h1>
        </div>
        <div className="b-stage">
          <div className="b-say">
            <div className="b-serif">A player for Linux.</div>
            <p>MuzikPlayer plays the albums you already own, with the lyrics scrolling along.</p>
            <strong className="b-price">Free and open source</strong>
            <Action href={productLinks.muzikplayer} track="MuzikPlayer hero">
              Get MuzikPlayer
            </Action>
          </div>
          <img
            className="b-screen player"
            src="/muzikplayer/muzikplayer-now-playing.png"
            alt="MuzikPlayer playing a track, with cover art, waveform, synced lyrics and the play queue"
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
            <h2 className="b-h2--big">Will it play your collection?</h2>
            <div className="ask">
              <h3 className="b-h4" id="muzik-format">
                What do you listen to?
              </h3>
              <div className="b-pills" role="group" aria-labelledby="muzik-format">
                {pills(formats, format, setFormat)}
              </div>
            </div>
            <div className="ask">
              <h3 className="b-h4" id="muzik-computer">
                On what computer?
              </h3>
              <div className="b-pills" role="group" aria-labelledby="muzik-computer">
                {pills(computers, computer, setComputer)}
              </div>
            </div>
          </div>
          <div className="b-card verdict" data-tone={verdict.plays ? 'magenta' : 'plum'} aria-live="polite">
            <strong className="yes">{verdict.plays ? 'Yes.' : 'No.'}</strong>
            <p className="b-lead">{verdict.text}</p>
            {verdict.plays ? (
              <Action href="#install" track="MuzikPlayer check: installer">
                Choose your installer
              </Action>
            ) : (
              <Action href="/products" track="MuzikPlayer check: other products">
                See what else we make
              </Action>
            )}
          </div>
        </div>
      </section>

      <section className="b-sec lyrics" data-tone="ink">
        <div className="b-col">
          <h2 className="b-h2">Sing the right line at the right time.</h2>
          <p className="b-lead">Add an LRC lyrics file and each line lights up as it is sung.</p>
          <button type="button" className="b-btn b-btn--line" onClick={() => setPlaying(!playing)}>
            {playing ? 'Pause the lyrics' : 'Play the lyrics'}
          </button>
        </div>
        <div className="lines" role="group" aria-label="Example lyrics, choose a line">
          {lyrics.map((text, index) => (
            <button key={text} type="button" aria-current={index === line ? 'true' : undefined} onClick={() => setLine(index)}>
              {text}
            </button>
          ))}
        </div>
      </section>

      <section className="b-band" data-tone="mango">
        <div className="b-tell">
          <h2 className="b-h2--big">Find that song in a big collection.</h2>
          <p>Press Ctrl+K and type a few letters. You can also browse by album, artist or genre.</p>
        </div>
        <div className="b-shot">
          <img
            src="/muzikplayer/muzikplayer-library.png"
            alt="MuzikPlayer library with tracks, albums, genres and file formats"
            loading="lazy"
            decoding="async"
          />
        </div>
      </section>

      <section className="b-sec" data-tone="white">
        <div className="b-two">
          <div className="b-col">
            <h2 className="b-h2--big">What you hear is the file.</h2>
            <p className="b-lead">
              Many desktops change the sample rate before sound reaches your speakers. MuzikPlayer can send the original
              straight to your audio device through PipeWire or ALSA.
            </p>
          </div>
          <div className="b-rows small">
            {extras.map(([name, text]) => (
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
            <h2 className="b-h2--big">Install it with one command.</h2>
            <p className="b-lead">
              Download the file for your system from GitHub first. Everything the player needs is already inside.
            </p>
            <Action href={productLinks.muzikplayer} track="MuzikPlayer install">
              Go to the downloads
            </Action>
          </div>
          <div className="b-faq">
            {installers.map(([name, command], index) => (
              <details key={name} open={index === 0}>
                <summary>{name}</summary>
                <div className="cmd">
                  <CopyCommand command={command} />
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="b-sec" data-tone="paper">
        <div className="b-two b-two--mid">
          <h2 className="b-h2">Need software that nobody sells?</h2>
          <div className="b-col">
            <p className="b-lead">
              We build tools for businesses too, from IDR {servicePricesMillion['service-custom-business-tools']} million.
              You get a fixed quote before work starts, and you own the code.
            </p>
            <Action
              href={whatsApp('Hi Vanaila, I am looking for software that can: ')}
              track="MuzikPlayer custom software"
              className="b-btn b-btn--line"
            >
              Tell us what you need
            </Action>
          </div>
        </div>
      </section>

      <Closing tone="magenta" title="Go on, play the good album.">
        <Action href={productLinks.muzikplayer} track="MuzikPlayer closing" className="b-btn b-btn--lg">
          Get MuzikPlayer
        </Action>
        <span>Free for Linux, from our GitHub page.</span>
      </Closing>
    </main>
  );
}
