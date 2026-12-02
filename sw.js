/* Service worker Menfess: menerima notifikasi push dari server dan menampilkannya. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'Menfess baru 💌';
  // tag = id menfess: kalau perangkat yang sama menerima pesan yang sama 2x, notifikasinya menyatu (tidak dobel)
  const tag = d.tag || (d.id ? 'menfess-' + d.id : 'menfess');
  const opt = { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag, data: { url: d.url || './#admin' } };
  // Wajib SELALU menampilkan notifikasi. Kalau gagal (mis. ikon bermasalah), tampilkan versi polos
  // supaya Chrome tidak memunculkan peringatan bawaan "situs ini diperbarui di latar belakang".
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
