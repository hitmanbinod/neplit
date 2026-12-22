/* ==========================================================================
   Neplit - service worker (offline app shell)
   Zero-stale network first: every same-origin GET is fetched from the
   network with cache: 'no-store', so the browser's HTTP disk cache can
   never hand back an older index.html / styles.css / js file. Fresh 200
   responses refresh the neplit-v1 cache; the cache is only consulted when
   the network truly fails (server stopped, device offline). Bundled
   Noto Sans Devanagari woff2 fonts are precached alongside the app shell
   so Devanagari conjunct metrics stay consistent completely offline.
   ========================================================================== */
'use strict';

var CACHE_NAME = 'neplit-v14';

var PRECACHE = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './js/layouts.js',
  './js/words.js',
  './js/words-default.js',
  './js/exam.js',
  './js/app.js',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/fonts/NotoSansDevanagari-Regular.woff2',
  './assets/fonts/NotoSansDevanagari-Medium.woff2',
  './assets/fonts/NotoSansDevanagari-SemiBold.woff2'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) { return cache.addAll(PRECACHE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (names) {
        return Promise.all(names.map(function (name) {
          if (name === CACHE_NAME) return null;
          return caches.delete(name);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

function cachePut(request, response) {
  return caches.open(CACHE_NAME).then(function (cache) {
    return cache.put(request, response);
  });
}

/* A bypass-cache copy of the request. Constructing from a navigate-mode
   request throws in some engines, so fall back to a plain URL request. */
function freshRequest(request) {
  try {
    return new Request(request, { cache: 'no-store' });
  } catch (e) {
    return new Request(request.url, {
      cache: 'no-store',
      credentials: request.credentials,
      headers: request.headers
    });
  }
}

function cacheFirst(request) {
  return caches.match(request).then(function (cached) {
    if (cached) return cached;
    return fetch(request).then(function (response) {
      if (response && response.status === 200 && response.type === 'basic') {
        return cachePut(request, response.clone())
          .catch(function () { return null; })
          .then(function () { return response; });
      }
      return response;
    });
  });
}

function networkFirst(request) {
  return fetch(freshRequest(request)).then(function (response) {
    /* Only store clean first-party 200s. Opaque, redirect and error
       responses stay network-only. */
    if (response && response.status === 200 && response.type === 'basic') {
      return cachePut(request, response.clone())
        .catch(function () { return null; }) /* quota/private-mode failures must not break serving */
        .then(function () { return response; });
    }
    return response;
  }).catch(function () {
    return caches.match(request).then(function (cached) {
      if (cached) return cached;
      if (request.mode === 'navigate') {
        return caches.match('./index.html').then(function (shell) {
          return shell || Response.error();
        });
      }
      return Response.error();
    });
  });
}

self.addEventListener('fetch', function (event) {
  var request = event.request;

  /* Cross-origin requests and anything that is not a plain GET pass through
     untouched. */
  if (request.method !== 'GET') return;
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/api/') === 0) return;

  if (/\.(?:woff2?|png|svg|ico)$/i.test(url.pathname)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  event.respondWith(networkFirst(request));
});
