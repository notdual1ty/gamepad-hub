// 3D-мастерская «TUNING & ACCESSORIES» на Three.js (r147, локально: js/vendor/). Vanilla ES5.
// API: var g = Garage3D.create({ canvas, stage, items, getVariant(it), onPick(it), onHover(it, x, y), accent{cat:hex} });
//      g.focusItem(it) · g.release() · g.updateItem(it) · g.viewSection('all|left|center|right')
//      g.setPage(n[, instant]) · g.nextPage(±1) · g.pageCount · g.onPage = function(n){} · g.onReady = function(){}
(function () {
  var T = window.THREE;
  if (!T || !T.OrbitControls) return;

  var TS = 1; // множитель разрешения canvas-текстур карточек (в create(): 2 на десктопе, 1 на мобильных); рисуем в логических координатах через g.scale(TS, TS)
  var SLOT_NAMES = ['left-hero', 'right-hero', 'center-1-1', 'center-1-2', 'center-1-3', 'center-2-1', 'center-2-2', 'center-2-3']; // имя слота (поле slot в данных) → индекс в SLOTS
  var PAGE_SIZE = 8; // товаров на стойке: 2 hero + 6 в центральной сетке 3×2
  var SLOTS = [];    // крючки: 0,1 — hero слева/справа, 2..7 — центр (ряд 1: x-1.1/0/1.1 на y=4.15, ряд 2 — на y=2.7)
  SLOTS.push({ x: -2.85, y: 4.15, hero: true }, { x: 2.85, y: 4.15, hero: true });
  (function () { var i; for (i = 0; i < 6; i++) SLOTS.push({ x: (i % 3 - 1) * 1.1, y: i < 3 ? 4.15 : 2.7, hero: false }); })();
  var SIDE = [{ x: -4.95, y: 4.15 }, { x: 4.95, y: 4.15 }]; // боковые узкие секции — всегда декор
  // Пул декоративных JDM-блистеров 1:64 (не товары): заполняют пустые ячейки и боковые секции
  var DECOR_POOL = [
    { id: 'decor-r34', decor: true, car: 'r34', title: 'Nissan Skyline GT-R (R34)', badge: 'JDM 1:64 — Декор мастерской', series: 'STREET TUNERS', colorHex: '#1f5fe0', colorName: 'Bayside Blue' },
    { id: 'decor-supra', decor: true, car: 'supra', title: 'Toyota Supra (A80)', badge: 'JDM 1:64 — Garage Collection', series: 'JDM LEGENDS', colorHex: '#f1f5f9', colorName: 'White Livery', livery: '#2563eb' },
    { id: 'decor-rx7', decor: true, car: 'rx7', title: 'Mazda RX-7 (FD3S)', badge: 'JDM 1:64 — Garage Collection', series: 'STREET TUNERS', colorHex: '#dc2626', colorName: 'Vintage Red' },
    { id: 'decor-ae86', decor: true, car: 'ae86', title: 'Toyota Sprinter Trueno (AE86)', badge: 'JDM 1:64 — Декор мастерской', series: 'JDM LEGENDS', colorHex: '#e5e7eb', colorName: 'Panda White', livery: '#111827' },
    { id: 'decor-s15', decor: true, car: 's15', title: 'Nissan Silvia (S15)', badge: 'JDM 1:64 — Garage Collection', series: 'STREET TUNERS', colorHex: '#f59e0b', colorName: 'Sunrise Orange' },
    { id: 'decor-nsx', decor: true, car: 'nsx', title: 'Honda NSX (NA1)', badge: 'JDM 1:64 — Декор мастерской', series: 'JDM LEGENDS', colorHex: '#facc15', colorName: 'Indy Yellow' }
  ];
  // ---------- утилиты ----------
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function lum(hex) {
    var c = new T.Color(hex);
    return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  }
  function rrShape(w, h, r) {
    var s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function rr(g, x, y, w, h, r) {
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
  }
  function compatShort(it) {
    var s = (it.compatibility || []).join('|').toLowerCase(), out = [];
    if (s.indexOf('dualsense') !== -1) out.push('PS5');
    if (s.indexOf('xbox') !== -1 || s.indexOf('elite') !== -1) out.push('XBOX');
    if (s.indexOf('vader') !== -1 || s.indexOf('apex') !== -1 || s.indexOf('flydigi') !== -1) out.push('FLYDIGI');
    if (s.indexOf('zd') !== -1) out.push('ZD');
    return out;
  }
  function wrapLines(g, text, maxW, maxLines) {
    var words = String(text).split(' '), lines = [], cur = '', i, t;
    for (i = 0; i < words.length; i++) {
      t = cur ? cur + ' ' + words[i] : words[i];
      if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = words[i]; } else cur = t;
    }
    if (cur) lines.push(cur);
    return lines.slice(0, maxLines);
  }

  // ---------- процедурные текстуры ----------
  function canvasTex(c, renderer, aniso) {
    var t = new T.CanvasTexture(c);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = Math.min(aniso || 4, renderer.capabilities.getMaxAnisotropy());
    return t;
  }
  function signCanvas() {
    var c = document.createElement('canvas'); c.width = 1600; c.height = 300;
    var g = c.getContext('2d'), grd;
    grd = g.createLinearGradient(0, 0, 0, 300); grd.addColorStop(0, '#15181e'); grd.addColorStop(1, '#0a0c10');
    g.fillStyle = grd; g.fillRect(0, 0, 1600, 300);
    g.strokeStyle = 'rgba(255,214,150,.55)'; g.lineWidth = 6; g.strokeRect(14, 14, 1572, 272);
    g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2;
    var i; for (i = -300; i < 1600; i += 46) { g.beginPath(); g.moveTo(i, 300); g.lineTo(i + 300, 0); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'italic 400 112px "Russo One", Impact, "Arial Black", sans-serif';
    // матовые чёткие буквы: тёмная обводка для контраста и лишь слабый тёплый ореол
    g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#050608'; g.strokeText('TUNING & ACCESSORIES', 800, 132);
    g.shadowColor = 'rgba(255,170,80,.45)'; g.shadowBlur = 10; g.fillStyle = '#ffe3b0';
    g.fillText('TUNING & ACCESSORIES', 800, 132);
    g.shadowBlur = 0; g.fillStyle = '#e6a85c'; g.font = '700 30px "JetBrains Mono", monospace';
    g.fillText('GAMEPAD HUB  //  GARAGE  //  ADD-ONS', 800, 248);
    return c;
  }
  function woodCanvas() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var g = c.getContext('2d'), i, y;
    g.fillStyle = '#3a281c'; g.fillRect(0, 0, 512, 512); // тёмный орех, матовый шпон
    for (i = 0; i < 110; i++) {
      y = Math.random() * 512;
      g.strokeStyle = 'rgba(' + (i % 3 ? '120,82,52' : '14,8,4') + ',' + (0.10 + Math.random() * 0.16) + ')';
      g.lineWidth = 1 + Math.random() * 2.4;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 8 - Math.random() * 16, 340, y + 8 - Math.random() * 16, 512, y + 4 - Math.random() * 8); g.stroke();
    }
    g.fillStyle = 'rgba(0,0,0,.35)'; for (i = 0; i < 512; i += 128) g.fillRect(i, 0, 3, 512);
    return c;
  }
  function wallCanvas() {
    var c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    var g = c.getContext('2d'), i;
    g.fillStyle = '#10131a'; g.fillRect(0, 0, 1024, 512);
    g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 2;
    for (i = 0; i < 1024; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 380, 1024, 6);
    // hazard-лента внизу
    g.save(); g.beginPath(); g.rect(0, 440, 1024, 34); g.clip();
    for (i = -60; i < 1100; i += 46) { g.fillStyle = 'rgba(245,190,40,.55)'; g.beginPath(); g.moveTo(i, 474); g.lineTo(i + 24, 474); g.lineTo(i + 58, 440); g.lineTo(i + 34, 440); g.fill(); }
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.06)'; g.font = 'italic 120px "Russo One", Impact, sans-serif'; g.fillText('JDM', 60, 330);
    g.font = '700 28px "JetBrains Mono", monospace'; g.fillStyle = 'rgba(56,189,248,.28)'; g.fillText('GH-GARAGE // BAY 03', 640, 120);
    return c;
  }
  function envCanvas() {
    var c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    var g = c.getContext('2d'), grd = g.createLinearGradient(0, 0, 0, 512), i;
    grd.addColorStop(0, '#3a3026'); grd.addColorStop(0.5, '#14110d'); grd.addColorStop(1, '#06070a');
    g.fillStyle = grd; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = '#fff1d0'; for (i = 0; i < 5; i++) g.fillRect(90 + i * 190, 60, 120, 40);
    g.fillStyle = '#7cc8ff'; g.fillRect(0, 170, 1024, 10);
    g.fillStyle = '#ffb36b'; g.fillRect(700, 200, 60, 150);
    return c;
  }

  // ---------- картонная подложка (кэшируется по товару+цвету) ----------
  function drawCard(it, v, hero, accent) {
    var W = 640, H = hero ? 1040 : 960;
    var c = document.createElement('canvas'); c.width = W * TS; c.height = H * TS;
    var g = c.getContext('2d'), i, grd, lines, y, chips, x, tw, titlePx;
    g.scale(TS, TS);
    var RUSSO = '"Russo One", Impact, "Arial Black", sans-serif', MONO = '"JetBrains Mono", Consolas, monospace';

    // силуэт: корпус + язычок подвеса
    g.save();
    g.beginPath(); rr(g, 0, 56, W, H - 56, 34); rr(g, W / 2 - 112, 0, 224, 120, 28);
    g.clip();
    grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#1a2029'); grd.addColorStop(1, '#090b0f');
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    // тех-сетка
    g.strokeStyle = 'rgba(255,255,255,.045)'; g.lineWidth = 1;
    for (i = 0; i < W; i += 40) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, H); g.stroke(); }
    for (i = 0; i < H; i += 40) { g.beginPath(); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); }
    // JDM-диагональные полосы
    g.fillStyle = accent; g.globalAlpha = 0.95;
    g.beginPath(); g.moveTo(0, 250); g.lineTo(W, 150); g.lineTo(W, 196); g.lineTo(0, 296); g.fill();
    g.globalAlpha = 0.45; g.beginPath(); g.moveTo(0, 306); g.lineTo(W, 206); g.lineTo(W, 218); g.lineTo(0, 318); g.fill();
    g.globalAlpha = 0.12; g.beginPath(); g.moveTo(0, 330); g.lineTo(W, 230); g.lineTo(W, 300); g.lineTo(0, 400); g.fill();
    g.globalAlpha = 1;
    // speed lines
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 3;
    for (i = 0; i < 14; i++) { y = 330 + i * 38; g.beginPath(); g.moveTo(W - 40 - (i * 37) % 200, y); g.lineTo(W, y - 60); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.05)'; g.font = 'italic 240px ' + RUSSO; g.textAlign = 'right'; g.fillText('GH', W - 20, H - 210);

    // бренд в пламени
    var tips = [58, 92, 66, 104, 72, 96, 62, 84, 56];
    for (i = 0; i < tips.length; i++) {
      x = 62 + i * 62; var hh = tips[i];
      var fg = g.createLinearGradient(0, 178 - hh, 0, 178);
      fg.addColorStop(0, '#ffe066'); fg.addColorStop(0.5, '#ff8a1f'); fg.addColorStop(1, '#e11d1d');
      g.fillStyle = fg; g.beginPath(); g.moveTo(x - 30, 178);
      g.quadraticCurveTo(x - 24, 178 - hh * 0.5, x + (i % 2 ? 10 : -8), 178 - hh);
      g.quadraticCurveTo(x + 20, 178 - hh * 0.45, x + 32, 178); g.closePath(); g.fill();
    }
    g.textAlign = 'center'; g.font = 'italic 400 58px ' + RUSSO;
    g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#05060a'; g.strokeText('GAMEPAD HUB', W / 2, 176);
    g.fillStyle = '#ffffff'; g.fillText('GAMEPAD HUB', W / 2, 176);
    g.font = '700 20px ' + MONO; g.fillStyle = accent; g.fillText('// JDM TUNING SERIES', W / 2, 214);

    // название модели
    titlePx = hero ? 54 : 44;
    g.textAlign = 'left'; g.font = '400 ' + titlePx + 'px ' + RUSSO; g.fillStyle = '#f8fafc';
    lines = wrapLines(g, String(it.title).toUpperCase(), W - 84, 3);
    y = 300 + (hero ? 28 : 18);
    for (i = 0; i < lines.length; i++) { g.fillText(lines[i], 42, y + i * (titlePx + 8)); }
    y = y + (lines.length - 1) * (titlePx + 8) + 30;

    // теги совместимости
    chips = compatShort(it); x = 42;
    g.font = '700 22px ' + MONO;
    for (i = 0; i < chips.length; i++) {
      tw = g.measureText(chips[i]).width + 26;
      g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); rr(g, x, y, tw, 38, 6); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); rr(g, x, y, tw, 38, 6); g.stroke();
      g.fillStyle = '#e6edf5'; g.fillText(chips[i], x + 13, y + 27);
      x += tw + 10;
    }

    // окно под блистер
    var winTop = y + 62, winBottom = H - 142, winX = 44, winW = W - 88;
    g.save();
    g.beginPath(); rr(g, winX, winTop, winW, winBottom - winTop, 22); g.clip();
    grd = g.createLinearGradient(0, winTop, 0, winBottom); grd.addColorStop(0, '#05070a'); grd.addColorStop(1, '#0d1118');
    g.fillStyle = grd; g.fillRect(winX, winTop, winW, winBottom - winTop);
    g.strokeStyle = 'rgba(255,255,255,.04)'; g.lineWidth = 2;
    for (i = -400; i < winW + 400; i += 26) { g.beginPath(); g.moveTo(winX + i, winBottom); g.lineTo(winX + i + 200, winTop); g.stroke(); }
    var rg = g.createRadialGradient(W / 2, (winTop + winBottom) / 2, 10, W / 2, (winTop + winBottom) / 2, winW * 0.6);
    rg.addColorStop(0, accent); g.globalAlpha = 0.16; g.fillStyle = rg; g.fillRect(winX, winTop, winW, winBottom - winTop); g.globalAlpha = 1;
    g.restore();
    g.strokeStyle = accent; g.globalAlpha = 0.7; g.lineWidth = 3; g.beginPath(); rr(g, winX, winTop, winW, winBottom - winTop, 22); g.stroke(); g.globalAlpha = 1;

    // нижний бейдж категории + цвет
    g.fillStyle = accent; g.beginPath(); rr(g, 42, H - 118, 200, 52, 8); g.fill();
    g.fillStyle = lum(accent) > 0.45 ? '#0b0d10' : '#ffffff'; g.font = '800 28px ' + MONO; g.textAlign = 'center';
    g.fillText(it.__tag || String(it.category).toUpperCase(), 142, H - 82);
    g.textAlign = 'left'; g.fillStyle = '#64748b'; g.font = '700 17px ' + MONO; g.fillText('COLOR', 266, H - 96);
    g.fillStyle = '#f8fafc'; g.font = '700 26px ' + MONO; g.fillText(String(v.colorName).slice(0, 18), 266, H - 68);
    g.fillStyle = accent; g.fillRect(0, H - 26, W, 12);
    g.fillStyle = v.colorHex; g.beginPath(); g.arc(W - 62, H - 92, 20, 0, 6.2832); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.stroke();
    g.restore();

    // обводка и отверстие подвеса
    g.save(); g.beginPath(); rr(g, 0, 56, W, H - 56, 34); rr(g, W / 2 - 112, 0, 224, 120, 28);
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 4; g.stroke(); g.restore();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.arc(W / 2, 46, 22, 0, 6.2832); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 4; g.beginPath(); g.arc(W / 2, 46, 25, 0, 6.2832); g.stroke();

    return { canvas: c, W: W, H: H, win: { x0: winX, x1: winX + winW, y0: winTop, y1: winBottom } };
  }

  // ---------- 3D-предметы внутри блистера ----------
  function capGeometry() {
    var pts = [[0.001, 0], [0.085, 0], [0.085, 0.16], [0.3, 0.17], [0.35, 0.24], [0.34, 0.34], [0.28, 0.38], [0.2, 0.35], [0.1, 0.32], [0.001, 0.31]], i, a = [];
    for (i = 0; i < pts.length; i++) a.push(new T.Vector2(pts[i][0], pts[i][1]));
    return new T.LatheGeometry(a, 40);
  }
  function helix(radius, turns, length, tube) {
    var pts = [], n = Math.round(turns * 14), i, a;
    for (i = 0; i <= n; i++) { a = i / 14 * Math.PI * 2; pts.push(new T.Vector3(i / n * length - length / 2, Math.cos(a) * radius, Math.sin(a) * radius)); }
    return new T.TubeGeometry(new T.CatmullRomCurve3(pts), n * 3, tube, 6, false);
  }
  function stdMat(color, rough, metal, env) {
    return new T.MeshStandardMaterial({ color: color, roughness: rough, metalness: metal, envMap: env, envMapIntensity: 0.4 });
  }

  // возвращает { obj, tints:[materials] }
  function buildItem(it, v, hero, env) {
    var g = new T.Group(), tints = [], i, m, mesh, metal = /metal/i.test(it.id);
    function tinted(rough, mt) { m = stdMat(v.colorHex, metal ? 0.28 : rough, metal ? 0.95 : mt, env); tints.push(m); return m; }
    if (it.category === 'sticks') {
      var n = hero ? 4 : 2, geo = capGeometry();
      for (i = 0; i < n; i++) {
        mesh = new T.Mesh(geo, tinted(0.55, 0.1)); mesh.material.side = T.DoubleSide;
        mesh.rotation.x = Math.PI / 2 - 0.5; mesh.rotation.z = i % 2 ? 0.3 : -0.3;
        mesh.position.set((i % 2 ? 0.5 : -0.5), hero ? (i < 2 ? 0.45 : -0.45) : 0, 0); mesh.castShadow = true;
        g.add(mesh);
      }
    } else if (it.category === 'grips' && /ring/i.test(it.id)) {
      for (i = 0; i < 2; i++) {
        mesh = new T.Mesh(new T.TorusGeometry(0.3, 0.085, 18, 40), tinted(0.5, 0.05));
        mesh.position.x = i ? 0.45 : -0.45; mesh.rotation.x = -0.6; mesh.rotation.y = i ? 0.3 : -0.3; mesh.castShadow = true; g.add(mesh);
      }
    } else if (it.category === 'grips') {
      for (i = 0; i < 2; i++) {
        mesh = new T.Mesh(new T.CapsuleGeometry(0.13, 0.55, 6, 16), tinted(0.85, 0));
        mesh.rotation.z = Math.PI / 2 + (i ? 0.12 : -0.12); mesh.rotation.x = 0.3; mesh.position.y = i ? -0.2 : 0.2; mesh.castShadow = true; g.add(mesh);
      }
    } else if (it.category === 'docks') {
      mesh = new T.Mesh(new T.BoxGeometry(1.0, 0.14, 0.55), tinted(0.4, 0.5)); mesh.position.y = -0.25; mesh.castShadow = true; g.add(mesh);
      mesh = new T.Mesh(new T.BoxGeometry(0.55, 0.62, 0.12), stdMat(0x232a35, 0.45, 0.6, env)); mesh.position.set(0, 0.1, -0.15); g.add(mesh);
      mesh = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.04, 28), stdMat(0xb8c2d0, 0.3, 0.9, env)); mesh.rotation.x = Math.PI / 2; mesh.position.set(0, 0.12, -0.08); g.add(mesh);
      mesh = new T.Mesh(new T.SphereGeometry(0.03, 12, 12), new T.MeshBasicMaterial({ color: 0x38bdf8 })); mesh.position.set(0.4, -0.16, 0.2); g.add(mesh);
    } else {
      var geoC = new T.ExtrudeGeometry(rrShape(1.1, 0.7, 0.16), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 4, curveSegments: 8 });
      mesh = new T.Mesh(geoC, tinted(0.6, 0.05)); mesh.rotation.x = -0.25; mesh.castShadow = true; g.add(mesh);
      mesh = new T.Mesh(new T.BoxGeometry(1.12, 0.025, 0.04), stdMat(0x0a0c10, 0.5, 0.2, env)); mesh.position.set(0, 0, 0.27); mesh.rotation.x = -0.25; g.add(mesh);
      mesh = new T.Mesh(new T.TorusGeometry(0.14, 0.03, 8, 16, Math.PI), stdMat(0x0a0c10, 0.5, 0.2, env)); mesh.position.set(0, 0.36, 0.1); mesh.rotation.x = -0.25; g.add(mesh);
    }
    // зашиваем доп. материалы в список для затемнения
    return { obj: g, tints: tints };
  }

  // ---------- JDM-машинки 1:64 (декор) ----------
  var CARS = {
    r34: { pts: [[0, 0.07], [0, 0.22], [0.03, 0.3], [0.2, 0.32], [0.3, 0.46], [0.46, 0.52], [0.62, 0.52], [0.74, 0.33], [0.96, 0.27], [1, 0.2], [1, 0.07]],
      glass: [[0.33, 0.335], [0.4, 0.45], [0.48, 0.495], [0.6, 0.495], [0.69, 0.345]], rear: [0.2, 0.32, 0.3, 0.46], ws: [0.62, 0.52, 0.74, 0.33], wing: 'gt', rearX: 0.2 },
    supra: { pts: [[0, 0.07], [0, 0.21], [0.04, 0.31], [0.22, 0.33], [0.36, 0.46], [0.5, 0.53], [0.64, 0.5], [0.76, 0.33], [0.96, 0.26], [1, 0.19], [1, 0.07]],
      glass: [[0.36, 0.34], [0.43, 0.45], [0.5, 0.505], [0.62, 0.48], [0.71, 0.345]], rear: [0.22, 0.33, 0.36, 0.46], ws: [0.64, 0.5, 0.76, 0.33], wing: 'gt', rearX: 0.22 },
    ae86: { pts: [[0, 0.07], [0, 0.24], [0.04, 0.33], [0.24, 0.35], [0.3, 0.5], [0.55, 0.52], [0.68, 0.48], [0.76, 0.33], [0.96, 0.28], [1, 0.2], [1, 0.07]],
      glass: [[0.32, 0.37], [0.35, 0.48], [0.54, 0.5], [0.66, 0.465], [0.72, 0.36]], rear: [0.24, 0.35, 0.3, 0.5], ws: [0.68, 0.48, 0.76, 0.33], wing: 'duck', rearX: 0.22 },
    s15: { pts: [[0, 0.07], [0, 0.22], [0.04, 0.3], [0.22, 0.32], [0.34, 0.46], [0.5, 0.5], [0.62, 0.48], [0.76, 0.3], [0.97, 0.24], [1, 0.17], [1, 0.07]],
      glass: [[0.36, 0.335], [0.42, 0.44], [0.5, 0.485], [0.6, 0.465], [0.7, 0.32]], rear: [0.22, 0.32, 0.34, 0.46], ws: [0.62, 0.48, 0.76, 0.3], wing: 'gt', rearX: 0.22 },
    nsx: { pts: [[0, 0.07], [0, 0.2], [0.06, 0.3], [0.25, 0.36], [0.4, 0.46], [0.52, 0.5], [0.66, 0.44], [0.8, 0.28], [0.97, 0.2], [1, 0.14], [1, 0.07]],
      glass: [[0.4, 0.37], [0.46, 0.445], [0.53, 0.485], [0.65, 0.435], [0.76, 0.3]], rear: [0.25, 0.36, 0.4, 0.46], ws: [0.66, 0.44, 0.8, 0.28], wing: 'duck', rearX: 0.22 },
    rx7: { pts: [[0, 0.07], [0, 0.19], [0.04, 0.27], [0.24, 0.3], [0.36, 0.4], [0.5, 0.46], [0.62, 0.44], [0.76, 0.28], [0.97, 0.2], [1, 0.15], [1, 0.07]],
      glass: [[0.38, 0.305], [0.44, 0.39], [0.5, 0.435], [0.6, 0.425], [0.7, 0.295]], rear: [0.24, 0.3, 0.36, 0.4], ws: [0.62, 0.44, 0.76, 0.28], wing: 'duck', rearX: 0.22 }
  };
  function glassBar(x1, y1, x2, y2, wid, mat) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy), m = new T.Mesh(new T.BoxGeometry(len, 0.008, wid), mat);
    m.position.set((x1 + x2) / 2 + (-dy / len) * 0.006, (y1 + y2) / 2 + (dx / len) * 0.006, 0); m.rotation.z = Math.atan2(dy, dx);
    return m;
  }
  function buildCar(d, env) {
    var k = CARS[d.car] || CARS.r34, g = new T.Group(), i, s = new T.Shape(), m, mesh;
    s.moveTo(k.pts[0][0], k.pts[0][1]);
    for (i = 1; i < k.pts.length; i++) s.lineTo(k.pts[i][0], k.pts[i][1]);
    s.closePath();
    var paint = new T.MeshStandardMaterial({ color: d.colorHex, roughness: 0.25, metalness: 0.5, envMap: env, envMapIntensity: 1.1 });
    var glassM = new T.MeshStandardMaterial({ color: 0x070b12, roughness: 0.05, metalness: 0.4, envMap: env, envMapIntensity: 1.6 });
    var dark = stdMat(0x101216, 0.6, 0.3, env);
    var geo = new T.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.03, bevelSegments: 5, curveSegments: 6 });
    geo.translate(0, 0, -0.15);
    mesh = new T.Mesh(geo, paint); g.add(mesh);
    // боковые стёкла
    var gs = new T.Shape(); gs.moveTo(k.glass[0][0], k.glass[0][1]);
    for (i = 1; i < k.glass.length; i++) gs.lineTo(k.glass[i][0], k.glass[i][1]);
    gs.closePath();
    var gg = new T.ExtrudeGeometry(gs, { depth: 0.004, bevelEnabled: false });
    for (i = -1; i <= 1; i += 2) { mesh = new T.Mesh(gg, glassM); mesh.position.z = i > 0 ? 0.2 : -0.204; g.add(mesh); }
    // лобовое и заднее стекло
    mesh = glassBar(k.ws[0], k.ws[1], k.ws[2], k.ws[3], 0.27, glassM); g.add(mesh);
    mesh = glassBar(k.rear[0], k.rear[1], k.rear[2], k.rear[3], 0.27, glassM); g.add(mesh);
    // ливрея
    if (d.livery) {
      var ls = new T.Shape(); ls.moveTo(0.1, 0.1); ls.lineTo(0.92, 0.1); ls.lineTo(0.94, 0.17); ls.lineTo(0.1, 0.17); ls.closePath();
      var lm = new T.MeshStandardMaterial({ color: d.livery, roughness: 0.4, metalness: 0.3 }), lg = new T.ExtrudeGeometry(ls, { depth: 0.004, bevelEnabled: false });
      for (i = -1; i <= 1; i += 2) { mesh = new T.Mesh(lg, lm); mesh.position.z = i > 0 ? 0.2 : -0.204; g.add(mesh); }
      mesh = new T.Mesh(new T.BoxGeometry(0.5, 0.006, 0.07), new T.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })); mesh.position.set(0.82, 0.275, 0); mesh.rotation.z = -0.07; g.add(mesh);
    }
    // днище
    mesh = new T.Mesh(new T.BoxGeometry(0.95, 0.03, 0.28), dark); mesh.position.set(0.5, 0.055, 0); g.add(mesh);
    // колёса
    var tire = stdMat(0x0d0e11, 0.85, 0.05, env), rim = stdMat(0xd6dde8, 0.22, 0.95, env), wx = [0.22, 0.77], wz = [-0.175, 0.175], a, b, w, sp;
    var tg = new T.CylinderGeometry(0.115, 0.115, 0.09, 26), rg = new T.CylinderGeometry(0.078, 0.078, 0.094, 22), spg = new T.BoxGeometry(0.014, 0.075, 0.098);
    for (a = 0; a < 2; a++) for (b = 0; b < 2; b++) {
      w = new T.Group();
      mesh = new T.Mesh(tg, tire); mesh.rotation.x = Math.PI / 2; w.add(mesh);
      mesh = new T.Mesh(rg, rim); mesh.rotation.x = Math.PI / 2; w.add(mesh);
      for (i = 0; i < 5; i++) { sp = new T.Mesh(spg, dark); sp.rotation.z = i * Math.PI * 2 / 5; w.add(sp); }
      mesh = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.1, 10), rim); mesh.rotation.x = Math.PI / 2; w.add(mesh);
      w.position.set(wx[a], 0.115, wz[b]); g.add(w);
    }
    // антикрыло
    var carbon = stdMat(0x14161b, 0.4, 0.5, env);
    if (k.wing === 'gt') {
      for (i = -1; i <= 1; i += 2) {
        mesh = new T.Mesh(new T.BoxGeometry(0.022, 0.13, 0.018), carbon); mesh.position.set(k.rearX - 0.12, 0.4, i * 0.12); g.add(mesh);
        mesh = new T.Mesh(new T.BoxGeometry(0.17, 0.075, 0.012), paint); mesh.position.set(k.rearX - 0.13, 0.52, i * 0.2); g.add(mesh);
      }
      mesh = new T.Mesh(new T.BoxGeometry(0.15, 0.016, 0.4), carbon); mesh.position.set(k.rearX - 0.13, 0.5, 0); mesh.rotation.z = 0.08; g.add(mesh);
    } else {
      mesh = new T.Mesh(new T.BoxGeometry(0.1, 0.02, 0.34), paint); mesh.position.set(k.rearX - 0.18, 0.285, 0); mesh.rotation.z = 0.2; g.add(mesh);
    }
    // фары, задние огни, решётка, зеркала
    var head = new T.MeshBasicMaterial({ color: 0xfff1c2 }), tail = new T.MeshBasicMaterial({ color: 0xff2a2a });
    for (i = -1; i <= 1; i += 2) {
      mesh = new T.Mesh(new T.SphereGeometry(0.034, 12, 10), head); mesh.scale.set(0.5, 1, 1.5); mesh.position.set(1.0, 0.205, i * 0.12); g.add(mesh);
      mesh = new T.Mesh(new T.BoxGeometry(0.012, 0.03, 0.09), tail); mesh.position.set(-0.04, 0.2, i * 0.12); g.add(mesh);
      mesh = new T.Mesh(new T.BoxGeometry(0.05, 0.03, 0.03), paint); mesh.position.set(0.68, 0.335, i * 0.215); g.add(mesh);
    }
    mesh = new T.Mesh(new T.BoxGeometry(0.012, 0.045, 0.16), dark); mesh.position.set(1.03, 0.115, 0); g.add(mesh);
    return { obj: g, tints: [] };
  }

  function drawCarArt(g, cx, baseY, w, kind, color, livery) {
    var k = CARS[kind] || CARS.r34, i, X = function (v) { return cx - w / 2 + v * w; }, Y = function (v) { return baseY - v * w; };
    g.save();
    var ug = g.createRadialGradient(cx, baseY, 5, cx, baseY, w * 0.6); ug.addColorStop(0, 'rgba(60,140,255,.55)'); ug.addColorStop(1, 'rgba(60,140,255,0)');
    g.fillStyle = ug; g.fillRect(cx - w * 0.7, baseY - w * 0.2, w * 1.4, w * 0.4);
    g.fillStyle = color; g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(X(k.pts[0][0]), Y(k.pts[0][1])); for (i = 1; i < k.pts.length; i++) g.lineTo(X(k.pts[i][0]), Y(k.pts[i][1])); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#0a1018'; g.beginPath(); g.moveTo(X(k.glass[0][0]), Y(k.glass[0][1])); for (i = 1; i < k.glass.length; i++) g.lineTo(X(k.glass[i][0]), Y(k.glass[i][1])); g.closePath(); g.fill();
    if (livery) { g.fillStyle = livery; g.fillRect(X(0.1), Y(0.17), w * 0.82, w * 0.07); }
    if (k.wing === 'gt') { g.fillStyle = '#14161b'; g.fillRect(X(k.rearX - 0.2), Y(0.52), w * 0.17, w * 0.02); g.fillRect(X(k.rearX - 0.14), Y(0.5), w * 0.02, w * 0.1); }
    [0.22, 0.77].forEach(function (wx) {
      g.fillStyle = '#0d0e11'; g.beginPath(); g.arc(X(wx), Y(0.115), w * 0.115, 0, 6.2832); g.fill();
      g.fillStyle = '#d6dde8'; g.beginPath(); g.arc(X(wx), Y(0.115), w * 0.07, 0, 6.2832); g.fill();
      g.fillStyle = '#14161b'; g.beginPath(); g.arc(X(wx), Y(0.115), w * 0.025, 0, 6.2832); g.fill();
    });
    g.fillStyle = '#fff1c2'; g.beginPath(); g.ellipse(X(0.98), Y(0.21), w * 0.02, w * 0.03, 0, 0, 6.2832); g.fill();
    g.restore();
  }

  function drawDecor(d, hero) {
    var W = 640, H = hero ? 1040 : 960, c = document.createElement('canvas'); c.width = W * TS; c.height = H * TS;
    var g = c.getContext('2d'), i, y, x, grd, lines;
    g.scale(TS, TS);
    var RUSSO = '"Russo One", Impact, "Arial Black", sans-serif', MONO = '"JetBrains Mono", Consolas, monospace', hot = '#ffd23f';
    g.save(); g.beginPath(); rr(g, 0, 56, W, H - 56, 34); rr(g, W / 2 - 112, 0, 224, 120, 28); g.clip();
    grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#0d3a99'); grd.addColorStop(0.45, '#0a1f5c'); grd.addColorStop(1, '#040816');
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    // лучи скорости из центра
    g.save(); g.translate(W / 2, 330);
    for (i = 0; i < 28; i++) { g.rotate(Math.PI * 2 / 28); g.fillStyle = i % 2 ? 'rgba(80,150,255,.10)' : 'rgba(255,255,255,.04)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(900, -30); g.lineTo(900, 30); g.fill(); }
    g.restore();
    // диагональная жёлтая полоса
    g.fillStyle = hot; g.beginPath(); g.moveTo(0, 410); g.lineTo(W, 330); g.lineTo(W, 346); g.lineTo(0, 426); g.fill();
    g.globalAlpha = 0.4; g.beginPath(); g.moveTo(0, 440); g.lineTo(W, 360); g.lineTo(W, 368); g.lineTo(0, 448); g.fill(); g.globalAlpha = 1;
    // логотип в пламени
    var tips = [58, 92, 66, 104, 72, 96, 62, 84, 56];
    for (i = 0; i < tips.length; i++) {
      x = 62 + i * 62; var hh = tips[i], fg = g.createLinearGradient(0, 178 - hh, 0, 178);
      fg.addColorStop(0, '#fff0a0'); fg.addColorStop(0.5, '#ff9a1f'); fg.addColorStop(1, '#e11d1d');
      g.fillStyle = fg; g.beginPath(); g.moveTo(x - 30, 178); g.quadraticCurveTo(x - 24, 178 - hh * 0.5, x + (i % 2 ? 10 : -8), 178 - hh); g.quadraticCurveTo(x + 20, 178 - hh * 0.45, x + 32, 178); g.closePath(); g.fill();
    }
    g.textAlign = 'center'; g.font = 'italic 400 62px ' + RUSSO; g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#05060a'; g.strokeText('JDM GARAGE', W / 2, 176);
    g.fillStyle = '#ffffff'; g.fillText('JDM GARAGE', W / 2, 176);
    g.font = '800 22px ' + MONO; g.fillStyle = hot; g.fillText('// 1:64 COLLECTION', W / 2, 214);
    // арт машины
    drawCarArt(g, W / 2, 330, 470, d.car, d.colorHex, d.livery);
    // название и серия
    g.textAlign = 'left'; g.font = '400 40px ' + RUSSO; g.fillStyle = '#f8fafc';
    var words = String(d.title).toUpperCase().split(' '), cur = '', ln = [];
    for (i = 0; i < words.length; i++) { var tt = cur ? cur + ' ' + words[i] : words[i]; if (g.measureText(tt).width > W - 84 && cur) { ln.push(cur); cur = words[i]; } else cur = tt; }
    ln.push(cur);
    for (i = 0; i < ln.length && i < 2; i++) g.fillText(ln[i], 42, 392 + 6 + i * 46 + 30);
    y = 392 + 6 + Math.min(ln.length, 2) * 46 + 34;
    g.font = '800 20px ' + MONO; var sw = g.measureText(d.series).width + 28;
    g.fillStyle = hot; g.beginPath(); rr(g, 42, y, sw, 36, 6); g.fill(); g.fillStyle = '#0b0d10'; g.fillText(d.series, 56, y + 25);
    // окно под блистер
    var winTop = y + 58, winBottom = H - 142, winX = 44, winW = W - 88;
    g.save(); g.beginPath(); rr(g, winX, winTop, winW, winBottom - winTop, 22); g.clip();
    grd = g.createLinearGradient(0, winTop, 0, winBottom); grd.addColorStop(0, '#05091a'); grd.addColorStop(1, '#0b1330'); g.fillStyle = grd; g.fillRect(winX, winTop, winW, winBottom - winTop);
    g.fillStyle = 'rgba(255,255,255,.07)'; for (i = 0; i < winW; i += 24) for (y = winTop; y < winBottom; y += 24) { g.fillRect(winX + i + ((y / 24) % 2 ? 0 : 12), y, 4, 4); }
    var rg = g.createRadialGradient(W / 2, (winTop + winBottom) / 2, 10, W / 2, (winTop + winBottom) / 2, winW * 0.55); rg.addColorStop(0, '#2f7bff'); g.globalAlpha = 0.28; g.fillStyle = rg; g.fillRect(winX, winTop, winW, winBottom - winTop); g.globalAlpha = 1;
    g.restore();
    g.strokeStyle = hot; g.globalAlpha = 0.8; g.lineWidth = 3; g.beginPath(); rr(g, winX, winTop, winW, winBottom - winTop, 22); g.stroke(); g.globalAlpha = 1;
    // низ: бейдж, клетчатая полоса
    g.fillStyle = hot; g.beginPath(); rr(g, 42, H - 118, 190, 52, 8); g.fill();
    g.fillStyle = '#0b0d10'; g.font = '800 26px ' + MONO; g.textAlign = 'center'; g.fillText('JDM 1:64', 137, H - 83);
    g.textAlign = 'left'; g.fillStyle = '#9db8ff'; g.font = '700 17px ' + MONO; g.fillText('GARAGE COLLECTION', 254, H - 94);
    g.fillStyle = '#f8fafc'; g.font = '700 24px ' + MONO; g.fillText(String(d.colorName).slice(0, 18), 254, H - 66);
    for (i = 0; i < W / 16; i++) { g.fillStyle = i % 2 ? '#f8fafc' : '#05060a'; g.fillRect(i * 16, H - 26, 16, 8); g.fillStyle = i % 2 ? '#05060a' : '#f8fafc'; g.fillRect(i * 16, H - 18, 16, 8); }
    g.restore();
    g.save(); g.beginPath(); rr(g, 0, 56, W, H - 56, 34); rr(g, W / 2 - 112, 0, 224, 120, 28); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 4; g.stroke(); g.restore();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(W / 2, 46, 22, 0, 6.2832); g.fill(); g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 4; g.beginPath(); g.arc(W / 2, 46, 25, 0, 6.2832); g.stroke();
    return { canvas: c, W: W, H: H, win: { x0: winX, x1: winX + winW, y0: winTop, y1: winBottom } };
  }
  // helpers для окружения (вставляются перед addWorkshop)
  function ledCanvas() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 170;
    var g = c.getContext('2d'), grd;
    g.fillStyle = '#05080a'; g.fillRect(0, 0, 512, 170);
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 3; g.strokeRect(4, 4, 504, 162);
    g.textBaseline = 'alphabetic';
    g.font = '800 104px "JetBrains Mono", Consolas, monospace'; g.fillStyle = 'rgba(255,138,31,.10)'; g.fillText('888', 22, 118);
    g.shadowColor = 'rgba(255,138,31,.95)'; g.shadowBlur = 22; g.fillStyle = '#ff9a2f'; g.fillText('350', 22, 118); g.shadowBlur = 0;
    g.font = '800 34px "JetBrains Mono", Consolas, monospace'; g.fillStyle = '#ff9a2f'; g.fillText('°C', 232, 70);
    g.shadowColor = 'rgba(34,197,94,.9)'; g.shadowBlur = 14; g.fillStyle = '#34d36c';
    g.font = '800 30px "JetBrains Mono", Consolas, monospace'; g.fillText('SET 350', 320, 62); g.fillText('RUN', 320, 108);
    g.shadowBlur = 0; g.fillStyle = '#34d36c'; g.fillRect(430, 96, 56, 8); g.fillStyle = 'rgba(52,211,108,.25)'; g.fillRect(430, 110, 56, 8);
    return c;
  }
  function labelCanvas(text, bg, fg) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 96;
    var g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 256, 96);
    g.fillStyle = fg; g.font = '800 40px "JetBrains Mono", Consolas, monospace'; g.textAlign = 'center'; g.fillText(text, 128, 62);
    g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(6, 6, 244, 84);
    return c;
  }
  function organizerCanvas() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 256;
    var g = c.getContext('2d'), i, j, labels = ['M2', 'M2.5', 'M3', 'PH0', 'T6', 'T8', 'HALL', 'SPR'];
    g.fillStyle = '#12151b'; g.fillRect(0, 0, 512, 256);
    g.textAlign = 'center';
    for (j = 0; j < 2; j++) for (i = 0; i < 4; i++) {
      g.strokeStyle = 'rgba(56,189,248,.55)'; g.lineWidth = 3; g.strokeRect(8 + i * 124, 8 + j * 124, 112, 112);
      g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(12 + i * 124, 12 + j * 124, 104, 104);
      g.fillStyle = 'rgba(200,225,255,.7)'; g.font = '700 22px "JetBrains Mono", monospace'; g.fillText(labels[j * 4 + i], 64 + i * 124, 108 + j * 124);
    }
    return c;
  }
  // технические схемы и трафарет на стены (kind: 'L' — гимбал стика, 'R' — модуль Hall/Alps, 'B' — задняя стена)
  function wallDecalCanvas(kind) {
    var W = 1024, H = 730, c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), i, a, cx = 512, cy = 340, R = 210;
    g.fillStyle = '#0d1016'; g.fillRect(0, 0, W, H);
    // сетка чертежа
    g.strokeStyle = 'rgba(120,190,255,.06)'; g.lineWidth = 1;
    for (i = 0; i < W; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, H); g.stroke(); }
    for (i = 0; i < H; i += 32) { g.beginPath(); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); }
    g.strokeStyle = 'rgba(150,210,255,.30)'; g.fillStyle = 'rgba(150,210,255,.40)'; g.lineWidth = 2;
    g.font = '600 20px "JetBrains Mono", monospace'; g.textAlign = 'center';
    if (kind !== 'R') {
      // гимбал стика: окружности, шкала отклонения 0°–100%
      g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.stroke(); g.beginPath(); g.arc(cx, cy, R * 0.72, 0, 6.2832); g.stroke();
      g.setLineDash([8, 8]); g.beginPath(); g.arc(cx, cy, R * 0.3, 0, 6.2832); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.moveTo(cx - R - 40, cy); g.lineTo(cx + R + 40, cy); g.moveTo(cx, cy - R - 40); g.lineTo(cx, cy + R + 40); g.stroke();
      for (a = 0; a < 360; a += 10) {
        var r1 = R, r2 = R + (a % 30 === 0 ? 20 : 10), ra = a * Math.PI / 180;
        g.beginPath(); g.moveTo(cx + Math.cos(ra) * r1, cy - Math.sin(ra) * r1); g.lineTo(cx + Math.cos(ra) * r2, cy - Math.sin(ra) * r2); g.stroke();
      }
      g.fillText('0°', cx + R + 66, cy + 6); g.fillText('90°', cx, cy - R - 52); g.fillText('180°', cx - R - 70, cy + 6); g.fillText('270°', cx, cy + R + 66);
      g.fillText('45°', cx + (R + 48) * 0.707, cy - (R + 48) * 0.707 + 6);
      g.textAlign = 'left'; g.fillText('DEFLECTION 0–100%', cx + 20, cy - 40); g.fillText('DEADZONE 0.08', cx + 20, cy + 60);
      // стрелка размера
      g.beginPath(); g.moveTo(cx - R, cy + R + 100); g.lineTo(cx + R, cy + R + 100); g.stroke();
      g.beginPath(); g.moveTo(cx - R, cy + R + 90); g.lineTo(cx - R, cy + R + 110); g.moveTo(cx + R, cy + R + 90); g.lineTo(cx + R, cy + R + 110); g.stroke();
      g.textAlign = 'center'; g.fillText('Ø 28.0 mm  /  TRAVEL ±15°', cx, cy + R + 130);
    } else {
      // разобранный модуль: потенциометр / Hall
      g.strokeRect(cx - 230, cy + 60, 460, 150); g.strokeRect(cx - 130, cy - 40, 120, 70);
      g.beginPath(); g.arc(cx + 120, cy - 5, 48, 0, 6.2832); g.stroke(); g.beginPath(); g.arc(cx + 120, cy - 5, 26, 0, 6.2832); g.stroke();
      g.setLineDash([6, 8]); g.beginPath(); g.moveTo(cx - 70, cy + 30); g.lineTo(cx - 70, cy + 60); g.moveTo(cx + 120, cy + 43); g.lineTo(cx + 120, cy + 60); g.stroke(); g.setLineDash([]);
      g.beginPath(); for (i = 0; i < 80; i++) { var yy = cy - 160 + i * 3.2, xx = cx - 300 + Math.sin(i * 0.8) * 22; if (i) g.lineTo(xx, yy); else g.moveTo(xx, yy); } g.stroke();
      g.textAlign = 'left'; g.fillText('ALPS RK12 / HALL EFFECT', cx - 230, cy + 240); g.fillText('SPRING 0.35 N', cx - 290, cy - 175); g.fillText('POLLING 1000 Hz', cx + 70, cy - 90);
    }
    // шевроны ProStreet
    g.fillStyle = 'rgba(245,160,40,.20)';
    for (i = 0; i < 9; i++) { var x = 30 + i * 58; g.beginPath(); g.moveTo(x, H - 90); g.lineTo(x + 26, H - 90); g.lineTo(x + 52, H - 60); g.lineTo(x + 26, H - 30); g.lineTo(x, H - 30); g.lineTo(x + 26, H - 60); g.closePath(); g.fill(); }
    // трафарет
    g.save(); g.translate(60, 110); g.rotate(-0.04);
    g.fillStyle = 'rgba(255,255,255,.10)'; g.font = 'italic 400 96px "Russo One", Impact, sans-serif'; g.textAlign = 'left';
    g.fillText(kind === 'L' ? 'PRO STREET' : kind === 'R' ? 'HALL / ALPS' : 'TUNING BAY 03', 0, 0);
    g.font = '700 22px "JetBrains Mono", monospace'; g.fillStyle = 'rgba(56,189,248,.35)'; g.fillText('GH-GARAGE // STICK LAB // REV.' + (kind === 'L' ? 'A' : kind === 'R' ? 'B' : 'C'), 4, 38);
    g.restore();
    // диагональная разметка
    g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 6;
    for (i = 0; i < 6; i++) { g.beginPath(); g.moveTo(W - 220 + i * 30, 0); g.lineTo(W - 20 + i * 30, 200); g.stroke(); }
    // мягкое затухание по краям
    var fg = g.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.9); fg.addColorStop(0, 'rgba(13,16,22,0)'); fg.addColorStop(1, 'rgba(13,16,22,.95)');
    g.fillStyle = fg; g.fillRect(0, 0, W, H);
    return c;
  }
  // витой кабель: спираль вокруг дуги A→B
  function coilCable(A, B, turns, radius, tube, sag) {
    var pts = [], N = Math.round(turns * 14), i, t, a, dir = B.clone().sub(A), len = dir.length(), u, v, base;
    dir.normalize(); u = new T.Vector3(0, 1, 0).cross(dir); if (u.length() < 0.01) u.set(1, 0, 0); u.normalize(); v = dir.clone().cross(u).normalize();
    for (i = 0; i <= N; i++) {
      t = i / N; a = t * turns * Math.PI * 2;
      base = A.clone().lerp(B, t); base.y -= Math.sin(Math.PI * t) * sag;
      pts.push(base.add(u.clone().multiplyScalar(Math.cos(a) * radius)).add(v.clone().multiplyScalar(Math.sin(a) * radius)));
    }
    return new T.TubeGeometry(new T.CatmullRomCurve3(pts), N * 3, tube, 6, false);
  }
  
  // ---------- антураж мастерской ----------
  function addWorkshop(world, env, shadows, scene) {
    var metalBlack = stdMat(0x101318, 0.5, 0.85, env), i, m, mesh;
    // стена, пол
    var wallTex = new T.CanvasTexture(wallCanvas()); wallTex.encoding = T.sRGBEncoding; wallTex.wrapS = T.RepeatWrapping; wallTex.repeat.set(3, 1);
    var wall = new T.Mesh(new T.PlaneGeometry(26, 10), new T.MeshStandardMaterial({ map: wallTex, roughness: 0.95, metalness: 0 }));
    wall.position.set(0, 5, -0.7); wall.receiveShadow = true; world.add(wall);
    var side, decTex = { L: wallDecalCanvas('L'), R: wallDecalCanvas('R'), B: wallDecalCanvas('B') }, dt;
    for (i = -1; i <= 1; i += 2) {
      dt = new T.CanvasTexture(decTex[i < 0 ? 'L' : 'R']); dt.encoding = T.sRGBEncoding; dt.anisotropy = 4;
      side = new T.Mesh(new T.PlaneGeometry(14, 10), new T.MeshStandardMaterial({ map: dt, roughness: 0.95, metalness: 0 }));
      side.rotation.y = -i * Math.PI / 2; side.position.set(i * 8.4, 5, 6.2); world.add(side);
      dt = new T.CanvasTexture(decTex[i < 0 ? 'R' : 'L']); dt.encoding = T.sRGBEncoding;
      side = new T.Mesh(new T.PlaneGeometry(5.2, 3.7), new T.MeshBasicMaterial({ map: dt, transparent: true, opacity: 0.8, depthWrite: false }));
      side.position.set(i * 7.4, 3.6, -0.68); world.add(side);
    }
    var floor = new T.Mesh(new T.PlaneGeometry(26, 16), new T.MeshStandardMaterial({ color: 0x0a0b0e, roughness: 0.55, metalness: 0.25, envMap: env, envMapIntensity: 0.35 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 6); floor.receiveShadow = true; world.add(floor);

    // тумба-основание + нижняя полка
    var cab = new T.Mesh(new T.BoxGeometry(11.7, 1.16, 1.0), metalBlack); cab.position.set(0, 0.58, 0.4); cab.castShadow = shadows; cab.receiveShadow = true; world.add(cab);
    for (i = 0; i < 6; i++) { mesh = new T.Mesh(new T.BoxGeometry(1.8, 0.9, 0.02), stdMat(0x181c23, 0.6, 0.7, env)); mesh.position.set(-4.85 + i * 1.94, 0.58, 0.91); world.add(mesh); mesh = new T.Mesh(new T.BoxGeometry(0.5, 0.04, 0.03), stdMat(0xb8c2d0, 0.3, 0.9, env)); mesh.position.set(-4.85 + i * 1.94, 0.9, 0.94); world.add(mesh); }
    var shelf = new T.Mesh(new T.BoxGeometry(11.7, 0.08, 1.0), stdMat(0x1a1e25, 0.7, 0.3, env)); shelf.position.set(0, 1.2, 0.4); shelf.receiveShadow = true; world.add(shelf);

    // стойка: задняя панель
    var woodTex = new T.CanvasTexture(woodCanvas()); woodTex.encoding = T.sRGBEncoding; woodTex.wrapS = woodTex.wrapT = T.RepeatWrapping; woodTex.repeat.set(3, 1);
    var back = new T.Mesh(new T.BoxGeometry(8.1, 3.45, 0.1), new T.MeshStandardMaterial({ map: woodTex, color: 0xffffff, roughness: 0.75, metalness: 0.02 }));
    back.position.set(0, 2.93, -0.05); back.receiveShadow = true; world.add(back);
    // каркас
    var px = [-4, -1.7, 1.7, 4];
    for (i = 0; i < px.length; i++) { mesh = new T.Mesh(new T.BoxGeometry(0.14, 3.55, 0.2), metalBlack); mesh.position.set(px[i], 2.93, 0.08); mesh.castShadow = shadows; world.add(mesh); }
    var top = new T.Mesh(new T.BoxGeometry(8.28, 0.16, 0.26), metalBlack); top.position.set(0, 4.69, 0.1); top.castShadow = shadows; world.add(top);
    mesh = new T.Mesh(new T.BoxGeometry(8.28, 0.1, 0.22), metalBlack); mesh.position.set(0, 1.27, 0.09); world.add(mesh);
    // LED-планка вдоль верхней перекладины
    var led = new T.Mesh(new T.BoxGeometry(7.9, 0.035, 0.035), new T.MeshBasicMaterial({ color: 0xffcf8b })); led.position.set(0, 4.595, 0.19); world.add(led);
    // тёплый янтарный свет сверху вниз по задней стенке: плавное затухание (3 опорные точки вместо линейного)
    var glowC = document.createElement('canvas'); glowC.width = 8; glowC.height = 128;
    var gg = glowC.getContext('2d'), grd = gg.createLinearGradient(0, 0, 0, 128); grd.addColorStop(0, 'rgba(255,184,108,.42)'); grd.addColorStop(0.35, 'rgba(255,184,108,.14)'); grd.addColorStop(1, 'rgba(255,184,108,0)');
    gg.fillStyle = grd; gg.fillRect(0, 0, 8, 128);
    var glowTex = new T.CanvasTexture(glowC);
    var glow = new T.Mesh(new T.PlaneGeometry(7.9, 1.7), new T.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    glow.position.set(0, 3.75, 0.16); world.add(glow);

    // лайтбокс-вывеска
    var signMat = new T.MeshBasicMaterial({ map: null });
    var box = new T.Mesh(new T.BoxGeometry(5.6, 1.05, 0.36), stdMat(0x0b0d10, 0.5, 0.8, env)); box.position.set(0, 5.5, 0.15); world.add(box);
    var face = new T.Mesh(new T.PlaneGeometry(5.4, 5.4 * 300 / 1600), signMat); face.position.set(0, 5.5, 0.335); world.add(face);
    for (i = -1; i <= 1; i += 2) { mesh = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 3, 8), metalBlack); mesh.position.set(i * 2.2, 7.2, 0.15); world.add(mesh); }
    var signGlow = new T.PointLight(0xffcf8b, 0.4, 7, 1.6); signGlow.position.set(0, 5.5, 1.4); world.add(signGlow);

    // крючки (pegs)
    var pegMat = stdMat(0xb8c2d0, 0.3, 0.95, env), peg;
    // боковые панели стенда (на них висят декоративные блистеры)
    var sideX = [-4.95, 4.95], sp2;
    for (i = 0; i < 2; i++) {
      sp2 = new T.Mesh(new T.BoxGeometry(1.45, 3.45, 0.1), new T.MeshStandardMaterial({ map: woodTex, color: 0xffffff, roughness: 0.75, metalness: 0.02 }));
      sp2.position.set(sideX[i], 2.93, -0.05); sp2.receiveShadow = true; world.add(sp2);
      mesh = new T.Mesh(new T.BoxGeometry(0.14, 3.55, 0.2), metalBlack); mesh.position.set(sideX[i] * 1.153, 2.93, 0.08); world.add(mesh);
      mesh = new T.Mesh(new T.BoxGeometry(1.6, 0.16, 0.26), metalBlack); mesh.position.set(sideX[i], 4.69, 0.1); world.add(mesh);
      mesh = new T.Mesh(new T.BoxGeometry(1.5, 0.1, 0.22), metalBlack); mesh.position.set(sideX[i], 1.27, 0.09); world.add(mesh);
      mesh = new T.Mesh(new T.BoxGeometry(1.4, 0.035, 0.035), new T.MeshBasicMaterial({ color: 0xffcf8b })); mesh.position.set(sideX[i], 4.595, 0.19); world.add(mesh);
      mesh = new T.Mesh(new T.PlaneGeometry(1.4, 1.7), new T.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); mesh.position.set(sideX[i], 3.75, 0.16); world.add(mesh);
      sp2 = new T.SpotLight(0xffcf8b, 1.6, 10, 0.9, 0.75, 1); sp2.position.set(sideX[i], 4.55, 0.9); sp2.target.position.set(sideX[i], 2.6, 0); scene.add(sp2); scene.add(sp2.target);
    }
    var allPegs = SLOTS.concat(SIDE);
    for (i = 0; i < allPegs.length; i++) {
      peg = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.34, 10), pegMat); peg.rotation.x = Math.PI / 2; peg.position.set(allPegs[i].x, allPegs[i].y, 0.17); peg.castShadow = shadows; world.add(peg);
      mesh = new T.Mesh(new T.SphereGeometry(0.024, 10, 8), pegMat); mesh.position.set(allPegs[i].x, allPegs[i].y, 0.34); world.add(mesh);
      mesh = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.015, 14), pegMat); mesh.rotation.x = Math.PI / 2; mesh.position.set(allPegs[i].x, allPegs[i].y, 0.008); world.add(mesh);
    }

    // ===== нижняя полка: мастерская (shY — верх полки) =====
    var shY = 1.24, ob;
    // 1) магнитный коврик-органайзер с ячейками под винты
    var orgTex = new T.CanvasTexture(organizerCanvas()); orgTex.encoding = T.sRGBEncoding;
    var org = new T.Group();
    ob = new T.Mesh(new T.BoxGeometry(1.5, 0.02, 0.72), stdMat(0x0e1015, 0.7, 0.2, env)); ob.position.y = 0.01; ob.receiveShadow = true; org.add(ob);
    ob = new T.Mesh(new T.PlaneGeometry(1.46, 0.7), new T.MeshStandardMaterial({ map: orgTex, roughness: 0.6, emissiveMap: orgTex, emissive: 0x335577, emissiveIntensity: 0.35 })); ob.rotation.x = -Math.PI / 2; ob.position.y = 0.0215; org.add(ob);
    var scMat = stdMat(0xc0c8d4, 0.3, 0.95, env), ci, cj, sk, scx, scz;
    for (cj = 0; cj < 2; cj++) for (ci = 0; ci < 4; ci++) {
      for (sk = 0; sk < 1 + ((ci + cj) % 3); sk++) {
        scx = -0.5625 + ci * 0.375 + (sk % 2 ? 0.06 : -0.05); scz = -0.18 + cj * 0.36 - 0.04 + sk * 0.04;
        ob = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.03, 8), scMat); ob.position.set(scx, 0.04, scz); ob.rotation.z = (sk % 2 ? 1.3 : 0.2); org.add(ob);
        ob = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.008, 8), scMat); ob.position.set(scx + (sk % 2 ? 0.014 : -0.008), 0.042, scz); org.add(ob);
      }
    }
    org.position.set(-3.3, shY + 0.01, 0.52); org.rotation.y = 0.05; org.traverse(function (o) { if (o.isMesh) o.castShadow = shadows; }); world.add(org);

    // 2) набор прецизионных отвёрток в подставке
    var rack = new T.Group(), hc = [0xf59e0b, 0x38bdf8, 0xdc2626, 0x22c55e, 0xe5e7eb, 0xa78bfa], sdi;
    ob = new T.Mesh(new T.BoxGeometry(0.95, 0.05, 0.17), stdMat(0x1c2027, 0.6, 0.3, env)); ob.position.y = 0.025; rack.add(ob);
    ob = new T.Mesh(new T.BoxGeometry(0.95, 0.035, 0.17), stdMat(0x232a35, 0.5, 0.4, env)); ob.position.y = 0.115; rack.add(ob);
    for (sdi = -1; sdi <= 1; sdi += 2) { ob = new T.Mesh(new T.BoxGeometry(0.03, 0.1, 0.17), stdMat(0x1c2027, 0.6, 0.3, env)); ob.position.set(sdi * 0.46, 0.07, 0); rack.add(ob); }
    for (sdi = 0; sdi < 6; sdi++) {
      ob = new T.Mesh(new T.CylinderGeometry(0.015, 0.018, 0.14, 12), stdMat(hc[sdi], 0.5, 0.1, env)); ob.position.set(-0.38 + sdi * 0.152, 0.205, 0); ob.castShadow = shadows; rack.add(ob);
      ob = new T.Mesh(new T.CylinderGeometry(0.019, 0.019, 0.03, 12), stdMat(0x111317, 0.6, 0.2, env)); ob.position.set(-0.38 + sdi * 0.152, 0.285, 0); rack.add(ob);
      ob = new T.Mesh(new T.CylinderGeometry(0.0045, 0.0045, 0.08, 8), scMat); ob.position.set(-0.38 + sdi * 0.152, 0.09, 0); rack.add(ob);
    }
    rack.position.set(-1.8, shY, 0.62); rack.rotation.y = -0.08; world.add(rack);

    // 3) баночки флюса и смазки
    var jars = [{ x: -0.75, col: 0xd9962a, txt: 'FLUX', lbl: '#d9962a' }, { x: -0.5, col: 0x38c7a8, txt: 'LUBE', lbl: '#38c7a8' }];
    jars.forEach(function (jr, ji) {
      var jg = new T.Group(), lt = new T.CanvasTexture(labelCanvas(jr.txt, '#0d1016', jr.lbl)); lt.encoding = T.sRGBEncoding;
      var glass = new T.MeshPhysicalMaterial({ color: 0xdfeaff, roughness: 0.05, transparent: true, opacity: 0.3, clearcoat: 1, envMap: env, envMapIntensity: 1.2, depthWrite: false });
      ob = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.11, 24), glass); ob.position.y = 0.055; ob.renderOrder = 2; jg.add(ob);
      ob = new T.Mesh(new T.CylinderGeometry(0.066, 0.066, 0.075, 24), new T.MeshStandardMaterial({ color: jr.col, roughness: 0.35, metalness: 0.1, emissive: jr.col, emissiveIntensity: 0.12 })); ob.position.y = 0.045; jg.add(ob);
      ob = new T.Mesh(new T.CylinderGeometry(0.0765, 0.0765, 0.05, 24, 1, true), new T.MeshStandardMaterial({ map: lt, roughness: 0.6 })); ob.position.y = 0.06; jg.add(ob);
      ob = new T.Mesh(new T.CylinderGeometry(0.079, 0.079, 0.028, 24), stdMat(0x0b0d10, 0.5, 0.4, env)); ob.position.y = 0.124; jg.add(ob);
      jg.position.set(jr.x, shY, 0.66 + ji * 0.04); jg.traverse(function (o) { if (o.isMesh && o.material !== glass) o.castShadow = shadows; }); world.add(jg);
    });

    // 4) пинцет
    var tw = new T.Group();
    for (sdi = -1; sdi <= 1; sdi += 2) {
      ob = new T.Mesh(new T.BoxGeometry(0.3, 0.006, 0.016), scMat); ob.position.set(0, 0.004, sdi * 0.007); ob.rotation.y = -sdi * 0.035; tw.add(ob);
      ob = new T.Mesh(new T.BoxGeometry(0.09, 0.01, 0.018), stdMat(0xdc2626, 0.5, 0.1, env)); ob.position.set(-0.11, 0.006, sdi * 0.012); tw.add(ob);
    }
    tw.position.set(0.15, shY + 0.003, 0.7); tw.rotation.y = 0.3; world.add(tw);

    // 5) разобранный модуль потенциометра (Alps / Hall Effect) с пружинками
    var pm = new T.Group(), pcb = stdMat(0x0f5a36, 0.45, 0.2, env), gold = stdMat(0xd4a017, 0.3, 0.95, env), blk = stdMat(0x0b0c0f, 0.5, 0.3, env), pk;
    ob = new T.Mesh(new T.BoxGeometry(0.46, 0.012, 0.32), pcb); ob.position.y = 0.012; pm.add(ob);
    for (pk = 0; pk < 7; pk++) { ob = new T.Mesh(new T.BoxGeometry(0.02, 0.004, 0.02), gold); ob.position.set(-0.19 + pk * 0.055, 0.02, 0.13); pm.add(ob); }
    ob = new T.Mesh(new T.BoxGeometry(0.06, 0.016, 0.06), blk); ob.position.set(0.1, 0.026, -0.02); pm.add(ob);                         // Hall-датчик на плате
    ob = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.014, 20), stdMat(0xaab4c8, 0.25, 0.95, env)); ob.position.set(0.1, 0.2, -0.02); pm.add(ob);   // магнит
    ob = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.04, 20), scMat); ob.position.set(-0.12, 0.17, -0.02); pm.add(ob);          // корпус Alps
    ob = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.07, 10), scMat); ob.position.set(-0.12, 0.225, -0.02); pm.add(ob);          // шток
    for (pk = -1; pk <= 1; pk++) { ob = new T.Mesh(new T.BoxGeometry(0.008, 0.05, 0.004), gold); ob.position.set(-0.12 + pk * 0.03, 0.12, 0.04); pm.add(ob); }
    ob = new T.Mesh(new T.TorusGeometry(0.075, 0.012, 10, 28), stdMat(0x232a35, 0.4, 0.6, env)); ob.rotation.x = Math.PI / 2; ob.position.set(0.0, 0.34, 0); pm.add(ob);   // кольцо гимбала
    var guideM = new T.MeshBasicMaterial({ color: 0x7cc8ff, transparent: true, opacity: 0.35 });
    [[0.1, 0.1], [-0.12, 0.085]].forEach(function (gp) { ob = new T.Mesh(new T.CylinderGeometry(0.0015, 0.0015, 0.16, 4), guideM); ob.position.set(gp[0], gp[1] + 0.03, gp[0] > 0 ? -0.02 : -0.02); pm.add(ob); });
    for (pk = 0; pk < 2; pk++) { ob = new T.Mesh(helix(0.022, 6, 0.16, 0.004), scMat); ob.position.set(0.32, 0.03, -0.08 + pk * 0.1); ob.rotation.y = pk * 0.5; pm.add(ob); }
    pm.position.set(1.5, shY, 0.58); pm.rotation.y = -0.2; pm.traverse(function (o) { if (o.isMesh) o.castShadow = shadows; }); world.add(pm);

    // запасные шляпки и рулон кабеля
    var cap = capGeometry(), cols = [0x38bdf8, 0xdc2626, 0xe5e7eb, 0x475569, 0xf59e0b];
    for (i = 0; i < 5; i++) {
      mesh = new T.Mesh(cap, stdMat(cols[i], 0.5, 0.15, env)); mesh.material.side = T.DoubleSide; mesh.scale.setScalar(0.26);
      mesh.position.set(2.75 + i * 0.34, shY + 0.03, 0.58 + (i % 2) * 0.12); mesh.rotation.y = i; mesh.castShadow = shadows; world.add(mesh);
    }
    mesh = new T.Mesh(new T.TorusGeometry(0.17, 0.03, 8, 28), stdMat(0x111317, 0.6, 0.1, env)); mesh.rotation.x = Math.PI / 2; mesh.position.set(4.5, shY + 0.03, 0.55); world.add(mesh);

    // ===== верстак на переднем плане =====
    var benchMat = new T.MeshStandardMaterial({ map: woodTex, color: 0xa8a8a8, roughness: 0.75, metalness: 0.05 });
    var bench = new T.Mesh(new T.BoxGeometry(7.2, 0.12, 2.3), benchMat); bench.position.set(0, 0.9, 2.9); bench.castShadow = shadows; bench.receiveShadow = true; world.add(bench);
    for (i = -1; i <= 1; i += 2) { mesh = new T.Mesh(new T.BoxGeometry(0.12, 0.84, 2.1), metalBlack); mesh.position.set(i * 3.4, 0.45, 2.9); world.add(mesh); }
    // неоновый коврик
    var mc = document.createElement('canvas'); mc.width = 512; mc.height = 256; var mg = mc.getContext('2d');
    mg.fillStyle = '#1c1e22'; mg.fillRect(0, 0, 512, 256); mg.strokeStyle = 'rgba(255,255,255,.05)'; mg.lineWidth = 1; // тёмно-серый матовый силикон, едва заметная сетка
    for (i = 0; i < 512; i += 32) { mg.beginPath(); mg.moveTo(i, 0); mg.lineTo(i, 256); mg.stroke(); } for (i = 0; i < 256; i += 32) { mg.beginPath(); mg.moveTo(0, i); mg.lineTo(512, i); mg.stroke(); }
    mg.strokeStyle = 'rgba(255,255,255,.09)'; mg.lineWidth = 3; mg.strokeRect(5, 5, 502, 246);
    var mt = new T.CanvasTexture(mc); mt.encoding = T.sRGBEncoding; mt.anisotropy = 4;
    var mat = new T.Mesh(new T.PlaneGeometry(4.2, 1.8), new T.MeshStandardMaterial({ map: mt, roughness: 0.92, metalness: 0 })); mat.rotation.x = -Math.PI / 2; mat.position.set(-0.4, 0.965, 2.8); mat.receiveShadow = true; world.add(mat);
    var neonM = new T.MeshBasicMaterial({ color: 0x2c3036 }), nb =[[4.2, 0.02, 0.02, 0, -0.9], [4.2, 0.02, 0.02, 0, 0.9], [0.02, 0.02, 1.8, -2.1, 0], [0.02, 0.02, 1.8, 2.1, 0]];
    nb.forEach(function (n) { var m2 = new T.Mesh(new T.BoxGeometry(n[0], n[1], n[2]), neonM); m2.position.set(-0.4 + n[3], 0.975, 2.8 + n[4]); world.add(m2); });
    var neonL = new T.PointLight(0xffd9a0, 0.25, 4.2, 1.6); neonL.position.set(-0.6, 1.35, 2.85); scene.add(neonL);

    // паяльная станция: блок с LED-дисплеем, регулятор температуры, витой провод, паяльник в подставке
    var st = new T.Group(), ledTex = new T.CanvasTexture(ledCanvas()); ledTex.encoding = T.sRGBEncoding;
    ob = new T.Mesh(new T.BoxGeometry(0.58, 0.22, 0.4), stdMat(0x1a1e26, 0.45, 0.6, env)); ob.position.y = 0.11; ob.castShadow = shadows; st.add(ob);
    ob = new T.Mesh(new T.BoxGeometry(0.6, 0.02, 0.42), stdMat(0x0b0d10, 0.5, 0.5, env)); ob.position.y = 0.01; st.add(ob);
    ob = new T.Mesh(new T.PlaneGeometry(0.34, 0.113), new T.MeshBasicMaterial({ map: ledTex })); ob.position.set(-0.07, 0.125, 0.2015); st.add(ob);
    ob = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.035, 24), stdMat(0xc0c8d4, 0.25, 0.95, env)); ob.rotation.x = Math.PI / 2; ob.position.set(0.19, 0.12, 0.215); st.add(ob);
    ob = new T.Mesh(new T.BoxGeometry(0.008, 0.03, 0.01), new T.MeshBasicMaterial({ color: 0xff9a2f })); ob.position.set(0.19, 0.145, 0.236); st.add(ob);
    for (i = 0; i < 2; i++) { ob = new T.Mesh(new T.BoxGeometry(0.05, 0.02, 0.02), stdMat(0x2b313c, 0.4, 0.5, env)); ob.position.set(-0.2 + i * 0.07, 0.04, 0.205); st.add(ob); }
    ob = new T.Mesh(new T.SphereGeometry(0.012, 10, 10), new T.MeshBasicMaterial({ color: 0x34d36c })); ob.position.set(0.24, 0.04, 0.205); st.add(ob);
    var dispL = new T.PointLight(0xff9a2f, 0.15, 1.2, 2); dispL.position.set(-0.07, 0.15, 0.45); st.add(dispL);
    // подставка + паяльник
    var hold = new T.Group();
    ob = new T.Mesh(new T.CylinderGeometry(0.12, 0.13, 0.04, 24), stdMat(0x1a1d23, 0.5, 0.7, env)); ob.position.y = 0.02; hold.add(ob);
    ob = new T.Mesh(helix(0.05, 5, 0.3, 0.011), scMat); ob.rotation.z = Math.PI / 2 - 0.6; ob.position.set(0, 0.18, 0); hold.add(ob);
    var iron = new T.Group();
    ob = new T.Mesh(new T.CylinderGeometry(0.036, 0.032, 0.34, 16), stdMat(0xf59e0b, 0.5, 0.1, env)); ob.position.y = 0.17; iron.add(ob);
    ob = new T.Mesh(new T.CylinderGeometry(0.018, 0.022, 0.15, 12), scMat); ob.position.y = -0.07; iron.add(ob);
    ob = new T.Mesh(new T.ConeGeometry(0.014, 0.1, 12), stdMat(0xe2e8f0, 0.2, 0.95, env)); ob.position.y = -0.2; ob.rotation.x = Math.PI; iron.add(ob);
    iron.position.set(-0.1, 0.27, 0); iron.rotation.z = 0.95; hold.add(iron);
    hold.position.set(0.88, 0, 0.04); st.add(hold);
    var cableM = stdMat(0x0a0a0c, 0.6, 0.1, env);
    ob = new T.Mesh(coilCable(new T.Vector3(0.28, 0.06, 0.12), new T.Vector3(0.98, 0.34, 0.04), 16, 0.016, 0.0055, 0.12), cableM); st.add(ob);
    st.position.set(2.45, 0.96, 2.5); st.rotation.y = -0.45; st.traverse(function (o) { if (o.isMesh) o.castShadow = shadows; }); world.add(st);
    // катушка припоя
    var sp3 = new T.Group(), solderM = stdMat(0xb9bcc2, 0.28, 0.95, env);
    for (i = -1; i <= 1; i += 2) { ob = new T.Mesh(new T.CylinderGeometry(0.135, 0.135, 0.012, 28), stdMat(0xc02626, 0.5, 0.1, env)); ob.position.y = 0.04 + i * 0.04; sp3.add(ob); }
    ob = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.08, 24), stdMat(0x7a1a1a, 0.6, 0.1, env)); ob.position.y = 0.04; sp3.add(ob);
    ob = new T.Mesh(new T.CylinderGeometry(0.108, 0.108, 0.07, 28), solderM); ob.position.y = 0.04; sp3.add(ob);
    ob = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0.1, 0.05, 0.04), new T.Vector3(0.22, 0.008, 0.1), new T.Vector3(0.36, 0.008, 0.02), new T.Vector3(0.5, 0.008, 0.12)]), 24, 0.006, 6, false), solderM); sp3.add(ob);
    sp3.position.set(1.15, 0.96, 3.3); sp3.rotation.y = 0.4; sp3.traverse(function (o) { if (o.isMesh) o.castShadow = shadows; }); world.add(sp3);
    // оплётка для выпайки
    var br = new T.Group(), copper = stdMat(0xb87333, 0.35, 0.9, env);
    ob = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.034, 24), stdMat(0xe5e7eb, 0.4, 0.1, env)); ob.position.y = 0.017; br.add(ob);
    ob = new T.Mesh(new T.CylinderGeometry(0.066, 0.066, 0.026, 24), copper); ob.position.y = 0.037; br.add(ob);
    ob = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0.05, 0.04, 0.05), new T.Vector3(0.18, 0.008, 0.12), new T.Vector3(0.3, 0.008, 0.06), new T.Vector3(0.42, 0.008, 0.16)]), 24, 0.008, 6, false), copper); ob.scale.y = 0.4; br.add(ob);
    br.position.set(3.0, 0.96, 3.2); br.rotation.y = -0.5; world.add(br);

    // геймпад на неоновом коврике: глянцевый корпус, кнопки, курки и светящаяся полоса тачпада
    var pad = new T.Group();
    var glossBody = new T.MeshPhysicalMaterial({ color: 0x151b28, roughness: 0.22, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, envMap: env, envMapIntensity: 1.2 });
    var glossBtn = function (col) { return new T.MeshPhysicalMaterial({ color: col, roughness: 0.1, metalness: 0.2, clearcoat: 1, envMap: env, envMapIntensity: 1.4, emissive: col, emissiveIntensity: 0.18 }); };
    mesh = new T.Mesh(new T.CapsuleGeometry(0.2, 0.62, 8, 20), glossBody); mesh.rotation.z = Math.PI / 2; mesh.scale.set(1, 1, 0.7); mesh.position.y = 0.13; pad.add(mesh);
    for (i = -1; i <= 1; i += 2) { mesh = new T.Mesh(new T.CapsuleGeometry(0.15, 0.34, 6, 16), glossBody); mesh.position.set(i * 0.48, 0.12, 0.2); mesh.rotation.x = 0.35; mesh.rotation.z = i * 0.3; mesh.scale.z = 0.75; pad.add(mesh); }
    for (i = -1; i <= 1; i += 2) {
      mesh = new T.Mesh(new T.CylinderGeometry(0.07, 0.075, 0.06, 20), stdMat(0x0b0d10, 0.4, 0.3, env)); mesh.position.set(i * 0.2, 0.3, 0.06 + (i > 0 ? 0.16 : -0.02)); pad.add(mesh);
      mesh = new T.Mesh(new T.TorusGeometry(0.074, 0.008, 8, 28), new T.MeshBasicMaterial({ color: 0x6fd0ff })); mesh.rotation.x = Math.PI / 2; mesh.position.set(i * 0.2, 0.328, 0.06 + (i > 0 ? 0.16 : -0.02)); pad.add(mesh);
      // курки и бамперы
      mesh = new T.Mesh(new T.BoxGeometry(0.17, 0.07, 0.1), glossBody); mesh.position.set(i * 0.4, 0.2, -0.36); mesh.rotation.x = -0.25; pad.add(mesh);
      mesh = new T.Mesh(new T.CapsuleGeometry(0.035, 0.2, 4, 10), glossBtn(0x1d2535)); mesh.rotation.z = Math.PI / 2; mesh.position.set(i * 0.4, 0.27, -0.27); pad.add(mesh);
    }
    var bc = [0xdc2626, 0xf59e0b, 0x22c55e, 0x38bdf8], bp = [[0, 0.07], [0.07, 0], [0, -0.07], [-0.07, 0]];
    for (i = 0; i < 4; i++) { mesh = new T.Mesh(new T.CylinderGeometry(0.033, 0.033, 0.034, 16), glossBtn(bc[i])); mesh.position.set(0.42 + bp[i][0], 0.275, -0.02 + bp[i][1]); pad.add(mesh); }
    var dpadM = glossBtn(0xe5eaf3);
    mesh = new T.Mesh(new T.BoxGeometry(0.15, 0.03, 0.045), dpadM); mesh.position.set(-0.4, 0.275, -0.02); pad.add(mesh);
    mesh = new T.Mesh(new T.BoxGeometry(0.045, 0.03, 0.15), dpadM); mesh.position.set(-0.4, 0.275, -0.02); pad.add(mesh);
    // тачпад + светящаяся полоса-индикатор
    mesh = new T.Mesh(new T.BoxGeometry(0.24, 0.01, 0.11), stdMat(0x07090d, 0.15, 0.5, env)); mesh.position.set(0, 0.285, -0.12); pad.add(mesh);
    for (i = -1; i <= 1; i += 2) { mesh = new T.Mesh(new T.BoxGeometry(0.012, 0.012, 0.12), new T.MeshBasicMaterial({ color: 0x4cc9ff })); mesh.position.set(i * 0.13, 0.287, -0.12); pad.add(mesh); }
    mesh = new T.Mesh(new T.BoxGeometry(0.25, 0.006, 0.01), new T.MeshBasicMaterial({ color: 0x7ddcff })); mesh.position.set(0, 0.292, -0.185); pad.add(mesh);
    for (i = 0; i < 4; i++) { mesh = new T.Mesh(new T.SphereGeometry(0.008, 8, 8), new T.MeshBasicMaterial({ color: i < 3 ? 0x22c55e : 0x1f2937 })); mesh.position.set(-0.045 + i * 0.03, 0.29, 0.0); pad.add(mesh); }
    pad.position.set(-1.7, 0.98, 2.9); pad.rotation.y = 0.55; pad.scale.setScalar(1.15); pad.traverse(function (o) { if (o.isMesh) o.castShadow = shadows; });
    world.add(pad);
    // контурный свет сверху на геймпад
    var padSpot = new T.SpotLight(0xffe2bd, 0.9, 6, 0.42, 0.8, 1); padSpot.position.set(-2.3, 3.0, 3.8); padSpot.target.position.set(-1.7, 1.1, 2.9); scene.add(padSpot); scene.add(padSpot.target);
    var rimL = new T.PointLight(0xffc88a, 0.2, 2.2, 1.8); rimL.position.set(-1.7, 1.4, 2.6); scene.add(rimL);
    return signMat;
  }

  // ---------- основной конструктор ----------
  function create(opts) {
    var canvas = opts.canvas, stage = opts.stage || canvas.parentNode;
    var mobile = window.innerWidth <= 760;
    TS = mobile ? 1 : 2;
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, antialias: !mobile, alpha: false, powerPreference: 'high-performance' });
    } catch (e) { return null; }
    if (!renderer.getContext()) return null;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    var shadows = !mobile;
    if (shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; }

    var scene = new T.Scene();
    scene.background = new T.Color(0x07080b);
    scene.fog = new T.Fog(0x07080b, 14, 30);
    var world = new T.Group(); scene.add(world);

    var camera = new T.PerspectiveCamera(38, 1, 0.1, 60);
    var controls = new T.OrbitControls(camera, canvas);
    controls.enableDamping = true; controls.dampingFactor = 0.09; controls.enablePan = false;
    controls.minDistance = 1.3; controls.maxDistance = 13; controls.rotateSpeed = 0.5; controls.zoomSpeed = 0.7;
    controls.minPolarAngle = 1.05; controls.maxPolarAngle = 1.8; controls.minAzimuthAngle = -1.1; controls.maxAzimuthAngle = 1.1;

    // окружение и свет
    var pm = new T.PMREMGenerator(renderer), envTex = new T.CanvasTexture(envCanvas());
    envTex.mapping = T.EquirectangularReflectionMapping; envTex.encoding = T.sRGBEncoding;
    var env = pm.fromEquirectangular(envTex).texture; pm.dispose(); scene.environment = env;
    scene.add(new T.HemisphereLight(0x4a4034, 0x050608, 0.5));
    var sx = [-2.85, 0, 2.85], i, sp;
    for (i = 0; i < 3; i++) {
      sp = new T.SpotLight(0xffcf8b, 2.2, 12, 0.95, 0.75, 1);
      sp.position.set(sx[i], 4.55, 0.9); sp.target.position.set(sx[i], 2.6, 0);
      if (shadows) { sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0005; sp.shadow.radius = 4; }
      scene.add(sp); scene.add(sp.target);
    }
    var rim = new T.PointLight(0xffb070, 0.3, 14, 1.5); rim.position.set(-6, 3.2, 3); scene.add(rim);
    var warm = new T.PointLight(0xffa860, 0.5, 9, 1.5); warm.position.set(3.2, 2.2, 3.4); scene.add(warm);

    var signMat = addWorkshop(world, env, shadows, scene);

    // ----- карточки и стойки (страницы стенда) -----
    var aniso = mobile ? 2 : renderer.capabilities.getMaxAnisotropy(), texCache = {}, byId = {}, pickables = [], pageOf = {};
    var items = opts.items.slice();
    items.forEach(function (it, ix) { it.__ix = ix; });
    function rank(it) { return it.featured ? 0 : it.category === 'sticks' ? 1 : 2; }
    function worthy(it) { return !!it.featured || it.category === 'sticks'; }
    items.sort(function (a, b) { return rank(a) - rank(b) || a.__ix - b.__ix; });

    // план стоек: до 8 товаров на стойку — 2 hero (featured / стики) + 6 в центральной сетке 3×2
    var pages = [], pi0, k0;
    for (pi0 = 0; pi0 === 0 || pi0 < items.length; pi0 += PAGE_SIZE) {
      var chunk = items.slice(pi0, pi0 + PAGE_SIZE), heroes = [null, null], rest = [], h0 = 0, free = [], si;
      // товары с явным слотом (it.slot: left-hero, right-hero, center-R-C) встают ровно на свой крючок
      for (k0 = 0; k0 < chunk.length; k0++) {
        si = SLOT_NAMES.indexOf(chunk[k0].slot);
        if (si >= 0 && !(si < 2 ? heroes[si] : rest[si - 2])) { if (si < 2) heroes[si] = chunk[k0]; else rest[si - 2] = chunk[k0]; } else free.push(chunk[k0]);
      }
      // остальные — по прежней схеме: в свободные hero-слоты (featured / стики), затем в свободные ячейки сетки
      for (k0 = 0; k0 < free.length; k0++) {
        while (h0 < 2 && heroes[h0]) h0++;
        if (h0 < 2 && (chunk.length > 6 || worthy(free[k0]))) heroes[h0++] = free[k0];
        else { for (si = 0; si < 6 && rest[si]; si++) { /* ищем свободную ячейку */ } rest[si] = free[k0]; }
      }
      pages.push({ index: pages.length, heroes: heroes, rest: rest, built: false, cards: [], group: null, used: 0 });
      chunk.forEach(function (it) { pageOf[it.id] = pages.length - 1; });
    }
    var useTick = 0, MAX_BUILT = mobile ? 3 : 2; // текстуры карточек в 2× — держим в памяти меньше стоек

    function variantFor(it) { return it.decor ? { colorHex: it.colorHex, colorName: it.colorName, image: it.image, cardBg: it.cardBg, cardBgWin: it.cardBgWin } : opts.getVariant(it); }
    function accentFor(it, v) {
      if (it.accentColor) return it.accentColor;
      return lum(v.colorHex) < 0.14 ? (opts.accent && opts.accent[it.category]) || '#38bdf8' : v.colorHex;
    }
    function cardTex(c, v) {
      var key = c.item.id + '|' + v.colorHex + '|' + (c.hero ? 1 : 0), e = texCache[key];
      if (!e) {
        if (c.item.decor) e = drawDecor(c.item, c.hero);
        else { c.item.__tag = c.item.tagLabel || (opts.tag ? opts.tag(c.item.category) : c.item.category); e = drawCard(c.item, v, c.hero, accentFor(c.item, v)); }
        e.tex = canvasTex(e.canvas, renderer, aniso); e.canvas = null;
        texCache[key] = e;
      }
      c.keys[key] = 1;
      return e;
    }

    function buildCard(it, hero) {
      var v = variantFor(it), c = { item: it, hero: hero, mats: [], tints: [], hv: 0, fv: 0, phase: Math.random() * 6, baseZ: 0.12, keys: {} };
      var cw = hero ? 1.6 : 0.9, e = cardTex(c, v), ch = cw * e.H / e.W;
      var holeY = (e.H / 2 - 46) / e.H * ch;
      var grp = new T.Group(); c.group = grp;
      // подложка
      var cm = new T.MeshStandardMaterial({ map: e.tex, roughness: 0.72, metalness: 0.05, alphaTest: 0.5, side: T.DoubleSide, envMap: env, envMapIntensity: 0.35 });
      var card = new T.Mesh(new T.PlaneGeometry(cw, ch), cm); card.position.y = -holeY; card.castShadow = shadows; card.receiveShadow = true; grp.add(card);
      c.cardMat = cm; c.mats.push({ m: cm, base: new T.Color(1, 1, 1), op: 1 });
      // мягкая тень на задней стенке (общая текстура, в c.keys не входит — не удаляется при выгрузке стойки)
      var shk = 'wsh|' + (hero ? 1 : 0), shx = texCache[shk], shH = Math.round(256 * ch / cw);
      if (!shx) {
        var sc2 = document.createElement('canvas'), sg2; sc2.width = 256; sc2.height = shH; sg2 = sc2.getContext('2d');
        sg2.shadowColor = 'rgba(0,0,0,.95)'; sg2.shadowBlur = 22; sg2.shadowOffsetX = 4000; sg2.fillStyle = '#000';
        sg2.beginPath(); rr(sg2, 36 - 4000, 36, 184, shH - 72, 14); sg2.fill();
        shx = { tex: canvasTex(sc2, renderer, aniso) }; texCache[shk] = shx;
      }
      c.wsh = new T.Mesh(new T.PlaneGeometry(cw * 256 / 184, ch * shH / (shH - 72)), new T.MeshBasicMaterial({ map: shx.tex, transparent: true, opacity: 0.55, depthWrite: false }));
      c.wsh.position.set(0.03, -holeY - 0.05, 0.004 - c.baseZ); c.wsh.renderOrder = 1; grp.add(c.wsh);
      // толщина картонной подложки (~3.5 мм при ширине блистера ≈ 11 см): тёмный торец позади лицевой плоскости
      var cover = it.decor && v.cardBg, topCut = cover ? 0 : 56 / e.H * ch, slab = new T.Mesh(
        new T.ExtrudeGeometry(rrShape(cw * 0.996, ch - topCut, (cover ? 30 : 34) / e.W * cw), { depth: 0.03, bevelEnabled: false, curveSegments: 6 }),
        new T.MeshStandardMaterial({ color: 0x2b241c, roughness: 0.9, metalness: 0 }));
      slab.position.set(0, -holeY - topCut / 2, -0.032); slab.castShadow = shadows; slab.receiveShadow = true; grp.add(slab);
      // контур-подсветка
      var om = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
      var out = new T.Mesh(new T.PlaneGeometry(cw * 1.05, ch * 1.035), om); out.position.set(0, -holeY, -0.006); grp.add(out); c.outMat = om;
      // блистер
      var bw = (e.win.x1 - e.win.x0) / e.W * cw, bh = (e.win.y1 - e.win.y0) / e.H * ch;
      var bcx = ((e.win.x0 + e.win.x1) / 2 - e.W / 2) / e.W * cw, bcy = -((e.win.y0 + e.win.y1) / 2 - e.H / 2) / e.H * ch - holeY;
      var depth = hero || it.decor ? 0.2 : 0.15, bev = 0.035;
      var bm = new T.MeshPhysicalMaterial({
        color: 0xbcd4e6, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.07, clearcoat: 1, clearcoatRoughness: 0.04,
        envMap: env, envMapIntensity: 0.7, depthWrite: false, side: T.FrontSide
      });
      if (!mobile) { bm.transmission = 0; }
      var bub = new T.Mesh(new T.ExtrudeGeometry(rrShape(bw - bev * 2, bh - bev * 2, 0.07), { depth: depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 6, curveSegments: 10 }), bm);
      bub.position.set(bcx, bcy, 0.006 + bev); bub.renderOrder = 4; grp.add(bub);
      c.mats.push({ m: bm, base: new T.Color(0xbcd4e6), op: 0.07 });
      var fm = new T.MeshStandardMaterial({ color: 0xdfe8f2, roughness: 0.25, transparent: true, opacity: 0.1, envMap: env, depthWrite: false });
      var fl = new T.Mesh(new T.ExtrudeGeometry(rrShape(bw + 0.05, bh + 0.05, 0.09), { depth: 0.005, bevelEnabled: false, curveSegments: 8 }), fm);
      fl.position.set(bcx, bcy, 0.004); fl.renderOrder = 3; grp.add(fl); c.mats.push({ m: fm, base: new T.Color(0xdfe8f2), op: 0.1 });
      // предмет внутри
      var built = it.decor ? buildCar(it, env) : buildItem(it, v, hero, env), wrap = new T.Group(); wrap.add(built.obj);
      if (it.decor) { built.obj.rotation.y = -0.6; built.obj.rotation.x = 0.1; }
      var box = new T.Box3().setFromObject(built.obj), size = box.getSize(new T.Vector3()), ctr = box.getCenter(new T.Vector3());
      built.obj.position.sub(ctr);
      var s = Math.min(bw * 0.8 / size.x, bh * 0.8 / size.y, (depth + bev) * 1.5 / size.z);
      wrap.scale.setScalar(s); wrap.position.set(bcx, bcy, 0.006 + bev + depth * 0.5);
      wrap.traverse(function (o) { if (o.isMesh) { o.castShadow = shadows; if (o.material && o.material.color && built.tints.indexOf(o.material) === -1) c.mats.push({ m: o.material, base: o.material.color.clone(), op: 1 }); } });
      built.tints.forEach(function (m) { c.mats.push({ m: m, base: m.color.clone(), op: 1, tint: true }); });
      grp.add(wrap);
      c.proc = wrap; c.win = { bw: bw, bh: bh, bcx: bcx, bcy: bcy, z0: 0.006 + bev, depth: depth }; c.grp = grp;

      c.bub = bub; c.fl = fl; c.bubBase = { w: bw, h: bh };
      bub.userData.card = c; card.userData.card = c;
      c.pick = [card, bub]; c.cw = cw; c.ch = ch; c.holeY = holeY; c.metaE = e;
      applyArt(c, v);
      return c;
    }

    // ----- 2D-изображения: товар внутри купола (variant.image) и готовая подложка (variant.cardBg) -----
    // Пути — относительные (без ведущего «/»), поэтому работают и локально, и на GitHub Pages. Нет файла — остаётся процедурный fallback.
    var imgCache = {};
    function normPath(pth) { return String(pth || '').replace(/^\s+|\s+$/g, '').replace(/^\/+/, ''); }
    function loadImg(pth, cb, ecb, quiet) { // quiet: 404 — штатная ситуация (PNG товара ещё не добавлен), пишем warn, а не error
      pth = normPath(pth); if (!pth) return;
      var r = imgCache[pth], im;
      if (r) {
        if (r.state === 'ok') cb(r);
        else if (r.state === 'loading') { r.cbs.push(cb); if (ecb) r.ecbs.push(ecb); }
        else if (ecb) ecb(r);
        return;
      }
      r = imgCache[pth] = { state: 'loading', cbs: [cb], ecbs: ecb ? [ecb] : [], path: pth };
      var full = pth;
      try { full = new URL(pth, window.location.href).href; } catch (e0) { /* старый браузер — покажем относительный путь */ }
      r.url = full;
      if (window.console && console.log) console.log('[Garage3D] старт загрузки текстуры: ' + full);
      im = new Image();
      if (/^https?:/i.test(pth)) im.crossOrigin = 'anonymous';
      im.onload = function () { if (window.console && console.log) console.log('[Garage3D] cardBg/image ' + full + ' → loaded (' + im.naturalWidth + '×' + im.naturalHeight + ')'); r.state = 'ok'; r.img = im; r.w = im.naturalWidth || 1; r.h = im.naturalHeight || 1; var l = r.cbs; r.cbs = []; l.forEach(function (fn) { try { fn(r); } catch (e) { if (window.console && console.error) console.error('[Garage3D] ошибка применения текстуры ' + full + ':', e); } }); };
      im.onerror = function () { r.state = 'fail'; r.cbs = []; var el = r.ecbs; r.ecbs = []; el.forEach(function (fn) { try { fn(r); } catch (e2) { /* не роняем сцену */ } }); var em = '[Garage3D] cardBg/image ' + full + ' → error (не удалось загрузить: 404 или неверный путь; сайт открыт с ' + window.location.href + ')' + (quiet ? ' — рисуется процедурная заглушка' : ''); if (window.console) { if (quiet && console.warn) console.warn(em); else if (console.error) console.error(em); } };
      im.src = pth;
    }
    function recTex(r) {
      if (!r.tex) { r.tex = new T.Texture(r.img); r.tex.encoding = T.sRGBEncoding; r.tex.anisotropy = Math.min(aniso, renderer.capabilities.getMaxAnisotropy()); r.tex.needsUpdate = true; }
      return r.tex;
    }
    function recShadowTex(r) {
      if (!r.shadowTex) {
        var cw = 256, ch = Math.max(16, Math.round(256 * r.h / r.w)), cv = document.createElement('canvas'), g;
        if (ch > 256) { ch = 256; cw = Math.max(16, Math.round(256 * r.w / r.h)); }
        cv.width = cw; cv.height = ch; g = cv.getContext('2d');
        try { g.filter = 'blur(5px)'; } catch (e) { /* без blur — жёсткая тень */ }
        g.drawImage(r.img, 8, 8, cw - 16, ch - 16);
        g.filter = 'none'; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, cw, ch);
        r.shadowTex = new T.CanvasTexture(cv);
      }
      return r.shadowTex;
    }
    function showProc(c) { if (c.coverOnly) return; c.proc.visible = true; if (c.imgGroup) c.imgGroup.visible = false; }
    function showImage(c, r) {
      if (c.coverOnly) return;
      var W = c.win, a = r.w / r.h, mw = W.bw * 0.86, mh = W.bh * 0.86, pw = mw, ph = pw / a;
      if (ph > mh) { ph = mh; pw = ph * a; }
      if (!c.imgGroup) {
        c.imgGroup = new T.Group(); c.imgGroup.position.set(W.bcx, W.bcy, 0);
        c.shMat = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
        c.shMesh = new T.Mesh(new T.PlaneGeometry(1, 1), c.shMat); c.shMesh.renderOrder = 2; c.imgGroup.add(c.shMesh);
        c.imMat = new T.MeshBasicMaterial({ transparent: true, alphaTest: 0.02, opacity: 0, color: 0xf2f2f2 });
        c.imMesh = new T.Mesh(new T.PlaneGeometry(1, 1), c.imMat); c.imMesh.renderOrder = 3; c.imgGroup.add(c.imMesh);
        c.grp.add(c.imgGroup);
      }
      c.imMat.map = recTex(r); c.imMat.needsUpdate = true;
      c.shMat.map = recShadowTex(r); c.shMat.needsUpdate = true;
      c.imMesh.scale.set(pw, ph, 1); c.imMesh.position.set(0, 0, W.z0 + W.depth * 0.42);
      c.shMesh.scale.set(pw * 1.08, ph * 1.08, 1); c.shMesh.position.set(0.022, -0.03, W.z0 * 0.7 + 0.004);
      c.imMat.opacity = 0; c.shMat.opacity = 0; c.imgFade = true; c.imgRec = r;
      c.proc.visible = false; c.imgGroup.visible = true;
    }
    // подложка из cardBg: вписываем картинку в силуэт блистера (язычок, скругления, отверстие подвеса)
    // ----- обложка машинки: обрезка по контуру карточки и объём блистера -----
    var COVER_WIN = { x0: 0.07, x1: 0.93, y0: 0.655, y1: 0.965 }; // окно блистера в долях карточки (v.cardBgWin переопределяет)
    // ищем прямоугольник самой карточки внутри исходника: белые/светлые поля отбрасываются (+2px запаса от каймы)
    function coverRect(r) {
      if (r.crop) return r.crop;
      var cr = { x: 0, y: 0, w: r.w, h: r.h };
      try {
        var cv = document.createElement('canvas'), g, d, x, y, i, rc = [], cc = [], x0 = -1, x1 = -1, y0 = -1, y1 = -1;
        cv.width = r.w; cv.height = r.h; g = cv.getContext('2d'); g.drawImage(r.img, 0, 0);
        d = g.getImageData(0, 0, r.w, r.h).data;
        for (y = 0; y < r.h; y++) rc[y] = 0;
        for (x = 0; x < r.w; x++) cc[x] = 0;
        for (y = 0; y < r.h; y++) for (x = 0; x < r.w; x++) { i = (y * r.w + x) * 4; if (d[i] + d[i + 1] + d[i + 2] < 690) { rc[y]++; cc[x]++; } }
        for (y = 0; y < r.h; y++) if (rc[y] > r.w * 0.2) { if (y0 < 0) y0 = y; y1 = y; }
        for (x = 0; x < r.w; x++) if (cc[x] > r.h * 0.2) { if (x0 < 0) x0 = x; x1 = x; }
        if (x0 >= 0 && y0 >= 0 && x1 - x0 > r.w * 0.3 && y1 - y0 > r.h * 0.3) cr = { x: x0 + 2, y: y0 + 2, w: x1 - x0 - 3, h: y1 - y0 - 3 };
      } catch (e) { if (window.console && console.warn) console.warn('[Garage3D] не удалось определить границы карточки ' + r.path + ' (без обрезки):', e); }
      r.crop = cr;
      if (window.console && console.log) console.log('[Garage3D] контур карточки ' + r.path + ': x=' + cr.x + ' y=' + cr.y + ' ' + cr.w + '×' + cr.h + ' (исходник ' + r.w + '×' + r.h + ')');
      return cr;
    }
    // какая часть исходника ложится на весь холст (почти та же пропорция — растягиваем, иначе cover)
    function coverMap(r, e) {
      var cr = coverRect(r), ca = cr.w / cr.h, ta = e.W / e.H, sw, sh;
      if (Math.abs(ca / ta - 1) < 0.05) return { sx: cr.x, sy: cr.y, sw: cr.w, sh: cr.h };
      if (ca > ta) { sh = cr.h; sw = sh * ta; return { sx: cr.x + (cr.w - sw) / 2, sy: cr.y, sw: sw, sh: sh }; }
      sw = cr.w; sh = sw / ta; return { sx: cr.x, sy: cr.y + (cr.h - sh) / 2, sw: sw, sh: sh };
    }
    function depthTex(c, key, w, h, draw) {
      var x = texCache[key], cv, g;
      if (!x) { cv = document.createElement('canvas'); cv.width = w * TS; cv.height = h * TS; g = cv.getContext('2d'); g.scale(TS, TS); draw(g); x = { tex: canvasTex(cv, renderer, aniso) }; texCache[key] = x; }
      c.keys[key] = 1;
      return x.tex;
    }
    // объём: мягкая тень, приподнятая вставка с окном блистера (параллакс при наклоне) и пластиковый блик поверх пузыря
    function addCoverDepth(c, r, e, v) {
      var w = v.cardBgWin || COVER_WIN, k = 'dep|' + r.path + '|' + (c.hero ? 1 : 0), bw = (w.x1 - w.x0) * c.cw, bh = (w.y1 - w.y0) * c.ch;
      if (c.depthKey === k) return;
      var cx = ((w.x0 + w.x1) / 2 - 0.5) * c.cw, cy = -((w.y0 + w.y1) / 2 - 0.5) * c.ch - c.holeY, W = c.win;
      var pw = 512, ph = Math.max(64, Math.round(512 * bh / bw)), rad = Math.round(0.07 / bw * pw), m = coverMap(r, e), mk;
      if (c.depthGrp) c.grp.remove(c.depthGrp);
      c.depthKey = k;
      // сам стеклянный пузырь подгоняем под окно с машинкой на обложке
      c.bub.scale.set(bw / c.bubBase.w, bh / c.bubBase.h, 1); c.bub.position.x = cx; c.bub.position.y = cy;
      c.fl.scale.set((bw + 0.05) / (c.bubBase.w + 0.05), (bh + 0.05) / (c.bubBase.h + 0.05), 1); c.fl.position.x = cx; c.fl.position.y = cy;
      W.bw = bw; W.bh = bh; W.bcx = cx; W.bcy = cy;
      var grp = new T.Group(), zTop = W.z0 + W.depth + 0.045, sw = Math.round(pw * 1.18), sh = Math.round(ph * 1.16);
      function mesh(tex, mw, mh, px, py, pz, order, op) {
        var mt = new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, alphaTest: 0.01 }), ms = new T.Mesh(new T.PlaneGeometry(mw, mh), mt);
        ms.position.set(px, py, pz); ms.renderOrder = order; grp.add(ms); return ms;
      }
      // 1) тень под вставкой
      mk = depthTex(c, k + '|s', sw, sh, function (g) {
        g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 30; g.shadowOffsetX = 4000; g.fillStyle = '#000';
        g.beginPath(); rr(g, (sw - pw) / 2 - 4000, (sh - ph) / 2, pw, ph, rad); g.fill();
      });
      mesh(mk, bw * sw / pw, bh * sh / ph, cx + 0.016, cy - 0.026, 0.007, 2, 0.75);
      // 2) приподнятая вставка: фрагмент обложки в окне блистера, с кромкой и затемнением вглубь
      mk = depthTex(c, k + '|i', pw, ph, function (g) {
        g.save(); g.beginPath(); rr(g, 0, 0, pw, ph, rad); g.clip();
        g.drawImage(r.img, m.sx + w.x0 * m.sw, m.sy + w.y0 * m.sh, (w.x1 - w.x0) * m.sw, (w.y1 - w.y0) * m.sh, 0, 0, pw, ph);
        var lg = g.createLinearGradient(0, 0, 0, ph); lg.addColorStop(0, 'rgba(255,255,255,.08)'); lg.addColorStop(0.35, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.24)');
        g.fillStyle = lg; g.fillRect(0, 0, pw, ph);
        g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 10; g.beginPath(); rr(g, 0, 0, pw, ph, rad); g.stroke();
        g.restore();
        g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 2; g.beginPath(); rr(g, 4, 4, pw - 8, ph - 8, rad - 3); g.stroke();
      });
      mesh(mk, bw, bh, cx, cy, W.z0 + 0.03, 3, 1);
      // 3) пластиковый блик на выпуклой крышке пузыря
      mk = depthTex(c, k + '|g', pw, ph, function (g) {
        g.save(); g.beginPath(); rr(g, 0, 0, pw, ph, rad); g.clip();
        var lg = g.createLinearGradient(0, 0, pw, ph * 0.7);
        lg.addColorStop(0, 'rgba(255,255,255,.30)'); lg.addColorStop(0.24, 'rgba(255,255,255,.08)'); lg.addColorStop(0.32, 'rgba(255,255,255,0)');
        lg.addColorStop(0.55, 'rgba(255,255,255,0)'); lg.addColorStop(0.62, 'rgba(255,255,255,.11)'); lg.addColorStop(0.7, 'rgba(255,255,255,0)');
        g.fillStyle = lg; g.fillRect(0, 0, pw, ph);
        var vg = g.createLinearGradient(0, 0, 0, ph); vg.addColorStop(0, 'rgba(255,255,255,.10)'); vg.addColorStop(0.15, 'rgba(255,255,255,0)'); vg.addColorStop(0.85, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.20)');
        g.fillStyle = vg; g.fillRect(0, 0, pw, ph);
        g.strokeStyle = 'rgba(255,255,255,.38)'; g.lineWidth = 6; g.beginPath(); rr(g, 0, 0, pw, ph, rad); g.stroke();
        g.restore();
      });
      mesh(mk, bw, bh, cx, cy, zTop, 6, 1);
      c.grp.add(grp); c.depthGrp = grp;
    }
    function composeBg(c, r, e) {
      if (c.item.decor) {
        // цельная обложка: контур строго по карточке, без светлых полей исходника и без отверстия подвеса
        var ck = 'cov|' + r.path + '|' + (c.hero ? 1 : 0), cx2 = texCache[ck];
        if (!cx2) {
          var CW = e.W, CH = e.H, cvv = document.createElement('canvas'), gg, mm = coverMap(r, e), rd = 30;
          cvv.width = CW * TS; cvv.height = CH * TS; gg = cvv.getContext('2d'); gg.scale(TS, TS);
          gg.save(); gg.beginPath(); rr(gg, 0, 0, CW, CH, rd); gg.clip();
          gg.drawImage(r.img, mm.sx, mm.sy, mm.sw, mm.sh, 0, 0, CW, CH);
          gg.strokeStyle = 'rgba(8,10,14,.95)'; gg.lineWidth = 8; gg.beginPath(); rr(gg, 0, 0, CW, CH, rd); gg.stroke(); // гасит остатки светлой каймы
          gg.restore();
          cx2 = { tex: canvasTex(cvv, renderer, aniso) }; texCache[ck] = cx2;
        }
        c.keys[ck] = 1;
        return cx2;
      }
      var key = 'bg|' + r.path + '|' + (c.hero ? 1 : 0), x = texCache[key];
      if (!x) {
        var W = e.W, H = e.H, cv = document.createElement('canvas'), g, k, dw, dh;
        cv.width = W * TS; cv.height = H * TS; g = cv.getContext('2d'); g.scale(TS, TS);
        g.save(); g.beginPath(); rr(g, 0, 56, W, H - 56, 34); rr(g, W / 2 - 112, 0, 224, 120, 28); g.clip();
        k = Math.max(W / r.w, H / r.h); dw = r.w * k; dh = r.h * k;
        g.drawImage(r.img, (W - dw) / 2, (H - dh) / 2, dw, dh);
        g.restore();
        g.save(); g.beginPath(); rr(g, 0, 56, W, H - 56, 34); rr(g, W / 2 - 112, 0, 224, 120, 28); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 4; g.stroke(); g.restore();
        g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(W / 2, 46, 22, 0, 6.2832); g.fill(); g.globalCompositeOperation = 'source-over';
        g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 4; g.beginPath(); g.arc(W / 2, 46, 25, 0, 6.2832); g.stroke();
        x = { tex: canvasTex(cv, renderer, aniso) }; texCache[key] = x;
      }
      c.keys[key] = 1;
      return x;
    }
    // обновление подложки и картинки внутри блистера под выбранный вариант (мгновенно, если файл уже загружен)
    // нейтральная плашка вместо процедурного макета, пока cardBg грузится или не найден (виден статус, а не подмена)
    function statusBg(e, key, line1, line2, bad) {
      var k = 'st|' + key + '|' + e.W + 'x' + e.H, x = texCache[k];
      if (!x) {
        var W = e.W, H = e.H, cv = document.createElement('canvas'), g = null;
        cv.width = W * TS; cv.height = H * TS; g = cv.getContext('2d'); g.scale(TS, TS);
        g.save(); g.beginPath(); rr(g, 0, 56, W, H - 56, 34); rr(g, W / 2 - 112, 0, 224, 120, 28); g.clip();
        g.fillStyle = bad ? '#2a1214' : '#141922'; g.fillRect(0, 0, W, H); g.restore();
        g.strokeStyle = bad ? 'rgba(248,113,113,.7)' : 'rgba(255,255,255,.18)'; g.lineWidth = 4;
        g.beginPath(); rr(g, 0, 56, W, H - 56, 34); rr(g, W / 2 - 112, 0, 224, 120, 28); g.stroke();
        g.fillStyle = bad ? '#fca5a5' : '#94a3b8'; g.textAlign = 'center'; g.font = '700 30px monospace';
        g.fillText(line1, W / 2, H / 2 - 10); g.font = '22px monospace'; g.fillText(line2, W / 2, H / 2 + 28);
        g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(W / 2, 46, 22, 0, 6.2832); g.fill();
        x = { tex: canvasTex(cv, renderer, aniso) }; texCache[k] = x;
      }
      return x; // плашки общие и не входят в c.keys, поэтому при выгрузке стойки не удаляются
    }
    function applyArt(c, v) {
      var e = cardTex(c, v), pth, r;
      c.curVar = v; c.coverOnly = false; c.cardMat.map = e.tex; c.cardMat.needsUpdate = true;
      pth = normPath(v.cardBg);
      // машинка с заданным cardBg: процедурный макет не рисуем вообще — показываем статус загрузки/ошибки
      if (c.item.decor && pth) {
        c.coverOnly = true; c.proc.visible = false; if (c.imgGroup) c.imgGroup.visible = false;
        c.cardMat.map = statusBg(e, 'load', 'ЗАГРУЗКА…', pth, false).tex; c.cardMat.needsUpdate = true;
      }
      if (c.item.decor && window.console && console.log) console.log('[Garage3D] слот машинки', { id: c.item.id, title: c.item.title, cardBg: v.cardBg, image: v.image, page: c.page }, 'cardBg →', pth || '(пусто, процедурная карточка)');
      if (pth) loadImg(pth, function (rec) {
        if (c.curVar !== v || c.gone) return;
        c.cardMat.map = composeBg(c, rec, e).tex; c.cardMat.needsUpdate = true;
        if (window.console && console.log) console.log('[Garage3D] cardBg применён к карточке «' + (c.item.title || c.item.id) + '»: ' + rec.path);
        // у машинок cardBg — цельная обложка с готовым рисунком: процедурную машинку и слой image убираем
        if (c.item.decor) { c.coverOnly = true; c.proc.visible = false; if (c.imgGroup) c.imgGroup.visible = false; addCoverDepth(c, rec, e, v); }
      }, function (rec) {
        if (c.curVar !== v || c.gone || !c.item.decor) return;
        c.cardMat.map = statusBg(e, 'err', 'ФАЙЛ НЕ НАЙДЕН', rec.path, true).tex; c.cardMat.needsUpdate = true;
        if (window.console && console.error) console.error('[Garage3D] cardBg не загружен для «' + (c.item.title || c.item.id) + '»: ' + rec.url);
      });
      pth = normPath(v.image); r = pth && imgCache[pth];
      if (r && r.state === 'ok') showImage(c, r);
      else {
        showProc(c);
        if (pth) loadImg(pth, function (rec) { if (c.curVar === v && !c.gone) showImage(c, rec); }, null, true);
      }
    }
    // ----- сборка и кэш стоек -----
    // машинки: массив garageCarsData из данных (name, series, image, cardBg, + необязательные car/colorHex/colorName/livery/badge)
    var CAR_KINDS = ['r34', 'supra', 'rx7', 'ae86', 's15', 'nsx'], CAR_COLORS = { r34: '#1f5fe0', supra: '#f1f5f9', rx7: '#dc2626', ae86: '#e5e7eb', s15: '#f59e0b', nsx: '#facc15' };
    var carPool = (function () {
      var list = opts.cars && opts.cars.length ? opts.cars : null;
      if (!list) return DECOR_POOL;
      return list.map(function (cr, ix) {
        var kind = cr.car || CAR_KINDS[ix % CAR_KINDS.length];
        return { id: 'car-' + (cr.id || ix), decor: true, car: kind, title: cr.name || cr.title || 'JDM 1:64', badge: cr.badge || 'JDM 1:64 — Garage Collection',
          series: cr.series || 'JDM LEGENDS', colorHex: cr.colorHex || CAR_COLORS[kind] || '#1f5fe0', colorName: cr.colorName || cr.name || '', livery: cr.livery,
          image: cr.image || '', cardBg: cr.cardBg || '', cardBgWin: cr.cardBgWin };
      });
    })();
    function cloneDecor(src, suffix) { var d = {}, k; for (k in src) if (src.hasOwnProperty(k)) d[k] = src[k]; d.id = src.id + suffix; return d; }
    function buildPage(pg) {
      if (pg.built) { pg.used = ++useTick; return pg; }
      var dn = pg.index * 3, g = new T.Group(), pool = carPool;
      pg.group = g; pg.cards = [];
      function place(it, slot, hero) {
        var c = buildCard(it, hero);
        c.page = pg.index; c.decor = !!it.decor; c.slot = { x: slot.x, y: slot.y };
        c.group.position.set(slot.x, slot.y, c.baseZ); g.add(c.group); pg.cards.push(c);
        if (!it.decor) byId[it.id] = c;
        c.item.__accent = it.decor ? '#ffd23f' : accentFor(it, variantFor(it));
      }
      function decor(hero, tag) { var d = cloneDecor(pool[dn % pool.length], tag); dn++; return d; }
      // боковые секции — всегда декор; берут первые записи garageCarsData (именно их видно на любой стойке)
      var sideCars = SIDE.map(function () { return decor(false, '-s'); });
      // hero-слоты: товар или (если нет featured/стиков) hero-декор
      [0, 1].forEach(function (s) { place(pg.heroes[s] || decor(true, '-h'), SLOTS[s], true); });
      // центральная сетка 3×2: товары, пустые ячейки добиваем декором
      for (var s = 2; s < SLOTS.length; s++) place(pg.rest[s - 2] || decor(false, '-c'), SLOTS[s], false);
      SIDE.forEach(function (sl, i) { place(sideCars[i], sl, false); });
      g.visible = false; world.add(g);
      pg.built = true; pg.used = ++useTick;
      return pg;
    }
    function disposePage(pg) {
      if (!pg.built) return;
      world.remove(pg.group);
      pg.cards.forEach(function (c) {
        var key; c.gone = true;
        if (c.imgRec) { if (c.imgRec.tex) { c.imgRec.tex.dispose(); c.imgRec.tex = null; } if (c.imgRec.shadowTex) { c.imgRec.shadowTex.dispose(); c.imgRec.shadowTex = null; } }
        for (key in c.keys) if (c.keys.hasOwnProperty(key) && texCache[key]) { texCache[key].tex.dispose(); delete texCache[key]; }
        c.group.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) { if (o.material.length) o.material.forEach(function (m) { m.dispose(); }); else o.material.dispose(); }
        });
        if (!c.decor && byId[c.item.id] === c) delete byId[c.item.id];
      });
      pg.cards = []; pg.group = null; pg.built = false;
    }
    function evict() {
      var cand = pages.filter(function (p) { return p.built && p !== curPg && !(trans && (trans.out === p || trans.inn === p)); });
      cand.sort(function (a, b) { return a.used - b.used; });
      while (pages.filter(function (p) { return p.built; }).length > MAX_BUILT && cand.length) disposePage(cand.shift());
    }
    function pickList(pg) { var l = []; pg.cards.forEach(function (c) { l.push(c.pick[0], c.pick[1]); }); return l; }

    var page = 0, hovered = null, focused = null, focusedDecor = null, curPg = null, trans = null;
    function setPage(n, instant) {
      n = clamp(n, 0, pages.length - 1);
      if (curPg && n === curPg.index && !trans) return;
      var next = buildPage(pages[n]), dir = curPg && n < curPg.index ? -1 : 1;
      hovered = null; if (opts.onHover) opts.onHover(null);
      if (trans) { trans.out.group.visible = false; trans.out.group.position.set(0, 0, 0); trans.inn.group.position.set(0, 0, 0); trans = null; }
      if (!curPg || instant) {
        if (curPg) curPg.group.visible = false;
        next.group.visible = true; next.group.position.set(0, 0, 0);
        pickables = pickList(next);
      } else {
        trans = { out: curPg, inn: next, dir: dir, t0: performance.now(), dur: 1050 };
        next.group.visible = true; next.group.position.set(dir * 10, 0, 0);
        pickables = [];
      }
      curPg = next; page = n; evict();
      if (api.onPage) api.onPage(n);
    }

    // ----- камера и секции -----
    var fovT = Math.tan(camera.fov * Math.PI / 360), tw = null, section = mobile ? 'center' : 'all', lastView = null;
    var SECTIONS = ['left', 'center', 'right'];
    function viewFor(name) {
      var a = camera.aspect, tx, ty, w, h, az, dist;
      if (name === 'left') { tx = -2.85; ty = 3.0; w = 2.6; h = 3.3; az = 0.26; }
      else if (name === 'right') { tx = 2.85; ty = 3.0; w = 2.6; h = 3.3; az = -0.26; }
      else if (name === 'center') { tx = 0; ty = 3.0; w = 3.5; h = 3.3; az = 0; }
      else { tx = 0.15; ty = 3.3; w = 11.2; h = 5.1; az = -0.34; } // ближе на ~22%, центр смещён вниз-влево: меньше пустоты сверху и справа
      dist = Math.max(h / (2 * fovT), w / (2 * fovT * a));
      return { target: new T.Vector3(tx, ty, 0), pos: new T.Vector3(tx + Math.sin(az) * dist, ty + 0.12 * dist * 0.5, Math.cos(az) * dist) };
    }
    function tweenTo(view, dur) {
      tw = { t0: performance.now(), dur: dur || 900, fp: camera.position.clone(), ft: controls.target.clone(), tp: view.pos, tt: view.target };
      controls.enabled = false;
    }
    function setSection(name, instant) {
      section = name; lastView = viewFor(name);
      if (instant) { camera.position.copy(lastView.pos); controls.target.copy(lastView.target); controls.update(); }
      else tweenTo(lastView, 900);
    }
    function overlayShift(dist, view) {
      // сдвиг камеры, чтобы предмет оказался в свободной от панели части экрана
      var r = canvas.getBoundingClientRect(), visH = 2 * dist * fovT, k = visH / Math.max(1, r.height), out = { x: 0, y: 0 };
      if (window.innerWidth > 760) {
        var left = window.innerWidth - Math.min(460, window.innerWidth), ov = Math.max(0, r.right - left);
        out.x = ov / 2 * k;
      } else {
        var topSheet = window.innerHeight * 0.42, ovb = Math.max(0, r.bottom - topSheet);
        out.y = ovb / 2 * k;
      }
      return out;
    }
    function focusView(c) {
      var wp = new T.Vector3(); c.group.getWorldPosition(wp);
      var target = new T.Vector3(c.slot.x, c.slot.y - c.ch / 2 + c.holeY, 0.2);
      var a = camera.aspect, dist = Math.max(c.ch * 1.35 / (2 * fovT), c.cw * 1.5 / (2 * fovT * a), 1.8);
      var az = -0.12, sh = overlayShift(dist), rx = Math.cos(az), rz = -Math.sin(az);
      var pos = new T.Vector3(target.x + Math.sin(az) * dist, target.y + 0.05, target.z + Math.cos(az) * dist);
      pos.x += rx * sh.x; pos.z += rz * sh.x; target.x += rx * sh.x; target.z += rz * sh.x;
      pos.y -= sh.y; target.y -= sh.y;
      return { pos: pos, target: target };
    }

    // декор: клик слегка приближает камеру, повторный клик возвращает вид (торговая панель не открывается)
    function toggleDecor(c) {
      if (focusedDecor === c) { focusedDecor = null; tweenTo(viewFor(section), 800); return; }
      focusedDecor = c;
      var a = camera.aspect, dist = Math.max(c.ch * 1.7 / (2 * fovT), c.cw * 2.0 / (2 * fovT * a), 2.6);
      var target = new T.Vector3(c.slot.x, c.slot.y - c.ch / 2 + c.holeY, 0.2);
      tweenTo({ target: target, pos: new T.Vector3(target.x + Math.sin(-0.15) * dist, target.y + 0.1, target.z + Math.cos(0.15) * dist) }, 800);
    }

    // ----- ввод -----
    var ray = new T.Raycaster(), ndc = new T.Vector2(), mouse = { x: 0, y: 0, cx: 0, cy: 0 }, down = null, rafHover = 0;
    function pickAt(clientX, clientY) {
      var r = canvas.getBoundingClientRect();
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      var hit = ray.intersectObjects(pickables, false);
      return hit.length ? hit[0].object.userData.card : null;
    }
    function setHover(c, cx, cy) {
      if (c !== hovered) { hovered = c; canvas.style.cursor = c ? 'pointer' : (mobile ? 'default' : 'grab'); }
      if (opts.onHover) opts.onHover(c ? c.item : null, cx, cy);
    }
    canvas.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1; mouse.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      mouse.cx = e.clientX; mouse.cy = e.clientY;
      if (e.pointerType === 'touch' || rafHover) return;
      rafHover = requestAnimationFrame(function () { rafHover = 0; if (!down) setHover(pickAt(mouse.cx, mouse.cy), mouse.cx, mouse.cy); });
    });
    canvas.addEventListener('pointercancel', function () { down = null; });
    canvas.addEventListener('pointerleave', function () { mouse.x = mouse.y = 0; setHover(null); });
    canvas.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, t: performance.now() }; if (opts.onHover) opts.onHover(null); });
    canvas.addEventListener('pointerup', function (e) {
      if (!down) return;
      var dx = e.clientX - down.x, dy = e.clientY - down.y, moved = Math.sqrt(dx * dx + dy * dy);
      down = null;
      if (mobile && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4 && !focused) {
        focusedDecor = null;
        var si = SECTIONS.indexOf(section); if (si < 0) si = 1;
        setSection(SECTIONS[clamp(si + (dx < 0 ? 1 : -1), 0, 2)]);
        if (api.onSection) api.onSection(section);
        return;
      }
      if (moved < 7) {
        var c = pickAt(e.clientX, e.clientY);
        if (c && c.decor) toggleDecor(c);
        else if (c && opts.onPick) { focusedDecor = null; opts.onPick(c.item); }
      }
    });
    if (mobile) { canvas.style.touchAction = 'pan-y'; controls.enabled = false; }

    // ----- размеры -----
    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      mobile = window.innerWidth <= 760;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      if (!focused && !tw) { lastView = viewFor(section); camera.position.copy(lastView.pos); controls.target.copy(lastView.target); controls.update(); }
    }
    window.addEventListener('resize', resize);

    // ----- публичный API -----
    var api = {
      pageCount: pages.length,
      setPage: setPage,
      nextPage: function (d) { setPage(clamp((curPg ? curPg.index : 0) + d, 0, pages.length - 1)); },
      getPage: function () { return page; },
      viewSection: function (name) { focused = null; focusedDecor = null; setSection(name); },
      getSection: function () { return section; },
      focusItem: function (it) {
        var pi = pageOf[it.id]; if (pi === undefined) return;
        if (pi !== page || trans) setPage(pi, true);
        var c = byId[it.id]; if (!c) return;
        focused = c; focusedDecor = null; setHover(null);
        tweenTo(focusView(c), 1000);
      },
      release: function () {
        if (!focused && !focusedDecor) return;
        focused = null; focusedDecor = null; tweenTo(viewFor(section), 900);
      },
      updateItem: function (it) {
        var c = byId[it.id]; if (!c) return;
        var v = opts.getVariant(it);
        c.mats.forEach(function (x) { if (x.tint) { x.m.color.set(v.colorHex); x.base.copy(x.m.color); } });
        applyArt(c, v);
      },
      onPage: null, onSection: null, onReady: null
    };

    // ----- пылинки и лучи в свете LED-подсветки -----
    var dustN = mobile ? 70 : 170, dpos = new Float32Array(dustN * 3), dseed = [], dust;
    (function () {
      var n, sc = document.createElement('canvas'); sc.width = sc.height = 32;
      var sg = sc.getContext('2d'), gr = sg.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, 'rgba(255,236,200,1)'); gr.addColorStop(1, 'rgba(255,236,200,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, 32, 32);
      for (n = 0; n < dustN; n++) {
        dpos[n * 3] = (Math.random() - 0.5) * 11; dpos[n * 3 + 1] = 1.6 + Math.random() * 3; dpos[n * 3 + 2] = 0.3 + Math.random() * 1.5;
        dseed.push({ s: 0.015 + Math.random() * 0.04, p: Math.random() * 6.28, r: 0.05 + Math.random() * 0.15 });
      }
      var dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dpos, 3));
      dust = new T.Points(dg, new T.PointsMaterial({ map: new T.CanvasTexture(sc), size: 0.065, color: 0xffe2b0, transparent: true, opacity: 0.5, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true }));
      dust.frustumCulled = false; world.add(dust);
      var shaftM = new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.026, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
      [-4.95, -2.85, 0, 2.85, 4.95].forEach(function (x) { var cone = new T.Mesh(new T.ConeGeometry(0.95, 2.8, 24, 1, true), shaftM); cone.position.set(x, 3.15, 0.7); world.add(cone); });
    })();

    // ----- цикл -----
    var inView = true, ready = false, lastNow = 0;
    if (window.IntersectionObserver) new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }).observe(stage);
    function stepCards(list, t) {
      var j, c, foc, hl;
      for (j = 0; j < list.length; j++) {
        c = list[j];
        c.hv += ((c === hovered ? 1 : 0) - c.hv) * 0.16; foc = c === focused || c === focusedDecor; c.fv += ((foc ? 1 : 0) - c.fv) * 0.14;
        c.group.position.z = c.baseZ + Math.max(c.hv * 0.2, c.fv * 0.2);
        if (c.wsh) { c.wsh.position.z = 0.004 - c.group.position.z; c.wsh.material.opacity = 0.55 - 0.12 * c.hv; c.wsh.scale.setScalar(1 + 0.07 * c.hv); } // тень остаётся на стенке, при подъёме мягче и шире
        c.group.rotation.z = Math.sin(t * 2.6 + c.phase) * 0.03 * c.hv * (1 - c.fv);
        if (c.imgFade) { c.imMat.opacity = Math.min(1, c.imMat.opacity + 0.06); c.shMat.opacity = c.imMat.opacity * 0.5; if (c.imMat.opacity >= 1) c.imgFade = false; }
        hl = Math.max(c.hv * 0.85, c.fv * 0.7);
        c.outMat.opacity = hl; c.outMat.color.set(c.item.__accent || '#38bdf8');
      }
    }
    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden || !inView || !ready) return;
      var t = now / 1000, k, j, dt = Math.min(0.05, (now - lastNow) / 1000 || 0.016), lift;
      lastNow = now;
      if (tw) {
        k = ease(clamp((now - tw.t0) / tw.dur, 0, 1));
        camera.position.lerpVectors(tw.fp, tw.tp, k); controls.target.lerpVectors(tw.ft, tw.tt, k);
        if (k >= 1) { tw = null; controls.enabled = !mobile; }
      }
      controls.update();
      camera.position.x = clamp(camera.position.x, -7, 7); camera.position.y = clamp(camera.position.y, 1.3, 7); camera.position.z = clamp(camera.position.z, 1.1, 12.5);
      if (!mobile) { world.rotation.y += (mouse.x * 0.03 - world.rotation.y) * 0.05; world.rotation.x += (mouse.y * 0.012 - world.rotation.x) * 0.05; }
      // смена стойки: блистеры съезжают с крючков вперёд и в сторону, новые заезжают
      if (trans) {
        k = ease(clamp((now - trans.t0) / trans.dur, 0, 1)); lift = Math.sin(Math.PI * k) * 0.4;
        trans.out.group.position.set(-trans.dir * 10 * k, 0, lift); trans.inn.group.position.set(trans.dir * 10 * (1 - k), 0, lift);
        if (k >= 1) {
          trans.out.group.visible = false; trans.out.group.position.set(0, 0, 0); trans.inn.group.position.set(0, 0, 0);
          pickables = pickList(trans.inn); trans = null; evict();
        }
      }
      if (curPg) stepCards(curPg.cards, t);
      if (trans) stepCards(trans.out.cards, t);
      // пылинки
      for (j = 0; j < dustN; j++) {
        dpos[j * 3 + 1] -= dseed[j].s * dt; dpos[j * 3] += Math.sin(t * 0.4 + dseed[j].p) * dseed[j].r * dt;
        if (dpos[j * 3 + 1] < 1.5) { dpos[j * 3 + 1] = 4.6; dpos[j * 3] = (Math.random() - 0.5) * 11; }
      }
      dust.geometry.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    }

    // ----- старт: ждём шрифты, строим первую стойку и вывеску -----
    function start() {
      if (ready) return;
      signMat.map = canvasTex(signCanvas(), renderer, 8); signMat.needsUpdate = true;
      ready = true;
      resize(); setPage(0, true); setSection(section, true);
      if (api.onReady) api.onReady();
    }
    function whenFonts(cb) {
      var done = false;
      function go() { if (!done) { done = true; cb(); } }
      if (document.fonts && document.fonts.load) {
        Promise.all([document.fonts.load('italic 40px "Russo One"'), document.fonts.load('700 20px "JetBrains Mono"')]).then(go, go);
        setTimeout(go, 2500);
      } else go();
    }
    whenFonts(start);
    requestAnimationFrame(frame);
    return api;
  }
  window.Garage3D = { create: create };
})();
