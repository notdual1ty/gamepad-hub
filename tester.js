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

  function pads() {
    var l = navigator.getGamepads ? navigator.getGamepads() : [];
    return l || [];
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
      b.textContent = (j + 1) + ': ' + (list[j] ? (j === sel ? displayName(list[j]) : shortName(list[j].id)) : 'None detected');
      if (list[j]) (function(n) { b.onclick = function() { sel = n; resetAll(); }; })(j);
      slotsEl.appendChild(b);
    }
  }

  var AVG_ERR = window.GH_LANG === 'en' ? 'Average error: ' : 'Средняя ошибка: ';   // canvas и innerHTML i18n-словарь не переводит
  var C_OK = '#16A34A', C_WARN = '#D97706', C_BAD = '#DC2626';
  function errColor(e) { return e <= 0.03 ? C_OK : (e <= 0.08 ? C_WARN : C_BAD); }

  // Общий рендер графика стика (экран и скриншот): секторная заливка по 360 бинам, контур траектории, центр, Avg Error
  function drawPlot(c, cx, cy, r, x, y, s, showCirc, err, dot) {
    c.lineWidth = 1; c.strokeStyle = 'rgba(148,163,184,.28)';
    c.beginPath(); c.moveTo(cx, cy - r - 6); c.lineTo(cx, cy + r + 6); c.moveTo(cx - r - 6, cy); c.lineTo(cx + r + 6, cy); c.stroke();
    if (showCirc) {
      var i, a0, e, rb, step = Math.PI / 180;
      for (i = 0; i < 360; i++) {
        if (!(s[i] > 0)) continue;
        a0 = i * step - Math.PI; rb = Math.min(s[i], 1.2); e = Math.abs(1 - s[i]);
        c.fillStyle = 'hsla(' + Math.round(140 - Math.min(e / 0.12, 1) * 140) + ',85%,55%,' + (0.18 + Math.min(e / 0.12, 1) * 0.22).toFixed(2) + ')';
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
      c.fillStyle = errColor(err); c.fillText(tx, cx, ty);
      c.shadowBlur = 0; c.shadowColor = 'transparent';
    }
    if (dot) { c.fillStyle = '#3B82F6'; c.beginPath(); c.arc(cx + x * r, cy + y * r, Math.max(6, r / 13), 0, 6.2832); c.fill(); }
  }
  function drawStick(canvas, x, y, s, err) {
    var c = canvas.getContext('2d'), w = canvas.width, h = w / 2;
    c.clearRect(0, 0, w, w);
    drawPlot(c, h, h, h - 12, x, y, s, circ, err, true);
  }

  // ---------- Модель устройства ----------
  var VENDORS = { '045e': 'Microsoft', '054c': 'Sony', '057e': 'Nintendo', '046d': 'Logitech', '2dc8': '8BitDo', '28de': 'Valve', '0f0d': 'Hori',
    '0e6f': 'PDP', '1532': 'Razer', '37d7': 'Flydigi', '20d6': 'PowerA', '044f': 'Thrustmaster', '1038': 'SteelSeries', '2563': 'ShanWan', '0079': 'DragonRise' };
  var BRAND_RE = [[/xbox|xinput/i, 'Microsoft (Xbox)'], [/dualsense|dualshock|wireless controller|playstation|\bps[345]\b/i, 'Sony'], [/pro controller|joy-?con|switch/i, 'Nintendo'],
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
    return '<div><span>gamepad.id</span><b>' + esc(gp.id) + '</b> · ' + esc(p.brand !== '—' ? p.brand + ' · ' + p.name : p.name) +
      (p.vid ? ' · ' + p.vid + ':' + p.pid : '') +
      (p.generic ? ' · <i>' + (en ? 'generic XInput, VID/PID unavailable' : 'generic XInput, VID/PID недоступны') + '</i>' : '') + '</div>';
  }

  // ---------- Покой (дрифт/шум) и форма круга ----------
  // Скользящее окно покоя ~1.8 с; результат обновляется непрерывно, сбрасывается кликом по блоку диагностики или при сильном отклонении
  var REST_WIN = 1800, REST_MIN = 1500, REST_BIG = 0.3, REST_SPAN = 0.08;
  var rest = [{}, {}];
  function resetRest() { for (var i = 0; i < 2; i++) rest[i] = { buf: [], info: null }; }
  function sampleRest(i, x, y) {
    var q = rest[i], r = Math.sqrt(x * x + y * y), t = performance.now(), b = q.buf, k;
    if (circ || r > REST_BIG) { b.length = 0; q.info = null; return; }
    b.push({ t: t, x: x, y: y });
    while (b.length && b[0].t < t - REST_WIN) b.shift();
    if (b.length < 20 || t - b[0].t < REST_MIN) { q.info = null; return; }
    var sx = 0, sy = 0, mnx = 9, mxx = -9, mny = 9, mxy = -9, mr = 0, s;
    for (k = 0; k < b.length; k++) {
      s = b[k]; sx += s.x; sy += s.y;
      if (s.x < mnx) mnx = s.x; if (s.x > mxx) mxx = s.x; if (s.y < mny) mny = s.y; if (s.y > mxy) mxy = s.y;
      var rr = Math.sqrt(s.x * s.x + s.y * s.y); if (rr > mr) mr = rr;
    }
    if (mxx - mnx > REST_SPAN || mxy - mny > REST_SPAN) { q.info = null; return; }   // стик двигают — не покой
    var drift = Math.sqrt(sx * sx + sy * sy) / b.length, recPct = Math.ceil(mr * 100 * 1.2);
    q.info = { drift: drift, noise: mr, rec: Math.min(recPct, 50) / 100, recPct: recPct, lvl: mr < 0.03 ? 0 : (mr < 0.08 ? 1 : 2) };
  }
  function restInfo(i) { return rest[i].info; }
  function shapeInfo(s) {
    var n = 0, sum = 0, i, mn = 9, mx = 0, clip = 0, k;
    for (i = 0; i < 360; i++) if (s[i] > 0) {
      n++; sum += s[i]; if (s[i] < mn) mn = s[i]; if (s[i] > mx) mx = s[i];
    }
    for (i = 0; i < 360; i++) if (s[i] > 0 && mx >= 0.98 && s[i] >= mx - 0.004) clip++;
    if (n < 60) return { n: n, ok: false };
    var prelim = n < 270, en = window.GH_LANG === 'en';
    var mean = sum / n, v = 0;
    for (i = 0; i < 360; i++) if (s[i] > 0) v += (s[i] - mean) * (s[i] - mean);
    var sd = Math.sqrt(v / n);
    function avg(list) { var t = 0, c = 0; for (var j = 0; j < list.length; j++) { var b = s[list[j]]; if (b > 0) { t += b; c++; } } return c ? t / c : 0; }
    function range(c0) { var o = []; for (var d = -8; d <= 8; d++) o.push(((c0 + d) % 360 + 360) % 360); return o; }
    // бины: 0 = -180° (влево), 90 = вверх, 180 = вправо, 270 = вниз
    var ax = (avg(range(0)) + avg(range(180))) / 2, ay = (avg(range(90)) + avg(range(270))) / 2;
    var diag = (avg(range(45)) + avg(range(135)) + avg(range(225)) + avg(range(315))) / 4, axis = (ax + ay) / 2;
    if (!(diag > 0 && ax > 0 && ay > 0)) return { n: n, ok: false, corners: true };
    var ratio = diag / axis, kind, cls = 0, hint = '', sq = false, ae = avgErr(s);
    if (ratio > 1.10) { kind = 'Квадрат (сырой / square)'; cls = 2; sq = true; }
    else if (ratio < 0.90) { kind = 'Срезанные углы / ромб'; cls = 2; }
    else if (Math.abs(ax - ay) / Math.max(ax, ay) > 0.06) { kind = 'Овал (' + (ax > ay ? 'шире по X' : 'выше по Y') + ')'; cls = 2; }
    else if (sd < 0.025 && ae >= 0 && ae < 0.025) { kind = 'Идеальный круг'; cls = 1; hint = en ? 'possible radial (circular) clamp' : 'возможен radial/circular clamp'; }
    else kind = 'Круг (нормальный)';
    if (prelim) kind += ' — предварительно';
    return { n: n, ok: true, prelim: prelim, kind: kind, cls: cls, sd: sd, mean: mean, hint: hint, dz: cls === 1 ? (en ? 'Dead zone: radial (by vector length)' : 'Мёртвая зона: радиальная (по длине вектора)') : sq ? (en ? 'Dead zone: axial (per axis)' : 'Мёртвая зона: осевая (по каждой оси)') : '' };
  }
  var LVL = ['#16A34A', '#D97706', '#DC2626'];
  function stickDiag(name, i, e) {
    var ri = restInfo(i), sh = shapeInfo(secs[i]), h = '<div class="gt-d"><strong>' + name + '</strong><div class="gt-r">';
    h += ri ? 'Покой: дрифт <b>' + (ri.drift * 100).toFixed(1) + '%</b>, шум до <b style="color:' + LVL[ri.lvl] + '">' + (ri.noise * 100).toFixed(1) + '%</b> → мёртвая зона <b>' + (ri.recPct < 1 ? '&lt; 1% / норма' : '≥ ' + ri.recPct + '%') + '</b>'
      : 'Покой: отпустите стик на ~2 сек (стик в покое — замер идёт)';
    h += '</div><div class="gt-r">Форма: ' + (!circ && !sh.n ? 'нажмите Test Circularity и обведите стик по краю' : sh.ok ? '<b style="color:' + LVL[sh.cls] + '">' + sh.kind + '</b> (σ ' + (sh.sd * 100).toFixed(1) + '%)' + (sh.hint ? '<br>' + sh.hint : '') + '<br>' + (sh.dz || (ri ? '' : 'В процессе замера покоя...')) : (sh.corners ? 'недостаточно данных (нет углов)' : 'недостаточно данных — обведите круг (' + sh.n + '/60 секторов)'));
    return h + '</div></div>';
  }
  function verdict(i, e) {
    var ri = restInfo(i), sh = shapeInfo(secs[i]), lvl = 0, parts = [];
    if (ri) { lvl = Math.max(lvl, ri.lvl); parts.push(ri.lvl === 0 ? 'дрифта нет' : ri.lvl === 1 ? 'лёгкий дрифт' : 'сильный дрифт'); }
    if (e >= 0) { var el = e <= 0.03 ? 0 : (e <= 0.08 ? 1 : 2); lvl = Math.max(lvl, el); parts.push('ошибка круга ' + (e * 100).toFixed(1) + '%'); }
    if (sh.ok) { lvl = Math.max(lvl, sh.cls === 1 ? 0 : sh.cls); parts.push(sh.kind); }
    return { lvl: lvl, text: parts.length ? parts.join('; ') : 'недостаточно данных' };
  }

  // ---------- Скриншот (offscreen canvas → PNG) ----------
  function screenshot() {
    var gp = sel >= 0 ? pads()[sel] : null;
    if (!gp) return;
    var W = 960, H = 620, cv = document.createElement('canvas'), c;
    cv.width = W; cv.height = H; c = cv.getContext('2d');
    c.fillStyle = '#0B1220'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#38BDF8'; c.fillRect(0, 0, W, 4);
    var p = parseId(gp.id), now = new Date();
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.fillStyle = '#F1F5F9'; c.font = 'bold 24px sans-serif'; c.fillText(customModel || shortName(gp.id), 32, 50);
    c.fillStyle = '#94A3B8'; c.font = '13px monospace';
    c.fillText(gp.id.length > 100 ? gp.id.slice(0, 99) + '…' : gp.id, 32, 74);
    c.fillText('index ' + gp.index + ' · mapping ' + (gp.mapping || 'none') + (p.vid ? ' · ' + p.vid + ':' + p.pid : '') + (p.generic ? ' · generic XInput (VID/PID недоступны)' : ''), 32, 94);
    c.textAlign = 'right'; c.fillText(now.toLocaleString(window.GH_LANG === 'en' ? 'en-GB' : 'ru-RU'), W - 32, 50);
    c.textAlign = 'left';
    var a = gp.axes, st = [[a[0] || 0, a[1] || 0], [a[2] || 0, a[3] || 0]], errs = [avgErr(secs[0]), avgErr(secs[1])], names = ['L STICK', 'R STICK'], R = 118;
    for (var i = 0; i < 2; i++) {
      var cx = 32 + 230 + i * 450, cy = 250, ri = restInfo(i), sh = shapeInfo(secs[i]), v = verdict(i, errs[i]);
      c.fillStyle = '#94A3B8'; c.font = '13px monospace'; c.textAlign = 'center'; c.fillText(names[i], cx, 118);
      drawPlot(c, cx, cy, R, st[i][0], st[i][1], secs[i], true, errs[i], false);
      c.textAlign = 'left'; c.font = '14px monospace'; c.fillStyle = '#CBD5E1';
      var lines = [
        'Avg Error: ' + (errs[i] < 0 ? '—' : (errs[i] * 100).toFixed(1) + '%'),
        ri ? 'Дрифт: ' + (ri.drift * 100).toFixed(1) + '%  шум: ' + (ri.noise * 100).toFixed(1) + '%' : 'Покой: нет замера',
        ri ? 'Мёртвая зона: ' + (ri.recPct < 1 ? '< 1% / норма' : '≥ ' + ri.recPct + '%') : 'Мёртвая зона: —',
        'Форма: ' + (sh.ok ? sh.kind + (sh.hint ? ' (' + sh.hint + ')' : '') : 'недостаточно данных')];
      for (var k = 0; k < lines.length; k++) {
        var ln = lines[k]; while (ln.length > 44 && c.measureText(ln).width > 400) ln = ln.slice(0, -2);
        c.fillText(ln, cx - 215 + 0, 400 + k * 22);
      }
      c.fillStyle = LVL[v.lvl]; c.font = 'bold 14px sans-serif';
      c.fillText('Вердикт: ' + (v.lvl === 0 ? 'ОК' : v.lvl === 1 ? 'Внимание' : 'Проблема'), cx - 215, 504);
    }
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
  function sector(s, x, y) {
    var r = Math.sqrt(x * x + y * y);
    if (r <= 0.7) return;
    var k = Math.floor((Math.atan2(y, x) + Math.PI) / (2 * Math.PI) * 360) % 360;
    if (r > s[k]) s[k] = r;
  }
  function resetAll() { secs[0].fill(0); secs[1].fill(0); resetRest(); diagKey = ''; }
  var diagKey = '', modelKey = '', frameN = 0;
  resetRest();
  function avgErr(s) {
    var sum = 0, n = 0;
    for (var i = 0; i < 360; i++) if (s[i] > 0) { sum += Math.abs(1 - s[i]); n++; }
    return n ? sum / n : -1;
  }
  function axRow(label, v) {
    var c = Math.max(-1, Math.min(1, v)), l = c < 0 ? 50 + c * 50 : 50, w = Math.abs(c) * 50;
    return '<div class="gt-ax">' + label + ': ' + fmt(v) + '<span class="gt-bar"><u style="left:' + l.toFixed(1) + '%;width:' + w.toFixed(1) + '%"></u></span></div>';
  }
  function errHtml(e) {
    return AVG_ERR + (e < 0 ? '—' : '<b style="color:' + errColor(e) + '">' + (e * 100).toFixed(1) + '%</b>');
  }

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
    waitEl.hidden = !!gp; $('gt-left').hidden = !gp;
    gridEl.classList.toggle('idle', !gp);
    if (!gp) { updateTrail(0, 0, 0); updateTrail(1, 0, 0); return; }

    var st = '<span>INDEX <b>' + gp.index + '</b></span><span>CONNECTED <b>' + (gp.connected ? 'true' : 'false') + '</b></span>' +
      '<span>MAPPING <b>' + (gp.mapping || 'none') + '</b></span><span>VIBRATION <b>' + (gp.vibrationActuator ? 'yes' : 'no') + '</b></span>';
    if (statusEl._s !== st) {
      statusEl._s = st;
      statusEl.innerHTML = st;
      nameEl.textContent = shortName(gp.id);
    }
    if (modelKey !== gp.id + gp.index) { modelKey = gp.id + gp.index; $('gt-model').innerHTML = modelHtml(gp); ensureModelInput(); }
    var dn = displayName(gp); if (nameEl.textContent !== dn) nameEl.textContent = dn;

    for (var n = 0; n < cells.length; n++) {
      var b = gp.buttons[n], v = b ? b.value : 0, cell = cells[n];
      if (v !== cell.last) {
        cell.last = v;
        var on = v > 0.5 || (b && b.pressed);
        cell.val.textContent = v.toFixed(2);
        cell.el.classList.toggle('on', !!on);
        if (cell.svg) cell.svg.classList.toggle('on', !!on);
        if (n === 6 || n === 7) {
          var f = $('s-b' + n + 'f');
          f.setAttribute('height', 30 * v);
          f.setAttribute('y', 36 - 30 * v);
          $(n === 6 ? 's-lt-pct' : 's-rt-pct').textContent = Math.round(v * 100) + '%';
          if (cell.svg) { cell.svg.classList.toggle('pr', v > 0.02); cell.svg.classList.toggle('mx', v >= 0.98); }
          f.classList.toggle('mx', v >= 0.98);
        }
      }
    }

    var a = gp.axes, lx = a[0] || 0, ly = a[1] || 0, rx = a[2] || 0, ry = a[3] || 0;
    sampleRest(0, lx, ly); sampleRest(1, rx, ry);
    if (circ) { sector(secs[0], lx, ly); sector(secs[1], rx, ry); }
    var le = avgErr(secs[0]), re = avgErr(secs[1]);
    $('gt-lv').innerHTML = axRow('AXIS 0', lx) + axRow('AXIS 1', ly) + '<div class="gt-ae">' + errHtml(le) + '</div>';
    $('gt-rv').innerHTML = axRow('AXIS 2', rx) + axRow('AXIS 3', ry) + '<div class="gt-ae">' + errHtml(re) + '</div>';
    if ((frameN++ & 7) === 0) {
      var dh = stickDiag('L STICK', 0, le) + stickDiag('R STICK', 1, re);
      if (dh !== diagKey) { diagKey = dh; $('gt-diag').innerHTML = dh; }
    }
    drawStick($('gt-lc'), lx, ly, secs[0], circ ? le : -1);
    drawStick($('gt-rc'), rx, ry, secs[1], circ ? re : -1);
    $('s-ls').setAttribute('transform', 'translate(' + (lx * STICK_R) + ' ' + (ly * STICK_R) + ')');
    $('s-rs').setAttribute('transform', 'translate(' + (rx * STICK_R) + ' ' + (ry * STICK_R) + ')');
    updateTrail(0, lx, ly); updateTrail(1, rx, ry);
    updateDpad(gp);
  }

  $('gt-diag').onclick = function() { resetRest(); diagKey = ''; };
  $('gt-diag').title = 'Клик — сбросить замер покоя';

  circBtn.onclick = function() {
    circ = !circ;
    resetAll();
    circBtn.classList.toggle('on', circ);
  };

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
    if (act && act.reset) act.reset();
  }
  $('gt-vib1').onclick = function() { stopVib(); rumble(1000); };
  $('gt-vibinf').onclick = function() {
    if (vibTimer) return stopVib();
    if (!rumble(2000)) return;
    $('gt-vibinf').classList.add('on');
    vibTimer = setInterval(function() { rumble(2000); }, 1800);
  };

  window.addEventListener('gamepaddisconnected', function() { stopVib(); slotKey = ''; });
  window.addEventListener('gamepadconnected', function() { slotKey = ''; });

  loop();
})();

// ===== СТАТУС-БАР ПОДКЛЮЧЁННОГО ГЕЙМПАДА =====
(function() {
  var bar = document.getElementById('gp-status');
  if (!bar || !navigator.getGamepads) return;

  function esc(s) { return String(s).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function update() {
    var pads = navigator.getGamepads(), p = null;
    for (var i = 0; i < pads.length; i++) if (pads[i]) { p = pads[i]; break; }
    if (!p) {
      bar.className = 'gp-status';
      bar.innerHTML = '<span class="gp-dot"></span><span>Геймпад: не подключён · нажмите любую кнопку на контроллере для определения</span>';
      return;
    }
    bar.className = 'gp-status on';
    bar.innerHTML = '<span class="gp-dot"></span><span>Геймпад: <b>' + esc(p.id.length > 70 ? p.id.slice(0, 69) + '…' : p.id) +
      '</b> · слот <b>' + p.index + '</b> · <b>' + (p.connected ? 'активен' : 'неактивен') + '</b></span>';
  }
  window.addEventListener('gamepadconnected', update);
  window.addEventListener('gamepaddisconnected', function() { setTimeout(update, 0); });
  update();
})();
