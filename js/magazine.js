// «Тюнинг-журнал» (стиль меню DiRT 2): разворот на деревянном верстаке, вырезки-карточки из ACCESSORIES.items. Без WebGL. Vanilla ES5.
// Подключается до js/accessories.js; тот вызывает AccMag.init(UI) и получает { focusItem, release, updateItem } для панели осмотра.
(function () {
  var PER_PAGE = 6; // 3 вырезки на левой странице + 3 на правой
  var TABS = [
    { id: 'all', label: '[ ALL ]', title: 'ALL STAGES' },
    { id: 'sticks', label: '[ STICKS ]', title: 'STICKS' },
    { id: 'grips', label: '[ GRIPS ]', title: 'GRIPS & RINGS' },
    { id: 'mods', label: '[ MODS ]', title: 'MODS' },
    { id: 'cases', label: '[ CASES & DOCKS ]', title: 'CASES & DOCKS' }
  ];
  // группа фильтра: по бейджу tagLabel (STICKS / GRIPS / RINGS / MODS / DOCK / CASE), иначе по category
  function groupOf(it) {
    var t = String(it.tagLabel || '').toUpperCase();
    if (t === 'MODS') return 'mods';
    if (t === 'STICKS') return 'sticks';
    if (t === 'GRIPS' || t === 'RINGS') return 'grips';
    if (t === 'DOCK' || t === 'CASE') return 'cases';
    return it.category === 'sticks' ? 'sticks' : it.category === 'grips' ? 'grips' : 'cases';
  }
  // фото товара: реальный <img> (imageUrl); пока файла нет — бумажная плашка вместо SVG-примитивов
  function photoHtml(UI, it, v) {
    var src = (v && (v.imageUrl || v.image)) || it.imageUrl || '';
    return '<span class="clip-nophoto">фото<br>скоро</span>' + (src ? '<img src="' + UI.esc(src) + '" alt="' + UI.esc(it.title) + '" loading="lazy" draggable="false" onload="this.parentNode.classList.add(\'has-img\')">' : '');
  }
  function reduced() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  window.AccMag = {
    init: function (UI) {
      var D = UI.data, mag = document.getElementById('mag');
      if (!mag) return null;
      var spread = document.getElementById('mag-spread'), tagsEl = document.getElementById('mag-tags');
      var clipsL = document.getElementById('mag-clips-l'), clipsR = document.getElementById('mag-clips-r');
      var stageEl = document.getElementById('mag-stage'), verdictEl = document.getElementById('mag-verdict');
      var pagerEl = document.getElementById('mag-pager'), pageLbl = document.getElementById('mag-page');
      if (!spread || !tagsEl || !clipsL || !clipsR || !verdictEl) return null;

      var tab = 'all', page = 0, sel = null, busy = false;

      function list() { return D.items.filter(function (it) { return tab === 'all' || groupOf(it) === tab; }); }
      function pageCount() { return Math.max(1, Math.ceil(list().length / PER_PAGE)); }
      function bullets(it) {
        if (it.bullets && it.bullets.length) return it.bullets.slice(0, 2);
        return (it.specs || []).slice(0, 2).map(function (s) { return s.k + ': ' + s.v; });
      }
      function priceOf(it) {
        var m = UI.minPrice(UI.variantOf(it));
        return it.priceRange || (m ? 'от ' + UI.money(m) : 'нет цен');
      }

      // ---------- вырезка ----------
      function clipHtml(it, i) {
        var v = UI.variantOf(it), rot = [-1.1, 0.8, -0.5][i % 3];
        return '<article class="clip' + (it === sel ? ' is-sel' : '') + '" data-id="' + UI.esc(it.id) + '" tabindex="0" role="button" aria-pressed="' + (it === sel) + '"' +
            ' aria-label="' + UI.esc(it.title + ' — показать вердикт') + '" style="--acc:' + UI.esc(UI.accentOf(it)) + ';--rot:' + rot + 'deg">' +
          '<i class="tape tape-a"></i><i class="tape tape-b"></i>' +
          '<div class="clip-ph">' + photoHtml(UI, it, v) + '</div>' +
          '<div class="clip-body">' +
            '<h4 class="clip-title">' + UI.esc(it.title) + '</h4>' +
            '<ul class="clip-list">' + bullets(it).map(function (b) { return '<li>' + UI.esc(b) + '</li>'; }).join('') + '</ul>' +
            '<div class="clip-row"><span class="clip-price">' + UI.esc(priceOf(it)) + '</span>' +
            '<button type="button" class="clip-inspect" data-inspect="' + UI.esc(it.id) + '">[ INSPECT ]</button></div>' +
          '</div></article>';
      }
      function stars(r) {
        var n = Math.round(r), s = '', i;
        for (i = 1; i <= 5; i++) s += i <= n ? '★' : '☆';
        return s;
      }
      function verdictHtml(it) {
        var v, pros, cons, rate = '';
        if (!it) return '<i class="tape tape-a"></i><i class="tape tape-b"></i><div class="tape-title tape-sm"><span>PRO <b>VERDICT</b> // FORZA &amp; FPS TESTED</span></div><p class="vd-empty">Выберите вырезку — здесь появится вердикт.</p>';
        v = UI.variantOf(it);
        pros = it.pros && it.pros.length ? it.pros : (it.useCase ? [it.useCase] : []);
        cons = it.cons || [];
        if (it.rating) rate = '<div class="vd-rate" aria-label="Рейтинг ' + UI.esc(it.rating) + ' из 5"><b>' + UI.esc(it.rating) + '</b><span>/5</span><i>' + stars(it.rating) + '</i></div>';
        return '<i class="tape tape-a"></i><i class="tape tape-b"></i>' +
          '<div class="tape-title tape-sm"><span>PRO <b>VERDICT</b> // FORZA &amp; FPS TESTED</span></div>' +
          '<div class="vd-head"><h4 class="vd-title">' + UI.esc(it.title) + '</h4>' + rate + '</div>' +
          (pros.length || cons.length ? '<div class="vd-cols">' +
            (pros.length ? '<ul class="vd-pros">' + pros.map(function (p) { return '<li>' + UI.esc(p) + '</li>'; }).join('') + '</ul>' : '') +
            (cons.length ? '<ul class="vd-cons">' + cons.map(function (c) { return '<li>' + UI.esc(c) + '</li>'; }).join('') + '</ul>' : '') + '</div>' : '') +
          '<p class="vd-text">«' + UI.esc(it.verdict) + '»</p>' +
          '<div class="vd-shops" style="--acc:' + UI.esc(UI.accentOf(it)) + '">' + UI.shopsHtml(v) + '</div>' +
          '<button type="button" class="clip-inspect vd-more" data-inspect="' + UI.esc(it.id) + '">[ INSPECT ] расцветки и цены</button>';
      }

      // ---------- отрисовка ----------
      function syncUi() {
        var bs = tagsEl.getElementsByTagName('button'), i, n = pageCount(), t;
        for (i = 0; i < bs.length; i++) { var on = bs[i].getAttribute('data-tab') === tab; bs[i].classList.toggle('active', on); bs[i].setAttribute('aria-pressed', on ? 'true' : 'false'); }
        for (i = 0; i < TABS.length; i++) if (TABS[i].id === tab) t = TABS[i];
        if (stageEl) stageEl.innerHTML = '<span>' + UI.esc(t ? t.title : '') + '</span>';
        pagerEl.hidden = n < 2;
        pageLbl.textContent = (page + 1) + ' / ' + n;
        document.getElementById('mag-prev').disabled = page <= 0;
        document.getElementById('mag-next').disabled = page >= n - 1;
      }
      function renderVerdict() { verdictEl.innerHTML = verdictHtml(sel); UI.bindImgErrors(verdictEl); }
      function render() {
        var chunk = list().slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
        if (!sel || chunk.indexOf(sel) === -1) sel = chunk[0] || null;
        clipsL.innerHTML = chunk.slice(0, 3).map(clipHtml).join('') || '<p class="mag-empty">В этой категории пока пусто.</p>';
        clipsR.innerHTML = chunk.slice(3).map(function (it, i) { return clipHtml(it, i); }).join('');
        UI.bindImgErrors(clipsL); UI.bindImgErrors(clipsR);
        renderVerdict();
        syncUi();
      }
      // перелистывание: правая страница «уходит», контент меняется, новая «приходит»
      function turn(fn) {
        if (reduced() || window.innerWidth < 768 || busy) { fn(); return; }
        busy = true;
        spread.classList.add('is-out');
        setTimeout(function () {
          fn();
          spread.classList.remove('is-out'); spread.classList.add('is-in');
          setTimeout(function () { spread.classList.remove('is-in'); busy = false; }, 440);
        }, 260);
      }
      function select(it) {
        if (!it || it === sel) return;
        sel = it;
        Array.prototype.forEach.call(mag.querySelectorAll('.clip'), function (c) {
          var on = c.getAttribute('data-id') === it.id; c.classList.toggle('is-sel', on); c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        verdictEl.classList.add('is-swap');
        setTimeout(function () { renderVerdict(); verdictEl.classList.remove('is-swap'); }, 130);
      }

      // ---------- события ----------
      function up(t, test) { while (t && t !== mag) { if (test(t)) return t; t = t.parentNode; } return null; }
      mag.addEventListener('click', function (e) {
        var b = up(e.target, function (n) { return n.getAttribute && n.getAttribute('data-inspect'); }), c, it;
        if (b) { UI.openDrawer(UI.itemById(b.getAttribute('data-inspect')), b); return; }
        c = up(e.target, function (n) { return n.classList && n.classList.contains('clip'); });
        if (c) { select(UI.itemById(c.getAttribute('data-id'))); return; }
        b = up(e.target, function (n) { return n.getAttribute && n.getAttribute('data-tab'); });
        if (b && b.getAttribute('data-tab') !== tab) { turn(function () { tab = b.getAttribute('data-tab'); page = 0; sel = null; render(); }); return; }
        b = up(e.target, function (n) { return n.getAttribute && n.getAttribute('data-page'); });
        if (b) {
          var np = Math.max(0, Math.min(pageCount() - 1, page + parseInt(b.getAttribute('data-page'), 10)));
          if (np !== page) turn(function () { page = np; sel = null; render(); });
        }
      });
      mag.addEventListener('keydown', function (e) {
        var k = e.key || '', c;
        if (k !== 'Enter' && k !== ' ') return;
        c = up(e.target, function (n) { return n.classList && n.classList.contains('clip'); });
        if (c && e.target === c) { e.preventDefault(); select(UI.itemById(c.getAttribute('data-id'))); }
      });

      tagsEl.innerHTML = TABS.map(function (t) { return '<button type="button" data-tab="' + t.id + '">' + t.label + '</button>'; }).join('');
      mag.hidden = false;
      document.getElementById('accessory-room').classList.add('is-mag');
      document.body.classList.add('acc-mag');
      render();

      return {
        focusItem: function (it) {
          var i = list().indexOf(it), np;
          if (i === -1) { tab = 'all'; i = list().indexOf(it); }
          if (i === -1) return;
          np = Math.floor(i / PER_PAGE);
          sel = it;
          if (np !== page || !mag.querySelector('.clip[data-id="' + it.id + '"]')) { page = np; render(); } else { render(); }
        },
        release: function () { /* журнал не двигает камеру */ },
        updateItem: function (it) {
          var c = mag.querySelector('.clip[data-id="' + it.id + '"] .clip-ph');
          if (c) { c.innerHTML = photoHtml(UI, it, UI.variantOf(it)); UI.bindImgErrors(c); }
          if (it === sel) renderVerdict();
        }
      };
    }
  };
})();
