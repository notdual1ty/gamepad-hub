import {readSource} from "./source-cache.mjs";

const slot = document.querySelector(".d-search");
const form = slot.querySelector("form");
const field = form.elements.q;
const submit = form.querySelector('[type="submit"]');
const clear = form.querySelector(".d-search-clear");
const panel = slot.querySelector(".d-search-panel");
const mobileBar = panel.querySelector(".d-search-mobile-bar");
const closeButton = panel.querySelector(".d-search-close");
const viewport = panel.querySelector(".d-search-scroll");
const status = panel.querySelector(".d-search-status");
const results = panel.querySelector(".d-search-results");
const more = panel.querySelector(".d-search-more");
const narrow = matchMedia("(width < 768px)");
const touch = matchMedia("(any-pointer: coarse)");
const visual = window.visualViewport;
const directLimit = 8;
const relatedLimit = 5;

const t = (ru, en) => document.documentElement.lang === "en" ? en : ru;
const groupTitles = {
  model: ["Геймпады", "Gamepads"], review: ["Обзоры", "Reviews"], guide: ["База знаний", "Knowledge base"],
  technology: ["Технологии стиков", "Stick technology"], accessory: ["Аксессуары", "Accessories"],
  driver: ["Драйверы и ПО", "Drivers and software"], firmware: ["Прошивки", "Firmware"],
  brand: ["Производители", "Manufacturers"], player: ["Forza Hall", "Forza Hall"], tool: ["Инструменты", "Tools"], section: ["Разделы сайта", "Site sections"]
};
const teamImages = {
  ESV: "../assets/teams/esv-emblem.png", F1R: "../assets/teams/f1r-emblem.png", K1Z: "assets/k1z-mark.svg"
};
const quickLinks = [
  ["Моя коллекция", "My collection", "#d-collection-title"],
  ["Тестер геймпада", "Gamepad tester", "../tester.html"],
  ["Технологии стиков", "Stick technology", "#d-tech-title"],
  ["Драйверы и утилиты", "Drivers and utilities", "../index.html#drivers"],
  ["Аксессуары", "Accessories", "../accesories.html"]
];

let index;
let pending;
let request = 0;
let expanded = false;
let restoredFocus = false;
let mobileOpen = false;
let open = false;
let previousPosition;
let visibleRows = [];
let lastInput = "";

slot.dataset.enhanced = "";
slot.tabIndex = -1;
submit.setAttribute("aria-controls", panel.id);
submit.setAttribute("aria-expanded", "false");

function loadIndex() {
  pending ??= import("./search-engine.mjs").then(({createSearchLoader}) => createSearchLoader(readSource)());
  return pending;
}

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}

function localUrl(path) {
  const url = new URL(path, location.href);
  if (!path.startsWith("#")) url.searchParams.set("lang", document.documentElement.lang);
  return url.href;
}

function highlight(node, title, input) {
  const fold = value => value.toLowerCase().replaceAll("ё", "е");
  const target = fold(title);
  const words = fold(input).replace(/(\p{L})(?=\d)|(\d)(?=\p{L})/gu, "$1$2 ").match(/[\p{L}\d]+/gu) ?? [];
  const ranges = [];
  for (const word of words.filter(word => word.length > 1 || /^\d$/.test(word))) {
    for (let at = target.indexOf(word); at >= 0; at = target.indexOf(word, at + word.length)) {
      if (word.length === 1 && (/\d/.test(title[at - 1] ?? "") || /\d/.test(title[at + 1] ?? ""))) continue;
      ranges.push([at, at + word.length]);
    }
  }
  let end = 0;
  for (const [from, to] of ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1])) {
    if (from < end) continue;
    node.append(title.slice(end, from), element("mark", "", title.slice(from, to)));
    end = to;
  }
  node.append(title.slice(end));
}

function metadata(hit, matchedModel) {
  if (hit.type === "model") return hit.specSummary;
  if (hit.type === "player") return [hit.team, hit.discipline, hit.model].filter(Boolean).join(" · ");
  if (["accessory", "driver", "utility", "firmware"].includes(hit.type)) {
    const models = hit.compatibleModels ?? [];
    const compatibility = hit.kind === "related" && matchedModel && hit.relatedIds?.includes(matchedModel.key)
      ? matchedModel.title
      : models.length > 1 ? models[0] + " +" + (models.length - 1) : models[0];
    return [hit.manufacturer, compatibility].filter(Boolean).join(" · ") || hit.description;
  }
  return hit.description;
}

