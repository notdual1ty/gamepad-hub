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
    return {offset: Math.hypot(x, y), jitter, peak, suggestion: Math.ceil(peak * 120)};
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
  return {pair, sample, sector, circle};
})();
