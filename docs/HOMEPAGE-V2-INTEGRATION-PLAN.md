# Gamepad Hub — план интеграции Homepage V2

**Этап:** V2.9A, архитектурный аудит
**Статус:** исследование завершено; реализация не начиналась
**Эталон:** prototypes/home-d.html без параметров, RC3 2a5ea9743d802511d6960f8aee29e11f811a7077
**Рабочая ветка:** design/homepage-v2
**Рабочая директория:** G:\Project\gamepad-hub-v2

## 0. Границы и доказательная база

Проверены AGENTS.md, docs/DESIGN-SYSTEM.md, docs/HOMEPAGE-V2-RESEARCH.md, действующий index.html, связанные CSS/JS, все зависимости Prototype D и состояние Git. Исходники не изменялись; prototypes/review/ оставлен без изменений.

В документе разделены:

- **подтверждено** — следует непосредственно из текущего кода;
- **риск** — возможное последствие интеграции, которое требует проверки на V2.9B;
- **решение** — рекомендуемая архитектура для будущей реализации, не внесённая в эту ветку.

## 1. Резюме архитектуры

### 1.1. Существующий сайт

Сайт — статический HTML/JavaScript без сборщика и фреймворка. Главный вход — index.html:

1. В head задаются SEO-метаданные, Yandex Metrika, Google Fonts, style.css и js/i18n.js (index.html:1-47).
2. В HTML одновременно присутствуют все SPA-экраны view-home, view-catalog, view-kb, view-testing, view-drivers, view-about, view-forza (index.html:65-560). Неактивные экраны скрываются атрибутом hidden.
3. data.js загружает каталог, счётчики, базу знаний, модальные карточки, Forza Hall и обработчики форм (data.js:781-900, 902-1285, 1286-1501).
4. gamepad-tester.js является маршрутизатором hash-SPA: showTab, fromHash, openTarget, обработчики hashchange и popstate (gamepad-tester.js:12-130).
5. Внизу страницы подключены js/accessories-data.js, data.js, sticks.js, webports.js, pitwall.js, youtube-feed.js, gamepad-tester.js и inline ResizeObserver (index.html:611-619).

### 1.2. Смена разделов и история

- Канонические разделы: #home, #catalog, #kb, #forza, #testing, #drivers, #about (gamepad-tester.js:3-4).
- Алиасы: #reviews → #catalog, #guides → #kb, #in-testing → #testing, #categories/#hero → #home (gamepad-tester.js:84).
- Query-переходы: model, technology, software, player, team, q, cat; их разбор выполняет fromHash/openTarget и data.js (gamepad-tester.js:35-77, data.js:813-840).
- Обычный переход по hash создаёт history entry через location.hash; hashchange повторно вызывает fromHash. popstate также вызывает fromHash, но сам hash не меняет (gamepad-tester.js:104-126).
- Модальные карточки используют history.replaceState при закрытии deep-link (data.js:1258-1279), поэтому возврат из карточки не должен добавлять лишнюю запись истории.
- Ранний inline-редирект сохраняет старые #tester и #gamepad-tester, переводя их на tester.html (index.html:6).

### 1.3. RU/EN

js/i18n.js — общий runtime для всех страниц. Язык берётся из ?lang=ru|en, затем из localStorage.lang; выставляется document.documentElement.lang и window.GH_LANG (js/i18n.js:1107-1115). Переключение по умолчанию сохраняет состояние, вызывает gh:beforelang, сохраняет scroll/filter в sessionStorage и перезагружает страницу (js/i18n.js:1282-1324). Для страниц с window.GH_LIVE_LANG выполняется live-переключение и dispatch gh:lang (js/i18n.js:1295-1307).

Подтверждено: существующий index.html работает по модели reload, а Prototype D через prototypes/js/shared.js:158-175 добавляет собственную live-модель с history.replaceState, перерисовкой shell и gh:lang. Эти модели нельзя подключать одновременно без явного контракта.

### 1.4. Кеширование и загрузка данных

- data.js подгружает gamepadla-data.json в loadLatencyData, а свежие новости через rss2json.com; новости кешируются в localStorage gh_news_v1 на 6 часов (data.js:361-380, 969-1021).
- pitwall.js получает Open-Meteo и кеширует последнюю погоду в sessionStorage pw-weather-v1 на 15 минут (pitwall.js:99-126).
- footer-comms.js получает GitHub API и кеширует pushed_at в localStorage gh-pushed-at-v1 на 6 часов (footer-comms.js:5-37).
- youtube-feed.js выполняет XHR к data/youtube-releases.json?t=<timestamp> без кеширования браузером (youtube-feed.js:59-75).
- Prototype D source-cache.mjs кеширует Promise по абсолютному URL в пределах JS-модуля (source-cache.mjs:1-12), а search-engine.mjs держит один lazy index и использует fetch(..., {cache:"force-cache"}) только в default reader (search-engine.mjs:149-170). При передаче readSource из source-cache.mjs этот cache mode не используется.

