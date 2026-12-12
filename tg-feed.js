// Лента Telegram (виджет в hero на index.html). Vanilla ES5, без зависимостей; данные — в стиле data.js / drivers.js.
//
// Откуда берутся записи:
//   1) tg-latest.json — автоматически, его пишет scripts/fetch_tg_feed.py (фильтрация рекламы, топики, решения).
//      Нет файла / битый JSON / открыто через file:// — виджет молча покажет только CURATED_POSTS.
//   2) CURATED_POSTS ниже — ручные «избранные» карточки и «Частые решения» (вкладка «Избранное»).
//
// Поля записи (одинаковые для JSON и CURATED_POSTS):
//   id          — уникальная строка
//   source      — 'gamepadbar' | 'gamepadofftop' | 'flydigirussia'
//   topicName   — подпись раздела («Новости», «Kageiyo - анонсы», «Частые решения»…)
//   title       — заголовок (1 строка)
//   text        — выжимка (1–3 предложения)
//   date        — 'ГГГГ-ММ-ДД' или ISO-дата
//   url         — ссылка на сообщение в Telegram
//   isSolution  — true: карточка-решение (бейдж «РЕШЕНИЕ»)
//   pinned      — только для CURATED_POSTS: true — всегда выше остальных

var TG_SOURCES = [
  { key: 'gamepadbar',    name: 'Геймпад Бар',               url: 'https://t.me/gamepadbar' },
  { key: 'gamepadofftop', name: 'Беседка',                   url: 'https://t.me/gamepadofftop' },
  { key: 'flydigirussia', name: 'FLYDIGI Russia — Помощь',   url: 'https://t.me/FlydigiRussia' }
];

// Вкладки виджета: key совпадает с data-src в index.html. match — какие источники показывать.
var TG_TABS = [
  { key: 'all' },
  { key: 'fav' },
  { key: 'gamepadbar',  match: ['gamepadbar'] },
  { key: 'news',        match: ['gamepadofftop'] },
  { key: 'flydigi',     match: ['flydigirussia'] }
];

// алиасы ключей источника из ручных карточек -> канонический ключ
var TG_SOURCE_ALIASES = { 'besedka-news': 'gamepadofftop', 'besedka-kageiyo': 'gamepadofftop', 'besedka': 'gamepadofftop', 'flydigi-help': 'flydigirussia', 'flydigi': 'flydigirussia' };

var TG_LATEST_URL = 'tg-latest.json';

