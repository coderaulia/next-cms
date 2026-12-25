'use client';

import { useLocale } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { ownVideos, videoCover, videoFile, videosCopy, videoSamples, type VideoSlug } from '@/config/videos';
import { useCopy } from '@/i18n/pageCopy';

import './videos.css';

/** Video covers that open a player. Nothing but the covers loads until someone presses one. */
export function VideoCards({ slugs }: { slugs: readonly VideoSlug[] }) {
  const t = useCopy(videosCopy);
  const language = useLocale() === 'id' ? 'id' : 'en';
  const player = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState<VideoSlug | null>(null);

  useEffect(() => {
    if (playing) player.current?.showModal();
  }, [playing]);

  return (
    <>
      <ul className="b-plain sv-videos" data-count={slugs.length}>
        {slugs.map((slug) => {
          const { brand, kind, seconds, title, ...video } = videoSamples[slug];
          return (
            <li key={slug}>
              <button
                type="button"
                onClick={() => setPlaying(slug)}
                aria-label={t.play(title[language])}
                data-analytics-event="cta_click"
                data-analytics-label={`Play video: ${title.en}`}
              >
                <img src={videoCover(slug)} alt="" width={540} height={960} loading="lazy" decoding="async" />
                <svg viewBox="0 0 64 64" aria-hidden="true">
                  <circle cx="32" cy="32" r="32" />
                  <path d="M26 21.5v21L44 32z" />
                </svg>
              </button>
              <p className="sv-kind">{t.kinds[kind]}</p>
              <h3>{title[language]}</h3>
              <p>
                {'style' in video ? t.style(video.style[language]) : `${t.demo}: ${brand}`}
                <br />
                {t.seconds(seconds)}
              </p>
            </li>
          );
        })}
      </ul>
      {playing ? (
        <dialog
          ref={player}
          className="sv-player"
          aria-label={videoSamples[playing].title[language]}
          onClose={() => setPlaying(null)}
          // A press outside the video lands on the dialog itself.
          onClick={(event) => (event.target === event.currentTarget ? player.current?.close() : undefined)}
        >
          <video src={videoFile(playing)} poster={videoCover(playing)} width={720} height={1280} controls autoPlay playsInline />
          <button type="button" className="b-btn" onClick={() => player.current?.close()}>
            {t.close}
          </button>
        </dialog>
      ) : null}
    </>
  );
}

export function OwnVideos() {
  const t = useCopy(videosCopy);
  return (
    <section className="b-sec b-stack" data-tone="white" id="examples">
      <div className="b-head">
        <h2 className="b-h2--big">{t.heading}</h2>
        <p className="b-lead">{t.lead}</p>
      </div>
      <VideoCards slugs={ownVideos} />
    </section>
  );
}

/** A strip of covers for the card on the services page. */
export function VideoCovers() {
  return (
    <span className="sx-covers" aria-hidden="true">
      {(['marketplace-fees', 'teach-once', 'late-night-chat', 'check-the-sender', 'choosing-applicants'] as const).map((slug) => (
        <img key={slug} src={videoCover(slug)} alt="" width={540} height={960} loading="lazy" decoding="async" />
      ))}
    </span>
  );
}
