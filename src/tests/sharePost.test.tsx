import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';

import { SharePost } from '@/components/pages/SharePost';

vi.mock('@/i18n/navigation', () => ({ Link: 'a' }));

const title = 'Fees & "hidden" costs: 100% explained?';
const url = 'https://vanaila.com/id/blog/fees';

const show = (locale: string) =>
  render(
    <NextIntlClientProvider locale={locale} messages={{}}>
      <SharePost title={title} url={url} />
    </NextIntlClientProvider>
  );
const link = (name: string) => new URL(screen.getByRole('link', { name }).getAttribute('href') ?? '');

describe('share links under a post', () => {
  it('carry the address, tagged with the network, and the title', () => {
    show('en');
    const tagged = (place: string) => `${url}?utm_source=${place}&utm_medium=share&utm_campaign=blog`;
    expect(link('Share on Facebook').searchParams.get('u')).toBe(tagged('facebook'));
    expect(link('Share on LinkedIn').searchParams.get('url')).toBe(tagged('linkedin'));
    expect(link('Share on X').searchParams.get('text')).toBe(title);
    expect(link('Share on X').searchParams.get('url')).toBe(tagged('x'));
    expect(link('Share by Email').searchParams.get('subject')).toBe(title);
    expect(link('Share by Email').searchParams.get('body')).toContain(url);
  });

  it('are in Indonesian on the Indonesian site', () => {
    show('id');
    expect(link('Bagikan lewat Email').protocol).toBe('mailto:');
  });
});
