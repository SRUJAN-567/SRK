const CACHE_NAME = 'lost-and-found-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/dashboard.html',
  '/listings.html',
  '/profile.html',
  '/chat.html',
  '/style.css',
  '/js/app.js',
  '/js/auth.js',
  '/js/dashboard.js',
  '/js/listings.js',
  '/js/profile.js',
  '/js/chat.js',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// Install Event - cache core static files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Activate Event - clean up old caches
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Fetch Event - Serve from Cache if Offline, or fetch from network
self.addEventListener('fetch', event => {
  // Only cache GET requests, skip API calls to the backend
  if (event.request.method !== 'GET' || event.request.url.includes('/api/') || event.request.url.includes('/socket.io/')) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        // Not in cache - fetch from network
        return fetch(event.request).catch(() => {
          // Fallback if offline and not in cache
          if (event.request.headers.get('accept').includes('text/html')) {
            // Return offline page if configured, or just index
            return caches.match('/index.html');
          }
        });
      })
  );
});
