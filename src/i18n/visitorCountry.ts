import ranges from '@/config/indonesia-ips.json';

function ipv4Number(ip: string) {
  const parts = ip.split('.');
  if (parts.length !== 4 || parts.some((part) => !/^\d{1,3}$/.test(part) || Number(part) > 255)) return null;
  return parts.reduce((sum, part) => sum * 256 + Number(part), 0);
}

/** The first 48 bits of an IPv6 address. */
function ipv6Prefix(ip: string) {
  if (!/^[0-9a-f:.]+$/i.test(ip) || !ip.includes(':')) return null;
  const [head, tail] = ip.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right];
  if (groups.length < 3) return null;
  return groups.slice(0, 3).reduce((sum, group) => sum * 65536 + (parseInt(group || '0', 16) || 0), 0);
}

/** The list holds "from, to" pairs in rising order. */
function inRanges(list: number[], value: number) {
  let low = 0;
  let high = list.length / 2 - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    if (value < list[middle * 2]) high = middle - 1;
    else if (value > list[middle * 2 + 1]) low = middle + 1;
    else return true;
  }
  return false;
}

export function isIndonesianIp(address: string) {
  const ip = address.trim().replace(/^\[|\]$/g, '').replace(/^::ffff:(?=\d+\.)/i, '');
  const v4 = ipv4Number(ip);
  if (v4 !== null) return inRanges(ranges.v4, v4);
  const v6 = ipv6Prefix(ip);
  return v6 !== null && inRanges(ranges.v6, v6);
}

// Search engines and link previews must reach both languages, wherever they visit from.
const robots = /bot|crawl|spider|slurp|preview|inspectiontool|googleother|mediapartners|facebookexternalhit|whatsapp|lighthouse|headless/i;

/**
 * True for a person visiting from Indonesia. The address only picks the first language shown and is not kept,
 * so it is fine that a visitor could fake this header: never use it for security.
 */
export function visitsFromIndonesia(headers: Headers) {
  if (robots.test(headers.get('user-agent') ?? 'bot')) return false;
  const address = headers.get('x-forwarded-for')?.split(',')[0] || headers.get('x-real-ip') || '';
  return isIndonesianIp(address);
}
