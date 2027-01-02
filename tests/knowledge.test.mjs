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
const {GUIDES, GUIDE_CHECKS, guideMatches, guideHref} = runInNewContext(
  source + '\n;({GUIDES, GUIDE_CHECKS, guideMatches, guideHref})',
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
  const matches = (query, topic) => guideMatches(guide, 'How to remove deadzones in games', query, topic);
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
