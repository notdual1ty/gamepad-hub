// Extracts Russian UI fragments from HTML/JS into scripts/i18n-strings.json
// (keys are normalized exactly like in js/i18n.js: entities decoded, spaces collapsed, numbers -> {n}).
var fs = require('fs'), path = require('path');
var root = path.join(__dirname, '..');
var CYR = /[Ѐ-ӿ]/;
var ENT = { '&nbsp;': ' ', '&mdash;': '—', '&ndash;': '–', '&laquo;': '«', '&raquo;': '»', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&times;': '×', '&middot;': '·', '&hellip;': '…', '&rarr;': '→' };
function norm(s) {
  s = s.replace(/&[a-z#0-9]+;/gi, function (m) { return ENT[m] || m; });
  s = s.replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
  return s.replace(/\d+(?:[.,]\d+)?/g, '{n}');
}
var out = {};
function add(file, raw) {
  if (!CYR.test(raw)) return;
  var k = norm(raw);
  if (!k || !CYR.test(k)) return;
  (out[k] = out[k] || {})[file] = 1;
}
function fromHtmlish(file, s) {
  s.replace(/\b(?:title|aria-label|placeholder|alt|content)=(["'])(.*?)\1/g, function (m, q, v) { add(file, v); return m; });
  s.split(/<[^>]*>/).forEach(function (t) { add(file, t); });
}
function htmlFile(f) {
  var s = fs.readFileSync(path.join(root, f), 'utf8');
  s = s.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  fromHtmlish(f, s);
}
var BS = String.fromCharCode(92);
function jsFile(f) {
  var s = fs.readFileSync(path.join(root, f), 'utf8'), i = 0, n = s.length;
  while (i < n) {
    var c = s[i], d = s[i + 1];
    if (c === '/' && d === '/') { while (i < n && s[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { i = s.indexOf('*/', i + 2); if (i < 0) break; i += 2; continue; }
    if (c === '"' || c === "'" || c === '`') {
      var q = c, buf = ''; i++;
      while (i < n && s[i] !== q) {
        if (s[i] === BS) { var e = s[i + 1]; buf += (e === 'n' || e === 't') ? ' ' : e; i += 2; continue; }
        if (q === '`' && s[i] === '$' && s[i + 1] === '{') { var dep = 1; i += 2; while (i < n && dep) { if (s[i] === '{') dep++; else if (s[i] === '}') dep--; i++; } buf += '<x>'; continue; }
        if (q !== '`' && s[i] === '\n') break;
        buf += s[i]; i++;
      }
      i++;
      fromHtmlish(f, buf);
      continue;
    }
    i++;
  }
}
fs.readdirSync(root).filter(function (f) { return /\.html$/.test(f) && f !== 'header-snippet.html'; }).forEach(htmlFile);
['data.js', 'drivers.js', 'footer-comms.js', 'gamepad-tester.js', 'radar.js'].forEach(jsFile);
fs.writeFileSync(path.join(root, 'scripts', 'i18n-strings.json'), JSON.stringify(Object.keys(out).sort(), null, 1));
console.log(Object.keys(out).length, 'strings');
