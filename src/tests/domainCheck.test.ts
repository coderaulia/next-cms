import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const resolveNs = vi.hoisted(() => vi.fn());
vi.mock('node:dns/promises', () => ({ resolveNs, default: { resolveNs } }));

import { checkDomain, domainsFor } from '@/services/domainCheck';

const answer = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status });

describe('domain check', () => {
  const ask = vi.fn();
  beforeEach(() => {
    vi.stubGlobal('fetch', ask);
    resolveNs.mockRejectedValue(new Error('ENOTFOUND'));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    ask.mockReset();
    resolveNs.mockReset();
  });

  it('turns a business name or an address into domains', () => {
    expect(domainsFor('PT. Toko Sinar')).toEqual(['tokosinar.com', 'tokosinar.id', 'tokosinar.co.id']);
    expect(domainsFor('https://www.toko-sinar.net/about')).toEqual(['toko-sinar.net', 'toko-sinar.com', 'toko-sinar.id', 'toko-sinar.co.id']);
    expect(domainsFor('Kopi No. 1')).toEqual(['kopino1.com', 'kopino1.id', 'kopino1.co.id']);
    expect(domainsFor('tokosinar.co.id')[0]).toBe('tokosinar.co.id');
    for (const bad of ['', '!', 'a', '-x-.com', '   ']) expect(domainsFor(bad)).toEqual([]);
  });

  it('only calls the registries, whatever is typed', () => {
    for (const text of ['127.0.0.1', 'localhost', 'a@b.com', 'evil.com/../../x', 'x.constructor', '../../admin']) {
      for (const domain of domainsFor(text)) expect(domain).toMatch(/^[a-z0-9-]+\.(com|id|co\.id)$/);
    }
  });

  it('reads the dates and registrar, not the owner', async () => {
    ask.mockResolvedValue(
      answer(200, {
        events: [
          { eventAction: 'registration', eventDate: '2019-03-12T04:00:00Z' },
          { eventAction: 'expiration', eventDate: '2027-03-12T04:00:00Z' }
        ],
        entities: [
          { roles: ['registrant'], vcardArray: ['vcard', [['fn', {}, 'text', 'A Person']]] },
          { roles: ['registrar'], vcardArray: ['vcard', [['version', {}, 'text', '4.0'], ['fn', {}, 'text', 'Some Registrar']]] }
        ]
      })
    );
    expect(await checkDomain('taken-one.com')).toEqual({
      domain: 'taken-one.com', status: 'taken', since: '2019-03-12', until: '2027-03-12', registrar: 'Some Registrar'
    });
    expect(ask.mock.calls[0][0]).toBe('https://rdap.verisign.com/com/v1/domain/taken-one.com');
  });

  it('calls a name free only when the registry has no record and nothing uses it', async () => {
    ask.mockResolvedValue(answer(404));
    expect(await checkDomain('free-one.id')).toEqual({ domain: 'free-one.id', status: 'free' });
    resolveNs.mockResolvedValue(['ns1.example']);
    expect(await checkDomain('in-use.id')).toEqual({ domain: 'in-use.id', status: 'taken' });
  });

  it('says so when the registry does not answer, and asks again next time', async () => {
    ask.mockRejectedValueOnce(new Error('timeout')).mockResolvedValueOnce(answer(429)).mockResolvedValueOnce(answer(404));
    expect((await checkDomain('later.co.id')).status).toBe('unknown');
    expect((await checkDomain('later.co.id')).status).toBe('unknown');
    expect((await checkDomain('later.co.id')).status).toBe('free');
    expect((await checkDomain('later.co.id')).status).toBe('free');
    expect(ask).toHaveBeenCalledTimes(3);
  });
});
