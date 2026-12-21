// Виджет «Новые видео производителей» (hero на index.html). Vanilla ES5.
// Данные: data/youtube-releases.json (обновляет GitHub Action, скрипт scripts/fetch-youtube.js).
// Язык берётся из window.GH_LANG ('ru' | 'en') — той же системы i18n, что и на остальном сайте.
(function () {
  var root = document.getElementById('tg-feed');
  var listEl = document.getElementById('tgf-list');
  if (!root || !listEl) return;

  var DATA_URL = 'data/youtube-releases.json';
  var LANG = window.GH_LANG === 'en' ? 'en' : 'ru';
  var T = {
    ru: { title: 'Новые видео производителей', aria: 'Новые видео производителей геймпадов', list: 'Видео', empty: 'Нет новых релизов', error: 'Не удалось загрузить ленту', channel: 'Канал', loading: 'Загрузка…' },
    en: { title: 'Latest from manufacturers', aria: 'Latest videos from gamepad manufacturers', list: 'Videos', empty: 'No new releases', error: 'Failed to load the feed', channel: 'Channel', loading: 'Loading…' }
  }[LANG];
  var MONTHS = {
    ru: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  }[LANG];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeUrl(u) { return /^https:\/\//i.test(u) ? u : ''; }
  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  // заголовок блока и aria-label; MutationObserver i18n уже мог их перевести — задаём явно нужным языком
  var head = root.getElementsByClassName('tgf-title')[0];
  if (head) head.textContent = T.title;
  root.setAttribute('aria-label', T.aria);
  listEl.setAttribute('aria-label', T.list);

  function card(v) {
    var url = safeUrl(v.url), ch = safeUrl(v.channelUrl);
    if (!url || !v.title) return '';
    var thumb = safeUrl(v.thumbnail);
    var chName = esc(v.channelName || 'YouTube');
    return '<article class="yt-item">' +
      '<a class="yt-thumb" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(v.title) + '">' +
        (thumb ? '<img src="' + esc(thumb) + '" alt="" loading="lazy" draggable="false">' : '') +
      '</a>' +
      '<div class="yt-body">' +
        '<a class="yt-ttl" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(v.title) + '</a>' +
        '<div class="yt-meta"><time datetime="' + esc(v.publishedAt) + '">' + esc(fmtDate(v.publishedAt)) + '</time>' +
          (ch ? '<span aria-hidden="true">·</span><a class="yt-src" href="' + esc(ch) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(T.channel + ': ' + (v.channelName || 'YouTube')) + '">' + chName + '</a>'
              : '<span>' + chName + '</span>') +
        '</div>' +
      '</div></article>';
  }

  function render(items) {
    var html = '', i;
    for (i = 0; i < items.length; i++) html += card(items[i]);
    listEl.innerHTML = html || '<p class="tgf-empty">' + esc(T.empty) + '</p>';
  }
  function fail() { listEl.innerHTML = '<p class="tgf-empty">' + esc(T.error) + '</p>'; }

  function load() {
    try {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', DATA_URL + '?t=' + new Date().getTime(), true);
      xhr.timeout = 8000;
      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) return;
        var data = null;
        try { if (xhr.status === 200) data = JSON.parse(xhr.responseText); } catch (e) { data = null; }
        var items = data && (data instanceof Array ? data : data.items);
        if (items instanceof Array) render(items); else fail();
      };
      xhr.ontimeout = fail;
      xhr.send();
    } catch (e) { fail(); }
  }

  listEl.innerHTML = '<p class="tgf-empty">' + esc(T.loading) + '</p>';
  load();
})();
