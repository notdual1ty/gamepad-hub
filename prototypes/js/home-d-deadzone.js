(function deadZoneDemo() {
  "use strict";

  const demo = document.querySelector("[data-d-deadzone]");
  const find = selector => demo.querySelector(selector);
  const form = find("form");
  const pad = find("[data-dz-pad]");
  const grab = find("[data-dz-grab]");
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
  let gesture;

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
    const x = center + Math.cos(angle) * r * radius;
    const y = center + Math.sin(angle) * r * radius;
    pointer.setAttribute("cx", x);
    pointer.setAttribute("cy", y);
    grab.style.left = x / 1.6 + "%";
    grab.style.top = y / 1.6 + "%";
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
    const x = (event.clientX - bounds.left - gesture.offsetX) * 160 / bounds.width - center;
    const y = (event.clientY - bounds.top - gesture.offsetY) * 160 / bounds.height - center;
    if (x || y) angle = Math.atan2(y, x);
    input.value = Math.round(100 * clamp(Math.hypot(x, y) / radius));
    render();
  }

  pad.addEventListener("pointerdown", event => {
    if (gesture || !event.isPrimary || event.button !== 0) return;
    const grabbed = event.pointerType !== "mouse" && event.target === grab;
    const marker = grab.getBoundingClientRect();
    gesture = {
      id: event.pointerId,
      drag: grabbed || event.pointerType === "mouse",
      startX: event.clientX,
      startY: event.clientY,
      startTime: event.timeStamp,
      offsetX: grabbed ? event.clientX - (marker.left + marker.width / 2) : 0,
      offsetY: grabbed ? event.clientY - (marker.top + marker.height / 2) : 0,
      moved: false
    };
    pad.setPointerCapture(gesture.id);
    if (event.pointerType === "mouse") movePointer(event);
  });
  function trackMovement(event) {
    gesture.moved ||= Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY) > 8;
  }
  pad.addEventListener("pointermove", event => {
    if (gesture?.id !== event.pointerId) return;
    trackMovement(event);
    if (gesture.drag) movePointer(event);
  });
  pad.addEventListener("pointerup", event => {
    if (gesture?.id !== event.pointerId) return;
    trackMovement(event);
    const bounds = pad.getBoundingClientRect();
    const inside = event.clientX >= bounds.left && event.clientX <= bounds.right &&
      event.clientY >= bounds.top && event.clientY <= bounds.bottom;
    if (gesture.drag || (inside && !gesture.moved && event.timeStamp - gesture.startTime < 350)) movePointer(event);
    gesture = undefined;
  });
  function cancelGesture(event) {
    if (gesture?.id === event.pointerId) gesture = undefined;
  }
  pad.addEventListener("pointercancel", cancelGesture);
  pad.addEventListener("lostpointercapture", cancelGesture);

  form.addEventListener("input", render);
  form.addEventListener("reset", event => {
    event.preventDefault();
    if (gesture && pad.hasPointerCapture(gesture.id)) pad.releasePointerCapture(gesture.id);
    gesture = undefined;
    angle = 0;
    inner.max = Number(outer.defaultValue) - 1;
    outer.min = Number(inner.defaultValue) + 1;
    for (const range of [input, inner, outer]) range.value = range.defaultValue;
    render();
  });
  document.addEventListener("gh:lang", () => { percent = formatter(); render(); });
  render();
}());
