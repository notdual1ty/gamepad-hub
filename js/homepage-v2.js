(function () {
  'use strict';

  var home = document.getElementById('view-home');
  if (!home) return;
  var active = false, cycle = null, garageData = null, videoData = null;
  var garageRequest = null, videoRequest = null, sourcePromises = Object.create(null);
  var searchIndex = null, searchIndexPromise = null;

  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'ru'; }
  function tr(ru, en) { return lang() === 'en' ? en : ru; }
  function fmt(n) { return String(n).padStart(2, '0'); }
  function reduced() { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function cleanup(fn) { if (cycle && typeof fn === 'function') cycle.cleanups.push(fn); }
  function on(target, type, fn, options) {
    if (!target || !target.addEventListener) return;
    target.addEventListener(type, fn, options);
    cleanup(function () { target.removeEventListener(type, fn, options); });
  }
  function onLang(fn) { on(window, 'gh:lang', fn); }
  function observe(observer, target) { if (!observer || !target) return; observer.observe(target); cleanup(function () { observer.disconnect(); }); }
  function isPresent(content) {
    if (content == null) return false;
    if (Array.isArray(content.parts)) return content.parts.some(isPresent);
    if (typeof content === 'object' && Object.prototype.hasOwnProperty.call(content, 'text')) return isPresent(content.text);
    if (typeof content === 'string') return content.trim() !== '' && content !== '—';
    return true;
  }
  function value(node, content) {
    if (!isPresent(content)) return;
    if (typeof content === 'object' && Object.prototype.hasOwnProperty.call(content, 'text')) {
      var span = document.createElement('span'); span.textContent = lang() === 'en' ? (content.en || content.text) : content.text;
      if (content.technical) span.className = 'is-technical';
      node.append(span); return;
    }
    if (typeof content === 'object' && Array.isArray(content.parts)) {
      content.parts.forEach(function (part) { value(node, part); }); return;
    }
    var text = String(content), parts = text.split('|'), resolved = document.createElement('span');
    resolved.textContent = lang() === 'en' ? (parts[1] || parts[0]) : parts[0]; node.append(resolved);
  }
  function rows(list, values) {
    list.replaceChildren.apply(list, values.filter(function (row) { return isPresent(row[1]); }).map(function (pair) {
      var row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = pair[0]; value(dd, pair[1]); row.append(dt, dd); return row;
    }));
  }
  function technicalValue(ru, en) { return {parts: [{text: ru, en: en || ru, technical: true}]}; }
  function readSource(url) {
    var href = new URL(url, document.baseURI).href;
    if (/\/data\/accessories-showcase\.json(?:\?|$)/.test(href)) {
      return loadGarageData().then(function (data) { return JSON.stringify(data); });
    }
    if (!sourcePromises[href]) {
      sourcePromises[href] = fetch(href, {cache: 'force-cache'}).then(function (response) {
        if (!response.ok) throw new Error('Source unavailable: ' + href);
        return response.text();
      });
    }
    return sourcePromises[href];
  }
  function loadGarageData() {
    if (garageData) return Promise.resolve(garageData);
    if (!garageRequest) {
      garageRequest = fetch('data/accessories-showcase.json', {cache: 'force-cache'}).then(function (response) {
        if (!response.ok) throw new Error('Accessory source unavailable');
        return response.json();
      }).then(function (data) { if (!data || !Array.isArray(data.items)) throw new Error('Invalid accessory source'); garageData = data; return data; });
    }
    return garageRequest;
  }
  function localize() {
    var english = lang() === 'en';
    home.querySelectorAll('[data-en]').forEach(function (node) {
      if (!node.dataset.ghRu) node.dataset.ghRu = node.textContent;
      node.textContent = english ? node.dataset.en : node.dataset.ghRu;
    });
    home.querySelectorAll('[data-en-label]').forEach(function (node) {
      if (!node.dataset.ghRuLabel) node.dataset.ghRuLabel = node.getAttribute('aria-label') || '';
      node.setAttribute('aria-label', english ? node.dataset.enLabel : node.dataset.ghRuLabel);
    });
    home.querySelectorAll('[data-en-alt]').forEach(function (node) {
      if (!node.dataset.ghRuAlt) node.dataset.ghRuAlt = node.alt || '';
      node.alt = english ? node.dataset.enAlt : node.dataset.ghRuAlt;
    });
  }
  function meta() {
    document.title = tr('Геймпады и технологии — Gamepad Hub', 'Gamepads and technology — Gamepad Hub');
    var description = document.querySelector('meta[name="description"]');
    if (description) description.content = tr(
      'Личная коллекция, обзоры, технологии стиков и практические инструкции по настройке геймпадов.',
      'A personal gamepad collection, reviews, stick technology and practical setup guides.'
    );
  }
  function controls(scope, surface, prev, next, move) {
    on(prev, 'click', function () { move(-1); }); on(next, 'click', function () { move(1); });
    on(scope, 'keydown', function (event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1);
    });
    var start = null;
    on(surface, 'pointerdown', function (event) { if (event.pointerType === 'touch' && event.isPrimary) start = event; });
    on(surface, 'pointercancel', function () { start = null; });
    on(surface, 'pointerup', function (event) {
      if (!start || start.pointerId !== event.pointerId) return;
      var dx = event.clientX - start.clientX, dy = event.clientY - start.clientY; start = null;
      if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.4) move(dx < 0 ? 1 : -1);
    });
  }
  function collection() {
    var group = home.querySelector('.d-thumbs'), portrait = home.querySelector('[data-d-portrait]'), copy = home.querySelector('[data-d-copy]');
    if (!group || !portrait || !copy || !Array.isArray(window.GH_GAMEPADS)) return;
    var models = window.GH_GAMEPADS.filter(function (g) { return g.price > 0 && /^images\/[\w-]+\.webp$/.test(g.image || ''); }).sort(function (a, b) { return Number(b.id === 'apex-5') - Number(a.id === 'apex-5'); });
    var short = { dualsense: 'DualSense', 'xbox-elite-2': 'Elite Series 2', 'xbox-one-1708': 'Xbox One 1708', 'xbox-series-xs': 'Xbox Series X/S' };
    var specs = {
      'apex-5': ['Hall Effect 2.0', 'Силовая отдача|Force feedback', 'Кабель, NearLink, Bluetooth|Wired, NearLink, Bluetooth', '1000 Гц · кабель / NearLink|1000 Hz · wired / NearLink'],
      'flydigi-apex-4': ['Hall Effect', 'Адаптивные с отдачей|Adaptive force feedback', 'Кабель, 2,4 ГГц, Bluetooth|Wired, 2.4 GHz, Bluetooth'],
      'flydigi-apex-6': ['TMR', 'VCM Force-Switching', 'Кабель, Flysync|Wired, Flysync', '1000 Гц · Flysync|1000 Hz · Flysync'],
      'flydigi-vader-4-pro': ['Hall Effect', 'Холл / микропереключатели|Hall / microswitches', 'Кабель, 2,4 ГГц|Wired, 2.4 GHz'],
      'flydigi-vader-5s': ['FORCEFLEX · Hall / TMR', 'FORCESWITCH', 'Кабель|Wired', 'До 1000 Гц · ПК|Up to 1000 Hz · PC', 'Xbox'],
      'gamesir-g7-pro': ['Mag-Res TMR', 'Холл с ограничителями|Hall with stops', 'Кабель, 2,4 ГГц, Bluetooth|Wired, 2.4 GHz, Bluetooth', '', 'Xbox'],
      dualsense: ['ALPS · Potentiometer', 'Адаптивные|Adaptive', 'Кабель, Bluetooth|Wired, Bluetooth', '', 'PS5'],
      'xbox-elite-2': ['ALPS · Potentiometer', 'Три положения ограничителя|Three-position stops', 'Кабель, Xbox Wireless, Bluetooth|Wired, Xbox Wireless, Bluetooth', '', 'Xbox'],
      'xbox-one-1708': ['ALPS · Potentiometer', 'Импульсные|Impulse', 'Кабель, Xbox Wireless, Bluetooth|Wired, Xbox Wireless, Bluetooth', '', 'Xbox One'],
      'xbox-series-xs': ['ALPS · Potentiometer', 'Импульсные|Impulse', 'Кабель, Xbox Wireless, Bluetooth|Wired, Xbox Wireless, Bluetooth', '', 'Xbox Series X/S'],
      'zd-ultimate-legend': ['Сменные Hall / TMR|Interchangeable Hall / TMR', 'Холл / микропереключатели|Hall / microswitches', 'Кабель, донгл|Wired, dongle']
    };
    var brand = function (g) { return g.id.indexOf('xbox-') === 0 ? 'Microsoft' : g.name.split(' ')[0]; };
    var title = function (g) { return short[g.id] || g.name.slice(brand(g).length + 1); };
    var optimizedThumbnails = { 'flydigi-apex-5': 1, 'flydigi-apex-4': 1, 'flydigi-apex-6': 1, 'flydigi-vader-4-pro': 1, 'flydigi-vader-5s': 1, 'gamesir-g7-pro': 1, dualsense: 1, 'xbox-elite-2': 1, 'xbox-one-1708': 1, 'xbox-series-xs': 1, 'zd-ultimate-legend': 1 };
    var buttons = models.map(function (g) {
      var button = document.createElement('button'), image = new Image();
      button.type = 'button'; button.dataset.dModel = g.id; button.setAttribute('aria-controls', 'd-selection');
      image.alt = ''; image.loading = 'lazy'; image.decoding = 'async'; image.src = optimizedThumbnails[g.id] ? 'assets/homepage-v2/home-d-thumb-' + g.image.slice(7) : g.image;
      var label = document.createElement('span'); label.textContent = title(g); button.append(image, label); return button;
    });
    group.replaceChildren.apply(group, buttons);
    var selected = -1, animation = null, portraitAnimation = null;
    function passport(g) {
      var link = home.querySelector('[data-d-link]'), labels = [tr('Стики', 'Sticks'), tr('Триггеры', 'Triggers'), tr('Подключение', 'Connection'), tr('Опрос', 'Polling'), tr('Платформы', 'Platforms')];
      link.href = g.fullReview === 'gamepad-apex5.html' ? g.fullReview : 'index.html?model=' + encodeURIComponent(g.id) + '#catalog';
      link.firstElementChild.textContent = g.fullReview === 'gamepad-apex5.html' ? tr('Открыть обзор ↗', 'Open review ↗') : tr('Открыть карточку ↗', 'Open model card ↗');
      rows(home.querySelector('[data-d-passport]'), (specs[g.id] || []).map(function (item, index) {
        if (index !== 3 || !isPresent(item)) return [labels[index], item];
        var parts = item.split('|'), ruParts = parts[0].split(' · '), enParts = (parts[1] || parts[0]).split(' · ');
        return [labels[index], {parts: [{text: ruParts[0], en: enParts[0], technical: true}, ruParts.length > 1 ? {text: ' · ' + ruParts.slice(1).join(' · '), en: ' · ' + enParts.slice(1).join(' · ')} : null]}];
      }));
    }
    function select(index, focus) {
      var next = (index + models.length) % models.length, changed = selected >= 0 && selected !== next;
      selected = next; var g = models[selected];
      buttons.forEach(function (button, i) { button.setAttribute('aria-pressed', String(i === selected)); button.tabIndex = i === selected ? 0 : -1; });
      if (focus) buttons[selected].focus({ preventScroll: true });
      group.scrollLeft = buttons[selected].offsetLeft - (group.clientWidth - buttons[selected].offsetWidth) / 2;
      home.querySelector('[data-d-brand]').textContent = brand(g); home.querySelector('[data-d-name]').textContent = title(g);
      portrait.src = g.id === 'apex-5' ? 'apex5.webp' : g.image; portrait.alt = g.name; portrait.classList.toggle('d-is-cutout', g.id !== 'apex-5');
      passport(g); home.querySelector('[data-d-position]').textContent = fmt(selected + 1) + ' / ' + fmt(models.length);
      if (changed) {
        home.querySelector('[data-d-announcement]').textContent = g.name;
        if (!reduced() && typeof copy.animate === 'function') {
          if (animation) animation.cancel(); if (portraitAnimation) portraitAnimation.cancel();
          animation = copy.animate([{opacity: .55}, {opacity: 1}], 160);
          portraitAnimation = portrait.animate([{opacity: .55}, {opacity: 1}], 160);
        }
      }
    }
    buttons.forEach(function (button, index) { on(button, 'click', function () { select(index); }); });
    select(0); onLang(function () { localize(); passport(models[selected]); });
    controls(home.querySelector('.d-collection'), home.querySelector('[data-d-swipe]'), home.querySelector('[data-d-prev]'), home.querySelector('[data-d-next]'), function (delta, focus) { select(selected + delta, focus); });
    on(group, 'wheel', function (event) {
      if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      var limit = group.scrollWidth - group.clientWidth;
      if (event.deltaY < 0 ? group.scrollLeft <= 0 : group.scrollLeft >= limit - 1) return;
      group.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? group.clientWidth : 1);
      event.preventDefault();
    }, {passive: false});
    on(group, 'keydown', function (event) {
      if (event.key !== 'Home' && event.key !== 'End') return;
      event.preventDefault(); select(event.key === 'Home' ? 0 : models.length - 1, true);
    });
  }

  function forza() {
    if (!Array.isArray(window.FORZA_HALL)) return;
    var box = home.querySelector('.d-forza'), icon = box && box.querySelector('.d-driver img');
    var players = window.FORZA_HALL.filter(function (p) { return p.team !== 'OPEN SLOT' && p.nickname && p.settings; });
    if (!box || !players.length) return;
    var index = 0;
    function render(delta) {
      index = (index + delta + players.length) % players.length; var p = players[index], s = p.settings;
      box.querySelector('[data-d-driver]').textContent = p.nickname; box.querySelector('[data-d-team]').textContent = [p.game, p.team].filter(Boolean).join(' · ');
      var teamIcons = {ESV: 'assets/teams/esv-emblem.png', F1R: 'assets/teams/f1r-emblem.png', K1Z: 'assets/homepage-v2/k1z-mark.svg'};
      icon.hidden = !teamIcons[p.team]; if (!icon.hidden) icon.src = teamIcons[p.team];
      rows(box.querySelector('[data-d-setup]'), [
        [tr('Геймпад', 'Controller'), p.gamepad],
        [tr('Руление', 'Steering'), p.steering === 'Simulation' ? tr('Симуляция', 'Simulation') : p.steering === 'Стандартное' ? tr('Стандартное', 'Standard') : ''],
        [tr('Мёртвая зона · внутр. / внеш.', 'Dead zone · inner / outer'), s.steeringInside != null && s.steeringOutside != null ? technicalValue(s.steeringInside + ' / ' + s.steeringOutside) : null],
        [tr('Линейность руления', 'Steering linearity'), s.linearity != null ? technicalValue(s.linearity) : null]
      ]);
      box.querySelector('[data-d-driver-position]').textContent = fmt(index + 1) + ' / ' + fmt(players.length);
    }
    render(0); onLang(function () { localize(); render(0); });
    controls(box, home.querySelector('[data-d-forza-swipe]'), home.querySelector('[data-d-driver-prev]'), home.querySelector('[data-d-driver-next]'), render);
  }

  function technology() {
    var diagram = home.querySelector('[data-d-diagram]'); if (!diagram) return;
    var switches = Array.prototype.slice.call(home.querySelectorAll('[data-d-tech]')), parts = Array.prototype.slice.call(diagram.querySelectorAll('[data-d-part]')), mode = 'hall', selected = 'sensor';
    var info = {
      pot: ['Ползунок скользит по резистивной дорожке. Напряжение на ползунке зависит от угла поворота оси.|A wiper slides along a resistive track. The voltage at the wiper depends on the shaft angle.', 'Дорожка и ползунок образуют контактный датчик.|The resistive track and wiper form a contact sensor.', 'Пример модуля: Alps Alpine RKJXV.|Example module: Alps Alpine RKJXV.'],
      hall: ['При повороте магнита меняется поле, которое считывает датчик Холла. Скользящего электрического контакта нет.|As the magnet turns, the Hall sensor detects a change in the field. There is no sliding electrical contact.', 'Элемент Холла создаёт поперечное напряжение в магнитном поле.|A Hall element produces a transverse voltage in a magnetic field.', 'Пример компактного модуля: GuliKit Hall для Joy-Con. Его механика отличается от показанной.|Compact example: GuliKit Hall for Joy-Con. Its mechanics differ from the illustration.'],
      tmr: ['Датчик бесконтактно считывает изменение поля: сопротивление элемента зависит от взаимной ориентации его магнитных слоёв.|The sensor reads field changes without contact: its resistance depends on the relative orientation of its magnetic layers.', 'Тонкий изолирующий барьер разделяет магнитные слои.|A thin insulating barrier separates the free and pinned magnetic layers.', 'Пример модуля: сменный GuliKit TMR для DualSense.|Example module: GuliKit TMR replacement for DualSense.']
    };
    var detail = {
      cap: 'Шляпка передаёт усилие пальца на шток.|The cap transfers thumb pressure to the shaft.',
      shaft: 'Центральный шток передаёт наклон подвижному узлу.|The central shaft transfers tilt to the moving assembly.',
      mechanics: 'Шарнирный узел поворачивается по двум осям; пружина возвращает шток к центру.|The gimbal pivots on two axes; the spring returns the shaft to center.',
      base: 'Основание фиксирует модуль и его выводы.|The base supports the module and its terminals.'
    };
    function describe(part) { diagram.dataset.dActivePart = part; parts.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.dPart === part)); }); home.querySelector('[data-d-part-info]').textContent = part === 'sensor' ? tr.apply(null, info[mode][1].split('|')) : tr.apply(null, detail[part].split('|')); }
    function setMode(next) { mode = next; diagram.dataset.dDiagram = mode; switches.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.dTech === mode)); }); home.querySelector('[data-d-tech-info]').textContent = tr.apply(null, info[mode][0].split('|')); home.querySelector('[data-d-tech-reference]').textContent = tr.apply(null, info[mode][2].split('|')); describe(selected); }
    switches.forEach(function (b) { on(b, 'click', function () { setMode(b.dataset.dTech); }); });
    parts.forEach(function (b) {
      on(b, 'pointerenter', function () { describe(b.dataset.dPart); });
      on(b, 'pointerleave', function () { if (document.activeElement !== b) describe(selected); });
      on(b, 'focus', function () { describe(b.dataset.dPart); });
      on(b, 'blur', function () { describe(selected); });
      on(b, 'click', function () { selected = b.dataset.dPart; describe(selected); });
    });
    setMode(mode); onLang(function () { localize(); setMode(mode); });
  }

  function monitor() {
    var bench = home.querySelector('.d-bench-display'); if (!bench) return;
    var device = home.querySelector('[data-d-device]'), hint = home.querySelector('[data-d-hint]'), frame = 0, visible = false;
    var channels = ['left', 'right'].map(function (side) { return { dot: home.querySelector('[data-axis="' + side + '"]'), readout: home.querySelector('[data-coordinate="' + side + '"]') }; });
    var triggers = ['lt', 'rt'].map(function (key, i) { return { bar: home.querySelector('#d-' + key), output: home.querySelector('output[for="d-' + key + '"]'), index: 6 + i }; });
    function status(message, detail, connected) {
      device.textContent = message; hint.textContent = detail; bench.dataset.connected = String(Boolean(connected));
      if (!connected) {
        triggers.forEach(function (item) { item.bar.hidden = true; item.output.textContent = '—'; });
        channels.forEach(function (axis) { axis.dot.setAttribute('hidden', ''); axis.readout.textContent = 'X — · Y —'; });
      }
    }
    function refresh() {
      if (frame) { cancelAnimationFrame(frame); frame = 0; }
      if (!active || !visible || document.hidden) return;
      if (typeof navigator.getGamepads !== 'function') { status(tr('Gamepad API недоступен', 'Gamepad API unavailable'), tr('Попробуйте открыть страницу в другом браузере.', 'Try opening the page in another browser.')); return; }
      var pads; try { pads = Array.prototype.slice.call(navigator.getGamepads()).filter(function (p) { return p && p.connected; }); } catch (e) { status(tr('Gamepad API недоступен', 'Gamepad API unavailable'), tr('Попробуйте открыть страницу в другом браузере.', 'Try opening the page in another browser.')); return; }
      var pad = pads.find(function (p) { return p.mapping === 'standard' && p.axes.length >= 4 && Array.prototype.slice.call(p.axes, 0, 4).every(Number.isFinite); });
      if (!pad) { status(pads.length ? (pads[0].id || tr('Геймпад подключён', 'Controller connected')) : tr('Ожидание подключения', 'Waiting for a controller'), pads.length ? tr('Проверьте раскладку стиков в полном тестере.', 'Check this device’s stick mapping in the full tester.') : tr('Подключите геймпад и нажмите на нём любую кнопку.', 'Connect a controller and press any button on it.')); return; }
      status(pad.id || tr('Геймпад подключён', 'Controller connected'), tr('Отклоните оба стика и отпустите их, чтобы проверить возврат в центр.', 'Move both sticks, then release them to check how they recenter.'), true);
      channels.forEach(function (axis, i) { var x = pad.axes[i * 2], y = pad.axes[i * 2 + 1], radius = 57 / Math.max(1, Math.hypot(x, y)); axis.dot.setAttribute('cx', 70 + x * radius); axis.dot.setAttribute('cy', 70 + y * radius); axis.dot.removeAttribute('hidden'); axis.readout.textContent = 'X ' + x.toFixed(2) + ' · Y ' + y.toFixed(2) + ' · R ' + Math.hypot(x, y).toFixed(2); });
      triggers.forEach(function (item) { var value = pad.buttons[item.index] && pad.buttons[item.index].value, supported = Number.isFinite(value); item.bar.hidden = !supported; if (supported) item.bar.value = Math.max(0, Math.min(1, value)); item.output.textContent = supported ? Math.round(item.bar.value * 100) + '%' : '—'; });
      frame = requestAnimationFrame(refresh);
    }
    cleanup(function () { if (frame) cancelAnimationFrame(frame); });
    if (window.IntersectionObserver) { var observer = new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; refresh(); }); observe(observer, bench); } else visible = true;
    on(window, 'gamepadconnected', refresh); on(window, 'gamepaddisconnected', refresh); on(document, 'visibilitychange', refresh); onLang(refresh); refresh();
  }

  function deadzone() {
    var demo = home.querySelector('[data-d-deadzone]'); if (!demo) return;
    var find = function (s) { return demo.querySelector(s); }, form = find('form'), pad = find('[data-dz-pad]'), input = find('[data-dz-input]'), inner = find('#d-dz-inner'), outer = find('#d-dz-outer'), curve = find('[data-dz-curve]'), sample = find('[data-dz-sample]'), pointer = find('[data-dz-pointer]'), vector = find('[data-dz-vector]'), innerRing = find('[data-dz-inner-ring]'), outerRing = find('[data-dz-outer-ring]'), grab = find('[data-dz-grab]'), gesture = null, angle = 0;
    var reading = {}; demo.querySelectorAll('[data-dz-reading]').forEach(function (node) { reading[node.dataset.dzReading] = node; });
    function render() {
      var r = input.valueAsNumber / 100, low = inner.valueAsNumber / 100, high = outer.valueAsNumber / 100, output = Math.max(0, Math.min(1, (r - low) / (high - low))), radius = 68, center = 80;
      inner.max = outer.valueAsNumber - 1; outer.min = inner.valueAsNumber + 1; innerRing.setAttribute('r', radius * low); outerRing.setAttribute('r', radius * high);
      var x = center + Math.cos(angle) * r * radius, y = center + Math.sin(angle) * r * radius; pointer.setAttribute('cx', x); pointer.setAttribute('cy', y); grab.style.left = x / 1.6 + '%'; grab.style.top = y / 1.6 + '%'; vector.setAttribute('x2', center + Math.cos(angle) * output * radius); vector.setAttribute('y2', center + Math.sin(angle) * output * radius);
      curve.setAttribute('d', 'M26 123H' + (26 + 128 * low) + 'L' + (26 + 128 * high) + ' 27H154'); sample.setAttribute('cx', 26 + 128 * r); sample.setAttribute('cy', 123 - 96 * output);
      ['input', 'output', 'inner', 'outer'].forEach(function (key) { var value = { input: r, output: output, inner: low, outer: high }[key]; reading[key].textContent = new Intl.NumberFormat(lang(), { style: 'percent', maximumFractionDigits: 1 }).format(value); });
    }
    function move(event) { var box = pad.getBoundingClientRect(), x = (event.clientX - box.left) * 160 / box.width - 80, y = (event.clientY - box.top) * 160 / box.height - 80; if (x || y) angle = Math.atan2(y, x); input.value = Math.round(100 * Math.max(0, Math.min(1, Math.hypot(x, y) / 68))); render(); }
    on(pad, 'pointerdown', function (event) { if (!event.isPrimary || event.button !== 0) return; gesture = { id: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false, drag: event.pointerType === 'mouse' || event.target === grab }; if (pad.setPointerCapture) pad.setPointerCapture(event.pointerId); if (gesture.drag) move(event); });
    on(pad, 'pointermove', function (event) { if (!gesture || gesture.id !== event.pointerId) return; gesture.moved = gesture.moved || Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY) > 8; if (gesture.drag) move(event); });
    on(pad, 'pointerup', function (event) { if (!gesture || gesture.id !== event.pointerId) return; if (gesture.drag || !gesture.moved) move(event); gesture = null; }); on(pad, 'pointercancel', function () { gesture = null; }); on(form, 'input', render);
    on(form, 'reset', function (event) { event.preventDefault(); angle = 0; form.querySelectorAll('input[type="range"]').forEach(function (range) { range.value = range.defaultValue; }); render(); }); render();
  }

  function garage() {
    var stats = home.querySelector('[data-d-garage-stats]');
    if (!stats) return;
    function render() {
      if (!garageData || !Array.isArray(garageData.items)) return;
      var items = garageData.items.filter(function (item) { return !item.decor && item.category !== 'cars'; });
      var brands = new Set(items.map(function (item) { return String(item.brand || '').trim(); }).filter(Boolean)).size;
      var categories = new Set(items.map(function (item) { return String(item.category || '').trim(); }).filter(Boolean)).size;
      var rules = new Intl.PluralRules(lang());
      function label(count, ruOne, ruFew, ruMany, enOne, enMany) {
        var category = rules.select(count);
        var word = tr(category === 'one' ? ruOne : category === 'few' ? ruFew : ruMany, category === 'one' ? enOne : enMany);
        var item = document.createElement('span'), number = document.createElement('b');
        number.textContent = count;
        item.append(number, ' ' + word);
        return item;
      }
      stats.replaceChildren(
        label(items.length, 'аксессуар', 'аксессуара', 'аксессуаров', 'accessory', 'accessories'),
        label(brands, 'бренд', 'бренда', 'брендов', 'brand', 'brands'),
        label(categories, 'категория', 'категории', 'категорий', 'category', 'categories')
      );
      stats.hidden = false;
    }
    loadGarageData().then(render).catch(function () {}); onLang(function () { localize(); render(); });
  }

  function feed() {
    var list = home.querySelector('[data-d-news]'); if (!list) return;
    var allowed = function (value, hosts) { try { var url = new URL(value); return url.protocol === 'https:' && hosts.indexOf(url.hostname) !== -1 ? url.href : ''; } catch (error) { return ''; } };
    var dateFormat;
    function render() {
      dateFormat = new Intl.DateTimeFormat(lang(), {dateStyle: 'medium', timeZone: 'UTC'});
      if (videoData === null) { list.textContent = tr('Загрузка ленты…', 'Loading the feed…'); return; }
      if (!videoData.length) { list.textContent = tr('Лента видео недоступна.', 'The video feed is unavailable.'); return; }
      list.replaceChildren.apply(list, videoData.map(function (item) {
        var link = document.createElement('a'); link.className = 'd-video'; link.href = item.href; link.target = '_blank'; link.rel = 'noopener';
        var thumb = document.createElement('span'); thumb.className = 'd-video-thumb'; var missing = document.createElement('span'); missing.textContent = tr('Превью недоступно', 'Preview unavailable'); thumb.append(missing);
        if (item.thumbnail) { var image = new Image(); image.src = item.thumbnail; image.alt = ''; image.loading = 'lazy'; image.decoding = 'async'; image.addEventListener('error', function () { image.remove(); }, {once: true}); thumb.append(image); }
        var copy = document.createElement('span'); copy.className = 'd-video-copy'; var meta = document.createElement('span'); meta.className = 'd-video-meta';
        var time = document.createElement('time'); time.dateTime = item.publishedAt; time.textContent = dateFormat.format(item.date); meta.append(item.channelName + ' · ', time);
        var title = document.createElement('strong'); title.className = 'd-video-title'; title.textContent = item.title; copy.append(meta, title); link.append(thumb, copy); return link;
      }));
    }
    onLang(render); render();
    function load() {
      if (videoData || videoRequest) return;
      var options = cycle && cycle.controller ? { signal: cycle.controller.signal } : {};
      videoRequest = fetch('data/youtube-releases.json', options).then(function (response) { if (!response.ok) throw new Error('feed'); return response.json(); }).then(function (data) {
        var items = Array.isArray(data) ? data : data.items;
        videoData = (items || []).map(function (item) { var date = new Date(item.publishedAt); return {title: item.title, channelName: item.channelName, thumbnail: allowed(item.thumbnail, ['i.ytimg.com']), href: allowed(item.url, ['www.youtube.com', 'youtube.com', 'youtu.be']), publishedAt: item.publishedAt, date: date}; })
          .filter(function (item) { return item.href && item.title && item.channelName && Number.isFinite(item.date.getTime()); }).sort(function (a, b) { return b.date - a.date; }).slice(0, 4);
      }).catch(function (error) { videoRequest = null; if (error && error.name === 'AbortError') return; videoData = []; }).then(function () { if (active) render(); });
    }
    if (window.IntersectionObserver) { var observer = new IntersectionObserver(function (entries) { if (entries[0].isIntersecting) { observer.disconnect(); load(); } }, {rootMargin: '240px'}); observe(observer, list); } else load();
  }

  function search() {
    var slot = home.querySelector('.d-search'), form = slot && slot.querySelector('form'), field = form && form.elements.q, submit = form && form.querySelector('[type="submit"]');
    var panel = slot && slot.querySelector('.d-search-panel'), clear = slot && slot.querySelector('.d-search-clear'), mobileBar = panel && panel.querySelector('.d-search-mobile-bar');
    var closeButton = panel && panel.querySelector('.d-search-close'), viewport = panel && panel.querySelector('.d-search-scroll'), status = panel && panel.querySelector('.d-search-status');
    var results = panel && panel.querySelector('.d-search-results'), more = panel && panel.querySelector('.d-search-more');
    if (!slot || !form || !field || !panel || !viewport || !status || !results || !more) return;
    var narrow = window.matchMedia('(width < 768px)'), touch = window.matchMedia('(any-pointer: coarse)'), visual = window.visualViewport;
    var directLimit = 8, relatedLimit = 5, index = searchIndex, request = 0, expanded = false, restoredFocus = false;
    var mobileOpen = false, open = false, previousPosition = null, visibleRows = [], lastInput = '';
    var groupTitles = { model: ['Геймпады', 'Gamepads'], review: ['Обзоры', 'Reviews'], guide: ['База знаний', 'Knowledge base'], technology: ['Технологии стиков', 'Stick technology'], accessory: ['Аксессуары', 'Accessories'], driver: ['Драйверы и ПО', 'Drivers and software'], firmware: ['Прошивки', 'Firmware'], brand: ['Производители', 'Manufacturers'], player: ['Forza Hall', 'Forza Hall'], tool: ['Инструменты', 'Tools'], section: ['Разделы сайта', 'Site sections'] };
    var teamImages = {ESV: 'assets/teams/esv-emblem.png', F1R: 'assets/teams/f1r-emblem.png', K1Z: 'assets/homepage-v2/k1z-mark.svg'};
    var quickLinks = [['Моя коллекция', 'My collection', '#d-collection-title'], ['Тестер геймпада', 'Gamepad tester', 'tester.html'], ['Технологии стиков', 'Stick technology', '#d-tech-title'], ['Драйверы и утилиты', 'Drivers and utilities', 'index.html#drivers'], ['Аксессуары', 'Accessories', 'accesories.html']];
    var t = function (ru, en) { return lang() === 'en' ? en : ru; };
    slot.dataset.enhanced = ''; slot.tabIndex = -1; panel.inert = true; submit.setAttribute('aria-controls', panel.id); submit.setAttribute('aria-expanded', 'false');
    function loadIndex() {
      if (searchIndex) return Promise.resolve(searchIndex);
      searchIndexPromise = searchIndexPromise || import('./homepage-search-engine.mjs').then(function (mod) { return mod.createSearchLoader(readSource)(); }).then(function (loaded) { searchIndex = loaded; return loaded; });
      return searchIndexPromise;
    }
    function element(tag, className, text) { var node = document.createElement(tag); if (className) node.className = className; if (text) node.textContent = text; return node; }
    function localUrl(path) { var url = new URL(path, location.href); if (path.charAt(0) !== '#') url.searchParams.set('lang', lang()); return url.href; }
    function highlight(node, title, input) {
      var fold = function (value) { return value.toLowerCase().replace(/ё/g, 'е'); }, target = fold(title), words = fold(input).replace(/(\p{L})(?=\d)|(\d)(?=\p{L})/gu, '$1$2 ').match(/[\p{L}\d]+/gu) || [], ranges = [];
      words.filter(function (word) { return word.length > 1 || /^\d$/.test(word); }).forEach(function (word) { for (var at = target.indexOf(word); at >= 0; at = target.indexOf(word, at + word.length)) { if (word.length === 1 && (/\d/.test(title[at - 1] || '') || /\d/.test(title[at + 1] || ''))) continue; ranges.push([at, at + word.length]); } });
      var end = 0; ranges.sort(function (a, b) { return a[0] - b[0] || b[1] - a[1]; }).forEach(function (range) { if (range[0] < end) return; node.append(title.slice(end, range[0]), element('mark', '', title.slice(range[0], range[1]))); end = range[1]; }); node.append(title.slice(end));
    }
    function metadata(hit, matchedModel) {
      if (hit.type === 'model') return hit.specSummary;
      if (hit.type === 'player') return [hit.team, hit.discipline, hit.model].filter(Boolean).join(' · ');
      if (['accessory', 'driver', 'utility', 'firmware'].indexOf(hit.type) !== -1) {
        var models = hit.compatibleModels || [], compatibility = hit.kind === 'related' && matchedModel && hit.relatedIds && hit.relatedIds.indexOf(matchedModel.key) !== -1 ? matchedModel.title : models.length > 1 ? models[0] + ' +' + (models.length - 1) : models[0];
        return [hit.manufacturer, compatibility].filter(Boolean).join(' · ') || hit.description;
      }
      return hit.description;
    }
    function thumbnail(hit) {
      var box = element('span', 'd-search-thumb'); box.setAttribute('aria-hidden', 'true'); var src = hit.image || (Object.prototype.hasOwnProperty.call(teamImages, hit.team) && teamImages[hit.team]);
      if (src) { var img = element('img'); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; on(img, 'error', function () { img.remove(); }, {once: true}); img.src = src; box.append(img); }
      else if (hit.type === 'guide') { var ns = 'http://www.w3.org/2000/svg', icon = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path'); icon.setAttribute('viewBox', '0 0 24 24'); path.setAttribute('d', 'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h6'); icon.append(path); box.append(icon); }
      return box;
    }
    function groupType(type) { return ({utility: 'driver', team: 'player'})[type] || type; }
    function linkFor(hit, matchedModel) {
      var row = element('a', 'd-search-row'), url = new URL(hit.url); row.href = url.href; row.dataset.resultKey = hit.key;
      var title = element('strong', 'd-search-title'), copy = element('span', 'd-search-copy'); highlight(title, hit.title, field.value); copy.append(title);
      var detail = metadata(hit, matchedModel); if (detail) copy.append(element('small', 'd-search-meta', detail));
      if (hit.type === 'brand' || hit.type === 'section') copy.append(element('small', 'd-search-destination', hit.type === 'brand' ? t('В каталоге', 'In catalog') : t('Раздел сайта', 'Site section')));
      var arrow = element('span', 'd-search-arrow', '↗'); arrow.setAttribute('aria-hidden', 'true'); row.append(thumbnail(hit), copy, arrow); return row;
    }
    function groups(hits, visible, block, matchedModel) {
      var counts = new Map(), byType = new Map(); hits.forEach(function (hit) { var type = groupType(hit.type); counts.set(type, (counts.get(type) || 0) + 1); });
      visible.forEach(function (hit) { var type = groupType(hit.type); if (!byType.has(type)) byType.set(type, []); byType.get(type).push(hit); });
      byType.forEach(function (items, type) { var group = element('div', 'd-search-group'), heading = element('h3', 'd-search-category', t.apply(null, groupTitles[type])); heading.append(' ', element('span', 'd-search-count', String(counts.get(type)))); group.append(heading); items.forEach(function (hit) { group.append(linkFor(hit, matchedModel)); }); block.append(group); });
    }
    function listRows() { visibleRows = Array.prototype.slice.call(results.querySelectorAll('a[href]')); }
    function message(text, announceOnly) { status.classList.toggle('sr-only', Boolean(announceOnly)); if (status.textContent !== text) status.textContent = text; }
    function showQuickLinks() { status.textContent = ''; more.hidden = true; var block = element('div', 'd-search-group'); block.append(element('h3', 'd-search-category', t('Быстрые переходы', 'Quick links'))); quickLinks.forEach(function (entry) { var link = element('a', 'd-search-row d-search-quick', t(entry[0], entry[1])); link.href = localUrl(entry[2]); block.append(link); }); results.replaceChildren(block); listRows(); }
    function showHits(query) {
      var total = Object.keys(index.counts).reduce(function (sum, key) { return sum + index.counts[key]; }, 0), hits = index.search(query, {lang: lang(), limit: total, includeRelated: true}), direct = hits.filter(function (hit) { return hit.kind === 'direct'; }), related = hits.filter(function (hit) { return hit.kind === 'related'; });
      var directBlock = element('div', 'd-search-direct'), relatedBlock = element('div', 'd-search-related'); results.replaceChildren();
      if (direct.length) { groups(direct, expanded ? direct : direct.slice(0, directLimit), directBlock); results.append(directBlock); }
      if (related.length) { relatedBlock.append(element('h2', 'd-search-related-title', t('Связанные материалы', 'Related materials'))); groups(related, expanded ? related : related.slice(0, relatedLimit), relatedBlock, direct[0] && direct[0].type === 'model' ? direct[0] : null); results.append(relatedBlock); }
      if (!direct.length) message(index.failedSources.length ? t('Часть поиска недоступна. В доступных разделах совпадений нет.', 'Some sources are unavailable. No matches in the available sections.') : t('Совпадений нет. Попробуйте другое название или артикул.', 'No matches. Try another name or part number.'));
      else message(t('Найдено: ', 'Matches: ') + direct.length + (index.failedSources.length ? t(' · Часть источников недоступна.', ' · Some sources are unavailable.') : ''), !index.failedSources.length);
      more.hidden = expanded || (!(direct.length > directLimit) && !(related.length > relatedLimit)); more.textContent = t('Показать остальные результаты', 'Show remaining results'); listRows();
    }
    function update(options) {
      options = options || {}; var current = ++request, query = field.value.trim(); clear.hidden = !field.value; if (options.reset) { expanded = false; viewport.scrollTop = 0; }
      if (!query) { showQuickLinks(); return; }
      if (!index) { message(t('Загрузка поиска…', 'Loading search…')); results.replaceChildren(); more.hidden = true; listRows(); loadIndex().then(function (loaded) { index = loaded; if (current === request && open) showHits(query); }).catch(function () { if (current === request && open) message(t('Поиск недоступен. Перезагрузите страницу, чтобы повторить попытку.', 'Search is unavailable. Reload the page to try again.')); }); return; }
      if (current === request && open) showHits(query);
    }
    function expandPanel() { var focused = document.activeElement; slot.style.minHeight = form.getBoundingClientRect().height + 'px'; mobileOpen = true; document.documentElement.classList.add('d-search-lock'); panel.classList.add('d-search-full'); mobileBar.after(form); if (form.contains(focused)) focused.focus({preventScroll: true}); }
    function placePanel() {
      if (!open) return; var top = visual ? visual.offsetTop : 0, left = visual ? visual.offsetLeft : 0, width = visual ? visual.width : document.documentElement.clientWidth, height = visual ? visual.height : window.innerHeight, availableHeight = height * (visual ? visual.scale : 1);
      if (!mobileOpen && (narrow.matches || (touch.matches && availableHeight <= 500))) expandPanel();
      mobileBar.hidden = !mobileOpen && !touch.matches; var rect = form.querySelector('.search-field').getBoundingClientRect();
      if (!mobileOpen && (rect.bottom < top || rect.top > top + height)) { hide(); return; }
      var gap = 8, below = top + height - rect.bottom - gap * 2, above = rect.top - top - gap * 2, putAbove = !mobileOpen && below < 180 && above > below, size = mobileOpen ? width : Math.min(rect.width, width);
      panel.style.setProperty('--search-width', size + 'px'); panel.style.setProperty('--search-left', (mobileOpen ? left : Math.min(Math.max(rect.left, left), left + width - size)) + 'px');
      if (mobileOpen && !visual) panel.style.removeProperty('--search-height'); else panel.style.setProperty('--search-height', (mobileOpen ? height : Math.max(80, Math.min(544, putAbove ? above : below))) + 'px');
      panel.style.setProperty('--search-top', (mobileOpen ? top : putAbove ? rect.top - gap : rect.bottom + gap) + 'px'); panel.classList.toggle('d-search-above', putAbove);
    }
    function show() {
      if (open) return false; open = true; previousPosition = {left: window.scrollX, top: window.scrollY}; panel.hidden = false; panel.inert = false;
      try { if (typeof panel.showPopover === 'function') panel.showPopover(); } catch (error) {}
      placePanel(); if (!open) return false; submit.setAttribute('aria-expanded', 'true'); if (mobileOpen) field.focus({preventScroll: true}); update({reset: true}); return true;
    }
    function hide(options) {
      options = options || {}; if (!open) return; ++request; open = false; try { if (typeof panel.hidePopover === 'function') panel.hidePopover(); } catch (error) {}
      panel.inert = true; panel.hidden = mobileOpen || typeof panel.hidePopover !== 'function'; submit.setAttribute('aria-expanded', 'false');
      if (mobileOpen) { slot.prepend(form); panel.classList.remove('d-search-full'); document.documentElement.classList.remove('d-search-lock'); slot.style.minHeight = ''; }
      mobileBar.hidden = true; if (mobileOpen || (options.restore && touch.matches)) window.scrollTo({left: previousPosition.left, top: previousPosition.top, behavior: 'instant'});
      if (options.restore) { restoredFocus = true; (mobileOpen ? slot : field).focus({preventScroll: true}); restoredFocus = false; } mobileOpen = false;
    }
    function focusResult(row) { row.focus({preventScroll: true}); var bounds = viewport.getBoundingClientRect(), activeRow = row.getBoundingClientRect(); if (activeRow.top < bounds.top) viewport.scrollTop -= bounds.top - activeRow.top; else if (activeRow.bottom > bounds.bottom) viewport.scrollTop += activeRow.bottom - bounds.bottom; }
    function move(delta) { if (!visibleRows.length) return; var from = visibleRows.indexOf(document.activeElement), next = from < 0 ? delta > 0 ? 0 : visibleRows.length - 1 : Math.max(0, Math.min(visibleRows.length - 1, from + delta)); focusResult(visibleRows[next]); }
    function onType() { lastInput = field.value; clear.hidden = !lastInput; if (!show()) update({reset: true}); }
    on(field, 'focus', function () { if (!restoredFocus) show(); }); on(field, 'click', show); on(field, 'input', function (event) { if (!event.isComposing) onType(); }); on(field, 'compositionend', function () { if (lastInput !== field.value) onType(); });
    on(field, 'keydown', function (event) { if (event.key === 'Enter' && !event.isComposing && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && open && field.value.trim() && visibleRows.length) { event.preventDefault(); visibleRows[0].click(); } });
    on(form, 'submit', function (event) { event.preventDefault(); field.focus({preventScroll: true}); show(); });
    on(clear, 'click', function () { field.value = ''; field.focus({preventScroll: true}); onType(); }); on(closeButton, 'click', function () { hide({restore: true}); });
    on(more, 'click', function () { var existing = new Set(visibleRows.map(function (row) { return row.dataset.resultKey; })); expanded = true; showHits(field.value.trim()); var firstNew = visibleRows.find(function (row) { return !existing.has(row.dataset.resultKey); }); if (firstNew) focusResult(firstNew); });
    var localeLink = function (target) { return target.closest && target.closest('.languages a[lang]'); };
    on(document, 'pointerdown', function (event) { if (open && !slot.contains(event.target) && !localeLink(event.target)) hide(); }); on(document, 'focusin', function (event) { if (open && !slot.contains(event.target) && !localeLink(event.target)) hide(); });
    on(panel, 'click', function (event) { var link = event.target.closest && event.target.closest('a[href]'); if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return; var url = new URL(link.href); if (url.pathname === location.pathname && url.search === location.search && url.hash) { hide(); var target = document.getElementById(decodeURIComponent(url.hash.slice(1))); if (target) { if (!target.hasAttribute('tabindex')) target.tabIndex = -1; target.focus({preventScroll: true}); target.scrollIntoView({block: 'start'}); } } });
    on(document, 'keydown', function (event) { if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return; if (event.key === '/' && !event.target.matches('input, textarea, select, [role="textbox"]') && !event.target.isContentEditable) { event.preventDefault(); field.focus(); show(); } else if (event.key === 'Escape' && open && (slot.contains(event.target) || localeLink(event.target))) { event.preventDefault(); hide({restore: true}); } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && (event.target === field || (open && results.contains(event.target)))) { event.preventDefault(); show(); move(event.key === 'ArrowDown' ? 1 : -1); } });
    on(window, 'gh:lang', function () { if (!open) return; var key = document.activeElement && document.activeElement.dataset.resultKey; update(); if (key) visibleRows.find(function (row) { return row.dataset.resultKey === key; })?.focus({preventScroll: true}); placePanel(); });
    on(window, 'scroll', placePanel, {passive: true}); on(window, 'resize', placePanel); if (window.ResizeObserver) observe(new ResizeObserver(placePanel), slot.closest('.a-copy')); if (visual) { on(visual, 'resize', placePanel); on(visual, 'scroll', placePanel); } on(narrow, 'change', placePanel); on(touch, 'change', placePanel); on(window, 'pagehide', function () { hide(); });
    cleanup(function () { hide(); slot.dataset.enhanced = ''; });
  }

  function activate() {
    if (active) return false;
    active = true; cycle = { controller: typeof window.AbortController === 'function' ? new window.AbortController() : null, cleanups: [] };
    document.body.classList.add('gh-home-v2'); localize();
    onLang(localize);
    collection(); forza(); technology(); monitor(); deadzone(); garage(); feed(); search();
    return true;
  }
  function deactivate() {
    if (!active) return false;
    active = false; document.body.classList.remove('gh-home-v2');
    var current = cycle; cycle = null;
    if (current.controller) current.controller.abort();
    current.cleanups.reverse().forEach(function (fn) { try { fn(); } catch (error) {} });
    return true;
  }
  window.GHHomeV2 = {
    activate: activate,
    deactivate: deactivate,
    registerCleanup: cleanup,
    getSignal: function () { return cycle && cycle.controller ? cycle.controller.signal : null; },
    isActive: function () { return active; }
  };
  // Document metadata also applies when a deep link skips home activation.
  meta();
  window.addEventListener('gh:lang', meta);
  window.GH_LIVE_LANG = true;
}());
