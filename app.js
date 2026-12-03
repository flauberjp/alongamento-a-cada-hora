"use strict";
/* Alongamento a Cada Hora — versão standalone.
   Sem dependências, sem build, sem servidor: só HTML + CSS + JS.
   Os dados ficam no localStorage deste navegador. */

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

var MARKS_KEY = "alongamento-marks-v1";
var SETTINGS_KEY = "alongamento-reminders-v1";
var DISMISSED_KEY = "alongamento-video-dismissed-v1";
var RING_C = 2 * Math.PI * 56;

function pad(n) { return String(n).padStart(2, "0"); }
function dateKeyOf(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function addDays(key, delta) {
  var parts = key.split("-").map(Number);
  var d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setDate(d.getDate() + delta);
  return dateKeyOf(d);
}
function prettyDate(key) {
  var parts = key.split("-").map(Number);
  var d = new Date(parts[0], parts[1] - 1, parts[2]);
  var s = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function shortDay(key) {
  var parts = key.split("-").map(Number);
  var d = new Date(parts[0], parts[1] - 1, parts[2]);
  var wd = new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(d);
  return wd.replace(".", "") + " " + pad(parts[2]) + "/" + pad(parts[1]);
}
function nextReminder(from) {
  var d = new Date(from);
  d.setMinutes(0, 0, 0);
  if (from.getMinutes() === 0 && from.getSeconds() < 5 && SLOT_HOURS.indexOf(from.getHours()) !== -1) return from;
  d.setHours(d.getHours() + 1);
  while (SLOT_HOURS.indexOf(d.getHours()) === -1) d.setHours(d.getHours() + 1);
  return d;
}
function countdownText(target, now) {
  var diffMs = target.getTime() - now.getTime();
  if (diffMs <= 0) return "agora";
  var totalMin = Math.round(diffMs / 60000);
  if (totalMin < 60) return "em " + totalMin + " min";
  var h = Math.floor(totalMin / 60);
  var min = totalMin % 60;
  if (h >= 24) return "amanhã às 9h";
  return min > 0 ? "em " + h + " h " + pad(min) + " min" : "em " + h + " h";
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

var state = {
  now: new Date(),
  viewKey: null, // null = hoje
  openVideoHour: null,
  remindersEnabled: (function () {
    try { return localStorage.getItem(SETTINGS_KEY) !== "0"; } catch (e) { return true; }
  })(),
  marks: loadMarks(),
  dismissed: loadDismissed(),
  notified: {},
  notifPerm: (typeof Notification === "undefined" ? "unsupported" : Notification.permission)
};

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
  render();
}

function videoHtml(suggestion, autoPlayLoop) {
  var params = autoPlayLoop
    ? "rel=0&playsinline=1&autoplay=1&mute=1&loop=1&playlist=" + encodeURIComponent(suggestion.videoId)
    : "rel=0&playsinline=1";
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

function computeStreak(todayKey) {
  var count = 0;
  var cursor = todayKey;
  if (countDone(cursor) === 0) cursor = addDays(cursor, -1);
  for (var i = 0; i < 14; i++) {
    if (countDone(cursor) < 1) break;
    count++;
    cursor = addDays(cursor, -1);
  }
  return count;
}

function maybeNotify(currentSlot, suggestion) {
  if (!state.remindersEnabled || currentSlot === null || state.notifPerm !== "granted") return;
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

function render() {
  var now = state.now;
  var todayKey = dateKeyOf(now);
  var viewDateKey = state.viewKey || todayKey;
  var isToday = viewDateKey === todayKey;
  var viewMarks = getMarksFor(viewDateKey);
  var viewDone = countDone(viewDateKey);
  var doneToday = countDone(todayKey);
  var currentHour = now.getHours();
  var currentSlot = (isToday && SLOT_HOURS.indexOf(currentHour) !== -1) ? currentHour : null;
  var currentSlotStatus = currentSlot !== null ? viewMarks[currentSlot] : undefined;
  var reminderDue = currentSlot !== null && currentSlotStatus === undefined;
  var next = nextReminder(now);

  // Navegação de dias
  var fromKey = addDays(todayKey, -13);
  $("prevDayBtn").disabled = !(viewDateKey > fromKey);
  $("nextDayBtn").disabled = !(viewDateKey < todayKey);
  $("viewDateLabel").textContent = isToday ? "Hoje — " + prettyDate(viewDateKey) : prettyDate(viewDateKey);
  $("viewDateSub").textContent = isToday ? "Pausas de hora em hora, das 9h às 17h" : "Pausas de hora em hora, das 9h às 17h";
  $("todayBtn").hidden = isToday;
  $("slotsTitle").textContent = isToday ? "Pausas de hoje" : "Pausas do dia";

  // Anel de progresso
  var ringFill = RING_C * (viewDone / SLOT_HOURS.length);
  $("ringFill").setAttribute("stroke-dasharray", ringFill + " " + RING_C);
  $("ringSvg").setAttribute("aria-label", viewDone + " de 9 pausas feitas");
  $("doneCount").textContent = String(viewDone);
  $("heroTitle").textContent = viewDone === 9 ? "Dia completo! \u{1F389}"
    : viewDone >= 5 ? "Ritmo ótimo, continue!"
    : viewDone >= 1 ? "Bom começo!"
    : isToday ? "Bora começar o dia?" : "Nenhuma pausa marcada";
  $("heroSub").textContent = isToday
    ? "Próximo lembrete às " + next.getHours() + "h (" + countdownText(next, now) + ")"
    : "Pausas de hora em hora, das 9h às 17h";
  var streak = computeStreak(todayKey);
  var streakEl = $("streakBadge");
  if (streak > 0) {
    streakEl.hidden = false;
    streakEl.textContent = "\u{1F525} " + streak + (streak === 1 ? " dia seguido" : " dias seguidos") + " alongando";
  } else { streakEl.hidden = true; }

  // Vídeo automático do horário atual
  var autoVideoKey = currentSlot !== null ? todayKey + "-" + currentSlot : null;
  var autoVideoHour = (reminderDue && autoVideoKey && state.dismissed.indexOf(autoVideoKey) === -1) ? currentSlot : null;
  var shownVideoHour = state.openVideoHour !== null ? state.openVideoHour : autoVideoHour;

  // Banner de lembrete
  var banner = $("reminderBanner");
  var bannerShowsVideo = isToday && reminderDue && state.remindersEnabled && currentSlot !== null;
  if (bannerShowsVideo) {
    var sug = SUGGESTIONS[currentSlot - 9];
    banner.hidden = false;
    $("bannerTitle").textContent = "Hora de alongar! São " + currentSlot + "h";
    $("bannerDetail").innerHTML = "<strong>" + escapeHtml(sug.title) + ".</strong> " + escapeHtml(sug.detail);
    $("bannerVideo").innerHTML = videoHtml(sug, true);
    maybeNotify(currentSlot, sug);
  } else {
    banner.hidden = true;
    $("bannerVideo").innerHTML = "";
  }

  // Lista de horários
  var list = $("slotList");
  var html = "";
  SLOT_HOURS.forEach(function (hour) {
    var status = viewMarks[String(hour)];
    var suggestion = SUGGESTIONS[hour - 9];
    var isCurrent = isToday && hour === currentHour;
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
  list.innerHTML = html;

  // Histórico — últimos 7 dias
  var history = $("historyList");
  var hHtml = "";
  for (var i = 6; i >= 0; i--) {
    var key = addDays(todayKey, -i);
    var done = countDone(key);
    var dayMarks = getMarksFor(key);
    var dots = "";
    SLOT_HOURS.forEach(function (hour) {
      var s = dayMarks[String(hour)];
      var cls = s === "done" ? "dot done" : s === "skipped" ? "dot skipped" : "dot";
      dots += '<span class="' + cls + '"></span>';
    });
    hHtml += '<li><button type="button" class="history-row" data-day="' + key + '" aria-label="Ver o dia '
      + escapeHtml(shortDay(key)) + ': ' + done + ' de 9 pausas feitas">'
      + '<span class="history-day">' + escapeHtml(shortDay(key)) + '</span>'
      + '<span class="history-dots" aria-hidden="true">' + dots + '</span>'
      + '<span class="history-count">' + done + '/9</span></button></li>';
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

  var footer = $("footerNote");
  if (doneToday > 0 && isToday) {
    footer.hidden = false;
    footer.textContent = "Hoje você já fez " + doneToday + (doneToday === 1 ? " pausa" : " pausas") + " para alongar. Seu corpo agradece. 🌱";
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
    var isAutoShown = state.openVideoHour === null && state.viewKey === null && hour === state.now.getHours();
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
  render();
});
$("notifBtn").addEventListener("click", function () {
  if (typeof Notification === "undefined") return;
  Notification.requestPermission().then(function (perm) {
    state.notifPerm = perm;
    render();
  });
});

setInterval(function () { state.now = new Date(); render(); }, 20000);
render();
