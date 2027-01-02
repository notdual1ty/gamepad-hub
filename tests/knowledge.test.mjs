import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import test from 'node:test';

const document = {
  readyState: 'loading',
  documentElement: {lang: 'ru'},
  addEventListener() {},
  getElementById() { return null; },
  querySelectorAll() { return []; }
};
const source = await readFile(new URL('../data.js', import.meta.url), 'utf8');
const {GUIDES, FORZA_HALL, GUIDE_SOURCES, GUIDE_CHECKS, guideMatches, guideHref} = runInNewContext(
  source + '\n;({GUIDES, FORZA_HALL, GUIDE_SOURCES, GUIDE_CHECKS, guideMatches, guideHref})',
  {document, window: {addEventListener() {}}}
);

test('controller callouts lead to distinct guides searchable by symptom or control', () => {
  const keywords = {'stick-drift': 'camera', 'forza-pad-setup': 'triggers', 'check-new': 'D-pad', 'steam-input': 'buttons'};
  assert.equal(new Set(GUIDE_CHECKS.map(c => c.guide)).size, 4);
  for (const check of GUIDE_CHECKS) {
    const guide = GUIDES.find(g => g.id === check.guide);
    assert.ok(guide);
    for (const query of [check.label, check.issue, keywords[guide.id]]) {
      assert.ok(guideMatches(guide, '', query, ''), query);
    }
  }
});

test('guide search combines text and topic across languages', () => {
  const guide = GUIDES.find(g => g.id === 'deadzones');
  const matches = (query, topic) => guideMatches(guide, 'How to adjust stick deadzones in games', query, topic);
  assert.ok(matches(' МЕРТВЫЕ   зоны ', guide.tag));
  assert.ok(matches('games DEAD-zone'));
  assert.ok(matches('', guide.tag));
  assert.ok(!matches('зоны', 'Покупка'));
  assert.ok(!matches('games XYZ'));
});

test('guide links retain the active locale and route to the SPA', () => {
  assert.equal(guideHref('stick-drift'), 'index.html?lang=ru#guide-stick-drift');
  document.documentElement.lang = 'en';
  document.getElementById = id => id === 'view-home';
  assert.equal(guideHref('deadzones'), '?lang=en#guide-deadzones');
});

test('guide steps and references are available for every article', () => {
  assert.equal(new Set(GUIDES.map(g => g.id)).size, GUIDES.length);
  for (const guide of GUIDES) {
    assert.ok(guide.body.includes('<ol>') && guide.body.split('<li>').length >= 3, guide.id);
    assert.ok(guide.sources.length, guide.id);
    for (const key of guide.sources) {
      const source = GUIDE_SOURCES[key];
      assert.ok(source?.label && new URL(source.url).protocol === 'https:', guide.id);
    }
  }
});

test('common descriptions of symptoms still lead to the relevant articles', () => {
  for (const [query, id] of [
    ['дрифт', 'stick-drift'], ['подделка', 'fake-check'], ['отваливается', 'bluetooth-fix'],
    ['DInput', 'xinput-dinput'], ['input lag', 'latency-polling'], ['dead zones', 'deadzones']
  ]) {
    assert.ok(guideMatches(GUIDES.find(g => g.id === id), '', query, ''), query);
  }
});

const throttleScript = await readFile(new URL('../js/knowledge-throttle.js', import.meta.url), 'utf8');
const throttle = runInNewContext(throttleScript + '\n;GHThrottle');

test('Forza comparison uses matching entries and rejects missing or invalid ranges', () => {
  const pair = throttle.profiles(FORZA_HALL);
  assert.equal(pair.length, 2);
  const a = FORZA_HALL.find(p => p.id === pair[0].id);
  const b = FORZA_HALL.find(p => p.id === pair[1].id);
  assert.equal(throttle.profiles([a]), null);
  assert.equal(throttle.profiles([a, {...b, game: 'different'}]), null);
  for (const accel of ['0', '50 / 50', '11 / 2', '0 / 101', '']) {
    assert.equal(throttle.profiles([a, {...b, settings: {...b.settings, accel}}]), null);
  }
});

test('same RT peaks are mapped and scored independently for each range', () => {
  const full = {low: 0, high: 100}, narrow = {low: 5, high: 95};
  for (const [input, expected] of [[0, 0], [5, 0], [14, 10], [50, 50], [95, 100], [100, 100]]) {
    assert.equal(throttle.response(input, narrow), expected);
  }
  assert.equal(throttle.meanError([5, 10, 15, 12, 8], full), 2.8);
  assert.equal(throttle.meanError([14, 14, 14, 14, 14], narrow), 0);
  assert.equal(throttle.meanError([10, 10, 10, 10, 10], narrow).toFixed(1), '4.4');
});
