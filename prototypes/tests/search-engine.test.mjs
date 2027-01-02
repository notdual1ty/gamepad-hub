import assert from "node:assert/strict";
import {access, readFile} from "node:fs/promises";
import {performance} from "node:perf_hooks";
import {buildIndex, createSearchLoader} from "../js/search-engine.mjs";

const reads = new Map();
const read = url => readFile(new URL(url), "utf8");
const load = createSearchLoader(url => {
  reads.set(url, (reads.get(url) ?? 0) + 1);
  return read(url);
});
const started = performance.now();
const pending = load();
assert.equal(load(), pending);
const index = await pending;
const buildTime = performance.now() - started;
assert.deepEqual(index.failedSources, []);
assert.equal(reads.size, 4);
assert.ok([...reads.values()].every(count => count === 1));

const cases = [
  ["Apex 5", "model:apex-5"], ["apex5", "model:apex-5"],
  ["Flydigi Apex5", "model:apex-5"], ["апекс 5", "model:apex-5"], ["флайдиги", "brand:flydigi"],
  ["Vader4Pro", "model:flydigi-vader-4-pro"], ["вадер", "model:flydigi-vader-4-pro"],
  ["геймсир", "brand:gamesir"], ["Game Sir", "brand:gamesir"], ["g7pro", "model:gamesir-g7-pro"],
  ["Dual Sense", "model:dualsense"], ["дуалсенс", "model:dualsense"], ["иксбокс", "model:xbox-elite-2"],
  ["холл", "technology:hall"], ["датчик холла", "technology:hall"], ["Hall Effect", "technology:hall"],
  ["TMR", "technology:tmr"], ["тмр", "technology:tmr"], ["мертвая зона", "tool:deadzone"],
  ["мёртвые зоны", "tool:deadzone"], ["1000 гц", "model:apex-5"], ["1000hz", "model:apex-5"],
  ["накладки", "accessory:playvital-razor-thumbs"], ["грипсы", "accessory:talongames-classic-grips"],
  ["драйверы", "section:drivers"], ["зарядная станция", "accessory:dualsense-station"],
  ["NearLink", "model:apex-5"], ["CFI-ZDS1", "accessory:dualsense-station"], ["2040-XBX", "accessory:kontrolfreek-inferno"],
  ["ESV Aventra", "player:fh-1"], ["F1R", "team:F1R"], ["Steam Input", "utility:steam-input"],
  ["Apex 99"], ["Apex 5 Pro"], ["24 hz"], ["1000 ghz"], [" "], ["[!#@]"],
  ["  Flydigi   Apex-5!! ", "model:apex-5"], ["1708", "model:xbox-one-1708"],
  ["Forza Hall", "section:forza"], ["PlayStation 5 DualSense", "model:dualsense"]
];
const run = () => {
  for (const [query, expected] of cases) {
    for (const lang of ["ru", "en"]) {
      const results = index.search(query, {lang});
      assert.equal(results[0]?.key, expected, query + " (" + lang + "): " + results.map(r => r.key).join(", "));
      assert.equal(new Set(results.map(r => r.key)).size, results.length, query);
    }
  }
};
run();
const before = performance.now();
for (let i = 0; i < 10; i++) run();
const searchTime = (performance.now() - before) / (20 * cases.length);

