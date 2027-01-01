(function deadZoneDemo() {
  "use strict";

  const demo = document.querySelector("[data-d-deadzone]");
  const find = selector => demo.querySelector(selector);
  const form = find("form");
  const pad = find("[data-dz-pad]");
  const input = find("[data-dz-input]");
  const inner = find("#d-dz-inner");
  const outer = find("#d-dz-outer");
  const curve = find("[data-dz-curve]");
  const sample = find("[data-dz-sample]");
  const pointer = find("[data-dz-pointer]");
  const vector = find("[data-dz-vector]");
  const innerRing = find("[data-dz-inner-ring]");
  const outerRing = find("[data-dz-outer-ring]");
  const readings = Object.fromEntries([...demo.querySelectorAll("[data-dz-reading]")]
    .map(element => [element.dataset.dzReading, element]));
  const isEnglish = () => document.documentElement.lang === "en";
  const formatter = () => new Intl.NumberFormat(document.documentElement.lang, {style: "percent", maximumFractionDigits: 1});
  let percent = formatter();
  const center = 80;
  const radius = 68;
  const graphX = ratio => 26 + 128 * ratio;
  const graphY = ratio => 123 - 96 * ratio;
  const clamp = value => Math.max(0, Math.min(1, value));
  let angle = 0;
  let activePointer = null;

  function render() {
    // Slider limits preserve a gap of at least one percentage point.
    inner.max = outer.valueAsNumber - 1;
    outer.min = inner.valueAsNumber + 1;
    const r = input.valueAsNumber / 100;
    const low = inner.valueAsNumber / 100;
    const high = outer.valueAsNumber / 100;
    const output = clamp((r - low) / (high - low));

    innerRing.setAttribute("r", radius * low);
    outerRing.setAttribute("r", radius * high);
    pointer.setAttribute("cx", center + Math.cos(angle) * r * radius);
    pointer.setAttribute("cy", center + Math.sin(angle) * r * radius);
    vector.setAttribute("x2", center + Math.cos(angle) * output * radius);
    vector.setAttribute("y2", center + Math.sin(angle) * output * radius);

    curve.setAttribute("d", `M26 123H${graphX(low)}L${graphX(high)} 27H154`);
    sample.setAttribute("cx", graphX(r));
    sample.setAttribute("cy", graphY(output));
    for (const [key, value] of Object.entries({input:r, output, inner:low, outer:high})) {
      readings[key].textContent = percent.format(value);
    }
    input.setAttribute("aria-valuetext", `${readings.input.textContent}; ${isEnglish() ? "output" : "отклик"} ${readings.output.textContent}`);
    inner.setAttribute("aria-valuetext", readings.inner.textContent);
    outer.setAttribute("aria-valuetext", readings.outer.textContent);
  }

  function movePointer(event) {
    const bounds = pad.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * 160 / bounds.width - center;
    const y = (event.clientY - bounds.top) * 160 / bounds.height - center;
    if (x || y) angle = Math.atan2(y, x);
    input.value = Math.round(100 * clamp(Math.hypot(x, y) / radius));
    render();
  }

  pad.addEventListener("pointerdown", event => {
    if (activePointer !== null || event.button !== 0) return;
    activePointer = event.pointerId;
    pad.setPointerCapture(activePointer);
    movePointer(event);
  });
  pad.addEventListener("pointermove", event => {
    if (event.pointerId === activePointer) movePointer(event);
  });
  pad.addEventListener("lostpointercapture", event => {
    if (event.pointerId === activePointer) activePointer = null;
  });

  form.addEventListener("input", render);
  form.addEventListener("reset", event => {
    event.preventDefault();
    if (activePointer !== null) pad.releasePointerCapture(activePointer);
    angle = 0;
    inner.max = Number(outer.defaultValue) - 1;
    outer.min = Number(inner.defaultValue) + 1;
    for (const range of [input, inner, outer]) range.value = range.defaultValue;
    render();
  });
  document.addEventListener("gh:lang", () => { percent = formatter(); render(); });
  render();
}());
