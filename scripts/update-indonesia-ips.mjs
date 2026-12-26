// Refreshes src/config/indonesia-ips.json, the address ranges used in Indonesia (see src/i18n/visitorCountry.ts).
// Source: the npm package @ip-location-db/asn-country, based on data of nro.net (CC BY 4.0: keep the credit in the file). Run a few times a year: node scripts/update-indonesia-ips.mjs
// (Its sister list geo-whois-asn-country puts Telkom's IPv6 network in Australia, so don't use that one.)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const source = '@ip-location-db/asn-country';
const dir = mkdtempSync(join(tmpdir(), 'indonesia-ips-'));

try {
  execFileSync('npm', ['pack', source, '--silent', '--ignore-scripts'], { cwd: dir });
  const file = join(dir, readdirSync(dir).find((name) => name.endsWith('.tgz')));
  const read = (name) =>
    execFileSync('tar', ['xzOf', file, `package/${name}`], { maxBuffer: 1 << 26, encoding: 'utf8' })
      .split('\n')
      .map((line) => line.trim().split(','))
      .filter((row) => row[2] === 'ID');

  /** Joins neighbouring ranges and writes them as one flat list: from, to, from, to. */
  const mergeRanges = (rows) => {
    const list = [];
    for (const [from, to] of rows.sort((a, b) => a[0] - b[0])) {
      if (list.length && from <= list[list.length - 1] + 1) list[list.length - 1] = Math.max(list[list.length - 1], to);
      else list.push(from, to);
    }
    return list;
  };
  const v4 = mergeRanges(read('asn-country-ipv4-num.csv').map(([from, to]) => [Number(from), Number(to)]));
  // The first 48 bits are enough to tell networks apart, and still fit in a normal number. Smaller pieces are left out.
  const whole = (from, to) => [Number((BigInt(from) + (1n << 80n) - 1n) >> 80n), Number((BigInt(to) + 1n) >> 80n) - 1];
  const v6 = mergeRanges(
    read('asn-country-ipv6-num.csv')
      .map(([from, to]) => whole(from, to))
      .filter(([from, to]) => from <= to)
  );
  if (v4.length < 1000 || v6.length < 100) throw new Error(`Too few ranges: ${v4.length / 2} and ${v6.length / 2}`);

  writeFileSync(new URL('../src/config/indonesia-ips.json', import.meta.url), `${JSON.stringify({ source: 'Based on data of the Number Resource Organization, nro.net (CC BY 4.0)', v4, v6 })}\n`);
  console.log(`${v4.length / 2} IPv4 and ${v6.length / 2} IPv6 ranges`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
