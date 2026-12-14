// Keeps the app's own pages on the phone so it opens without internet.
// It stores only the app's files, never anything the person types.
// English and Kannada are stored at install; another language is stored
// the first time someone picks it, so the download stays small.
var CACHE = "medical-opinion-v22";
var FILES = ['./', './index.html', './lang/en.js', './lang/kn.js', './privacy.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'];
self.addEventListener('install', function(e){ e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES.map(function(f){ return new Request(f, {cache: "reload"}); })); })); self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); })); })); self.clients.claim(); });
self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // The page itself: get the newest copy when online, so a phone never stays on an old version.
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(function(res){
      if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, copy); }); }
      return res;
    }).catch(function(){ return caches.match(e.request, {ignoreSearch: true}).then(function(r){ return r || caches.match('./index.html'); }); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(r){
    return r || fetch(e.request).then(function(res){
      if (res.ok && /\/lang\/[a-z]{2}\.js$/.test(new URL(e.request.url).pathname)) {
        var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
      }
      return res;
    });
  }));
});
