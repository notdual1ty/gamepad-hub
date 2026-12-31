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
  copy.ru.close = 'Закрыть осмотр';
  copy.en.close = 'Close inspection';

  var inspector = document.createElement('div');
  inspector.className = 'showcase-inspector';
  inspector.hidden = true;
  inspector.innerHTML = '<section class="showcase-inspector-dialog" role="dialog" aria-modal="true" aria-labelledby="inspector-title" tabindex="-1">' +
    '<button class="showcase-inspector-close" type="button" data-inspector-close aria-label="Закрыть осмотр">×</button>' +
    '<div class="showcase-inspector-art" data-inspector-art>' +
      '<div class="showcase-inspector-card" data-inspector-card>' +
        '<div class="showcase-inspector-card-copy" data-inspector-card-copy aria-hidden="true">' +
          '<span class="showcase-inspector-card-brand">GAMEPAD HUB / GEAR</span>' +
          '<span class="showcase-inspector-card-number" data-inspector-number></span>' +
          '<span class="showcase-inspector-card-category" data-inspector-card-category></span>' +
          '<h3 data-inspector-card-title></h3>' +
          '<span class="showcase-inspector-card-foot">ACCESSORY / 3D VIEW</span>' +
        '</div>' +
        '<canvas class="showcase-inspector-canvas" data-inspector-canvas aria-hidden="true"></canvas>' +
      '</div>' +
      '<span class="showcase-inspector-renderer" data-inspector-renderer aria-live="polite">CSS 3D / FALLBACK</span>' +
    '</div>' +
    '<div class="showcase-inspector-copy" data-inspector-copy></div>' +
    '</section>';
  document.body.appendChild(inspector);

  var inspectorDialog = inspector.querySelector('.showcase-inspector-dialog');
  var inspectorClose = inspector.querySelector('[data-inspector-close]');
  var inspectorArt = inspector.querySelector('[data-inspector-art]');
  var inspectorCard = inspector.querySelector('[data-inspector-card]');
  var inspectorCanvas = inspector.querySelector('[data-inspector-canvas]');
  var inspectorRenderer = inspector.querySelector('[data-inspector-renderer]');
  var inspectorCopy = inspector.querySelector('[data-inspector-copy]');
  var artCanvas = document.createElement('canvas');
  artCanvas.width = 1024;
  artCanvas.height = 1400;
  var threePromise = null;
  var threeState = null;
  var returnFocus = null;
  var pointerX = 0;
  var pointerY = 0;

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

  function drawArtwork(item, index) {
    var context = artCanvas.getContext('2d');
    var text = localized(item);
    var width = artCanvas.width;
    var height = artCanvas.height;
    var title = String(text.title || '');
    var words = title.split(/\s+/);
    var lines = [];
    var line = '';
    var maxWidth = width - 144;
    var y;

    context.clearRect(0, 0, width, height);
    var gradient = context.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#242b2a');
    gradient.addColorStop(1, '#080a0b');
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
    context.strokeStyle = 'rgba(255,255,255,.25)';
    context.lineWidth = 3;
    context.strokeRect(36, 36, width - 72, height - 72);
    context.fillStyle = '#c6f400';
    context.fillRect(36, 36, width - 72, 18);
    context.fillStyle = 'rgba(255,255,255,.72)';
    context.font = '700 28px ui-monospace, monospace';
    context.fillText('GAMEPAD HUB  /  GEAR', 76, 112);
    context.fillStyle = '#c6f400';
    context.font = '700 208px ui-monospace, monospace';
    context.fillText(String(index + 1).padStart(2, '0'), 70, 390);
    context.fillStyle = 'rgba(255,255,255,.55)';
    context.font = '700 30px ui-monospace, monospace';
    context.fillText(String(text.category || '').toUpperCase(), 78, 458, maxWidth);
    context.strokeStyle = 'rgba(198,244,0,.7)';
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(78, 510);
    context.lineTo(width - 78, 510);
    context.stroke();
    context.font = '700 68px Arial, sans-serif';
    words.forEach(function (word) {
      var next = line ? line + ' ' + word : word;
      if (context.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    });
    if (line) lines.push(line);
    y = 640;
    context.fillStyle = '#f4f6f0';
    lines.slice(0, 4).forEach(function (titleLine) {
      context.fillText(titleLine, 78, y, maxWidth);
      y += 86;
    });
    context.fillStyle = 'rgba(255,255,255,.45)';
    context.font = '700 24px ui-monospace, monospace';
    context.fillText('ACCESSORY / 3D INSPECTION', 78, height - 92);
  }

  function renderInspector(index) {
    var item = items[index];
    var text = localized(item);
    var itemNumber = String(index + 1).padStart(2, '0');
    inspectorClose.setAttribute('aria-label', label('close'));
    inspector.querySelector('[data-inspector-number]').textContent = itemNumber;
    inspector.querySelector('[data-inspector-card-category]').textContent = String(text.category || '').toUpperCase();
    inspector.querySelector('[data-inspector-card-title]').textContent = text.title;
    inspectorCopy.innerHTML = '<p class="showcase-inspector-kicker">' + escapeHtml(label('point')) + ' ' + itemNumber + ' / ' + escapeHtml(text.category) + '</p>' +
      '<h2 id="inspector-title">' + escapeHtml(text.title) + '</h2>' +
      '<p class="showcase-inspector-summary">' + escapeHtml(text.summary) + '</p>' +
      '<ul class="showcase-inspector-specs">' + text.specs.map(function (spec) { return '<li>' + escapeHtml(spec) + '</li>'; }).join('') + '</ul>' +
      '<div class="showcase-inspector-footer"><div><small>' + escapeHtml(label('price')) + '</small><strong>' + escapeHtml(formatPrice(item)) + '</strong></div>' +
      '<a href="' + escapeHtml(item.link) + '" target="_blank" rel="noopener">' + escapeHtml(label('open')) + ' <span aria-hidden="true">↗</span></a></div>';
    drawArtwork(item, index);
    if (threeState) threeState.texture.needsUpdate = true;
  }

  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (threePromise) return threePromise;
    threePromise = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js';
      script.crossOrigin = 'anonymous';
      script.onload = function () {
        if (window.THREE) resolve(window.THREE);
        else reject(new Error('Three.js loaded without its global API.'));
      };
      script.onerror = function () { reject(new Error('Three.js CDN could not be loaded.')); };
      document.head.appendChild(script);
    });
    return threePromise;
  }

  function showCssFallback() {
    inspector.classList.remove('has-webgl');
    inspectorRenderer.textContent = 'CSS 3D / FALLBACK';
    inspectorRenderer.setAttribute('aria-label', 'CSS 3D tilt is active');
    if (threeState && threeState.frame) {
      window.cancelAnimationFrame(threeState.frame);
      threeState.frame = 0;
    }
  }

  function resizeThreeScene() {
    if (!threeState || inspector.hidden) return;
    var rect = inspectorArt.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    threeState.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    threeState.renderer.setSize(rect.width, rect.height, false);
    threeState.camera.aspect = rect.width / rect.height;
    threeState.camera.updateProjectionMatrix();
    threeState.renderer.render(threeState.scene, threeState.camera);
  }

  function startThreeScene() {
    if (!threeState || inspector.hidden || threeState.frame) return;
    function renderFrame() {
      if (!threeState || inspector.hidden) {
        if (threeState) threeState.frame = 0;
        return;
      }
      threeState.frame = window.requestAnimationFrame(renderFrame);
      threeState.card.rotation.x += (pointerY * 0.3 - threeState.card.rotation.x) * 0.09;
      threeState.card.rotation.y += (-pointerX * 0.42 - threeState.card.rotation.y) * 0.09;
      try {
        threeState.renderer.render(threeState.scene, threeState.camera);
      } catch (error) {
        showCssFallback();
      }
    }
    renderFrame();
  }

  function createThreeScene(THREE) {
    var renderer = new THREE.WebGLRenderer({ canvas: inspectorCanvas, alpha: true, antialias: true });
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    var texture = new THREE.CanvasTexture(artCanvas);
    var edge = new THREE.MeshStandardMaterial({ color: 0x151918, roughness: 0.45, metalness: 0.35 });
    var front = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.6, metalness: 0.08 });
    var back = new THREE.MeshStandardMaterial({ color: 0x202624, roughness: 0.5, metalness: 0.2 });
    var card = new THREE.Mesh(
      new THREE.BoxGeometry(3.1, 4.25, 0.16),
      [edge, edge, edge, edge, front, back]
    );

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    if (THREE.SRGBColorSpace) texture.colorSpace = THREE.SRGBColorSpace;
    camera.position.z = 7.3;
    scene.add(new THREE.AmbientLight(0xffffff, 1.6));
    var keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
    keyLight.position.set(-3, 5, 6);
    scene.add(keyLight);
    scene.add(card);
    threeState = { renderer: renderer, scene: scene, camera: camera, card: card, texture: texture, frame: 0 };
    inspector.classList.add('has-webgl');
    inspectorRenderer.textContent = 'THREE.JS / WEBGL';
    inspectorRenderer.setAttribute('aria-label', 'Three.js WebGL scene is active');
    resizeThreeScene();
    startThreeScene();
  }

  function enhanceInspector() {
    loadThree().then(function (THREE) {
      if (!threeState) createThreeScene(THREE);
      else if (!inspector.hidden) {
        inspector.classList.add('has-webgl');
        inspectorRenderer.textContent = 'THREE.JS / WEBGL';
        startThreeScene();
      }
    }).catch(function () {
      showCssFallback();
    });
  }

  function openInspector(index, trigger) {
    focusItem(index);
    renderInspector(index);
    returnFocus = trigger;
    inspector.hidden = false;
    document.body.classList.add('showcase-inspector-open');
    inspectorClose.focus();
    resizeThreeScene();
    enhanceInspector();
  }

  function closeInspector() {
    if (inspector.hidden) return;
    inspector.hidden = true;
    document.body.classList.remove('showcase-inspector-open');
    if (threeState && threeState.frame) {
      window.cancelAnimationFrame(threeState.frame);
      threeState.frame = 0;
    }
    if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
    returnFocus = null;
  }

  function updateParallax(event) {
    var rect = inspectorDialog.getBoundingClientRect();
    var x = (event.clientX - rect.left) / rect.width * 2 - 1;
    var y = (event.clientY - rect.top) / rect.height * 2 - 1;
    pointerX = Math.max(-1, Math.min(1, x));
    pointerY = Math.max(-1, Math.min(1, y));
    inspectorCard.style.setProperty('--tilt-x', (pointerX * 9) + 'deg');
    inspectorCard.style.setProperty('--tilt-y', (pointerY * -8) + 'deg');
    inspectorCopy.style.setProperty('--copy-x', (pointerX * 9) + 'px');
    inspectorCopy.style.setProperty('--copy-y', (pointerY * 6) + 'px');
  }

  function resetParallax() {
    pointerX = 0;
    pointerY = 0;
    inspectorCard.style.setProperty('--tilt-x', '0deg');
    inspectorCard.style.setProperty('--tilt-y', '0deg');
    inspectorCopy.style.setProperty('--copy-x', '0px');
    inspectorCopy.style.setProperty('--copy-y', '0px');
  }

  inspectorClose.addEventListener('click', closeInspector);
  inspector.addEventListener('click', function (event) {
    if (event.target === inspector) closeInspector();
  });
  inspectorDialog.addEventListener('pointermove', updateParallax);
  inspectorDialog.addEventListener('pointerleave', resetParallax);
  inspectorDialog.addEventListener('keydown', function (event) {
    if (event.key !== 'Tab') return;
    var focusable = inspectorDialog.querySelectorAll('button:not([disabled]),a[href]');
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !inspector.hidden) closeInspector();
  });
  window.addEventListener('resize', resizeThreeScene);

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
      hotspot.addEventListener('click', function () { openInspector(index, hotspot); });
      hotspots.appendChild(hotspot);

      var pageButton = document.createElement('button');
      pageButton.type = 'button';
      pageButton.textContent = String(index + 1).padStart(2, '0');
      pageButton.setAttribute('aria-label', label('point') + ' ' + String(index + 1).padStart(2, '0') + ': ' + text.title);
      pageButton.setAttribute('aria-current', 'false');
      pageButton.addEventListener('click', function () { openInspector(index, pageButton); });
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
