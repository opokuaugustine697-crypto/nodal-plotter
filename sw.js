// Offline cache: the app files are cached on install; MathJax and fonts are cached the first time they load.
var V = 'nodal-plotter-v22';
var CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './fonts/inter.woff2', './fonts/jakarta.woff2'];
var MJ = 'https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg.js';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(CORE.map(function (u) { return new Request(u, { cache: 'reload' }); })).then(function () { return c.add(new Request(MJ, { mode: 'cors' })).catch(function () { }); }); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (r.mode === 'navigate') {
    // network first so updates arrive, cache when offline
    e.respondWith(fetch(r.url, { cache: 'no-store', credentials: 'same-origin' }).then(function (res) { var cp = res.clone(); caches.open(V).then(function (c) { c.put('./index.html', cp); }); return res; }).catch(function () { return caches.match('./index.html'); }));
    return;
  }
  var mine = u.origin === location.origin || /cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.host);
  if (!mine) return;
  e.respondWith(caches.match(r).then(function (hit) {
    var net = fetch(r).then(function (res) { if (res && (res.ok || res.type === 'opaque')) { var cp = res.clone(); caches.open(V).then(function (c) { c.put(r, cp); }); } return res; }).catch(function () { return hit; });
    return hit || net;
  }));
});
