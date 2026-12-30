/** The path a visitor asks for: always one leading slash, no trailing slash. A pasted full address keeps only its path. */
export function normalizeRedirectSource(value: string) {
  const path = value.trim().replace(/^https?:\/\/[^/?#]+/i, '');
  return '/' + path.replace(/^\/+|\/+$/g, '');
}

/** Where the visitor goes: a path on this site, or a full http(s) address. Null when it is neither. */
export function normalizeRedirectTarget(value: string) {
  const target = value.trim();
  if (/^[a-z][a-z0-9+.-]*:/i.test(target)) {
    return /^https?:\/\//i.test(target) && URL.canParse(target) ? target : null;
  }
  return '/' + target.replace(/^\/+/, '');
}

/** Earlier versions stored "https://..." as "/https://...". */
export function repairRedirectTarget(value: string) {
  return value.replace(/^\/+(?=https?:\/\/)/i, '');
}
