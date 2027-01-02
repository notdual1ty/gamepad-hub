// Browser-reported coordinates only. These checks do not identify sensor hardware.
const GHStick = (() => {
  function pair(pad, side) {
    if (!pad || !pad.axes || pad.mapping !== 'standard') return null;
    const x = pad.axes[side * 2], y = pad.axes[side * 2 + 1];
    if (![x, y].every(n => Number.isFinite(n) && Math.abs(n) <= 1)) return null;
    return {x, y};
  }

  function sample(buffer, point, now) {
    if (!point || Math.hypot(point.x, point.y) > 0.3) {
      buffer.length = 0;
      return null;
    }
    const last = buffer[buffer.length - 1];
    if (last && now - last.t > 250) buffer.length = 0;
    buffer.push({x: point.x, y: point.y, t: now});
    while (now - buffer[0].t > 1800) buffer.shift();
    if (buffer.length < 20 || now - buffer[0].t < 1500) return null;
    let x = 0, y = 0, peak = 0, jitter = 0;
    let xmin = 1, ymin = 1, xmax = -1, ymax = -1;
    for (const p of buffer) {
      x += p.x;
      y += p.y;
      xmin = Math.min(xmin, p.x);
      xmax = Math.max(xmax, p.x);
      ymin = Math.min(ymin, p.y);
      ymax = Math.max(ymax, p.y);
      peak = Math.max(peak, Math.hypot(p.x, p.y));
    }
    if (xmax - xmin > 0.08 || ymax - ymin > 0.08) return null;
    x /= buffer.length;
    y /= buffer.length;
    for (const p of buffer) jitter = Math.max(jitter, Math.hypot(p.x - x, p.y - y));
    // Preserve the tester's 20% margin as a starting point for in-game tuning.
    return {x, y, offset: Math.hypot(x, y), jitter, peak, suggestion: Math.ceil(peak * 120)};
  }

  function sector(bins, point) {
    const r = Math.hypot(point.x, point.y);
    if (r <= 0.7) return;
    const i = Math.floor((Math.atan2(point.y, point.x) + Math.PI) * 180 / Math.PI) % 360;
    bins[i] = Math.max(bins[i], r);
  }

  // Each octant is centred on a cardinal or diagonal direction.
  function circle(bins) {
    const sums = Array(8).fill(0), counts = Array(8).fill(0);
    let count = 0, total = 0;
    for (let i = 0; i < 360; i++) {
      if (!bins[i]) continue;
      const group = Math.floor((i + 22) / 45) % 8;
      counts[group]++;
      sums[group] += bins[i];
      count++;
      total += Math.abs(1 - bins[i]);
    }
    if (count < 270 || counts.some(n => n < 23)) return {count, error: null};
    const radii = sums.map((sum, i) => sum / counts[i]);
    const horizontal = (radii[0] + radii[4]) / 2;
    const vertical = (radii[2] + radii[6]) / 2;
    const diagonal = (radii[1] + radii[3] + radii[5] + radii[7]) / 4;
    return {count, error: total / count, horizontal, vertical, diagonal};
  }
  // Arms on a cardinal deflection, then waits for a new stable rest sample.
  function returnTest() {
    return {side: null, armed: false, stops: [], spread: 0, extremes: [], last: null};
  }
  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  function advanceReturn(test, points, rest, now) {
    if (test.stops.length === directions.length) return;
    if (test.last !== null && now - test.last > 250) test.armed = false;
    test.last = now;
    const [dx, dy] = directions[test.stops.length];
    for (let i = 0; i < points.length; i++) {
      if (test.side !== null && i !== test.side) continue;
      const p = points[i];
      if (!p) { test.armed = false; continue; }
      if (Math.hypot(p.x, p.y) >= 0.7) {
        test.armed = p.x * dx + p.y * dy >= 0.7 && Math.abs(p.x * dy - p.y * dx) <= 0.3;
        if (test.armed) test.side = i;
      } else if (test.armed && rest[i]) {
        const {x, y, offset} = rest[i];
        for (const [j, stop] of test.stops.entries()) {
          const distance = Math.hypot(x - stop.x, y - stop.y);
          if (distance > test.spread) {
            test.spread = distance;
            test.extremes = [j, test.stops.length];
          }
        }
        test.stops.push({x, y, offset});
        test.armed = false;
        return;
      }
    }
  }

  return {pair, sample, sector, circle, returnTest, advanceReturn};
})();

// Separate the normalized analog signal from the browser's digital pressed flag.
const GHTrigger = (() => {
  const windowMs = 4000;
  function percent(value) {
    if (value === null) return '—';
    const rounded = Math.round(value * 1000) / 10;
    if (rounded === 0 && value > 0) return '<0.1%';
    if (rounded === 100 && value < 1) return '>99.9%';
    return rounded + '%';
  }
  function channel() {
    return {value:null, min:null, max:null, history:[], changed:0};
  }
  function update(state, value, now) {
    if (!Number.isFinite(value) || value < 0 || value > 1) {
      if (state.value !== null) Object.assign(state, channel());
      return;
    }
    const history = state.history;
    const last = history[history.length - 1];
    if (last && now - last.time > 250) history.length = 0;
    if (!history.length || value !== state.value) state.changed = now;
    state.value = value;
    state.min = state.min === null ? value : Math.min(state.min, value);
    state.max = state.max === null ? value : Math.max(state.max, value);
    // Keep the ends of each plateau and one sample before the visible window.
    if (history.length > 1 && last.value === value && history[history.length - 2].value === value) {
      last.time = now;
    } else {
      history.push({time:now, value});
    }
    while (history.length > 1 && history[1].time < now - windowMs) history.shift();
  }
  return {percent, channel, update, windowMs};
})();
