// Change the number (v2, v3...) every time you publish changes
var VERSION = 'mezcla-v9';
var FILES = ['./','index.html','style.css','script.js','sound.js','pigments.js','manifest.json',
  'assets/main-background.png','assets/recipes-background.png',
  'assets/icons/icon-192.png','assets/icons/icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, {cache: 'reload'}); }));
  }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      if (k.indexOf('mezcla-') === 0 && k !== VERSION) return caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then(function (c) {
    return c.match(e.request, {ignoreSearch: true}).then(function (r) { return r || fetch(e.request); });
  }));
});