## 2. Фактическая карта зависимостей

### 2.1. Существующая главная

~~~text
index.html
├─ style.css                         глобальный reset, layout, все SPA-экраны, темы
├─ js/i18n.js                        DICT, lang/localStorage, MutationObserver, switcher
├─ js/accessories-data.js            ACCESSORIES/garageCarsData для data.js
├─ data.js                            каталог, guides, news, modals, Forza, counters
├─ sticks.js                          #stk-range → #stk-coil/#stk-out/#stk-hint
├─ webports.js                        #wg-ports, Audio/OST, visibilitychange
├─ pitwall.js                         #pitwall, RaceLogic, Open-Meteo, sessionStorage
├─ youtube-feed.js                    #tg-feed, XHR data/youtube-releases.json
├─ gamepad-tester.js                  SPA tabs/hash/query/deep-links
├─ inline ResizeObserver              --header-h
└─ footer-comms.js                    GitHub API, localStorage cache
~~~

Связи между ключевыми функциями:

- data.js:init сначала читает URL/session state, вызывает renderCatalog, renderNews, loadLatencyData, updateCounters, renderGuides, затем вешает filter/search handlers (data.js:825-900).
- gamepad-tester.js:showTab вызывает window.setCatalogFilter; это связывает маршрутизатор с data.js:813-818.
- gamepad-tester.js:openTarget вызывает getGamepadById/openGamepadModal, openGuideModal, openForzaTarget и ищет stick-* / software-* по DOM (gamepad-tester.js:35-77).
- js/i18n.js и data.js используют gh:beforelang/sessionStorage для сохранения состояния каталога (data.js:820-823); js/accessories-showcase.js использует live gh:lang только на отдельной странице.
- index.html загружает data.js даже если активен только #home; поэтому текущая архитектура не является route-lazy.

### 2.2. Prototype D

prototypes/home-d.html подключает следующий граф (home-d.html:12-45):

~~~text
home-d.html
├─ css/shared.css                 reset, :root tokens, shell, menu, footer, media
├─ css/home-a.css                 hero/car, collection asphalt, paddock
├─ css/home-d.css                 D-specific layout and components
├─ css/surface-system.css         Surface A–F/RC2, asphalt, marks, z-index
├─ css/palette-system.css         original/blue/turquoise/lime variables
├─ css/typography-system.css      original/evolution/editorial/motorsport modes
├─ css/search-ui.css              global search popover
├─ js/shared.js                   locale, injected header/footer, legacy shell widgets
├─ js/home-d.js                   collection, Forza, tech, garage, Input Monitor, feed
│  └─ js/source-cache.mjs         fetch Promise cache
├─ js/search-ui.mjs               lazy search UI and document/window handlers
│  └─ js/search-engine.mjs        normalize/index/scoring
│     └─ js/search-sources.mjs    data source extraction and route table
└─ js/home-d-deadzone.js          dead-zone drag/sliders, gh:lang handler
~~~

Inline bootstrap sets data-surface, data-palette, data-type from query parameters and injects a font stylesheet (home-d.html:18-39). The no-parameter default is Surface E / Technical Blue / Editorial, but the same file deliberately exposes experimental modes.

### 2.3. Prototype D production dependencies

**Required for the approved D appearance and behavior:**

- home-d.html content structure, excluding prototype-only noindex/hreflang values and experiment controls.
- home-d.css.
- The D-relevant subset of home-a.css (hero, car, collection/paddock).
- The D-relevant subset of shared.css (box sizing, semantic defaults, shell primitives, grid tokens, focus, reduced motion).
- Surface E rules and mark references from surface-system.css.
- Blue palette rules and shared semantic aliases from palette-system.css.
- Editorial rules from typography-system.css.
- search-ui.css, search-ui.mjs, search-engine.mjs, search-sources.mjs, source-cache.mjs.
- home-d.js and home-d-deadzone.js, after path and lifecycle adaptation.
- RC3 assets listed in section 7.

**Not required for production D:**

- home-b.css, home-c.css: comparison concepts only; no D selector depends on them.
- prototype-fonts.css: not linked by D; D injects fonts in its inline bootstrap.
- The original, turquoise, lime, evolution, motorsport, Surface A/B/C/D/F/RC2 branches when the production page is locked to E/Blue/Editorial.
- Legacy shell widgets inside shared.js (components topics/feed/pitwall/racing, shared.js:97-145) if the existing site header/footer and existing widgets remain authoritative.

**Important dependency:** D uses home-a.css directly for .a-hero, .a-car, .a-collection and .a-paddock; omitting it changes the hero and collection even though the visible concept is D. This is a real dependency, not a comparison-only import.

## 3. Component integration matrix

