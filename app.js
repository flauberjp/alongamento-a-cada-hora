"use strict";
/* Alongamento a Cada Hora — versão standalone.
   Sem dependências, sem build, sem servidor: só HTML + CSS + JS.
   Os dados ficam no localStorage deste navegador.
   PWA: manifest + service worker (sw.js) só em http/https; em file://
   o app funciona normal, sem service worker e sem instalação. */

/* Versão do app: número único que aparece no rodapé da página e no
   selo do canto superior direito, e que deve ser sempre igual à
   versão do cache do service worker (sw.js). Ao publicar uma nova
   versão, mude este número E o cache do sw.js juntos, para os dois
   nunca ficarem diferentes. */
var APP_VERSION = "17";

var SLOT_HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];

var SUGGESTIONS = [
  { title: "Pescoço e ombros", detail: "Incline a cabeça para cada lado, segure 15 segundos, e gire os ombros para trás bem devagar.", duration: "10 min", videoId: "kxfQD9Q56xE", videoTitle: "Tchau tensão nos ombros e pescoço — Pri Leite Yoga (sem sair da cadeira)" },
  { title: "Coluna e costas", detail: "Em pé, entrelace os dedos e empurre as mãos para a frente, arredondando as costas. Depois, mãos na lombar e olhe para o teto.", duration: "2 min", videoId: "BMdYxIDt5Ys", videoTitle: "Alongamento gato-vaca, passo a passo — mobilidade da coluna" },
  { title: "Punhos e mãos", detail: "Estique o braço e puxe os dedos para trás e para baixo, dos dois lados. Abra e feche as mãos com força algumas vezes.", duration: "2 min", videoId: "1QVa_he8a5g", videoTitle: "Alongamento de punhos — como fazer" },
  { title: "Quadril e pernas", detail: "Ande um pouco, suba e desça os calcanhares e faça círculos com os tornozelos para soltar a circulação.", duration: "3 min", videoId: "YL3rRHUIlBM", videoTitle: "Flexores do quadril: alongamentos simples para aliviar a tensão" },
  { title: "Pausa do meio-dia", detail: "Levante, encha a garrafa de água e caminhe até a janela. Alongue os braços para o alto, como quem acabou de acordar.", duration: "5 min", videoId: "-DV3i-uKBKM", videoTitle: "Alongue-se em 5 minutos sem sair da mesa — WorkBreakStretch" },
  { title: "Peito e postura", detail: "Mãos atrás das costas, dedos entrelaçados: abra o peito e respire fundo três vezes, soltando os ombros.", duration: "5 min", videoId: "DpX8XIDJ0LU", videoTitle: "Treino de 5 minutos para o peito e para melhorar a postura" },
  { title: "Laterais do tronco", detail: "Um braço para o alto e incline o tronco para o lado oposto, sentindo o alongamento da cintura. Troque o lado.", duration: "2 min", videoId: "fUPjQkAgkzU", videoTitle: "Braços entrelaçados para o alto, inclinando o tronco para os lados" },
  { title: "Pernas e panturrilhas", detail: "Apoie as mãos na parede e leve uma perna para trás, calcanhar no chão. Segure 20 segundos de cada lado.", duration: "2 min", videoId: "GTOBvb45lgg", videoTitle: "Alongamento da panturrilha em pé — tutorial (Runna)" },
  { title: "Corpo todo para fechar o dia", detail: "Respire fundo, gire o tronco para os dois lados, sacuda braços e pernas e solte o peso do dia.", duration: "5 min", videoId: "awajs2TNZGY", videoTitle: "Rotina de alongamento completa e leve para iniciantes" }
];

/* Dias da semana: índice 0 = Domingo … 6 = Sábado (como Date.getDay()).
   Padrão: segunda a sexta ligados, sábado e domingo desligados. */
var WEEKDAY_NAMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
var DEFAULT_WEEKDAYS = [false, true, true, true, true, true, false];

var MARKS_KEY = "alongamento-marks-v1";
var SETTINGS_KEY = "alongamento-reminders-v1";
var DISMISSED_KEY = "alongamento-video-dismissed-v1";
var WEEKDAYS_KEY = "alongamento-weekdays-v1";
var ADHOC_KEY = "alongamento-avulsos-v1";
var WATER_KEY = "alongamento-agua-v1";
var WATER_GLASS_ML = 150; // cada copo, por padrão
var WATER_GOAL_ML = 3000; // meta do dia: 3 litros
var WATER_FULL_ML = 4000; // garrafa cheia: 4 litros — a meta de 3 L
// fica a 75% da altura da garrafa; o quarto de cima é água extra.
var WATER_GOAL_GLASSES = WATER_GOAL_ML / WATER_GLASS_ML; // 20 copos
/* Partes do corpo para alongamento avulso. "Geral" é o padrão quando
   não se quer especificar; as demais podem ser combinadas. */
var ADHOC_PARTS = ["Pescoço e ombros", "Coluna e costas", "Punhos e mãos", "Quadril e pernas", "Peito e postura", "Laterais do tronco", "Pernas e panturrilhas", "Corpo todo"];
var RING_C = 2 * Math.PI * 56;

