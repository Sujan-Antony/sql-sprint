// Offline-first service worker for SQL Sprint
const CACHE = 'sqlsprint-v4';
const ASSETS = [
  './', './index.html', './styles.css', './app.js', './features.js', './engine.js', './jobs.js', './extras.js', './boot.js', './manifest.webmanifest',
  './content-part1.js', './content-part2.js', './content-part3.js', './content-part4.js',
  './content-part5.js', './content-part6.js', './content-gym1.js', './content-gym2.js',
  './icon-192.png', './icon-512.png', './maskable-512.png'
];
self.addEventListener('install', e => {
  // cache:'reload' bypasses the browser HTTP cache so an update never mixes old and new files
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // SQL engine files (DuckDB + apache-arrow, version-pinned URLs) are cached for offline use
  const cdn = url.hostname === 'cdn.jsdelivr.net' && /^\/npm\/(@duckdb\/duckdb-wasm|apache-arrow)@/.test(url.pathname);
  if (e.request.method !== 'GET' || (url.origin !== location.origin && !cdn)) return; // never cache AI calls
  const keep = res => { if (res && (res.ok || (cdn && res.type === 'opaque'))) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; };
  if (e.request.mode === 'navigate') { // network-first for the page, so new versions show up; cached copy offline
    e.respondWith(fetch(e.request).then(keep).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: !cdn }).then(hit => hit || fetch(e.request).then(keep)));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => list.length ? list[0].focus() : self.clients.openWindow('./index.html')));
});
