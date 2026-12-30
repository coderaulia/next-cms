import React, { useState } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import AdminBlogPage from '@/app/admin/blog/page';
import { getDefaultContent } from '@/features/cms/defaultContent';
import { queryBlogPosts, queryPortfolioProjects } from '@/features/cms/fileStore';

const nav = vi.hoisted(() => ({ query: '', listeners: new Set<() => void>() }));
const go = (url: string) => {
  nav.query = url.split('?')[1] ?? '';
  nav.listeners.forEach((listener) => listener());
};
const router = { replace: (url: string) => go(url), refresh: vi.fn() };
vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/blog',
  useRouter: () => router,
  useSearchParams: () => {
    const [, update] = useState(0);
    React.useEffect(() => {
      const listener = () => update((n) => n + 1);
      nav.listeners.add(listener);
      return () => void nav.listeners.delete(listener);
    }, []);
    return new URLSearchParams(nav.query);
  }
}));
vi.mock('@/components/AdminShell', () => ({
  AdminShell: ({ children }: { children: (user: unknown) => React.ReactNode }) => (
    <>{children({ permissions: ['content:edit', 'content:publish'] })}</>
  )
}));
const csrfFetch = vi.hoisted(() => vi.fn());
vi.mock('@/lib/clientCsrf', () => ({ csrfFetch }));

const post = getDefaultContent().blogPosts[0];
let total = 25;
let publishOk = true;

beforeEach(() => {
  go('');
  total = 25;
  publishOk = true;
  csrfFetch.mockImplementation(async (url: string) => {
    if (url.endsWith('/publish')) return { ok: publishOk };
    const params = new URL(url, 'http://localhost').searchParams;
    const count = params.get('q') ? 0 : total;
    const page = Number(params.get('page'));
    const posts = (page - 1) * 10 < count ? [post] : [];
    return { ok: true, json: async () => ({ posts, meta: { total: count, page, pageSize: 10, categories: [] } }) };
  });
});
afterEach(() => vi.clearAllMocks());

const searchBox = () => screen.findByPlaceholderText('Search by title or author');

describe('admin posts list', () => {
  it('keeps the search box while searching, and does not call an empty result a new blog', async () => {
    render(<AdminBlogPage />);
    const box = await searchBox();
    fireEvent.change(box, { target: { value: 'zzz' } });
    await waitFor(() => expect(nav.query).toBe('q=zzz'));
    await screen.findByText(/No posts match/);
    expect(await searchBox()).toBe(box);
    expect(screen.queryByText('Start the blog workflow')).toBeNull();
  });

  it('drops the filters when the menu link is clicked', async () => {
    go('?q=zzz&status=draft');
    render(<AdminBlogPage />);
    expect(await searchBox()).toHaveValue('zzz');
    act(() => go('/admin/blog'));
    await waitFor(async () => expect(await searchBox()).toHaveValue(''));
    expect(nav.query).toBe('');
  });

  it('goes to the last page that exists', async () => {
    go('?page=5');
    render(<AdminBlogPage />);
    await screen.findByText('Page 3 / 3');
    expect(nav.query).toBe('page=3');
  });

  it('shows the message of a failed bulk action', async () => {
    publishOk = false;
    render(<AdminBlogPage />);
    fireEvent.click(await screen.findByLabelText('Select all posts'));
    fireEvent.click(screen.getByText('Publish selected'));
    await screen.findByText('Updated 0/1 posts. 1 failed.');
  });
});

describe('sorting', () => {
  it('sorts posts by the date shown and projects by the date chosen', async () => {
    const { posts } = await queryBlogPosts({ includeDrafts: true, dateSort: 'newest' });
    const dates = posts.map((entry) => entry.publishedAt || entry.updatedAt);
    expect(dates).toEqual([...dates].sort().reverse());

    const { projects } = await queryPortfolioProjects({ includeDrafts: true, dateSort: 'oldest' });
    const updated = projects.map((entry) => entry.updatedAt);
    expect(updated).toEqual([...updated].sort());
  });
});
