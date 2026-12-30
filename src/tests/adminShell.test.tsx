import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AdminShell } from '@/components/AdminShell';
import { NotificationBell } from '@/components/admin/NotificationBell';
import { primeAdminSession } from '@/features/cms/adminClientAuth';
import { csrfFetch } from '@/lib/clientCsrf';

const router = { replace: vi.fn(), refresh: vi.fn() };
vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/blog',
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams()
}));

const fetchMock = vi.fn();
const answer = (status: number, body: unknown = {}) => ({ ok: status < 400, status, json: async () => body }) as Response;

beforeEach(() => {
  router.replace.mockClear();
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockResolvedValue(answer(200, { notifications: [] }));
  primeAdminSession({ id: 'u1', email: 'a@example.com', displayName: 'A', role: 'admin', permissions: [] } as never);
});
afterEach(() => vi.unstubAllGlobals());

describe('expired session', () => {
  const expire = async () => {
    fetchMock.mockResolvedValue(answer(401));
    await act(async () => {
      await csrfFetch('/api/admin/blog');
    });
  };

  it('goes to the login page', async () => {
    render(<AdminShell title="Posts">{() => <input aria-label="field" />}</AdminShell>);
    await screen.findByLabelText('field');
    await expire();
    expect(router.replace).toHaveBeenCalledWith('/admin/login?next=%2Fadmin%2Fblog');
  });

  it('keeps the page and shows a message when something was typed', async () => {
    render(<AdminShell title="Posts">{() => <input aria-label="field" />}</AdminShell>);
    fireEvent.input(await screen.findByLabelText('field'), { target: { value: 'work' } });
    await expire();
    expect(router.replace).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Your session has expired');
    expect(screen.getByLabelText('field')).toHaveValue('work');
  });
});

describe('NotificationBell', () => {
  it('sends the action in the request body, where the API reads it', async () => {
    fetchMock.mockResolvedValue(
      answer(200, { notifications: [{ id: 'n1', type: 'x', title: 'Hi', message: '', read: false, createdAt: new Date().toISOString() }] })
    );
    render(<NotificationBell />);
    fireEvent.click(screen.getByLabelText('Notifications'));
    fireEvent.click(await screen.findByLabelText('Mark as read'));
    fireEvent.click(screen.getByText('Mark all read'));
    await waitFor(() => {
      const bodies = fetchMock.mock.calls.filter(([, init]) => init?.method === 'PUT').map(([, init]) => JSON.parse(init.body));
      expect(bodies).toEqual([{ action: 'mark_read', notificationId: 'n1' }, { action: 'mark_all_read' }]);
    });
  });
});
