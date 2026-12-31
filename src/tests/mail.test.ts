import { describe, expect, it, vi } from 'vitest';

import { emailDocument, linkify, stripEmailHtml } from '@/features/mail/html';
import { mailError } from '@/features/mail/imap';
import {
  contentDisposition,
  draftFromQuery,
  hasAttachment,
  htmlToText,
  readStructure,
  replyRecipients,
  replySubject,
  splitAddresses,
  threadHeaders,
  toAddresses,
  validateOutgoing
} from '@/features/mail/parse';

vi.mock('@/features/cms/adminAuth', () => ({
  assertAdminPermission: vi.fn(async () => ({ session: { user: { id: 'u1' } } })),
  logAdminAuditEvent: vi.fn()
}));

const person = (address: string, name = '') => ({ name, address });

describe('mail helpers', () => {
  it('finds the text, the pictures and the files', () => {
    const root = {
      type: 'multipart/mixed',
      childNodes: [
        { type: 'multipart/related', childNodes: [{ part: '1.1', type: 'text/html' }, { part: '1.2', type: 'image/png', id: '<pic@x>', disposition: 'inline' }] },
        { part: '2', type: 'text/plain', disposition: 'attachment', dispositionParameters: { filename: '../a\u202Efdp.exe' } }
      ]
    };
    const parts = readStructure(root);
    expect(parts.text).toBeNull();
    expect(parts.html?.part).toBe('1.1');
    expect(parts.files.map(({ part, name, cid }) => [part, name, cid])).toEqual([['1.2', 'attachment', 'pic@x'], ['2', '_afdp.exe', '']]);
    expect(hasAttachment(root)).toBe(true);
    expect(hasAttachment(root.childNodes[0])).toBe(false);
    expect(readStructure({ type: 'text/plain' }).text?.part).toBe('1');
  });

  it('keeps a download header to safe characters', () => {
    const header = contentDisposition('é "x"\r\nSet-Cookie: y.pdf');
    expect(header).not.toMatch(/[\r\n]/);
    expect(header).toContain('filename="_ _x_ Set-Cookie_ y.pdf"');
    expect(header).toContain("filename*=UTF-8''%C3%A9%20");
    expect(() => contentDisposition(`${'a'.repeat(149)}\u{1F600}`)).not.toThrow();
  });

  it('strips hidden characters from names', () => {
    expect(toAddresses([{ name: 'Bank\u202E\r\n', address: 'a@example.com' }])).toEqual([person('a@example.com', 'Bank')]);
  });

  it('replies to the right people with one Re:', () => {
    const message = {
      mailbox: 'me@example.com',
      from: [person('a@example.com')],
      replyTo: [person('r@example.com')],
      to: [person('ME@example.com'), person('b@example.com')],
      cc: [person('c@example.com'), person('b@example.com')]
    };
    expect(replyRecipients(message, true)).toEqual({ to: ['r@example.com'], cc: ['b@example.com', 'c@example.com'] });
    expect(replyRecipients({ ...message, replyTo: [] }, false)).toEqual({ to: ['a@example.com'], cc: [] });
    expect(replyRecipients({ ...message, from: [person('me@example.com')], replyTo: [] }, false).to).toEqual(['b@example.com']);
    expect(replySubject('RE: re[2]: Hello')).toBe('Re: Hello');
  });

  it('builds the headers of a conversation from the original', () => {
    expect(threadHeaders('<c@x>', '<a@x> <b@x>', '')).toEqual({ inReplyTo: '<c@x>', references: ['<a@x>', '<b@x>', '<c@x>'] });
    expect(threadHeaders('<c@x>\r\nBcc: z', '', '<b@x>').references).toEqual(['<b@x>', '<c@x>']);
    expect(threadHeaders('', '<a@x>', '')).toEqual({});
  });

  it('checks what is about to be sent', () => {
    const mail = { to: ['a@example.com'], cc: [], subject: 'Hi', text: 'Hello', sendId: 'abcdefgh-1' };
    expect(validateOutgoing(mail)).toMatchObject({ to: ['a@example.com'], reply: null });
    for (const wrong of [
      { to: [] },
      { to: ['a@example.com\r\nBcc: x@example.com'] },
      { cc: Array(10).fill('b@example.com') },
      { subject: 'a\nb' },
      { text: 'é'.repeat(60_000) },
      { sendId: '' },
      { reply: { folder: 'INBOX', uid: 1, uidValidity: '1' } }
    ]) {
      expect(typeof validateOutgoing({ ...mail, ...wrong })).toBe('string');
    }
    expect(splitAddresses('"Doe, J" <j@example.com>; k@example.com')).toEqual(['j@example.com', 'k@example.com']);
    expect(splitAddresses('nope')).toBeNull();
    expect(draftFromQuery('?to=a@example.com&name=Ana&subject=Hi')).toEqual({ to: 'a@example.com', subject: 'Hi', text: 'Hi Ana,\n\n' });
    expect(draftFromQuery('?to=a@example.com,b@example.com')).toBeNull();
  });

  it('turns HTML into text for quoting', () => {
    expect(htmlToText('<style>p{}</style><p>A &amp; B</p><div>&#233;<br>x</div>')).toBe('A & B\né\nx');
  });
});

describe('HTML email', () => {
  const hostile = '<BASE href=x><scr<meta>ipt>alert(1)</script><meta http-equiv="refresh" content="0;url=x>y"><iframe src=x></iframe><form action=x><a href="https://example.com" target="_self">l</a>';

  it('removes what could act', () => {
    const clean = stripEmailHtml(hostile);
    expect(clean).not.toMatch(/<\/?(base|meta|script|iframe|form)|_self|url=x/i);
    expect(clean).toContain('href="https://example.com"');
  });

  it('loads outside pictures only when asked, under our policy first', () => {
    expect(emailDocument('<p>x</p>', false)).toContain('img-src data:;');
    expect(emailDocument('<p>x</p>', true)).toContain('img-src data: https:;');
    expect(emailDocument(hostile, false).indexOf('Content-Security-Policy')).toBeLessThan(emailDocument(hostile, false).indexOf('alert'));
  });

  it('links only web and mail addresses in plain text', () => {
    const pieces = linkify('see https://example.com/a. javascript:alert(1) mailto:a@example.com');
    expect(pieces.flatMap(({ href }) => href ?? [])).toEqual(['https://example.com/a', 'mailto:a@example.com']);
  });
});

describe('errors and routes', () => {
  it('keeps only a code of what the server said', () => {
    expect(mailError({ authenticationFailed: true }).code).toBe('wrong_password');
    expect(mailError({ code: 'ECONNREFUSED' }).code).toBe('unreachable');
    expect(mailError({ code: 'GREETING_TIMEOUT' }).code).toBe('timeout');
    expect(mailError(new Error('LOGIN secret failed')).message).toBe('failed');
  });

  it('answers 503 without a mailbox', async () => {
    vi.stubEnv('MAILBOX_USER', '');
    const { GET } = await import('@/app/api/admin/mail/messages/route');
    const response = await GET(new Request('http://localhost/api/admin/mail/messages'));
    expect(response.status).toBe(503);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toMatchObject({ error: 'not_configured' });
    vi.unstubAllEnvs();
  });
});
