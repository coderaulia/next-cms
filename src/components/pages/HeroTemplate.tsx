'use client';

import { useEffect, useRef } from 'react';
import { preload } from 'react-dom';

import { spotlightClip, type spotlightDesigns } from '@/config/spotlight';
import { templateAsset } from '@/config/template-asset';
import { Link } from '@/i18n/navigation';

/** One of the featured templates as the hero picture: it shows the design in use once, and opens the live one. */
export function HeroTemplate({ design, alt }: { design: (typeof spotlightDesigns)[number]; alt: string }) {
  const video = useRef<HTMLVideoElement>(null);
  preload(templateAsset(design.image), { as: 'image', fetchPriority: 'high' });

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    // Browsers may refuse to autoplay (for example in low power mode); the still picture stays.
    const start = setTimeout(() => video.current?.play()?.catch(() => undefined), 900);
    return () => clearTimeout(start);
  }, []);

  return (
    <Link className="sv-live" href={`/templates/${design.slug}`} aria-label={alt} data-cursor="view">
      <video
        ref={video}
        className="b-screen"
        style={{ objectPosition: 'top left' }}
        src={templateAsset(spotlightClip(design.slug))}
        poster={templateAsset(design.image)}
        width={1440}
        height={900}
        preload="none"
        muted
        playsInline
      />
    </Link>
  );
}