| Component | Existing implementation | RC3/D implementation | Integration and dependencies | Conflict / decision |
|---|---|---|---|---|
| Header + mobile menu | Static header/nav in index.html:51-63; global header/nav CSS in style.css:34-75; no Prototype-D menu toggle | Injected shell, .menu-toggle, Escape close in shared.js:42-83 and shared.css:56-68 | Keep existing index.html entry and add D-scoped menu behavior or a small shell controller. Reuse js/i18n.js language switcher. | **Confirmed conflict:** unscoped header, nav, a, h1 rules in style.css override D primitives. Do not load shared.css globally. |
| RU/EN | js/i18n.js, localStorage, reload mode, gh:beforelang/gh:lang | shared.js live switch with history.replaceState; D modules listen to gh:lang | Existing i18n remains source of truth. D modules subscribe to gh:lang; either enable live mode for the integrated index as one explicit change or keep reload and restore state. | **P0/P1 boundary:** two language owners would cause stale text and duplicate switchers. |
| Hero | #hero in index.html:67-123, old search, RaceLogic, manufacturer feed | .a-hero / .a-car and D search in home-a.css:1-9, home-d.html:49-86 | Replace only the home view content; keep index.html URL and metadata. Use teamreact_bg_krea.webp as automotive content background, not a logo asset. | Existing hero contains old RaceLogic/weather/video/game widgets; decide legacy treatment before removal. |
| Global search | Native forms #home-search/#catalog-search; data.js:861-870 opens catalog | search-ui.mjs, search-engine.mjs, search-sources.mjs, lazy index and direct result links | Mount one D search on home. Search source records must target production routes; keep ?q=#catalog and model deep-links. | **Confirmed:** search-sources.mjs:41-42 emits prototypes/home-d.html URLs for prototype tester/deadzone. Must be changed before production. |
| Моя коллекция | No equivalent homepage selector; catalog data in GAMEPADS | home-d.js:initCollection reads literal GAMEPADS and renders passport/thumb rail (home-d.js:108-219) | Reuse data.js as data source, but do not execute data.js a second time. Share source-cache and a single parsed source promise. | Parsing literals is brittle; a future data adapter should be explicit and tested against GAMEPADS shape. |
| Каталог обзоров | data.js:784-900, renderCatalog, filterGamepads, openGamepadModal | Search and collection link to index.html?q=...#catalog or ?model=...#catalog | Preserve existing catalog DOM and modal code. D must only produce compatible URLs. | Modal body lock/focus and gamepad-tester.js:openTarget are shared global behavior. |
| Модальные карточки | openGamepadModal, closeGamepadModal, global Escape in data.js:1168-1280 | D does not require a new model modal; search links can open existing catalog deep-link | Keep one modal owner. D search closes its panel before leaving; do not introduce a second #gamepad-modal. | **Potential:** document Escape listener in search and modal listener in data.js can both fire; define priority and focus return. |
| Технологии стиков | #view-testing, static SVG/cards in index.html:246-471, sticks.js spring slider | home-d.js:initTechnology static diagram and data-d-tech/data-d-part controls (home-d.js:250-303) | D is a compact explainer; its links must route to #testing with technology query and reveal the existing target. | home-d.js and existing testing view have separate copy/IDs; namespace D IDs and keep canonical existing view. |
| GH Input Monitor | Full tester is separate tester.html/tester.js; route bridge in gamepad-tester.js | home-d.js:initTester uses Gamepad API, two stick SVGs, triggers and RAF (home-d.js:358-449) | Keep D monitor lightweight and link full tester to tester.html. Activate RAF only while home is active, visible and document visible. | **Confirmed lifecycle gap:** current D adds Gamepad/visibility listeners without teardown and only cancels RAF when hidden. |
| Full tester | tester.html + tester.js; its own RAF and vibration interval (tester.js:300-426) | D only links to it | Preserve URL and independent page. No shared Gamepad loop across pages. | No same-document API collision today; test in separate tabs and after back/forward. |
| Гараж аксессуаров | accesories.html, js/accessories-showcase.js, data/accessories-showcase.json | D initGarage lazy-reads JSON for counts and links to garage (home-d.js:305-333) | Keep separate showcase route and Three.js only on accesories.html; D should read JSON once and never import Three.js. | **Confirmed:** Three.js is not a D dependency; do not add it to index.html. |
| Демонстратор мёртвых зон | No equivalent current home component; existing knowledge content has related wording | home-d-deadzone.js pointer/slider/SVG state (home-d-deadzone.js:1-124) | Integrate as a self-contained D component, expose a production route/anchor and keep pointer capture/reduced-motion independent. | Search source currently points to prototype path; direct opening/reload requires explicit home reveal logic. |
| База знаний | GUIDES, renderGuides, openGuideModal in data.js:902-1164; separate guides.html | D editorial story and dead-zone link (home-d.html:336-345) | Keep #kb and #guide-* canonical. D link should target the existing SPA or a deliberate direct guide page, not silently create a third route. | Current D link to ../guides.html#guides differs from search source index.html#guide-*; unify before implementation. |
| Видео производителей | youtube-feed.js eagerly XHRs on current home (youtube-feed.js:1-75) | D lazy feed with IntersectionObserver, fetch, allow-list and 4 items (home-d.js:451-526) | Use one implementation on integrated home; lazy-load near the editorial block and preserve data/youtube-releases.json. | **Potential duplicate:** retaining youtube-feed.js markup and D feed causes two feed owners. Remove/guard old markup only after legacy decision. |
| Forza Hall | FORZA_HALL, openForzaTarget, localStorage fhUserSetups, full form in data.js:1286-1501 | D summary initForza reads FORZA_HALL and links to #forza (home-d.js:221-248) | D is a summary/teaser; existing Forza Hall remains canonical interactive editor. | Do not duplicate user setup storage or form handlers in D. |
| Драйверы и утилиты | #view-drivers in index.html:472-487, drivers.html + drivers.js | D search quick-link and search records | Keep existing drivers.html/#drivers URLs; search results must select one canonical destination. | Current search source uses drivers.html#software-*, while SPA uses index.html?software=...#drivers; test both direct paths. |
| Footer | Static footer in index.html:560-609, footer-comms.js | D shell injects footer and SVG template (shared.js:53-70, home-d.html:379-383) | Reuse existing footer and footer-comms.js; add only required D marks in scoped markup if approved. | **Confirmed conflict:** two footer renderers would duplicate/overwrite content and listeners. |
| RaceLogic / weather | pitwall.js, Open-Meteo, sessionStorage, DOM #pitwall (pitwall.js:1-127) | D has no RaceLogic section | Keep source untouched. Default RC3 home should not load/initialize it; preserve a documented legacy compatibility entry only if “no loss” is required. | Existing public route is not separate from #home; accessibility of legacy mode must be decided before deleting old markup. |
| Browser games | webports.js, five games, AudioContext/Audio, OST preload and visibility handling (webports.js:1-188) | D has no browser-games block | Keep source and assets; default D should omit the widget and avoid Audio/image preloads. If retained, mount behind explicit legacy mode. | webports.js returns early when #wg-ports is absent, so it can remain script-compatible but must not be loaded on default D if performance is priority. |
| Old home news/latency/community widgets | Rendered by data.js when corresponding DOM exists (data.js:1044-1061, bottom widget blocks) | Not part of approved D sequence | Remove only old home markup in future integration; retain data.js functions for other routes if their DOM remains. | No source deletion. Verify no remaining selector/data dependency before removing markup. |

