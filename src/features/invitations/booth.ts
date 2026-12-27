import { albumPhotosPerGuest } from '@/config/invitation-options';
import { planOf } from '@/config/invitation-plans';
import { invitationBoothCopy } from '@/content/invitationBooth';
import { copyFor } from '@/i18n/pageCopy';

import { esc, longDate, ready, type Album, type Guest, type Page, type PreviewMode } from './page';

/** Our own small drawings beside the two choices: a strip from a booth and an instant photo. */
const icons = {
  strip:
    '<svg viewBox="0 0 64 80" aria-hidden="true"><g transform="rotate(-6 32 40)"><rect x="19" y="4" width="26" height="72" rx="1.5"/><path d="M23 9h18v15H23zM23 28h18v15H23zM23 47h18v15H23z"/><path d="M27 69h10" /><circle cx="32" cy="14.500" r="3"/><path d="M26 24c1-5 11-5 12 0M29 33.500l3 3 3-3-3-2.500zM26 57l5-5 3 3 3-3 4 5"/></g></svg>',
  polaroid:
    '<svg viewBox="0 0 64 80" aria-hidden="true"><g transform="rotate(5 32 40)"><rect x="8" y="12" width="48" height="56" rx="1.5"/><path d="M13 17h38v38H13z"/><path d="M22 62h20"/><circle cx="26" cy="32" r="5"/><circle cx="39" cy="32" r="5"/><path d="M17 55c0-17 18-17 18 0M30 55c0-17 18-17 18 0"/></g></svg>'
};

/** The inside of the photobooth section, the same in every design. '' when the couple switched it off. */
export function boothPart(invitation: Page, _guest: Guest, preview: PreviewMode, album: Album): string {
  if (!invitation.data.booth.on) return '';
  const d = ready(invitation.data);
  const w = copyFor(invitationBoothCopy, d.language);
  /** A package without an album: guests only make and download. */
  const sends = planOf(invitation.plan).album > 0;
  const data = {
    design: d.design,
    names: [d.bride.short, d.groom.short],
    date: longDate(d.events[0].date, d.language).replace(/^[^,]*,\s*/, ''),
    city: d.city,
    preview: preview !== null,
    sends,
    shared: d.booth.shared,
    // The example and the editor keep nothing, so there is always room.
    left: preview !== null ? albumPhotosPerGuest : album.left,
    perGuest: albumPhotosPerGuest,
    mine: sends ? album.mine : [],
    photos: sends && d.booth.shared ? album.photos.filter((photo) => !photo.hidden) : [],
    words: w.script
  };
  const button = (act: string, label: string, alt = true) => `<button type="button" class="btn${alt ? ' pb-alt' : ''}" data-act="${act}">${label}</button>`;
  const choice = (mode: 'strip' | 'polaroid') =>
    `<button type="button" class="pb-choice" data-mode="${mode}">${icons[mode]}<b>${w[mode]}</b><span>${w[`${mode}Note`]}</span></button>`;
  const file = (name: string, multiple = false) => `<input type="file" accept="image/*" data-file="${name}"${multiple ? ' multiple' : ''} hidden>`;

  return `<div class="pb" data-booth="${esc(JSON.stringify(data))}">
<div data-view="home"><p class="pb-lab">${w.pick}</p><div class="pb-choices">${choice('strip')}${choice('polaroid')}</div></div>
<div data-view="source" hidden><h3 class="pb-title" tabindex="-1"></h3><div class="pb-acts">${button('camera', w.camera, false)}${button('files', w.files)}</div>${button('home', w.back)}</div>
<div data-view="camera" hidden><div class="pb-cam"><video playsinline muted autoplay></video><p class="pb-num" aria-live="assertive"></p><i class="pb-flash"></i></div><p class="pb-hint" role="status"></p><div class="pb-acts">${button('shoot', w.shoot, false)}<button type="button" class="btn pb-alt" data-act="turn" hidden>${w.turn}</button>${button('stop', w.cancel)}</div></div>
<div data-view="result" hidden><h3 class="pb-title" tabindex="-1"></h3><canvas class="pb-out" role="img"></canvas>
<div class="pb-edit"><div class="pb-chips" role="group" aria-label="${w.frame}" data-frames></div><button type="button" class="pb-chip" data-act="bw" aria-pressed="false">${w.bw}</button></div>
<div class="pb-slots" role="group" aria-label="${w.retake}" hidden></div><div class="pb-acts" data-redo hidden>${button('redoCamera', w.camera)}${button('redoFile', w.files)}</div>
<div class="pb-acts">${button('download', w.download, sends)}<button type="button" class="btn pb-alt" data-act="share" hidden>${w.share}</button></div>
${sends ? `<div class="pb-send"><p>${d.booth.shared ? w.everyone : w.onlyCouple} <a href="${d.language === 'en' ? '/privacy-policy' : '/id/privacy-policy'}" target="_blank" rel="noopener">${w.privacy}</a></p>${button('send', w.send, false)}</div>` : ''}
${button('again', w.again)}</div>
<p class="pb-msg" role="status"></p>
${sends ? `<p class="pb-full" hidden></p><button type="button" class="pb-link" data-act="earlier">${w.earlier}</button>${file('earlier')}<div class="pb-mine" hidden><p class="pb-lab">${w.mine}</p><ul class="pb-grid"></ul></div>${d.booth.shared ? `<div class="pb-album" hidden><p class="pb-lab">${w.album}</p><ul class="pb-grid"></ul></div>` : ''}` : ''}
${file('many', true)}${file('one')}</div>`;
}
