import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { BlogEditorForm } from '@/components/forms/BlogEditorForm';
import { mergeEdits } from '@/features/cms/mergeEdits';
import type { BlogPost } from '@/features/cms/types';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }) }));

const csrfFetch = vi.fn();
vi.mock('@/lib/clientCsrf', () => ({ csrfFetch: (...args: unknown[]) => csrfFetch(...args) }));

const post: BlogPost = {
  id: 'post-1',
  title: 'Old title',
  excerpt: 'Excerpt',
  content: 'Content',
  author: 'Author',
  categoryId: null,
  tags: [],
  coverImage: '',
  status: 'draft',
  publishedAt: null,
  scheduledPublishAt: null,
  scheduledUnpublishAt: null,
  updatedAt: '2026-01-01T00:00:00.000Z',
  seo: { metaTitle: 'Meta', metaDescription: 'Description', slug: 'old-title', canonical: '', socialImage: '', noIndex: false }
};

const json = (body: unknown) => ({ ok: true, json: async () => body }) as Response;

describe('mergeEdits', () => {
  it('keeps fields edited after the save started and takes the rest from the server', () => {
    const sent = { title: 'A', status: 'draft', seo: { slug: 'a', metaTitle: 'A' } };
    const current = { ...sent, title: 'AB', seo: { ...sent.seo, metaTitle: 'AB' } };
    const saved = { title: 'A', status: 'published', seo: { slug: 'a-2', metaTitle: 'A' } };
    expect(mergeEdits(sent, current, saved)).toEqual({
      title: 'AB',
      status: 'published',
      seo: { slug: 'a-2', metaTitle: 'AB' }
    });
  });
});

describe('BlogEditorForm saves', () => {
  let releaseSave: () => void;
  let calls: string[];

  beforeEach(() => {
    calls = [];
    let server = post;
    const gate = new Promise<void>((resolve) => (releaseSave = resolve));
    csrfFetch.mockImplementation(async (url: string, init?: RequestInit) => {
      if (init?.method === 'PUT') {
        calls.push('save');
        await gate;
        server = JSON.parse(String(init.body)) as BlogPost;
        return json({ post: server });
      }
      if (init?.method === 'POST' && url === '/api/admin/blog') {
        calls.push('create');
        server = { ...(JSON.parse(String(init.body)) as BlogPost), id: 'new-1' };
        return json({ post: server });
      }
      if (url.endsWith('/publish')) {
        calls.push('publish');
        server = { ...server, status: 'published' };
        return json({ post: server });
      }
      return json({ categories: [], revisions: [] });
    });
  });

  it('keeps text typed while a save is running', async () => {
    render(<BlogEditorForm initialPost={post} />);
    const title = screen.getByPlaceholderText('Enter post title...');
    fireEvent.change(title, { target: { value: 'First' } });
    fireEvent.click(screen.getByRole('button', { name: /save post/i }));
    fireEvent.change(title, { target: { value: 'First and more' } });
    await act(async () => releaseSave());

    await waitFor(() => expect(screen.getByText('Post saved')).toBeInTheDocument());
    expect(title).toHaveValue('First and more');
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument();
  });

  it('saves open edits before publishing', async () => {
    render(<BlogEditorForm initialPost={post} />);
    const title = screen.getByPlaceholderText('Enter post title...');
    fireEvent.change(title, { target: { value: 'New title' } });
    releaseSave();
    fireEvent.click(screen.getByRole('button', { name: /publish now/i }));

    await waitFor(() => expect(screen.getByText('Post published')).toBeInTheDocument());
    expect(calls).toEqual(['save', 'publish']);
    expect(title).toHaveValue('New title');
  });

  it('creates a new post on the first save, not before', async () => {
    const blank = { ...post, id: '', title: '', updatedAt: '', seo: { ...post.seo, slug: '', metaTitle: '' } };
    render(<BlogEditorForm initialPost={blank} isNew />);
    await waitFor(() => expect(csrfFetch).toHaveBeenCalled());
    expect(calls).toEqual([]);
    expect(screen.queryByText('Delete post')).toBeNull();

    fireEvent.change(screen.getByPlaceholderText('Enter post title...'), { target: { value: 'Hello world' } });
    fireEvent.click(screen.getByRole('button', { name: /save post/i }));
    await screen.findByText('Post saved');
    expect(calls).toEqual(['create']);
    expect(window.location.pathname).toBe('/admin/blog/new-1');
    expect(screen.getByText('Delete post')).toBeInTheDocument();
  });
});