function pad(n) { return String(n).padStart(2, "0"); }
function dateKeyOf(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function dateParts(key) {
  var parts = key.split("-").map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2]);
}
function addDays(key, delta) {
  var d = dateParts(key);
  d.setDate(d.getDate() + delta);
  return dateKeyOf(d);
}
function weekdayOfKey(key) { return dateParts(key).getDay(); }
function prettyDate(key) {
  var d = dateParts(key);
  var s = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function weekdayName(key) {
  return WEEKDAY_NAMES[weekdayOfKey(key)];
}
function shortDay(key) {
  var d = dateParts(key);
  var wd = new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(d);
  return wd.replace(".", "") + " " + pad(d.getDate()) + "/" + pad(d.getMonth() + 1);
}

/* Próximo lembrete: o próximo horário de pausa em um dia ATIVO.
   Sexta depois das 17h pula o fim de semana e volta na segunda às 9h. */
function nextReminder(from) {
  for (var offset = 0; offset < 8; offset++) {
    var day = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset);
    if (!isWeekdayActive(day.getDay())) continue;
    for (var i = 0; i < SLOT_HOURS.length; i++) {
      var cand = new Date(day.getFullYear(), day.getMonth(), day.getDate(), SLOT_HOURS[i], 0, 0, 0);
      var diff = cand.getTime() - from.getTime();
      if (offset === 0 && diff <= 0 && diff > -5000) return cand; // acabou de chegar a hora
      if (diff > 0) return cand;
    }
  }
  // Não deve acontecer (sempre há um dia ativo na semana), mas volta
  // para a próxima segunda às 9h em vez de travar.
  var fallback = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1, 9, 0, 0, 0);
  while (!isWeekdayActive(fallback.getDay())) fallback.setDate(fallback.getDate() + 1);
  return fallback;
}
function countdownText(target, now) {
  // Só a distância no tempo ("em 30 min", "em 2 h 15 min", "agora").
  // O dia (hoje / amanhã / segunda…) é acrescentado por nextReminderLabel.
  var diffMs = target.getTime() - now.getTime();
  if (diffMs <= 0) return "agora";
  var totalMin = Math.round(diffMs / 60000);
  if (totalMin < 60) return "em " + totalMin + " min";
  var h = Math.floor(totalMin / 60);
  var min = totalMin % 60;
  return min > 0 ? "em " + h + " h " + pad(min) + " min" : "em " + h + " h";
}
function nextReminderLabel(target, now) {
  var dayDiff = Math.round((new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime()
    - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000);
  var when = countdownText(target, now);
  if (dayDiff <= 0) return "Próximo lembrete às " + target.getHours() + "h (" + when + ")";
  if (dayDiff === 1) return "Próximo lembrete amanhã às " + target.getHours() + "h (" + when + ")";
  var wd = new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(target);
  return "Próximo lembrete " + wd + " às " + target.getHours() + "h (" + when + ")";
}
function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function loadMarks() {
  try { return JSON.parse(localStorage.getItem(MARKS_KEY) || "{}") || {}; }
  catch (e) { return {}; }
}
function saveMarks(marks) {
  try { localStorage.setItem(MARKS_KEY, JSON.stringify(marks)); } catch (e) { showError("Não consegui salvar a marcação neste navegador."); }
}
function loadDismissed() {
  try { return JSON.parse(localStorage.getItem(DISMISSED_KEY) || "[]") || []; }
  catch (e) { return []; }
}
function saveDismissed(list) {
  try { localStorage.setItem(DISMISSED_KEY, JSON.stringify(list)); } catch (e) { /* ignora */ }
}
function loadWeekdays() {
  try {
    var raw = JSON.parse(localStorage.getItem(WEEKDAYS_KEY) || "null");
    if (Array.isArray(raw) && raw.length === 7 && raw.every(function (v) { return typeof v === "boolean"; })) {
      return raw.slice();
    }
  } catch (e) { /* usa o padrão */ }
  return DEFAULT_WEEKDAYS.slice();
}
function saveWeekdays(list) {
  try { localStorage.setItem(WEEKDAYS_KEY, JSON.stringify(list)); } catch (e) { /* ignora */ }
}
function loadAdhoc() {
  try {
    var raw = JSON.parse(localStorage.getItem(ADHOC_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (e) {
      return e && typeof e.id !== "undefined" && typeof e.dateKey === "string"
        && typeof e.time === "string" && Array.isArray(e.parts) && e.parts.length > 0;
    });
  } catch (e) { return []; }
}
function saveAdhoc(list) {
  try { localStorage.setItem(ADHOC_KEY, JSON.stringify(list)); } catch (e) { showError("Não consegui salvar o alongamento neste navegador."); }
}
function getAdhocFor(dateKey) {
  return state.adhoc.filter(function (e) { return e.dateKey === dateKey; });
}
function countAdhoc(dateKey) { return getAdhocFor(dateKey).length; }
/* Água: um toque no "+ 🥛" = um copo de 150 ml. Guardado por data
   (AAAA-MM-DD → número de copos); um dia novo começa em 0 e o total
   de um dia passado fica salvo separado, só para consulta. */
function loadWater() {
  try {
    var raw = JSON.parse(localStorage.getItem(WATER_KEY) || "{}");
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    var out = {};
    Object.keys(raw).forEach(function (k) {
      var n = Number(raw[k]);
      if (isFinite(n) && n > 0) out[k] = Math.floor(n);
    });
    return out;
  } catch (e) { return {}; }
}
function saveWater(map) {
  try { localStorage.setItem(WATER_KEY, JSON.stringify(map)); } catch (e) { showError("Não consegui salvar os copos d'água neste navegador."); }
}
function getWaterCount(dateKey) { return state.water[dateKey] || 0; }
/* Garrafa: a altura cheia é 4 litros (4000 ml). A ALTURA do
   enchimento é ml / 4000 — 3000 ml (meta) = 75% da altura da
   garrafa, cada copo de 150 ml = 3,75% da garrafa. Acima de 4000 ml
   a garrafa fica cheia (100% de altura) e o texto continua contando
   o extra. Já a PORCENTAGEM mostrada dentro da garrafa é % DA META
   (ml / 3000): os 75% de altura da garrafa são 100% da meta —
   3000 ml = 100%, 3150 ml = 105%, 4000 ml = 133%. Acima da meta a
   porcentagem continua subindo, para registrar que ele continua
   bebendo. */
function waterFillPct(ml) { return Math.min(100, ml / WATER_FULL_ML * 100); }
function waterGoalPct(ml) { return Math.round(ml / WATER_GOAL_ML * 100); }
/* A cor da água fica mais intensa (azul mais profundo) quanto mais
   copos: interpola de um azul bem claro (0 ml) a um azul profundo
   (4000 ml). Devolve um gradiente CSS com dois tons próximos. Este
   é o azul da zona ABAIXO da linha dos 3 L; a zona extra, acima da
   linha, usa um azul ainda mais intenso (ver .bottle-fill-extra),
   para mostrar que a meta foi atingida e ele bebeu bem além dela. */
function waterFillGradient(ml) {
  var t = Math.max(0, Math.min(1, ml / WATER_FULL_ML));
  function mix(a, b) {
    return a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(", ");
  }
  var top = mix([207, 234, 255], [47, 143, 208]);
  var bottom = mix([159, 211, 245], [10, 77, 143]);
  return "linear-gradient(rgb(" + top + "), rgb(" + bottom + "))";
}
function isWeekdayActive(dayIndex) {
  return !!state.weekdays[dayIndex];
}
function isActiveDayKey(key) {
  return isWeekdayActive(weekdayOfKey(key));
}

/* Widget do Windows 11: o service worker não lê o localStorage da
   página, então a página grava um instantâneo do progresso no Cache
   Storage, na mesma URL do arquivo de dados do widget
   (./widgets/alongamento-data.json). O service worker lê esse
   instantâneo ao renderizar o widget. Só em http/https; em file://
   não há Cache Storage de origem — ignora silenciosamente. */
function syncWidgetSnapshot() {
  try {
    if (location.protocol !== "http:" && location.protocol !== "https:") return;
    if (!("caches" in window)) return;
    var todayKey = dateKeyOf(state.now);
    var snapshot = {
      dateKey: todayKey,
      dayActive: isActiveDayKey(todayKey),
      done: countDone(todayKey),
      total: SLOT_HOURS.length,
      remindersEnabled: state.remindersEnabled,
      weekdays: state.weekdays.slice(),
      updatedAt: new Date().toISOString()
    };
    caches.open("alongamento-widget-v1").then(function (cache) {
      return cache.put("./widgets/alongamento-data.json", new Response(JSON.stringify(snapshot), {
        headers: { "Content-Type": "application/json" }
      }));
    }).catch(function () { /* sem cache: o widget usa o arquivo estático */ });
  } catch (e) { /* ignora: o app continua funcionando sem o widget */ }
}

var state = {
  now: new Date(),
  viewKey: null, // null = hoje
  openVideoHour: null,
  remindersEnabled: (function () {
    try { return localStorage.getItem(SETTINGS_KEY) !== "0"; } catch (e) { return true; }
  })(),
  marks: loadMarks(),
  dismissed: loadDismissed(),
  weekdays: loadWeekdays(),
  adhoc: loadAdhoc(),
  water: loadWater(),
  notified: {},
  notifPerm: (typeof Notification === "undefined" ? "unsupported" : Notification.permission)
};

/* Vídeos: o render() roda a cada 20 s (para a contagem regressiva)
   e reconstruía os iframes do YouTube do zero — quem tinha tocado
   no alto-falante para tirar o mudo voltava a ficar mudo (e o vídeo
   recomeçava) a cada ~20 s. Por isso um vídeo só é (re)criado
   quando a chave dele muda; enquanto a chave for a mesma, o iframe
   existente fica intacto e o som continua. Não adianta guardar o nó
   do iframe e recolocá-lo: tirar um iframe do documento recarrega
   o vídeo — então, na lista de horários, o innerHTML só é refeito
   quando o HTML gerado realmente mudou (a lista só muda de hora em
   hora ou quando o usuário marca algo, abre/fecha um vídeo ou troca
   de dia; o relógio de 20 s não aparece nela). */
var lastBannerVideoKey = null;
var lastSlotListHtml = null;

function $(id) { return document.getElementById(id); }
function showError(msg) {
  var el = $("errorBox");
  el.textContent = msg;
  el.hidden = false;
}
function getMarksFor(dateKey) { return state.marks[dateKey] || {}; }
function countDone(dateKey) {
  var day = getMarksFor(dateKey);
  var n = 0;
  Object.keys(day).forEach(function (h) { if (day[h] === "done") n++; });
  return n;
}
function setMark(dateKey, hour, status) {
  var day = Object.assign({}, getMarksFor(dateKey));
  if (status === null) { delete day[String(hour)]; }
  else { day[String(hour)] = status; }
  if (Object.keys(day).length === 0) { delete state.marks[dateKey]; }
  else { state.marks[dateKey] = day; }
  saveMarks(state.marks);
  syncWidgetSnapshot();
  render();
}

function videoHtml(suggestion, autoPlayLoop) {
  /* enablejsapi=1: permite controlar o volume pela API do YouTube
     (ver wireYouTubeIframe, abaixo). Sem ele o vídeo mudo, ao ser
     desmutado no próprio player, voltava com o volume no mínimo. */
  var originParam = (location.protocol === "http:" || location.protocol === "https:")
    ? "&origin=" + encodeURIComponent(location.protocol + "//" + location.host) : "";
  var params = autoPlayLoop
    ? "rel=0&playsinline=1&autoplay=1&mute=1&loop=1&playlist=" + encodeURIComponent(suggestion.videoId) + "&enablejsapi=1" + originParam
    : "rel=0&playsinline=1&enablejsapi=1" + originParam;
  var watchUrl = "https://www.youtube.com/watch?v=" + suggestion.videoId;
  var html = '<div class="video"><div class="video-frame"><iframe'
    + ' src="https://www.youtube.com/embed/' + escapeHtml(suggestion.videoId) + '?' + params + '"'
    + ' title="' + escapeHtml(suggestion.videoTitle) + '"'
    + ' sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"'
    + ' referrerpolicy="strict-origin-when-cross-origin"'
    + ' loading="lazy"'
    + ' allow="accelerometer; autoplay; encrypted-media; picture-in-picture"'
    + ' allowfullscreen></iframe></div>';
  if (autoPlayLoop) {
    html += '<p class="video-note">Tocando automaticamente em loop, sem som — toque no vídeo para ativar o som.</p>';
  }
  html += '<a class="video-link" href="' + watchUrl + '" target="_blank" rel="noopener noreferrer">'
    + 'Assistir no YouTube: ' + escapeHtml(suggestion.videoTitle) + '</a></div>';
  return html;
}

/* Volume do vídeo: o vídeo começa mudo (autoplay só é permitido sem
   som) e, ao desmutar no próprio player do YouTube, o volume voltava
   no mínimo — o botão de som virava quase inútil. A API do YouTube
   resolve: quando o player fica pronto, o volume é fixado em 100
   (continuando mudo); ao desmutar, o som sai no máximo, e o botão
   passa a ser praticamente liga/desliga. Se a API não carregar
   (sem internet, por exemplo), o vídeo continua funcionando como
   antes, só sem o ajuste de volume. */
var ytApiReady = false;
var ytPlayerQueue = [];
var ytPlayers = [];
var ytPlayerSeq = 0;

function pruneYouTubePlayers() {
  ytPlayers = ytPlayers.filter(function (p) {
    try {
      var frame = p.getIframe();
      if (frame && frame.isConnected) return true;
      try { p.destroy(); } catch (e) { /* ignora */ }
      return false;
    } catch (e) { return false; }
  });
}
function wireYouTubeIframe(iframe) {
  if (!iframe) return;
  pruneYouTubePlayers();
  if (!iframe.id) iframe.id = "yt-player-" + (++ytPlayerSeq);
  if (ytApiReady && window.YT && window.YT.Player) {
    try {
      var player = new YT.Player(iframe, {
        events: {
          onReady: function (event) {
            try { event.target.setVolume(100); } catch (e) { /* ignora */ }
          }
        }
      });
      ytPlayers.push(player);
    } catch (e) { /* sem API: o vídeo segue sem o ajuste de volume */ }
  } else {
    ytPlayerQueue.push(iframe);
  }
}
function wireYouTubeIframes(container) {
  if (!container || !container.querySelectorAll) return;
  var frames = container.querySelectorAll("iframe");
  for (var i = 0; i < frames.length; i++) wireYouTubeIframe(frames[i]);
}
function flushYouTubeQueue() {
  var queued = ytPlayerQueue;
  ytPlayerQueue = [];
  queued.forEach(function (iframe) {
    if (iframe && iframe.isConnected) wireYouTubeIframe(iframe);
  });
}
/* Carrega a API do YouTube depois de definir o callback, para não
   perder o aviso de "pronta" se o script chegar antes do app.js. */
window.onYouTubeIframeAPIReady = function () {
  ytApiReady = true;
  flushYouTubeQueue();
};
(function loadYouTubeApi() {
  if (window.YT && window.YT.Player) {
    ytApiReady = true;
    flushYouTubeQueue();
    return;
  }
  try {
    var tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    var first = document.getElementsByTagName("script")[0];
    if (first && first.parentNode) first.parentNode.insertBefore(tag, first);
    else if (document.head) document.head.appendChild(tag);
  } catch (e) { /* sem API: o vídeo segue sem o ajuste de volume */ }
})();

/* Sequência: dias ATIVOS seguidos com pelo menos uma pausa feita.
   Dias desativados não contam nem quebram a sequência. Se hoje ainda
   não tem pausa, a sequência pode vir do último dia ativo com pausa. */
function computeStreak(todayKey) {
  var count = 0;
  var cursor = todayKey;
  for (var i = 0; i < 30; i++) {
    if (!isActiveDayKey(cursor)) { cursor = addDays(cursor, -1); continue; }
    if (countDone(cursor) < 1) {
      if (count > 0) break; // sequência acabou no último dia ativo com pausa
      cursor = addDays(cursor, -1); // hoje ainda sem pausa: olha para trás
      continue;
    }
    count++;
    cursor = addDays(cursor, -1);
  }
  return count;
}

function maybeNotify(currentSlot, suggestion) {
  if (!state.remindersEnabled || currentSlot === null || state.notifPerm !== "granted") return;
  if (!isActiveDayKey(dateKeyOf(state.now))) return; // dia desativado: sem notificação
  var todayKey = dateKeyOf(state.now);
  var flag = "along-notificado-" + todayKey + "-" + currentSlot;
  if (state.notified[flag]) return;
  try { if (localStorage.getItem(flag)) return; } catch (e) { /* ignora */ }
  state.notified[flag] = true;
  try { localStorage.setItem(flag, "1"); } catch (e) { /* ignora */ }
  try {
    new Notification("Hora de alongar! \u{1F9D8}", {
      body: "São " + currentSlot + "h — faça uma pausa. Sugestão: " + (suggestion ? suggestion.title : "alongar o corpo") + "."
    });
  } catch (e) { /* notificações indisponíveis */ }
}

/* Dias da semana: função própria, chamada logo no início do render()
   e também sozinha na inicialização. Assim, mesmo que algo depois dê
   erro, a lista de dias sempre aparece — e o HTML já traz as 7 linhas
   como reserva estática, caso o JavaScript nem chegue a rodar. */
function renderWeekdays() {
  try {
    var list = $("weekdayList");
    if (!list) return;
    var weekdays = (Array.isArray(state.weekdays) && state.weekdays.length === 7)
      ? state.weekdays : DEFAULT_WEEKDAYS.slice();
    var wHtml = "";
    // Ordem de exibição: segunda a domingo.
    [1, 2, 3, 4, 5, 6, 0].forEach(function (dayIndex) {
      var active = !!weekdays[dayIndex];
      wHtml += '<li class="weekday-row"><div><p class="weekday-name">' + WEEKDAY_NAMES[dayIndex] + '</p>'
        + '<p class="muted small">' + (active ? "Lembretes ligados" : "Sem lembretes") + '</p></div>'
        + '<button type="button" class="switch" role="switch" aria-checked="' + active + '"'
        + ' aria-label="Lembretes de ' + WEEKDAY_NAMES[dayIndex].toLowerCase() + '" data-day="' + dayIndex + '">'
        + '<span class="switch-knob"></span></button></li>';
    });
    list.innerHTML = wHtml;
  } catch (e) { /* a lista estática do HTML continua visível */ }
}

function render() {
  renderWeekdays();
  var now = state.now;
  var todayKey = dateKeyOf(now);
  var viewDateKey = state.viewKey || todayKey;
  var isToday = viewDateKey === todayKey;
  var todayActive = isActiveDayKey(todayKey);
  var viewActive = isActiveDayKey(viewDateKey);
  var viewMarks = getMarksFor(viewDateKey);
  var viewDone = countDone(viewDateKey);
  var doneToday = countDone(todayKey);
  // Total de alongamentos do dia: pausas de hora em hora + avulsos.
  // O anel (e a sequência) continua sendo só das 9 pausas da meta;
  // só o número grande dentro do círculo soma os avulsos também.
  var viewAdhoc = countAdhoc(viewDateKey);
  var viewTotal = viewDone + viewAdhoc;
  // Nomes diferentes de "adhocToday": mais abaixo, no mesmo render(),
  // já existe um "adhocToday" que é a LISTA de avulsos do dia — como
  // "var" tem escopo de função, reutilizar o nome aqui sobrescreveria
  // a contagem antes do rodapé.
  var adhocCountToday = countAdhoc(todayKey);
  var totalCountToday = doneToday + adhocCountToday;
  var currentHour = now.getHours();
  // Em dia desativado não há horário atual: sem banner, sem vídeo automático, sem notificação.
  var currentSlot = (isToday && todayActive && SLOT_HOURS.indexOf(currentHour) !== -1) ? currentHour : null;
  var currentSlotStatus = currentSlot !== null ? viewMarks[currentSlot] : undefined;
  var reminderDue = currentSlot !== null && currentSlotStatus === undefined;
  var next = nextReminder(now);

  // Navegação de dias
  var fromKey = addDays(todayKey, -13);
  $("prevDayBtn").disabled = !(viewDateKey > fromKey);
  $("nextDayBtn").disabled = !(viewDateKey < todayKey);
  $("viewDateLabel").textContent = isToday ? "Hoje — " + prettyDate(viewDateKey) : prettyDate(viewDateKey);
  // No detalhe do dia aberto, o subtítulo mostra também a água do dia
  // (o mesmo total que o trilho da lateral direita mostra, em ml).
  var viewWaterMl = getWaterCount(viewDateKey) * WATER_GLASS_ML;
  $("viewDateSub").textContent = "Pausas de hora em hora, das 9h às 17h · 🥛 "
    + viewWaterMl + " ml de água" + (viewWaterMl >= WATER_GOAL_ML ? " · meta batida 💧" : "")
    + (viewWaterMl > WATER_GOAL_ML ? " · +" + (viewWaterMl - WATER_GOAL_ML) + " ml extra" : "");
  $("todayBtn").hidden = isToday;
  $("slotsTitle").textContent = isToday ? "Pausas de hoje" : "Pausas do dia";

  // Aviso de dia sem pausas (o dia exibido está desativado)
  var inactiveNote = $("inactiveNote");
  if (!viewActive) {
    var wdName = weekdayName(viewDateKey);
    inactiveNote.hidden = false;
    inactiveNote.textContent = isToday
      ? "Hoje é " + wdName.toLowerCase() + " — sem pausas hoje. Ative este dia nas configurações se quiser alongar."
      : wdName + " é um dia desativado — sem pausas. Você ainda pode ver e marcar as pausas manualmente.";
  } else {
    inactiveNote.hidden = true;
    inactiveNote.textContent = "";
  }

  // Anel de progresso: o preenchimento é só das pausas de hora em
  // hora (viewDone / 9, teto em 100%) — o anel mede o progresso rumo
  // à meta de 9. Já o número grande dentro do círculo é o TOTAL de
  // alongamentos do dia (pausas + avulsos) e pode passar de 9.
  var ringFill = RING_C * (viewDone / SLOT_HOURS.length);
  $("ringFill").setAttribute("stroke-dasharray", ringFill + " " + RING_C);
  $("ringSvg").setAttribute("aria-label", viewTotal + (viewTotal === 1 ? " alongamento feito " : " alongamentos feitos ")
    + (isToday ? "hoje" : "neste dia") + ": " + viewDone + " de 9 pausas da meta"
    + (viewAdhoc > 0 ? " e " + viewAdhoc + (viewAdhoc === 1 ? " avulso" : " avulsos") : ""));
  var doneCountEl = $("doneCount");
  doneCountEl.textContent = String(viewTotal);
  doneCountEl.parentElement.classList.toggle("two-digits", viewTotal >= 10);
  $("heroBreakdown").textContent = viewDone + " de 9 pausas da meta"
    + (viewAdhoc > 0
      ? " · +" + viewAdhoc + (viewAdhoc === 1 ? " avulso" : " avulsos") + " = " + viewTotal + " alongamentos"
      : "");
  $("heroTitle").textContent = viewDone === 9 ? "Dia completo! \u{1F389}"
    : viewDone >= 5 ? "Ritmo ótimo, continue!"
    : viewDone >= 1 ? "Bom começo!"
    : isToday && !todayActive ? "Sem pausas hoje"
    : isToday ? "Bora começar o dia?" : "Nenhuma pausa marcada";
  $("heroSub").textContent = isToday
    ? nextReminderLabel(next, now)
    : "Pausas de hora em hora, das 9h às 17h";
  var streak = computeStreak(todayKey);
  var streakEl = $("streakBadge");
  if (streak > 0) {
    streakEl.hidden = false;
    streakEl.textContent = "\u{1F525} " + streak + (streak === 1 ? " dia seguido" : " dias seguidos") + " alongando";
  } else { streakEl.hidden = true; }

  // Vídeo automático do horário atual (só em dia ativo)
  var autoVideoKey = currentSlot !== null ? todayKey + "-" + currentSlot : null;
  var autoVideoHour = (reminderDue && autoVideoKey && state.dismissed.indexOf(autoVideoKey) === -1) ? currentSlot : null;
  var shownVideoHour = state.openVideoHour !== null ? state.openVideoHour : autoVideoHour;

  // Banner de lembrete (só em dia ativo)
  var banner = $("reminderBanner");
  var bannerShowsVideo = isToday && todayActive && reminderDue && state.remindersEnabled && currentSlot !== null;
  if (bannerShowsVideo) {
    var sug = SUGGESTIONS[currentSlot - 9];
    banner.hidden = false;
    $("bannerTitle").textContent = "Hora de alongar! São " + currentSlot + "h";
    $("bannerDetail").innerHTML = "<strong>" + escapeHtml(sug.title) + ".</strong> " + escapeHtml(sug.detail);
    // Só (re)cria o iframe do banner quando o vídeo muda (outro
    // horário/dia): recriar a cada render() matava o som que o
    // usuário tinha acabado de ativar no player.
    var bannerVideoKey = todayKey + "-" + currentSlot;
    if (bannerVideoKey !== lastBannerVideoKey) {
      $("bannerVideo").innerHTML = videoHtml(sug, true);
      lastBannerVideoKey = bannerVideoKey;
      wireYouTubeIframes($("bannerVideo"));
    }
    maybeNotify(currentSlot, sug);
  } else {
    banner.hidden = true;
    if (lastBannerVideoKey !== null) {
      $("bannerVideo").innerHTML = "";
      lastBannerVideoKey = null;
    }
  }

  // Lista de horários (marcar manualmente funciona mesmo em dia desativado)
  var list = $("slotList");
  var html = "";
  SLOT_HOURS.forEach(function (hour) {
    var status = viewMarks[String(hour)];
    var suggestion = SUGGESTIONS[hour - 9];
    var isCurrent = isToday && todayActive && hour === currentHour;
    var isFuture = isToday && hour > currentHour;
    var videoShown = shownVideoHour === hour;
    var bannerHasVideo = bannerShowsVideo && hour === currentSlot;
    var statusHtml = "";
    if (status === "done") statusHtml = '<p class="slot-status done">Alonguei ✓</p>';
    else if (status === "skipped") statusHtml = '<p class="slot-status skipped">Não deu dessa vez</p>';
    else if (!isFuture) statusHtml = '<p class="slot-status muted">Sem marcação</p>';

    html += '<li class="' + (isCurrent ? "current" : "") + '">'
      + '<div class="slot-head"><div class="slot-hour"><p>' + pad(hour) + ':00</p>'
      + (isCurrent ? '<p class="slot-tag">agora</p>' : isFuture ? '<p class="slot-tag future">em breve</p>' : '')
      + '</div><div class="slot-info">'
      + '<p class="slot-title">' + escapeHtml(suggestion.title) + '</p>'
      + statusHtml
      + '<p class="slot-detail">' + escapeHtml(suggestion.detail) + '</p>'
      + '<p class="slot-duration">Duração sugerida: ' + escapeHtml(suggestion.duration) + '</p>'
      + '</div></div>';
    if (videoShown && !bannerHasVideo) {
      html += videoHtml(suggestion, isCurrent);
    }
    html += '<div class="actions">';
    if (!bannerHasVideo) {
      html += '<button type="button" class="btn btn-soft" data-action="video" data-hour="' + hour + '" aria-expanded="' + videoShown + '">'
        + (videoShown ? "Fechar vídeo" : "▶ Ver como fazer") + '</button>';
    }
    if (status === undefined) {
      html += '<button type="button" class="btn btn-primary" data-action="done" data-hour="' + hour + '">Alonguei</button>'
        + '<button type="button" class="btn btn-amber" data-action="skipped" data-hour="' + hour + '">Não deu</button>';
    } else {
      html += '<button type="button" class="btn btn-soft" data-action="clear" data-hour="' + hour + '">Desfazer</button>';
    }
    html += '</div></li>';
  });
  // Só reescreve a lista quando o HTML mudou: reescrever a cada
  // render() (a cada 20 s) destruía o iframe do vídeo aberto e ele
  // voltava mudo e do começo. Os cliques continuam funcionando porque
  // são tratados por delegação no #slotList, que nunca é recriado.
  if (html !== lastSlotListHtml) {
    list.innerHTML = html;
    lastSlotListHtml = html;
    wireYouTubeIframes(list);
  }

  // Histórico — últimos 7 dias. Cada linha mostra, no mesmo espaço,
  // o dia, as pausas de alongamento (e os avulsos) e a água do dia.
  var history = $("historyList");
  var hHtml = "";
  for (var i = 6; i >= 0; i--) {
    var key = addDays(todayKey, -i);
    var done = countDone(key);
    var adhocN = countAdhoc(key);
    var waterGlasses = getWaterCount(key);
    var waterMl = waterGlasses * WATER_GLASS_ML;
    var waterGoal = waterMl >= WATER_GOAL_ML;
    var dayMarks = getMarksFor(key);
    var dots = "";
    SLOT_HOURS.forEach(function (hour) {
      var s = dayMarks[String(hour)];
      var cls = s === "done" ? "dot done" : s === "skipped" ? "dot skipped" : "dot";
      dots += '<span class="' + cls + '"></span>';
    });
    var countLabel = done + '/9' + (adhocN > 0 ? ' +' + adhocN + (adhocN === 1 ? ' avulso' : ' avulsos') : '');
    var waterLabel = '🥛 ' + waterMl + ' ml' + (waterGoal ? ' · meta 💧' : '');
    hHtml += '<li><button type="button" class="history-row" data-day="' + key + '" aria-label="Ver o dia '
      + escapeHtml(shortDay(key)) + ': ' + done + ' de 9 pausas feitas'
      + (adhocN > 0 ? ' e ' + adhocN + (adhocN === 1 ? ' alongamento avulso' : ' alongamentos avulsos') : '')
      + ' e ' + waterMl + ' ml de água' + (waterGoal ? ', meta de água batida' : '') + '">'
      + '<span class="history-day">' + escapeHtml(shortDay(key)) + '</span>'
      + '<span class="history-dots" aria-hidden="true">' + dots + '</span>'
      + '<span class="history-count">' + escapeHtml(countLabel) + '</span>'
      + '<span class="history-water' + (waterGoal ? ' goal' : '') + '">' + escapeHtml(waterLabel) + '</span></button></li>';
  }
  history.innerHTML = hHtml;

  // Lembretes
  var toggle = $("reminderToggle");
  toggle.setAttribute("aria-checked", String(state.remindersEnabled));
  var notifText = $("notifText");
  var notifBtn = $("notifBtn");
  if (state.notifPerm === "unsupported") {
    notifText.textContent = "Este navegador não suporta notificações — o aviso aparece aqui no app, na hora da pausa.";
    notifBtn.hidden = true;
  } else if (state.notifPerm === "default") {
    notifText.textContent = "Assim o lembrete aparece mesmo com o app em segundo plano (enquanto ele estiver aberto).";
    notifBtn.hidden = false;
  } else if (state.notifPerm === "granted") {
    notifText.textContent = "✓ Notificações ativadas — você será avisado a cada hora, das 9h às 17h, com o app aberto.";
    notifBtn.hidden = true;
  } else {
    notifText.textContent = "As notificações estão bloqueadas no navegador. O aviso continua aparecendo aqui no app; para receber fora dele, libere as notificações nas configurações do navegador.";
    notifBtn.hidden = true;
  }

  // Dias da semana — já renderizados no início de render() por
  // renderWeekdays(), para nada depois poder impedi-los de aparecer.

  // Alongamentos avulsos do dia exibido (não contam no anel 9/9).
  var adhocList = $("adhocList");
  var adhocToday = getAdhocFor(viewDateKey);
  var aHtml = "";
  adhocToday.forEach(function (entry) {
    aHtml += '<li class="adhoc-item"><span class="adhoc-time">' + escapeHtml(entry.time) + '</span>'
      + '<span class="adhoc-parts-text">' + escapeHtml(entry.parts.join(", ")) + '</span>'
      + '<button type="button" class="btn btn-soft" data-adhoc-id="' + escapeHtml(String(entry.id)) + '">Desfazer</button></li>';
  });
  if (adhocToday.length === 0) {
    aHtml = '<li class="adhoc-empty">Nenhum alongamento avulso neste dia.</li>';
  }
  adhocList.innerHTML = aHtml;

  // Água do dia exibido, no trilho fixo da lateral direita (o botão
  // "+ 🥛" soma sempre no dia de hoje, mesmo quando se está vendo um
  // dia passado — aí o total é só consulta). Escala da garrafa: cheia
  // = 4000 ml; a ALTURA do enchimento é ml / 4000 (meta de 3000 ml =
  // 75% da altura, linha "3 L"); a PORCENTAGEM mostrada é % DA META
  // (ml / 3000): 75% de altura da garrafa = 100% da meta, e acima
  // dela a % continua subindo (105%, 133%...). O quarto de cima é
  // água extra, num azul mais intenso — quanto mais água, melhor.
  // O azul da água fica mais profundo conforme o total do dia aumenta.
  var waterCount = getWaterCount(viewDateKey);
  var waterMl = waterCount * WATER_GLASS_ML;
  var waterFillPctValue = waterFillPct(waterMl);
  var waterGoalPctValue = waterGoalPct(waterMl);
  var waterGoalReached = waterMl >= WATER_GOAL_ML;
  var waterExtraMl = waterMl > WATER_GOAL_ML ? waterMl - WATER_GOAL_ML : 0;
  var waterFill = $("waterFill");
  if (waterFill) {
    waterFill.style.height = waterFillPctValue + "%";
    waterFill.style.background = waterFillGradient(waterMl);
  }
  var waterExtraFill = $("waterExtraFill");
  if (waterExtraFill) {
    // Zona extra: só aparece acima da linha dos 3 L (75% de altura);
    // a altura dela é o quanto o enchimento passou dos 75%.
    waterExtraFill.style.height = Math.max(0, waterFillPctValue - 75) + "%";
  }
  var waterPctEl = $("waterPct");
  if (waterPctEl) waterPctEl.textContent = waterGoalPctValue + "%";
  $("waterTotal").textContent = waterMl + " ml";
  $("waterGlasses").textContent = waterCount + "/20 copos";
  var waterLeft = WATER_GOAL_GLASSES - waterCount;
  $("waterMsg").textContent = waterGoalReached
    ? (waterExtraMl > 0 ? "Meta batida! 💧 +" + waterExtraMl + " ml extra" : "Meta batida! 💧")
    : isToday
      ? "Faltam " + waterLeft + (waterLeft === 1 ? " copo" : " copos")
      : "Total do dia";
  var waterUndoBtn = $("waterUndoBtn");
  waterUndoBtn.disabled = !(isToday && waterCount > 0);
  var waterRail = $("waterRail");
  if (waterRail) waterRail.classList.toggle("goal", waterGoalReached);
  var bottle = $("waterBottle");
  if (bottle) bottle.setAttribute("aria-label", "Garrafa de água: " + waterMl + " ml (" + waterGoalPctValue + "% da meta de " + WATER_GOAL_ML + " ml)");

  var footer = $("footerNote");
  if (totalCountToday > 0 && isToday) {
    footer.hidden = false;
    footer.textContent = adhocCountToday > 0
      ? "Hoje você já fez " + totalCountToday + (totalCountToday === 1 ? " alongamento" : " alongamentos")
        + " (" + doneToday + (doneToday === 1 ? " pausa" : " pausas") + " + " + adhocCountToday + (adhocCountToday === 1 ? " avulso" : " avulsos") + "). Seu corpo agradece. 🌱"
      : "Hoje você já fez " + doneToday + (doneToday === 1 ? " pausa" : " pausas") + " para alongar. Seu corpo agradece. 🌱";
  } else { footer.hidden = true; }
}

// Eventos
$("slotList").addEventListener("click", function (e) {
  var btn = e.target.closest("button[data-action]");
  if (!btn) return;
  var hour = Number(btn.getAttribute("data-hour"));
  var action = btn.getAttribute("data-action");
  var viewDateKey = state.viewKey || dateKeyOf(state.now);
  if (action === "done") setMark(viewDateKey, hour, "done");
  else if (action === "skipped") setMark(viewDateKey, hour, "skipped");
  else if (action === "clear") setMark(viewDateKey, hour, null);
  else if (action === "video") {
    var todayKey = dateKeyOf(state.now);
    var currentHour = state.now.getHours();
    var viewingToday = state.viewKey === null;
    var currentSlot = (viewingToday && isActiveDayKey(todayKey) && SLOT_HOURS.indexOf(currentHour) !== -1) ? currentHour : null;
    var autoKey = currentSlot !== null ? todayKey + "-" + currentSlot : null;
    var reminderDue = currentSlot !== null && getMarksFor(todayKey)[currentSlot] === undefined;
    /* O vídeo só está aberto sozinho quando nenhum outro foi aberto
       manualmente, a pausa da hora atual ainda não foi marcada e o
       usuário ainda não o fechou. Antes o teste era só "é a hora
       atual", então depois de marcar "Alonguei" (o vídeo automático
       some, porque reminderDue vira falso) ou de fechar o vídeo, o
       clique caía no ramo de fechar o automático e nunca abria o
       vídeo — o botão parecia desabilitado. */
    var isAutoShown = state.openVideoHour === null && currentSlot !== null && hour === currentSlot
      && reminderDue && autoKey !== null && state.dismissed.indexOf(autoKey) === -1;
    if (state.openVideoHour === hour) {
      state.openVideoHour = null;
    } else if (isAutoShown) {
      var key = todayKey + "-" + hour;
      if (state.dismissed.indexOf(key) === -1) {
        state.dismissed.push(key);
        saveDismissed(state.dismissed);
      }
    } else {
      state.openVideoHour = hour;
    }
    render();
  }
});

$("bannerDoneBtn").addEventListener("click", function () {
  setMark(dateKeyOf(state.now), state.now.getHours(), "done");
});
$("bannerSkipBtn").addEventListener("click", function () {
  setMark(dateKeyOf(state.now), state.now.getHours(), "skipped");
});
$("prevDayBtn").addEventListener("click", function () {
  var viewDateKey = state.viewKey || dateKeyOf(state.now);
  state.viewKey = addDays(viewDateKey, -1);
  render();
});
$("nextDayBtn").addEventListener("click", function () {
  var viewDateKey = state.viewKey || dateKeyOf(state.now);
  state.viewKey = addDays(viewDateKey, 1);
  render();
});
$("todayBtn").addEventListener("click", function () {
  state.viewKey = null;
  render();
});
$("historyList").addEventListener("click", function (e) {
  var btn = e.target.closest("button[data-day]");
  if (!btn) return;
  var key = btn.getAttribute("data-day");
  state.viewKey = (key === dateKeyOf(state.now)) ? null : key;
  render();
});
$("reminderToggle").addEventListener("click", function () {
  state.remindersEnabled = !state.remindersEnabled;
  try { localStorage.setItem(SETTINGS_KEY, state.remindersEnabled ? "1" : "0"); } catch (e) { /* ignora */ }
  syncWidgetSnapshot();
  render();
});
$("weekdayList").addEventListener("click", function (e) {
  var btn = e.target.closest("button[data-day]");
  if (!btn) return;
  var dayIndex = Number(btn.getAttribute("data-day"));
  state.weekdays[dayIndex] = !state.weekdays[dayIndex];
  saveWeekdays(state.weekdays);
  syncWidgetSnapshot();
  render();
});
$("resetWeekdaysBtn").addEventListener("click", function () {
  state.weekdays = DEFAULT_WEEKDAYS.slice();
  saveWeekdays(state.weekdays);
  syncWidgetSnapshot();
  render();
});
/* Alongamento avulso: super simples — um botão, checkboxes, salvar.
   "Geral" é o padrão; marcar uma parte específica desmarca "Geral";
   desmarcar todas as partes volta para "Geral"; marcar "Geral" limpa
   as partes específicas. Não conta no anel 9/9 nem na sequência. */
function adhocFormBoxes() {
  return Array.prototype.slice.call(document.querySelectorAll("#adhocForm input[type=checkbox]"));
}
function adhocCheckedParts() {
  return adhocFormBoxes().filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
}
function adhocResetForm() {
  adhocFormBoxes().forEach(function (b) { b.checked = (b.value === "Geral"); });
}
$("adhocOpenBtn").addEventListener("click", function () {
  $("adhocForm").hidden = false;
  $("adhocOpenBtn").hidden = true;
  $("adhocConfirm").hidden = true;
  var first = document.querySelector("#adhocForm input[type=checkbox]");
  if (first) first.focus();
});
$("adhocCancelBtn").addEventListener("click", function () {
  $("adhocForm").hidden = true;
  $("adhocOpenBtn").hidden = false;
  adhocResetForm();
});
$("adhocForm").addEventListener("change", function (e) {
  var box = e.target;
  if (!box || box.type !== "checkbox") return;
  var boxes = adhocFormBoxes();
  var geral = boxes.filter(function (b) { return b.value === "Geral"; })[0];
  if (box.value === "Geral" && box.checked) {
    boxes.forEach(function (b) { if (b.value !== "Geral") b.checked = false; });
  } else if (box.value === "Geral" && !box.checked) {
    // Desmarcar "Geral" sem marcar nada deixa o formulário vazio:
    // volta para "Geral" para sempre haver uma opção marcada.
    var anyChecked = boxes.some(function (b) { return b.checked; });
    if (!anyChecked) box.checked = true;
  } else if (box.value !== "Geral" && box.checked) {
    if (geral) geral.checked = false;
  } else if (box.value !== "Geral" && !box.checked) {
    var anySpecific = boxes.some(function (b) { return b.value !== "Geral" && b.checked; });
    if (!anySpecific && geral) geral.checked = true;
  }
});
$("adhocForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var parts = adhocCheckedParts();
  if (parts.length === 0) parts = ["Geral"];
  var now = new Date();
  state.adhoc.push({
    id: now.getTime() + "-" + Math.floor(Math.random() * 100000),
    dateKey: dateKeyOf(now),
    time: pad(now.getHours()) + ":" + pad(now.getMinutes()),
    parts: parts
  });
  saveAdhoc(state.adhoc);
  adhocResetForm();
  $("adhocForm").hidden = true;
  $("adhocOpenBtn").hidden = false;
  var confirm = $("adhocConfirm");
  confirm.hidden = false;
  setTimeout(function () { confirm.hidden = true; }, 4000);
  render();
});
$("adhocList").addEventListener("click", function (e) {
  var btn = e.target.closest("button[data-adhoc-id]");
  if (!btn) return;
  var id = btn.getAttribute("data-adhoc-id");
  state.adhoc = state.adhoc.filter(function (entry) { return String(entry.id) !== id; });
  saveAdhoc(state.adhoc);
  render();
});
/* Água: um toque no "+ 🥛" = um copo de 150 ml no dia de hoje, sem
   formulário nem confirmação. "Desfazer" tira o último copo do dia
   (nunca abaixo de 0). */
$("waterAddBtn").addEventListener("click", function () {
  var todayKey = dateKeyOf(state.now);
  state.water[todayKey] = getWaterCount(todayKey) + 1;
  saveWater(state.water);
  render();
});
$("waterUndoBtn").addEventListener("click", function () {
  var todayKey = dateKeyOf(state.now);
  var n = getWaterCount(todayKey);
  if (n <= 0) return;
  if (n === 1) delete state.water[todayKey];
  else state.water[todayKey] = n - 1;
  saveWater(state.water);
  render();
});
$("notifBtn").addEventListener("click", function () {
  if (typeof Notification === "undefined") return;
  Notification.requestPermission().then(function (perm) {
    state.notifPerm = perm;
    render();
  });
});

/* PWA: instalação + service worker (só em http/https).
   O botão "Instalar app" é compacto e fica no topo, no cabeçalho —
   igual ao do YouTube Personalizado. Ele está sempre visível, mas
   desativado (acinzentado) até o navegador disparar
   beforeinstallprompt; aí ele habilita e abre o diálogo de instalação.
   Quando o app já está instalado, o botão some. */
var deferredInstallPrompt = null;
var isStandalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
  || (typeof navigator.standalone === "boolean" && navigator.standalone);
var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

function updateInstallBtn() {
  var wrap = $("installBtnWrap");
  var btn = $("installBtn");
  if (!wrap || !btn) return;
  if (isStandalone) { wrap.hidden = true; hideInstallHint(); return; }
  wrap.hidden = false;
  btn.disabled = !deferredInstallPrompt;
  if (deferredInstallPrompt) hideInstallHint();
}

/* Dica de instalação manual: um botão desativado não dispara clique
   em todos os navegadores, então o toque cai no <span> que envolve o
   botão — ele mostra a linha com os passos manuais (Chrome / iOS).
   Quando o navegador oferece a instalação, o botão habilita e a dica
   some, porque o clique passa a abrir o diálogo de instalação. */
function showInstallHint() {
  var hint = $("installHint");
  if (hint) hint.hidden = false;
}
function hideInstallHint() {
  var hint = $("installHint");
  if (hint) hint.hidden = true;
}
$("installBtnWrap").addEventListener("click", function () {
  if (!deferredInstallPrompt) showInstallHint();
});
$("installHintClose").addEventListener("click", function () {
  hideInstallHint();
});
window.addEventListener("beforeinstallprompt", function (e) {
  e.preventDefault();
  deferredInstallPrompt = e;
  updateInstallBtn();
});
$("installBtn").addEventListener("click", function () {
  if (!deferredInstallPrompt) return;
  var promptEvent = deferredInstallPrompt;
  deferredInstallPrompt = null;
  promptEvent.prompt();
  if (promptEvent.userChoice) {
    promptEvent.userChoice.then(function () { updateInstallBtn(); }).catch(function () { updateInstallBtn(); });
  } else {
    updateInstallBtn();
  }
});
window.addEventListener("appinstalled", function () {
  deferredInstallPrompt = null;
  isStandalone = true;
  updateInstallBtn();
});

/* Backup: exportar e importar os dados (marcações, avulsos, água,
   dias da semana e configurações). Tudo fica no localStorage deste
   navegador — se o app for desinstalado, os dados se perdem. O backup
   é um arquivo JSON que pode ser guardado e importado depois, num
   aparelho novo ou após reinstalar. A importação sobrescreve os dados
   das chaves que vierem no arquivo e mantém o resto (não apaga nada
   que não esteja no backup). */
var BACKUP_APP_ID = "alongamento-a-cada-hora";
var BACKUP_VERSION = 1;
var BACKUP_PREFIXES = ["alongamento-", "along-notificado-"];

function backupOwnKey(key) {
  return BACKUP_PREFIXES.some(function (p) { return key.indexOf(p) === 0; });
}
function collectBackupData() {
  var data = {};
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var key = localStorage.key(i);
      if (!key || !backupOwnKey(key)) continue;
      try { data[key] = JSON.parse(localStorage.getItem(key)); }
      catch (e) { data[key] = localStorage.getItem(key); }
    }
  } catch (e) { /* sem acesso ao storage: backup vazio */ }
  return data;
}
function backupCounts(data) {
  var marks = (data && data[MARKS_KEY] && typeof data[MARKS_KEY] === "object" && !Array.isArray(data[MARKS_KEY])) ? data[MARKS_KEY] : {};
  var adhoc = (data && Array.isArray(data[ADHOC_KEY])) ? data[ADHOC_KEY].length : 0;
  var water = (data && data[WATER_KEY] && typeof data[WATER_KEY] === "object" && !Array.isArray(data[WATER_KEY])) ? data[WATER_KEY] : {};
  var glasses = 0;
  Object.keys(water).forEach(function (k) {
    var n = Number(water[k]);
    if (isFinite(n) && n > 0) glasses += Math.floor(n);
  });
  return { days: Object.keys(marks).length, adhoc: adhoc, glasses: glasses };
}
function backupCountsText(c) {
  return c.days + (c.days === 1 ? " dia com pausas" : " dias com pausas")
    + " · " + c.adhoc + (c.adhoc === 1 ? " avulso" : " avulsos")
    + " · " + c.glasses + (c.glasses === 1 ? " copo d'água" : " copos d'água");
}
function showMenuMsg(text, ok) {
  var el = $("menuMsg");
  if (!el) return;
  el.hidden = false;
  el.textContent = text;
  el.classList.toggle("ok", !!ok);
  el.classList.toggle("err", !ok);
}
function setMenuOpen(open) {
  var panel = $("menuPanel");
  var btn = $("menuBtn");
  if (!panel || !btn) return;
  panel.hidden = !open;
  btn.setAttribute("aria-expanded", open ? "true" : "false");
}
function exportBackup() {
  var data = collectBackupData();
  var payload = {
    app: BACKUP_APP_ID,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: data
  };
  var filename = "alongamento-backup-" + dateKeyOf(new Date()) + ".json";
  try {
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    showMenuMsg("Backup exportado ✓ — " + backupCountsText(backupCounts(data)), true);
    return payload;
  } catch (e) {
    showMenuMsg("Não consegui exportar o backup neste navegador.", false);
    return null;
  }
}
/* Valida e limpa os dados de um backup antes de gravar: só entram
   chaves próprias do app e só valores com o formato esperado; o resto
   é descartado em vez de quebrar o app. */
