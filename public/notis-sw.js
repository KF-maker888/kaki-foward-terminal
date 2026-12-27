// Klik notis peranti: buka berita asal.
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = e.notification.data && e.notification.data.url;
  if (/^https?:\/\//i.test(url || '')) e.waitUntil(self.clients.openWindow(url));
});
