(function () {
  'use strict';

  var stage = document.querySelector('[data-showcase-stage]');
  var hotspots = document.querySelector('[data-showcase-hotspots]');
  var details = document.querySelector('[data-showcase-details]');
  var pager = document.querySelector('[data-showcase-pager]');
  if (!stage || !hotspots || !details || !pager) return;

  var items = [];
  var selected = 0;
  var lang = getInitialLang();
  var copy = {
    ru: {
      eyebrow: 'RACK / КАРТА АКСЕССУАРОВ', title: 'Аксессуары на стеллаже', intro: 'Выберите позицию на кадре, чтобы открыть карточку товара.', count: 'ПОЗИЦИЙ',
      navHome: 'Главная', navAccessories: 'Аксессуары', nav: 'Навигация', language: 'Язык', workspace: 'Витрина аксессуаров', positions: 'Позиции аксессуаров', price: 'Цена', open: 'Открыть ссылку', point: 'Позиция', loading: 'Загрузка витрины…', error: 'Не удалось загрузить данные витрины.'
    },
    en: {
      eyebrow: 'RACK / ACCESSORY MAP', title: 'Accessories on the rack', intro: 'Select a position in the frame to open the product card.', count: 'POSITIONS',
      navHome: 'Home', navAccessories: 'Accessories', nav: 'Navigation', language: 'Language', workspace: 'Accessory showcase', positions: 'Accessory positions', price: 'Price', open: 'Open link', point: 'Position', loading: 'Loading showcase…', error: 'Showcase data could not be loaded.'
    }
  };

  function getInitialLang() {
    var match = /[?&]lang=(ru|en)\b/.exec(location.search);
    var saved = null;
    try { saved = localStorage.getItem('lang'); } catch (error) {}
    return match ? match[1] : (saved === 'en' ? 'en' : 'ru');
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function localized(item) { return item[lang] || item.ru; }
  function label(key) { return copy[lang][key]; }
  function formatPrice(item) { return new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'ru-RU').format(item.price) + ' ' + item.currency; }

  function updateLanguageUi() {
    document.documentElement.lang = lang;
    document.title = lang === 'en' ? 'Accessories — Gamepad Hub' : 'Аксессуары — Gamepad Hub';
    document.querySelector('meta[name="description"]').setAttribute('content', lang === 'en' ? 'Interactive Gamepad Hub accessory showcase.' : 'Интерактивная витрина аксессуаров Gamepad Hub.');
    document.querySelectorAll('[data-showcase]').forEach(function (element) {
      element.textContent = label(element.getAttribute('data-showcase'));
    });
    document.querySelectorAll('[data-showcase-aria]').forEach(function (element) {
      element.setAttribute('aria-label', label(element.getAttribute('data-showcase-aria')));
    });
    document.querySelectorAll('[data-lang]').forEach(function (button) {
      button.setAttribute('aria-pressed', button.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
  }

  function renderDetails() {
    var item = items[selected];
    var text = localized(item);
    details.innerHTML = '<div class="showcase-detail-top"><span>' + escapeHtml(label('point')) + ' 0' + (selected + 1) + '</span><span>' + escapeHtml(text.category) + '</span></div>' +
      '<h2>' + escapeHtml(text.title) + '</h2><p>' + escapeHtml(text.summary) + '</p>' +
      '<ul>' + text.specs.map(function (spec) { return '<li>' + escapeHtml(spec) + '</li>'; }).join('') + '</ul>' +
      '<div class="showcase-detail-footer"><div><small>' + escapeHtml(label('price')) + '</small><strong>' + escapeHtml(formatPrice(item)) + '</strong></div>' +
      '<a href="' + escapeHtml(item.link) + '" target="_blank" rel="noopener">' + escapeHtml(label('open')) + ' <span aria-hidden="true">↗</span></a></div>';
  }

  function focusItem(index) {
    selected = index;
    var item = items[selected];
    stage.style.setProperty('--focus-x', item.x + '%');
    stage.style.setProperty('--focus-y', item.y + '%');
    stage.classList.add('is-focused');
    hotspots.querySelectorAll('button').forEach(function (button, buttonIndex) {
      var active = buttonIndex === selected;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    pager.querySelectorAll('button').forEach(function (button, buttonIndex) {
      var active = buttonIndex === selected;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-current', active ? 'true' : 'false');
    });
    renderDetails();
  }

  function renderPositions() {
    hotspots.innerHTML = '';
    pager.innerHTML = '';
    items.forEach(function (item, index) {
      var text = localized(item);
      var hotspot = document.createElement('button');
      hotspot.type = 'button';
      hotspot.className = 'showcase-hotspot';
      hotspot.style.setProperty('--x', item.x + '%');
      hotspot.style.setProperty('--y', item.y + '%');
      hotspot.style.setProperty('--w', item.w + '%');
      hotspot.style.setProperty('--h', item.h + '%');
      hotspot.setAttribute('aria-label', text.title);
      hotspot.setAttribute('aria-pressed', 'false');
      hotspot.innerHTML = '<span>' + String(index + 1).padStart(2, '0') + '</span>';
      hotspot.addEventListener('click', function () { focusItem(index); });
      hotspots.appendChild(hotspot);

      var pageButton = document.createElement('button');
      pageButton.type = 'button';
      pageButton.textContent = String(index + 1).padStart(2, '0');
      pageButton.setAttribute('aria-label', label('point') + ' ' + String(index + 1).padStart(2, '0') + ': ' + text.title);
      pageButton.setAttribute('aria-current', 'false');
      pageButton.addEventListener('click', function () { focusItem(index); });
      pager.appendChild(pageButton);
    });
    focusItem(selected);
  }

  function setLanguage(next) {
    if (next !== 'ru' && next !== 'en') return;
    lang = next;
    try { localStorage.setItem('lang', lang); } catch (error) {}
    updateLanguageUi();
    if (items.length) renderPositions();
  }

  document.querySelectorAll('[data-lang]').forEach(function (button) {
    button.addEventListener('click', function () { setLanguage(button.getAttribute('data-lang')); });
  });
  updateLanguageUi();
  details.textContent = label('loading');

  fetch('data/accessories-showcase.json').then(function (response) {
    if (!response.ok) throw new Error(label('error'));
    return response.json();
  }).then(function (data) {
    items = Array.isArray(data.items) ? data.items : [];
    if (!items.length) throw new Error(label('error'));
    renderPositions();
  }).catch(function () {
    details.textContent = label('error');
  });
})();
