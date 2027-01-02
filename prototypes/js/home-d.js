import {readSource} from "./source-cache.mjs";

(function motorsportEditorial() {
  "use strict";

  const language = () => document.documentElement.lang;
  const t = (ru, en) => language() === "en" ? en : ru;
  const onLanguage = handler => document.addEventListener("gh:lang", handler);
  const by = (selector, root = document) => root.querySelector(selector);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const heroAlt = by("[data-en-alt]");
  const heroAltRu = heroAlt.alt;
  function localizeMetadata() {
    document.title = t("Геймпады и технологии — Gamepad Hub", "Gamepads and technology — Gamepad Hub");
    heroAlt.alt = t(heroAltRu, heroAlt.dataset.enAlt);
  }
  localizeMetadata();
  onLanguage(localizeMetadata);

  const format = number => String(number).padStart(2, "0");
  const technicalValue = (ru, en = ru) => ({ru, en, technical: true});
  const resolveValue = value => {
    if (value && typeof value === "object") {
      if (Array.isArray(value.parts)) return {parts: value.parts.map(resolveValue)};
      return {text: t(value.ru, value.en ?? value.ru), technical: Boolean(value.technical)};
    }
    if (typeof value === "string") {
      const [ru, en = ru] = value.split("|");
      return {text: t(ru, en), technical: false};
    }
    return {text: value == null ? "" : String(value), technical: false};
  };
  const isPresent = value => {
    if (value == null) return false;
    if (Array.isArray(value.parts)) return value.parts.some(isPresent);
    if (value && typeof value === "object" && Object.prototype.hasOwnProperty.call(value, "text")) return isPresent(value.text);
    if (typeof value === "string") return value.trim() !== "" && value !== "\u2014";
    return true;
  };
  function appendValue(node, value) {
    if (!isPresent(value)) return;
    if (value && typeof value === "object" && Object.prototype.hasOwnProperty.call(value, "text")) {
      const span = document.createElement("span");
      span.textContent = value.text;
      if (value.technical) span.className = "is-technical";
      node.append(span);
      return;
    }
    const resolved = resolveValue(value);
    if (resolved.parts) {
      resolved.parts.forEach(part => appendValue(node, part));
      return;
    }
    const span = document.createElement("span");
    span.textContent = resolved.text;
    if (resolved.technical) span.className = "is-technical";
    node.append(span);
  }
  function rows(list, values) {
    list.replaceChildren(...values.filter(([, value]) => isPresent(value)).map(([label, value]) => {
      const row = document.createElement("div");
      const term = document.createElement("dt");
      const detail = document.createElement("dd");
      term.textContent = label;
      appendValue(detail, value);
      row.append(term, detail);
      return row;
    }));
  }

  // Read only literal data from the legacy catalog; do not execute the rest of the site script.
  function readList(source, name) {
    const start = source.search(new RegExp(`^(?:const|var) ${name} = \\[`, "m"));
    if (start < 0) throw new Error(`Missing ${name}`);
    const body = source.slice(source.indexOf("[", start)).split(/^\];/m)[0] + "]";
    const tokens = body.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/[^\r\n]*|\/\*[\s\S]*?\*\/|[A-Za-z_$][\w$]*(?=\s*:)|,(?=\s*[}\]])/g, token => {
      if (token.startsWith("/") || token === ",") return "";
      if (token.startsWith('"')) return token;
      if (token.startsWith("'")) return JSON.stringify(token.slice(1, -1).replace(/\\(['"\\nrt])/g, (_, c) => ({n:"\n",r:"\r",t:"\t"}[c] ?? c)));
      return JSON.stringify(token);
    });
    return JSON.parse(tokens);
  }

  function manualControls(root, surface, previous, next, move) {
    previous.addEventListener("click", () => move(-1));
    next.addEventListener("click", () => move(1));
    root.addEventListener("keydown", event => {
      if (!["ArrowLeft","ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1, event.target.matches("[data-d-model]"));
    });
    let start;
    surface.addEventListener("pointerdown", event => {
      if (event.pointerType === "touch" && event.isPrimary) start = event;
    });
    surface.addEventListener("pointercancel", () => { start = null; });
    surface.addEventListener("pointerup", event => {
      if (start?.pointerId !== event.pointerId) return;
      const dx = event.clientX - start.clientX;
      const dy = event.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.4) move(dx < 0 ? 1 : -1);
    });
  }

  function initCollection(games) {
    const group = by(".d-thumbs");
    const portrait = by("[data-d-portrait]");
    const copy = by("[data-d-copy]");
    // Compact bilingual labels transcribed from the existing specifications. Omit ambiguous polling/mass.
    const specs = {
      "apex-5": ["Hall Effect 2.0","Силовая отдача|Force feedback","Кабель, NearLink, Bluetooth|Wired, NearLink, Bluetooth","1000 Гц · кабель / NearLink|1000 Hz · wired / NearLink"],
      "flydigi-apex-4": ["Hall Effect","Адаптивные с отдачей|Adaptive force feedback","Кабель, 2,4 ГГц, Bluetooth|Wired, 2.4 GHz, Bluetooth"],
      "flydigi-apex-6": ["TMR","VCM Force-Switching","Кабель, Flysync|Wired, Flysync","1000 Гц · Flysync|1000 Hz · Flysync"],
      "flydigi-vader-4-pro": ["Hall Effect","Холл / микропереключатели|Hall / microswitches","Кабель, 2,4 ГГц|Wired, 2.4 GHz"],
      "flydigi-vader-5s": ["FORCEFLEX · Hall / TMR","FORCESWITCH","Кабель|Wired","До 1000 Гц · ПК|Up to 1000 Hz · PC","Xbox"],
      "gamesir-g7-pro": ["Mag-Res TMR","Холл с ограничителями|Hall with stops","Кабель, 2,4 ГГц, Bluetooth|Wired, 2.4 GHz, Bluetooth","","Xbox"],
      "dualsense": ["ALPS · Potentiometer","Адаптивные|Adaptive","Кабель, Bluetooth|Wired, Bluetooth","","PS5"],
      "xbox-elite-2": ["ALPS · Potentiometer","Три положения ограничителя|Three-position stops","Кабель, Xbox Wireless, Bluetooth|Wired, Xbox Wireless, Bluetooth","","Xbox"],
      "xbox-one-1708": ["ALPS · Potentiometer","Импульсные|Impulse","Кабель, Xbox Wireless, Bluetooth|Wired, Xbox Wireless, Bluetooth","","Xbox One"],
      "xbox-series-xs": ["ALPS · Potentiometer","Импульсные|Impulse","Кабель, Xbox Wireless, Bluetooth|Wired, Xbox Wireless, Bluetooth","","Xbox Series X/S"],
      "zd-ultimate-legend": ["Сменные Hall / TMR|Interchangeable Hall / TMR","Холл / микропереключатели|Hall / microswitches","Кабель, донгл|Wired, dongle"]
    };
    const short = {"dualsense":"DualSense","xbox-elite-2":"Elite Series 2","xbox-one-1708":"Xbox One 1708","xbox-series-xs":"Xbox Series X/S"};
    const brandFor = model => model.id.startsWith("xbox-") ? "Microsoft" : model.name.split(" ")[0];
    const titleFor = model => short[model.id] || model.name.slice(brandFor(model).length + 1);
    const models = games.filter(model => model.price > 0 && /^images\/[\w-]+\.webp$/.test(model.image));
    models.sort((a,b) => Number(b.id === "apex-5") - Number(a.id === "apex-5"));
    let selected = -1;
    let animation;
    let portraitAnimation;
    const optimizedThumbnails = new Set([
      "flydigi-apex-5", "flydigi-apex-4", "flydigi-apex-6", "flydigi-vader-4-pro",
      "flydigi-vader-5s", "gamesir-g7-pro", "dualsense", "xbox-elite-2",
      "xbox-one-1708", "xbox-series-xs", "zd-ultimate-legend"
    ]);
    const choices = models.map((model, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.dModel = "";
      button.setAttribute("aria-controls","d-selection");
      const image = new Image();
      const filename = model.image.slice("images/".length);
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      image.src = optimizedThumbnails.has(filename.slice(0, -".webp".length))
        ? `assets/home-d-thumb-${filename}`
        : `../${model.image}`;
      const label = document.createElement("span");
      label.textContent = titleFor(model);
      button.append(image, label);
      button.addEventListener("click", () => select(index));
      return button;
    });
    if (!choices.length) return;
    group.replaceChildren(...choices);
    function renderPassport(model) {
      const link = by("[data-d-link]");
      const review = model.fullReview === "gamepad-apex5.html";
      link.href = review ? `../${model.fullReview}` : `../index.html?q=${encodeURIComponent(model.name)}#catalog`;
      link.firstElementChild.textContent = review ? t("Открыть обзор ↗","Open review ↗") : t("Открыть карточку ↗","Open model card ↗");
      const labels = [t("Стики","Sticks"),t("Триггеры","Triggers"),t("Подключение","Connection"),t("Опрос","Polling"),t("Платформы","Platforms")];
      rows(by("[data-d-passport]"), (specs[model.id] || []).map((value, i) => {
        if (i !== 3) return [labels[i], value];
        if (!isPresent(value)) return [labels[i], null];
        const [ru, en = ru] = value.split("|");
        const [frequencyRu, ...restRu] = ru.split(" \u00b7 ");
        const [frequencyEn, ...restEn] = en.split(" \u00b7 ");
        const rest = restRu.length ? {ru:` \u00b7 ${restRu.join(" \u00b7 ")}`, en:` \u00b7 ${restEn.join(" \u00b7 ")}`} : null;
        return [labels[i], {parts:[technicalValue(frequencyRu, frequencyEn), rest]}];
      }));
    }
    function select(index, focus = false) {
      const next = (index + models.length) % models.length;
      const changed = selected >= 0 && selected !== next;
      const model = models[next];
      selected = next;
      choices.forEach((button, i) => {
        button.setAttribute("aria-pressed", String(i === next));
        button.tabIndex = i === next ? 0 : -1;
      });
      if (focus) choices[next].focus({preventScroll:true});
      const railOffset = choices[next].offsetLeft - (group.clientWidth - choices[next].offsetWidth) / 2;
      group.scrollLeft = railOffset;
      by("[data-d-brand]").textContent = brandFor(model);
      by("[data-d-name]").textContent = titleFor(model);
      portrait.src = model.id === "apex-5" ? "../apex5.webp" : `../${model.image}`;
      portrait.alt = model.name;
      portrait.classList.toggle("d-is-cutout", model.id !== "apex-5");
      renderPassport(model);
      by("[data-d-position]").textContent = `${format(next+1)} / ${format(models.length)}`;
      if (changed) by("[data-d-announcement]").textContent = model.name;
      if (changed && !reduceMotion.matches) {
        animation?.cancel();
        portraitAnimation?.cancel();
        animation = copy.animate([{opacity:.55},{opacity:1}],160);
        portraitAnimation = portrait.animate([{opacity:.55},{opacity:1}],160);
      }
    }
    select(0);
    onLanguage(() => renderPassport(models[selected]));
    group.addEventListener("wheel", event => {
      if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const limit = group.scrollWidth - group.clientWidth;
      if (event.deltaY < 0 ? group.scrollLeft <= 0 : group.scrollLeft >= limit - 1) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? group.clientWidth : 1;
      group.scrollLeft += event.deltaY * unit;
      event.preventDefault();
    }, {passive: false});
    group.addEventListener("keydown", event => {
      if (!["Home","End"].includes(event.key)) return;
      event.preventDefault();
      select(event.key === "Home" ? 0 : models.length - 1,true);
    });
    manualControls(by(".d-collection"),by("[data-d-swipe]"),by("[data-d-prev]"),by("[data-d-next]"),(delta,focus) => select(selected+delta,focus));
  }

  function initForza(players) {
    const drivers = players.filter(player => player.team !== "OPEN SLOT" && player.nickname && player.settings);
    if (!drivers.length) return;
    const block = by(".d-forza");
    const icon = by(".d-driver img");
    const teamIcons = {ESV:"esv-emblem.png",F1R:"f1r-emblem.png",K1Z:"assets/k1z-mark.svg"};
    let current = 0;
    function show(delta) {
      current = (current + delta + drivers.length) % drivers.length;
      const driver = drivers[current];
      const { steeringInside, steeringOutside, linearity } = driver.settings;
      by("[data-d-driver]").textContent = driver.nickname;
      by("[data-d-team]").textContent = [driver.game,driver.team].filter(Boolean).join(" · ");
      icon.hidden = !teamIcons[driver.team];
      if (!icon.hidden) icon.src = driver.team === "K1Z" ? teamIcons.K1Z : `../assets/teams/${teamIcons[driver.team]}`;
      const setup = by("[data-d-setup]");
      rows(setup,[
        [t("Геймпад","Controller"),driver.gamepad],
        [t("Руление","Steering"),driver.steering === "Simulation" ? t("Симуляция","Simulation") : driver.steering === "Стандартное" ? t("Стандартное","Standard") : ""],
        [t("Мёртвая зона · внутр. / внеш.","Dead zone · inner / outer"),steeringInside != null && steeringOutside != null ? technicalValue(`${steeringInside} / ${steeringOutside}`) : null],
        [t("Линейность руления","Steering linearity"),linearity != null ? technicalValue(linearity) : null]
      ]);
      by("[data-d-driver-position]").textContent = `${format(current+1)} / ${format(drivers.length)}`;
    }
    show(0);
    onLanguage(() => show(0));
    manualControls(block,by("[data-d-forza-swipe]"),by("[data-d-driver-prev]"),by("[data-d-driver-next]"),show);
  }

  function initTechnology() {
    const diagram = by("[data-d-diagram]");
    const switches = [...document.querySelectorAll("[data-d-tech]")];
    const parts = [...diagram.querySelectorAll("[data-d-part]")];
    const info = () => ({
      pot:[
        t("Ползунок скользит по резистивной дорожке. Напряжение на ползунке зависит от угла поворота оси.","A wiper slides along a resistive track. The voltage at the wiper depends on the shaft angle."),
        t("Дорожка и ползунок образуют контактный датчик.","The resistive track and wiper form a contact sensor."),
        t("Пример модуля: Alps Alpine RKJXV.","Example module: Alps Alpine RKJXV.")
      ],
      hall:[
        t("При повороте магнита меняется поле, которое считывает датчик Холла. Скользящего электрического контакта нет.","As the magnet turns, the Hall sensor detects a change in the field. There is no sliding electrical contact."),
        t("Элемент Холла создаёт поперечное напряжение в магнитном поле.","A Hall element produces a transverse voltage in a magnetic field."),
        t("Пример компактного модуля: GuliKit Hall для Joy-Con. Его механика отличается от показанной.","Compact example: GuliKit Hall for Joy-Con. Its mechanics differ from the illustration.")
      ],
      tmr:[
        t("Датчик бесконтактно считывает изменение поля: сопротивление элемента зависит от взаимной ориентации его магнитных слоёв.","The sensor reads field changes without contact: its resistance depends on the relative orientation of its magnetic layers."),
        t("Тонкий изолирующий барьер разделяет свободный и закреплённый магнитные слои.","A thin insulating barrier separates the free and pinned magnetic layers."),
        t("Пример модуля: сменный GuliKit TMR для DualSense.","Example module: GuliKit TMR replacement for DualSense.")
      ]
    });
    const detail = () => ({
      cap:t("Шляпка передаёт усилие пальца на шток.","The cap transfers thumb pressure to the shaft."),
      shaft:t("Центральный шток передаёт наклон подвижному узлу.","The central shaft transfers tilt to the moving assembly."),
      mechanics:t("Шарнирный узел поворачивается по двум осям; пружина возвращает шток к центру.","The gimbal pivots on two axes; the spring returns the shaft to center."),
      base:t("Основание фиксирует модуль и его выводы.","The base supports the module and its terminals.")
    });
    let mode = "hall";
    let selected = "sensor";
    function describe(part) {
      diagram.dataset.dActivePart = part;
      parts.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.dPart === part)));
      by("[data-d-part-info]").textContent = part === "sensor" ? info()[mode][1] : detail()[part];
    }
    function setMode(next) {
      mode = next;
      diagram.dataset.dDiagram = mode;
      switches.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.dTech === mode)));
      by("[data-d-tech-info]").textContent = info()[mode][0];
      by("[data-d-tech-reference]").textContent = info()[mode][2];
      describe(selected);
    }
    switches.forEach(button => button.addEventListener("click", () => setMode(button.dataset.dTech)));
    parts.forEach(button => {
      const part = button.dataset.dPart;
      button.addEventListener("pointerenter", () => describe(part));
      button.addEventListener("pointerleave", () => { if (document.activeElement !== button) describe(selected); });
      button.addEventListener("focus", () => describe(part));
      button.addEventListener("blur", () => describe(selected));
      button.addEventListener("click", () => { selected = part; describe(part); });
    });
    setMode(mode);
    onLanguage(() => setMode(mode));
  }

  function initGarage() {
    const stats = by("[data-d-garage-stats]");
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const {items} = JSON.parse(await readSource("../data/accessories-showcase.json"));
        if (!Array.isArray(items)) return;
        const accessories = items.filter(item => item.category !== "cars" && !item.decor);
        const distinct = key => new Set(accessories.map(item => item[key]?.trim()).filter(Boolean)).size;
        function renderStats() {
          const plurals = new Intl.PluralRules(language());
          function label(value, one, few, other, english) {
            const category = plurals.select(value);
            return `${value} ${language() === "en" ? english[category === "one" ? 0 : 1] : category === "one" ? one : category === "few" ? few : other}`;
          }
          stats.textContent = [
            label(accessories.length,"аксессуар","аксессуара","аксессуаров",["accessory","accessories"]),
            label(distinct("brand"),"производитель","производителя","производителей",["brand","brands"]),
            label(distinct("category"),"категория","категории","категорий",["category","categories"])
          ].join(" · ");
        }
        renderStats();
        onLanguage(renderStats);
        stats.hidden = false;
      } catch { /* Do not show guessed counts if the source cannot be read. */ }
    }, {rootMargin:"240px"});
    observer.observe(stats.closest(".d-garage"));
  }

  function initFooter() {
    const icons = by("#d-footer-icons").content.querySelectorAll("svg");
    const footer = by(".site-footer");
    const logo = by(".brand",footer);
    by(".logo-mark",logo)?.replaceWith(icons[0].cloneNode(true));
    ["github.com/notdual1ty/gamepad-hub","www.twitch.tv/dual1tyquell"].forEach((url,index) => {
      by(`a[href="https://${url}"]`,footer)?.prepend(icons[index+1].cloneNode(true));
    });
  }

  async function loadCatalog() {
    try {
      const source = await readSource("../data.js");
      initCollection(readList(source,"GAMEPADS"));
      initForza(readList(source,"FORZA_HALL"));
    } catch (error) {
      console.warn("D catalog:",error);
      const unavailable = () => { by("[data-d-passport]").textContent = t("Каталог недоступен.","Catalog unavailable."); };
      unavailable();
      onLanguage(unavailable);
    }
  }

  function initTester() {
    const bench = by(".d-bench-display");
    const device = by("[data-d-device]");
    const hint = by("[data-d-hint]");
    const channels = ["left", "right"].map(side => ({
      marker: by(`[data-axis="${side}"]`),
      readout: by(`[data-coordinate="${side}"]`)
    }));
    const triggers = ["lt","rt"].map((key,i) => ({
      index: 6 + i, bar: by("#d-" + key), value: by('output[for="d-' + key + '"]')
    }));
    function drawTriggers(pad) {
      triggers.forEach(({index,bar,value}) => {
        const input = pad?.mapping === "standard" ? pad.buttons?.[index]?.value : undefined;
        const supported = Number.isFinite(input);
        bar.hidden = !supported;
        if (supported) bar.value = Math.max(0, Math.min(1,input));
        const text = supported ? Math.round(bar.value * 100) + "%" : "—";
        if (value.textContent !== text) value.textContent = text;
      });
    }
    let visible = false;
    let frame = 0;
    let lastStatus = "";
    let lastHint = "";

    function status(message, detail, connected = false) {
      if (message !== lastStatus) { device.textContent = message; lastStatus = message; }
      if (detail !== lastHint) { hint.textContent = detail; lastHint = detail; }
      if (bench.dataset.connected !== String(connected)) bench.dataset.connected = String(connected);
      if (!connected) {
        drawTriggers(null);
        channels.forEach(({marker, readout}) => {
          marker.setAttribute("hidden", "");
          if (readout.textContent !== "X — · Y —") readout.textContent = "X — · Y —";
        });
      }
    }

    function draw(axis, x, y) {
      const radius = 57 / Math.max(1, Math.hypot(x, y));
      axis.marker.setAttribute("cx", String(70 + x * radius));
      axis.marker.setAttribute("cy", String(70 + y * radius));
      axis.marker.removeAttribute("hidden");
      const value = `X ${x.toFixed(2)} · Y ${y.toFixed(2)} · R ${Math.hypot(x, y).toFixed(2)}`;
      if (axis.readout.textContent !== value) axis.readout.textContent = value;
    }

    function refresh() {
      if (frame) { cancelAnimationFrame(frame); frame = 0; }
      if (!visible || document.hidden) return;
      let pads;
      try { pads = Array.from(navigator.getGamepads()).filter(pad => pad?.connected); }
      catch {
        status(t("Gamepad API недоступен", "Gamepad API unavailable"),
          t("Попробуйте открыть страницу в другом браузере.", "Try opening the page in another browser."));
        return;
      }
      const pad = pads.find(pad => pad.mapping === "standard" && pad.axes.length >= 4
        && Array.from(pad.axes).slice(0, 4).every(Number.isFinite));
      if (!pad) {
        if (pads.length) {
          status(pads[0].id || t("Геймпад подключён", "Controller connected"),
            t("Раскладку стиков этого устройства проверьте в полном тестере.", "Check this device’s stick mapping in the full tester."));
        } else {
          status(t("Ожидание подключения", "Waiting for a controller"),
            t("Подключите геймпад и нажмите на нём любую кнопку.", "Connect a controller and press any button on it."));
        }
        return;
      }
      status(pad.id || t("Геймпад подключён", "Controller connected"),
        t("Отклоните оба стика и отпустите их, чтобы проверить возврат в центр.", "Move both sticks, then release them to check how they recenter."), true);
      draw(channels[0], pad.axes[0], pad.axes[1]);
      draw(channels[1], pad.axes[2], pad.axes[3]);
      drawTriggers(pad);
      frame = requestAnimationFrame(refresh);
    }

    if (typeof navigator.getGamepads !== "function") {
      const unavailable = () => status(t("Gamepad API недоступен", "Gamepad API unavailable"),
        t("Попробуйте открыть страницу в другом браузере.", "Try opening the page in another browser."));
      unavailable();
      onLanguage(unavailable);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); });
    observer.observe(bench);
    window.addEventListener("gamepadconnected", refresh);
    window.addEventListener("gamepaddisconnected", refresh);
    document.addEventListener("visibilitychange", refresh);
    onLanguage(refresh);
  }

  function initManufacturerFeed() {
    const list = by("[data-d-news]");
    const allowed = (value, hosts) => {
      try {
        const url = new URL(value);
        return url.protocol === "https:" && hosts.includes(url.hostname) ? url.href : "";
      } catch { return ""; }
    };
    let dateFormat;
    const formatDates = () => new Intl.DateTimeFormat(language(), {dateStyle: "medium", timeZone: "UTC"});

    function videoLink(video, href, date) {
      const link = document.createElement("a");
      link.className = "d-video";
      link.href = href;

      const thumb = document.createElement("span");
      thumb.className = "d-video-thumb";
      const missing = document.createElement("span");
      missing.textContent = t("Превью недоступно", "Preview unavailable");
      thumb.append(missing);
      const thumbUrl = allowed(video.thumbnail, ["i.ytimg.com"]);
      if (thumbUrl) {
        const image = document.createElement("img");
        image.alt = "";
        image.loading = "lazy";
        image.decoding = "async";
        image.addEventListener("error", () => image.remove(), {once: true});
        image.src = thumbUrl;
        thumb.append(image);
      }

      const copy = document.createElement("span");
      copy.className = "d-video-copy";
      const meta = document.createElement("span");
      meta.className = "d-video-meta";
      const time = document.createElement("time");
      time.dateTime = video.publishedAt;
      time.textContent = dateFormat.format(date);
      meta.append(`${video.channelName} · `, time);
      const title = document.createElement("strong");
      title.className = "d-video-title";
      title.textContent = video.title;
      copy.append(meta, title);
      link.append(thumb, copy);
      return link;
    }

    let videos;
    function renderFeed() {
      dateFormat = formatDates();
      if (!videos) list.textContent = t("Лента видео недоступна.", "The video feed is unavailable.");
      else if (!videos.length) list.textContent = t("В ленте пока нет видео.", "There are no videos in the feed yet.");
      else list.replaceChildren(...videos.map(({video, href, date}) => videoLink(video, href, date)));
    }
    async function load() {
      try {
        const response = await fetch("../data/youtube-releases.json");
        if (!response.ok) throw new Error("Missing feed");
        const feed = await response.json();
        videos = feed.items.map(video => ({
          video,
          href: allowed(video.url, ["www.youtube.com", "youtube.com", "youtu.be"]),
          date: new Date(video.publishedAt)
        })).filter(({video, href, date}) => href && video.title && video.channelName && Number.isFinite(date.getTime()))
          .sort((a, b) => b.date - a.date).slice(0, 4);

      } catch { /* The feed can fail independently of the page. */ }
      renderFeed();
      onLanguage(renderFeed);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { observer.disconnect(); load(); }
    }, {rootMargin: "240px"});
    observer.observe(list);
  }

  loadCatalog();
  initGarage();
  initFooter();
  onLanguage(initFooter);
  initTechnology();
  initTester();
  initManufacturerFeed();
}());
