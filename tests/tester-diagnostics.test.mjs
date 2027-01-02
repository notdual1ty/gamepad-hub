import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const source = await readFile(new URL('../js/tester-diagnostics.js', import.meta.url), 'utf8');
const { pair, sample, sector, circle, returnTest, advanceReturn } = runInNewContext(source + '\nGHStick');
function stable(buffer, x, alternating = false) {
  let result;
  for (let i = 0; i < 80; i++) {
    result = sample(buffer, { x: alternating && i % 2 ? -x : x, y: 0 }, i * 20);
  }
  return result;
}
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' vs ' + b);

test('only complete standard pairs qualify and zero is valid', () => {
  const pad = {mapping: 'standard', axes: [0, -1, 0]};
  assert.equal(pair(pad, 0).y, -1);
  assert.equal(pair(pad, 1), null);
  for (const x of [undefined, null, NaN, Infinity, 1.01, '0']) {
    assert.equal(pair({...pad, axes: [x, 0]}, 0), null);
  }
  assert.equal(pair({...pad, mapping: ''}, 0), null);
  assert.equal(pair(null, 0), null);
});

test('constant offset is not jitter', () => {
  const result = stable([], 0.02);
  near(result.offset, 0.02);
  near(result.jitter, 0);
  assert.equal(result.suggestion, 3);
  assert.equal(stable([], 0).suggestion, 0);
  assert.equal(stable([], 0.025).suggestion, 3);
});

test('symmetric jitter is not offset and the trial zone uses peak radius', () => {
  const result = stable([], 0.02, true);
  near(result.offset, 0);
  near(result.jitter, 0.02);
  near(result.peak, 0.02);
  assert.equal(result.suggestion, 3);
});

test('movement, unavailable inputs and interrupted sampling suppress the result', () => {
  assert.equal(stable([], 0.05, true), null);
  for (const point of [null, {x: 0.4, y: 0}]) {
    const buffer = [];
    stable(buffer, 0);
    assert.equal(sample(buffer, point, 1600), null);
    assert.equal(buffer.length, 0);
  }
  const buffer = [];
  stable(buffer, 0.01);
  assert.equal(sample(buffer, {x: 0, y: 0}, 2000), null);
  assert.equal(buffer.length, 1);
});

test('one sector retains only the furthest point above the threshold', () => {
  const bins = new Float32Array(360);
  for (const x of [0.7, 1, 0.8]) sector(bins, {x, y: 0});
  assert.equal(bins[180], 1);
  assert.equal(circle(bins).count, 1);
  assert.equal(circle(bins).error, null);
});

test('missing directions invalidate even high coverage', () => {
  const bins = new Float32Array(360).fill(1);
  bins.fill(0, 23, 46);
  assert.equal(circle(bins).error, null);
  bins[45] = 1;
  assert.equal(circle(bins).error, 0);
  for (let i = 0; i < 360; i++) bins[i] = i % 4 ? 1 : 0;
  assert.equal(circle(bins).error, 0);
  bins[1] = 0;
  assert.equal(circle(bins).error, null);
});

test('circle uses absolute radial deviations, including overshoot', () => {
  const bins = new Float64Array(360);
  for (let i = 0; i < 360; i++) {
    const theta = (i + 0.5) * Math.PI / 180;
    sector(bins, {x: Math.cos(theta), y: Math.sin(theta)});
  }
  const result = circle(bins);
  assert.equal(result.count, 360);
  for (const r of [result.horizontal, result.vertical, result.diagonal]) near(r, 1);
  near(result.error, 0);
  bins.fill(0.9, 0, 180);
  bins.fill(1.1, 180);
  near(circle(bins).error, 0.1);
});

test('return test locks the first matching stick, requires release and compares signed centers', () => {
  const trial = returnTest();
  const buffer = [];
  let now = 0;
  function step(x, y, other = null) {
    const p = {x, y};
    advanceReturn(trial, [other, p], [null, sample(buffer, p, now)], now);
    now += 20;
  }
  step(-1, -1);
  step(1, 0);
  assert.equal(trial.side, null);
  for (const [x, y, center] of [[-1, 0, -0.02], [1, 0, 0.02], [0, -1, 0], [0, 1, 0.01]]) {
    step(x, y);
    assert.equal(trial.side, 1);
    assert.ok(trial.armed);
    for (let i = 0; i < 85; i++) step(center, 0, {x: 1, y: 0});
    assert.equal(trial.armed, false);
  }
  step(-1, 0);
  assert.equal(trial.stops.length, 4);
  near(trial.stops[0].offset, 0.02);
  near(trial.spread, 0.04);
  assert.deepEqual([...trial.extremes], [0, 1]);
});

test('wrong edge, missing signal or a pause cancels a pending release', () => {
  for (const wrong of [null, {x: 0, y: -1}, {x: 0, y: 0}]) {
    const trial = returnTest();
    advanceReturn(trial, [{x: -1, y: 0}], [null], 0);
    advanceReturn(trial, [wrong], [stable([], 0)], wrong && wrong.y === 0 ? 500 : 16);
    assert.equal(trial.armed, false);
    assert.equal(trial.stops.length, 0);
  }
});