function sanitizeBackupData(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  var out = {};
  Object.keys(raw).forEach(function (key) {
    if (!backupOwnKey(key)) return; // ignora chaves estranhas
    var v = raw[key];
    if (key === MARKS_KEY) {
      if (v && typeof v === "object" && !Array.isArray(v)) {
        var marks = {};
        Object.keys(v).forEach(function (day) {
          var dayMarks = v[day];
          if (!dayMarks || typeof dayMarks !== "object" || Array.isArray(dayMarks)) return;
          var kept = {};
          Object.keys(dayMarks).forEach(function (h) {
            if (dayMarks[h] === "done" || dayMarks[h] === "skipped") kept[h] = dayMarks[h];
          });
          if (Object.keys(kept).length > 0) marks[day] = kept;
        });
        out[key] = marks;
      }
    } else if (key === DISMISSED_KEY) {
      if (Array.isArray(v)) out[key] = v.filter(function (x) { return typeof x === "string"; });
    } else if (key === WEEKDAYS_KEY) {
      if (Array.isArray(v) && v.length === 7 && v.every(function (x) { return typeof x === "boolean"; })) out[key] = v.slice();
    } else if (key === ADHOC_KEY) {
      if (Array.isArray(v)) {
        out[key] = v.filter(function (e) {
          return e && typeof e.id !== "undefined" && typeof e.dateKey === "string"
            && typeof e.time === "string" && Array.isArray(e.parts) && e.parts.length > 0;
        });
      }
    } else if (key === WATER_KEY) {
      if (v && typeof v === "object" && !Array.isArray(v)) {
        var water = {};
        Object.keys(v).forEach(function (day) {
          var n = Number(v[day]);
          if (isFinite(n) && n > 0) water[day] = Math.floor(n);
        });
        out[key] = water;
      }
    } else if (key === SETTINGS_KEY) {
      if (v === "1" || v === "0" || v === 1 || v === 0 || v === true || v === false) {
        out[key] = (v === "1" || v === 1 || v === true) ? "1" : "0";
      }
    } else if (key.indexOf("along-notificado-") === 0) {
      if (v === "1" || v === 1 || v === true) out[key] = "1";
    } else {
      out[key] = v; // chave própria futura: guarda como veio
    }
  });
  return out;
}
function reloadStateFromStorage() {
  state.marks = loadMarks();
  state.dismissed = loadDismissed();
  state.weekdays = loadWeekdays();
  state.adhoc = loadAdhoc();
  state.water = loadWater();
  try { state.remindersEnabled = localStorage.getItem(SETTINGS_KEY) !== "0"; } catch (e) { state.remindersEnabled = true; }
  state.viewKey = null;
  state.openVideoHour = null;
  state.notified = {};
}
function importBackupObject(obj) {
  if (!obj || typeof obj !== "object" || obj.app !== BACKUP_APP_ID || !obj.data || typeof obj.data !== "object") {
    return { ok: false, message: "Esse arquivo não é um backup do Alongamento a Cada Hora." };
  }
  var data = sanitizeBackupData(obj.data);
  if (!data) return { ok: false, message: "Não consegui ler os dados desse backup." };
  try {
    Object.keys(data).forEach(function (key) {
      // A maioria das chaves é guardada como JSON; o liga/desliga dos
      // lembretes e as flags de notificação são guardadas como texto
      // puro ("1"/"0") — gravar com JSON.stringify aqui guardaria
      // '"0"' (com aspas) e o app leria como ligado.
      if (key === SETTINGS_KEY || key.indexOf("along-notificado-") === 0) {
        localStorage.setItem(key, String(data[key]));
      } else {
        localStorage.setItem(key, JSON.stringify(data[key]));
      }
    });
  } catch (e) {
    return { ok: false, message: "Não consegui salvar os dados importados neste navegador." };
  }
  reloadStateFromStorage();
  render();
  syncWidgetSnapshot();
  return { ok: true, message: "Dados importados ✓ — " + backupCountsText(backupCounts(data)) };
}

