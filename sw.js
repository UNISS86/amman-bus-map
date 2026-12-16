// Offline support: keeps the app, its data and the map library on the phone.
const V = 'amman-bus-v202612160916';
const SHELL = ['./', './index.html', './data.js', './base.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('.pdf')) return; // the print map always comes fresh from the site
  if (!e.request.url.startsWith(self.location.origin) && !e.request.url.includes('cdnjs')) return; // satellite photos etc. are not saved on the phone
  // serve the saved copy at once, refresh it in the background
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch: true});
    const net = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