const keys = results => results.map(record => record.key);
assert.deepEqual(keys(index.search("1000hz")), keys(index.search("1000 гц")));
assert.deepEqual(index.search("2040-XBX")[0].compatibleModels, ["Xbox Series X|S", "Xbox One"]);
assert.equal(index.search("ESV Aventra")[0].team, "ESV");
assert.ok(!keys(index.search("1000hz")).includes("model:dualsense"));
assert.ok(!keys(index.search("Hall Effect")).includes("section:forza"));
assert.ok(!keys(index.search("Hall Effect")).includes("model:gamesir-g7-pro"));
assert.notEqual(index.search("холл", {lang:"ru"})[0].title, index.search("холл", {lang:"en"})[0].title);
assert.match(index.search("x360ce", {lang:"en"})[0].description, /Xbox 360/i);
assert.match(index.search("x360ce", {lang:"ru"})[0].description, /Эмуляция/i);
const apex = index.search("apex5", {includeRelated: true});
assert.equal(apex[0].kind, "direct");
assert.equal(apex.find(record => record.key === "accessory:flydigi-caps").kind, "related");
assert.ok(keys(index.related("model:gamesir-g7-pro")).includes("player:fh-1"));
assert.ok(!keys(index.related("model:flydigi-apex-4")).includes("accessory:flydigi-caps"));
assert.ok(!keys(index.related("model:dualsense")).includes("accessory:sony-dualsense-edge-module"));
assert.ok(!keys(index.related("player:fh-2")).some(key => key.startsWith("model:")));
assert.ok(keys(index.related("model:dualsense")).includes("firmware:dualsense-firmware"));
assert.ok(!keys(index.related("model:apex-5")).includes("driver:apex5-driver"));

const partial = await createSearchLoader(url => {
  if (url.endsWith(".json")) throw new Error("offline accessory file");
  return read(url);
})();
assert.deepEqual(partial.failedSources, ["accessories"]);
assert.equal(partial.search("Apex 5")[0].key, "model:apex-5");

// Validate every local result path/anchor, even records not selected by the cases.
const {loadRecords} = await import("../js/search-sources.mjs");
const root = new URL("../../", import.meta.url);
const {records} = await loadRecords(path => read(new URL(path, root)));
const router = await read(new URL("gamepad-tester.js", root));
const tabs = new Set(router.match(/var TABS = \[([^\]]+)\]/)[1].match(/\w+/g));
const indexHtml = await read(new URL("index.html", root));
const catalogSource = await read(new URL("data.js", root));
const softwareSource = await read(new URL("drivers.js", root));
const accessoryData = JSON.parse(await read(new URL("data/accessories-showcase.json", root)));
for (const record of records) {
  const url = new URL(record.url, root);
  await access(url);
  if (record.image) await access(new URL(record.image, root));
  const anchor = url.hash.slice(1);
  if (anchor && url.pathname.endsWith("/index.html")) {
    if (record.type === "guide") {
      assert.equal(anchor, "guide-" + record.id);
      assert.ok(catalogSource.includes("id: '" + record.id + "'"));
    } else assert.ok(tabs.has(anchor) && indexHtml.includes('id="view-' + anchor + '"'));
  } else if (anchor && url.pathname.endsWith("/drivers.html")) {
    assert.equal(anchor, "software-" + record.id);
    assert.ok(softwareSource.includes('id: "' + record.id + '"'));
  } else if (anchor) assert.ok((await read(url)).includes('id="' + anchor + '"'));
  if (url.searchParams.has("q")) assert.equal(url.searchParams.get("q"), record.title.ru);
  if (record.type === "accessory") {
    assert.equal(url.searchParams.get("item"), record.id);
    assert.ok(accessoryData.items.some(item => item.id === record.id));
  }
  if (record.type === "model") assert.equal(url.searchParams.get("model"), record.id);
  if (record.type === "player") assert.equal(url.searchParams.get("player"), record.id);
  if (record.type === "team") assert.equal(url.searchParams.get("team"), record.id);
  if (url.searchParams.has("technology")) {
    const id = url.searchParams.get("technology");
    assert.ok(indexHtml.includes('id="' + (id === "spring" ? "stk-spring" : "stick-" + id) + '"'));
  }
  if (url.searchParams.has("software")) assert.ok(indexHtml.includes('id="software-' + url.searchParams.get("software") + '"'));
}
assert.equal(buildIndex([...records, records[0]]).counts.section, index.counts.section);
console.log(JSON.stringify({queries: cases.length, locales: 2, counts: index.counts, aliases: index.aliasCount,
  buildMs: +buildTime.toFixed(2), meanSearchMs: +searchTime.toFixed(3)}, null, 2));
