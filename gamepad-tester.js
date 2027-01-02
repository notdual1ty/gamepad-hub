// ===== ТАБЫ ГЛАВНОЙ (SPA-экраны). Тестер геймпада вынесен на отдельную страницу tester.html (tester.js) =====
(function() {
  var TABS = ['home', 'catalog', 'kb', 'testing', 'drivers', 'about', 'forza'];
  function testerUrl() { return 'tester.html?lang=' + document.documentElement.lang; }
  var views = {};
  for (var vi = 0; vi < TABS.length; vi++) views[TABS[vi]] = document.getElementById('view-' + TABS[vi]);

  var tabs = document.querySelectorAll('#main-tabs a');
  var header = document.querySelector('body > header');
  var menuToggle = header && header.querySelector('.menu-toggle');
  var primaryNav = header && header.querySelector('#main-tabs');
  if (menuToggle && primaryNav && !menuToggle.dataset.bound) {
    menuToggle.dataset.bound = 'true';
    menuToggle.addEventListener('click', function() {
      var open = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!open));
    });
    header.addEventListener('keydown', function(event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.focus();
      }
    });
    primaryNav.addEventListener('click', function(event) {
      if (event.target.closest && event.target.closest('a')) menuToggle.setAttribute('aria-expanded', 'false');
    });
    document.addEventListener('pointerdown', function(event) {
      if (!header.contains(event.target)) menuToggle.setAttribute('aria-expanded', 'false');
    });
  }

  // ---------- Экраны (SPA-вкладки) ----------
  if (!views.home) return;
  function showTab(name, opts) {
    var key = TABS.indexOf(name) !== -1 ? name : 'home';
    var modal = document.getElementById('gamepad-modal');
    if (modal?.dataset.deepView && modal.dataset.deepView !== key) closeGamepadModal(true);
    if (key === 'catalog' && window.setCatalogFilter) window.setCatalogFilter(opts || {});
    for (var i = 0; i < TABS.length; i++) {
      if (views[TABS[i]]) views[TABS[i]].hidden = TABS[i] !== key;
    }
    for (var j = 0; j < tabs.length; j++) {
      var current = tabs[j].getAttribute('data-tab') === key;
      tabs[j].classList.toggle('active', current);
      if (current) tabs[j].setAttribute('aria-current', 'page'); else tabs[j].removeAttribute('aria-current');
    }
    document.body.classList.toggle('gh-editorial', key === 'home' || key === 'catalog' || key === 'kb');
    if (window.GHHomeV2) {
      if (key === 'home') window.GHHomeV2.activate();
      else window.GHHomeV2.deactivate();
    }
    window.scrollTo(0, 0);
  }
  window.showTab = showTab;

  function reveal(target) {
    if (!target) return;
    if (!target.matches('a, button')) target.tabIndex = -1;
    target.style.scrollMarginTop = 'calc(var(--header-h, 76px) + 12px)';
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:'instant'});
  }

  function openTarget(key, url, guideId) {
    var params = url.searchParams;
    var modal = document.getElementById('gamepad-modal');
    if (modal?.dataset.deepView) closeGamepadModal(true);
    if (key === 'catalog' && params.has('model')) {
      var pad = typeof getGamepadById === 'function' && getGamepadById(params.get('model'));
      if (!pad) return;
      if (pad.fullReview) openGamepadModal(null, pad.id);
      else {
        var card = Array.from(views.catalog.querySelectorAll('[data-gamepad-id]'))
          .find(function(node) { return node.dataset.gamepadId === pad.id; });
        reveal(card);
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          card?.animate([{outline:'2px solid currentColor'},{outline:'2px solid transparent'}], 1000);
        }
        return;
      }
    } else if (key === 'kb' && guideId && typeof openGuideModal === 'function') {
      if (!GUIDES.some(function(guide) { return guide.id === guideId; })) return;
      openGuideModal(null, guideId);
    } else if (key === 'forza') {
      reveal(window.openForzaTarget?.(params.get('player'), params.get('team')));
      return;
    } else if (key === 'testing' || key === 'drivers') {
      var target;
      if (key === 'testing') {
        var technology = params.get('technology');
        if (technology) target = document.getElementById(technology === 'spring' ? 'stk-spring' : 'stick-' + technology);
      } else {
        var software = params.get('software');
        if (software) target = document.getElementById('software-' + software);
      }
      if (target && views[key].contains(target)) reveal(target);
      return;
    } else return;
    modal = document.getElementById('gamepad-modal');
    if (modal?.classList.contains('active')) {
      modal.dataset.deepView = key;
      modal.dataset.deepId = guideId || params.get('model');
      var close = modal.querySelector('.modal-close, .rv-close');
      close?.focus({preventScroll:true});
      // Native fragment navigation can move focus to the background guide card.
      if (guideId) {
        function afterNavigation() {
          requestAnimationFrame(function() {
            if (document.activeElement === document.body && close?.closest('dialog[open]')) {
              close.focus({preventScroll:true});
            }
          });
        }
        if (document.readyState === 'complete') afterNavigation();
        else window.addEventListener('load', afterNavigation, {once:true});
      }
    }
  }

  var lastRoute;
  function fromHash() {
    var url = new URL(location.href);
    if (document.readyState !== 'loading' && lastRoute === url.href) return;
    var h = url.hash.slice(1);
    if (h === 'tester' || h === 'gamepad-tester') { url.pathname = new URL(testerUrl(), url).pathname; url.hash = ''; location.replace(url.href); return; }
    var homeAnchor = h && document.getElementById(h);
    if (homeAnchor && views.home.contains(homeAnchor)) {
      showTab('home');
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fromHash, {once:true});
        return;
      }
      lastRoute = url.href;
      reveal(homeAnchor);
      return;
    }
    var ALIAS = { reviews: 'catalog', guides: 'kb', 'in-testing': 'testing', categories: 'home', hero: 'home' };
    var guideId = h.indexOf('guide-') === 0 ? h.slice(6) : '';
    var key = guideId ? 'kb' : ALIAS[h] || h;
    var target = (key === 'catalog' && url.searchParams.has('model')) || guideId ||
      (key === 'forza' && (url.searchParams.has('player') || url.searchParams.has('team'))) ||
      (key === 'testing' && url.searchParams.has('technology')) || (key === 'drivers' && url.searchParams.has('software'));
    if (target) {
      showTab(key);
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fromHash, {once:true});
        return;
      }
    } else if (document.readyState !== 'loading') {
      showTab(key, {q:url.searchParams.get('q'), cat:url.searchParams.get('cat')});
    } else showTab(key);
    if (document.readyState !== 'loading') {
      lastRoute = url.href;
      openTarget(key, url, guideId);
    }
  }
  function bindTabLink(a) {
    a.addEventListener('click', function(e) {
      var h = (this.getAttribute('href') || '').replace('#', '');
      // нет такого экрана/якоря — не блокируем штатное поведение браузера
      if (h !== 'tester' && TABS.indexOf(h) === -1 && !/^(reviews|guides|in-testing|categories|hero)$/.test(h) && !document.getElementById(h)) return;
      var target = views[h] || document.getElementById(h);
      var isHomeAnchor = target && views.home.contains(target);
      if (h !== 'tester' && !target && !/^(reviews|guides|in-testing|categories|hero)$/.test(h)) return;
      e.preventDefault();
      if (h === 'tester') { location.href = testerUrl(); return; }
      if (isHomeAnchor) {
        showTab('home');
        if (location.hash === '#' + h) reveal(target); else location.hash = h;
        return;
      }
      if (location.hash === '#' + h) showTab(h); else location.hash = h;
    });
  }
  for (var ti = 0; ti < tabs.length; ti++) {
    // внешние страницы (напр. accesories.html) не SPA-вкладки — оставляем обычный переход
    if ((tabs[ti].getAttribute('href') || '').charAt(0) === '#') bindTabLink(tabs[ti]);
  }
  // Внутренние ссылки на вкладки (чипы и т.п.), кроме карточек категорий
  var inner = document.querySelectorAll('main a[href^="#"]:not([data-cat])');
  for (var ii = 0; ii < inner.length; ii++) bindTabLink(inner[ii]);
  var fl = document.querySelectorAll('footer a[href^="#"]:not([data-footer-filter])');
  for (var fi = 0; fi < fl.length; fi++) bindTabLink(fl[fi]);
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('popstate', fromHash);
  fromHash();

  // Вызывается из модального окна обзора
  window.goToTester = function(e) {
    if (e) e.preventDefault();
    if (typeof closeGamepadModal === 'function') closeGamepadModal();
    location.href = testerUrl();
    return false;
  };
})();
