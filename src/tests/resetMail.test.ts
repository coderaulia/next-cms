import { afterEach, describe, expect, it, vi } from 'vitest';

const findCustomerForReset = vi.fn();
const makeResetToken = vi.fn();
const sendMail = vi.fn();
vi.mock('@/features/invitations/customers', () => ({ findCustomerForReset, makeResetToken }));
vi.mock('@/services/mail', () => ({ mailSender: 'Vanaila', sendMail }));

const { resetLink, resetMail, sendResetLink } = await import('@/features/invitations/resetMail');

afterEach(() => { vi.clearAllMocks(); vi.unstubAllEnvs(); });

describe('reset mail', () => {
  it('takes the address of the site from the settings, with /id for Indonesian', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://example.com/');
    expect(resetLink('abc', 'en')).toBe('https://example.com/my-invitations#reset=abc');
    expect(resetLink('abc', 'id')).toBe('https://example.com/id/my-invitations#reset=abc');
  });

  it('escapes the name in the HTML version', () => {
    const mail = resetMail('<img src=x> & "Ana"', 'https://example.com/#reset=abc', 'id');
    expect(mail.html).not.toContain('<img');
    expect(mail.html).toContain('&lt;img src=x&gt; &amp; &quot;Ana&quot;');
    expect(mail.text).toContain('https://example.com/#reset=abc');
    expect(mail.text).toContain('satu jam');
  });

  it('sends a link that works for one hour', async () => {
    findCustomerForReset.mockResolvedValue({ id: 'c1', name: 'Ana', email: 'ana@example.com' });
    makeResetToken.mockResolvedValue('token');
    await sendResetLink('ana@example.com', 'en');
    expect(makeResetToken).toHaveBeenCalledWith('c1', 1);
    expect(sendMail.mock.calls[0][0].to).toEqual(['ana@example.com']);
  });

  it('sends nothing without an account', async () => {
    findCustomerForReset.mockResolvedValue(null);
    await sendResetLink('nobody@example.com', 'en');
    expect(makeResetToken).not.toHaveBeenCalled();
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('logs only a short code when sending fails', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    findCustomerForReset.mockResolvedValue({ id: 'c1', name: 'Ana', email: 'ana@example.com' });
    makeResetToken.mockResolvedValue('secret-token');
    sendMail.mockRejectedValue(Object.assign(new Error('ana@example.com secret-token'), { code: 'EAUTH' }));
    await sendResetLink('ana@example.com', 'en');
    expect(log.mock.calls).toEqual([['[reset-mail] not sent: EAUTH']]);
    log.mockRestore();
  });
});
