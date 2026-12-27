import { describe, expect, it } from 'vitest';

import { getDefaultContent } from '@/features/cms/defaultContent';
import { asPaymentSettings, shownPayment, withoutPayment } from '@/features/cms/payment';
import { normalizeSettings } from '@/features/cms/storeShared';

const account = { bank: 'BCA', number: '123 456-7890', name: 'PT Contoh', enabled: true };

describe('payment accounts', () => {
  it('keeps several accounts, drops empty rows and anything that is not a number', () => {
    const saved = asPaymentSettings({ accounts: [account, { bank: 'Mandiri', number: '<b>99</b>x', name: 'PT Contoh' }, { bank: ' ', number: '', name: '' }, 'x'], noteId: ' Halo ' });
    expect(saved.accounts).toEqual([account, { bank: 'Mandiri', number: '99', name: 'PT Contoh', enabled: true }]);
    expect(saved.noteId).toBe('Halo');
    expect(asPaymentSettings(undefined)).toEqual({ accounts: [], noteId: '', noteEn: '' });
    expect(asPaymentSettings({ accounts: Array(30).fill(account) }).accounts).toHaveLength(10);
  });

  it('shows customers only accounts that are complete and switched on', () => {
    const all = asPaymentSettings({ accounts: [account, { ...account, enabled: false }, { ...account, name: '' }] });
    expect(shownPayment(all).accounts).toEqual([account]);
  });

  it('stays out of public pages, and settings from before have none', () => {
    const settings = normalizeSettings({ ...getDefaultContent().settings, payment: { accounts: [account] } });
    expect(settings.payment.accounts).toHaveLength(1);
    expect(JSON.stringify(withoutPayment(settings))).not.toContain('123 456');
    expect(normalizeSettings({}).payment.accounts).toEqual([]);
  });
});