## 4. CSS and design-system audit

### 4.1. Confirmed selector collisions

style.css is global and broad: *, body, a, header, nav, main, and headings are defined without an application namespace (style.css:3-89). It also contains multiple later theme blocks redefining :root, body, header, footer, main, and html (style.css:1666-2040, 2149-2324, 3285-3369). Loading Prototype D CSS after it would produce order-dependent behavior.

Specific collisions:

- shared.css sets body font/background and unscoped h1/h2/h3, a, button/input/select, header, nav, footer (shared.css:28-45, 56-127).
- Existing style.css has a global nav display:flex and suppresses nav focus outlines at style.css:62-75; this violates D’s menu/focus behavior if unscoped.
- Existing style.css uses --bg, --text, --accent, --mono, --font-body; D uses the same short names in shared.css and palette-system.css. A root-level variable overwrite would recolor existing catalog, tester and accessories screens.
- Existing header is sticky with z-index:100; D shell expects .site-header z-index:2. The integrated page must define one header stacking contract.
- Existing style.css overflow/flex rules (style.css:1594-1597, 2149-2151, 2657-2659) interact with D’s overflow-x:hidden, overflow:clip and surface pseudo-elements (surface-system.css:225-292).
- Existing style.css has many transitions, shadows, backdrop filters and legacy colors. They are scoped inconsistently; D’s no-glow/no-glass constraint cannot be guaranteed by cascade alone.

### 4.2. Recommended CSS boundary

Use a single integrated stylesheet set, not a second global design system:

1. Keep style.css as the legacy/shared site stylesheet for all existing screens.
2. Add one future css/homepage-v2.css containing only D rules under a root .gh-home-v2 (and explicit descendants), with local variables prefixed --gh-home-*.
3. Copy only the necessary rules from home-a.css, home-d.css, surface-system.css, palette-system.css, typography-system.css, and search-ui.css; keep experimental originals in prototypes/ unchanged.
4. Scope reset, box-sizing, typography, focus, overflow and z-index to .gh-home-v2; do not add a second :root token set or unscoped body/header/nav/main/footer rules.
5. Load Russo One, Golos Text and JetBrains Mono once for the integrated index. Existing other pages must retain their current font contract. The current index loads old Google families in index.html:35-38 and style.css:1; this is a future font consolidation task, not an audit-time change.

Accessibility requirements to preserve in the production copy: 44px controls, 2px visible focus, semantic headings/landmarks, Escape and focus return for menu/search/modal, prefers-reduced-motion, no horizontal overflow, and no dependency on animation to understand data (docs/DESIGN-SYSTEM.md).

