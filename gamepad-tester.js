// ===== ТАБЫ ГЛАВНОЙ (SPA-экраны). Тестер геймпада вынесен на отдельную страницу tester.html (tester.js) =====
(function() {
  var TABS = ['home', 'catalog', 'kb', 'testing', 'drivers', 'about', 'forza'];
  var TESTER_URL = 'tester.html';
  var views = {};
  for (var vi = 0; vi < TABS.length; vi++) views[TABS[vi]] = document.getElementById('view-' + TABS[vi]);
  if (!views.home) return;

  var tabs = document.querySelectorAll('#main-tabs a');

  // ---------- Экраны (SPA-вкладки) ----------
  function showTab(name, opts) {
    var key = TABS.indexOf(name) !== -1 ? name : 'home';
    if (key === 'catalog' && window.setCatalogFilter) window.setCatalogFilter(opts || {});
    for (var i = 0; i < TABS.length; i++) {
      if (views[TABS[i]]) views[TABS[i]].hidden = TABS[i] !== key;
    }
    for (var j = 0; j < tabs.length; j++) {
      tabs[j].classList.toggle('active', tabs[j].getAttribute('data-tab') === key);
    }
    window.scrollTo(0, 0);
  }
  window.showTab = showTab;

  function fromHash() {
    var h = location.hash.replace('#', '');
    // старые ссылки /#tester и /#gamepad-tester ведут на отдельную страницу, контент на главной не дублируется
    if (h === 'tester' || h === 'gamepad-tester') { location.replace(TESTER_URL); return; }
    // совместимость со старыми ссылками (reviews.html#reviews и т.п.)
    var ALIAS = { reviews: 'catalog', guides: 'kb', 'in-testing': 'testing', categories: 'home', hero: 'home' };
    showTab(ALIAS[h] || h);
  }
  function bindTabLink(a) {
    a.addEventListener('click', function(e) {
      var h = (this.getAttribute('href') || '').replace('#', '');
      // нет такого экрана/якоря — не блокируем штатное поведение браузера
      if (h !== 'tester' && TABS.indexOf(h) === -1 && !/^(reviews|guides|in-testing|categories|hero)$/.test(h)) return;
      var target = views[h] || document.getElementById(h);
      if (h !== 'tester' && !target && !/^(reviews|guides|in-testing|categories|hero)$/.test(h)) return;
      e.preventDefault();
      if (h === 'tester') { location.href = TESTER_URL; return; }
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
  fromHash();

  // Вызывается из модального окна обзора
  window.goToTester = function(e) {
    if (e) e.preventDefault();
    if (typeof closeGamepadModal === 'function') closeGamepadModal();
    location.href = TESTER_URL;
    return false;
  };
})();
