/* Menfess service worker: receives push notifications from the server and shows them. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'New menfess 💌';
  // tag = menfess id: if the same device receives the same message twice, the notifications merge (no duplicates)
  const tag = d.tag || (d.id ? 'menfess-' + d.id : 'menfess');
  const opt = { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag, data: { url: d.url || './#admin' } };
  // Always show a notification. If it fails (e.g. a broken icon), show a plain one so Chrome
  // does not display its built-in "this site was updated in the background" warning.
  e.waitUntil(
    self.registration.showNotification(title, opt)
      .catch(() => self.registration.showNotification(title, { body: opt.body, tag }))
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './#admin', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) {
      if ('focus' in c) {
        return c.focus().then(() => ('navigate' in c ? c.navigate(url).catch(() => {}) : null)).catch(() => {});
      }
    }
    return self.clients.openWindow(url);
  }));
});
