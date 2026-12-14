/* ==========================================================================
   Neplit - service worker (offline app shell)
   Network first: always try the server so edits show up on the next reload
   without bumping CACHE_NAME; fall back to the cache when the server is
   stopped or the device is offline. No local font files ship with the app, so
   fonts resolve from the operating system.
   ========================================================================== */
'use strict';

var CACHE_NAME = 'neplit-v1';

var PRECACHE = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './js/layouts.js',
  './js/words.js',
  './js/exam.js',
  './js/app.js',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png'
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

function networkFirst(request) {
  return fetch(request).then(function (response) {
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
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(networkFirst(request));
});