$("menuBtn").addEventListener("click", function (e) {
  e.stopPropagation();
  setMenuOpen($("menuPanel").hidden);
});
document.addEventListener("click", function (e) {
  var panel = $("menuPanel");
  if (!panel || panel.hidden) return;
  if (!e.target.closest(".menu-wrap")) setMenuOpen(false);
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") setMenuOpen(false);
});
$("exportBtn").addEventListener("click", function () { exportBackup(); });
$("importBtn").addEventListener("click", function () {
  if (!window.confirm("Importar o backup vai sobrescrever os dados deste navegador com os do arquivo. Continuar?")) return;
  var input = $("importFileInput");
  if (input) { input.value = ""; input.click(); }
});
$("importFileInput").addEventListener("change", function () {
  var input = $("importFileInput");
  var file = input && input.files && input.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function () {
    var result;
    try { result = importBackupObject(JSON.parse(reader.result)); }
    catch (e) { result = { ok: false, message: "Não consegui ler esse arquivo — ele não parece ser um backup válido." }; }
    showMenuMsg(result.message, result.ok);
  };
  reader.onerror = function () { showMenuMsg("Não consegui ler esse arquivo.", false); };
  reader.readAsText(file);
});

/* Atualizações do PWA: o navegador só procura um service worker novo
   quando o app é (re)lançado; se o Android só retoma o app do fundo,
   nada é verificado e a página aberta continua com o JavaScript velho.
   Por isso a página (1) guarda o registro do service worker, (2) ouve
   "updatefound" e mostra um aviso discreto quando um worker novo fica
   instalado, (3) recarrega uma única vez quando o worker novo assume
   o controle e (4) pede uma verificação nova sempre que o app volta
   para o primeiro plano ou a janela ganha o foco — e NUNCA recarrega
   sozinha quando o worker novo assume o controle: recarregar no meio
   de um vídeo recomeçava o vídeo do zero, mudo. Quem atualiza é o
   usuário, tocando em "Atualizar agora" no aviso. */
