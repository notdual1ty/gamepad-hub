(function prototypeUI() {
  "use strict";

  const languageParam = new URL(location.href).searchParams.get("lang");
  let savedLang;
  try { savedLang = localStorage.getItem("lang"); } catch { /* Storage is optional. */ }
  let lang = (languageParam || savedLang) === "en" ? "en" : "ru";
  const t = (ru, english) => lang === "en" ? english : ru;
  const root = document.documentElement;
  const description = document.querySelector('meta[name="description"]');
  const descriptionRu = description.content;
  function applyLocale() {
    root.lang = lang;
    description.content = t(descriptionRu, root.dataset.descriptionEn);
    try { localStorage.setItem("lang", lang); } catch { /* URL locale remains usable. */ }
  }
  applyLocale();

  const nav = [
    ["home", "Главная", "Home", "../index.html#home"],
    ["catalog", "Каталог обзоров", "Review catalog", "../index.html#catalog"],
    ["kb", "База знаний", "Knowledge base", "../index.html#kb"],
    ["forza", "Forza Hall", "Forza Hall", "../index.html#forza"],
    ["sticks", "Стики", "Sticks", "../index.html#testing"],
    ["tester", "Тестер геймпада", "Gamepad tester", "../tester.html"],
    ["accessories", "Аксессуары", "Accessories", "../accesories.html"]
  ];
  const concept = document.body.classList.contains("concept");
  const home = concept ? location.pathname.split("/").pop() : "../index.html#home";
  function navLinks(forHeader) {
    return nav.map(([key, ru, english, url]) => {
      const current = key === "home" && concept;
      return `<a href="${current ? home : url}"${current && forHeader ? ' aria-current="page"' : ""}>${t(ru, english)}</a>`;
    }).join("");
  }
  function languageHref(code) {
    const url = new URL(location.href);
    url.searchParams.set("lang", code);
    return `?${url.searchParams}${url.hash}`;
  }
  const logo = `<a class="brand" href="${home}"><span class="logo-mark" aria-hidden="true"></span>GAMEPAD HUB</a>`;
  const header = document.querySelector('[data-shell="header"]');
  function renderShell() {
    header.innerHTML = `<a class="skip" href="#main">${t("К содержанию", "Skip to content")}</a>
      <div class="header-inner">
        ${logo}
        <button class="menu-toggle" type="button" aria-controls="primary-nav" aria-expanded="false">${t("Меню", "Menu")}</button>
        <nav class="primary-nav" aria-label="${t("Главное меню", "Primary navigation")}" id="primary-nav">${navLinks(true)}</nav>
        <div class="languages" role="group" aria-label="${t("Язык", "Language")}">
          ${["ru", "en"].map(code => `<a lang="${code}" href="${languageHref(code)}"${lang === code ? ' aria-current="true"' : ""}>${code.toUpperCase()}</a>`).join("")}
        </div>
      </div>`;
    document.querySelector('[data-shell="footer"]').innerHTML = `<div class="wrap">
      <div class="footer-grid">
        <div>${logo}<p>${t("Личный проект Dual1ty. Обзоры геймпадов, инструкции и сетапы сообщества.", "Dual1ty’s personal project: gamepad reviews, guides and community setups.")}</p></div>
        <nav aria-label="${t("Навигация в подвале", "Footer navigation")}"><h2>${t("Навигация", "Navigation")}</h2>${navLinks(false)}</nav>
        <nav aria-label="${t("Разделы", "Sections")}"><h2>${t("Разделы", "Sections")}</h2>
          <a href="../index.html#drivers">${t("Драйверы и утилиты", "Drivers and utilities")}</a>
          <a href="../index.html#about">${t("О проекте", "About")}</a>
        </nav>
        <div><h2>${t("Ссылки", "Links")}</h2>
          <a href="https://github.com/notdual1ty/gamepad-hub">GitHub</a>
          <a href="https://www.twitch.tv/dual1tyquell">Twitch</a>
          <a href="https://github.com/notdual1ty/gamepad-hub/issues/new">${t("Предложить сетап или правку ↗", "Suggest a setup or correction ↗")}</a>
        </div>
      </div>
      <div class="footer-end"><span>© Gamepad Hub · notdual1ty</span>${concept ? `<a href="index.html?lang=${lang}">${t("Сравнить прототипы ↗", "Compare prototypes ↗")}</a>` : ""}</div>
    </div>`;
  }
  renderShell();

  function setMenu(open) { header.querySelector(".menu-toggle").setAttribute("aria-expanded", String(open)); }
  header.addEventListener("click", event => {
    const toggle = event.target.closest(".menu-toggle");
    if (toggle) setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  header.addEventListener("keydown", event => {
    const toggle = header.querySelector(".menu-toggle");
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });

  const topics = [
    ["Стики: датчики Холла и TMR", "Sticks: Hall effect and TMR sensors", "Устройство стиков и поколения датчиков.", "How sticks work and how sensor generations differ.", "../index.html#testing"],
    ["Подключение и настройка", "Connection and setup", "DualSense по Bluetooth, Steam Input и мёртвые зоны.", "DualSense over Bluetooth, Steam Input and dead zones.", "../index.html#kb"],
    ["Проверка геймпада", "Test your controller", "Оси, кнопки, круговой тест и триггеры.", "Axes, buttons, circularity and triggers.", "../tester.html"]
  ];
  const racing = [
    ["Need for Speed: Most Wanted (2005)", "nfsmw", "https://web.nfsmwo.com/"],
    ["Wangan Midnight Maximum Tune", "wmmt", "https://wmmtd.xyz"],
    ["Need for Speed: Underground 2", "nfsu2", "https://nfsu2.xyz"],
    ["Gran Turismo 2", "gt2", "https://www.retrogames.cc/psx-games/gran-turismo-2.html"],
    ["Colin McRae Rally 2.0", "cmr2", "https://www.retrogames.cc/psx-games/colin-mcrae-rally-2-0.html"]
  ];
  const components = {
    search: () => `<form class="local-search" role="search" action="../index.html#catalog" method="get">
      <label for="model-query">${t("Поиск по моделям и разделам", "Search models and sections")}</label>
      <div class="search-field">
        <input id="model-query" name="q" type="search" placeholder="Apex 5, DualSense…" required>
        <button type="submit" class="button">${t("Найти", "Search")}</button>
      </div>
    </form><div class="search-results" hidden></div><p class="sr-only" id="search-status" role="status"></p>`,
    topics: () => `<section class="topics"><div class="section-head"><h2>${t("Технические материалы", "Technical guides")}</h2></div>
      <div class="line-list">${topics.map(([ru, english, textRu, textEn, href]) => `<a class="line-link topic" href="${href}">
        <span><strong>${t(ru, english)}</strong><small>${t(textRu, textEn)}</small></span><span aria-hidden="true">↗</span>
      </a>`).join("")}</div></section>`,
    feed: () => `<section class="feed"><div class="section-head"><h2>${t("Новые видео производителей", "Latest manufacturer videos")}</h2></div>
      <div class="feed-list">${t("Загрузка ленты…", "Loading videos…")}</div></section>`,
    pitwall: () => `<section class="instrument" id="pitwall" aria-labelledby="race-title">
      <div class="instrument-head"><h3 id="race-title">RaceLogic</h3><span>Nordschleife</span></div>
      <div class="instrument-body">
        <div class="instrument-display">
          <div class="instrument-class" id="pw-class">${t("Класс · Абсолют", "Class · Overall")}</div>
          <div class="instrument-time" id="pw-time">5:19.546</div>
          <div id="pw-driver">Timo Bernhard · Porsche 919 Hybrid Evo (2018)</div>
          <div class="instrument-meta"><span id="pw-line">20.832 km</span><span id="pw-avg"></span></div>
          <span id="pw-avgbar" hidden></span><span id="rl-led-key" hidden></span><span id="rl-led-gps" hidden></span>
        </div>
        <div class="instrument-keys" role="group" aria-label="${t("Кнопки RaceLogic", "RaceLogic controls")}">
          <button type="button" id="rl-up" aria-label="${t("Следующий класс", "Next class")}" disabled>▲</button>
          <button type="button" id="rl-mode" aria-label="${t("Переключить показания", "Change display mode")}" disabled>■</button>
          <button type="button" id="rl-down" aria-label="${t("Предыдущий класс", "Previous class")}" disabled>▼</button>
        </div>
      </div>
      <div id="rl-weather" class="instrument-weather">
        <span id="pw-temp">— °C</span><span id="pw-wind"></span><span id="pw-track"></span><small id="pw-note"></small>
      </div>
    </section>`,
    forza: () => `<section class="forza-panel">
      <h3>Forza Hall</h3><p>${t("Настройки контроллеров и сетапы сообщества Forza.", "Controller settings and setups from the Forza community.")}</p>
      <a class="text-link" href="../index.html#forza">${t("Открыть Forza Hall ↗", "Open Forza Hall ↗")}</a>
    </section>`,
    racing: () => `<section class="racing-panel">
      <h3>${t("Браузерные гонки", "Browser racing")}</h3>
      <div class="racing-layout">
        <img src="../images/covers/nfsmw.jpg" alt="" width="68" height="90" loading="lazy" decoding="async">
        <div>
          <label for="race-choice" class="sr-only">${t("Выбрать игру", "Select game")}</label>
          <select id="race-choice">${racing.map(([title], index) => `<option value="${index}">${title}</option>`).join("")}</select>
          <a class="text-link" href="${racing[0][2]}" target="_blank" rel="noopener noreferrer">${t("Запустить игру ↗", "Launch game ↗")}</a>
        </div>
      </div>
    </section>`
  };
  document.querySelectorAll("[data-component]").forEach(slot => {
    if (!slot.querySelector("[data-global-search]")) slot.innerHTML = components[slot.dataset.component]();
  });
  const texts = [...document.querySelectorAll("[data-en]")].map(node => [node, node.textContent]);
  const labels = [...document.querySelectorAll("[data-en-label]")].map(node => [node, node.getAttribute("aria-label")]);
  function localizeContent() {
    for (const [node, ru] of texts) node.textContent = t(ru, node.dataset.en);
    for (const [node, ru] of labels) node.setAttribute("aria-label", t(ru, node.dataset.enLabel));
  }
  if (lang === "en") localizeContent();

  // D keeps the search and its in-memory index open when using the existing locale links.
  if (document.body.classList.contains("concept-d")) {
    header.addEventListener("click", event => {
      const link = event.target.closest(".languages a[lang]");
      if (!link || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (lang === link.lang) return;
      const restoreFocus = document.activeElement === link;
      const menuOpen = header.querySelector(".menu-toggle").getAttribute("aria-expanded") === "true";
      history.replaceState(history.state, "", link.href);
      lang = link.lang;
      applyLocale();
      renderShell();
      setMenu(menuOpen);
      localizeContent();
      if (restoreFocus) header.querySelector('.languages a[lang="' + lang + '"]').focus({preventScroll:true});
      document.dispatchEvent(new Event("gh:lang"));
    });
  }

  // Lightweight subset of the existing catalog. Result URLs continue into the live catalog.
  const catalogModels = [
    "Flydigi Apex 5", "Flydigi Apex 4", "Flydigi Apex 6", "Flydigi Vader 4 Pro", "Flydigi Vader 5S",
    "Sony PlayStation 5 DualSense", "GameSir G7 Pro", "ZD Ultimate Legend",
    "Xbox Elite Wireless Controller Series 2", "Microsoft Xbox One Wireless Controller (Rev. 1708)",
    "Microsoft Xbox Wireless Controller (Series X|S)"
  ];
  function catalogUrl(query) { return `../index.html?q=${encodeURIComponent(query)}#catalog`; }
  const search = document.querySelector(".local-search:not([data-global-search])");
  if (search) {
    const input = search.elements.q;
    const results = document.querySelector(".search-results");
    const status = document.getElementById("search-status");
    const destinations = catalogModels.map(name => ({
      name, terms: name, href: name === "Flydigi Apex 5" ? "../gamepad-apex5.html" : catalogUrl(name),
      type: t("Модель", "Model")
    })).concat(nav.slice(1).map(([, ru, english, href]) => ({
      name: t(ru, english), terms: `${ru} ${english}`, href, type: t("Раздел", "Section")
    })));
    const normalize = value => value.toLowerCase().replaceAll("ё", "е").replace(/[-–]+/g, " ").trim();

    function searchLink(title, href, type) {
      const a = document.createElement("a");
      a.href = href;
      a.append(title);
      if (type) {
        const small = document.createElement("small");
        small.textContent = type;
        a.append(small);
      }
      return a;
    }
    search.addEventListener("submit", event => {
      event.preventDefault();
      const query = input.value.trim();
      if (!query) { input.focus(); return; }
      const words = normalize(query).split(/\s+/);
      const matches = destinations.filter(entry => words.every(word => normalize(entry.terms).includes(word))).slice(0, 6);
      results.replaceChildren(...matches.map(entry => searchLink(entry.name, entry.href, entry.type)));
      results.append(searchLink(t("Искать в полном каталоге ↗", "Search the full catalog ↗"), catalogUrl(query)));
      results.hidden = false;
      status.textContent = matches.length
        ? t(`Найдено: ${matches.length}`, `Matches: ${matches.length}`)
        : t("Совпадений нет. Доступен переход в каталог.", "No matches. You can continue in the catalog.");
    });
    input.addEventListener("input", () => { results.hidden = true; status.textContent = ""; });
    search.parentElement.addEventListener("keydown", event => {
      if (event.key === "Escape" && !results.hidden) { results.hidden = true; input.focus(); }
    });
  }

  const videoList = document.querySelector(".feed-list");
  if (videoList) {
    fetch("../data/youtube-releases.json")
      .then(response => {
        if (!response.ok) throw new Error("Video feed unavailable");
        return response.json();
      })
      .then(feed => {
        const videos = feed.items.filter(video => video.title && /^https:\/\/www\.youtube\.com\//.test(video.url))
          .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, 3);
        if (!videos.length) {
          videoList.textContent = t("В ленте пока нет видео.", "There are no videos in the feed yet.");
          return;
        }
        const items = videos.map(video => {
          const a = document.createElement("a");
          const title = document.createElement("strong");
          const meta = document.createElement("small");
          const date = new Date(video.publishedAt);
          a.href = video.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          title.textContent = video.title;
          meta.textContent = `${video.channelName} · ${date.toLocaleDateString(lang, { dateStyle: "medium", timeZone: "UTC" })}`;
          a.append(meta, title);
          return a;
        });
        videoList.replaceChildren(...items);
      })
      .catch(() => { videoList.textContent = t("Лента видео недоступна.", "The video feed is unavailable."); });
  }

  const instrument = document.getElementById("pitwall");
  if (instrument) {
    const loadInstrument = () => {
      const script = document.createElement("script");
      script.src = "../pitwall.js";
      script.onload = () => instrument.querySelectorAll("button").forEach(button => { button.disabled = false; });
      script.onerror = () => { document.getElementById("pw-note").textContent = t("Виджет недоступен.", "Widget unavailable."); };
      document.head.append(script);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { observer.disconnect(); loadInstrument(); }
    }, { rootMargin: "200px" });
    observer.observe(instrument);
  }

  const raceChoice = document.getElementById("race-choice");
  if (raceChoice) {
    const panel = raceChoice.closest(".racing-panel");
    raceChoice.addEventListener("change", () => {
      const [, cover, href] = racing[Number(raceChoice.value)];
      panel.querySelector("img").src = `../images/covers/${cover}.jpg`;
      panel.querySelector("a").href = href;
    });
  }

  const choices = [...document.querySelectorAll("[data-model-choice]")];
  const modelTitle = document.querySelector("[data-model-title]");
  if (modelTitle) {
    const features = document.querySelector("[data-model-features]");
    const photo = document.querySelector("[data-model-photo]");
    const modelLink = document.querySelector("[data-model-link]");
    const caption = document.querySelector("[data-model-caption]");
    function selectModel(button) {
      const { name, image, url, featuresRu, featuresEn } = button.dataset;
      const breakAt = name.indexOf(" ");
      const model = document.createElement("span");
      model.textContent = name.slice(breakAt + 1);
      modelTitle.replaceChildren(name.slice(0, breakAt), " ", model);
      features.textContent = t(featuresRu, featuresEn);
      photo.src = image;
      photo.alt = name;
      photo.classList.toggle("is-catalog-image", button !== choices[0]);
      caption.textContent = name;
      modelLink.href = url;
      modelLink.firstElementChild.textContent = url.includes("#catalog")
        ? t("Модель в каталоге", "See model in catalog") : t("Читать обзор", "Read the review");
      choices.forEach(choice => choice.setAttribute("aria-pressed", String(choice === button)));
    }
    choices.forEach(button => button.addEventListener("click", () => {
      selectModel(button);
      if (matchMedia("(max-width: 767px)").matches) {
        modelTitle.focus({preventScroll: true});
        modelTitle.scrollIntoView({block: "start"});
      }
    }));
    if (lang === "en") features.textContent = choices[0].dataset.featuresEn;
  }
}());
