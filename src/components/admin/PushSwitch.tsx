'use client';

import { useEffect, useState } from 'react';

import { preparePush, pushState, testPush, turnOffPush, turnOnPush, type PushState } from '@/features/alerts/browser';

export function PushSwitch() {
  const [state, setState] = useState<PushState | null>(null);
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const fail = (error: unknown) => setMessage(error instanceof Error ? error.message : 'That did not work. Try again.');

  useEffect(() => {
    void pushState()
      .then(async (next) => {
        setState(next);
        if (next === 'off') setKey(await preparePush());
      })
      .catch(fail);
  }, []);

  const run = async (work: () => Promise<unknown>, done = '') => {
    setBusy(true);
    setMessage('');
    try {
      await work();
      const next = await pushState();
      setState(next);
      if (next === 'off') setKey(await preparePush());
      setMessage(done);
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  };

  if (!state) return null;
  return (
    <div className="admin-notification-push">
      {state === 'unsupported' && <p>This browser cannot show alerts.</p>}
      {state === 'install' && <p>For alerts on iPhone or iPad, tap Share, then Add to Home Screen, and open the admin from there.</p>}
      {state === 'blocked' && <p>Alerts are blocked. Allow notifications for this site in your browser settings.</p>}
      {state === 'off' && (
        <button type="button" disabled={busy || !key} onClick={() => void run(() => turnOnPush(key))}>
          Turn on alerts on this device
        </button>
      )}
      {state === 'on' && (
        <>
          <p>Alerts are on for this device</p>
          <button type="button" disabled={busy} onClick={() => void run(testPush, 'Test sent.')}>Send a test</button>
          <button type="button" disabled={busy} onClick={() => void run(turnOffPush)}>Turn off</button>
        </>
      )}
      {message && <p role="status">{message}</p>}
    </div>
  );
}
