/**
 * HTML email is hostile. It is only shown in an iframe with a sandbox without scripts and without our origin, under the
 * policy below. Removing tags here is a second layer, not the protection itself.
 */
export const emailSandbox = 'allow-popups allow-popups-to-escape-sandbox';

const value = String.raw`(?:"[^"]*"|'[^']*'|[^'">])`;
const unwanted = new RegExp(String.raw`<\/?(?:base|meta|script|link|iframe|object|embed|form)(?![\w-])${value}*>?`, 'gi');

export function stripEmailHtml(html: string) {
  let next = html.replace(/<script\b[\s\S]*?<\/script\s*>/gi, '');
  // Until nothing changes, so that removing one tag cannot put another together.
  for (let before = ''; before !== next; ) {
    before = next;
    next = next.replace(unwanted, '');
  }
  // A link may not replace the email inside the frame: every one opens a new tab (<base> below).
  return next.replace(new RegExp(String.raw`<(?:a|area)\b${value}*>`, 'gi'), (tag) => tag.replace(/([\s/"'])target\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '$1'));
}

/** Pictures from outside tell the sender that the email was opened, so they load only when asked. */
export function emailDocument(html: string, showPictures: boolean) {
  const policy = `default-src 'none'; style-src 'unsafe-inline'; img-src data:${showPictures ? ' https:' : ''}; font-src 'none'; form-action 'none'`;
  return [
    '<!doctype html><html><head><meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="${policy}">`,
    '<meta name="referrer" content="no-referrer">',
    '<base target="_blank">',
    '<style>body{margin:12px;font:14px/1.5 sans-serif;color:#0f172a;background:#fff;overflow-wrap:anywhere}img{max-width:100%;height:auto}</style>',
    '</head><body>',
    stripEmailHtml(html),
    '</body></html>'
  ].join('');
}

/** Plain text in pieces: only http, https and mailto addresses become links. */
export function linkify(text: string): Array<{ text: string; href?: string }> {
  return text.split(/(\b(?:https?:\/\/|mailto:)[^\s<>"'\u0000-\u001F\u200B-\u202E\u2066-\u2069]+)/gi).flatMap((piece, index) => {
    if (index % 2 === 0) return piece ? [{ text: piece }] : [];
    const link = piece.replace(/[.,;:!?)\]}]+$/, '');
    const rest = piece.slice(link.length);
    return [{ text: link, href: link }, ...(rest ? [{ text: rest }] : [])];
  });
}
