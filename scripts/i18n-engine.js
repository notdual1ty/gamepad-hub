/* Gamepad Hub i18n (RU / EN). Single module for all pages.
 * - Russian is the source language in HTML / data.js / drivers.js.
 * - English is applied at runtime: text nodes and attributes are looked up in DICT
 *   (normalized: spaces collapsed, numbers -> {n}); data-i18n="key" uses KEYS.
 * - A MutationObserver translates dynamically rendered content (cards, modals, tables).
 * - Language lives in localStorage 'lang' ('ru' | 'en'); switching reloads the page.
 * Regenerate the dictionary block with scripts/i18n-build.js. ES5 only. */
(function () {
  'use strict';
  var DICT = /*DICT*/{}/*END*/;
  var KEYS = /*KEYS*/{}/*END*/;

  var lang = 'ru';
  try {
    var m = /[?&]lang=(ru|en)\b/.exec(location.search);
    if (m) localStorage.setItem('lang', m[1]);
    var saved = localStorage.getItem('lang');
    if (saved === 'en' || saved === 'ru') lang = saved;
  } catch (e) {}
  document.documentElement.setAttribute('lang', lang);
  window.GH_LANG = lang;

  var CYR = /[Ѐ-ӿ]/;
  var NUM = /\d+(?:[.,]\d+)?/g;
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];

  // Fallback for composite strings built in code (units, dates, "bought in ..."), longest phrases first.
  var WORDS = [
    ['Источник', 'Source'], ['чтения', 'read'], ['тестирования', 'of testing'], ['мес[.]', 'mo.'], ['После', 'After'], ['тестов', 'of testing'],
    ['Оценка по паспорту', 'Estimate from spec sheet'], ['Паспорт', 'Spec sheet'], ['ожидается', 'pending'], ['замер', 'measurement'],
    ['ориентир', 'reference'], ['серия', 'series'], ['Куплен в', 'Purchased in'], ['в использовании', 'in use'], ['Обновлено', 'Updated'],
    ['Задержка', 'Latency'], ['Провод', 'Wired'], ['Модель', 'Model'],
    ['января', 'January'], ['январе', 'January'], ['февраля', 'February'], ['феврале', 'February'], ['марта', 'March'], ['марте', 'March'],
    ['апреля', 'April'], ['апреле', 'April'], ['мая', 'May'], ['мае', 'May'], ['июня', 'June'], ['июне', 'June'], ['июля', 'July'], ['июле', 'July'],
    ['августа', 'August'], ['августе', 'August'], ['сентября', 'September'], ['сентябре', 'September'], ['октября', 'October'], ['октябре', 'October'],
    ['ноября', 'November'], ['ноябре', 'November'], ['декабря', 'December'], ['декабре', 'December'],
    ['месяцев', 'months'], ['месяца', 'months'], ['месяц', 'month'],
    ['ГГц', 'GHz'], ['Гц', 'Hz'], ['мс', 'ms'], ['МБ', 'MB'], ['ГБ', 'GB'], ['КБ', 'KB'], ['мин', 'min'], ['мАч', 'mAh'], ['мм', 'mm']
  ];
  var WORD_RE = [];
  (function () {
    for (var i = 0; i < WORDS.length; i++) {
      WORD_RE.push([new RegExp('(^|[^\\u0400-\\u04FF])' + WORDS[i][0] + '(?![\\u0400-\\u04FF])', 'g'), WORDS[i][1]]);
    }
  })();
  function lookup(part, nums) {
    var key = part.replace(/[  ]/g, ' ').replace(/\s+/g, ' ').replace(NUM, '{n}');
    var en = DICT[key];
    return en == null ? null : en;
  }
  function fallback(core) {
    var out = core.replace(/(^|[^\d])1 месяц[а-я]*/g, '$11 month'), changed = out !== core, i, prev;
    for (i = 0; i < WORD_RE.length; i++) {
      prev = out;
      out = out.replace(WORD_RE[i][0], function (m, p) { return p + WORD_RE[i][1]; });
      if (out !== prev) changed = true;
    }
    return changed && !CYR.test(out) ? out : null;
  }
  var PREFIX = /^(\s*[•▸▪◦✓✔+\-–—]\s+)/;
  function tr(s) {
    var whole = tr0(s);
    if (whole != null) return whole;
    var pm = PREFIX.exec(s);
    if (pm) { var r = tr0(s.slice(pm[1].length)); return r == null ? null : pm[1] + r; }
    return null;
  }
  function tr0(s) {
    if (!CYR.test(s)) return null;
    var mm = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    var core = mm[2];
    if (!core) return null;
    var nums = core.match(NUM) || [];
    var en = lookup(core);
    if (en != null) {
      var i = 0;
      en = en.replace(/\{n\}/g, function () { return i < nums.length ? nums[i++] : '{n}'; });
      return mm[1] + en + mm[3];
    }
    // split composite strings on " · " and translate each part; then word-level fallback
    var parts = core.split(' · '), res = [], ok = true;
    for (var p = 0; p < parts.length; p++) {
      if (!CYR.test(parts[p])) { res.push(parts[p]); continue; }
      var pn = parts[p].match(NUM) || [], pe = lookup(parts[p]);
      if (pe != null) { var k = 0; res.push(pe.replace(/\{n\}/g, function () { return k < pn.length ? pn[k++] : '{n}'; })); continue; }
      pe = fallback(parts[p]);
      if (pe == null) { ok = false; break; }
      res.push(pe);
    }
    if (ok && parts.length > 0) return mm[1] + res.join(' · ') + mm[3];
    var fb = fallback(core);
    return fb == null ? null : mm[1] + fb + mm[3];
  }

  // оригинал (RU) и перевод (EN) запоминаются на узле: так язык переключается на лету, без перезагрузки
  function doText(node) {
    var t = tr(node.nodeValue);
    if (t != null && t !== node.nodeValue) { node.__ru = node.nodeValue; node.__en = t; node.nodeValue = t; }
  }
  function setAttrEn(el, a, t) {
    var m = el.__ruAttr || (el.__ruAttr = {});
    m[a] = { ru: el.getAttribute(a), en: t };
    el.setAttribute(a, t);
  }
  function doAttrs(el) {
    var i, a, v, t;
    for (i = 0; i < ATTRS.length; i++) {
      a = ATTRS[i];
      v = el.getAttribute(a);
      if (v && CYR.test(v)) { t = tr(v); if (t != null) setAttrEn(el, a, t); }
    }
    if (el.nodeName === 'META' && (el.getAttribute('name') === 'description' || /^(og|twitter):/.test(el.getAttribute('property') || el.getAttribute('name') || ''))) {
      v = el.getAttribute('content');
      if (v) { t = tr(v); if (t != null) setAttrEn(el, 'content', t); }
    }
    if (el.nodeName === 'INPUT' && /^(button|submit)$/.test(el.type || '')) {
      v = el.value; if (v && CYR.test(v)) { t = tr(v); if (t != null) el.value = t; }
    }
  }
  function doKeyed(el) {
    var k = el.getAttribute('data-i18n');
    var row = k && KEYS[k];
    if (row && row[lang] != null) el.textContent = row[lang];
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1) return;
    if (root.nodeName === 'SCRIPT' || root.nodeName === 'STYLE') return;
    doAttrs(root);
    if (root.hasAttribute('data-i18n')) doKeyed(root);
    var c = root.firstChild;
    while (c) { walk(c); c = c.nextSibling; }
  }

  // вернуть русский оригинал там, где мы подставляли перевод (и только если текст с тех пор не менял сам сайт)
  function restoreRu() {
    var w = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT, null, false), n, els, i, el, a, m;
    while ((n = w.nextNode())) { if (n.__ru != null && n.nodeValue === n.__en) n.nodeValue = n.__ru; }
    els = document.documentElement.querySelectorAll('*');
    for (i = 0; i < els.length; i++) {
      el = els[i];
      if (el.__ruAttr) for (a in el.__ruAttr) { m = el.__ruAttr[a]; if (el.getAttribute(a) === m.en) el.setAttribute(a, m.ru); }
      if (el.hasAttribute('data-i18n')) doKeyed(el);
    }
  }
  function syncSwitchers() {
    var bs = document.querySelectorAll('.lang-switch [data-lang]'), i, on;
    for (i = 0; i < bs.length; i++) {
      on = bs[i].getAttribute('data-lang') === lang;
      bs[i].classList.toggle('active', on);
      bs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }
  function fireLang() {
    var ev;
    try { ev = new CustomEvent('gh:lang', { detail: lang }); } catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('gh:lang', false, false, lang); }
    window.dispatchEvent(ev);
  }
  function liveSwitch(next) {
    lang = next;
    window.GH_LANG = next;
    document.documentElement.setAttribute('lang', next);
    if (next === 'en') { startObserver(); walk(document.documentElement); } else restoreRu();
    syncSwitchers();
    fireLang();      // страница может перерисовать свои блоки на выбранном языке
  }
  // страница, умеющая перерисоваться сама, ставит window.GH_LIVE_LANG = true — тогда без перезагрузки; остальные — как раньше
  function setLang(next) {
    if (next !== 'ru' && next !== 'en') return;
    try { localStorage.setItem('lang', next); } catch (e) {}
    if (next === lang) return;
    if (window.GH_LIVE_LANG) { liveSwitch(next); return; }
    saveState();
    location.reload();
  }
  // Страницы без «живой» перерисовки перезагружаются: перед этим сообщаем им (gh:beforelang — сохранить фильтры/выбор)
  // и запоминаем позицию прокрутки, чтобы после перезагрузки пользователь остался там же.
  function saveState() {
    var ev;
    try { ev = new CustomEvent('gh:beforelang', { detail: lang }); } catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('gh:beforelang', false, false, lang); }
    try { window.dispatchEvent(ev); } catch (e) {}
    try { sessionStorage.setItem('gh_lang_scroll', JSON.stringify({ u: location.pathname + location.hash, y: window.pageYOffset || 0 })); } catch (e) {}
  }
  function restoreScroll() {
    var st = null;
    try { st = JSON.parse(sessionStorage.getItem('gh_lang_scroll') || 'null'); sessionStorage.removeItem('gh_lang_scroll'); } catch (e) {}
    if (!st || st.u !== location.pathname + location.hash || !st.y) return;
    var go = function () { window.scrollTo(0, st.y); };
    if (document.readyState === 'complete') setTimeout(go, 50); else window.addEventListener('load', function () { setTimeout(go, 50); });
  }
  window.setSiteLang = setLang;

  function switcherHtml() {
    return '<button type="button" class="lang-btn' + (lang === 'ru' ? ' active' : '') + '" data-lang="ru" aria-pressed="' + (lang === 'ru') + '">RU</button>' +
      '<button type="button" class="lang-btn' + (lang === 'en' ? ' active' : '') + '" data-lang="en" aria-pressed="' + (lang === 'en') + '">EN</button>';
  }
  function makeSwitcher(extra) {
    var d = document.createElement('div');
    d.className = 'lang-switch' + (extra ? ' ' + extra : '');
    d.setAttribute('role', 'group');
    d.setAttribute('aria-label', 'Language');
    d.innerHTML = switcherHtml();
    d.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-lang]') : null;
      if (b) setLang(b.getAttribute('data-lang'));
    });
    return d;
  }
  function mountSwitchers() {
    var hi = document.querySelector('header .header-inner') || document.querySelector('header');
    if (hi && !hi.querySelector('.lang-switch')) hi.appendChild(makeSwitcher('lang-switch--header'));
  }

  function start() {
    mountSwitchers();
    restoreScroll();
    if (lang === 'en') walk(document.documentElement);
    var t = document.querySelector('title');
    if (t && lang === 'en') walk(t);
  }

  var obs = null, OPTS = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS }, busy = false;
  function startObserver() {
    if (obs || !window.MutationObserver) return;
    obs = new MutationObserver(function (recs) {
      if (busy || lang !== 'en') return;
      busy = true;
      obs.disconnect();
      try {
        for (var i = 0; i < recs.length; i++) {
          var r = recs[i];
          if (r.type === 'characterData') doText(r.target);
          else if (r.type === 'attributes') doAttrs(r.target);
          else for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
        }
      } finally {
        busy = false;
        obs.observe(document.documentElement, OPTS);
      }
    });
    obs.observe(document.documentElement, OPTS);
  }
  if (lang === 'en') startObserver();

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