var swRegistration = null;
var swUpdateWaiting = null;
var swReloading = false;

function showUpdateBanner() {
  var banner = $("updateBanner");
  if (banner) banner.hidden = false;
}
function hideUpdateBanner() {
  var banner = $("updateBanner");
  if (banner) banner.hidden = true;
}
function reloadForUpdate() {
  if (swReloading) return;
  swReloading = true;
  try { window.location.reload(); } catch (e) { /* ignora */ }
}
function requestSwUpdate() {
  if (!swRegistration || !swRegistration.update) return;
  try {
    var p = swRegistration.update();
    if (p && p.catch) p.catch(function () { /* sem rede: ignora */ });
  } catch (e) { /* ignora */ }
}
function trackSwUpdate(worker) {
  if (!worker) return;
  worker.addEventListener("statechange", function () {
    if (worker.state === "installed" && navigator.serviceWorker.controller) {
      swUpdateWaiting = worker;
      showUpdateBanner();
    }
  });
}
function applySwUpdate() {
  var waiting = swUpdateWaiting
    || (swRegistration && swRegistration.waiting);
  if (waiting && waiting.postMessage) {
    try { waiting.postMessage({ type: "SKIP_WAITING" }); } catch (e) { /* ignora */ }
  } else {
    requestSwUpdate();
  }
  /* Segurança: se o "controllerchange" não chegar (worker muito velho,
     por exemplo), recarrega mesmo assim depois de alguns segundos. A
     trava em reloadForUpdate() impede recarregar duas vezes. */
  setTimeout(function () { reloadForUpdate(); }, 5000);
}

