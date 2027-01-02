import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

// Exercise the site's catalog functions without starting the SPA or loading remote prices.
const document = {
  readyState: 'loading',
  documentElement: {lang: 'ru'},
  addEventListener() {},
  getElementById() { return null; },
  querySelectorAll() { return []; }
};
const source = await readFile(new URL('../data.js', import.meta.url), 'utf8');
const {GAMEPADS, GUIDES, GAMEPAD_PASSPORTS, CATALOG_NOTES, filterGamepads, renderCard, reviewPriceHistory, reviewAlternative, specRows, comparisonRows} =
  runInNewContext(source + '\n;({GAMEPADS, GUIDES, GAMEPAD_PASSPORTS, CATALOG_NOTES, filterGamepads, renderCard, reviewPriceHistory, reviewAlternative, specRows, comparisonRows})',
    {document, window: {addEventListener() {}}});

const ids = opts => Array.from(filterGamepads(opts), pad => pad.id);
assert.deepEqual(ids({q: 'Apex 4'}), ['flydigi-apex-4']);
assert.deepEqual(ids({q: 'Vader 4 Pro'}), ['flydigi-vader-4-pro']);
assert.ok(ids({q: 'NearLink'}).includes('apex-5'));
assert.ok(ids({q: 'TMR'}).includes('gamesir-g7-pro'));
assert.deepEqual(ids({q: 'Apex 4', cat: 'budget'}), []);
assert.deepEqual(ids({q: 'NoSuchController'}), []);

const expectedBudget = [];
for (const pad of GAMEPADS.filter(pad => pad.price > 0)) {
  const specs = GAMEPAD_PASSPORTS[pad.id];
  assert.ok(specs && specs.slice(0, 3).length === 3 && specs.slice(0, 3).every(Boolean), pad.id);
  for (const [i, lang] of ['ru', 'en'].entries()) {
    document.documentElement.lang = lang;
    const note = CATALOG_NOTES[pad.id]?.[i];
    assert.ok(note && renderCard(pad).includes(note), pad.id);
    assert.equal(/[а-яё]/i.test(note), lang === 'ru', pad.id);
  }
  const variants = pad.variants?.length ? pad.variants : [pad];
  const prices = variants.flatMap(v => Object.values(v.prices || pad.prices || {}))
    .map(offer => offer.price).filter(price => price > 0);
  if (Math.min(...prices) <= 6000) expectedBudget.push(pad.id);
}
assert.deepEqual(ids({cat: 'budget'}), expectedBudget);

const reviews = GAMEPADS.filter(pad => pad.price > 0);
assert.equal(new Set(reviews.map(pad => pad.firstSetup)).size, reviews.length);
for (const pad of reviews) {
  assert.equal(GUIDES.filter(guide => guide.id === pad.setupGuide && guide.body).length, 1, pad.id);
  assert.ok(pad.myReview && pad.firstSetup && pad.alternative.reason, pad.id);
  assert.notEqual(pad.alternative.id, pad.id);
  assert.ok(reviewAlternative(pad).includes('model=' + pad.alternative.id + '#catalog'), pad.id);
}

const first = {m: '2026-01', v: 4000};
assert.equal(reviewPriceHistory([first]), '');
assert.equal(reviewPriceHistory([first, {m: '2026-13', v: 4200}]), '');
const history = reviewPriceHistory([first, {m: '2026-03', v: 4300}]);
assert.equal(history.match(/<time /g).length, 2);
assert.ok(history.includes('2026-01') && history.includes('2026-03') && !history.includes('2026-02'));

const usb = gamepadla => specRows({gamepadla});
assert.doesNotMatch(usb({verified: false, cableBtn: 3}), /Gamepadla/);
assert.match(usb({verified: true, cableBtn: 0}), /0\.0 мс/);
assert.doesNotMatch(usb({verified: true, cableBtn: 5.5, cableStick: null}), /Стики по USB/);
const separate = usb({verified: true, cableBtn: 2.8, cableStick: 2.4});
assert.match(separate, /Кнопки по USB · Gamepadla<\/dt><dd>2\.8 мс/);
assert.match(separate, /Стики по USB · Gamepadla<\/dt><dd>2\.4 мс/);

const xbox = reviews.filter(g => ['xbox-one-1708', 'xbox-series-xs'].includes(g.id));
assert.equal(xbox.length, 2);
const xboxDiff = comparisonRows(xbox, false, true);
assert.ok(xboxDiff.some(row => row.label === 'Подключение'));
assert.ok(!xboxDiff.some(row => ['Стики', 'Триггеры', 'Питание'].includes(row.label)));

for (const [i, a] of reviews.entries()) {
  for (const b of reviews.slice(i + 1)) {
    for (const en of [true, false]) {
      const pair = [a, b];
      const all = comparisonRows(pair, en, false);
      const diff = comparisonRows(pair, en, true);
      assert.deepEqual(diff, all.filter(r => r.values[0] !== r.values[1]));
      assert.ok(diff.length && all.every(r => r.values.some(Boolean)));
      assert.deepEqual(all, comparisonRows([b, a], en, false).map(r => {
        r.values.reverse();
        return r;
      }));
    }
  }
}

const inputs = [{...reviews[0], gamepadla: {verified: true, cableBtn: 0}},
  {...reviews[1], gamepadla: {verified: false, cableBtn: 1.2, cableStick: 2.4}}];
const usbRows = comparisonRows(inputs, false, true).filter(r => r.label.endsWith('USB'));
assert.equal(usbRows.length, 1);
assert.deepEqual(Array.from(usbRows[0].values), ['0.0 мс', '']);
