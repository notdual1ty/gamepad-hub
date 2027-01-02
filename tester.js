// ===== ТЕСТЕР ГЕЙМПАДА И СТИКОВ (Gamepad API) — страница tester.html =====
// Раньше жил на главной во вкладке #tester (gamepad-tester.js); теперь отдельная страница. Vanilla ES5, без зависимостей.
(function() {
  var active = true;   // страница целиком посвящена тестеру: цикл опроса работает всегда (rAF сам засыпает в фоновой вкладке)
  var sel = -1;
  var raf = 0;

  // ---------- Тестер ----------
  var $ = function(id) { return document.getElementById(id); };
  var slotsEl = $('gt-slots'), waitEl = $('gt-wait'), gridEl = $('gt-grid');
  var btnsEl = $('gt-btns'), statusEl = $('gt-status'), nameEl = $('gt-name');
  var circBtn = $('gt-circ'), circ = false;
  var cells = [];
  var vibTimer = 0;

  for (var i = 0; i <= 16; i++) {
    var d = document.createElement('div');
    d.className = 'gt-b';
    d.innerHTML = 'B' + i + '<i>0.00</i>';
    btnsEl.appendChild(d);
    cells.push({ el: d, val: d.firstElementChild, svg: $('s-b' + i), last: -1 });
  }

  function tr(ru, us) { return window.GH_LANG === 'en' ? us : ru; }
  function pads() {
    try { return navigator.getGamepads ? navigator.getGamepads() || [] : []; }
    catch (e) { return []; }
  }
  var customModel = '';
  try { customModel = localStorage.getItem('gt-custom-model') || ''; } catch (e) {}
  function displayName(gp) { return customModel || shortName(gp.id); }
  var MODELS = ['Flydigi Apex 4', 'Flydigi Apex 5', 'Flydigi Vader 4 Pro', 'GameSir Cyclone 2', '8BitDo Ultimate 2C', 'DualSense', 'Xbox Elite 2'];
  function ensureModelInput() {
    if ($('gt-model-input')) return;
    var host = $('gt-model'), dl = document.createElement('datalist'), inp = document.createElement('input'), i;
    dl.id = 'gt-model-list';
    for (i = 0; i < MODELS.length; i++) { var o = document.createElement('option'); o.value = MODELS[i]; dl.appendChild(o); }
    inp.id = 'gt-model-input'; inp.type = 'text'; inp.maxLength = 60; inp.value = customModel;
    inp.setAttribute('list', 'gt-model-list'); inp.placeholder = window.GH_LANG === 'en' ? 'Your model (optional)' : 'Ваша модель (необязательно)';
    inp.style.cssText = 'margin-top:6px;width:100%;max-width:280px;padding:4px 8px;font:inherit;font-size:13px;border:1px solid #475569;border-radius:6px;background:transparent;color:inherit';
    inp.addEventListener('input', function() {
      customModel = inp.value.trim();
      try { localStorage.setItem('gt-custom-model', customModel); } catch (e) {}
    });
    host.parentNode.insertBefore(dl, host.nextSibling); host.parentNode.insertBefore(inp, dl.nextSibling);
  }
  function shortName(id) { return id.replace(/\s*\(.*$/, '').slice(0, 40); }

  var slotKey = '';
  function renderSlots(list) {
    var key = sel + '|' + customModel + '|';
    for (var i = 0; i < 4; i++) key += (list[i] ? list[i].id : '-') + '|';
    if (key === slotKey) return;
    slotKey = key;
    slotsEl.innerHTML = '';
    for (var j = 0; j < 4; j++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'gt-slot' + (list[j] ? ' on' : '') + (j === sel ? ' sel' : '');
      b.textContent = (j + 1) + ': ' + (list[j] ? (j === sel ? displayName(list[j]) : shortName(list[j].id)) : tr('Не подключён', 'Not connected'));
      b.disabled = !list[j];
      b.setAttribute('aria-pressed', String(j === sel));
      if (list[j]) (function(n) { b.onclick = function() { if (sel !== n) { stopVib(); sel = n; identity = null; } }; })(j);
      slotsEl.appendChild(b);
    }
  }

  var AVG_ERR = window.GH_LANG === 'en' ? 'Average error: ' : 'Средняя ошибка: ';   // canvas и innerHTML i18n-словарь не переводит
  // Общий рендер графика стика (экран и скриншот): секторная заливка по 360 бинам, контур траектории, центр, Avg Error
  function drawPlot(c, cx, cy, r, x, y, s, showCirc, err, dot) {
    c.lineWidth = 1; c.strokeStyle = 'rgba(148,163,184,.28)';
    c.beginPath(); c.moveTo(cx, cy - r - 6); c.lineTo(cx, cy + r + 6); c.moveTo(cx - r - 6, cy); c.lineTo(cx + r + 6, cy); c.stroke();
    if (showCirc) {
      var i, a0, e, rb, step = Math.PI / 180;
      for (i = 0; i < 360; i++) {
        if (!(s[i] > 0)) continue;
        a0 = i * step - Math.PI; rb = Math.min(s[i], 1.2); e = Math.abs(1 - s[i]);
        c.fillStyle = 'rgba(56,189,248,' + (0.18 + Math.min(e / 0.12, 1) * 0.22) + ')';
        c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, rb * r, a0, a0 + step + 0.004); c.closePath(); c.fill();
      }
      c.strokeStyle = 'rgba(241,245,249,.85)'; c.lineWidth = 1.5; c.beginPath();
      var started = false;
      for (i = 0; i < 360; i++) {
        if (!(s[i] > 0)) { started = false; continue; }
        var an = (i + 0.5) * step - Math.PI, rr = Math.min(s[i], 1.2) * r, px = cx + Math.cos(an) * rr, py = cy + Math.sin(an) * rr;
        if (started) c.lineTo(px, py); else { c.moveTo(px, py); started = true; }
      }
      c.stroke();
    }
    c.strokeStyle = '#64748B'; c.lineWidth = 1.5; c.setLineDash([4, 4]);
    c.beginPath(); c.arc(cx, cy, r, 0, 6.2832); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#94A3B8'; c.beginPath(); c.arc(cx, cy, 2.5, 0, 6.2832); c.fill();
    if (showCirc && err >= 0) {
      var tx = AVG_ERR + (err * 100).toFixed(1) + '%', fs = Math.max(11, Math.round(r / 9));
      c.font = 'bold ' + fs + 'px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      var tw = c.measureText(tx).width + 14, th = fs + 8, ty = cy + r * 0.55;
      c.fillStyle = 'rgba(11,18,32,.72)'; c.fillRect(cx - tw / 2, ty - th / 2, tw, th);
      c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = 3;
      c.fillStyle = '#38BDF8'; c.fillText(tx, cx, ty);
      c.shadowBlur = 0; c.shadowColor = 'transparent';
    }
    if (dot) { c.fillStyle = '#3B82F6'; c.beginPath(); c.arc(cx + x * r, cy + y * r, Math.max(6, r / 13), 0, 6.2832); c.fill(); }
  }
  function drawStick(canvas, x, y, s, err, showCirc) {
    var c = canvas.getContext('2d'), w = canvas.width, h = w / 2;
    c.clearRect(0, 0, w, w);
    drawPlot(c, h, h, h - 12, x, y, s, showCirc, err, true);
  }

  // ---------- Модель устройства ----------
  var VENDORS = { '045e': 'Microsoft', '054c': 'Sony', '057e': 'Nintendo', '046d': 'Logitech', '2dc8': '8BitDo', '28de': 'Valve', '0f0d': 'Hori',
    '0e6f': 'PDP', '1532': 'Razer', '37d7': 'Flydigi', '20d6': 'PowerA', '044f': 'Thrustmaster', '1038': 'SteelSeries', '2563': 'ShanWan', '0079': 'DragonRise' };
  var BRAND_RE = [[/microsoft/i, 'Microsoft (Xbox)'], [/dualsense|dualshock|playstation|\bps[345]\b/i, 'Sony'], [/nintendo|joy-?con/i, 'Nintendo'],
    [/8bitdo/i, '8BitDo'], [/flydigi|apex|vader/i, 'Flydigi'], [/razer|wolverine|kishi/i, 'Razer'], [/logitech|f310|f710/i, 'Logitech'], [/steam/i, 'Valve'], [/gamesir/i, 'GameSir'], [/hori/i, 'Hori'], [/powera/i, 'PowerA']];
  function parseId(id) {
    var vid = '', pid = '', m = /Vendor:\s*([0-9a-f]{4})\s+Product:\s*([0-9a-f]{4})/i.exec(id) || /^([0-9a-f]{4})-([0-9a-f]{4})-/i.exec(id);
    if (m) { vid = m[1].toLowerCase(); pid = m[2].toLowerCase(); }
    var name = id.replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i, '').replace(/\s*\(.*$/, '').trim() || id;
    var brand = vid && VENDORS[vid] ? VENDORS[vid] : '';
    for (var i = 0; !brand && i < BRAND_RE.length; i++) if (BRAND_RE[i][0].test(id)) brand = BRAND_RE[i][1];
    return { vid: vid, pid: pid, name: name, brand: brand || '—', generic: !vid && /xinput/i.test(id) };
  }
  function esc(t) { return String(t).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function modelHtml(gp) {
    var p = parseId(gp.id), en = window.GH_LANG === 'en';
    return '<div><span>gamepad.id</span><b>' + esc(gp.id) + '</b>' + (p.brand !== '—' ? ' · ' + esc(p.brand) : '') +
      (p.vid ? ' · ' + p.vid + ':' + p.pid : '') +
      (p.generic ? ' · <i>' + (en ? 'generic XInput, VID/PID unavailable' : 'Общий профиль XInput, VID/PID недоступны') + '</i>' : '') + '</div>';
  }

  // Common readout for the live view and PNG.
  var buffers = [[], []], rest = [null, null];
  var names = [tr('Левый стик', 'Left stick'), tr('Правый стик', 'Right stick')];
  function resetRest() {
    buffers = [[], []];
    rest = [null, null];
  }
  function pct(n) { return (100 * n).toFixed(1) + '%'; }
  var returnBtn = $('gt-return'), returnPanel = $('gt-return-panel'), trial = null;
  var arrows = ['←', '→', '↑', '↓'];
  var moves = [tr('влево', 'left'), tr('вправо', 'right'), tr('вверх', 'up'), tr('вниз', 'down')];
  function returnLines() {
    var n = trial.stops.length;
    var lines = [trial.stops.map(function(stop, i) { return arrows[i] + ' ' + pct(stop.offset); }).join('   ')];
    if (n === 4) {
      var pair = trial.extremes.map(function(i) { return arrows[i]; });
      var suffix = trial.spread >= 0.0005 ? ' (' + pair.join(' / ') + ')' : '';
      lines.push(tr('Разброс возврата ', 'Return spread ') + pct(trial.spread) + suffix);
    }
    return lines;
  }
  function showReturn() {
    var n = trial ? trial.stops.length : 0;
    var running = trial && n < 4;
    returnBtn.textContent = running ? tr('Отменить тест', 'Cancel test') :
      (trial ? tr('Повторить возврат', 'Retest return') : tr('Возврат в центр', 'Center return'));
    returnBtn.setAttribute('aria-pressed', String(!!running));
    returnBtn.classList.toggle('on', !!running);
    returnPanel.hidden = !trial;
    if (!trial) { returnPanel.textContent = ''; return; }
    var side = trial.side === null ? tr('Любой стик', 'Either stick') : names[trial.side];
    var message = side + ' · ' + (running ? (n + 1) : 4) + '/4 · ';
    if (!running) {
      message += tr('Смещение после отпускания', 'Offset after release');
    } else if (trial.armed) {
      message += tr('Отпустите стик и не трогайте 2 секунды.', 'Release the stick and leave it alone for 2 seconds.');
    } else {
      message += arrows[n] + tr(' Отклоните стик ', ' Push the stick ') + moves[n] + tr(' до края.', ' to the rim.');
    }
    if (n) message += '\n' + returnLines().join('\n');
    if (!running) message += tr('\nРазброс — расстояние между двумя самыми далёкими точками возврата.', '\nSpread is the distance between the two resting points farthest apart.');
    returnPanel.textContent = message;
  }
  function clearReturn() {
    trial = null;
    showReturn();
  }
  returnBtn.onclick = function() {
    trial = trial && trial.stops.length < 4 ? null : GHStick.returnTest();
    showReturn();
  };

  function readings(i, point, result) {
    if (!point) return [tr('Нет стандартной пары осей', 'No standard axis pair')];
    var info = rest[i], lines = [];
    if (info) {
      lines.push(tr('Смещение ', 'Offset ') + pct(info.offset) + tr(' · шум ', ' · jitter ') + pct(info.jitter));
      lines.push(tr('Пик ', 'Peak ') + pct(info.peak) + tr(' · пробная зона ', ' · trial dead zone ') + info.suggestion + '%');
    } else if (!circ && (!trial || trial.stops.length === 4 || trial.side !== i)) {
      lines.push(tr('Отпустите стик на 2 секунды', 'Release the stick for 2 seconds'));
    }
    if (circ || result.count) {
      lines.push(tr('Охват ', 'Coverage ') + result.count + '/360°');
      if (result.error === null) {
        lines.push(circ ? tr('Медленно обведите край по кругу', 'Slowly trace the full rim') :
          tr('Круг неполный. Повторите тест', 'Incomplete circle. Try again'));
      } else {
        lines.push(AVG_ERR + pct(result.error));
        lines.push('X ' + pct(result.horizontal) + ' · Y ' + pct(result.vertical) + tr(' · диаг. ', ' · diag. ') + pct(result.diagonal));
      }
    }
    return lines;
  }

  // ---------- Скриншот (offscreen canvas → PNG) ----------
  function screenshot() {
    var gp = sel >= 0 ? pads()[sel] : null;
    if (!gp || gp.mapping !== 'standard') return;
    var W = 960, H = 696, cv = document.createElement('canvas'), c;
    cv.width = W; cv.height = H; c = cv.getContext('2d');
    c.fillStyle = '#0B1220'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#38BDF8'; c.fillRect(0, 0, W, 4);
    var p = parseId(gp.id), now = new Date();
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.fillStyle = '#F1F5F9'; c.font = 'bold 24px sans-serif'; c.fillText(customModel || shortName(gp.id), 32, 50);
    c.fillStyle = '#94A3B8'; c.font = '13px monospace';
    c.fillText(gp.id.length > 100 ? gp.id.slice(0, 99) + '…' : gp.id, 32, 74);
    c.fillText('index ' + gp.index + ' · mapping ' + (gp.mapping || 'none') + (p.vid ? ' · ' + p.vid + ':' + p.pid : '') + (p.generic ? tr(' · XInput (VID/PID недоступны)', ' · XInput (VID/PID unavailable)') : ''), 32, 94);
    c.textAlign = 'right'; c.fillText(now.toLocaleString(window.GH_LANG === 'en' ? 'en-GB' : 'ru-RU'), W - 32, 50);
    c.textAlign = 'left';
    for (var i = 0; i < 2; i++) {
      var cx = 262 + i * 450, point = GHStick.pair(gp, i), result = GHStick.circle(secs[i]);
      c.fillStyle = '#94A3B8'; c.font = '13px monospace'; c.textAlign = 'center'; c.fillText(names[i], cx, 118);
      if (point) drawPlot(c, cx, 250, 118, point.x, point.y, secs[i], true, -1, false);
      c.textAlign = 'left'; c.font = '14px monospace'; c.fillStyle = '#CBD5E1';
      var lines = readings(i, point, result);
      if (trial && trial.side === i && trial.stops.length === 4) {
        lines.push(tr('Возврат в центр', 'Center return'));
        lines = lines.concat(returnLines());
      }
      for (var k = 0; k < lines.length; k++) c.fillText(lines[k], cx - 210, 405 + k * 25, 410);
    }
    c.font = 'bold 16px monospace'; c.fillStyle = '#38BDF8';
    channels.forEach(function(ch, i) {
      var line = triggerNames[i] + ' ' + ch.current.textContent +
        tr('   Мин. ', '   Min ') + ch.low.textContent + tr('   Пик ', '   Peak ') + ch.high.textContent;
      c.fillText(line, 52 + i * 450, 628, 410);
    });
    c.fillStyle = '#475569'; c.font = '12px monospace'; c.textAlign = 'left'; c.fillText('gamepad-hub.ru/tester.html', 32, H - 20);
    var a2 = document.createElement('a');
    a2.download = 'gamepad-test-' + now.toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.png';
    if (cv.toBlob) cv.toBlob(function(b) { if (!b) return; a2.href = URL.createObjectURL(b); document.body.appendChild(a2); a2.click(); document.body.removeChild(a2); setTimeout(function() { URL.revokeObjectURL(a2.href); }, 2000); }, 'image/png');
    else { a2.href = cv.toDataURL('image/png'); a2.click(); }
  }

  function fmt(v) { return (v < 0 ? '' : '+') + v.toFixed(5); }

  // ---------- Скин Flydigi Apex 6: 8-позиционный D-pad, след стиков ----------
  var DIAG = [['ne', 12, 15], ['se', 13, 15], ['sw', 13, 14], ['nw', 12, 14]], diagEls = [];
  for (var di = 0; di < DIAG.length; di++) diagEls.push($('s-dd-' + DIAG[di][0]));
  function updateDpad(gp) {
    for (var k = 0; k < DIAG.length; k++) {
      var p1 = gp.buttons[DIAG[k][1]], p2 = gp.buttons[DIAG[k][2]];
      if (diagEls[k]) diagEls[k].classList.toggle('on', !!(p1 && p2 && p1.pressed && p2.pressed));
    }
  }
  var STICK_R = 7, TRAIL = 14, VEC_R = 20, EDGE_R = 23, EDGE_ON = 0.95, EDGE_HALF = Math.PI / 6;
  var svgTrail = [[], []], trailEls = [$('s-ltr'), $('s-rtr')], dotEls = [$('s-ldot'), $('s-rdot')], CTR = [[108, 106], [252, 188]];
  var vecEls = [$('s-lvec'), $('s-rvec')], edgeEls = [$('s-led'), $('s-red')];
  function updateTrail(n, x, y) {
    var t = svgTrail[n], el = trailEls[n], dot = dotEls[n];
    if (!el || !dot) return;
    var mag = Math.sqrt(x * x + y * y), k = mag > 1 ? 1 / mag : 1, cx = CTR[n][0], cy = CTR[n][1];
    var moved = mag > 0.1, px = cx + x * k * VEC_R, py = cy + y * k * VEC_R;
    var vec = vecEls[n], edge = edgeEls[n];
    if (vec) {
      vec.setAttribute('x2', px.toFixed(1)); vec.setAttribute('y2', py.toFixed(1));
      vec.style.opacity = moved ? 1 : 0;
    }
    if (edge) {
      if (mag >= EDGE_ON) {
        var an = Math.atan2(y, x), a1 = an - EDGE_HALF, a2 = an + EDGE_HALF;
        edge.setAttribute('d', 'M' + (cx + EDGE_R * Math.cos(a1)).toFixed(1) + ' ' + (cy + EDGE_R * Math.sin(a1)).toFixed(1) +
          'A' + EDGE_R + ' ' + EDGE_R + ' 0 0 1 ' + (cx + EDGE_R * Math.cos(a2)).toFixed(1) + ' ' + (cy + EDGE_R * Math.sin(a2)).toFixed(1));
        edge.style.opacity = 1;
      } else { edge.style.opacity = 0; }
    }
    if (moved) { t.push([px, py]); if (t.length > TRAIL) t.shift(); } else if (t.length) t.shift();
    var pts = '';
    for (var i = 0; i < t.length; i++) pts += t[i][0].toFixed(1) + ',' + t[i][1].toFixed(1) + ' ';
    el.setAttribute('points', pts);
    dot.setAttribute('cx', px); dot.setAttribute('cy', py);
    dot.style.opacity = moved ? 1 : 0;
  }

  // 360 секторов по 1°: максимальный радиус отклонения в каждом
  var secs = [new Float32Array(360), new Float32Array(360)];
  var identity = null, diagKey = '', circles = [], bars = document.querySelectorAll('.gt-abar i');
  var caps = document.querySelectorAll('.gt-sticks .gt-cap');
  function resetAll() {
    resetRest();
    clearReturn();
    for (var i = 0; i < 2; i++) {
      secs[i].fill(0);
      circles[i] = GHStick.circle(secs[i]);
      svgTrail[i].length = 0;
    }
  }
  function setCirc(on) {
    circ = on;
    circBtn.classList.toggle('on', on);
    circBtn.setAttribute('aria-pressed', String(on));
    circBtn.textContent = on ? tr('Остановить', 'Stop') : tr('Тест круга', 'Test circularity');
    returnBtn.disabled = $('gt-reset').disabled = on || circBtn.disabled;
    if (on) resetAll();
  }

  function axRow(label, v) {
    if (v === null) return '<div class="gt-ax">' + label + ': —</div>';
    return '<div class="gt-ax">' + label + ': ' + fmt(v) + '</div>';
  }

  var triggerPanel = $('gt-triggers'), triggerReset = $('gt-trigger-reset');
  var channels = [], triggerNames = ['LT', 'RT'];
  $('gt-trigger-title').textContent = tr('Ход курков', 'Trigger travel');
  $('gt-trigger-time').textContent = tr('График за 4 с', '4 s trace');
  $('gt-trigger-help').textContent = tr(
    'Плавно нажмите курки до упора и отпустите. Проверьте возврат к 0%. Минимум и пик сохраняются до сброса.',
    'Squeeze both triggers fully, then release. Check for a return to 0%. Min and peak are kept until reset.');
  triggerReset.textContent = tr('Сбросить', 'Reset');
  triggerReset.setAttribute('aria-label', tr('Сбросить графики и диапазоны курков', 'Reset trigger traces and ranges'));
  triggerNames.forEach(function(name, i) {
    var box = document.createElement('div'), id = name.toLowerCase();
    box.className = 'gt-channel';
    box.innerHTML = '<div><strong>' + name + '</strong><b>—</b></div>' +
      '<canvas width="600" height="100" aria-hidden="true"></canvas>' +
      '<div><span>' + tr('Мин. ', 'Min ') + '<em>—</em></span><span>' +
      tr('Пик ', 'Peak ') + '<em>—</em></span></div>';
    $('gt-traces').appendChild(box);
    var values = box.querySelectorAll('em');
    var current = box.querySelector('b');
    current.setAttribute('aria-label', name);
    current.setAttribute('aria-valuemin', '0');
    current.setAttribute('aria-valuemax', '100');
    channels.push({
      state: GHTrigger.channel(), canvas: box.querySelector('canvas'), nextDraw: 0,
      current: current, low: values[0], high: values[1],
      fill: $('s-b' + (i+6) + 'f'), paddle: $('s-' + id + '-paddle'),
      readout: $('s-' + id + '-pct'), label: $('gt-' + id + '-live')
    });
  });
  function resetTriggers() {
    channels.forEach(function(ch) {
      ch.state = GHTrigger.channel();
      ch.nextDraw = 0;
      ch.previous = undefined;
    });
  }
  triggerReset.onclick = resetTriggers;

  function trace(ch, now) {
    var c = ch.canvas.getContext('2d'), state = ch.state;
    if (!c) return;
    var w = ch.canvas.width, h = ch.canvas.height, margin = 7;
    c.clearRect(0, 0, w, h);
    if (state.value === null) return;
    var bottom = h - margin, span = h - 2*margin;
    c.strokeStyle = '#475565';
    c.lineWidth = 2;
    c.beginPath();
    for (var level = 0; level <= 1; level += 0.5) {
      var y = bottom - level * span;
      c.moveTo(0, y); c.lineTo(w, y);
    }
    c.stroke();
    c.beginPath();
    state.history.forEach(function(sample) {
      var x = (w - margin) * (1 - (now - sample.time) / GHTrigger.windowMs);
      c.lineTo(x, bottom - sample.value * span);
    });
    c.lineWidth = 4;
    c.strokeStyle = c.fillStyle = '#38bdf8';
    c.stroke();
    c.beginPath();
    c.arc(w - margin, bottom - state.value * span, 6, 0, 2*Math.PI);
    c.fill();
  }
  function updateTriggers(standard, now) {
    var available = false;
    channels.forEach(function(ch, i) {
      var cell = cells[i+6], value = standard ? cell.last : null;
      var state = ch.state;
      GHTrigger.update(state, value, now);
      if (state.value !== null) available = true;
      if (ch.previous !== state.value) {
        ch.previous = state.value;
        if (!Number.isFinite(ch.nextDraw) || state.value === null) ch.nextDraw = 0;
        var text = GHTrigger.percent(state.value);
        var name = triggerNames[i], travel = state.value || 0;
        ch.current.textContent = ch.readout.textContent = text;
        if (state.value === null) {
          ch.current.removeAttribute('role');
          ch.current.removeAttribute('aria-valuenow');
          ch.current.removeAttribute('aria-valuetext');
        } else {
          ch.current.setAttribute('role', 'meter');
          ch.current.setAttribute('aria-valuenow', String(state.value * 100));
          ch.current.setAttribute('aria-valuetext', text);
        }
        ch.low.textContent = GHTrigger.percent(state.min);
        ch.high.textContent = GHTrigger.percent(state.max);
        ch.label.textContent = name + ' ' + text;
        ch.fill.setAttribute('y', 34 - travel*32);
        ch.fill.setAttribute('height', travel*32);
        ch.paddle.setAttribute('transform', 'translate(0 ' + (4*travel) + ')');
        if (standard) {
          cell.val.textContent = text;
          cell.el.classList.toggle('on', travel > 0);
        }
      }
      if (now >= ch.nextDraw) {
        trace(ch, now);
        ch.nextDraw = state.value === null || now - state.changed > GHTrigger.windowMs + 50 ?
          Infinity : now + 32;
      }
    });
    triggerReset.disabled = !available;
  }

  // Three.js is optional. The existing input loop owns both views.
  var skin = $('gt-skin'), canvas3d = $('gt-3d'), viewStatus = $('gt-view-status');
  var viewBtns = document.querySelectorAll('#gt-views button');
  var mode = 'flat', model = null, loading = null, yaw = 0, drag = null;
  var livePoints = [null, null];
  function drawModel() {
    if (!model || mode === 'flat' || gridEl.classList.contains('raw')) return;
    try { model.draw(mode, yaw, livePoints, cells, channels); }
    catch (e) { fallback(); }
  }
  function selectView(next) {
    mode = next;
    yaw = next === 'front' ? -0.15 : 0;
    drag = null;
    skin.classList.toggle('is-3d', next !== 'flat');
    viewBtns.forEach(function(btn) {
      btn.setAttribute('aria-pressed',String(btn.dataset.view === next));
    });
    viewStatus.textContent = next === 'flat' ? '' :
      tr('Типовая модель · Поворот перетаскиванием или клавишами ← →', 'Generic layout · Drag or press ← → to rotate');
    drawModel();
  }
  function fallback() {
    selectView('flat');
    if (model) model.dispose();
    model = null;
    loading = null;
    viewStatus.textContent = tr('3D недоступно. Работает обычная схема.', '3D unavailable. The diagram is still active.');
  }
  $('gt-views').setAttribute('aria-label',tr('Вид геймпада','Controller view'));
  viewBtns[0].textContent = tr('Схема','Diagram');
  viewBtns[2].textContent = tr('Курки','Triggers');
  canvas3d.setAttribute('aria-label',tr('Модель геймпада. Стрелки поворачивают, Home возвращает исходный вид.', 'Controller model. Rotate with arrow keys, Home resets the view.'));
  var requested = 'flat';
  async function loadController() {
    var module = await import('./js/tester-controller.mjs?v=2');
    return module.createController(canvas3d, fallback);
  }
  viewBtns.forEach(function(btn) {
    btn.onclick = async function() {
      requested = btn.dataset.view;
      if (requested === 'flat' || model) return selectView(requested);
      viewStatus.textContent = tr('Загрузка модели…','Loading model…');
      if (loading) return;
      try {
        loading = loadController();
        model = await loading;
        selectView(requested);
      } catch (e) {
        if (requested !== 'flat') fallback();
        else loading = null;
      }
    };
  });
  function rotate(value) {
    yaw = Math.max(-0.88, Math.min(0.88, value));
    drawModel();
  }
  canvas3d.onpointerdown = function(e) {
    if (!e.isPrimary || e.button !== 0) return;
    canvas3d.setPointerCapture(e.pointerId);
    drag = {x:e.clientX, start:yaw, id:e.pointerId};
  };
  canvas3d.onpointermove = function(e) {
    if (drag && drag.id === e.pointerId) rotate(drag.start + (e.clientX - drag.x)*3/canvas3d.clientWidth);
  };
  canvas3d.onlostpointercapture = function() { drag = null; };
  canvas3d.onkeydown = function(e) {
    if (e.key === 'Home') rotate(0);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') rotate(yaw + (e.key === 'ArrowLeft' ? -0.15 : 0.15));
    else return;
    e.preventDefault();
  };

  function loop() {
    if (!active || raf) return;
    raf = requestAnimationFrame(function() { raf = 0; frame(); loop(); });
  }

  function frame() {
    var list = pads();
    if (sel < 0 || !list[sel]) {
      sel = -1;
      for (var i = 0; i < 4; i++) if (list[i]) { sel = i; break; }
    }
    renderSlots(list);
    var gp = sel >= 0 ? list[sel] : null;
    var standard = gp && gp.mapping === 'standard';
    var points = [GHStick.pair(gp, 0), GHStick.pair(gp, 1)];
    var id = gp ? [sel, gp.id, gp.mapping, !!points[0], !!points[1]].join('|') : 'idle';
    if (identity !== id) {
      identity = id;
      if (vibTimer) stopVib();
      resetAll();
      resetTriggers();
      triggerPanel.hidden = !standard;
      channels.forEach(function(ch,i) {
        var cell = cells[6+i];
        cell.el.firstChild.nodeValue = standard ? triggerNames[i] + ' B' + (6+i) : 'B' + (6+i);
        cell.el.classList.toggle('gt-analog',!!standard);
      });
      waitEl.hidden = !!gp;
      $('gt-left').hidden = !gp;
      gridEl.classList.toggle('idle', !gp);
      gridEl.classList.toggle('raw', !!gp && !standard);
      var bar = $('gp-status');
      bar.classList.toggle('on', !!gp);
      bar.innerHTML = '<span class="gp-dot"></span><span>' + (gp ?
        tr('Геймпад ', 'Controller ') + (sel + 1) + ' · ' + esc(gp.id) :
        tr('Геймпад не подключён', 'No controller connected')) + '</span>';
      if (gp) {
        document.querySelector('.gt-title span').textContent = standard ?
          tr('Стандартная раскладка', 'Standard layout') : tr('Назначения неизвестны', 'Unknown layout');
        statusEl.textContent = standard ? tr('Осей ', 'Axes ') + gp.axes.length + tr(' · кнопок ', ' · buttons ') + gp.buttons.length +
          tr(' · вибрация ', ' · vibration ') + (gp.vibrationActuator && gp.vibrationActuator.playEffect ?
            tr('доступна', 'available') : tr('недоступна', 'unavailable')) :
          tr('Показаны исходные значения. Назначения стиков и кнопок неизвестны.', 'Raw values only. Stick and button assignments are unknown.');
        $('gt-model').innerHTML = modelHtml(gp);
        ensureModelInput();
      }
      circBtn.disabled = $('gt-shot').disabled = !points[0] && !points[1];
      $('gt-vib1').disabled = $('gt-vibinf').disabled = !(gp && gp.vibrationActuator && gp.vibrationActuator.playEffect);
      setCirc(false);
      caps[0].textContent = standard ? names[0] : '0 / 1';
      caps[1].textContent = standard ? names[1] : '2 / 3';
      cells.forEach(function(cell) { cell.last = -1; });
    } else if (!gp) {
      if (mode !== 'flat') drawModel();
      return;
    }
    if (gp && nameEl.textContent !== displayName(gp)) nameEl.textContent = displayName(gp);

    var buttons = gp ? gp.buttons : [];
    for (var n = 0; n < cells.length; n++) {
      var b = buttons[n], cell = cells[n];
      var v = b && Number.isFinite(b.value) && b.value >= 0 && b.value <= 1 ? b.value : null;
      var on = !!(b && (b.pressed || v > 0.5));
      if (cell.last === v && cell.pressed === on) continue;
      cell.last = v;
      cell.pressed = on;
      if (standard && (n === 6 || n === 7)) continue;
      cell.val.textContent = v === null ? '—' : v.toFixed(2);
      cell.el.classList.toggle('on', on);
      if (cell.svg) cell.svg.classList.toggle('on', !!standard && on);
    }
    var now = performance.now(), dh = '';
    updateTriggers(standard, now);
    livePoints = points;
    if (mode !== 'flat') drawModel();
    updateDpad(standard ? gp : { buttons: [] });
    for (i = 0; i < 2; i++) {
      var point = points[i], canvas = $(i ? 'gt-rc' : 'gt-lc');
      if (circ && point) {
        GHStick.sector(secs[i], point);
        circles[i] = GHStick.circle(secs[i]);
      } else if (!circ) rest[i] = GHStick.sample(buffers[i], point, now);
      var result = circles[i], axes = $(i ? 'gt-rv' : 'gt-lv'), html = '';
      for (var j = 2 * i; j < 2 * i + 2; j++) {
        var val = gp ? gp.axes[j] : null;
        if (!Number.isFinite(val) || Math.abs(val) > 1) val = null;
        html += axRow(tr('Ось ', 'Axis ') + j, val);
        if (bars[j] && bars[j]._value !== val) {
          bars[j]._value = val;
          bars[j].style.left = (val < 0 ? 50 + val * 50 : 50) + '%';
          bars[j].style.width = (val === null ? 0 : Math.abs(val) * 50) + '%';
        }
      }
      if (axes._html !== html) { axes._html = html; axes.innerHTML = html; }
      dh += '<div class="gt-d"><strong>' + names[i] + '</strong><div>' + readings(i, point, result).join('<br>') + '</div></div>';
      var x = point ? point.x : 0, y = point ? point.y : 0;
      canvas.hidden = !point;
      if (point) drawStick(canvas, x, y, secs[i], result.error === null ? -1 : result.error, circ || result.count > 0);
      $(i ? 's-rs' : 's-ls').setAttribute('transform', 'translate(' + (x * STICK_R) + ' ' + (y * STICK_R) + ')');
      updateTrail(i, x, y);
    }
    if (trial && trial.stops.length < 4) {
      var armed = trial.armed, count = trial.stops.length;
      GHStick.advanceReturn(trial, points, rest, now);
      if (armed !== trial.armed || count !== trial.stops.length) showReturn();
    }
    if (dh !== diagKey) { diagKey = dh; $('gt-diag').innerHTML = dh; }
  }

  $('gt-reset').onclick = function() { resetRest(); clearReturn(); };
  circBtn.onclick = function() { setCirc(!circ); };
  $('gt-shot').onclick = screenshot;

  // ---------- Вибрация ----------
  function actuator() {
    var gp = sel >= 0 ? pads()[sel] : null;
    return gp && gp.vibrationActuator;
  }
  function rumble(ms) {
    var act = actuator();
    if (!act || !act.playEffect) return false;
    act.playEffect('dual-rumble', { duration: ms, strongMagnitude: 1, weakMagnitude: 1 }).catch(function() {});
    return true;
  }
  function stopVib() {
    clearInterval(vibTimer); vibTimer = 0;
    $('gt-vibinf').classList.remove('on');
    var act = actuator();
    if (act && act.reset) Promise.resolve(act.reset()).catch(function() {});
  }
  $('gt-vib1').onclick = function() { stopVib(); rumble(1000); };
  $('gt-vibinf').onclick = function() {
    if (vibTimer) return stopVib();
    if (!rumble(2000)) return;
    $('gt-vibinf').classList.add('on');
    vibTimer = setInterval(function() { rumble(2000); }, 1800);
  };

  window.addEventListener('gamepaddisconnected', function(event) { if (event.gamepad.index === sel) { stopVib(); identity = null; } slotKey = ''; });
  window.addEventListener('gamepadconnected', function() { slotKey = ''; });

  window.addEventListener('pagehide', stopVib);
  loop();
})();
