// Мониторинг официальных YouTube-каналов производителей геймпадов.
// Читает публичные Atom-ленты (без ключей API) и пишет data/youtube-releases.json.
// Только стандартная библиотека Node.js (18+).  Запуск:  node scripts/fetch-youtube.js
//
// ГДЕ МЕНЯТЬ КАНАЛЫ: массив CHANNELS ниже. channel_id (UC + 22 символа) можно взять на странице канала:
// «Исходный код страницы» -> поиск «channel_id=», либо в RSS-ссылке <link rel="alternate" type="application/rss+xml">.

var https = require('https');
var fs = require('fs');
var path = require('path');

var CHANNELS = [
  // strictFilter: false — профильный бренд: проходят все ролики, кроме совпавших с IGNORE_WORDS
  { name: 'Flydigi',      id: 'UCOmYSdcJMAL4Lt017fCs4WA', strictFilter: false },
  { name: 'GameSir',      id: 'UCNDccbcXX0SqzXNLShdBK2g', strictFilter: false },
  { name: '8BitDo',       id: 'UCq8DaEJTsIzrh0O6nIVzKoQ', strictFilter: false },
  { name: 'BIGBIG WON',   id: 'UCgNC3XkuKDXltjlkO7CiDEA', strictFilter: false },
  { name: 'GuliKit',      id: 'UCqHdBQuF6AnMoLhEi5Fq9tQ', strictFilter: false },
  { name: 'EasySMX',      id: 'UC22V9yNxi2VxSpvzm9xA7dQ', strictFilter: false },
  { name: 'Machenike',    id: 'UC5t-9t7sAbIe_6Db2v7A1kg', strictFilter: false },
  { name: 'PXN',          id: 'UC3r9x26zbPg02lga8jUjE-w', strictFilter: false },
  { name: 'Mobapad',      id: 'UCFOm4VmsuF5GLLa_hQ-TC1Q', strictFilter: false },
  { name: 'Scuf Gaming',  id: 'UCq-OBgT9dUt7Klxr25-fCcQ', strictFilter: false },
  { name: 'KontrolFreek', id: 'UCXvhJmqkKXI6fvWtv9uEUcw', strictFilter: false },
  { name: 'eXtremeRate',  id: 'UC5pnPWFRe7ujojFdhPjKfjw', strictFilter: false },
  { name: 'Brook Gaming', id: 'UCRrVg_SxvrhUyhTxx_d_SgA', strictFilter: false },
  // Не подтверждены: handle-ы @PowerA, @HORI, @HoriUSA на YouTube заняты посторонними каналами, у Qanba и Skull & Co handle не найден.
  // Чтобы включить: откройте официальный канал -> «Исходный код страницы» -> поиск «channel_id=» (UC + 22 символа), подставьте вместо UC_TODO_CHANNEL_ID и раскомментируйте.
  // Beitong: @Beitong (UCZZsJB8-YBUQ-ZpvCF6HSVg) — не официальный канал бренда (влоги не по теме), нужен настоящий ID.
  // { name: 'Beitong',     id: 'UC_TODO_CHANNEL_ID', strictFilter: false },
  // { name: 'PowerA',      id: 'UC_TODO_CHANNEL_ID', strictFilter: false },
  // { name: 'Hori',        id: 'UC_TODO_CHANNEL_ID', strictFilter: false },
  // { name: 'Qanba',       id: 'UC_TODO_CHANNEL_ID', strictFilter: false },

  // strictFilter: true — мультибрендовые/платформенные каналы: нужно слово из HARDWARE_KEYWORDS в заголовке
  { name: 'Xbox',         id: 'UCjBp_7RuDBUYbd1LegWEJ8g', strictFilter: true },
  { name: 'PlayStation',  id: 'UC-2Y8dQb0S6DtpxNgAKoJKA', strictFilter: true },
  { name: 'Nintendo',     id: 'UCGIY_O-8vW4rfX98KlMkvRg', strictFilter: true },   // Nintendo of America
  { name: 'Razer',        id: 'UCOsLfEqAwim8MFOhPddwwFw', strictFilter: true },
  { name: 'Turtle Beach', id: 'UC4kOuNLoGZCahaAYSU0JLrw', strictFilter: true },
  { name: 'Nacon',        id: 'UC6CGQMMnnUwwjeK0ujkeF6Q', strictFilter: true },
  { name: 'SteelSeries',  id: 'UC541jp3JO5e09cPtTcOImiQ', strictFilter: true },
  { name: 'HyperX',       id: 'UCmONQe9yHyPcETc5xdiZMcA', strictFilter: true },
  { name: 'ASUS ROG',     id: 'UCAaMgASV4htjw3KNqh_vQvA', strictFilter: true }   // ROG Global
  // { name: 'Skull & Co', id: 'UC_TODO_CHANNEL_ID', strictFilter: true },
];

// Белый список (только для strictFilter: true). Сравнение по заголовку в нижнем регистре.
var HARDWARE_KEYWORDS = ['controller', 'dualsense', 'dualshock', 'gamepad', 'elite', 'edge', 'joystick', 'stick', 'trigger',
  'hall effect', 'tmr', 'hardware', 'accessory', 'grip', 'thumbstick', 'mod', 'leverless', 'fightstick', 'arcade stick',
  'dock', 'charging', 'adapter', 'dongle', 'кейс', 'стик', 'геймпад', 'контроллер'];
