// Страница «Аксессуары»: интерактивный гаражный стеллаж из ACCESSORIES (js/accessories-data.js), vanilla ES5.
(function () {
  var D = window.ACCESSORIES;
  window.GH_LIVE_LANG = true; // RU / EN на этой странице переключается без перезагрузки (см. js/i18n.js)
  var shelvesEl = document.getElementById('accessory-shelves');
  if (!D || !shelvesEl) return;

  // Ярусы стеллажа: какие категории на какой полке
  var SHELVES = [
    { id: 'sticks', cats: ['sticks'], podium: true },
    { id: 'grips', cats: ['grips'] },
    { id: 'docks', cats: ['docks', 'cases'] }
  ];
  function T(k) { return window.GH_T ? window.GH_T(k) : k; }
  // Локализованные поля карточки: при EN берём it.en (js/accessories-data.js), иначе/если нет — RU-оригинал
  function loc(it) {
    var e = window.GH_LANG === 'en' && it.en ? it.en : {};
    return { title: e.title || it.title, subtitle: e.subtitle || it.subtitle, useCase: e.useCase || it.useCase, verdict: e.verdict || it.verdict,
      compatibility: e.compatibility || it.compatibility || [], specs: e.specs || it.specs || [], pros: e.pros || it.pros };
  }
  function colorOf(it, v) { var e = window.GH_LANG === 'en' && it.en && it.en.colors, i = it.variants.indexOf(v); return (e && e[i]) || v.colorName; }
  function fromPrice(v) { var m = minPrice(v); return m ? T('acc.from') + ' ' + money(m) : T('acc.noprice'); }
  var SHOPS = [{ key: 'ozon', label: 'OZON' }, { key: 'wb', label: 'WB' }, { key: 'ali', label: 'ALI' }];
  var ACCENT = { sticks: '#38bdf8', grips: '#f59e0b', docks: '#a78bfa', cases: '#22c55e' };
  function accentOf(it) { return it.accentColor || ACCENT[it.category] || '#38bdf8'; }

  var picked = {};          // id -> индекс выбранной расцветки
  var cur = null;           // открытый предмет в drawer
  var lastFocus = null;
  var drawer = null, scrim = null;
  var garage = null;        // 3D-сцена (Three.js), если доступен WebGL

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'; }
  function validUrl(u) { return typeof u === 'string' && /^https?:\/\//i.test(u); }
  function shopOf(v, key) {
    var s = v.prices && v.prices[key];
    return s && typeof s === 'object' && s.price && validUrl(s.url) ? s : null;
  }
  function minPrice(v) {
    var m = 0;
    SHOPS.forEach(function (s) { var p = shopOf(v, s.key); if (p && (!m || p.price < m)) m = p.price; });
    return m;
  }
  function tagOf(cat) {
    var i;
    for (i = 0; i < D.categories.length; i++) if (D.categories[i].id === cat) return D.categories[i].tag || cat.toUpperCase();
    return String(cat).toUpperCase();
  }
  function itemById(id) {
    var i;
    for (i = 0; i < D.items.length; i++) if (D.items[i].id === id) return D.items[i];
    return null;
  }
  function variantOf(it) { return it.variants[picked[it.id] || 0]; }
  function shelfOf(it) {
    var i;
    for (i = 0; i < SHELVES.length; i++) if (SHELVES[i].cats.indexOf(it.category) !== -1) return SHELVES[i];
    return SHELVES[SHELVES.length - 1];
  }
  function closest(t, attr, stop) {
    while (t && t !== stop) {
      if (t.getAttribute && t.getAttribute(attr) !== null) return t;
      t = t.parentNode;
    }
    return null;
  }

  // ---------- SVG-заглушки в цвете варианта ----------
  function placeholder(cat, hex) {
    var h = /^#[0-9a-f]{3,8}$/i.test(hex || '') ? hex : '#64748b';
    var st = 'stroke="rgba(255,255,255,.35)" stroke-width="1.5"';
    var g;
    if (cat === 'sticks') {
      g = '<rect x="72" y="86" width="16" height="30" rx="3" fill="#2a303b" ' + st + '/>' +
        '<ellipse cx="80" cy="82" rx="38" ry="16" fill="' + h + '" ' + st + '/>' +
        '<ellipse cx="80" cy="78" rx="30" ry="10" fill="rgba(0,0,0,.35)"/>' +
        '<ellipse cx="80" cy="76" rx="22" ry="6" fill="none" stroke="rgba(255,255,255,.25)" stroke-dasharray="2 3"/>' +
        '<path d="M46 82v10c0 9 15 14 34 14s34-5 34-14V82" fill="' + h + '" ' + st + ' opacity=".9"/>';
    } else if (cat === 'grips') {
      g = '<circle cx="80" cy="68" r="38" fill="none" stroke="' + h + '" stroke-width="14"/>' +
        '<circle cx="80" cy="68" r="45" fill="none" ' + st + '/><circle cx="80" cy="68" r="31" fill="none" ' + st + '/>' +
        '<path d="M80 30v-6M80 112v-6M42 68h-6M124 68h-6" ' + st + '/>';
    } else if (cat === 'docks') {
      g = '<rect x="30" y="92" width="100" height="18" rx="5" fill="' + h + '" ' + st + '/>' +
        '<path d="M48 92V48a8 8 0 0 1 8-8h48a8 8 0 0 1 8 8v44" fill="rgba(255,255,255,.04)" ' + st + '/>' +
        '<rect x="62" y="56" width="36" height="6" rx="3" fill="rgba(255,255,255,.2)"/><circle cx="116" cy="101" r="2.5" fill="#38bdf8"/>';
    } else {
      g = '<rect x="22" y="40" width="116" height="66" rx="14" fill="' + h + '" ' + st + '/>' +
        '<path d="M22 72h116" stroke="rgba(0,0,0,.35)" stroke-width="2" stroke-dasharray="6 5"/>' +
        '<path d="M64 40v-6a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v6" fill="none" ' + st + '/><rect x="72" y="66" width="16" height="12" rx="3" fill="rgba(0,0,0,.4)"/>';
    }
    return '<svg class="acc-ph" viewBox="0 0 160 130" aria-hidden="true" focusable="false">' + g + '</svg>';
  }
  function artHtml(it, v) {
    return placeholder(it.category, v.colorHex) +
      (v.image ? '<img src="' + esc(v.image) + '" alt="" loading="lazy" draggable="false">' : '');
  }
  function bindImgErrors(scope) {
    var imgs = scope.getElementsByTagName('img'), i;
    for (i = 0; i < imgs.length; i++) {
      if (imgs[i].getAttribute('data-b')) continue;
      imgs[i].setAttribute('data-b', '1');
      imgs[i].addEventListener('error', function (e) { if (e.target.parentNode) e.target.parentNode.removeChild(e.target); });
    }
  }

  // ---------- Сцена ----------
  function objHtml(it) {
    var v = variantOf(it);
    return '<button type="button" class="obj" data-id="' + esc(it.id) + '" style="--acc-c:' + accentOf(it) + '" aria-haspopup="dialog" aria-label="' + esc(loc(it).title + ' — ' + T('acc.inspect')) + '">' +
      '<span class="obj-tag"><b>' + esc(loc(it).title) + '</b><i>' + fromPrice(v) + '</i></span>' +
      '<span class="obj-art">' + artHtml(it, v) + '</span>' +
      '<span class="obj-base" aria-hidden="true"></span>' +
      '</button>';
  }
  function buildScene() {
    shelvesEl.innerHTML = SHELVES.map(function (sh, i) {
      var items = D.items.filter(function (x) { return shelfOf(x) === sh; });
      return '<div class="shelf' + (sh.podium ? ' has-podium' : '') + '" data-shelf="' + sh.id + '">' +
        '<div class="shelf-label"><span>0' + (i + 1) + '</span>' + esc(T('acc.shelf.' + sh.id)) + '</div>' +
        '<div class="shelf-items">' + items.map(objHtml).join('') + '</div>' +
        '<div class="shelf-board" aria-hidden="true"></div></div>';
    }).join('');
    bindImgErrors(shelvesEl);
  }

  // ---------- Панель осмотра ----------
  function buildDrawer() {
    scrim = document.createElement('div');
    scrim.className = 'acc-scrim';
    drawer = document.createElement('aside');
    drawer.className = 'acc-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-labelledby', 'dr-title');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = '<button type="button" class="dr-close" data-act="close" aria-label="' + esc(T('acc.close')) + '">✕</button><div class="dr-inner" id="dr-inner"></div>';
    document.body.appendChild(scrim);
    document.body.appendChild(drawer);
    scrim.addEventListener('click', closeDrawer);
    drawer.addEventListener('click', onDrawerClick);
  }

  function shelfList(it) {
    var sh = shelfOf(it);
    return D.items.filter(function (x) { return shelfOf(x) === sh; });
  }
  function shopsHtml(v) {
    return SHOPS.map(function (s) {
      var p = shopOf(v, s.key);
      if (!p) return '<span class="acc-shop acc-shop-' + s.key + ' is-off" aria-disabled="true" title="' + esc(T('acc.off')) + '"><b>' + s.label + '</b><span>—</span></span>';
      return '<a class="acc-shop acc-shop-' + s.key + '" href="' + esc(p.url) + '" target="_blank" rel="noopener nofollow sponsored"><b>' + s.label + '</b><span>' + money(p.price) + '</span></a>';
    }).join('');
  }

  function drawerHtml(it) {
    var v = variantOf(it), list = shelfList(it), idx = list.indexOf(it), vi = picked[it.id] || 0;
    var L = loc(it);
    var compat = L.compatibility.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
    var specs = L.specs.map(function (s) { return '<div><dt>' + esc(s.k) + '</dt><dd>' + esc(s.v) + '</dd></div>'; }).join('');
    var sw = it.variants.map(function (x, i) {
      return '<button type="button" class="acc-swatch' + (i === vi ? ' active' : '') + '" role="radio" aria-checked="' + (i === vi) + '" aria-label="' + esc(colorOf(it, x)) + '" title="' + esc(colorOf(it, x)) + '" data-vi="' + i + '" style="--sw:' + esc(x.colorHex) + '"></button>';
    }).join('');
    return '<div class="dr-pic" style="--acc-c:' + accentOf(it) + '">' +
        '<button type="button" class="dr-nav dr-prev" data-act="prev" aria-label="' + esc(T('acc.prev')) + '"' + (list.length < 2 ? ' disabled' : '') + '>‹</button>' +
        '<div class="acc-img" id="dr-img">' + artHtml(it, v) + '</div>' +
        '<button type="button" class="dr-nav dr-next" data-act="next" aria-label="' + esc(T('acc.next')) + '"' + (list.length < 2 ? ' disabled' : '') + '>›</button>' +
        '<span class="dr-count">' + (idx + 1) + ' / ' + list.length + '</span></div>' +
      '<div class="dr-body" style="--acc-c:' + accentOf(it) + '">' +
        '<span class="acc-cat">' + esc(tagOf(it.category)) + '</span>' +
        '<h3 class="acc-title" id="dr-title">' + esc(L.title) + '</h3>' +
        '<ul class="acc-compat">' + compat + '</ul>' +
        '<dl class="acc-specs">' + specs + '</dl>' +
        '<p class="acc-use"><b>' + esc(T('acc.use')) + '</b>' + esc(L.useCase) + '</p>' +
        '<p class="acc-verdict"><b>' + esc(T('acc.verdict')) + '</b>' + esc(L.verdict) + '</p>' +
        '<div class="acc-colors"><div class="acc-swatches" role="radiogroup" aria-label="' + esc(T('acc.colorway')) + '">' + sw + '</div><span class="acc-colorname" id="dr-color">' + esc(colorOf(it, v)) + '</span></div>' +
        '<div class="acc-shops" id="dr-shops">' + shopsHtml(v) + '</div>' +
      '</div>';
  }

  function show(it, animate) {
    var inner = document.getElementById('dr-inner');
    cur = it;
    function put() {
      inner.innerHTML = drawerHtml(it);
      bindImgErrors(inner);
      inner.classList.remove('is-switching');
      inner.scrollTop = 0;
    }
    if (animate) { inner.classList.add('is-switching'); setTimeout(put, 140); } else put();
  }

  function openDrawer(it, trigger) {
    if (!drawer) buildDrawer();
    if (!cur) lastFocus = trigger || null;
    show(it, false);
    if (garage) {
      if (window.innerWidth <= 760) { var rm = document.getElementById('accessory-room').getBoundingClientRect(); window.scrollTo(0, Math.max(0, rm.top + (window.pageYOffset || 0) - 70)); }
      garage.focusItem(it);
    }
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('acc-lock');
    // reflow, чтобы сработал transition
    void drawer.offsetWidth;
    drawer.classList.add('is-open');
    scrim.classList.add('is-open');
    drawer.querySelector('.dr-close').focus();
  }
  function closeDrawer() {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    scrim.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('acc-lock');
    cur = null;
    if (garage) garage.release();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function step(dir) {
    if (!cur) return;
    var list = shelfList(cur), n = list.length;
    if (n < 2) return;
    var nxt = list[(list.indexOf(cur) + dir + n) % n];
    show(nxt, true);
    if (garage) garage.focusItem(nxt);
  }

  // Выбор расцветки: обновляем drawer на месте и предмет на полке
  function pickVariant(vi) {
    if (!cur || !cur.variants[vi] || (picked[cur.id] || 0) === vi) return;
    picked[cur.id] = vi;
    var v = cur.variants[vi], it = cur, i;
    var sws = drawer.querySelectorAll('.acc-swatch');
    for (i = 0; i < sws.length; i++) {
      sws[i].classList.toggle('active', i === vi);
      sws[i].setAttribute('aria-checked', i === vi ? 'true' : 'false');
    }
    document.getElementById('dr-color').textContent = colorOf(it, v);
    document.getElementById('dr-shops').innerHTML = shopsHtml(v);
    var img = document.getElementById('dr-img');
    img.classList.add('is-switching');
    setTimeout(function () {
      if (cur !== it) return;
      img.innerHTML = artHtml(it, v);
      bindImgErrors(img);
      img.classList.remove('is-switching');
    }, 140);
    if (garage) garage.updateItem(it);
    var obj = shelvesEl.querySelector('.obj[data-id="' + it.id + '"]');
    if (obj) {
      obj.querySelector('.obj-art').innerHTML = artHtml(it, v);
      obj.querySelector('.obj-tag i').textContent = fromPrice(v);
      bindImgErrors(obj);
    }
  }

  function onDrawerClick(e) {
    var a = closest(e.target, 'data-act', drawer), s;
    if (a) {
      s = a.getAttribute('data-act');
      if (s === 'close') closeDrawer(); else if (s === 'prev') step(-1); else if (s === 'next') step(1);
      return;
    }
    s = closest(e.target, 'data-vi', drawer);
    if (s) pickVariant(parseInt(s.getAttribute('data-vi'), 10));
  }

  shelvesEl.addEventListener('click', function (e) {
    var o = closest(e.target, 'data-id', shelvesEl);
    var it = o && itemById(o.getAttribute('data-id'));
    if (it) openDrawer(it, o);
  });

  document.addEventListener('keydown', function (e) {
    if (!cur || !drawer.classList.contains('is-open')) return;
    var k = e.key || '';
    if (k === 'Escape' || e.keyCode === 27) { closeDrawer(); return; }
    if (k === 'ArrowLeft' || e.keyCode === 37) { step(-1); return; }
    if (k === 'ArrowRight' || e.keyCode === 39) { step(1); return; }
    if (k === 'Tab' || e.keyCode === 9) { // ловушка фокуса
      var f = drawer.querySelectorAll('a[href], button:not([disabled])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // ---------- 3D-сцена ----------
  function init3D() {
    var stage = document.getElementById('garage-stage'), canvas = document.getElementById('garage-3d-canvas');
    if (!window.Garage3D || !stage || !canvas) return;
    var room = document.getElementById('accessory-room'), tip = document.getElementById('garage-tip');
    var loading = document.getElementById('garage-loading'), pager = document.getElementById('garage-pager'), pageEl = document.getElementById('garage-page');
    stage.hidden = false;
    try {
      garage = window.Garage3D.create({
        canvas: canvas, stage: stage, items: D.items, cars: window.garageCarsData, accent: ACCENT,
        tag: tagOf,
        getVariant: variantOf,
        onPick: function (it) { if (!it.decor) openDrawer(it, canvas); },
        onHover: function (it, x, y) {
          if (!it) { tip.hidden = true; return; }
          var v = it.decor ? null : variantOf(it), m = v ? minPrice(v) : 0, r = stage.getBoundingClientRect();
          tip.innerHTML = it.decor ? '<b>' + esc(it.title) + '</b><i>' + esc(it.badge) + '</i>' : '<b>' + esc(loc(it).title) + '</b><i>' + (m ? T('acc.from') + ' ' + money(m) : T('acc.noprice')) + '</i>';
          tip.hidden = false;
          tip.style.left = Math.min(r.width - tip.offsetWidth - 8, Math.max(8, x - r.left + 16)) + 'px';
          tip.style.top = Math.max(8, y - r.top - tip.offsetHeight - 12) + 'px';
        }
      });
    } catch (e) { garage = null; }
    if (!garage) { stage.hidden = true; return; }
    room.classList.add('is-3d');
    document.body.classList.add('acc-3d');
    garage.onReady = function () { loading.hidden = true; };
    function syncPager(n) {
      pageEl.textContent = (window.GH_LANG === 'en' ? 'Rack ' : 'Стойка ') + (n + 1) + ' / ' + garage.pageCount;
      document.getElementById('garage-prev').disabled = n <= 0;
      document.getElementById('garage-next').disabled = n >= garage.pageCount - 1;
    }
    pager.hidden = garage.pageCount < 2;
    garage.onPage = syncPager;
    pager.addEventListener('click', function (e) {
      var b = closest(e.target, 'data-page', pager);
      if (!b) return;
      if (cur) closeDrawer();
      garage.nextPage(parseInt(b.getAttribute('data-page'), 10));
    });
    var nav = document.getElementById('garage-nav');
    function syncNav(name) {
      var bs = nav.getElementsByTagName('button'), i;
      for (i = 0; i < bs.length; i++) bs[i].classList.toggle('active', bs[i].getAttribute('data-view') === name);
    }
    nav.addEventListener('click', function (e) {
      var b = closest(e.target, 'data-view', nav);
      if (!b) return;
      if (cur) closeDrawer();
      garage.viewSection(b.getAttribute('data-view'));
      syncNav(b.getAttribute('data-view'));
    });
    garage.onSection = syncNav;
    // ← / → — быстрое перелистывание стоек (когда панель осмотра закрыта, а стенд на экране)
    document.addEventListener('keydown', function (e) {
      if (cur || garage.pageCount < 2) return;
      var k = e.key || '', tag = (document.activeElement && document.activeElement.tagName) || '';
      if (k !== 'ArrowLeft' && k !== 'ArrowRight') return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
      var r = stage.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      e.preventDefault();
      garage.nextPage(k === 'ArrowRight' ? 1 : -1);
    });
    syncNav(garage.getSection());
  }

  window.addEventListener('gh:lang', function () {
    buildScene();
    if (drawer) { drawer.querySelector('.dr-close').setAttribute('aria-label', T('acc.close')); if (cur) show(cur, false); }
  }); // открытая панель осмотра — на новом языке
  buildScene();
  // «тюнинг-шоп» (js/shop.js): сетка карточек + панель осмотра; на узких экранах клик открывает bottom-sheet (.acc-drawer)
  if (window.AccShop) garage = window.AccShop.init({ data: D, shops: SHOPS, shopOf: shopOf, setVariant: function (id, vi) { picked[id] = vi; }, shopsHtml: shopsHtml, esc: esc, money: money, minPrice: minPrice, variantOf: variantOf, loc: loc, colorOf: colorOf, T: T, artHtml: artHtml, bindImgErrors: bindImgErrors, accentOf: accentOf, tagOf: tagOf, itemById: itemById, openDrawer: openDrawer, closeDrawer: closeDrawer, isOpen: function () { return !!cur; } });
  if (!garage) init3D();
})();