## 5. JavaScript lifecycle and performance audit

### 5.1. Confirmed behavior

- Existing index initializes catalog/news/guides immediately from data.js:init, regardless of active hash (data.js:825-852).
- pitwall.js immediately starts weather XHR when #pitwall exists (pitwall.js:103-126).
- webports.js creates Audio/AudioContext lazily on interaction, but preloads all five cover images immediately and registers a permanent visibilitychange handler (webports.js:170-188).
- youtube-feed.js starts an XHR immediately and appends remote thumbnails (youtube-feed.js:59-75).
- footer-comms.js calls the GitHub API unless its six-hour cache is valid (footer-comms.js:22-37).
- D’s home-d.js initializes all D features at module end (home-d.js:528-534). initTester starts a RAF loop only after its IntersectionObserver reports visible, but it keeps Gamepad, visibility and gh:lang listeners for page lifetime (home-d.js:406-449).
- D’s search registers document pointer/focus/keydown, window scroll/resize/pagehide, VisualViewport and media-query listeners at module load (search-ui.mjs:393-445). It lazy-loads the index once per module (search-ui.mjs:55-57).
- D’s dead-zone module registers a permanent gh:lang listener (home-d-deadzone.js:122).

### 5.2. Risks and required activation contract

The future integration must define activate()/deactivate() for the home island. activate() is idempotent and called once when #view-home becomes active; deactivate() must:

- abort pending fetches;
- disconnect IntersectionObserver/ResizeObserver;
- cancel RAF and clear any timers;
- remove Gamepad, visibility, document, window and media-query listeners;
- close search and restore focus/scroll lock;
- stop or release audio if a legacy widget is ever mounted;
- leave #catalog, #kb, #forza and modal state owned by existing code.

The simplest implementation is one AbortController per home activation plus explicit observer/RAF handles. Do not re-execute module top-level code on every tab switch. gamepad-tester.js:showTab is the integration point for activation/deactivation; the existing fromHash flow remains the single router.

### 5.3. Fetch and cache consolidation

Use one in-memory source registry for data.js, drivers.js, data/accessories-showcase.json, and js/i18n.js. The D collection and search loader already share source-cache.mjs when they use the same absolute URL, but this must be made explicit and tested. Do not add a service worker, CDN, S3, server or paid service.

The production home must not load Three.js (js/vendor/three.min.js), OrbitControls or showcase scene modules. Those remain lazy/route-specific to accesories.html and js/accessories-showcase.js.

## 6. Search and routing matrix

| Intent | Current public route | RC3 prototype route | Future production route |
|---|---|---|---|
| Home | index.html#home, empty hash | prototypes/home-d.html?... | index.html#home (same URL, D default) |
| Catalog | index.html#catalog, index.html?q=...#catalog | Search records use index.html#catalog | Preserve existing route/query. |
| Model card | index.html?model=<id>#catalog | Search result resolves to same page/query | Preserve; open existing openGamepadModal. |
| Separate Apex 5 review | gamepad-apex5.html | gamepad-apex5.html | Preserve. |
| Knowledge base | index.html#kb, index.html#guide-<id> | index.html#kb, but D visual link uses guides.html#guides | Keep #kb/#guide-* canonical; update D links during implementation. |
| Stick technology | index.html#testing, index.html?technology=<id>#testing | index.html?technology=<id>#testing | Preserve and add home reveal behavior for D compact links. |
| Full tester | tester.html; legacy #tester/#gamepad-tester redirect | ../tester.html | Preserve. |
| Drivers | index.html#drivers, index.html?software=<id>#drivers; also drivers.html | drivers.html#software-<id> in search sources | Choose one canonical result target and support direct open/refresh on both current forms. |
| Accessories | accesories.html?item=<id> | ../accesories.html | Preserve misspelled public filename and item query. |
| Forza | index.html#forza, ?player=<id>#forza, ?team=<id>#forza | same index.html#forza family | Preserve openForzaTarget and local user setup state. |
| Dead-zone demo | No current production URL | prototypes/home-d.html#d-dz-title | New index.html home anchor/query, with explicit fromHash reveal; never ship prototypes/ as production destination. |
| Prototype tester | No production URL | prototypes/home-d.html#d-bench | Replace search result with index.html#home/D bench or tester.html according to intent. |

**Confirmed production dependency result:** rg found no prototypes/ references outside the prototypes/ tree. The only prototype-path links are generated inside prototypes/js/search-sources.mjs:41-42; they are not currently consumed by production, but become a release blocker if the D search modules are copied unchanged.

For direct URL, reload, Back/Forward, new-tab, language switch and modal return, V2.9B must test the full matrix above at RU and EN. Same-page search results must retain the target hash/query, and a D home anchor must call the existing router/reveal path instead of relying on browser scrolling while a hidden SPA view is active.

## 7. Resource and performance assessment

Repository sizes are raw, before compression and cache:

