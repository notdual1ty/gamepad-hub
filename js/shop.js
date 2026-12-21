// «Тюнинг-шоп» (NFS ProStreet / Paddock): сетка карточек + закреплённая панель осмотра из ACCESSORIES.items. Без WebGL. Vanilla ES5.
// Подключается до js/accessories.js; тот вызывает AccShop.init(UI) и получает { focusItem, release, updateItem } для bottom-sheet на мобильных.
(function () {
  var TABS = ['all', 'sticks', 'grips', 'mods', 'cases']; // подписи — словарь i18n: acc.tab.<id>
  var NARROW = 1400; // ниже — панель осмотра скрыта, клик открывает bottom-sheet
  var ICONS = 29;     // images/bg-icon-01.svg .. bg-icon-29.svg (паддок-графика)
  // группа фильтра: по бейджу tagLabel (STICKS / GRIPS / RINGS / MODS / DOCK / CASE), иначе по category
  function groupOf(it) {
    var t = String(it.tagLabel || '').toUpperCase();
    if (t === 'MODS') return 'mods';
    if (t === 'STICKS') return 'sticks';
    if (t === 'GRIPS' || t === 'RINGS') return 'grips';
    if (t === 'DOCK' || t === 'CASE') return 'cases';
    return it.category === 'sticks' ? 'sticks' : it.category === 'grips' ? 'grips' : 'cases';
  }
  function T(k) { return window.GH_T ? window.GH_T(k) : k; }
  function plural(n) {
    var m = n % 100, d = n % 10;
    var f = window.GH_LANG === 'en' ? (n === 1 ? 'one' : 'few') : (m > 10 && m < 20 ? 'many' : d === 1 ? 'one' : d > 1 && d < 5 ? 'few' : 'many');
    return n + ' ' + T('acc.count.' + f);
  }

  window.AccShop = {
    init: function (UI) {
      var D = UI.data, root = document.getElementById('shop');
      if (!root) return null;
      var tabsEl = document.getElementById('shop-tabs'), countEl = document.getElementById('shop-count');
      var cardsEl = document.getElementById('shop-cards'), inspEl = document.getElementById('shop-insp');
      if (!tabsEl || !countEl || !cardsEl || !inspEl) return null;

      var tab = 'all', sel = null;

      function list() { return D.items.filter(function (it) { return tab === 'all' || groupOf(it) === tab; }); }
      function compatOf(it) { var c = UI.loc(it).compatibility; return c.slice(0, 2).join(' / ') + (c.length > 2 ? ' +' + (c.length - 2) : ''); }
      function priceOf(it) { var m = UI.minPrice(UI.variantOf(it)); return it.priceRange || (m ? T('acc.from') + ' ' + UI.money(m) : T('acc.noprice')); }
      function badgeOf(it) { return it.tagLabel || UI.tagOf(it.category); }
      // уникальная иконка паддока на товар: шаг 3 даёт разные образы у соседних карточек
      function iconOf(it) {
        var n = (Math.max(0, D.items.indexOf(it)) * 3) % ICONS + 1;
        return 'images/bg-icon-' + (n < 10 ? '0' : '') + n + '.svg';
      }
      // фото: реальный <img> (imageUrl); пока файла нет — рамка-прицел, силуэт иконки и подпись IMG // PENDING
      function photoHtml(it, v) {
        var src = (v && (v.imageUrl || v.image)) || it.imageUrl || '';
        return '<span class="shop-frame" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
          '<img class="shop-sil" src="' + iconOf(it) + '" alt="" aria-hidden="true" loading="lazy" draggable="false">' +
          '<span class="shop-pend">IMG // PENDING</span>' +
          (src ? '<img class="shop-img" src="' + UI.esc(src) + '" alt="' + UI.esc(UI.loc(it).title) + '" loading="lazy" draggable="false" onload="this.parentNode.classList.add(\'has-img\')">' : '');
      }

      // ---------- карточка ----------
      // фото + 1–2 бейджа → цена и расцветки → название → вердикт в 1 строку
      function dotsHtml(it) {
        var cur = UI.variantOf(it);
        if (!it.variants || it.variants.length < 2) return '';
        return it.variants.map(function (x) { return '<i' + (x === cur ? ' class="is-on"' : '') + ' style="background:' + UI.esc(x.colorHex) + '" title="' + UI.esc(UI.colorOf(it, x)) + '"></i>'; }).join('');
      }
      function cardHtml(it) {
        var c = UI.loc(it).compatibility[0];
        return '<button type="button" class="shop-card' + (it === sel ? ' is-sel' : '') + '" data-id="' + UI.esc(it.id) + '" aria-pressed="' + (it === sel) + '">' +
          '<span class="shop-media"><img class="shop-wm" src="' + iconOf(it) + '" alt="" aria-hidden="true" loading="lazy" draggable="false"><span class="shop-pic">' + photoHtml(it, UI.variantOf(it)) + '</span>' +
            '<span class="shop-badges"><i class="shop-badge">' + UI.esc(badgeOf(it)) + '</i>' + (c ? '<i class="shop-badge">' + UI.esc(c) + '</i>' : '') + '</span></span>' +
          '<span class="shop-row"><span class="shop-price">' + UI.esc(priceOf(it)) + '</span><span class="shop-dots" aria-hidden="true">' + dotsHtml(it) + '</span></span>' +
          '<span class="shop-name">' + UI.esc(UI.loc(it).title) + '</span>' +
          '<span class="shop-verdict">' + UI.esc(UI.loc(it).verdict || compatOf(it)) + '</span>' +
        '</button>';
      }

      // ---------- панель осмотра ----------
      function prosOf(it) {
        var L = UI.loc(it);
        if (L.pros && L.pros.length) return L.pros.slice(0, 3);
        return L.specs.slice(0, 3).map(function (s) { return s.k + ': ' + s.v; });
      }
      function inspHtml(it) {
        var v, vi, sw = '', pros, shops, L;
        if (!it) return '<p class="insp-empty">' + T('acc.empty') + '</p>';
        L = UI.loc(it); v = UI.variantOf(it); vi = it.variants.indexOf(v);
        if (it.variants.length > 1) {
          sw = '<div class="acc-colors"><div class="acc-swatches" role="radiogroup" aria-label="' + T('acc.colorway') + '">' + it.variants.map(function (x, i) {
            return '<button type="button" class="acc-swatch' + (i === vi ? ' active' : '') + '" role="radio" aria-checked="' + (i === vi) + '" aria-label="' + UI.esc(UI.colorOf(it, x)) + '" title="' + UI.esc(UI.colorOf(it, x)) + '" data-vi="' + i + '" style="--sw:' + UI.esc(x.colorHex) + '"></button>';
          }).join('') + '</div><span class="acc-colorname">' + UI.esc(UI.colorOf(it, v)) + '</span></div>';
        }
        pros = prosOf(it);
        shops = UI.shops.map(function (s) {
          var p = UI.shopOf(v, s.key);
          if (!p) return '<span class="insp-shop is-off" aria-disabled="true" title="' + T('acc.off') + '"><b>' + s.label + '</b><span>—</span><i>↗</i></span>';
          return '<a class="insp-shop" href="' + UI.esc(p.url) + '" target="_blank" rel="noopener nofollow sponsored"><b>' + s.label + '</b><span>' + UI.money(p.price) + '</span><i>↗</i></a>';
        }).join('');
        return '<img class="insp-decal" src="' + iconOf(it) + '" alt="" aria-hidden="true" draggable="false">' +
          '<div class="insp-pic"><div class="shop-pic">' + photoHtml(it, v) + '</div></div>' + sw +
          '<div class="insp-sep" aria-hidden="true"><img src="images/bg-icon-17.svg" alt=""><img src="images/bg-icon-20.svg" alt=""><img src="images/bg-icon-23.svg" alt=""></div>' +
          '<div class="insp-meta"><i class="shop-badge">' + UI.esc(badgeOf(it)) + '</i><span class="shop-price">' + UI.esc(priceOf(it)) + '</span></div>' +
          '<h3 class="insp-title">' + UI.esc(L.title) + '</h3>' +
          '<ul class="insp-tags">' + L.compatibility.map(function (c) { return '<li>' + UI.esc(c) + '</li>'; }).join('') + '</ul>' +
          '<div class="insp-block"><h4>' + T('acc.verdictFull') + '</h4><p>' + UI.esc(L.verdict) + '</p>' +
            (L.useCase ? '<p class="insp-use">' + UI.esc(L.useCase) + '</p>' : '') +
            (pros.length ? '<ul class="insp-pros">' + pros.map(function (p) { return '<li>' + UI.esc(p) + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
          '<div class="insp-shops">' + shops + '</div>';
      }
      function renderInsp() { inspEl.innerHTML = inspHtml(sel); UI.bindImgErrors(inspEl); }

      // ---------- отрисовка ----------
      function render() {
        var l = list();
        if (!sel || l.indexOf(sel) === -1) sel = l[0] || null;
        cardsEl.innerHTML = l.map(cardHtml).join('');
        UI.bindImgErrors(cardsEl);
        countEl.textContent = plural(l.length);
        var bs = tabsEl.getElementsByTagName('button'), i, on;
        for (i = 0; i < bs.length; i++) { on = bs[i].getAttribute('data-tab') === tab; bs[i].classList.toggle('active', on); bs[i].setAttribute('aria-pressed', on ? 'true' : 'false'); }
        renderInsp();
      }
      function select(it) {
        if (!it) return;
        sel = it;
        Array.prototype.forEach.call(cardsEl.querySelectorAll('.shop-card'), function (c) {
          var on = c.getAttribute('data-id') === it.id; c.classList.toggle('is-sel', on); c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        renderInsp();
      }
      function refreshCard(it) {
        var c = cardsEl.querySelector('.shop-card[data-id="' + it.id + '"]'), p = c && c.querySelector('.shop-pic'), pr = c && c.querySelector('.shop-price'), dt = c && c.querySelector('.shop-dots');
        if (p) { p.className = 'shop-pic'; p.innerHTML = photoHtml(it, UI.variantOf(it)); UI.bindImgErrors(p); }
        if (pr) pr.textContent = priceOf(it);
        if (dt) dt.innerHTML = dotsHtml(it);
      }

      // ---------- события ----------
      function up(t, root0, test) { while (t && t !== root0) { if (test(t)) return t; t = t.parentNode; } return null; }
      cardsEl.addEventListener('click', function (e) {
        var c = up(e.target, cardsEl, function (n) { return n.classList && n.classList.contains('shop-card'); }), it;
        if (!c) return;
        it = UI.itemById(c.getAttribute('data-id'));
        if (!it) return;
        select(it);
        if (window.innerWidth < NARROW) UI.openDrawer(it, c); // на мобильных — bottom-sheet с той же информацией
      });
      tabsEl.addEventListener('click', function (e) {
        var b = up(e.target, tabsEl, function (n) { return n.getAttribute && n.getAttribute('data-tab'); });
        if (b && b.getAttribute('data-tab') !== tab) { tab = b.getAttribute('data-tab'); render(); }
      });
      inspEl.addEventListener('click', function (e) {
        var s = up(e.target, inspEl, function (n) { return n.getAttribute && n.getAttribute('data-vi') !== null; }), vi;
        if (!s || !sel) return;
        vi = parseInt(s.getAttribute('data-vi'), 10);
        if (sel.variants[vi]) { UI.setVariant(sel.id, vi); renderInsp(); refreshCard(sel); }
      });

      tabsEl.innerHTML = TABS.map(function (t) { return '<button type="button" data-tab="' + t + '">' + T('acc.tab.' + t) + '</button>'; }).join('');
      root.hidden = false;
      document.getElementById('accessory-room').classList.add('is-shop');
      render();

      // переключатель RU / EN (js/i18n.js) — перерисовка сетки и панели осмотра на выбранном языке, без перезагрузки; обработчики висят на контейнерах и не теряются
      window.addEventListener('gh:lang', function () {
        var bs = tabsEl.getElementsByTagName('button'), i;
        for (i = 0; i < bs.length; i++) bs[i].textContent = T('acc.tab.' + bs[i].getAttribute('data-tab'));
        render();
      });

      return {
        focusItem: function (it) {
          if (list().indexOf(it) === -1) { tab = 'all'; render(); }
          select(it);
        },
        release: function () { /* без камеры */ },
        updateItem: function (it) { refreshCard(it); if (it === sel) renderInsp(); }
      };
    }
  };
})();
