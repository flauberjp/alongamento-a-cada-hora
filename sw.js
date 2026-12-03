/* Alongamento a Cada Hora — service worker (PWA).
   Sem dependências: só cacheia o shell do app para uso offline.
   Os vídeos do YouTube NÃO são cacheados — precisam de internet. */

"use strict";

var CACHE_NAME = "alongamento-a-cada-hora-v1";
var APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.webmanifest",
  "./icon.svg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_SHELL);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE_NAME) return caches.delete(key);
        return undefined;
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function isAppShell(request) {
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return false;
  return APP_SHELL.some(function (asset) {
    var assetPath = new URL(asset, self.location.href).pathname;
    return assetPath === url.pathname || (asset === "./" && url.pathname.endsWith("/"));
  });
}

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  // Nunca cacheia nada de outra origem (YouTube, Google Fonts, etc.).
  if (url.origin !== self.location.origin) return;

  if (isAppShell(event.request)) {
    // Shell do app: cache primeiro, rede só se não estiver no cache.
    event.respondWith(
      caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
        if (cached) return cached;
        return fetch(event.request);
      })
    );
    return;
  }

  // Todo o resto (mesma origem): rede primeiro, cache como reserva offline.
  event.respondWith(
    fetch(event.request).then(function (response) {
      if (response && response.ok) {
        var copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, copy);
        });
      }
      return response;
    }).catch(function () {
      return caches.match(event.request, { ignoreSearch: true });
    })
  );
});