// ВРУЧНУЮ: избранные посты и «Частые решения».
//   favorite: true — карточка попадает во вкладку «Избранное» (по умолчанию true); false — только во вкладку своего источника.
//   date: 'ГГГГ-ММ-ДД' или «ноя 2026» (сортируется по месяцу); любой другой текст («FAQ», «актуально») показывается как есть.
//   source: 'gamepadbar' | 'gamepadofftop' | 'flydigirussia' (допустимы алиасы — см. TG_SOURCE_ALIASES).
var CURATED_POSTS = [
  {
    id: "gpbar-5030",
    source: "gamepadbar",
    channelName: "Геймпад Бар",
    topicName: "Обзоры",
    title: "Обзор проектора (пост #5030)",
    text: "Видеопост в канале «Геймпад Бар»: текстового описания нет, обзор смотрите в Telegram.",
    date: "ноя 2026",
    favorite: true,
    isSolution: false,
    url: "https://t.me/s/gamepadbar/5030"
  },
  {
    id: "gpbar-5034",
    source: "gamepadbar",
    channelName: "Геймпад Бар",
    topicName: "Новинки",
    title: "Спойлер от Flydigi для владельцев Xbox",
    text: "Короткий тизер новой разработки Flydigi под Xbox. Подробностей в посте нет — следим за анонсом.",
    date: "",
    favorite: true,
    isSolution: false,
    url: "https://t.me/gamepadbar/5034"
  },
  {
    id: "besedka-news",
    source: "besedka-news",
    channelName: "Беседка",
    topicName: "Новости",
    title: "Новости: ветка сообщества",
    text: "Новости и релизы контроллеров из ветки «Новости» чата Gamepad Offtop.",
    date: "актуально",
    favorite: false,
    isSolution: false,
    url: "https://t.me/gamepadofftop"
  },
  {
    id: "besedka-kageiyo",
    source: "besedka-kageiyo",
    channelName: "Беседка",
    topicName: "Kageiyo - анонсы",
    title: "Kageiyo — анонсы",
    text: "Анонсы и обновления из авторской ветки Kageiyo в сообществе Gamepad Offtop.",
    date: "актуально",
    favorite: false,
    isSolution: false,
    url: "https://t.me/gamepadofftop"
  },
  {
    id: "flydigi-calibration",
    source: "flydigi-help",
    channelName: "FLYDIGI Russia",
    topicName: "Помощь сообщества",
    title: "Калибровка стиков и триггеров, Space Station",
    text: "Типовые решения из чата помощи: перекалибровка после обновлений, проверка донгла и работа софта.",
    date: "FAQ",
    favorite: true,
    isSolution: true,
    url: "https://t.me/FlydigiRussia"
  },
  {
    id: "flydigi-67",
    source: "flydigirussia",
    channelName: "FLYDIGI Russia",
    topicName: "Инструкции",
    title: "Каталог и инструкции снова доступны",
    text: "Мануалы на flydigi.info снова онлайн. Заказы пока оформляются через Ozon, сайт работает как витрина.",
    date: "",
    favorite: false,
    isSolution: true,
    url: "https://t.me/FlydigiRussia/67"
  }
];