| Resource group | Current / RC3 evidence | Integration implication |
|---|---:|---|
| Existing style.css | 334,366 bytes | Keep for legacy screens; do not duplicate it into D. |
| Existing js/i18n.js | 169,975 bytes | Shared site dependency; one load, one language owner. |
| Existing data.js | 133,271 bytes | Required for catalog/KB/Forza; avoid executing a second copy through D parsing. |
| D HTML | 31,147 bytes | Move only approved D structure into #view-home; remove prototype noindex/experiment bootstrap. |
| D CSS sources | 7 linked files, roughly 66 KB | Consolidate to one scoped production subset; keep source prototypes intact. |
| D JS sources | roughly 94 KB across shell/home/search/deadzone modules | Keep search lazy and lifecycle-bound; do not ship unused shell/widget code. |
| D image candidates | 1,619,963 bytes across listed prototype assets | Use lazy loading for below-fold images and responsive sources. |
| Asphalt | prototypes/assets/home-d-asphalt.webp, 494,038 bytes | Surface material, low opacity; one copy only. |
| Automotive background | images/teamreact_bg_krea.webp, 445,008 bytes | Content/hero automotive image, **not** a decorative logo. Load for hero according to responsive CSS. |
| Garage/rack photos | rack-scene-angle.jpg 298,771; rack-scene.jpg 290,893; compact WebP 118,700 | Use one selected source per viewport; avoid loading both JPEGs. |
| Forza image | home-d-forza.webp, 120,272 bytes | Below-fold lazy image. |
| Decorative marks | Prostreet SVGs referenced by surface-system.css | Sparse, edge-cropped, no separate full-page logo bundle beyond used marks. |
| Third-party images | YouTube thumbnails and external feed URLs | Lazy-load, allow-list, tolerate failure; no blocking dependency. |

Expected default-home improvement if implemented correctly: no RaceLogic weather request, no browser-game cover/audio preloads, no old manufacturer widget request, no Three.js, and no eager D search index. Expected cost: D hero/texture/above-fold assets and the shared catalog/i18n dependencies remain.

## 8. Strategy comparison

| Criterion | A. Replace main section in existing index.html | B. Integrate D with isolated home island | C. Separate homepage page |
|---|---|---|---|
| Regression risk | Medium: HTML is central, and global CSS/handlers remain shared | **Lowest practical:** changes are bounded to home markup, scoped CSS and lifecycle hooks | Low for old SPA, but introduces cross-page shell/SEO divergence |
| URL preservation | Excellent | **Excellent:** index.html, hash/query router remain authoritative | Risk: root redirect/canonical and deep-link behavior need a second shell |
| Maintainability | Medium-low if D CSS stays global | **Best:** one router/data owner plus explicit home island | Medium: two page shells and duplicated navigation contracts |
| Performance | Medium: old scripts/DOM can remain eagerly active | **Best if lifecycle is enforced:** D lazy components, old home widgets gated | Potentially best for home, but duplicates shared assets and route logic |
| Change volume | Small-to-medium | Medium, with explicit integration adapter | Large: new page metadata, shell, navigation and deployment paths |
| SEO | Preserves current root metadata | **Preserves current root and structured data** after metadata update | Requires canonical/hreflang/OG redesign and risks split signals |
| Localization | Reuses js/i18n.js | **Reuses one i18n owner; D listens to existing events** | Two locale implementations unless rebuilt carefully |
| Rollback | Simple content restore | **Simple:** restore home island references/markup while retaining old routes | Requires restoring root routing and duplicate page assets |

**Recommendation: B — isolated D home island inside the existing index.html.** This is the only option that preserves the current root URL, SPA route contract, SEO shell and separate pages while allowing RC3 styles and behavior to be contained. It is conditional on the lifecycle, route, CSS and legacy-widget gates in sections 5, 6 and 10.

## 9. Exact future file scope

This section is a plan, not a list of files changed in V2.9A.

### 9.1. Expected modified files

- index.html — replace only default home markup, add D root namespace, update title/description/OG/hreflang as approved, preserve all non-home views and public links, remove duplicate old-home markup only after legacy decision.
- gamepad-tester.js — add idempotent home activate/deactivate hook to showTab/fromHash; preserve existing aliases and deep-link behavior.
- js/i18n.js — only if needed to expose a stable live/reload integration contract; do not duplicate translation engine or switcher.
- data.js — only for a shared read-only data adapter or route/reveal compatibility; do not fork catalog/modal/Forza logic.
- style.css — minimal compatibility selectors only if unavoidable; no redesign and no global RC3 token overwrite.
- data/youtube-releases.json — accept the latest origin/main update during the integration branch process, not by changing RC3 during this audit.

### 9.2. Expected new production files

- css/homepage-v2.css — scoped production subset of D/Home A/Surface E/Blue/Editorial/Search styles.
- js/homepage-v2.js — lifecycle adapter and D feature registry, if extracting the current prototype module is safer than embedding it in home-d.js.
- js/homepage-v2-search.mjs — only if search needs a production-specific route adapter; otherwise adapt/copy the existing search modules with tests and keep one owner.

