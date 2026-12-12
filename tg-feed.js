// Лента сообщества (виджет в hero на index.html). Vanilla ES5, без зависимостей.
//
// ГИБРИДНАЯ СХЕМА — в ленте два источника, они объединяются:
//   1) tg-latest.json — АВТОМАТИЧЕСКИ: «Геймпад Бар» и «FLYDIGI Russia» (публичные t.me/s/…, без ключей и входа).
//      Его раз в 2 часа обновляет GitHub Action (.github/workflows/update-tg-feed.yml, скрипт scripts/fetch_tg_feed.py).
//      Нет файла / битый JSON / открыто через file:// — виджет молча покажет только CURATED_POSTS.
//   2) CURATED_POSTS ниже — ВРУЧНУЮ: то, чего нет в публичных каналах (закрытая «Беседка»: ветки «Новости» и «Kageiyo - анонсы»)
//      и любые избранные посты.
//
// КАК ДОБАВИТЬ ПОСТ ЗА 10 СЕКУНД: скопируйте блок-шаблон из CURATED_POSTS, вставьте ПЕРВЫМ в массив и заполните 5 полей.
//   source — откуда: 'gamepadofftop' (Беседка · Новости) | 'kageiyo' (Kageiyo - анонсы) | 'gamepadbar' | 'flydigirussia'
//   topicName — ветка: 'Новости' или 'Kageiyo - анонсы' (для остальных пусто)
//   title — заголовок, body — текст поста, url — ссылка на сообщение (в Telegram: ПКМ по сообщению -> «Копировать ссылку»)
//   date — 'ГГГГ-ММ-ДД' (по ней сортируется лента; пусто — дата не показывается). id — любая уникальная строка.
// Необязательно: avatar (путь к картинке), isSolution, pinned (поднять наверх), favorite.

var TG_SOURCES = [
  { key: 'gamepadbar',    name: 'Геймпад Бар',    url: 'https://t.me/gamepadbar',    avatar: 'images/avatars/gamepadbar.jpg' },
  { key: 'gamepadofftop', name: 'Беседка',        url: 'https://t.me/gamepadofftop', avatar: 'images/avatars/besedka.jpg' },
  { key: 'kageiyo',       name: 'Kageiyo',        url: 'https://t.me/gamepadofftop', avatar: 'images/avatars/kageiyo.svg' },
  { key: 'flydigirussia', name: 'FLYDIGI Russia', url: 'https://t.me/FlydigiRussia', avatar: 'images/avatars/flydigi.jpg' }
];

// алиасы ключей источника из ручных карточек -> канонический ключ
var TG_SOURCE_ALIASES = { 'besedka-news': 'gamepadofftop', 'besedka': 'gamepadofftop', 'besedka-kageiyo': 'kageiyo', 'kagekiyo': 'kageiyo', 'flydigi-help': 'flydigirussia', 'flydigi': 'flydigirussia' };

var TG_LATEST_URL = 'tg-latest.json';

