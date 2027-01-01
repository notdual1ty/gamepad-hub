// Read repository data literals without running the site scripts.
function literal(source, name, closing) {
  const pattern = new RegExp("^[ \\t]*(?:const|var) " + name + " = (.*(?:\\r?\\n[\\s\\S]*?))^" + closing + ";", "m");
  const block = source.match(pattern)?.[1];
  if (!block) throw new Error("Missing " + name);
  return JSON.parse((block + closing.replace("\\", "")).replace(
    /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|[A-Za-z_$][\w$]*(?=\s*:)|,(?=\s*[}\]])/g,
    token => {
      if (token.startsWith("/") || token === ",") return "";
      if (token.startsWith('"')) return token;
      if (token.startsWith("'")) return JSON.stringify(token.slice(1, -1).replace(/\\(['"\\nrt])/g,
        (_, char) => ({n:"\n", r:"\r", t:"\t"}[char] ?? char)));
      return JSON.stringify(token);
    }
  ));
}

const pair = (ru, en = ru) => ({ru, en});
const catalog = "index.html#catalog";
const sticks = "index.html#testing";
const forza = "index.html#forza";
const section = (type, id, ru, en, url, keywords = []) => ({type, id, title: pair(ru, en), url, keywords});
function destination(path, name, id) {
  const [page, hash] = path.split("#");
  return page + "?" + new URLSearchParams({[name]: id}) + (hash ? "#" + hash : "");
}
const technology = (id, ru, en, keywords) => section("technology", id, ru, en, destination(sticks, "technology", id), keywords);
const pages = [
  section("section", "catalog", "Каталог обзоров", "Review catalog", catalog),
  section("section", "kb", "База знаний и инструкции", "Knowledge base and guides", "index.html#kb"),
  section("section", "drivers", "Драйверы и утилиты", "Drivers and utilities", "index.html#drivers"),
  section("section", "accessories", "Аксессуары", "Accessories", "accesories.html"),
  section("section", "forza", "Forza Hall", "Forza Hall", forza),
  section("section", "sticks", "Технологии стиков", "Stick technology", sticks),
  technology("hall", "Датчики Холла", "Hall Effect", ["hall"]),
  technology("tmr", "Датчики TMR", "TMR", ["Tunnel Magnetoresistance"]),
  technology("potentiometers", "Потенциометры", "Potentiometers", ["ALPS", "Favor Union"]),
  technology("inductive", "Индуктивные / ёмкостные модули", "Inductive / capacitive modules"),
  section("tool", "spring", "Регулировка натяжения стика", "Stick tension adjustment", destination(sticks, "technology", "spring")),
  section("tool", "tester", "Тестер геймпада", "Gamepad tester", "tester.html", ["circularity", "калибровка", "calibration"]),
  section("tool", "prototype-tester", "Быстрая проверка Gamepad API", "Quick Gamepad API check", "prototypes/home-d.html#d-bench"),
  section("tool", "deadzone", "Демонстратор мёртвых зон", "Deadzone demonstrator", "prototypes/home-d.html#d-dz-title", ["deadzone"]),
  section("utility", "dsx", "DualSenseX / DSX", "DualSenseX / DSX", destination("index.html#drivers", "software", "dsx")),
  section("driver", "hidhide", "HidHide", "HidHide", destination("index.html#drivers", "software", "hidhide")),
  ...["K-Silver JS13 / JS16", "K-Silver JH16", "Gulikit TMR", "Ginfull TMR / Hall v5", "ALPS RKJXV"]
    .map((name, i) => technology(["js13-js16","jh16","gulikit-tmr","ginfull","rkjxv"][i], name, name))
];

const modelNames = {
  dualsense: ["DualSense", "Sony DualSense"],
  "xbox-elite-2": ["Xbox Elite Series 2", "Elite Series 2"],
  "xbox-one-1708": ["Xbox One 1708"],
  "xbox-series-xs": ["Xbox Series X|S"]
};

const accessoryTerms = {
  caps: ["накладки", "thumb caps"], grips: ["грипсы", "grips"],
  docks: ["зарядная станция", "charging station"],
  power: ["аккумуляторы", "batteries"], sticks: ["сменные стики", "replaceable sticks"]
};

