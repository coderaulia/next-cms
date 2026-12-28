/** Names for where a visit came from, and which clicks count as someone asking for our work. */
const names: Array<[RegExp, string]> = [
  [/google/, 'Google'], [/bing/, 'Bing'], [/duckduckgo/, 'DuckDuckGo'], [/yahoo/, 'Yahoo'],
  [/instagram|^ig$/, 'Instagram'], [/facebook|^fb$|^fb\.|fb\.me/, 'Facebook'], [/threads/, 'Threads'], [/tiktok/, 'TikTok'],
  [/linkedin|lnkd\.in/, 'LinkedIn'], [/whatsapp|wa\.me/, 'WhatsApp'], [/youtube|youtu\.be/, 'YouTube'], [/twitter|^x$|^x\.com$|^t\.co$/, 'X'],
  [/chatgpt|openai/, 'ChatGPT'], [/perplexity/, 'Perplexity']
];

const named = (value: string) => names.find(([pattern]) => pattern.test(value))?.[1] ?? value;

const hostOf = (address: string) => {
  try {
    return new URL(address).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
};

/** The tag of a shared link wins over the referrer. Null for a step from one of our own pages: that is no source. */
export function sourceOf(utmSource: string | null | undefined, referrer: string, siteUrl: string) {
  const tag = utmSource?.trim().toLowerCase();
  if (tag) return named(tag);
  const host = hostOf(referrer.trim());
  if (!host) return 'Direct or unknown';
  return host === hostOf(siteUrl) ? null : named(host);
}

/** The tracker puts `WhatsApp: ` before the name of a button that opens a chat with us. */
export const whatsAppLabel = 'WhatsApp: ';

export const isLead = (eventType: string, label: string | null | undefined) =>
  eventType === 'contact_submit' || (eventType === 'cta_click' && (Boolean(label?.startsWith(whatsAppLabel)) || label === 'Invitations start'));
