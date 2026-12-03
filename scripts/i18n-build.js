// Builds js/i18n.js = scripts/i18n-engine.js + dictionary (scripts/i18n-work/out*.json + scripts/i18n-extra.json).
// Usage: node scripts/i18n-build.js
var fs = require('fs'), path = require('path');
var dir = path.join(__dirname, 'i18n-work');
var dict = {};
fs.readdirSync(dir).filter(function (f) { return /^out\d+\.json$/.test(f); }).forEach(function (f) {
  var o = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  Object.keys(o).forEach(function (k) { dict[k] = o[k]; });
});
var extraFile = path.join(__dirname, 'i18n-extra.json');
if (fs.existsSync(extraFile)) {
  var ex = JSON.parse(fs.readFileSync(extraFile, 'utf8'));
  Object.keys(ex).forEach(function (k) { dict[k] = ex[k]; });
}
var keys = {
  'nav.home': { ru: 'Главная', en: 'Home' },
  'nav.catalog': { ru: 'Каталог обзоров', en: 'Reviews Catalog' },
  'nav.kb': { ru: 'База знаний', en: 'Knowledge Base' },
  'nav.compare': { ru: 'Подбор геймпада', en: 'Controller Finder' },
  'nav.tester': { ru: 'Тестер геймпада', en: 'Gamepad Tester' },
  'widget.latency': { ru: 'Топ по минимальной задержке', en: 'Lowest Latency Leaderboard' },
  'widget.community': { ru: 'Геймпады сообщества', en: 'Community Gamepads' },
  'widget.openForza': { ru: 'Открыть Forza Hall →', en: 'Open Forza Hall →' }
};
var sorted = {};
Object.keys(dict).sort().forEach(function (k) { sorted[k] = dict[k]; });
var src = fs.readFileSync(path.join(__dirname, 'i18n-engine.js'), 'utf8');
src = src.replace(/\/\*DICT\*\/\{\}\/\*END\*\//, function () { return JSON.stringify(sorted, null, 1); });
src = src.replace(/\/\*KEYS\*\/\{\}\/\*END\*\//, function () { return JSON.stringify(keys, null, 1); });
fs.mkdirSync(path.join(__dirname, '..', 'js'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '..', 'js', 'i18n.js'), src);
console.log('entries:', Object.keys(sorted).length);
