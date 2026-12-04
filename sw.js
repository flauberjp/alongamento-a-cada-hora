/* Alongamento a Cada Hora — service worker (PWA).
   Sem dependências: só cacheia o shell do app para uso offline.
   Os vídeos do YouTube NÃO são cacheados — precisam de internet. */

"use strict";

var CACHE_NAME = "alongamento-a-cada-hora-v11";
var WIDGET_CACHE_NAME = "alongamento-widget-v1";
var WIDGET_TAG = "alongamento-hoje";
var APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.webmanifest",
  "./icon.svg",
  "./widgets/alongamento-template.json",
  "./widgets/alongamento-data.json"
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

/* A página pede para o worker em espera assumir na hora (quando o
   usuário toca em "Atualizar agora" no aviso de nova versão). */
self.addEventListener("message", function (event) {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE_NAME && key !== WIDGET_CACHE_NAME) return caches.delete(key);
        return undefined;
      }));
    }).then(function () {
      return self.clients.claim();
    }).then(function () {
      // Atualiza widgets já instalados para não ficarem vazios.
      return updateAllWidgets();
    }).catch(function () { /* sem API de widgets: ignora */ })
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

/* ------------------------------------------------------------------ */
/* Widget do Painel de Widgets do Windows 11 (PWA Widgets, Edge).     */
/* Docs: Microsoft Learn, "Display a PWA widget in the Windows        */
/* Widgets Board" — manifest "widgets", Adaptive Card 1.5, eventos    */
/* widgetinstall / widgetuninstall / widgetresume / widgetclick e      */
/* self.widgets.updateByTag / getByTag. Recurso experimental, só no    */
/* Edge no Windows 11; outros navegadores ignoram o membro "widgets". */
/*                                                                     */
/* Limite honesto: o service worker NÃO lê o localStorage da página.   */
/* O progresso de hoje chega ao widget por um "instantâneo" que a      */
/* página grava no Cache Storage (cache "alongamento-widget-v1", na    */
/* mesma URL do arquivo de dados do widget). Sem esse instantâneo      */
/* (app nunca aberto, ou dados de outro dia), o widget mostra o        */
/* próximo alongamento calculado pela hora atual e pede para abrir o   */
/* app para sincronizar o progresso.                                   */
/* ------------------------------------------------------------------ */

var WIDGET_SLOT_HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
var WIDGET_SUGGESTIONS = [
  "Pescoço e ombros", "Coluna e costas", "Punhos e mãos",
  "Quadril e pernas", "Pausa do meio-dia", "Peito e postura",
  "Laterais do tronco", "Pernas e panturrilhas", "Corpo todo para fechar o dia"
];
var WIDGET_DEFAULT_WEEKDAYS = [false, true, true, true, true, true, false]; // dom–sáb

function widgetPad(n) { return String(n).padStart(2, "0"); }
function widgetDateKey(d) {
  return d.getFullYear() + "-" + widgetPad(d.getMonth() + 1) + "-" + widgetPad(d.getDate());
}
function widgetWeekdayName(d) {
  try {
    return new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(d);
  } catch (e) { return ""; }
}

/* Lê o instantâneo gravado pela página (ou null se não houver). */
function readWidgetSnapshot() {
  return caches.open(WIDGET_CACHE_NAME).then(function (cache) {
    return cache.match("./widgets/alongamento-data.json", { ignoreSearch: true });
  }).then(function (response) {
    if (!response) return null;
    return response.json().catch(function () { return null; });
  }).catch(function () { return null; });
}

/* Calcula o próximo alongamento a partir da hora atual e dos dias ativos. */
function widgetNextSlot(now, weekdays) {
  for (var offset = 0; offset < 8; offset++) {
    var day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    if (!weekdays[day.getDay()]) continue;
    for (var i = 0; i < WIDGET_SLOT_HOURS.length; i++) {
      var cand = new Date(day.getFullYear(), day.getMonth(), day.getDate(), WIDGET_SLOT_HOURS[i], 0, 0, 0);
      if (cand.getTime() > now.getTime()) return { date: cand, hour: WIDGET_SLOT_HOURS[i], offset: offset };
    }
  }
  return null;
}

