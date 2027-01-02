import {loadRecords} from "./homepage-search-sources.mjs";

// Explicit equivalents only. These apply to both queries and indexed text.
const aliases = {
  "флайдиги": "flydigi", "апекс": "apex", "вайдер": "vader", "вадер": "vader",
  "геймсир": "gamesir", "game sir": "gamesir", "dual sense": "dualsense", "дуалсенс": "dualsense",
  "иксбокс": "xbox", "хбокс": "xbox", "пс 5": "ps 5", "playstation 5": "ps 5",
  "холл": "hall effect", "холла": "hall effect", "hall": "hall effect",
  "датчик холла": "hall effect", "датчики холла": "hall effect", "стики холла": "hall effect",
  "тмр": "tmr", "блютуз": "bluetooth", "бт": "bluetooth", "bt": "bluetooth",
  "мертвая зона": "deadzone", "мертвые зоны": "deadzone", "мертвых зон": "deadzone",
  "dead zones": "deadzone", "dead zone": "deadzone", "deadzones": "deadzone",
  "герц": "hz", "гц": "hz", "ггц": "ghz", "мач": "mah", "кабель": "wired",
  "сменные стики": "replaceable sticks", "аккумуляторы": "batteries", "аккумулятор": "batteries",
  "зарядная станция": "charging station", "зарядная док станция": "charging station",
  "накладки": "thumb caps", "грипсы": "grips", "драйверы": "drivers",
  "частота опроса": "polling rate", "опрос": "polling rate", "пк": "pc"
};
const aliasPattern = new RegExp(
  "(?<![\\p{L}\\p{N}])(?:" + [...Object.keys(aliases), "hall effect", "forza hall"]
    .sort((a, b) => b.length - a.length).join("|") + ")(?![\\p{L}\\p{N}])", "gu"
);

export function normalize(value) {
  return String(value ?? "").normalize("NFKC").toLowerCase().replace(/ё/g, "е")
    .replace(/(?<=\p{N}),(?=\p{N})/gu, ".")
    .replace(/(?<!\d)\.|\.(?!\d)/g, " ")
    .replace(/[^\p{L}\p{N}.]+/gu, " ")
    .replace(/(\p{L})(?=\p{N})|(\p{N})(?=\p{L})/gu, "$1$2 ")
    .replace(/\s+/g, " ").trim()
    .replace(aliasPattern, match => aliases[match] ?? match)
    .replace(/(\d+(?:\.\d+)?) (hz|ghz|mah)\b/g, "$1$2");
}

const ref = record => record.type + ":" + record.id;
const distinct = values => [...new Set(values.filter(Boolean))];
const terms = values => distinct(values.map(normalize));
const words = values => values.flatMap(value => value.split(" "));
const compact = value => value.replaceAll(" ", "");
const compare = (a, b) => a < b ? -1 : Number(a > b);
const site = new URL("../", import.meta.url);

const technicalConcepts = ["hall effect", "tmr", "potentiometers", "bluetooth", "nearlink", "flysync",
  "replaceable sticks", "batteries", "polling rate"];

function match(query, tokens, row) {
  const joined = compact(query);
  if (row.record.type === "model" && row.titles.some(title => compact(title) === joined)) return 800;
  if (row.skus.includes(joined)) return 790;
  if (row.aliases.some(alias => compact(alias) === joined)) return 780;
  if (row.titles.includes(query)) return 770;

  // Unit-qualified values must occur in the same technical field, never in prose
  // or as a number from one field plus a unit from another.
  const quantities = tokens.filter(token => /^\d[\d.]*(?:hz|ghz|mah)$/.test(token));
  if (quantities.some(value => !row.technical.includes(value))) return 0;
  if (row.names.some(name => name.startsWith(query + " "))) return row.record.type === "model" ? 701 : 700;

  if (row.record.type === "model" && technicalConcepts.some(concept =>
    (" " + query + " ").includes(" " + concept + " ") && !row.technical.includes(concept))) return 0;

  const nameCount = tokens.filter(token => row.nameWords.has(token)).length;
  if (!quantities.length && nameCount === tokens.length) return 600;
  if (row.technical.includes(query) || tokens.every(token => row.technicalWords.has(token))) return 500;
  if (tokens.every(token => row.nameWords.has(token) || row.technicalWords.has(token))) return 480 + nameCount;
  if (tokens.every(token => row.words.has(token))) return 200 + nameCount;
  return 0;
}

