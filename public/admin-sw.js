// Alerts for admins. Registered for /admin only. It handles no requests and caches nothing.

// Takes over open tabs right away, so that a click on an alert can move them.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

const isAdmin = (url) => url.origin === self.location.origin && (url.pathname === '/admin' || url.pathname.startsWith('/admin/'));

/** Only our own admin pages are opened. */
function adminPath(path) {
  try {
    const url = new URL(path, self.location.origin);
    return isAdmin(url) ? url.pathname + url.search : '/admin';
  } catch {
    return '/admin';
  }
}

self.addEventListener('push', (event) => {
  let message = {};
  try {
    message = event.data ? event.data.json() : {};
  } catch {}
  // A push without a shown notification makes the browser take the permission away.
  event.waitUntil(
    self.registration.showNotification(message.title || 'Vanaila Admin', {
      body: message.body || '',
      tag: message.tag,
      icon: '/admin-icons/icon-192.png',
      data: { path: adminPath(message.path || '/admin') }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const path = adminPath((event.notification.data && event.notification.data.path) || '/admin');
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const open = windows.find((client) => isAdmin(new URL(client.url)));
      if (open) {
        try {
          await open.focus();
          await open.navigate(path);
          return;
        } catch {
          // A tab that this worker does not control cannot be moved.
        }
      }
      await self.clients.openWindow(path);
    })()
  );
});
