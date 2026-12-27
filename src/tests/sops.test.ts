import { describe, expect, it } from 'vitest';

import { isDue, messageIn, periodStart, progress, projectSops, readSteps, stepKeys, validateSops, type Checklist, type Sop } from '@/features/sops/sop';

const text = '# Reply\n- Read the message\n  Look at the website.\n  > Halo [Nama],\n  >\n  > terima kasih.\n- Decide\n  - **Yes:** go on.\n\n# After\n* Write it down';
const sop: Sop = { id: 'reply', title: 'Reply', summary: '', service: null, onWin: false, repeat: '', position: 10, text };
const checklist = (change: Partial<Checklist> = {}): Checklist => ({
  id: 'c', title: 'Budi', leadId: null, proposalId: null, parts: [{ sopId: 'reply', title: 'Reply', text }, { sopId: 'b', title: 'B', text: '- One' }],
  done: {}, note: '', closedAt: null, createdAt: '2026-12-21T01:00:00.000Z', updatedAt: '2026-12-21T01:00:00.000Z', ...change
});

describe('the text of an SOP', () => {
  it('becomes parts and steps, with the indented lines as the explanation', () => {
    const groups = readSteps(text);
    expect(groups.map(({ title, steps }) => [title, steps.map((step) => step.title)])).toEqual([['Reply', ['Read the message', 'Decide']], ['After', ['Write it down']]]);
    expect(groups[0].steps[1].detail).toBe('- **Yes:** go on.');
    expect(messageIn(groups[0].steps[0].detail)).toBe('Halo [Nama],\n\nterima kasih.');
    expect(readSteps(text.replace(/\n/g, '\r\n'))).toEqual(groups);
  });
});

describe('a checklist', () => {
  it('counts only steps that exist', () => {
    expect(stepKeys(checklist().parts)).toEqual(['0.0', '0.1', '0.2', '1.0']);
    const tick = { by: 'Budi', at: '' };
    expect(progress(checklist({ done: { '0.1': tick, '1.0': tick, '9.9': tick } }))).toEqual({ done: 2, total: 4 });
  });

  it('starts for a won lead with the SOPs for everyone and for that service only', () => {
    const list: Sop[] = [
      { ...sop, id: 'a', onWin: true },
      { ...sop, id: 'web', onWin: true, service: 'service-website-development' },
      { ...sop, id: 'shop', onWin: true, service: 'service-secure-online-shops' },
      { ...sop, id: 'hand', service: 'service-website-development' }
    ];
    expect(projectSops(list, ['service-website-development']).map(({ id }) => id)).toEqual(['a', 'web']);
    expect(projectSops(list, [null]).map(({ id }) => id)).toEqual(['a']);
  });
});

describe('an SOP that repeats', () => {
  it('counts weeks from Monday and months from the first, in Jakarta', () => {
    expect(periodStart('weekly', new Date('2026-12-27T12:00:00Z'))).toBe('2026-12-21');
    expect(periodStart('weekly', new Date('2026-12-27T17:30:00Z'))).toBe('2026-12-28');
    expect(periodStart('monthly', new Date('2026-12-31T18:00:00Z'))).toBe('2027-01-01');
  });

  it('is due until it is started', () => {
    const weekly = { id: 'reply', repeat: 'weekly' as const };
    const now = new Date('2026-12-27T12:00:00Z');
    expect(isDue(weekly, [], now)).toBe(true);
    expect(isDue(weekly, [checklist()], now)).toBe(false);
    expect(isDue(weekly, [checklist({ createdAt: '2026-12-20T16:00:00.000Z' })], now)).toBe(true);
    expect(isDue({ ...weekly, repeat: '' }, [], now)).toBe(false);
  });
});

describe('what the admin sends', () => {
  it('saves all of them or none', () => {
    expect(validateSops({ sops: [sop] })?.[0]).toMatchObject({ id: 'reply', text });
    const wrong: Array<Partial<Sop> | Record<string, unknown>> = [
      { title: ' ' }, { text: 'No steps' }, { text: 'Words first\n- Step' }, { id: '../x' }, { service: 'service-unknown' }, { repeat: 'daily' }, { position: 1.5 }, { text: `- ${'a'.repeat(50_000)}` }
    ];
    for (const change of wrong) expect(validateSops({ sops: [sop, { ...sop, id: 'other', ...change }] }), JSON.stringify(change).slice(0, 60)).toBeNull();
    expect(validateSops({ sops: [sop, sop] })).toBeNull();
    expect(validateSops([sop])).toBeNull();
    expect(validateSops(null)).toBeNull();
  });
});