function resolve(path, lang) {
  const url = new URL(path, site);
  if (lang) url.searchParams.set("lang", lang);
  return url.href;
}

function result(row, lang, score, kind, query) {
  const {id, type, title, description, url, image, manufacturer, model, platforms, categories, keywords, skus, specSummary, team, discipline, compatibleModels, skuCompatibility} = row.record;
  const variant = query && skuCompatibility?.find(entry => compact(normalize(entry.sku)) === compact(query));
  const fields = {
    key: ref(row.record), id, type, title: title[lang] ?? title.ru,
    url: resolve(url, lang), description: description?.[lang],
    image: image && resolve(image), manufacturer, model, platforms, categories, keywords, skus,
    specSummary: specSummary?.[lang], team, discipline, compatibleModels: variant?.models ?? compatibleModels,
    relatedIds: [...row.related].sort(compare), score, kind
  };
  return Object.fromEntries(Object.entries(fields).filter(([, value]) =>
    value != null && value !== "" && (!Array.isArray(value) || value.length)));
}

export function buildIndex(records, failedSources = []) {
  const rows = new Map();
  for (const record of records) {
    if (rows.has(ref(record))) continue;
    const titles = terms(Object.values(record.title));
    const alternate = terms(record.aliases ?? []);
    const names = distinct([...titles, ...alternate]);
    const technical = terms(record.technical ?? []);
    const technicalWords = new Set(words(technical));
    const nameWords = new Set(words(names));
    rows.set(ref(record), {
      record, titles, aliases: alternate, names, nameWords, technical, technicalWords,
      skus: terms(record.skus ?? []).map(compact), related: new Set(),
      words: new Set([...nameWords, ...technicalWords,
        ...words(terms([...(record.keywords ?? []), ...Object.values(record.description ?? {}), record.manufacturer]))])
    });
  }
  for (const [id, row] of rows) {
    for (const relatedId of row.record.related ?? []) {
      const other = rows.get(relatedId);
      if (!other || id === relatedId) continue;
      row.related.add(relatedId);
      other.related.add(id);
    }
  }
  const counts = {};
  for (const {record} of rows.values()) counts[record.type] = (counts[record.type] ?? 0) + 1;
  const locale = lang => (lang ?? globalThis.document?.documentElement.lang) === "en" ? "en" : "ru";
  return {
    counts: Object.freeze(counts), aliasCount: Object.keys(aliases).length, failedSources: Object.freeze([...failedSources]),
    search(input, {lang, limit = 20, includeRelated = false} = {}) {
      const query = normalize(input);
      if (!query || !Number.isFinite(limit) || limit < 1) return [];
      const tokens = distinct(query.split(" "));
      const hits = new Map();
      for (const [id, row] of rows) {
        const score = match(query, tokens, row);
        if (score) hits.set(id, {id, row, score, kind: "direct"});
      }
      if (includeRelated) {
        const anchors = [...hits.values()].filter(hit => hit.score >= 770);
        const best = Math.max(...anchors.map(hit => hit.score));
        for (const anchor of anchors.filter(hit => hit.score === best)) {
          for (const id of anchor.row.related) {
            if ((hits.get(id)?.score ?? 0) >= 300) continue;
            hits.set(id, {id, row: rows.get(id), score: 300, kind: "related"});
          }
        }
      }
      return [...hits.values()].sort((a, b) => b.score - a.score || compare(a.id, b.id))
        .slice(0, limit).map(hit => result(hit.row, locale(lang), hit.score, hit.kind, query));
    },
    related(id, {lang} = {}) {
      return [...(rows.get(id)?.related ?? [])].sort(compare)
        .map(key => result(rows.get(key), locale(lang), 300, "related"));
    }
  };
}

// A single lazy index per loader. A caller that already owns source promises can
// supply them through read(url); the default also reuses the site's HTTP cache.
export function createSearchLoader(read = async url => {
  const response = await fetch(url, {cache: "force-cache"});
  if (!response.ok) throw new Error("Source unavailable: " + url);
  return response.text();
}) {
  let index;
  return () => {
    index ??= (async () => {
      const pending = new Map();
      const {records, failedSources} = await loadRecords(path => {
        if (!pending.has(path)) pending.set(path, Promise.resolve().then(() => read(resolve(path))));
        return pending.get(path);
      });
      return buildIndex(records, failedSources);
    })();
    return index;
  };
}

export const loadSearchIndex = createSearchLoader();
