import { describe, expect, it } from 'vitest';

import { exportWidths, leadRows } from '@/components/admin/leads/exportRows';
import { firstMessage, lastContacted, messageLanguage, needsFollowUp, whatsappLink } from '@/features/cms/leads';
import { validateLeadUpdate } from '@/features/cms/validators';

const now = Date.parse('2026-05-10T12:00:00Z');
const daysAgo = (days: number) => new Date(now - days * 86_400_000).toISOString();

describe('first WhatsApp message', () => {
  it('greets by name, names Vanaila and the service, and encodes the text', () => {
    const link = whatsappLink('628000000000', 'Alex & Co', 'Website Development', 'id');
    expect(link.startsWith('https://wa.me/628000000000?text=Halo%20Alex%20%26%20Co')).toBe(true);
    const text = decodeURIComponent(link.split('text=')[1]);
    expect(text).toContain('Vanaila');
    expect(text).toContain('Website Development');
    expect(text).toContain('Anda');
    expect(text).not.toMatch(/\b(Pak|Bu)\b/);
    expect(firstMessage('Alex', '', 'en')).toContain('contacting us.');
  });

  it('is Indonesian for 62 numbers and English otherwise', () => {
    expect(messageLanguage('628000000000')).toBe('id');
    expect(messageLanguage('15550000000')).toBe('en');
  });
});

describe('follow-up', () => {
  it('lists open leads not contacted for over 3 days', () => {
    expect(needsFollowUp({ status: 'new', contactedAt: null }, now)).toBe(true);
    expect(needsFollowUp({ status: 'proposal_sent', contactedAt: daysAgo(4) }, now)).toBe(true);
    expect(needsFollowUp({ status: 'in_review', contactedAt: daysAgo(3) }, now)).toBe(false);
    expect(needsFollowUp({ status: 'won', contactedAt: null }, now)).toBe(false);
  });

  it('says how long ago', () => {
    expect(lastContacted(null, now)).toBe('Not contacted yet');
    expect(lastContacted(daysAgo(3), now)).toBe('Last contacted 3 days ago');
    expect(lastContacted(daysAgo(1 / 24), now)).toBe('Last contacted 1 hour ago');
  });
});

describe('lead update validation', () => {
  it('accepts one or several known fields', () => {
    expect(validateLeadUpdate({ status: 'won' })).toEqual({ status: 'won' });
    expect(validateLeadUpdate({ phone: '0800 0000 000', note: ' call ', contacted: false })).toEqual({ phone: '628000000000', note: 'call', contacted: false });
    expect(validateLeadUpdate({ note: '' })).toEqual({ note: '' });
  });

  it('refuses empty, unknown or invalid changes', () => {
    for (const input of [null, [], {}, { name: 'x' }, { status: 'nope' }, { phone: '12' }, { phone: '' }, { note: 'a'.repeat(2001) }, { contacted: 'yes' }, { status: 'new', contactedAt: daysAgo(1) }]) {
      expect(validateLeadUpdate(input)).toBeNull();
    }
  });
});

describe('spreadsheet rows', () => {
  it('has a header and one row per lead', () => {
    const lead = {
      id: '1', name: 'Alex', company: '', email: 'alex@example.com', phone: '628000000000', serviceCategory: 'Website Development',
      projectOverview: 'Hello', status: 'in_review' as const, note: 'Call later', contactedAt: null, createdAt: daysAgo(1)
    };
    const [header, row, other] = leadRows([
      { ...lead, lead: { offers: false, source: null }, proposals: [{ id: 'p', refNo: 'Q-1', status: 'sent' }] },
      { ...lead, phone: '', lead: null }
    ]);
    expect(header).toHaveLength(exportWidths.length);
    expect(row).toHaveLength(exportWidths.length);
    expect(row.slice(4, 5)).toEqual(['+628000000000']);
    expect(row.slice(7)).toEqual(['In review', '', 'Call later', 'No', 'Origin unknown (cookies not allowed)', 'Q-1 (Sent)']);
    expect(other[4]).toBe('');
    expect(other[10]).toBe('Not asked');
  });
});
