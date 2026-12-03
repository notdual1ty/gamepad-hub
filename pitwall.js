/* Racelogic PerformanceBox: погода на Нордшляйфе (Open-Meteo) + рекорды круга. ES5. */
(function () {
  var root = document.getElementById('pitwall');
  if (!root) return;
  function $(id) { return document.getElementById(id); }
  var lang = 'ru';
  try { lang = localStorage.getItem('lang') === 'en' ? 'en' : 'ru'; } catch (e) {}
  var EN = lang === 'en';
  var API = 'https://api.open-meteo.com/v1/forecast?latitude=50.3356&longitude=6.9475&current=temperature_2m,wind_speed_10m,weather_code';
  var KEY = 'pw-weather-v1', TTL = 15 * 60 * 1000, KM = 20.832;

  // ---------- рекорды ----------
  var CLASSES = [
    { id: 'abs', name: EN ? 'OVERALL' : 'АБСОЛЮТ', time: '5:19.546', sec: 319.546, driver: 'Timo Bernhard', car: 'Porsche 919 Hybrid Evo', year: 2018 },
    { id: 'prod', name: EN ? 'PRODUCTION' : 'СЕРИЙНЫЕ', time: '6:29.090', sec: 389.090, driver: 'Maro Engel', car: 'Mercedes-AMG ONE', year: 2024 },
    { id: 'gt3', name: 'GT3', time: '7:49.578', sec: 469.578, driver: 'Laurens Vanthoor', car: 'Porsche 911 GT3 R', year: 2023 }
  ];
  var cur = 0, mode = 0, timer = null;
  var timeEl = $('pw-time'), drvEl = $('pw-driver'), avgEl = $('pw-avg'), barEl = $('pw-avgbar'),
      lineEl = $('pw-line'), tabs = $('pw-tabs'), ledKey = $('rl-led-key'), ledGps = $('rl-led-gps');
  var tabBtns = tabs ? tabs.querySelectorAll('[data-rec]') : [];
  for (var t = 0; t < tabBtns.length; t++) tabBtns[t].textContent = CLASSES[t].name;

  function avgOf(c) { return KM / c.sec * 3600; }
  function lineText() {
    var c = CLASSES[cur];
    if (mode === 1) return (EN ? 'PACE ' : 'ТЕМП ') + (c.sec / KM).toFixed(1) + (EN ? ' S/KM' : ' С/КМ');
    if (mode === 2) return 'SYNC…';
    return 'FULL LAP 20.832 KM';
  }
  function scramble(final) {
    if (timer) clearInterval(timer);
    var f = 0, steps = 10;
    timer = setInterval(function () {
      f++;
      var settled = Math.floor(final.length * f / steps), out = '';
      for (var i = 0; i < final.length; i++) {
        var ch = final.charAt(i);
        out += (i < settled || ch === ':' || ch === '.') ? ch : String(Math.floor(Math.random() * 10));
      }
      timeEl.textContent = out;
      if (f >= steps) { clearInterval(timer); timer = null; timeEl.textContent = final; }
    }, 38);
  }
  function show(i, animate) {
    cur = (i + CLASSES.length) % CLASSES.length;
    var c = CLASSES[cur];
    for (var k = 0; k < tabBtns.length; k++) {
      var on = k === cur;
      tabBtns[k].classList.toggle('active', on);
      tabBtns[k].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    drvEl.innerHTML = '<strong>' + c.driver + '</strong> · <em>' + c.car + '</em> (' + c.year + ')';
    var avg = avgOf(c);
    avgEl.textContent = avg.toFixed(1) + (EN ? ' km/h' : ' км/ч');
    barEl.style.width = Math.round(avg / 250 * 100) + '%';
    if (mode !== 2) lineEl.textContent = lineText();
    if (animate) scramble(c.time); else timeEl.textContent = c.time;
  }
  function flashKey() {
    if (!ledKey) return;
    ledKey.classList.add('on');
    setTimeout(function () { ledKey.classList.remove('on'); }, 170);
  }
  if (tabs) tabs.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-rec]') : null;
    if (!b) return;
    for (var k = 0; k < tabBtns.length; k++) if (tabBtns[k] === b) { flashKey(); show(k, true); }
  });
  $('rl-up').addEventListener('click', function () { flashKey(); show(cur + 1, true); });
  $('rl-down').addEventListener('click', function () { flashKey(); show(cur - 1, true); });
  $('rl-mode').addEventListener('click', function () {
    flashKey();
    mode = (mode + 1) % 3;
    if (mode === 2) { lineEl.textContent = 'SYNC…'; loadWeather(true); } else lineEl.textContent = lineText();
  });
  show(0, false);

  // ---------- погода ----------
  var wxBox = $('rl-weather'), tEl = $('pw-temp'), wEl = $('pw-wind'), trEl = $('pw-track'), nEl = $('pw-note');
  function condition(code) {
    var c = Number(code);
    if (c === 0 || c === 1) return { ru: 'DRY / СУХО', en: 'DRY', k: 'dry' };
    if (c === 2 || c === 3) return { ru: 'DRY · OVERCAST / СУХО · ОБЛАЧНО', en: 'DRY · OVERCAST', k: 'dry' };
    if (c === 45 || c === 48) return { ru: 'FOG / ТУМАН', en: 'FOG', k: 'fog' };
    if (c >= 51 && c <= 57) return { ru: 'DAMP / МОРОСЬ', en: 'DAMP / DRIZZLE', k: 'damp' };
    if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return { ru: 'WET / ДОЖДЬ', en: 'WET / RAIN', k: 'wet' };
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return { ru: 'SNOW · ICE RISK / СНЕГ', en: 'SNOW · ICE RISK', k: 'snow' };
    if (c >= 95) return { ru: 'STORM / ГРОЗА', en: 'STORM', k: 'wet' };
    return { ru: 'NO DATA / НЕТ ДАННЫХ', en: 'NO DATA', k: 'off' };
  }
  function render(d, note) {
    var cond = condition(d.code);
    tEl.textContent = Math.round(d.temp) + ' °C';
    wEl.textContent = Math.round(d.wind) + (EN ? ' km/h' : ' км/ч');
    trEl.textContent = EN ? cond.en : cond.ru;
    wxBox.setAttribute('data-state', cond.k);
    root.style.setProperty('--wind-dur', Math.max(0.7, 3.2 - d.wind / 12).toFixed(2) + 's');
    nEl.textContent = note || '';
    ledGps.className = 'rl-led rl-led-gps live';
  }
  function offline() {
    tEl.textContent = '— °C';
    wEl.textContent = EN ? '— km/h' : '— км/ч';
    trEl.textContent = EN ? 'TELEMETRY OFFLINE' : 'OFFLINE / НЕТ СВЯЗИ';
    wxBox.setAttribute('data-state', 'off');
    nEl.textContent = EN ? 'Live weather unavailable.' : 'Живая погода недоступна.';
    ledGps.className = 'rl-led rl-led-gps';
  }
  function readCache() {
    try { var c = JSON.parse(sessionStorage.getItem(KEY)); return c && c.d ? c : null; } catch (e) { return null; }
  }
  function endSync() { if (mode === 2) { mode = 0; lineEl.textContent = lineText(); } }
  function loadWeather(force) {
    var cached = readCache();
    if (!force && cached && Date.now() - cached.t < TTL) { render(cached.d, ''); return; }
    var xhr = new XMLHttpRequest();
    function fail() {
      if (cached) render(cached.d, EN ? 'Offline: last known data.' : 'Офлайн: последние данные.'); else offline();
      endSync();
    }
    xhr.open('GET', API, true);
    xhr.timeout = 7000;
    xhr.onload = function () {
      try {
        var c = JSON.parse(xhr.responseText).current;
        var d = { temp: c.temperature_2m, wind: c.wind_speed_10m, code: c.weather_code };
        if (typeof d.temp !== 'number') throw new Error('bad');
        try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
        render(d, '');
        endSync();
      } catch (e) { fail(); }
    };
    xhr.onerror = xhr.ontimeout = fail;
    xhr.send();
  }
  loadWeather(false);
})();
