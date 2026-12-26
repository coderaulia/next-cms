// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { invitationPlans } from '@/config/invitation-plans';
import { readFormWithLimit } from '@/services/requestSecurity';

const sent = async (size: number, claimed?: number) => {
  const form = new FormData();
  form.set('file', new File([new Uint8Array(size)], 'x.jpg', { type: 'image/jpeg' }));
  const whole = new Response(form);
  const headers = new Headers({ 'content-type': whole.headers.get('content-type')! });
  if (claimed !== undefined) headers.set('content-length', String(claimed));
  return new Request('http://localhost', { method: 'POST', headers, body: await whole.arrayBuffer() });
};

describe('sent forms', () => {
  it('reads a form that fits', async () => {
    const file = (await readFormWithLimit(await sent(1000), 2000))?.get('file') as File;
    expect([file.size, file.type]).toEqual([1000, 'image/jpeg']);
  });

  it('stops at the limit, whatever size the sender claims', async () => {
    expect(await readFormWithLimit(await sent(3000), 2000)).toBeNull();
    expect(await readFormWithLimit(await sent(3000, 10), 2000)).toBeNull();
    expect(await readFormWithLimit(await sent(10, 9999), 2000)).toBeNull();
  });
});

it('every package allows photos of 1 to 2 MB', () => {
  for (const plan of invitationPlans) {
    expect(plan.photoMb).toBeGreaterThanOrEqual(1);
    expect(plan.photoMb).toBeLessThanOrEqual(2);
  }
});
