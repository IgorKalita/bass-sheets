// Offline cache: the app opens from cache first, then refreshes itself in the background when there is a network.
const C = 'bass-sheets-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './fonts.css', './icon-180.png', './icon-192.png', './icon-512.png',
  './fonts/IBMPlexMono-400-cyrillic.woff2', './fonts/IBMPlexMono-400-latin.woff2', './fonts/IBMPlexMono-600-cyrillic.woff2',
  './fonts/IBMPlexMono-600-latin.woff2', './fonts/Onest-400-cyrillic.woff2', './fonts/Onest-400-latin.woff2',
  './fonts/Unbounded-700-cyrillic.woff2', './fonts/Unbounded-700-latin.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(C).then(async c => {
    const key = r.mode === 'navigate' ? './index.html' : r;
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res && res.ok) c.put(key, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