function buildWidgetData(snapshot) {
  var now = new Date();
  var todayKey = widgetDateKey(now);
  var weekdays = (snapshot && Array.isArray(snapshot.weekdays) && snapshot.weekdays.length === 7)
    ? snapshot.weekdays : WIDGET_DEFAULT_WEEKDAYS.slice();
  var dayActive = !!weekdays[now.getDay()];
  var hasTodaySnapshot = !!(snapshot && snapshot.dateKey === todayKey);
  var done = hasTodaySnapshot && typeof snapshot.done === "number" ? snapshot.done : null;

  var progressText = done === null ? "—/9 pausas feitas" : done + "/9 pausas feitas";
  var next = widgetNextSlot(now, weekdays);
  var nextLabel, nextTitle, statusText;

  if (!dayActive) {
    nextLabel = "Hoje não há pausas — dia desativado.";
    nextTitle = next ? "Próxima pausa " + widgetWeekdayName(next.date) + " às " + next.hour + "h" : "Sem pausas programadas";
    statusText = "Ative este dia nas configurações do app se quiser alongar.";
  } else if (done !== null && done >= 9) {
    nextLabel = "Dia completo!";
    nextTitle = "Você fez as 9 pausas de hoje.";
    statusText = "Parabéns — seu corpo agradece. 🌱";
  } else if (next) {
    var when = next.offset === 0 ? "hoje às " + next.hour + "h"
      : next.offset === 1 ? "amanhã às " + next.hour + "h"
      : widgetWeekdayName(next.date) + " às " + next.hour + "h";
    nextLabel = "Próxima pausa " + when;
    nextTitle = next.hour + "h — " + WIDGET_SUGGESTIONS[next.hour - 9];
    statusText = hasTodaySnapshot
      ? "Toque em Abrir app para marcar a pausa."
      : "Abra o app para sincronizar o progresso de hoje.";
  } else {
    nextLabel = "Sem mais pausas hoje.";
    nextTitle = "Próxima pausa na segunda às 9h.";
    statusText = "Abra o app para ver o histórico.";
  }

  return {
    dateKey: todayKey,
    dayActive: dayActive,
    done: done === null ? 0 : done,
    total: 9,
    progressText: progressText,
    nextLabel: nextLabel,
    nextTitle: nextTitle,
    statusText: statusText,
    updatedAt: new Date().toISOString()
  };
}

/* Renderiza o widget: template + dados calculados agora. */
function renderWidgetByTag(tag) {
  if (typeof self.widgets === "undefined" || !self.widgets.updateByTag) return Promise.resolve();
  return Promise.all([
    caches.match("./widgets/alongamento-template.json", { ignoreSearch: true })
      .then(function (r) { return r ? r.text() : fetch("./widgets/alongamento-template.json").then(function (x) { return x.text(); }); }),
    readWidgetSnapshot()
  ]).then(function (results) {
    var template = results[0];
    var data = buildWidgetData(results[1]);
    return self.widgets.updateByTag(tag, { template: template, data: JSON.stringify(data) });
  }).catch(function () { /* widget indisponível neste navegador: ignora */ });
}

function updateAllWidgets() {
  if (typeof self.widgets === "undefined" || !self.widgets.getByTag) return Promise.resolve();
  return self.widgets.getByTag(WIDGET_TAG).then(function (widget) {
    if (!widget) return undefined;
    return renderWidgetByTag(WIDGET_TAG);
  }).catch(function () { /* sem API de widgets: ignora */ });
}

self.addEventListener("widgetinstall", function (event) {
  event.waitUntil((function () {
    var p = renderWidgetByTag(WIDGET_TAG);
    // Atualização periódica (a cada "update" segundos do manifesto),
    // se o navegador oferecer Periodic Background Sync.
    try {
      if (self.registration && self.registration.periodicSync && event.widget && event.widget.definition) {
        p = p.then(function () {
          return self.registration.periodicSync.getTags().then(function (tags) {
            if (tags.indexOf(WIDGET_TAG) === -1) {
              return self.registration.periodicSync.register(WIDGET_TAG, { minInterval: 900 });
            }
            return undefined;
          });
        });
      }
    } catch (e) { /* sem periodic sync: o widget atualiza em widgetresume */ }
    return p;
  })());
});

self.addEventListener("widgetuninstall", function (event) {
  event.waitUntil((function () {
    try {
      if (self.registration && self.registration.periodicSync && event.widget && event.widget.instances && event.widget.instances.length === 1) {
        return self.registration.periodicSync.unregister(WIDGET_TAG).catch(function () {});
      }
    } catch (e) { /* ignora */ }
    return Promise.resolve();
  })());
});

self.addEventListener("widgetresume", function (event) {
  // O painel voltou a ficar visível: os dados podem estar desatualizados.
  event.waitUntil(renderWidgetByTag(WIDGET_TAG));
});

self.addEventListener("periodicsync", function (event) {
  if (event.tag === WIDGET_TAG) {
    event.waitUntil(renderWidgetByTag(WIDGET_TAG));
  }
});

self.addEventListener("widgetclick", function (event) {
  // A única ação do template é "open-app" (botão "Abrir app").
  if (event.action === "open-app") {
    event.waitUntil(
      self.clients.openWindow(new URL("./index.html#pausas", self.location.href).href)
        .catch(function () { /* não foi possível abrir: ignora */ })
    );
  }
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  // Nunca cacheia nada de outra origem (YouTube, Google Fonts, etc.).
  if (url.origin !== self.location.origin) return;

  // Dados do widget: o instantâneo gravado pela página (cache do widget)
  // tem prioridade sobre o arquivo estático; sem instantâneo, cai no
  // arquivo estático — que também é o `data` do manifesto.
  if (url.pathname.endsWith("/widgets/alongamento-data.json")) {
    event.respondWith(
      caches.open(WIDGET_CACHE_NAME).then(function (cache) {
        return cache.match("./widgets/alongamento-data.json", { ignoreSearch: true });
      }).then(function (cached) {
        if (cached) return cached;
        return fetch(event.request);
      })
    );
    return;
  }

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
