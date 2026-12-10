// Данные раздела «Аксессуары и витрина стиков» (единственный источник для accesories.html и счётчика на главной).
//
// КАК ДОБАВИТЬ КАРТОЧКУ: скопируйте любой объект в ACCESSORIES.items и поправьте поля.
//   id            — уникальный slug (латиница, дефисы)
//   category      — sticks | grips | docks | cases   (список — в ACCESSORIES.categories)
//   title         — название
//   compatibility — теги совместимых геймпадов; фильтр «Совместимость» ищет по подстрокам из compatGroups
//   specs         — [{ k: "Высота", v: "11 мм" }, ...] (для стиков: высота и профиль шляпки)
//   useCase       — практический сценарий
//   verdict       — личный вердикт автора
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
      id: 'flydigi-caps-concave',
      category: 'sticks',
      title: 'Сменные шляпки для Flydigi',
      compatibility: ['Vader 4 Pro', 'Vader 5S', 'Apex 4/5'],
      specs: [
        { k: 'Высота', v: '11 мм' },
        { k: 'Профиль', v: 'вогнутый' },
        { k: 'Комплект', v: '4 шт' }
      ],
      useCase: 'Плавный руль в Forza Horizon: палец не соскальзывает на резких поворотах.',
      verdict: 'Лучшее, что можно сделать за пару сотен рублей. Центр стика ощущается чётче, чем на штатных.',
      variants: [
        { colorName: 'Чёрный матовый', colorHex: '#1b1f27', image: 'assets/img/accessories/flydigi-caps-concave-black.webp',
          prices: { ozon: { price: 790, url: 'https://www.ozon.ru/search/?text=Flydigi+thumb+caps' }, wb: { price: 740, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=Flydigi+thumb+caps' }, ali: { price: 520, url: 'https://aliexpress.com/wholesale?SearchText=Flydigi+thumb+caps' } } },
        { colorName: 'Белый', colorHex: '#e5e7eb', image: 'assets/img/accessories/flydigi-caps-concave-white.webp',
          prices: { ozon: { price: 820, url: 'https://www.ozon.ru/search/?text=Flydigi+thumb+caps+white' }, wb: null, ali: { price: 560, url: 'https://aliexpress.com/wholesale?SearchText=Flydigi+thumb+caps+white' } } },
        { colorName: 'Кобальтовый синий', colorHex: '#2563eb', image: 'assets/img/accessories/flydigi-caps-concave-blue.webp',
          prices: { ozon: null, wb: { price: 760, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=Flydigi+thumb+caps+blue' }, ali: { price: 540, url: 'https://aliexpress.com/wholesale?SearchText=Flydigi+thumb+caps+blue' } } }
      ]
    },
    {
      id: 'fps-tall-hybrid',
      category: 'sticks',
      title: 'Высокие гибридные стики FPS',
      compatibility: ['Vader 5S', 'Apex 4/5', 'ZD'],
      specs: [
        { k: 'Высота', v: '14 мм' },
        { k: 'Профиль', v: 'гибрид' },
        { k: 'Комплект', v: '2 шт' }
      ],
      useCase: 'Микро-доводки в CS2 и шутерах: длинный рычаг даёт точнее прицеливание.',
      verdict: 'Для шутеров — да, для гонок — нет: теряется ощущение центра. Брать под конкретную задачу.',
      variants: [
        { colorName: 'Графит', colorHex: '#475569', image: 'assets/img/accessories/fps-tall-hybrid-graphite.webp',
          prices: { ozon: { price: 1290, url: 'https://www.ozon.ru/search/?text=FPS+thumbsticks+tall' }, wb: { price: 1190, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=FPS+thumbsticks+tall' }, ali: { price: 890, url: 'https://aliexpress.com/wholesale?SearchText=FPS+thumbsticks+tall' } } },
        { colorName: 'Красный', colorHex: '#dc2626', image: 'assets/img/accessories/fps-tall-hybrid-red.webp',
          prices: { ozon: { price: 1350, url: 'https://www.ozon.ru/search/?text=FPS+thumbsticks+red' }, wb: { price: 1240, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=FPS+thumbsticks+red' }, ali: null } }
      ]
    },
    {
      id: 'elite-metal-sticks',
      category: 'sticks',
      title: 'Металлические стики для Xbox Elite',
      compatibility: ['Xbox Elite', 'Xbox Elite 2'],
      specs: [
        { k: 'Высота', v: '9 мм' },
        { k: 'Профиль', v: 'вогнутый / выпуклый' },
        { k: 'Материал', v: 'сталь, магнит' }
      ],
      useCase: 'Быстрая смена профиля под игру: выпуклые для руля, вогнутые для шутеров.',
      verdict: 'Магнитная посадка надёжна, вес чувствуется. Дороже пластика, но не стирается.',
      variants: [
        { colorName: 'Серебро', colorHex: '#cbd5e1', image: 'assets/img/accessories/elite-metal-sticks-silver.webp',
          prices: { ozon: { price: 2190, url: 'https://www.ozon.ru/search/?text=Xbox+Elite+metal+thumbsticks' }, wb: { price: 2090, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=Xbox+Elite+metal+thumbsticks' }, ali: { price: 1450, url: 'https://aliexpress.com/wholesale?SearchText=Xbox+Elite+metal+thumbsticks' } } },
        { colorName: 'Чёрный хром', colorHex: '#111827', image: 'assets/img/accessories/elite-metal-sticks-black.webp',
          prices: { ozon: { price: 2290, url: 'https://www.ozon.ru/search/?text=Xbox+Elite+metal+thumbsticks+black' }, wb: null, ali: { price: 1520, url: 'https://aliexpress.com/wholesale?SearchText=Xbox+Elite+metal+thumbsticks+black' } } },
        { colorName: 'Золото', colorHex: '#d4a017', image: 'assets/img/accessories/elite-metal-sticks-gold.webp',
          prices: { ozon: null, wb: null, ali: { price: 1690, url: 'https://aliexpress.com/wholesale?SearchText=Xbox+Elite+metal+thumbsticks+gold' } } }
      ]
    },
    {
      id: 'precision-rings',
      category: 'grips',
      title: 'Precision Rings — кольца-ограничители',
      compatibility: ['Xbox Elite', 'DualSense', 'Vader 5S'],
      specs: [
        { k: 'Ход стика', v: '−25%' },
        { k: 'Материал', v: 'силикон' },
        { k: 'Комплект', v: '2 шт' }
      ],
      useCase: 'Точная работа в Forza Horizon: меньше ход — меньше «перекручивания» руля.',
      verdict: 'Дешёвый способ сделать стик «жёстче» по ощущению. Ставится за секунду и снимается без следов.',
      variants: [
        { colorName: 'Чёрный', colorHex: '#1f2937', image: 'assets/img/accessories/precision-rings-black.webp',
          prices: { ozon: { price: 590, url: 'https://www.ozon.ru/search/?text=precision+rings+gamepad' }, wb: { price: 540, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=precision+rings+gamepad' }, ali: { price: 310, url: 'https://aliexpress.com/wholesale?SearchText=precision+rings+gamepad' } } },
        { colorName: 'Красный', colorHex: '#ef4444', image: 'assets/img/accessories/precision-rings-red.webp',
          prices: { ozon: { price: 610, url: 'https://www.ozon.ru/search/?text=precision+rings+gamepad+red' }, wb: { price: 560, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=precision+rings+gamepad+red' }, ali: { price: 330, url: 'https://aliexpress.com/wholesale?SearchText=precision+rings+gamepad+red' } } },
        { colorName: 'Небесно-голубой', colorHex: '#38bdf8', image: 'assets/img/accessories/precision-rings-blue.webp',
          prices: { ozon: null, wb: { price: 560, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=precision+rings+gamepad+blue' }, ali: { price: 330, url: 'https://aliexpress.com/wholesale?SearchText=precision+rings+gamepad+blue' } } }
      ]
    },
    {
      id: 'antislip-grips',
      category: 'grips',
      title: 'Противоскользящие грипсы',
      compatibility: ['Xbox Elite', 'DualSense', 'ZD', 'Vader 4 Pro'],
      specs: [
        { k: 'Материал', v: 'резина' },
        { k: 'Толщина', v: '1.2 мм' },
        { k: 'Комплект', v: '2 шт' }
      ],
      useCase: 'Долгие сессии с потными руками: хват не плывёт на гонках и в файтингах.',
      verdict: 'Заметный эффект на глянцевых корпусах, на матовых почти не нужны.',
      variants: [
        { colorName: 'Чёрный', colorHex: '#111827', image: 'assets/img/accessories/antislip-grips-black.webp',
          prices: { ozon: { price: 450, url: 'https://www.ozon.ru/search/?text=gamepad+grips' }, wb: { price: 420, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=gamepad+grips' }, ali: { price: 240, url: 'https://aliexpress.com/wholesale?SearchText=gamepad+grips' } } },
        { colorName: 'Прозрачный', colorHex: '#94a3b8', image: 'assets/img/accessories/antislip-grips-clear.webp',
          prices: { ozon: { price: 470, url: 'https://www.ozon.ru/search/?text=gamepad+grips+clear' }, wb: null, ali: { price: 260, url: 'https://aliexpress.com/wholesale?SearchText=gamepad+grips+clear' } } }
      ]
    },
    {
      id: 'magnetic-dock',
      category: 'docks',
      title: 'Магнитная док-станция',
      compatibility: ['DualSense', 'Xbox Elite 2'],
      specs: [
        { k: 'Вход', v: 'USB-C 5V' },
        { k: 'Крепление', v: 'магнит' },
        { k: 'Заряд', v: '~3 ч' }
      ],
      useCase: 'Геймпад всегда на столе и заряжен: поставил — зарядка пошла.',
      verdict: 'Магниты держат уверенно. Чехлы и накладки на корпусе могут мешать контактам — снимайте.',
      variants: [
        { colorName: 'Чёрный', colorHex: '#0f172a', image: 'assets/img/accessories/magnetic-dock-black.webp',
          prices: { ozon: { price: 3290, url: 'https://www.ozon.ru/search/?text=gamepad+magnetic+charging+dock' }, wb: { price: 3090, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=gamepad+magnetic+charging+dock' }, ali: { price: 2200, url: 'https://aliexpress.com/wholesale?SearchText=gamepad+magnetic+charging+dock' } } },
        { colorName: 'Белый', colorHex: '#f1f5f9', image: 'assets/img/accessories/magnetic-dock-white.webp',
          prices: { ozon: { price: 3390, url: 'https://www.ozon.ru/search/?text=gamepad+magnetic+charging+dock+white' }, wb: null, ali: null } }
      ]
    },
    {
      id: 'hard-case-eva',
      category: 'cases',
      title: 'Жёсткий кейс EVA',
      compatibility: ['Xbox Elite', 'DualSense', 'Vader 5S', 'Apex 4/5'],
      specs: [
        { k: 'Материал', v: 'EVA' },
        { k: 'Размер', v: '25×14×7 см' },
        { k: 'Карман', v: 'кабель + донгл' }
      ],
      useCase: 'Перевозка в рюкзаке на ЛАН и в поездки: стики и триггеры не мнутся.',
      verdict: 'Выдерживает давление. Крупные Flydigi с задними рычагами входят впритык — меряйте заранее.',
      variants: [
        { colorName: 'Чёрный', colorHex: '#1e293b', image: 'assets/img/accessories/hard-case-eva-black.webp',
          prices: { ozon: { price: 990, url: 'https://www.ozon.ru/search/?text=EVA+кейс+для+геймпада' }, wb: { price: 890, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=EVA+кейс+для+геймпада' }, ali: { price: 640, url: 'https://aliexpress.com/wholesale?SearchText=gamepad+EVA+case' } } },
        { colorName: 'Серый', colorHex: '#64748b', image: 'assets/img/accessories/hard-case-eva-gray.webp',
          prices: { ozon: { price: 1020, url: 'https://www.ozon.ru/search/?text=EVA+кейс+для+геймпада+серый' }, wb: { price: 920, url: 'https://www.wildberries.ru/catalog/0/search.aspx?search=EVA+кейс+для+геймпада+серый' }, ali: null } }
      ]
    }
  ]
};

// Декоративные блистеры с JDM-машинками 1:64 (не товары). Заполняют пустые ячейки стенда и боковые секции по кругу.
//   name, series        — название и серия на подложке
//   image               — машинка на прозрачном фоне (PNG/WebP) → assets/img/blisters/cars/<slug>.webp
//   cardBg              — готовая обложка блистера, портрет 2:3 → assets/img/blisters/covers/<slug>.webp (или свой путь, напр. 'images/bg/images5.jpg').
//                         Если cardBg загружен — это цельная обложка: машинка/image поверх неё не рисуются. Нет файла — fallback.
//   car, colorHex, colorName, livery, badge — необязательно: параметры процедурного fallback-блистера (когда image/cardBg ещё нет)
// Пустая строка в image/cardBg = файла пока нет (в консоли тихо, рисуется fallback). Чтобы подхватить файл, впишите путь.
var garageCarsData = [
  { name: 'Nissan Skyline GT-R (R34)', series: 'STREET TUNERS', car: 'r34', colorHex: '#1f5fe0', colorName: 'Bayside Blue', badge: 'JDM 1:64 — Декор мастерской', image: '', cardBg: 'images/bg/images5.jpg' },
  { name: 'Toyota Supra (A80)', series: 'JDM LEGENDS', car: 'supra', colorHex: '#f1f5f9', colorName: 'White Livery', livery: '#2563eb', badge: 'JDM 1:64 — Garage Collection', image: '', cardBg: '' },
  { name: 'Mazda RX-7 (FD3S)', series: 'STREET TUNERS', car: 'rx7', colorHex: '#dc2626', colorName: 'Vintage Red', badge: 'JDM 1:64 — Garage Collection', image: '', cardBg: '' },
  { name: 'Toyota Sprinter Trueno (AE86)', series: 'JDM LEGENDS', car: 'ae86', colorHex: '#e5e7eb', colorName: 'Panda White', livery: '#111827', badge: 'JDM 1:64 — Декор мастерской', image: '', cardBg: '' },
  { name: 'Nissan Silvia (S15)', series: 'STREET TUNERS', car: 's15', colorHex: '#f59e0b', colorName: 'Sunrise Orange', badge: 'JDM 1:64 — Garage Collection', image: '', cardBg: '' },
  { name: 'Honda NSX (NA1)', series: 'JDM LEGENDS', car: 'nsx', colorHex: '#facc15', colorName: 'Indy Yellow', badge: 'JDM 1:64 — Декор мастерской', image: '', cardBg: '' }
];
