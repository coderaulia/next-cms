'use client';

import { Plus, Trash2 } from 'lucide-react';

import { maxPaymentAccounts } from '@/features/cms/payment';
import type { PaymentAccount, PaymentSettings } from '@/features/cms/types';

/** Settings → Payment: the bank accounts and e-wallets customers pay to. */
export function PaymentAccountsEditor({ payment, onChange }: { payment: PaymentSettings; onChange: (payment: PaymentSettings) => void }) {
  const { accounts } = payment;
  const setAccounts = (next: PaymentAccount[]) => onChange({ ...payment, accounts: next });
  const set = (index: number, patch: Partial<PaymentAccount>) => setAccounts(accounts.map((account, i) => (i === index ? { ...account, ...patch } : account)));

  return (
    <div className="flex flex-col gap-4">
      <p className="admin-subtle" style={{ margin: 0 }}>
        Customers see these accounts after they order a wedding invitation, with the amount and a button to send the proof on WhatsApp.
        Without an account here, they only get the WhatsApp button.
      </p>
      {accounts.map((account, index) => {
        const unfinished = !account.bank.trim() || !account.number.trim() || !account.name.trim();
        return (
          <fieldset key={index} className="rounded-lg p-4 bg-slate-50 border border-slate-200" style={{ margin: 0 }}>
            <legend className="font-semibold">Account {index + 1}</legend>
            <div className="admin-grid-2">
              <label>Bank or e-wallet<input value={account.bank} maxLength={40} placeholder="BCA" onChange={(event) => set(index, { bank: event.target.value })} /></label>
              <label>Account number<input value={account.number} maxLength={40} inputMode="numeric" autoComplete="off" placeholder="1234567890" onChange={(event) => set(index, { number: event.target.value.replace(/[^\d\s-]/g, '') })} /></label>
              <label>Account holder<input value={account.name} maxLength={80} placeholder="PT …" onChange={(event) => set(index, { name: event.target.value })} /></label>
            </div>
            <div className="flex items-center gap-4 flex-wrap" style={{ marginTop: 12 }}>
              <label className="cursor-pointer" style={{ display: 'inline-flex', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" style={{ width: 'auto' }} checked={account.enabled} onChange={(event) => set(index, { enabled: event.target.checked })} /> Show to customers
              </label>
              <button
                type="button" className="v2-btn v2-btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#dc2626' }}
                onClick={() => setAccounts(accounts.filter((_, i) => i !== index))} aria-label={`Remove account ${index + 1}`}
              >
                <Trash2 size={14} aria-hidden="true" /> Remove
              </button>
              {unfinished ? <small className="error">Fill in all three. Until then customers do not see this account.</small> : null}
            </div>
          </fieldset>
        );
      })}
      {accounts.length < maxPaymentAccounts ? (
        <div>
          <button type="button" className="v2-btn v2-btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={() => setAccounts([...accounts, { bank: '', number: '', name: '', enabled: true }])}>
            <Plus size={14} aria-hidden="true" /> Add account
          </button>
        </div>
      ) : null}
      <div className="admin-grid-2">
        <label>Note in Indonesian (optional)<textarea rows={3} maxLength={500} value={payment.noteId} placeholder="Pembayaran kami periksa setiap hari kerja." onChange={(event) => onChange({ ...payment, noteId: event.target.value })} /></label>
        <label>Note in English (optional)<textarea rows={3} maxLength={500} value={payment.noteEn} placeholder="We check payments every working day." onChange={(event) => onChange({ ...payment, noteEn: event.target.value })} /></label>
      </div>
      <p className="admin-subtle" style={{ margin: 0 }}>Press “Save settings” at the top. Every change is recorded in the audit log.</p>
    </div>
  );
}
