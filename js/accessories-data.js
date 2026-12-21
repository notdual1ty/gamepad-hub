// Данные раздела «Аксессуары и витрина стиков» (единственный источник для accesories.html и счётчика на главной).
//
// КАК ДОБАВИТЬ КАРТОЧКУ: скопируйте любой объект в ACCESSORIES.items и поправьте поля.
//   id            — уникальный slug (латиница, дефисы)
//   category      — sticks | grips | docks | cases   (список — в ACCESSORIES.categories)
//   slot          — (необязательно) крючок на стенде: left-hero | right-hero | center-1-1..3 | center-2-1..3; без slot — авторазмещение
//   size, subtitle, priceRange, tagLabel, accentColor — hero|standard, подзаголовок, «~1 100 ₽», бейдж категории на карточке, цвет рамки/бейджа
//   variants[].imageUrl/image — PNG без фона: images/accessories/<id>.png. Файла нет — в консоли warn и процедурная 3D-заглушка по категории
//   title         — название
//   compatibility — теги совместимых геймпадов; фильтр «Совместимость» ищет по подстрокам из compatGroups
//   specs         — [{ k: "Высота", v: "11 мм" }, ...] (для стиков: высота и профиль шляпки)
//   useCase       — практический сценарий
//   verdict       — личный вердикт автора
//   bullets, pros, cons, rating — (необязательно) для журнала: bullets — 2 строки на вырезке (иначе первые 2 из specs); pros/cons и rating 1–5 — в «PRO VERDICT» (нет pros — берётся useCase; нет cons/rating — не показываются)
//   featured      — (необязательно) true: товар встанет в крупный hero-слот стойки; иначе hero занимают первые стики
//                   Стенд сам делит товары по стойкам (до 8 на стойку: 2 hero + 6 в сетке 3×2), пустые ячейки заполняются декором
//   variants      — расцветки/комплекты: colorName, colorHex (кружок), image (локальный путь, можно ещё не существующий),
//                   prices: { ozon, wb, ali } — { price: число, url: "https://..." } либо null / "—" (кнопка станет неактивной)
// КАРТИНКИ (пути — относительные, без ведущего «/», чтобы работало и локально, и на GitHub Pages):
//   variants[].image  — фото/рендер товара, лучше PNG/WebP с прозрачным фоном, ~800×800 → assets/img/accessories/<id>-<цвет>.webp
//                       показывается внутри 3D-блистера (плоскость с тенью перед подложкой) и в панели осмотра
//   variants[].cardBg — (необязательно) готовая подложка блистера, портрет 2:3 (напр. 640×960; для hero ~640×1040) → assets/img/blisters/backs/<id>-<цвет>.webp
//   Нет файла или поле пустое — остаётся процедурный fallback (3D-модель в цвете варианта / нарисованная подложка), ошибок нет.
// Цены и ссылки в стартовых примерах ориентировочные (ссылки — поиск по площадке): перед публикацией сверьте.
var ACCESSORIES = {
  categories: [
    { id: 'all', label: 'Все' },
    { id: 'sticks', label: 'Стики', tag: 'STICKS' },
    { id: 'grips', label: 'Накладки и кольца', tag: 'GRIPS' },
    { id: 'docks', label: 'Док-станции и кабели', tag: 'DOCKS' },
    { id: 'cases', label: 'Кейсы и адаптеры', tag: 'CASES' }
  ],
  compatGroups: [
    { id: 'all', label: 'Все модели', match: [] },
    { id: 'flydigi', label: 'Flydigi', match: ['vader', 'apex', 'flydigi'] },
    { id: 'xbox', label: 'Xbox / Elite', match: ['xbox', 'elite'] },
    { id: 'dualsense', label: 'DualSense', match: ['dualsense'] },
    { id: 'zd', label: 'ZD', match: ['zd'] }
  ],
  items: [
    {
      id: 'flydigi-caps-set6', slot: 'left-hero', size: 'hero',
      category: 'sticks', tagLabel: 'STICKS', accentColor: '#38bdf8',
      title: 'Сменные шляпки Flydigi (набор 6 шт.)',
      subtitle: 'Высокий стик на левую ось',
      priceRange: '~1 100 ₽',
      compatibility: ['Vader 4 Pro', 'Apex 4–5'],
      specs: [{ k: 'Комплект', v: '6 шт' }, { k: 'Профиль', v: 'вогнутый, разная высота' }],
      useCase: 'Руль в Forza: высокий стик на левую ось даёт больше плавности на длинных траекториях.',
      verdict: 'Обязательный апгрейд: высокий стик на левую ось даёт +30% к плавности руления в Forza',
      variants: [
        { colorName: 'Чёрный', colorHex: '#38bdf8', imageUrl: 'images/accessories/flydigi-caps-set6.png', image: 'images/accessories/flydigi-caps-set6.png',
          prices: { ozon: { price: 1190, url: 'https://www.ozon.ru/search/?text=Flydigi+thumb+caps' }, wb: { price: 1090, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=Flydigi+thumb+caps' }, ali: { price: 790, url: 'https://aliexpress.com/wholesale?SearchText=Flydigi+thumb+caps' } } }
      ]
    },
    {
      id: 'kontrolfreek-galaxy', slot: 'right-hero', size: 'hero',
      category: 'sticks', tagLabel: 'STICKS', accentColor: '#a855f7',
      title: 'KontrolFreek FPS Freek Galaxy',
      subtitle: 'Накладки-стики для прицеливания',
      priceRange: '~2 100 ₽',
      compatibility: ['PS5', 'Xbox'],
      specs: [{ k: 'Комплект', v: '2 пары' }, { k: 'Высота', v: 'разная: прицел и движение' }],
      useCase: 'Шутеры: разная высота стиков под прицеливание и движение.',
      verdict: 'Эталонный цепкий рельеф и разная высота стиков под прицеливание и движение',
      variants: [
        { colorName: 'Galaxy', colorHex: '#a855f7', imageUrl: 'images/accessories/kontrolfreek-galaxy.png', image: 'images/accessories/kontrolfreek-galaxy.png',
          prices: { ozon: { price: 2290, url: 'https://www.ozon.ru/search/?text=KontrolFreek+FPS+Freek+Galaxy' }, wb: { price: 2090, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=KontrolFreek+FPS+Freek+Galaxy' }, ali: { price: 1490, url: 'https://aliexpress.com/wholesale?SearchText=KontrolFreek+FPS+Freek+Galaxy' } } }
      ]
    },
    {
      id: 'skull-co-grips', slot: 'center-1-1', size: 'standard',
      category: 'grips', tagLabel: 'GRIPS', accentColor: '#ef4444',
      title: 'Накладки Skull & Co. (3 пары)',
      subtitle: 'Накладки на стики',
      priceRange: '~850 ₽',
      compatibility: ['Xbox', 'DualSense'],
      specs: [{ k: 'Комплект', v: '3 пары' }, { k: 'Материал', v: 'силикон' }],
      useCase: 'Базовая защита родной резины стиков от стирания.',
      verdict: 'Лучшие базовые накладки: не слетают и защищают родную резину от стирания',
      variants: [
        { colorName: 'Красный', colorHex: '#ef4444', imageUrl: 'images/accessories/skull-co-grips.png', image: 'images/accessories/skull-co-grips.png',
          prices: { ozon: { price: 890, url: 'https://www.ozon.ru/search/?text=Skull+Co+thumb+grips' }, wb: { price: 850, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=Skull+Co+thumb+grips' }, ali: { price: 520, url: 'https://aliexpress.com/wholesale?SearchText=Skull+Co+thumb+grips' } } }
      ]
    },
    {
      id: 'precision-rings', slot: 'center-1-2', size: 'standard',
      category: 'grips', tagLabel: 'RINGS', accentColor: '#22c55e',
      title: 'Кольца Precision Rings (Soft/Med/Hard)',
      subtitle: 'Кольца усилия стика',
      priceRange: '~650 ₽',
      compatibility: ['Универсальные'],
      specs: [{ k: 'Жёсткость', v: 'Soft / Med / Hard' }, { k: 'Тип', v: 'кольца под шляпку' }],
      useCase: 'Поворот в гонках: стик возвращается упруже, проще держать траекторию.',
      verdict: 'Добавляют упругости ходу стика — проще держать идеальную траекторию в поворотах',
      variants: [
        { colorName: 'Зелёный', colorHex: '#22c55e', imageUrl: 'images/accessories/precision-rings.png', image: 'images/accessories/precision-rings.png',
          prices: { ozon: { price: 690, url: 'https://www.ozon.ru/search/?text=precision+rings+gamepad' }, wb: { price: 650, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=precision+rings+gamepad' }, ali: { price: 390, url: 'https://aliexpress.com/wholesale?SearchText=precision+rings+gamepad' } } }
      ]
    },
    {
      id: 'xbox-elite-s2-metal', slot: 'center-1-3', size: 'standard',
      category: 'sticks', tagLabel: 'MODS', accentColor: '#f59e0b',
      title: 'Металлические стики Xbox Elite S2',
      subtitle: 'Магнитные шляпки',
      priceRange: '~1 800 ₽',
      compatibility: ['Xbox Elite 1', 'Xbox Elite 2'],
      specs: [{ k: 'Материал', v: 'анодированный металл' }, { k: 'Крепление', v: 'магнит' }],
      useCase: 'Тяжёлые шляпки для чёткого центра и долгой службы.',
      verdict: 'Тяжёлые магнитные шляпки с чётким центром и долговечным анодированием',
      variants: [
        { colorName: 'Серебро', colorHex: '#f59e0b', imageUrl: 'images/accessories/xbox-elite-s2-metal.png', image: 'images/accessories/xbox-elite-s2-metal.png',
          prices: { ozon: { price: 1890, url: 'https://www.ozon.ru/search/?text=Xbox+Elite+metal+thumbsticks' }, wb: { price: 1790, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=Xbox+Elite+metal+thumbsticks' }, ali: { price: 1290, url: 'https://aliexpress.com/wholesale?SearchText=Xbox+Elite+metal+thumbsticks' } } }
      ]
    },
    {
      id: 'talongames-grips', slot: 'center-2-1', size: 'standard',
      category: 'grips', tagLabel: 'GRIPS', accentColor: '#f97316',
      title: 'Грипсы на корпус TalonGames',
      subtitle: 'Накладки на корпус',
      priceRange: '~950 ₽',
      compatibility: ['Flydigi', 'Xbox', 'PS5'],
      specs: [{ k: 'Тип', v: 'грипсы на корпус' }, { k: 'Текстура', v: 'цепкая' }],
      useCase: 'Длинные сессии: руки не скользят.',
      verdict: 'Цепкая текстура против потных рук на длинных сессиях',
      variants: [
        { colorName: 'Оранжевый', colorHex: '#f97316', imageUrl: 'images/accessories/talongames-grips.png', image: 'images/accessories/talongames-grips.png',
          prices: { ozon: { price: 990, url: 'https://www.ozon.ru/search/?text=TalonGames+grips' }, wb: { price: 950, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=TalonGames+grips' }, ali: { price: 690, url: 'https://aliexpress.com/wholesale?SearchText=TalonGames+grips' } } }
      ]
    },
    {
      id: 'flydigi-magnetic-dock', slot: 'center-2-2', size: 'standard',
      category: 'docks', tagLabel: 'DOCK', accentColor: '#06b6d4',
      title: 'Магнитная док-станция Flydigi',
      subtitle: 'Зарядка без кабеля',
      priceRange: '~2 500 ₽',
      compatibility: ['Vader', 'Apex'],
      specs: [{ k: 'Тип', v: 'магнитная зарядная док-станция' }],
      useCase: 'Поставил после гонки — геймпад заряжен без возни с кабелем.',
      verdict: 'Поставил после гонки — всегда 100% заряда без возни с кабелем',
      variants: [
        { colorName: 'Чёрный', colorHex: '#06b6d4', imageUrl: 'images/accessories/flydigi-magnetic-dock.png', image: 'images/accessories/flydigi-magnetic-dock.png',
          prices: { ozon: { price: 2690, url: 'https://www.ozon.ru/search/?text=Flydigi+magnetic+dock' }, wb: { price: 2490, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=Flydigi+magnetic+dock' }, ali: { price: 1890, url: 'https://aliexpress.com/wholesale?SearchText=Flydigi+magnetic+dock' } } }
      ]
    },
    {
      id: 'eva-hard-case', slot: 'center-2-3', size: 'standard',
      category: 'cases', tagLabel: 'CASE', accentColor: '#94a3b8',
      title: 'Жёсткий кейс EVA',
      subtitle: 'Для перевозки геймпада',
      priceRange: '~1 100 ₽',
      compatibility: ['Универсальный'],
      specs: [{ k: 'Материал', v: 'жёсткая EVA' }],
      useCase: 'Перевозка в рюкзаке: стики и триггеры не мнутся.',
      verdict: 'Спасает стики от продавливания и дрейфа при перевозке',
      variants: [
        { colorName: 'Чёрный', colorHex: '#94a3b8', imageUrl: 'images/accessories/eva-hard-case.png', image: 'images/accessories/eva-hard-case.png',
          prices: { ozon: { price: 1190, url: 'https://www.ozon.ru/search/?text=EVA+кейс+для+геймпада' }, wb: { price: 1090, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=EVA+кейс+для+геймпада' }, ali: { price: 740, url: 'https://aliexpress.com/wholesale?SearchText=EVA+кейс+для+геймпада' } } }
      ]
    }
  ]
};

// Английские версии карточек (ключ — id товара): title, subtitle, useCase, verdict, compatibility, specs[{k,v}], colors[] (в порядке variants), bullets/pros/cons при наличии.
// Подмешиваются в item.en; страница берёт их при выбранном EN (см. loc() в js/accessories.js). Новая карточка без записи здесь — в EN покажет RU-текст.
var ACCESSORIES_EN = {
  'flydigi-caps-set6': { title: 'Flydigi replacement thumbstick caps (6-pack)', subtitle: 'Tall stick for the left axis', compatibility: ['Vader 4 Pro', 'Apex 4–5'],
    specs: [{ k: 'Set', v: '6 pcs' }, { k: 'Profile', v: 'concave, varying height' }],
    useCase: 'Steering in Forza: a tall left stick gives smoother control on long arcs.',
    verdict: 'A must-have upgrade: a tall left stick makes steering in Forza about 30% smoother', colors: ['Black'] },
  'kontrolfreek-galaxy': { title: 'KontrolFreek FPS Freek Galaxy', subtitle: 'Thumbstick caps for aiming', compatibility: ['PS5', 'Xbox'],
    specs: [{ k: 'Set', v: '2 pairs' }, { k: 'Height', v: 'varies: aiming and movement' }],
    useCase: 'Shooters: different stick heights for aiming and movement.',
    verdict: 'The benchmark grippy texture, with different stick heights for aiming and movement', colors: ['Galaxy'] },
  'skull-co-grips': { title: 'Skull & Co. thumb grips (3 pairs)', subtitle: 'Thumbstick grips', compatibility: ['Xbox', 'DualSense'],
    specs: [{ k: 'Set', v: '3 pairs' }, { k: 'Material', v: 'silicone' }],
    useCase: 'Basic protection for the stock stick rubber against wear.',
    verdict: 'The best basic grips: they stay put and protect the stock rubber from wearing off', colors: ['Red'] },
  'precision-rings': { title: 'Precision Rings (Soft/Med/Hard)', subtitle: 'Stick tension rings', compatibility: ['Universal'],
    specs: [{ k: 'Stiffness', v: 'Soft / Med / Hard' }, { k: 'Type', v: 'rings under the cap' }],
    useCase: 'Cornering in racing games: the stick returns more firmly, so it is easier to hold the line.',
    verdict: 'They add spring to the stick travel — easier to hold the perfect line through corners', colors: ['Green'] },
  'xbox-elite-s2-metal': { title: 'Xbox Elite S2 metal thumbsticks', subtitle: 'Magnetic caps', compatibility: ['Xbox Elite 1', 'Xbox Elite 2'],
    specs: [{ k: 'Material', v: 'anodized metal' }, { k: 'Mount', v: 'magnet' }],
    useCase: 'Heavy caps for a crisp center and long service life.',
    verdict: 'Heavy magnetic caps with a crisp center and durable anodizing', colors: ['Silver'] },
  'talongames-grips': { title: 'TalonGames body grips', subtitle: 'Body grip covers', compatibility: ['Flydigi', 'Xbox', 'PS5'],
    specs: [{ k: 'Type', v: 'body grips' }, { k: 'Texture', v: 'tacky' }],
    useCase: 'Long sessions: your hands do not slip.',
    verdict: 'Tacky texture against sweaty hands in long sessions', colors: ['Orange'] },
  'flydigi-magnetic-dock': { title: 'Flydigi magnetic dock', subtitle: 'Cable-free charging', compatibility: ['Vader', 'Apex'],
    specs: [{ k: 'Type', v: 'magnetic charging dock' }],
    useCase: 'Set it down after a race — the gamepad is charged with no cable fuss.',
    verdict: 'Set it down after a race — always at 100% with no cable fuss', colors: ['Black'] },
  'eva-hard-case': { title: 'EVA hard case', subtitle: 'For carrying a gamepad', compatibility: ['Universal'],
    specs: [{ k: 'Material', v: 'hard EVA' }],
    useCase: 'Carrying in a backpack: sticks and triggers do not get crushed.',
    verdict: 'Protects the sticks from crushing and drift during transport', colors: ['Black'] }
};
(function () {
  var i, it;
  for (i = 0; i < ACCESSORIES.items.length; i++) { it = ACCESSORIES.items[i]; if (ACCESSORIES_EN[it.id]) it.en = ACCESSORIES_EN[it.id]; }
})();

// Декоративные блистеры с JDM-машинками 1:64 (не товары). Заполняют пустые ячейки стенда и боковые секции по кругу.
//   name, series        — название и серия на подложке
//   image               — машинка на прозрачном фоне (PNG/WebP) → assets/img/blisters/cars/<slug>.webp
//   cardBg              — готовая обложка блистера, портрет 2:3 → assets/img/blisters/covers/<slug>.webp (или свой путь, напр. 'images/blisters/images5.jpg').
//                         Если cardBg загружен — это цельная обложка: машинка/image поверх неё не рисуются. Нет файла — fallback.
//   car, colorHex, colorName, livery, badge — необязательно: параметры процедурного fallback-блистера (когда image/cardBg ещё нет)
// Пустая строка в image/cardBg = файла пока нет (в консоли тихо, рисуется fallback). Чтобы подхватить файл, впишите путь.
var garageCarsData = [
  { name: 'Nissan Skyline GT-R (R34)', series: 'STREET TUNERS', car: 'r34', colorHex: '#1f5fe0', colorName: 'Bayside Blue', badge: 'JDM 1:64 — Декор мастерской', image: '', cardBg: 'images/blisters/images5.jpg' },
  { name: 'Toyota Supra (A80)', series: 'JDM LEGENDS', car: 'supra', colorHex: '#f1f5f9', colorName: 'White Livery', livery: '#2563eb', badge: 'JDM 1:64 — Garage Collection', image: '', cardBg: '' },
  { name: 'Mazda RX-7 (FD3S)', series: 'STREET TUNERS', car: 'rx7', colorHex: '#dc2626', colorName: 'Vintage Red', badge: 'JDM 1:64 — Garage Collection', image: '', cardBg: '' },
  { name: 'Toyota Sprinter Trueno (AE86)', series: 'JDM LEGENDS', car: 'ae86', colorHex: '#e5e7eb', colorName: 'Panda White', livery: '#111827', badge: 'JDM 1:64 — Декор мастерской', image: '', cardBg: '' },
  { name: 'Nissan Silvia (S15)', series: 'STREET TUNERS', car: 's15', colorHex: '#f59e0b', colorName: 'Sunrise Orange', badge: 'JDM 1:64 — Garage Collection', image: '', cardBg: '' },
  { name: 'Honda NSX (NA1)', series: 'JDM LEGENDS', car: 'nsx', colorHex: '#facc15', colorName: 'Indy Yellow', badge: 'JDM 1:64 — Декор мастерской', image: '', cardBg: '' }
];

