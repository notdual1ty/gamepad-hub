/* Пит-уолл: погода на Нордшляйфе (Open-Meteo) и рекорды круга. ES5. */
(function () {
  var root = document.getElementById('pitwall');
  if (!root) return;
  var lang = 'ru';
  try { lang = localStorage.getItem('lang') === 'en' ? 'en' : 'ru'; } catch (e) {}
  var URL = 'https://api.open-meteo.com/v1/forecast?latitude=50.3356&longitude=6.9475&current=temperature_2m,wind_speed_10m,weather_code';
  var KEY = 'pw-weather-v1', TTL = 15 * 60 * 1000, KM = 20.832;

  // --- рекорды круга ---
  var RECORDS = {
    abs: { time: '5:19.546', sec: 319.546, driver: 'Timo Bernhard', car: 'Porsche 919 Hybrid Evo', year: 2018 },
    prod: { time: '6:29.090', sec: 389.090, driver: 'Maro Engel', car: 'Mercedes-AMG ONE', year: 2024 },
    gt3: { time: '7:49.578', sec: 469.578, driver: 'Laurens Vanthoor', car: 'Porsche 911 GT3 R', year: 2023 }
  };
  var recEl = document.getElementById('pw-rec');
  var tabs = document.getElementById('pw-tabs');
  function showRecord(id) {
    var r = RECORDS[id];
    if (!r || !recEl) return;
    var avg = (KM / r.sec * 3600).toFixed(1);
    recEl.innerHTML = '<span class="pw-time">' + r.time + '</span>' +
      '<span class="pw-driver"><strong>' + r.driver + '</strong> · <em>' + r.car + '</em> (' + r.year + ')</span>' +
      '<span class="pw-avg">AVG ' + avg + ' ' + (lang === 'en' ? 'KM/H' : 'КМ/Ч') + '</span>';
  }
  if (tabs) tabs.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-rec]') : null;
    if (!b) return;
    var all = tabs.querySelectorAll('[data-rec]');
    for (var i = 0; i < all.length; i++) {
      var on = all[i] === b;
      all[i].classList.toggle('active', on);
      all[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    showRecord(b.getAttribute('data-rec'));
  });
  showRecord('abs');

  // --- погода ---
  function condition(code) {
    var c = Number(code);
    if (c === 0 || c === 1) return { ru: 'DRY TRACK / СУХО', en: 'DRY TRACK', k: 'dry' };
    if (c === 2 || c === 3) return { ru: 'DRY · OVERCAST / СУХО · ОБЛАЧНО', en: 'DRY · OVERCAST', k: 'dry' };
    if (c === 45 || c === 48) return { ru: 'EIFEL FOG / ТУМАН', en: 'EIFEL FOG', k: 'fog' };
    if (c >= 51 && c <= 57) return { ru: 'DAMP / МОРОСЬ', en: 'DAMP / DRIZZLE', k: 'wet' };
    if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return { ru: 'WET / ДОЖДЬ', en: 'WET / RAIN', k: 'wet' };
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return { ru: 'SNOW · ICE RISK / СНЕГ', en: 'SNOW · ICE RISK', k: 'snow' };
    if (c >= 95) return { ru: 'STORM / ГРОЗА', en: 'STORM', k: 'wet' };
    return { ru: 'NO DATA / НЕТ ДАННЫХ', en: 'NO DATA', k: 'off' };
  }
  var tEl = document.getElementById('pw-temp'), wEl = document.getElementById('pw-wind'),
      trEl = document.getElementById('pw-track'), nEl = document.getElementById('pw-note');
  function render(d, note) {
    var cond = condition(d.code);
    tEl.textContent = Math.round(d.temp) + ' °C';
    wEl.textContent = Math.round(d.wind) + ' ' + (lang === 'en' ? 'km/h' : 'км/ч');
    trEl.textContent = cond[lang];
    trEl.setAttribute('data-state', cond.k);
    nEl.textContent = note || '';
  }
  function offline() {
    tEl.textContent = '— °C';
    wEl.textContent = '— ' + (lang === 'en' ? 'km/h' : 'км/ч');
    trEl.textContent = lang === 'en' ? 'TELEMETRY OFFLINE' : 'TELEMETRY OFFLINE / НЕТ СВЯЗИ';
    trEl.setAttribute('data-state', 'off');
    nEl.textContent = lang === 'en' ? 'Live weather unavailable. Check your connection.' : 'Живая погода недоступна. Проверьте соединение.';
  }
  function readCache() {
    try { var c = JSON.parse(sessionStorage.getItem(KEY)); return c && c.d ? c : null; } catch (e) { return null; }
  }
  var cached = readCache();
  if (cached && Date.now() - cached.t < TTL) { render(cached.d, ''); return; }
  var xhr = new XMLHttpRequest();
  xhr.open('GET', URL, true);
  xhr.timeout = 7000;
  xhr.onload = function () {
    try {
      var cur = JSON.parse(xhr.responseText).current;
      var d = { temp: cur.temperature_2m, wind: cur.wind_speed_10m, code: cur.weather_code };
      if (typeof d.temp !== 'number') throw new Error('bad');
      try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
      render(d, '');
    } catch (e) { fail(); }
  };
  xhr.onerror = xhr.ontimeout = function () { fail(); };
  function fail() {
    if (cached) render(cached.d, lang === 'en' ? 'Offline: showing last known data.' : 'Офлайн: последние известные данные.');
    else offline();
  }
  xhr.send();
})();