function specifications(game, extra) {
  const stick = game.specs?.sticks ?? "";
  const connection = game.specs?.connection ?? "";
  const battery = game.specs?.battery ?? "";
  const platforms = extra?.compat
    ? extra.compat.split(", ").map(value => value.replace(" (лицензия)", "").replace("ПК", "PC"))
    : game.isMicrosoftCertified ? ["Xbox", "PC"] : [];
  const sensor = [
    /hall|холл/i.test(stick) && "hall effect",
    /\btmr\b/i.test(stick) && "tmr",
    /потенциометр/i.test(stick) && "potentiometers"
  ].filter(Boolean);
  return {
    platforms, sensor,
    technical: [
      ...platforms, ...sensor,
      /\b(?:BT|Bluetooth)\b/i.test(connection + " " + extra?.connectionInfo) && "bluetooth",
      /\bNearLink\b/i.test(extra?.connectionInfo ?? "") && "nearlink",
      /\bFlysync\b/i.test(connection) && "flysync",
      /сменные|модульные/i.test(stick) && "replaceable sticks",
      /аккумулятор/i.test(battery) && "batteries",
      ...(game.pollingRateHz > 0 && game.id !== "zd-ultimate-legend" ? ["polling rate", game.pollingRateHz + " hz"] : []),
      battery.match(/\d+\s*мАч/i)?.[0]
    ].filter(Boolean)
  };
}

const key = value => value?.toLowerCase().replace(/[\W_]/g, "");
const image = value => /^(?:images|assets)\/[\w./-]+\.(?:webp|png|jpe?g|svg)$/i.test(value ?? "") && !value.includes("..") ? value : undefined;
const ref = (type, id) => type + ":" + id;

