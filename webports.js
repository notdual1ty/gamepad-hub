// Виджет «WEB-ПОРТЫ»: 5 игр, обложка в боксе и на диске, стрелки ← / → и номера 01–05.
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
  var nums = root.querySelectorAll('.wp-thumb');
  var disc = root.querySelector('.wp-disc-spin');
  var el = {
    name: document.getElementById('wp-name'),
    desc: document.getElementById('wp-desc'), play: document.getElementById('wp-play'),
    cover: document.getElementById('wp-cover'), pl: document.getElementById('wp-plate-l'), pr: document.getElementById('wp-plate-r')
  };
  var current = 0, busy = false;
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
  document.getElementById('wp-prev').addEventListener('click', function () { select(current - 1); });
  document.getElementById('wp-next').addEventListener('click', function () { select(current + 1); });

  // подгружаем обложки заранее, чтобы переключение не мигало
  for (k = 0; k < GAMES.length; k++) { var im = new Image(); im.src = GAMES[k].cover; }
  apply(0);
})();
