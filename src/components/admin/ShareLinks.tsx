'use client';

import { Link2 } from 'lucide-react';
import { useState } from 'react';

const pages = [
  ['/id', 'Home'], ['/id/wedding-invitations', 'Wedding invitations'], ['/id/service', 'Services'], ['/id/marketing-videos', 'Marketing videos'],
  ['/id/templates', 'Templates'], ['/id/portfolio', 'Portfolio'], ['/id/blog', 'Blog'], ['/id/contact', 'Contact']
];
const places = [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['threads', 'Threads'], ['tiktok', 'TikTok'], ['whatsapp', 'WhatsApp'], ['linkedin', 'LinkedIn']];

/** The address with the tags the statistics read. Anything but a vanaila.com page is refused. */
export function taggedLink(page: string, place: string, origin: string) {
  let url: URL;
  try {
    url = new URL(page.trim(), origin);
  } catch {
    return '';
  }
  if (url.hostname.replace(/^www\./, '') !== new URL(origin).hostname.replace(/^www\./, '')) return '';
  const name = url.pathname.replace(/^\/id(?=\/|$)/, '').split('/').filter(Boolean).pop() ?? 'home';
  url.searchParams.set('utm_source', place);
  url.searchParams.set('utm_medium', 'social');
  url.searchParams.set('utm_campaign', name);
  return url.href;
}

/** Makes a link to post, so the statistics can tell which post brought people. */
export function ShareLinks() {
  const [page, setPage] = useState(pages[1][0]);
  const [copied, setCopied] = useState('');

  const copy = async (place: string) => {
    const link = taggedLink(page, place, window.location.origin);
    if (!link) return setCopied('Enter a page of this website.');
    try {
      await navigator.clipboard.writeText(link);
      setCopied(`Copied: ${link}`);
    } catch {
      setCopied(link);
    }
  };

  return (
    <section className="admin-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <Link2 size={18} color="#2563eb" />
        <h2 style={{ margin: 0 }}>Make a link to post</h2>
      </div>
      <p className="admin-subtle" style={{ fontSize: 12, marginBottom: 12 }}>
        Choose a page or paste its address, then tap where you will post it. The link is copied, and its visitors show up under that name.
      </p>
      <input list="share-pages" value={page} onChange={(event) => { setPage(event.target.value); setCopied(''); }} aria-label="Page to share" />
      <datalist id="share-pages">{pages.map(([path, name]) => <option key={path} value={path}>{name}</option>)}</datalist>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
        {places.map(([id, name]) => <button key={id} type="button" className="secondary" onClick={() => copy(id)}>{name}</button>)}
      </div>
      <p className="admin-subtle" role="status" style={{ fontSize: 12, marginTop: 10, overflowWrap: 'anywhere' }}>{copied}</p>
    </section>
  );
}