(function () {
  var root = document.getElementById('tg-feed');
  if (!root) return;
  var listEl = document.getElementById('tgf-list');
  var countEl = document.getElementById('tgf-count');
  var tabsEl = document.getElementById('tgf-tabs');
  if (!listEl || !tabsEl) return;

  var MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  var state = { tab: 'all', auto: [] };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeUrl(u) { return /^https?:\/\//i.test(u) ? u : ''; }
  function srcByKey(k) { for (var i = 0; i < TG_SOURCES.length; i++) if (TG_SOURCES[i].key === k) return TG_SOURCES[i]; return null; }
  function tabByKey(k) { for (var i = 0; i < TG_TABS.length; i++) if (TG_TABS[i].key === k) return TG_TABS[i]; return null; }
  // дата для показа: ISO -> «12 дек 2026»; «ноя 2026» и прочий текст — как есть
  function fmtDate(d) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || ''));
    return m ? parseInt(m[3], 10) + ' ' + MONTHS[parseInt(m[2], 10) - 1] + ' ' + m[1] : String(d || '');
  }
  // ключ сортировки: ISO как есть; «ноя 2026» -> 2026-11-01; остальное («FAQ», «актуально») — вниз списка
  function sortKey(d) {
    d = String(d || '');
    if (/^\d{4}-\d{2}-\d{2}/.test(d)) return d;
    var m = /^([а-яё]+)\.?\s+(\d{4})$/i.exec(d), i;
    if (m) for (i = 0; i < 12; i++) if (m[1].toLowerCase().slice(0, 3) === MONTHS[i]) return m[2] + '-' + (i < 9 ? '0' : '') + (i + 1) + '-01';
    return '0000';
  }

  // приводит запись к безопасному виду; мусор отбрасывает (вернёт null). curated: ручная карточка (favorite по умолчанию true)
  function normalize(it, curated) {
    if (!it || typeof it !== 'object') return null;
    var raw = String(it.source || ''), url = safeUrl(it.url), s = srcByKey(TG_SOURCE_ALIASES[raw] || raw);
    if (!url || !(it.text || it.title)) return null;
    return {
      id: String(it.id != null ? it.id : url), source: s ? s.key : raw, channelName: it.channelName ? String(it.channelName) : (s ? s.name : 'Telegram'),
      topicName: it.topicName ? String(it.topicName) : (it.tag ? String(it.tag) : ''), title: it.title ? String(it.title) : '',
      text: it.text ? String(it.text) : '', date: String(it.date || ''), url: url,
      isSolution: !!it.isSolution, pinned: !!it.pinned, fav: !!curated && it.favorite !== false
    };
  }

  function all() {
    var out = [], seen = {}, i, n;
    var src = [].concat(CURATED_POSTS.map(function (x) { return normalize(x, true); }), state.auto.map(function (x) { return normalize(x, false); }));
    for (i = 0; i < src.length; i++) { n = src[i]; if (n && !seen[n.id]) { seen[n.id] = 1; out.push(n); } }
    out.sort(function (a, b) {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      var ka = sortKey(a.date), kb = sortKey(b.date);
      return ka < kb ? 1 : ka > kb ? -1 : 0;
    });
    return out;
  }

  function visible() {
    var t = state.tab, tab = tabByKey(t);
    return all().filter(function (x) {
      if (t === 'all') return true;
      if (t === 'fav') return x.fav;
      return !!(tab && tab.match && tab.match.indexOf(x.source) !== -1);
    });
  }

  function render() {
    var l = visible(), i, x, html = '';
    for (i = 0; i < l.length; i++) {
      x = l[i];
      html += '<a class="tgf-item" href="' + esc(x.url) + '" target="_blank" rel="noopener nofollow">' +
        '<span class="tgf-meta"><b class="tgf-ch">' + esc(x.channelName) + '</b>' + (x.topicName ? '<span class="tgf-topic">' + esc(x.topicName) + '</span>' : '') +
        '<time class="tgf-date">' + esc(fmtDate(x.date)) + '</time></span>' +
        (x.title ? '<span class="tgf-ttl">' + esc(x.title) + ' <span aria-hidden="true">\u2197</span></span>' : '') +
        (x.text ? '<span class="tgf-text">' + esc(x.text) + '</span>' : '') + '</a>';
    }
    listEl.innerHTML = html || '<p class="tgf-empty">В этой вкладке пока пусто.</p>';
    listEl.scrollTop = 0;
    if (countEl) countEl.textContent = l.length;
    var bs = tabsEl.getElementsByTagName('button');
    for (i = 0; i < bs.length; i++) {
      var on = bs[i].getAttribute('data-src') === state.tab;
      bs[i].classList.toggle('active', on);
      bs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  tabsEl.addEventListener('click', function (e) {
    var b = e.target, s;
    while (b && b !== tabsEl && !(b.getAttribute && b.getAttribute('data-src'))) b = b.parentNode;
    if (!b || b === tabsEl) return;
    s = b.getAttribute('data-src');
    if (s !== state.tab) { state.tab = s; render(); }
  });

  // подгрузка tg-latest.json: любая ошибка (нет файла, file://, не JSON) — тихо игнорируется
  window.tgFeedLoad = function (url, cb) {
    var done = false;
    function finish(v) { if (!done) { done = true; if (cb) cb(v); } }
    try {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', url || TG_LATEST_URL, true);
      xhr.timeout = 5000;
      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) return;
        var data = null;
        try { if (xhr.status === 200 || (xhr.status === 0 && xhr.responseText)) data = JSON.parse(xhr.responseText); } catch (e) { data = null; }
        var items = data && (data instanceof Array ? data : data.items);
        finish(items instanceof Array ? items : null);
      };
      xhr.onerror = xhr.ontimeout = function () { finish(null); };
      xhr.send();
    } catch (e) { finish(null); }
  };

  render();
  window.tgFeedLoad(TG_LATEST_URL, function (items) {
    if (!items || !items.length) return;
    state.auto = items;
    render();
  });
})();