// ВРУЧНУЮ: посты владельца. Новые — сверху. Нужно СОДЕРЖАНИЕ поста, а не описание раздела.
var CURATED_POSTS = [
  // ШАБЛОН (скопируйте, уберите // и заполните):
  // { id: "novosti-2026-12-12", source: "gamepadofftop", topicName: "Новости", date: "2026-12-12",
  //   title: "Заголовок новости", body: "Полный текст поста.", url: "https://t.me/gamepadofftop/<topic_id>/<msg_id>" },
  // { id: "kageiyo-2026-12-12", source: "kageiyo", topicName: "Kageiyo - анонсы", date: "2026-12-12",
  //   title: "Заголовок анонса", body: "Полный текст поста.", url: "https://t.me/gamepadofftop/<topic_id>/<msg_id>" },
  // Стартовая запись ветки «Kageiyo - анонсы». Записи ветки «Новости» не выдумываем: они приходят из tg-latest.json (парсер). fallback: true — запись показывается, пока в tg-latest.json (или ниже, вручную)
  // нет свежего поста той же ветки; потом её заменяют реальные посты. Тексты сюда не выдумываем.
  {
    id: "besedka-kageiyo-start", source: "kageiyo", channelName: "Kageiyo", topicName: "Kageiyo - анонсы", date: "", fallback: true, isSolution: false,
    title: "Обзор Flydigi Apex 6 Pro",
    body: "Видеообзор контроллера Flydigi Apex 6 Pro от Kagekiyo: Apex 6 Pro уже в продаже на flydigi.ru, и автор разбирает, что нового в этой модели. Ссылка на видео — в посте FLYDIGI Russia, там же текстовый обзор ZAMHome.",
    url: "https://t.me/FlydigiRussia/63"
  },
  {
    id: "gpbar-5030", source: "gamepadbar", channelName: "Геймпад Бар", topicName: "", date: "", favorite: true, isSolution: false,
    title: "Обзор проектора",
    body: "Видеообзор проектора в канале «Геймпад Бар». Текстового описания в посте нет, смотрите в Telegram.",
    url: "https://t.me/s/gamepadbar/5030"
  }
];

