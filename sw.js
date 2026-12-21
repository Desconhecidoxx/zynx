// Zynx: recebe as notificações com o site fechado (Web Push) e abre a conversa ao tocar.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const open = wins.find((c) => c.visibilityState === 'visible' && c.focused);
    await self.registration.showNotification(d.title || 'Zynx', {
      body: d.body || 'Nova mensagem',
      tag: d.tag || 'zynx',
      renotify: true,
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      data: { key: d.key || '' },
    });
    // Com o Zynx aberto na frente, o próprio site já avisa: some com a notificação na hora.
    if (open) {
      const list = await self.registration.getNotifications({ tag: d.tag || 'zynx' });
      list.forEach((n) => n.close());
    }
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const key = (e.notification.data && e.notification.data.key) || '';
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const win = wins[0];
    if (win) {
      await win.focus();
      win.postMessage({ type: 'zynx-open', key });
      return;
    }
    await self.clients.openWindow(key ? `./?open=${encodeURIComponent(key)}` : './');
  })());
});
