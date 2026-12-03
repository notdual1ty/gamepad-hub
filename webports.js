// Виджет «Гонки прямо в браузере»: 5 игр, вкладки, обложка в боксе и на диске; клик по боксу листает дальше.
(function () {
  var root = document.getElementById('wg-ports');
  if (!root) return;
  var P_PC = ['PC DVD-ROM', 'EA GAMES'];
  var THEMES = ['nfsmw', 'wmmt', 'nfsu2', 'gt2', 'cmr2'];
  var GAMES = [
    { name: 'Need for Speed: Most Wanted (2005)', chip: 'WEBGPU / WASM', url: 'https://web.nfsmwo.com/', cover: 'images/covers/nfsmw.jpg', plate: P_PC,
      desc: 'Полный браузерный порт классики 2005 года — Рокпорт, чёрный список, погони с копами и нативная поддержка геймпада прямо во вкладке Chrome / Edge.' },
    { name: 'Wangan Midnight Maximum Tune', chip: 'ARCADE PORT', url: 'https://wmmtd.xyz', cover: 'images/covers/wmmt.jpg', plate: ['NAMCO', 'ARCADE'],
      desc: 'Легендарные ночные заезды по скоростным магистралям Токио с аркадных автоматов — поддержка контроллера и запуск без установки.' },
    { name: 'Need for Speed: Underground 2', chip: 'WEBGPU / WASM', url: 'https://nfsu2.xyz', cover: 'images/covers/nfsu2.jpg', plate: P_PC,
      desc: 'Полный порт оригинала 2004 года до 120 FPS с онлайном, тюнингом и геймпадом.' },
    { name: 'Gran Turismo 2', chip: 'PS1 WASM', url: 'https://www.retrogames.cc/psx-games/gran-turismo-2.html', cover: 'images/covers/gt2.jpg', plate: ['PLAYSTATION', ''],
      desc: 'Культовый автосим с лицензиями, настройкой подвески и аналоговым управлением.' },
    { name: 'Colin McRae Rally 2.0', chip: 'PS1 WASM', url: 'https://www.retrogames.cc/psx-games/colin-mcrae-rally-2-0.html', cover: 'images/covers/cmr2.jpg', plate: ['PLAYSTATION', ''],
      desc: 'Классическое ралли с физикой покрытия и поддержкой стиков в браузере.' }
  ];
  var nums = root.querySelectorAll('.wp-tab');
  var disc = root.querySelector('.wp-disc-spin');
  var el = {
    name: document.getElementById('wp-name'),
    desc: document.getElementById('wp-desc'), play: document.getElementById('wp-play'),
    cover: document.getElementById('wp-cover'), pl: document.getElementById('wp-plate-l'), pr: document.getElementById('wp-plate-r')
  };
  var current = 0, busy = false;
  var OST = ['nfsmw', 'wmmt', 'nfsu2', 'gt2', 'cmr2'];

  // ===== Саундтрек в духе меню PSP (XMB): fade, механический клик, пауза при запуске игры =====
  var sound = (function () {
    var VOL = 0.28, KEY = 'wp-muted';
    var btn = document.getElementById('wp-sound');
    var audio = null, ctx = null, fadeId = 0, trackIdx = -1;
    var muted = false, launched = false, resumeAfterHide = false;
    try { muted = localStorage.getItem(KEY) === '1'; } catch (e) {}

    function setCls(n, on) { if (on) btn.classList.add(n); else btn.classList.remove(n); }
    function ui() {
      var playing = !!audio && !audio.paused;
      setCls('is-playing', playing && !muted);
      setCls('is-muted', muted);
      btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
      var label = muted ? 'Sound off' : 'Sound on';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    }
    function getAudio() {
      if (!audio) {
        audio = new Audio();
        audio.loop = true;
        audio.preload = 'auto';
        audio.volume = 0;
        audio.addEventListener('play', ui);
        audio.addEventListener('pause', ui);
      }
      return audio;
    }
    function fade(to, ms, done) {
      var a = getAudio(), token = ++fadeId, from = a.volume, t0 = Date.now();
      (function step() {
        if (token !== fadeId) return;
        var p = Math.min(1, (Date.now() - t0) / ms);
        a.volume = Math.max(0, Math.min(1, from + (to - from) * p));
        if (p < 1) setTimeout(step, 16); else if (done) done();
      })();
    }
    function startTrack(i) {
      var a = getAudio(), pr;
      if (trackIdx !== i) { a.src = 'audio/ost/' + OST[i] + '.mp3'; trackIdx = i; }
      pr = a.play();
      if (pr && pr.catch) pr.catch(function () { /* autoplay заблокирован: ждём следующего клика */ });
      fade(VOL, 300);
      ui();
    }
    function pauseSoft() {
      if (!audio || audio.paused) return;
      fade(0, 250, function () { audio.pause(); });
    }
    // короткий механический клик XMB, синтезируется без внешних файлов
    function tick() {
      if (muted) return;
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!ctx) ctx = new AC();
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        var now = ctx.currentTime, o1 = ctx.createOscillator(), g1 = ctx.createGain(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
        o1.type = 'square'; o1.frequency.setValueAtTime(2200, now); o1.frequency.exponentialRampToValueAtTime(900, now + 0.02);
        g1.gain.setValueAtTime(0.035, now); g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        o2.type = 'triangle'; o2.frequency.setValueAtTime(200, now); o2.frequency.exponentialRampToValueAtTime(90, now + 0.04);
        g2.gain.setValueAtTime(0.06, now); g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        o1.connect(g1); g1.connect(ctx.destination); o2.connect(g2); g2.connect(ctx.destination);
        o1.start(now); o1.stop(now + 0.05); o2.start(now); o2.stop(now + 0.07);
      } catch (e) {}
    }

    return {
      // выбрана другая игра: fade-out, смена трека, fade-in, клик
      switchTo: function (i) {
        launched = false;
        if (muted) return;
        tick();
        if (audio && !audio.paused) fade(0, 250, function () { startTrack(i); });
        else startTrack(i);
      },
      // любое взаимодействие с виджетом снимает блокировку autoplay
      touch: function () {
        launched = false;
        if (muted) return;
        if (!audio || audio.paused) startTrack(current);
      },
      toggle: function () {
        muted = !muted;
        try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch (e) {}
        launched = false;
        if (muted) { pauseSoft(); ui(); } else { tick(); startTrack(current); }
      },
      launch: function () { launched = true; pauseSoft(); },
      hide: function () { if (audio && !audio.paused) { resumeAfterHide = true; pauseSoft(); } },
      show: function () {
        if (!resumeAfterHide) return;
        resumeAfterHide = false;
        if (!launched && !muted) startTrack(trackIdx < 0 ? current : trackIdx);
      },
      init: ui
    };
  })();
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function apply(i) {
    var g = GAMES[i], k, on;
    root.setAttribute('data-game', String(i));
    el.name.textContent = g.name;
    root.setAttribute('data-theme', THEMES[i]);
    el.desc.textContent = g.desc;
    el.play.setAttribute('href', g.url);
    el.cover.setAttribute('src', g.cover);
    el.cover.setAttribute('alt', g.name);
    disc.style.setProperty('--cover', 'url("' + g.cover + '")');
    el.pl.textContent = g.plate[0];
    el.pr.textContent = g.plate[1];
    for (k = 0; k < nums.length; k++) {
      on = k === i;
      if (on) nums[k].classList.add('active'); else nums[k].classList.remove('active');
      nums[k].setAttribute('aria-selected', on ? 'true' : 'false');
      nums[k].setAttribute('tabindex', on ? '0' : '-1');
    }
    current = i;
  }

  function select(i) {
    i = (i + GAMES.length) % GAMES.length;
    if (i === current || busy) return;
    sound.switchTo(i);
    if (reduce) { apply(i); return; }
    busy = true;
    root.classList.add('is-swap');           // диск уезжает под бокс, обложка гаснет
    setTimeout(function () {
      apply(i);                               // новый принт, описание и ссылка
      setTimeout(function () {
        root.classList.remove('is-swap');     // диск выезжает обратно
        busy = false;
      }, 40);
    }, 400);
  }

  var k;
  for (k = 0; k < nums.length; k++) {
    (function (idx) {
      nums[idx].addEventListener('click', function () { select(idx); });
      nums[idx].addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowRight' || e.keyCode === 39) ? 1 : (e.key === 'ArrowLeft' || e.keyCode === 37) ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var to = (idx + d + nums.length) % nums.length;
        select(to);
        nums[to].focus();
      });
    })(k);
  }
  // клик по боксу или диску переключает на следующую игру
  document.getElementById('wp-visual').addEventListener('click', function () { select(current + 1); });

  // любое взаимодействие с виджетом запускает трек; кнопка звука и «Запустить» не пробрасывают клик выше
  root.addEventListener('click', function () { sound.touch(); });
  document.getElementById('wp-sound').addEventListener('click', function (e) { e.stopPropagation(); sound.toggle(); });
  el.play.addEventListener('click', function (e) { e.stopPropagation(); sound.launch(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) sound.hide(); else sound.show(); });
  sound.init();

  // подгружаем обложки заранее, чтобы переключение не мигало
  for (k = 0; k < GAMES.length; k++) { var im = new Image(); im.src = GAMES[k].cover; }
  apply(0);
})();