if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").then(function (registration) {
      swRegistration = registration;
      if (registration.waiting && navigator.serviceWorker.controller) {
        swUpdateWaiting = registration.waiting;
        showUpdateBanner();
      }
      registration.addEventListener("updatefound", function () {
        trackSwUpdate(registration.installing);
      });
    }).catch(function () { /* sem service worker: o app continua funcionando */ });
  });
  navigator.serviceWorker.addEventListener("controllerchange", function () {
    /* O worker novo assumiu o controle, mas a página NÃO recarrega
       sozinha: recarregar aqui recomeçava do zero (e mudo) qualquer
       vídeo que estivesse tocando — foi o que aconteceu com o vídeo
       das 9h quando a versão 12 chegou. O aviso de atualização
       aparece e quem escolhe a hora de atualizar é o usuário, tocando
       em "Atualizar agora". */
    showUpdateBanner();
  });
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) requestSwUpdate();
  });
  window.addEventListener("focus", function () {
    requestSwUpdate();
  });
}
var updateNowBtn = $("updateNowBtn");
if (updateNowBtn) updateNowBtn.addEventListener("click", function () {
  applySwUpdate();
});
var updateCloseBtn = $("updateCloseBtn");
if (updateCloseBtn) updateCloseBtn.addEventListener("click", function () {
  hideUpdateBanner();
});

/* Atalhos do PWA: se a página abriu com #pausas, #historico ou #lembretes,
   rola até a seção correspondente. Sem erro se o elemento não existir. */
function scrollToHash() {
  try {
    var hash = location.hash ? location.hash.slice(1) : "";
    if (hash !== "pausas" && hash !== "historico" && hash !== "lembretes") return;
    var el = document.getElementById(hash);
    if (!el) return;
    if (el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (e) { /* ignora: a página continua funcionando sem rolar */ }
}
window.addEventListener("hashchange", scrollToHash);

updateInstallBtn();
/* Escreve a versão no rodapé e no selo do canto superior direito a
   partir de APP_VERSION (o HTML já traz os mesmos textos como
   reserva, caso o JavaScript nem chegue a rodar). */
(function showAppVersion() {
  var el = $("appVersion");
  if (el) el.textContent = "Alongamento a Cada Hora · versão " + APP_VERSION;
  var badge = $("versionBadgeText");
  if (badge) badge.textContent = "V" + APP_VERSION;
})();

renderWeekdays(); // garante a lista de dias mesmo antes do primeiro render()
setInterval(function () { state.now = new Date(); render(); }, 20000);
render();
scrollToHash();
syncWidgetSnapshot();