export async function loadRecords(read) {
  const tasks = {
    gamepads: () => read("data.js").then(source => literal(source, "GAMEPADS", "\\]")),
    extra: () => read("data.js").then(source => literal(source, "GAMEPAD_EXTRA", "}")),
    guides: () => read("data.js").then(source => literal(source, "GUIDES", "\\]")),
    players: () => read("data.js").then(source => literal(source, "FORZA_HALL", "\\]")),
    drivers: () => read("drivers.js").then(source => literal(source, "DRIVERS", "\\]")),
    accessories: () => read("data/accessories-showcase.json").then(source => {
      const {items} = JSON.parse(source);
      if (!Array.isArray(items)) throw new Error("Missing accessory items");
      return items;
    }),
    translations: () => read("js/i18n.js?v=8").then(source => literal(source, "DICT", "}"))
  };
  const failedSources = [];
  const data = Object.fromEntries(await Promise.all(Object.entries(tasks).map(async ([name, load]) => {
    try {
      return [name, await load()];
    } catch {
      failedSources.push(name);
      return [name, name === "extra" || name === "translations" ? {} : []];
    }
  })));
  const translate = text => {
    if (!text || !/[а-яё]/i.test(text)) return text;
    const numbers = text.match(/\d+/g) ?? [];
    let index = 0;
    return data.translations[text] ?? data.translations[text.replace(/\d+/g, "{n}")]?.replace(/\{n\}/g, () => numbers[index++] ?? "");
  };
  const localized = (text, fallback) => ({ru: text, en: translate(text) ?? fallback});
  const records = pages.map(page => ({...page}));
  const gamesByName = new Map();

  for (const game of data.gamepads.filter(game => game.name && game.image && game.myReview)) {
    const manufacturer = game.name.split(" ")[0] === "Xbox" ? "Microsoft" : game.name.split(" ")[0];
    const short = game.name.startsWith(manufacturer + " ") ? game.name.slice(manufacturer.length + 1) : game.name;
    const names = [game.name, short, ...(modelNames[game.id] ?? [])];
    for (const name of names) gamesByName.set(key(name), {id: game.id, manufacturer});
    const {sensor, ...specs} = specifications(game, data.extra[game.id]);
    const shortSpecs = lang => [
      ...sensor.map(value => ({
        "hall effect":"Hall Effect", tmr:"TMR", potentiometers:lang === "ru" ? "Потенциометры" : "Potentiometers"
      })[value]),
      ...specs.platforms.map(platform => lang === "ru" && platform === "PC" ? "ПК" : platform),
      ...["NearLink", "Flysync", "Bluetooth"].filter(term => specs.technical.includes(term.toLowerCase()))
    ].join(" · ");
    const url = destination(catalog, "model", game.id);
    const related = sensor.map(value => ref("technology", {"hall effect":"hall", tmr:"tmr", potentiometers:"potentiometers"}[value]));
    const separateReview = game.fullReview === "gamepad-apex5.html";
    if (separateReview) {
      records.push({
        ...section("review", game.id, "Обзор " + game.name, game.name + " review", game.fullReview),
        model: game.name, manufacturer, image: image(game.image), related: [ref("model", game.id)]
      });
    }
    const modelDescription = game.verdict?.match(/^[^.]+(?:\.(?=\s|$)|$)/)?.[0];
    const description = localized(game.verdict, translate(modelDescription));
    records.push({
      ...section("model", game.id, game.name, game.name, url),
      manufacturer, model: game.name, aliases: names.slice(1), image: image(game.image), description,
      keywords: [!separateReview && "review", !separateReview && "обзор",
        data.extra[game.id]?.software?.status !== "none" && data.extra[game.id]?.software?.name].filter(Boolean),
      skus: game.id === "xbox-one-1708" ? ["1708"] : [],
      categories: separateReview ? [] : ["review"], related, ...specs,
      specSummary: pair(shortSpecs("ru"), shortSpecs("en"))
    });
  }

  for (const manufacturer of new Set(records.filter(item => item.type === "model").map(item => item.manufacturer))) {
    // The catalog's q filter searches visible names, not a separate manufacturer field.
    const models = records.filter(record => record.type === "model" && record.manufacturer === manufacturer);
    const url = models.every(record => record.title.ru.includes(manufacturer))
      ? "index.html?" + new URLSearchParams({q: manufacturer}) + "#catalog" : catalog;
    records.push({...section("brand", manufacturer.toLowerCase(), manufacturer, manufacturer, url),
      manufacturer, related: models.map(record => ref("model", record.id))});
  }

  function modelRefs(names) {
    const ids = names.map(name => {
      const match = gamesByName.get(key(typeof name === "string" ? name : name.model));
      if (typeof name === "string" || key(name.manufacturer) === key(match?.manufacturer)) return match?.id;
    });
    return [...new Set(ids.filter(Boolean))].map(id => ref("model", id));
  }

  for (const item of data.accessories.filter(item => item.id && item.ru?.title && item.category !== "cars" && !item.decor)) {
    const variants = item.variants ?? [];
    const fits = [item, ...variants].flatMap(entry => entry.compatibility ?? []);
    const modelLabels = entries => [...new Set(entries.map(fit => fit.model).filter(Boolean))];
    records.push({
      ...section("accessory", item.id, item.ru.title, item.en?.title ?? item.ru.title, destination("accesories.html", "item", item.id), accessoryTerms[item.category]),
      manufacturer: item.brand, description: {ru: item.ru.summary, en: item.en?.summary}, image: image(item.display?.photo),
      categories: [item.category], skus: [item, ...variants].map(entry => entry.specifications?.sku).filter(Boolean),
      compatibleModels: modelLabels(fits),
      skuCompatibility: variants.filter(variant => variant.specifications?.sku && variant.compatibility?.length)
        .map(variant => ({sku: variant.specifications.sku, models: modelLabels(variant.compatibility)})),
      related: modelRefs(fits)
    });
  }

  for (const guide of data.guides) {
    const related = {"dualsense-wireless":[ref("model","dualsense")], "hall-vs-pot":[ref("technology","hall"),ref("technology","potentiometers")],
      deadzones:[ref("tool","deadzone")], "steam-input":[ref("utility","steam-input")]}[guide.id];
    records.push({
      ...section("guide", guide.id, guide.title, translate(guide.title), "index.html#guide-" + guide.id, [guide.tag, translate(guide.tag)].filter(Boolean)),
      title: localized(guide.title), description: localized(guide.summary), related
    });
  }

  for (const driver of data.drivers.filter(item => /^https:\/\//.test(item.url) && !item.url.startsWith("https://example.com/"))) {
    records.push({
      ...section(driver.type, driver.id, driver.name, driver.name, "drivers.html#software-" + driver.id, driver.os),
      description: localized(driver.description), platforms: driver.os.filter(value => !/[а-яё]/i.test(value)),
      compatibleModels: driver.compatible.filter(name => !/^(?:люб|все)/i.test(name)),
      related: modelRefs(driver.compatible)
    });
  }
  const dsx = records.find(record => record.id === "dsx");
  dsx.compatibleModels = ["DualSense", "DualSense Edge"];
  dsx.related = modelRefs(dsx.compatibleModels);

  for (const player of data.players.filter(player => player.team !== "OPEN SLOT")) {
    records.push({
      ...section("player", player.id, player.nickname, player.nickname, destination(forza, "player", player.id), [player.game, player.team]),
      description: localized(player.note), model: player.gamepad, team: player.team, discipline: player.game,
      related: [...modelRefs([player.gamepad]), ref("team", player.team)]
    });
  }
  for (const team of new Set(records.filter(record => record.type === "player").map(record => record.keywords[1]))) {
    records.push({...section("team", team, team, team, destination(forza, "team", team)), team});
  }
  return {records, failedSources: failedSources.sort()};
}
