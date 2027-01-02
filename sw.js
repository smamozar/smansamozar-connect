/**
 * sw.js — Service Worker PWA SmansaMozar Connect v2
 * Aturan wajib: Aset statis cache-dulu + segarkan latar;
 * permintaan API Google Apps Script (script.google.com) TIDAK PERNAH di-cache!
 */
const CACHE_NAME = 'smansamozar-v2.1.0';
const STATIC_ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/config.js',
  './js/ikon.js',
  './js/core.js',
  './js/demo.js',
  './js/pages-utama.js',
  './js/pages-akademik.js',
  './js/pages-perangkat.js',
  './js/pages-nilai.js',
  './js/pages-kesiswaan.js',
  './js/pages-admin.js',
  './js/pages-gelombang2.js',
  './js/app.js',
  './manifest.json',
  './assets/logo-sman1-mojosari.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        STATIC_ASSETS.map((url) => cache.add(url).catch(() => null))
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : null)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // JANGAN pernah meng-cache API Google Apps Script atau OAuth Google
  if (
    url.origin.includes('script.google.com') ||
    url.origin.includes('script.googleusercontent.com') ||
    url.origin.includes('oauth2.googleapis.com')
  ) {
    return;
  }

  // Navigasi HTML: jaringan-dulu dengan cadangan cache offline
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Aset statis: cache-dulu + segarkan di latar (stale-while-revalidate)
  event.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || net;
    })
  );
});
