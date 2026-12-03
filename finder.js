// ===== ПОДБОРЩИК ГЕЙМПАДА (вкладка #testing) =====
// Данные моделей берутся из GAMEPADS (data.js): цена, фото, вердикт, ссылка на обзор.
// Здесь только профили для фильтров и короткие теги особенностей.
(function () {
  var PROFILES = {
    'apex-5':      { racing: 1, shooter: 1, story: 1, tension: 1, adaptive: 1, tags: ['Hall 2.0 · 30–100 gf', 'Триггеры Force Feedback'] },
    'flydigi-vader-4-pro': { racing: 1, shooter: 1, story: 1, tension: 1, stops: 1, tags: ['Холл · 40–100 gf', 'Триггеры 2-в-1'] },
    'flydigi-apex-4':      { racing: 1, shooter: 1, story: 1, tension: 1, adaptive: 1, tags: ['Холл · 30–100 gf', 'Триггеры Force Feedback'] },
    'flydigi-apex-6':      { racing: 1, shooter: 1, story: 1, tension: 1, stops: 1, adaptive: 1, tags: ['TMR · 30–100 gf', 'VCM-триггеры, 3 режима'] },
    'flydigi-vader-5s':    { racing: 1, shooter: 1, story: 1, tension: 1, stops: 1, tags: ['Холл / TMR · 40–100 gf', 'Триггеры клик / аналог'] },
    'gamesir-g7-pro':      { racing: 1, shooter: 1, story: 1, stops: 1, tags: ['Mag-Res TMR', 'Курки с механическими стопорами'] },
    'zd-ultimate-legend':  { shooter: 1, story: 1, stops: 1, tags: ['Модульные стики Холл / TMR', 'Микрики / линейный Холл'] },
    'xbox-elite-2':        { racing: 1, shooter: 1, story: 1, tension: 1, stops: 1, tags: ['Сменные стики ALPS', 'Ограничители хода курков'] },
    'dualsense':           { racing: 1, story: 1, adaptive: 1, tags: ['Потенциометры ALPS', 'Адаптивные триггеры + Haptic'] },
    'xbox-series-xs':      { racing: 1, shooter: 1, story: 1, tags: ['Потенциометры ALPS', 'Импульсные триггеры'] },
    'xbox-one-1708':       { racing: 1, shooter: 1, story: 1, tags: ['Потенциометры ALPS', 'Импульсные виброкурки'] }
  };
  var ORDER = ['apex-5', 'flydigi-apex-6', 'flydigi-apex-4', 'flydigi-vader-4-pro', 'flydigi-vader-5s',
    'gamesir-g7-pro', 'zd-ultimate-legend', 'xbox-elite-2', 'dualsense', 'xbox-series-xs', 'xbox-one-1708'];

  var GROUPS = [
    { key: 'genre', label: 'Основной жанр', options: [
      ['all', 'Все'], ['racing', 'Гонки и автосимы (Forza / RBR)'], ['shooter', 'Шутеры (CS2 / Apex)'], ['story', 'Сюжет и универсал']] },
    { key: 'sticks', label: 'Тип стиков и триггеров', options: [
      ['all', 'Любые'], ['tension', 'Регулируемое натяжение стиков'], ['stops', 'Механические стопоры триггеров (микрики)'], ['adaptive', 'Адаптивные / Force Feedback триггеры']] },
    { key: 'budget', label: 'Бюджет', options: [
      ['all', 'Любой'], ['low', 'До 7 000 ₽'], ['mid', '7 000 – 12 000 ₽'], ['top', 'Флагманы (12 000+ ₽)']] }
  ];

  var state = { genre: 'all', sticks: 'all', budget: 'all' };
  var filtersBox, resultsBox, countBox;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function matches(g, p) {
    if (state.genre !== 'all' && !p[state.genre]) return false;
    if (state.sticks !== 'all' && !p[state.sticks]) return false;
    if (state.budget === 'low' && !(g.price < 7000)) return false;
    if (state.budget === 'mid' && !(g.price >= 7000 && g.price < 12000)) return false;
    if (state.budget === 'top' && !(g.price >= 12000)) return false;
    return true;
  }

  function thirdTag(g) {
    if (g.hasGyro) return 'Гироскоп';
    if (g.isMicrosoftCertified) return 'Лицензия Xbox';
    return g.pollingRateHz ? g.pollingRateHz + ' Гц' : 'Без гироскопа';
  }

  function card(g, p) {
    var a = el('article', 'fnd-card');
    var media = el('div', 'fnd-media');
    if (g.image) {
      var img = document.createElement('img');
      img.src = g.image; img.alt = g.name; img.loading = 'lazy';
      media.appendChild(img);
    }
    a.appendChild(media);
    var body = el('div', 'fnd-body');
    var head = el('div', 'fnd-head');
    head.appendChild(el('h3', 'fnd-name', g.name));
    head.appendChild(el('span', 'fnd-price', '≈ ' + g.price.toLocaleString('ru-RU') + ' ₽'));
    body.appendChild(head);
    var tags = el('ul', 'fnd-tags');
    p.tags.concat([thirdTag(g)]).forEach(function (t) { tags.appendChild(el('li', null, t)); });
    body.appendChild(tags);
    body.appendChild(el('span', 'fnd-why-label', 'Для кого и почему'));
    body.appendChild(el('p', 'fnd-why', g.verdict || ''));
    if (g.fullReview) {
      var link = el('a', 'fnd-link', 'Обзор →');
      link.href = g.fullReview;
      link.addEventListener('click', function (e) {
        if (typeof openGamepadModal === 'function') openGamepadModal(e, g.id);
      });
      body.appendChild(link);
    }
    a.appendChild(body);
    return a;
  }

  function render() {
    var list = [];
    ORDER.forEach(function (id) {
      var g = GAMEPADS.filter(function (x) { return x.id === id; })[0];
      if (g && g.price > 0 && PROFILES[id] && matches(g, PROFILES[id])) list.push([g, PROFILES[id]]);
    });
    resultsBox.innerHTML = '';
    if (!list.length) {
      var empty = el('div', 'fnd-empty');
      empty.appendChild(el('p', null, 'Под такой набор критериев в коллекции ничего нет.'));
      var reset = el('button', 'fnd-reset', 'Сбросить фильтры');
      reset.type = 'button';
      reset.addEventListener('click', function () {
        state.genre = state.sticks = state.budget = 'all';
        drawFilters(); render();
      });
      empty.appendChild(reset);
      resultsBox.appendChild(empty);
    } else {
      list.forEach(function (x) { resultsBox.appendChild(card(x[0], x[1])); });
    }
    countBox.textContent = list.length + ' / ' + ORDER.length;
  }

  function drawFilters() {
    filtersBox.innerHTML = '';
    GROUPS.forEach(function (grp) {
      var row = el('div', 'fnd-group');
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', grp.label);
      row.appendChild(el('span', 'fnd-group-label', grp.label));
      var pills = el('div', 'fnd-pills');
      grp.options.forEach(function (o) {
        var b = el('button', 'fnd-pill' + (state[grp.key] === o[0] ? ' active' : ''), o[1]);
        b.type = 'button';
        b.setAttribute('aria-pressed', state[grp.key] === o[0] ? 'true' : 'false');
        b.addEventListener('click', function () {
          state[grp.key] = o[0];
          drawFilters(); render();
          var again = filtersBox.querySelector('.fnd-group[aria-label="' + grp.label + '"] .fnd-pill.active');
          if (again && again.focus) again.focus();
        });
        pills.appendChild(b);
      });
      row.appendChild(pills);
      filtersBox.appendChild(row);
    });
  }

  function init() {
    filtersBox = document.getElementById('finder-filters');
    resultsBox = document.getElementById('finder-results');
    countBox = document.getElementById('finder-count');
    if (!filtersBox || !resultsBox || !countBox || typeof GAMEPADS === 'undefined') return;
    drawFilters();
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