// Чёрный список (для всех каналов): любое совпадение — ролик отбрасывается.
var IGNORE_WORDS = ['#shorts', 'shorts', 'live', 'stream', 'podcast', 'chill night', 'come hang', 'ps5 games', 'patch',
  'launch trailer', 'release date', 'mods', 'community spotlight', 'wrap up', 'gameplay', 'walkthrough', 'giveaway', 'winner',
  'saturday funday', 'funday', 'hang out', 'watch party', 'live stream', 'vod', 'replay'];

// Слово/фраза ищется с границей в начале (не внутри другого слова: «live» не сработает на «deliver»),
// окончания допускаются: «controller» найдёт «controllers», «геймпад» — «геймпады».
function hasAny(title, words) {
  var t = title.toLowerCase();
  return words.some(function (w) {
    var i = -1;
    while ((i = t.indexOf(w, i + 1)) !== -1) {
      if (i === 0 || !/[\p{L}\p{N}]/u.test(t.charAt(i - 1))) return true;
    }
    return false;
  });
}
function passes(title, channel) {
  if (hasAny(title, IGNORE_WORDS)) return false;
  return channel.strictFilter ? hasAny(title, HARDWARE_KEYWORDS) : true;
}

var PER_CHANNEL = 5;
var TOTAL = 12;
var OUT = path.join(__dirname, '..', 'data', 'youtube-releases.json');

function get(url, redirects) {
  return new Promise(function (resolve, reject) {
    var req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (gamepad-hub feed bot)' }, timeout: 20000 }, function (res) {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && (redirects || 0) < 3) {
        res.resume();
        return resolve(get(new URL(res.headers.location, url).href, (redirects || 0) + 1));
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('HTTP ' + res.statusCode)); }
      var chunks = [];
      res.on('data', function (c) { chunks.push(c); });
      res.on('end', function () { resolve(Buffer.concat(chunks).toString('utf8')); });
    });
    req.on('timeout', function () { req.destroy(new Error('timeout')); });
    req.on('error', reject);
  });
}

function decode(s) {
  return String(s)
    .replace(/&#x([0-9a-f]+);/gi, function (m, h) { return safeCp(parseInt(h, 16), m); })
    .replace(/&#(\d+);/g, function (m, d) { return safeCp(parseInt(d, 10), m); })
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');                       // &amp; последним, чтобы не декодировать дважды
}
function safeCp(n, fallback) { try { return String.fromCodePoint(n); } catch (e) { return fallback; } }

function tag(xml, name) {
  var m = new RegExp('<' + name + '>([\\s\\S]*?)</' + name + '>').exec(xml);
  return m ? decode(m[1]).trim() : '';
}

function parse(xml, channel) {
  var out = [], re = /<entry>([\s\S]*?)<\/entry>/g, m;
  var chTitle = tag(xml.split('<entry>')[0], 'title') || channel.name;
  while ((m = re.exec(xml))) {
    var e = m[1], id = tag(e, 'yt:videoId'), title = tag(e, 'title'), pub = tag(e, 'published');
    var link = /<link[^>]*rel="alternate"[^>]*href="([^"]+)"/.exec(e);
    var url = link ? decode(link[1]) : 'https://www.youtube.com/watch?v=' + id;
    if (!id || !title || !pub) continue;
    if (/\/shorts\//.test(url) || !passes(title, channel)) continue;
    out.push({
      videoId: id, title: title, publishedAt: pub, url: url,
      thumbnail: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg',
      channelName: channel.name || chTitle,
      channelUrl: 'https://www.youtube.com/channel/' + channel.id
    });
  }
  out.sort(function (a, b) { return Date.parse(b.publishedAt) - Date.parse(a.publishedAt); });
  return out.slice(0, PER_CHANNEL);
}

function main() {
  return Promise.all(CHANNELS.map(function (ch) {
    // ошибка одного канала (сеть, HTTP, разбор) — предупреждение и пропуск, остальные продолжают опрашиваться
    return get('https://www.youtube.com/feeds/videos.xml?channel_id=' + ch.id)
      .then(function (xml) { return parse(xml, ch); })
      .catch(function (err) { console.warn('WARN: канал ' + ch.name + ' пропущен — ' + err.message); return null; });
  })).then(function (results) {
    var ok = results.filter(function (r) { return r; });
    if (!ok.length) throw new Error('ни один канал не загрузился — файл не трогаю');
    var seen = {}, items = [].concat.apply([], ok).filter(function (v) {
      if (seen[v.videoId]) return false; seen[v.videoId] = 1; return true;
    });
    items.sort(function (a, b) { return Date.parse(b.publishedAt) - Date.parse(a.publishedAt); });
    items = items.slice(0, TOTAL);

    var failed = results.some(function (r) { return !r; });
    if (failed) console.error('! часть каналов недоступна, результат неполный');

    var json = JSON.stringify({ updatedAt: new Date().toISOString(), items: items }, null, 2) + '\n';
    // не переписываем файл, если изменился только updatedAt (чтобы workflow не коммитил впустую)
    try {
      var prev = JSON.parse(fs.readFileSync(OUT, 'utf8'));
      if (JSON.stringify(prev.items) === JSON.stringify(items)) { console.log('Без изменений (' + items.length + ')'); return; }
    } catch (e) { /* файла нет или битый — пишем заново */ }
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, json);
    console.log('Записано видео: ' + items.length);
  });
}

main().catch(function (e) { console.error(e.message); process.exit(1); });
