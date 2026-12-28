import { Action } from '@/components/brand';
import { blogCopy } from '@/content/blog';
import { useCopy } from '@/i18n/pageCopy';

type SharePostProps = {
  title: string;
  /** Full public address of the post. */
  url: string;
};

/** Plain share links: nothing from these networks loads on our page. */
const places = [
  {
    name: 'Facebook',
    href: (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    icon: 'M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z'
  },
  {
    name: 'X',
    href: (url: string, title: string) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
    icon: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z'
  },
  {
    name: 'LinkedIn',
    href: (url: string) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    icon: 'M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z'
  },
  {
    name: 'Email',
    href: (url: string, title: string) => `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${title}\r\n${url}`)}`,
    icon: 'M3 3h18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm9.06 8.683L5.648 6.238 4.353 7.762l7.72 6.555 7.581-6.56-1.308-1.513-6.285 5.439z'
  }
];

export function SharePost({ title, url }: SharePostProps) {
  const t = useCopy(blogCopy).post;
  // Says in our statistics where a reader of a shared post came from.
  const tagged = (place: string) => `${url}?utm_source=${place.toLowerCase()}&utm_medium=share&utm_campaign=blog`;
  return (
    <div className="in-share" role="group" aria-labelledby="share-title">
      <h2 className="b-h4" id="share-title">{t.shareTitle}</h2>
      <div className="b-pills">
        {places.map(({ name, href, icon }) => (
          <Action key={name} href={href(tagged(name), title)} track={`Share post: ${name}`} className="b-pill" aria-label={t.shareOn(name)}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d={icon} />
            </svg>
            {name}
          </Action>
        ))}
      </div>
    </div>
  );
}