### 9.3. Expected moved/copied resources

The approved RC3 image assets may be copied from prototypes/assets/ into a production asset directory only when implementation starts. Prototype files and review material must remain available. No source prototype or review file is to be deleted.

### 9.4. Files explicitly not to change for the first integration slice

tester.html, tester.js, accesories.html, js/accessories-showcase.js, js/vendor/three.min.js, showcase scene modules, backup/homepage-v1, and prototypes/review/ should remain untouched unless a regression test proves a narrowly scoped compatibility fix is required.

## 10. Risks P0–P3

### P0 — release blockers

1. **CSS/variable cascade breaks legacy screens.** Evidence: unscoped global selectors and repeated root/theme blocks in style.css:3-89, 1666-2040. Mitigation: namespace all D CSS; run visual and computed-style regression on every existing page.
2. **Duplicate language owners.** Evidence: js/i18n.js:1287-1307 versus shared.js:158-175. Mitigation: existing js/i18n.js remains the only owner; one defined live/reload mode.
3. **Prototype routes ship to production.** Evidence: search-sources.mjs:41-42. Mitigation: route table test rejects prototypes/ in generated results.
4. **Home activation leaks Gamepad/RAF/search handlers.** Evidence: home-d.js:406-449, search-ui.mjs:393-445, home-d-deadzone.js:122. Mitigation: abort/disconnect/cancel teardown and repeat-switch tests.

### P1 — high risk

1. Duplicate video/feed owners and requests if old hero markup/scripts remain (youtube-feed.js versus home-d.js:451-526).
2. Deep-link reveal failure for D anchors while the SPA hides the home view (gamepad-tester.js:79-101).
3. Duplicate fetch/parse of data.js, accessories and translations if D and search adapters do not share source-cache.
4. SEO regression if Prototype D’s noindex,nofollow and prototype hreflang are copied into root (home-d.html:6-10).
5. Focus/scroll-lock conflict between D search, existing gamepad modal and Forza drawer (search-ui.mjs:315-339, data.js:1247-1279, data.js:1446-1457).
6. Legacy RaceLogic/weather/browser games become inaccessible when old home markup is removed. A compatibility route or explicit product decision is required.

### P2 — medium risk