(function () {
  var root = document.getElementById('tg-feed');
  if (!root) return;
  var listEl = document.getElementById('tgf-list');
  if (!listEl) return;

  var MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  var state = { auto: [] };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeUrl(u) { return /^https?:\/\//i.test(u) ? u : ''; }
  function srcByKey(k) { for (var i = 0; i < TG_SOURCES.length; i++) if (TG_SOURCES[i].key === k) return TG_SOURCES[i]; return null; }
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
    if (!url || !(it.text || it.title || it.body)) return null;
    return {
      id: String(it.id != null ? it.id : url), source: s ? s.key : raw, channelName: it.channelName ? String(it.channelName) : (s ? s.name : 'Telegram'),
      topicName: it.topicName ? String(it.topicName) : (it.tag ? String(it.tag) : ''), title: it.title ? String(it.title) : '',
      text: it.text ? String(it.text) : '', body: it.body ? String(it.body) : '', date: String(it.date || ''), url: url, avatar: it.avatar ? String(it.avatar) : (s && s.avatar ? s.avatar : ''),
      isSolution: !!it.isSolution, pinned: !!it.pinned, fallback: !!it.fallback, fav: !!curated && it.favorite !== false
    };
  }

  function all() {
    var out = [], seen = {}, i, n;
    var src = [].concat(CURATED_POSTS.map(function (x) { return normalize(x, true); }), state.auto.map(function (x) { return normalize(x, false); }));
    for (i = 0; i < src.length; i++) { n = src[i]; if (n && !seen[n.id]) { seen[n.id] = 1; n.ord = out.length; out.push(n); } }
    // заглушки показываем, только пока в той же ветке нет реальных постов
    var real = {};
    for (i = 0; i < out.length; i++) if (!out[i].fallback) real[out[i].source + '|' + out[i].topicName] = 1;
    out = out.filter(function (x) { return !x.fallback || !real[x.source + '|' + x.topicName]; });
    out.sort(function (a, b) {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      var ka = sortKey(a.date), kb = sortKey(b.date);
      return ka < kb ? 1 : ka > kb ? -1 : a.ord - b.ord;
    });
    return interleave(out);
  }

  // чтобы один канал не забивал ленту сплошным потоком: закреплённые сверху, дальше по кругу по веткам
  // (Геймпад Бар / Новости / Kageiyo / FLYDIGI), внутри ветки — от новых к старым
  function interleave(list) {
    var head = [], groups = [], idx = {}, res, i, g, more = true;
    for (i = 0; i < list.length; i++) {
      if (list[i].pinned) { head.push(list[i]); continue; }
      g = list[i].source + '|' + list[i].topicName;
      if (idx[g] == null) { idx[g] = groups.length; groups.push([]); }
      groups[idx[g]].push(list[i]);
    }
    res = head;
    for (g = 0; more; g++) {
      more = false;
      for (i = 0; i < groups.length; i++) if (groups[i][g]) { res.push(groups[i][g]); more = true; }
    }
    return res;
  }

  // инициалы источника для «аватара»: «Геймпад Бар» -> ГБ, «FLYDIGI Russia» -> FR
  function initials(name) {
    var w = String(name || '').replace(/[^A-Za-z\u0410-\u044f\u0401\u04510-9 ]/g, '').split(' '), r = '', i;
    for (i = 0; i < w.length && r.length < 2; i++) if (w[i]) r += w[i].charAt(0).toUpperCase();
    return r || 'TG';
  }

  // название строки: «Канал · ветка»; если ветка уже начинается с названия канала («Kageiyo - анонсы») — только ветка
  function headOf(x) {
    var c = x.channelName, t = x.topicName;
    if (!t) return c;
    return t.toLowerCase().indexOf(c.toLowerCase()) === 0 ? t : c + ' \u00b7 ' + t;
  }

  // аватар: <img> (круг, object-fit: cover); если файла нет — onerror убирает картинку, остаётся кружок с монограммой
  function avatarHtml(x) {
    return '<span class="tgf-ava" data-src="' + esc(x.source) + '">' +
      (x.avatar ? '<img src="' + esc(x.avatar) + '" alt="" loading="lazy" draggable="false" onerror="this.parentNode.removeChild(this)">' : '') +
      '<b>' + esc(initials(x.channelName)) + '</b></span>';
  }

  // живая лента как список чатов Telegram: аватар слева; справа сверху «канал · ветка» (ссылка на пост) и дата; ниже — текст поста ПОЛНОСТЬЮ.
  // Прокручивается сам контейнер ленты.
  function render() {
    var l = all(), i, x, html = '', ttl;
    for (i = 0; i < l.length; i++) {
      x = l[i];
      ttl = x.title && (!x.body || x.body.indexOf(x.title) !== 0) ? '<span class="tgf-ttl">' + esc(x.title) + '</span>' : '';
      html += '<div class="tgf-item" data-id="' + esc(x.id) + '">' + avatarHtml(x) +
        '<div class="tgf-body">' +
          '<div class="tgf-row"><a class="tgf-ch" href="' + esc(x.url) + '" target="_blank" rel="noopener nofollow">' + esc(headOf(x)) + '</a><time class="tgf-date">' + esc(fmtDate(x.date)) + '</time></div>' +
          ttl + '<span class="tgf-text">' + esc(x.body || x.text) + '</span>' +
          '<a class="tgf-open" href="' + esc(x.url) + '" target="_blank" rel="noopener nofollow">Открыть в Telegram \u2197</a>' +
        '</div></div>';
    }
    listEl.innerHTML = html || '<p class="tgf-empty">Пока нет сообщений.</p>';
  }

  // подгрузка tg-latest.json: любая ошибка (нет файла, file://, не JSON) — тихо игнорируется
  window.tgFeedLoad = function (url, cb) {
    var done = false;
    function finish(v) { if (!done) { done = true; if (cb) cb(v); } }
    try {
      var xhr = new XMLHttpRequest();
      // защита от кэша браузера/CDN: каждый раз новый параметр
      var u = url || TG_LATEST_URL;
      xhr.open('GET', u + (u.indexOf('?') < 0 ? '?' : '&') + 't=' + new Date().getTime(), true);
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
    if (!items || !items.length) return;      // нет файла / пусто — остаются встроенные посты
    state.auto = items;
    render();
  });
  // долго открытая вкладка: подтягиваем свежий JSON раз в 15 минут (при ошибке ничего не меняется)
  setInterval(function () {
    window.tgFeedLoad(TG_LATEST_URL, function (items) {
      if (items && items.length) { state.auto = items; render(); }
    });
  }, 15 * 60 * 1000);
})();
