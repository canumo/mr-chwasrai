// Mr Chwasrai offline cache. tools/build_site.py stamps VERSION with a hash of the files,
// so a new release replaces the old cache the next time the app is opened online.
const VERSION = '015a7a8191b9';
const CACHE = 'mr-chwasrai-' + VERSION;
const FILES = ['./', './index.html', './bratwurst.jpg', './fonts/lilita.woff2', './fonts/fredoka.woff2',
  './icon.svg', './icon-180.png', './icon-192.png', './icon-512.png', './manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('mr-chwasrai-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Cache first (works with no signal), refreshed from the network in the background when there is one.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin || req.url.endsWith('.apk')) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req, {ignoreSearch: true});
    const net = fetch(req).then(r => { if (r.ok && r.type === 'basic') c.put(req, r.clone()); return r; });
    if (hit) { net.catch(() => {}); return hit; }
    return net;
  })());
});