1. Font duplication or layout shift from current Google Fonts links plus D font injection (index.html:35-38, style.css:1, home-d.html:26-39).
2. Asset overfetch from loading desktop/compact rack or hero sources together.
3. home-d.js:72-84 literal parser can fail silently when data declarations change shape.
4. Drivers route has two existing forms (index.html?software=...#drivers and drivers.html#software-*).
5. Browser support differences for popover, inert, visualViewport, replaceChildren, optional chaining and CSS overflow:clip in search/D modules.

### P3 — low risk / polish

1. Text and metadata synchronization details between RU/EN.
2. Minor responsive differences at 768px/1200px and low-height landscape.
3. Feed thumbnail availability and external YouTube failure states.
4. Exact LCP/CLS impact of asphalt texture and automotive hero after compression/cache.

## 11. V2.9B and later sequence

1. **V2.9B — integration skeleton:** preserve current index.html routes, create D root namespace and production stylesheet boundary, add lifecycle hook without copying the full prototype shell.
2. **V2.9C — route/data adapter:** integrate collection, search records and direct links; remove all prototypes/ destinations; add reveal tests for hash/query/deep-links.
3. **V2.9D — interactive lifecycle:** integrate Input Monitor, tech diagram and dead-zone demo with activate/deactivate; validate no duplicate listeners/RAF/fetches after repeated tab changes.
4. **V2.9E — content sections:** integrate garage teaser, knowledge story, manufacturer videos and Forza summary; preserve existing full sections and storage.
5. **V2.9F — legacy feature policy:** either provide an explicit legacy route for RaceLogic/weather/browser games or document their retirement from the default homepage while retaining source files. Do not silently remove functionality.
6. **V2.9G — CSS and font consolidation:** reduce copied experimental rules to Surface E/Blue/Editorial, verify existing pages, then optimize font and image loading.
7. **V2.9H — release candidate:** run the regression matrix, performance measurements, accessibility checks, broken-link scan and rollback rehearsal.

## 12. Regression plan

### Functional and routing

- Open /, /index.html, index.html#home, #catalog, #kb, #testing, #drivers, #forza directly in RU and EN.
- Verify ?q=, ?cat=, ?model=, ?technology=, ?software=, ?player=, ?team= after direct open and refresh.
- From D search, test every result type: model, review, guide, technology, accessory, driver/utility, brand, player/team, section and tool.
- Test Back/Forward after tab changes, search selection, modal open/close, language switch and accessories return.
- Open every route in a new tab; verify no relative path points into prototypes/.
- Verify old aliases #reviews, #guides, #in-testing, #categories, #hero, #tester, #gamepad-tester.

### Component and lifecycle

- Switch home → catalog → home → kb → home at least 10 times; assert one active search listener set, one feed request, no stale RAF and no duplicate gh:lang output.
- Connect/disconnect a standard Gamepad while D home is visible, hidden, and after route changes; assert RAF starts/stops correctly.
- Open full tester.html and confirm its existing sampling/vibration behavior is unchanged.
- Open modal, press Escape, click overlay, navigate via deep-link, and verify body scroll/focus restoration.
- Open accessories and verify Three.js loads only there, not on /.
- Verify Forza local setup creation, filter, drawer and fhUserSetups storage remain unchanged.
- Verify RaceLogic/weather/browser-game policy explicitly, not implicitly through missing DOM.

### CSS, responsive and accessibility

- Viewport targets: 390×844, 768×1024, 1024×768, 1366×768, 1920×1080 and 2560×1440.
- Check mobile menu, focus-visible, Escape, keyboard-only search, 200% zoom, reduced motion, low-height landscape and no horizontal overflow.
- Compare all existing pages (tester.html, accesories.html, drivers.html, guides.html, about.html, gamepad-apex5.html) before/after D CSS is loaded.
- Check computed font-family, background, color, z-index, overflow, position and custom properties on header, main, footer, cards, modal and focus targets.
- Run HTML/link/JSON validation and node --check for every modified JavaScript module.

### Performance

- Capture cold-cache and warm-cache network traces for HTML, CSS, JS, JSON, fonts, automotive background, asphalt, SVG marks and external thumbnails separately.
- Measure LCP, CLS, INP/TBT and total requests at mobile and desktop throttling.
- Confirm no initial Three.js, no weather, no browser-game audio/cover preload, no prototype HTML request and no duplicate D feed request.

## 13. Git, integration and rollback strategy

### Current Git state

- design/homepage-v2 and origin/design/homepage-v2 are at RC3 2a5ea97.
- git merge-base design/homepage-v2 origin/main is 01afe93a15d5364cfd892e4f00b8157d1732afc0.
- origin/main is two commits ahead of the merge-base (b914ed0, e30d898) and changes only data/youtube-releases.json timestamp/content metadata.
- design/homepage-v2 is four commits ahead of the merge-base and two commits behind origin/main by graph count; the triple-dot diff against the design branch is empty because the branches diverged from the common ancestor in opposite directions.
- backup/homepage-v1 and origin/backup/homepage-v1 both resolve to 01afe93a15d5364cfd892e4f00b8157d1732afc0; worktree is clean.
- prototypes/review/ is untracked and must remain untouched.

### Safe future preservation of main updates

At the start of the actual integration, create a backup ref/branch outside this audit, fetch remotes, and integrate origin/main into a dedicated integration branch with --no-commit. Stop if the changed-path list is not exactly the expected data/youtube-releases.json. Keep the RC3 design files and docs; accept the current origin/main JSON value only after reviewing its diff. If a merge is not desired, copy/restore only that file from origin/main on the integration branch. Never resolve this automatic feed update by editing main in place.

### Rollback

1. Before V2.9B, record the RC3 commit 2a5ea97 and current origin/main state.
2. Keep the old home markup and scripts in Git history/source until the new home passes all gates.
3. Roll back by restoring the previous #view-home markup, removing the D stylesheet/module references and reverting only integration commits; do not delete prototype assets or change backup/homepage-v1.
4. If a release introduces data-only feed changes, restore the reviewed data/youtube-releases.json version separately.
5. Re-run route, SEO and legacy-page checks after rollback.

## 14. Conditions for publication

Publication is **GO** only when all are true:

- RC3 appearance matches Surface E / Technical Blue / Russo One / Golos Text / JetBrains Mono and no new redesign is introduced.
- D CSS is scoped; no existing page shows computed-style regression.
- Existing URLs, hashes, query parameters, aliases, RU/EN behavior, modal return and browser history pass the matrix.
- No production search result contains prototypes/.
- Home activation is idempotent and has complete teardown; no duplicate event handlers, fetches or RAF loops.
- No Three.js, weather, browser-game preload or legacy feed request occurs on default home unless explicitly approved by legacy policy.
- SEO metadata, canonical, language, description, OG and hreflang are correct for root and do not inherit Prototype D noindex.
- Mobile/tablet/desktop, keyboard, reduced motion, 200% zoom and overflow checks pass.
- node --check, JSON/link checks, git diff --check and performance budgets pass.
- Rollback has been rehearsed from a clean integration branch.

## 15. Gate decision for V2.9B

**CONDITIONAL GO.** The code supports a bounded integration through an isolated home island and the root URL/SPA can be preserved. V2.9B may begin only after accepting the four P0 gates: CSS namespace, single i18n owner, production route rewrite, and lifecycle teardown. The legacy RaceLogic/weather/browser-games policy and the drivers.html versus SPA route canonicalization must be decided in the first V2.9B design-implementation checklist. No merge, rebase, commit, push or deploy was performed in V2.9A.
