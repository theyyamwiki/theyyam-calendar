/* തെയ്യം കലണ്ടർ — ലളിതമായ service worker
   പേജും ഐക്കണുകളും മാത്രം കാഷെ ചെയ്യും (ഓഫ്‌ലൈനിൽ തുറക്കാൻ).
   API വിളികൾ (Apps Script) ഒരിക്കലും കാഷെ ചെയ്യില്ല. */
const CACHE = 'tc-s-v1';
const SHELL = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png', 'logo-48.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;                       // POST (API) തൊടില്ല
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;        // Google / GitHub raw ലിങ്കുകൾ തൊടില്ല
  // നെറ്റ്‌വർക്ക് ആദ്യം; പരാജയപ്പെട്ടാൽ കാഷെ
  e.respondWith(
    fetch(req).then(function (res) {
      const copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      return res;
    }).catch(function () { return caches.match(req).then(function (r) { return r || caches.match('./'); }); })
  );
});
