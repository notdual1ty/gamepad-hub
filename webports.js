// Виджет «WEB-ПОРТЫ»: переключение игр, смена принта диска, описания и ссылки запуска.
(function () {
  var root = document.getElementById('wg-ports');
  if (!root) return;
  var GAMES = [
    { name: 'Need for Speed: Most Wanted (2005)', chip: 'WEBGPU / WASM', url: 'https://web.nfsmwo.com/',
      desc: 'Полный браузерный порт классики 2005 года — Рокпорт, чёрный список, погони с копами и нативная поддержка геймпада прямо во вкладке Chrome / Edge.' },
    { name: 'Wangan Midnight Maximum Tune (WMMT)', chip: 'ARCADE PORT', url: 'https://wmmtd.xyz',
      desc: 'Легендарные ночные заезды по скоростным магистралям Токио с аркадных автоматов — поддержка контроллера и запуск без установки.' }
  ];
  var tabs = root.querySelectorAll('.wp-tab');
  var nameEl = document.getElementById('wp-name');
  var chipEl = document.getElementById('wp-chip');
  var descEl = document.getElementById('wp-desc');
  var playEl = document.getElementById('wp-play');
  var current = 0, busy = false;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function apply(i) {
    var g = GAMES[i];
    root.setAttribute('data-game', String(i));
    nameEl.textContent = g.name;
    chipEl.textContent = g.chip;
    descEl.textContent = g.desc;
    playEl.setAttribute('href', g.url);
    for (var k = 0; k < tabs.length; k++) {
      var on = k === i;
      if (on) tabs[k].classList.add('active'); else tabs[k].classList.remove('active');
      tabs[k].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    current = i;
  }

  function select(i) {
    if (i === current || busy) return;
    if (reduce) { apply(i); return; }
    busy = true;
    root.classList.add('is-swap');          // диск заезжает в обложку
    setTimeout(function () {
      apply(i);                              // новый принт, описание и ссылка
      setTimeout(function () {
        root.classList.remove('is-swap');    // диск выезжает обратно
        busy = false;
      }, 40);
    }, 400);
  }

  for (var k = 0; k < tabs.length; k++) {
    (function (idx) {
      tabs[idx].addEventListener('click', function () { select(idx); });
    })(k);
  }
})();
