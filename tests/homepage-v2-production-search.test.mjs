import assert from "node:assert/strict";
import {access, readFile} from "node:fs/promises";
import {buildIndex, createSearchLoader} from "../js/homepage-search-engine.mjs";

const root = new URL("../", import.meta.url);
const read = url => {
  const target = new URL(url, root);
  target.search = "";
  return readFile(target, "utf8");
};
const load = createSearchLoader(read);
const index = await load();
assert.deepEqual(index.failedSources, []);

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

for (const [query, expected] of cases) {
  for (const lang of ["ru", "en"]) {
    const results = index.search(query, {lang});
    assert.equal(results[0]?.key, expected, `${query} (${lang}): ${results.map(result => result.key).join(", ")}`);
    assert.equal(new Set(results.map(result => result.key)).size, results.length, query);
  }
}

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

const partial = await createSearchLoader(url => url.endsWith(".json") ? Promise.reject(new Error("offline accessory file")) : read(url))();
assert.deepEqual(partial.failedSources, ["accessories"]);
assert.equal(partial.search("Apex 5")[0].key, "model:apex-5");

const {loadRecords} = await import("../js/homepage-search-sources.mjs");
const {records} = await loadRecords(read);
const indexHtml = await read("index.html");
const router = await read("gamepad-tester.js");
assert.doesNotMatch(indexHtml + router + JSON.stringify(records), /prototypes\//);
assert.equal(buildIndex([...records, records[0]]).counts.section, index.counts.section);
for (const record of records) {
  const url = new URL(record.url, root);
  await access(url);
  if (record.image) await access(new URL(record.image, root));
  if (record.type === "accessory") assert.equal(url.searchParams.get("item"), record.id);
  if (record.type === "model") assert.equal(url.searchParams.get("model"), record.id);
  if (record.type === "player") assert.equal(url.searchParams.get("player"), record.id);
  if (record.type === "team") assert.equal(url.searchParams.get("team"), record.id);
}

console.log(JSON.stringify({queries: cases.length, locales: 2, counts: index.counts, aliases: index.aliasCount}, null, 2));
