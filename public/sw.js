importScripts('https://storage.googleapis.com/workbox-cdn/releases/6.5.4/workbox-sw.js');

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          return caches.delete(cacheName);
        })
      );
    }).then(() => self.clients.claim())
  );
});

if (typeof workbox !== 'undefined') {
  workbox.precaching.precacheAndRoute(self.__WB_MANIFEST || []);

  const { registerRoute, NavigationRoute } = workbox.routing;
  const { NetworkFirst } = workbox.strategies;

  // Handle navigation requests (like / or /dashboard)
  const navigationRoute = new NavigationRoute(
    new NetworkFirst({
      cacheName: 'pages-cache',
      plugins: [
        {
          fetchDidFail: async () => {
            return await caches.match('/offline.html') || new Response('Offline', { status: 503 });
          },
          fetchDidSucceed: async ({ response }) => {
            // Cloudflare often returns 521, 522, 530, or generic 502 for origin offline
            if (!response.ok && response.status >= 500 && response.status < 600) {
              const offlinePage = await caches.match('/offline.html');
              if (offlinePage) return offlinePage;
            }
            return response;
          }
        }
      ]
    })
  );

  registerRoute(navigationRoute);
}

self.addEventListener('push', function(event) {
  if (event.data) {
    try {
      const data = event.data.json();
      const title = data.title || 'Aetheria Alert';
      const options = {
        body: data.body || 'You have a new notification.',
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        data: data.url || '/'
      };
      
      event.waitUntil(
        self.registration.showNotification(title, options)
      );
    } catch (e) {
      console.error('Push data is not JSON:', event.data.text());
    }
  }
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data)
  );
});
