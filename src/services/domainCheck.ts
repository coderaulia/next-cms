import { resolveNs } from 'node:dns/promises';

/**
 * Looks a domain up at its registry over RDAP, the successor of whois.
 * Addresses from the IANA list (https://data.iana.org/rdap/dns.json); only these hosts are ever called.
 */
const verisign = (zone: string) => `https://rdap.verisign.com/${zone}/v1/domain/`;
const pandi = 'https://rdap.pandi.id/rdap/domain/';
const registries: Record<string, string> = {
  com: verisign('com'),
  net: verisign('net'),
  org: 'https://rdap.publicinterestregistry.org/rdap/domain/',
  id: pandi,
  'co.id': pandi,
  'or.id': pandi,
  'web.id': pandi,
  'my.id': pandi,
  'biz.id': pandi
};
const suggested = ['com', 'id', 'co.id'];

export type DomainResult = {
  domain: string;
  /** "free" means the registry has no record of it. "unknown" means it could not be asked. */
  status: 'free' | 'taken' | 'unknown';
  since?: string;
  until?: string;
  registrar?: string;
};

const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

/** "PT Toko Sinar" becomes tokosinar.com, .id and .co.id; a typed "tokosinar.net" is checked first. */
export function domainsFor(input: string): string[] {
  const text = input.trim().toLowerCase().slice(0, 100);
  const address = text.replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#\s@]/)[0];
  const dot = address.indexOf('.');
  const typed = dot > 0 ? address.slice(dot + 1).replace(/\.$/, '') : '';
  const isAddress = Object.hasOwn(registries, typed);
  const label = isAddress
    ? address.slice(0, dot)
    : text
        .replace(/^\s*(pt|cv)\.?\s+/, '')
        .normalize('NFD')
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 40);
  if (label.length < 2 || !LABEL.test(label)) return [];
  return [...new Set([...(isAddress ? [typed] : []), ...suggested])].map((zone) => `${label}.${zone}`);
}

type RdapEntity = { roles?: unknown; vcardArray?: unknown; handle?: unknown };

const day = (value: unknown) => {
  const time = typeof value === 'string' ? Date.parse(value) : NaN;
  return Number.isNaN(time) ? undefined : new Date(time).toISOString().slice(0, 10);
};

/** Dates and the registrar only: never who owns the domain. */
export function readRdap(domain: string, record: unknown): DomainResult {
  const { events, entities } = (record ?? {}) as { events?: unknown; entities?: unknown };
  const date = (action: string) =>
    Array.isArray(events)
      ? day((events as Array<{ eventAction?: unknown; eventDate?: unknown }>).find((event) => event?.eventAction === action)?.eventDate)
      : undefined;
  const registrar = Array.isArray(entities)
    ? (entities as RdapEntity[]).find((entity) => Array.isArray(entity?.roles) && entity.roles.includes('registrar'))
    : undefined;
  const card = Array.isArray(registrar?.vcardArray) ? (registrar.vcardArray[1] as unknown) : null;
  const name = Array.isArray(card) ? (card.find((line) => Array.isArray(line) && line[0] === 'fn') as unknown[] | undefined)?.[3] : undefined;
  return {
    domain,
    status: 'taken',
    since: date('registration'),
    until: date('expiration'),
    registrar: typeof name === 'string' && name.trim() ? name.trim().slice(0, 80) : undefined
  };
}

/** A domain with name servers is registered, whatever the registry's answer was. */
async function hasNameServers(domain: string) {
  try {
    return (await resolveNs(domain)).length > 0;
  } catch {
    return false;
  }
}

async function askRegistry(domain: string): Promise<DomainResult> {
  const zone = domain.slice(domain.indexOf('.') + 1);
  try {
    const response = await fetch(`${registries[zone]}${domain}`, {
      headers: { accept: 'application/rdap+json' },
      signal: AbortSignal.timeout(6000),
      cache: 'no-store'
    });
    if (response.ok) return readRdap(domain, await response.json());
    if (response.status === 404) return { domain, status: 'free' };
  } catch {
    // Not reachable or not readable: the name servers may still tell.
  }
  return { domain, status: 'unknown' };
}

const TEN_MINUTES = 600_000;
const recent = new Map<string, { result: DomainResult; at: number }>();

export async function checkDomain(domain: string): Promise<DomainResult> {
  const known = recent.get(domain);
  if (known && Date.now() - known.at < TEN_MINUTES) return known.result;
  const [answer, inUse] = await Promise.all([askRegistry(domain), hasNameServers(domain)]);
  const result: DomainResult = answer.status !== 'taken' && inUse ? { domain, status: 'taken' } : answer;
  if (result.status !== 'unknown') {
    if (recent.size >= 500) recent.clear();
    recent.set(domain, { result, at: Date.now() });
  }
  return result;
}
