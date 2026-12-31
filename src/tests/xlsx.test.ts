import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { makeXlsx } from '@/lib/xlsx';

const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

describe('spreadsheet files', () => {
  it('keeps text as text, so a name that looks like a formula does nothing', () => {
    const sheet = text(makeXlsx('Leads', [['Name'], ['=HYPERLINK("https://bad.example")'], ['A & <B>\u0000']]));
    expect(sheet).not.toContain('<f>');
    expect(sheet).toContain('<t xml:space="preserve">=HYPERLINK(&quot;https://bad.example&quot;)</t>');
    expect(sheet).toContain('A &amp; &lt;B&gt;</t>');
  });

  it('is a zip that other programs accept', () => {
    const folder = mkdtempSync(join(tmpdir(), 'xlsx-'));
    try {
      const file = join(folder, 'a.xlsx');
      writeFileSync(file, makeXlsx('Tamu / meja', [['Nama', 'Kursi'], ['Émilie 🎉', 2], ['', null]], [20, 8]));
      let listed: string;
      try {
        listed = execFileSync('unzip', ['-t', file], { encoding: 'utf8' });
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return;
        throw error;
      }
      expect(listed).toContain('No errors detected');
    } finally {
      rmSync(folder, { recursive: true });
    }
  });
});