function thumbnail(hit) {
  const box = element("span", "d-search-thumb");
  box.setAttribute("aria-hidden", "true");
  const src = hit.image || (Object.hasOwn(teamImages, hit.team) && teamImages[hit.team]);
  if (src) {
    const img = element("img");
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", () => img.remove(), {once: true});
    img.src = src;
    box.append(img);
  } else if (hit.type === "guide") {
    const ns = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(ns, "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    const stroke = document.createElementNS(ns, "path");
    stroke.setAttribute("d", "M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h6");
    icon.append(stroke);
    box.append(icon);
  }
  return box;
}

function groupType(type) {
  return ({utility:"driver", team:"player"})[type] ?? type;
}

function linkFor(hit, matchedModel) {
  const row = element("a", "d-search-row");
  const url = new URL(hit.url);
  // Same-page tools keep the index and the current prototype state alive.
  row.href = url.pathname === location.pathname && url.hash ? url.hash : url.href;
  row.dataset.resultKey = hit.key;
  const title = element("strong", "d-search-title");
  const copy = element("span", "d-search-copy");
  highlight(title, hit.title, field.value);
  copy.append(title);
  const detail = metadata(hit, matchedModel);
  if (detail) copy.append(element("small", "d-search-meta", detail));
  if (hit.type === "brand" || hit.type === "section") {
    copy.append(element("small", "d-search-destination", hit.type === "brand"
      ? t("В каталоге", "In catalog") : t("Раздел сайта", "Site section")));
  }
  const arrow = element("span", "d-search-arrow", "↗");
  arrow.setAttribute("aria-hidden", "true");
  row.append(thumbnail(hit), copy, arrow);
  return row;
}

function groups(hits, visible, block, matchedModel) {
  const counts = new Map();
  for (const hit of hits) {
    const type = groupType(hit.type);
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  const byType = new Map();
  for (const hit of visible) {
    const type = groupType(hit.type);
    if (!byType.has(type)) byType.set(type, []);
    byType.get(type).push(hit);
  }
  for (const [type, items] of byType) {
    const group = element("div", "d-search-group");
    const heading = element("h3", "d-search-category", t(...groupTitles[type]));
    heading.append(" ", element("span", "d-search-count", String(counts.get(type))));
    group.append(heading);
    group.append(...items.map(hit => linkFor(hit, matchedModel)));
    block.append(group);
  }
}

function listRows() {
  visibleRows = [...results.querySelectorAll("a[href]")];
}

function message(text, announceOnly = false) {
  status.classList.toggle("sr-only", announceOnly);
  if (status.textContent !== text) status.textContent = text;
}

function showQuickLinks() {
  status.textContent = "";
  more.hidden = true;
  const block = element("div", "d-search-group");
  block.append(element("h3", "d-search-category", t("Быстрые переходы", "Quick links")));
  for (const [ru, en, url] of quickLinks) {
    const link = element("a", "d-search-row d-search-quick", t(ru, en));
    link.href = localUrl(url);
    block.append(link);
  }
  results.replaceChildren(block);
  listRows();
}

function showHits(query) {
  const lang = document.documentElement.lang;
  const limit = Object.values(index.counts).reduce((sum, count) => sum + count, 0);
  const hits = index.search(query, {lang, limit, includeRelated: true});
  const direct = hits.filter(hit => hit.kind === "direct");
  const related = hits.filter(hit => hit.kind === "related");
  const partial = index.failedSources.length > 0;
  const directBlock = element("div", "d-search-direct");
  const relatedBlock = element("div", "d-search-related");
  results.replaceChildren();
  if (direct.length) {
    groups(direct, expanded ? direct : direct.slice(0, directLimit), directBlock);
    results.append(directBlock);
  }
  if (related.length) {
    relatedBlock.append(element("h2", "d-search-related-title", t("Связанные материалы", "Related materials")));
    groups(related, expanded ? related : related.slice(0, relatedLimit), relatedBlock, direct[0]?.type === "model" ? direct[0] : null);
    results.append(relatedBlock);
  }
  if (!direct.length) {
    message(partial ? t("Часть поиска недоступна. В доступных разделах совпадений нет.", "Some sources are unavailable. No matches in the available sections.")
      : t("Совпадений нет. Попробуйте другое название или артикул.", "No matches. Try another name or part number."));
  } else {
    const count = t("Найдено: ", "Matches: ") + direct.length;
    message(partial ? count + t(" · Часть источников недоступна.", " · Some sources are unavailable.") : count, !partial);
  }
  more.hidden = expanded || (!(direct.length > directLimit) && !(related.length > relatedLimit));
  more.textContent = t("Показать остальные результаты", "Show remaining results");
  listRows();
}

async function update({reset = false} = {}) {
  const current = ++request;
  const query = field.value.trim();
  clear.hidden = !field.value;
  if (reset) {
    expanded = false;
    viewport.scrollTop = 0;
  }
  if (!query) {
    showQuickLinks();
    return;
  }
  if (!index) {
    message(t("Загрузка поиска…", "Loading search…"));
    results.replaceChildren();
    more.hidden = true;
    listRows();
    try {
      index = await loadIndex();
    } catch {
      if (current === request && open) message(t("Поиск недоступен. Перезагрузите страницу, чтобы повторить попытку.",
        "Search is unavailable. Reload the page to try again."));
      return;
    }
  }
  if (current === request && open) showHits(query);
}

function placePanel() {
  if (!open) return;
  const top = visual?.offsetTop ?? 0;
  const left = visual?.offsetLeft ?? 0;
  const width = visual?.width ?? document.documentElement.clientWidth;
  const height = visual?.height ?? window.innerHeight;
  // Once expanded, keep the same panel and result list until dismissed.
  const availableHeight = height * (visual?.scale ?? 1);
  if (!mobileOpen && (narrow.matches || (touch.matches && availableHeight <= 500))) {
    expandPanel();
  }
  mobileBar.hidden = !mobileOpen && !touch.matches;
  const rect = form.querySelector(".search-field").getBoundingClientRect();
  if (!mobileOpen && (rect.bottom < top || rect.top > top + height)) {
    hide();
    return;
  }
  const gap = 8;
  const below = top + height - rect.bottom - gap * 2;
  const above = rect.top - top - gap * 2;
  const putAbove = !mobileOpen && below < 180 && above > below;
  const size = mobileOpen ? width : Math.min(rect.width, width);
  panel.style.setProperty("--search-width", size + "px");
  panel.style.setProperty("--search-left", (mobileOpen ? left : Math.min(Math.max(rect.left, left), left + width - size)) + "px");
  if (mobileOpen && !visual) panel.style.removeProperty("--search-height");
  else panel.style.setProperty("--search-height", (mobileOpen ? height : Math.max(80, Math.min(544, putAbove ? above : below))) + "px");
  panel.style.setProperty("--search-top", (mobileOpen ? top : putAbove ? rect.top - gap : rect.bottom + gap) + "px");
  panel.classList.toggle("d-search-above", putAbove);
}

function expandPanel() {
  const focused = document.activeElement;
  slot.style.minHeight = form.getBoundingClientRect().height + "px";
  mobileOpen = true;
  document.documentElement.classList.add("d-search-lock");
  panel.classList.add("d-search-full");
  mobileBar.after(form);
  if (form.contains(focused)) focused.focus({preventScroll: true});
}

function show() {
  if (open) return false;
  open = true;
  previousPosition = {left: window.scrollX, top: window.scrollY};
  panel.hidden = false;
  panel.inert = false;
  panel.showPopover?.();
  placePanel();
  if (!open) return false;
  submit.setAttribute("aria-expanded", "true");
  if (mobileOpen) field.focus({preventScroll: true});
  update({reset: true});
  return true;
}

function hide({restore = false} = {}) {
  if (!open) return;
  ++request;
  open = false;
  panel.hidePopover?.();
  panel.inert = true;
  panel.hidden = mobileOpen || !panel.hidePopover;
  submit.setAttribute("aria-expanded", "false");
  if (mobileOpen) {
    slot.prepend(form);
    panel.classList.remove("d-search-full");
    document.documentElement.classList.remove("d-search-lock");
    slot.style.minHeight = "";
  }
  mobileBar.hidden = true;
  if (mobileOpen || (restore && touch.matches)) {
    window.scrollTo({...previousPosition, behavior: "instant"});
  }
  if (restore) {
    restoredFocus = true;
    (mobileOpen ? slot : field).focus({preventScroll: true});
    restoredFocus = false;
  }
  mobileOpen = false;
}

function focusResult(row) {
  row.focus({preventScroll: true});
  const bounds = viewport.getBoundingClientRect();
  const active = row.getBoundingClientRect();
  if (active.top < bounds.top) viewport.scrollTop -= bounds.top - active.top;
  else if (active.bottom > bounds.bottom) viewport.scrollTop += active.bottom - bounds.bottom;
}

function move(delta) {
  if (!visibleRows.length) return;
  const from = visibleRows.indexOf(document.activeElement);
  const next = from < 0 ? (delta > 0 ? 0 : visibleRows.length - 1) : Math.max(0, Math.min(visibleRows.length - 1, from + delta));
  const row = visibleRows[next];
  focusResult(row);
}

function onType() {
  lastInput = field.value;
  clear.hidden = !lastInput;
  if (!show()) update({reset: true});
}

field.addEventListener("focus", () => { if (!restoredFocus) show(); });
field.addEventListener("click", show);
field.addEventListener("input", event => { if (!event.isComposing) onType(); });
field.addEventListener("compositionend", () => { if (lastInput !== field.value) onType(); });
field.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.isComposing && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey &&
      open && field.value.trim() && visibleRows.length) {
    event.preventDefault();
    visibleRows[0].click();
  }
});
form.addEventListener("submit", event => {
  event.preventDefault();
  field.focus({preventScroll: true});
  show();
});
clear.addEventListener("click", () => {
  field.value = "";
  field.focus({preventScroll: true});
  onType();
});
closeButton.addEventListener("click", () => hide({restore:true}));
more.addEventListener("click", () => {
  const existing = new Set(visibleRows.map(row => row.dataset.resultKey));
  expanded = true;
  showHits(field.value.trim());
  const firstNew = visibleRows.find(row => !existing.has(row.dataset.resultKey));
  if (firstNew) focusResult(firstNew);
});

