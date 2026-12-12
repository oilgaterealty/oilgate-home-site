// Oilgate Universal Native Web Push Service Worker (VAPID, $0 cost)
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: 'Oilgate Notification', body: event.data ? event.data.text() : '' };
  }

  const title = typeof data.title === 'string' && data.title.trim() ? data.title.trim() : 'Oilgate';
  const body = typeof data.body === 'string' ? data.body : '';
  const url = typeof data.url === 'string' && data.url.trim() ? data.url.trim() : '/';
  const tag = typeof data.tag === 'string' && data.tag.trim() ? data.tag.trim() : 'oilgate-push';

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      icon: data.icon || '/favicon.png',
      badge: data.badge || '/favicon.png',
      data: {
        url,
        appId: data.appId || 'oilgate',
        category: data.category || 'agent_updates',
      },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification && event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      let resolved;
      try {
        resolved = new URL(targetUrl, self.location.origin).href;
      } catch {
        resolved = self.location.origin + '/';
      }
      for (const client of windowClients) {
        if (client.url === resolved && 'focus' in client) {
          return client.focus();
        }
      }
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          if ('navigate' in client) {
            return client.navigate(resolved).then(() => client.focus()).catch(() => client.focus());
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(resolved);
      }
      return undefined;
    })
  );
});