const localeLink = target => target.closest?.(".languages a[lang]");
document.addEventListener("pointerdown", event => {
  if (open && !slot.contains(event.target) && !localeLink(event.target)) hide();
});
document.addEventListener("focusin", event => {
  if (open && !slot.contains(event.target) && !localeLink(event.target)) hide();
});
panel.addEventListener("click", event => {
  const link = event.target.closest("a[href]");
  if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const url = new URL(link.href);
  if (url.pathname === location.pathname && url.search === location.search && url.hash) {
    hide();
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (target) {
      if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
      target.focus({preventScroll: true});
      target.scrollIntoView({block: "start"});
    }
  }
});
document.addEventListener("keydown", event => {
  if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  if (event.key === "/" && !event.target.matches("input, textarea, select, [role='textbox']") && !event.target.isContentEditable) {
    event.preventDefault();
    field.focus();
    show();
  } else if (event.key === "Escape" && open && (slot.contains(event.target) || localeLink(event.target))) {
    event.preventDefault();
    hide({restore:true});
  } else if (["ArrowDown", "ArrowUp"].includes(event.key) &&
             (event.target === field || (open && results.contains(event.target)))) {
    event.preventDefault();
    show();
    move(event.key === "ArrowDown" ? 1 : -1);
  }
});

document.addEventListener("gh:lang", () => {
  if (!open) return;
  const key = document.activeElement?.dataset.resultKey;
  update();
  if (key) visibleRows.find(row => row.dataset.resultKey === key)?.focus({preventScroll: true});
  placePanel();
});
window.addEventListener("scroll", placePanel, {passive: true});
window.addEventListener("resize", placePanel);
new ResizeObserver(placePanel).observe(slot.closest(".a-copy"));
visual?.addEventListener("resize", placePanel);
visual?.addEventListener("scroll", placePanel);
narrow.addEventListener("change", placePanel);
touch.addEventListener("change", placePanel);
window.addEventListener("pagehide", () => hide());
