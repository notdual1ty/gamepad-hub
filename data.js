// ===== ДАННЫЕ О ГЕЙМПАДАХ =====
const GAMEPADS = [
  {
    id:"flydigi-vader-4-pro", name:"Flydigi Vader 4 Pro", price:6500, purchaseDate:"сентябре 2026", usageMonths:2,
    genres:["shooter","racing","fighting","arcade"], isMicrosoftCertified:false, hasGyro:true, hasHallEffect:true,
    isWireless:true, isCrossPlatform:false,
    wiredLatencyMs:6.4, wirelessLatencyMs:7.6, pollingRateHz:1000, sourceLabel:"Gamepadla",
    description:"Геймпад с опросом 1000 Гц, стиками Холла с регулировкой натяжения 40–100 gf и триггерами 2-в-1 (линейные Холла или микропереключатели). Есть 4 задние кнопки плюс C/Z, гироскоп и аккумулятор на 800 мАч.",
    verdict:"Самый универсальный Flydigi за свои деньги: Холл, гироскоп и переключаемые триггеры. Триггеры 2-в-1 закрывают и гонки, и шутеры.",
    image:"images/flydigi-vader-4-pro.webp", fullReview:"reviews.html#flydigi-vader-4-pro",
    specLine:"HALL · 1000 Гц",
    specs: {
      sticks: "Холла, натяжение регулируется 40–100 gf",
      triggers: "2-в-1: линейные Холла или микропереключатели",
      connection: "Кабель 6.4 мс, донгл 2.4 ГГц 7.6 мс (кнопки), опрос 1000 Гц",
      battery: "Аккумулятор 800 мАч",
      weight: "—"
    },
    pros: ["Стики Холла с регулировкой усилия", "Триггеры 2-в-1: гонки и шутеры на одном геймпаде", "4 задние кнопки + C/Z", "Гироскоп"],
    cons: ["Стики реагируют медленнее кнопок", "Не имеет лицензии Xbox, на консолях не заведётся", "Аккумулятор всего 800 мАч", "Фирменный софт нужен для тонкой настройки"],
    fullVerdict:"Универсальный геймпад с Холлом, гироскопом и переключаемыми триггерами по цене ниже 7 000 ₽.",
    myReview:"Для гонок я ослабляю натяжение стиков и оставляю триггерам полный ход. В Forza так удобнее дозировать газ. Для быстрых нажатий переключаю курки на щелчок. По данным Gamepadla, по кабелю стики реагируют медленнее кнопок, и это стоит учитывать при выборе для шутеров.",
    firstSetup:"Попробуйте пройти один поворот с разным натяжением левого стика. Оставьте чувствительность в игре прежней и сравните, сколько раз приходится поправлять траекторию.",
    setupGuide: "forza-pad-setup",
    alternative:{"id":"flydigi-vader-5s","reason":"У 5S есть лицензия Xbox. Регулировка натяжения осталась, а гироскопа нет."},
    gamepadla: { pollingRate:1000, cableBtn:6.4, cableStick:16.2, dongleBtn:7.6, dongleStick:19.2, btBtn:null, btStick:null, url:"https://gamepadla.com/flydigi-vader-4-pro.html" },
    prices: {
      ozon: { price:6500, url:"https://www.ozon.ru/search/?text=Flydigi%20Vader%204%20Pro" },
      wb: { price:6300, url:"https://www.wildberries.ru/catalog/0/search.aspx?search=Flydigi%20Vader%204%20Pro" },
      aliexpress: { price:5400, url:"https://aliexpress.ru/wholesale?SearchText=Flydigi%20Vader%204%20Pro" }
    }
  },
  {
    id:"flydigi-vader-5s", name:"Flydigi Vader 5S", price:7900, purchaseDate:"октябре 2026", usageMonths:1,
    genres:["shooter","racing","fighting","arcade"], isMicrosoftCertified:true, hasGyro:false, hasHallEffect:true,
    isWireless:true, isCrossPlatform:true,
    wiredLatencyMs:3.5, wirelessLatencyMs:4.5, pollingRateHz:1000, sourceLabel:"Gamepadla (ориентир, серия 5S / 5S Pro)",
    description:"Серия Vader 5S для Xbox и ПК с официальной лицензией Xbox. Стики FORCEFLEX (Холл / TMR) с кольцами натяжения 40–100 gf, триггеры FORCESWITCH (клик 0.7 мм или аналог 9 мм), 6 доп. кнопок и 4 мотора вибрации.",
    verdict:"Лицензия Xbox и быстрые стики в одном корпусе. Брать, если нужен Xbox-совместимый геймпад с Холлом/TMR.",
    image:"images/flydigi-vader-5s.webp", fullReview:"reviews.html#flydigi-vader-5s",
    specLine:"XBOX LICENSED · HALL/TMR",
    specs: {
      sticks: "FORCEFLEX (Холл / TMR), кольца натяжения 40–100 gf",
      triggers: "FORCESWITCH: клик 0.7 мм или аналог 9 мм",
      connection: "Провод ~3.5 мс, донгл ~4.5 мс (у 5S Pro), до 1000 Гц на ПК",
      battery: "Встроенный аккумулятор",
      weight: "—"
    },
    pros: ["Официальная лицензия Xbox", "Стики Холл/TMR с кольцами натяжения", "Триггеры с переключением клик/аналог", "6 доп. кнопок: M1/M2, LM/RM, C/Z", "4 мотора вибрации"],
    cons: ["Цифры задержки у 5S и 5S Pro отличаются: смотрите свою модель", "Нет гироскопа", "Дороже Vader 4 Pro", "Беспроводной приёмник есть только у 5S Pro"],
    fullVerdict:"Лицензированный Xbox-геймпад с Холлом/TMR и переключаемыми триггерами.",
    myReview:"В Vader 5S мне нравится, что на Xbox можно настроить и усилие на стиках, и ход курков. На обычном контроллере Xbox мне не хватает именно этой свободы. Главное ограничение для меня — отсутствие гироскопа.",
    firstSetup:"Для гонок выберите аналоговый ход. Медленно нажмите правый курок и попробуйте удержать газ на четверти шкалы. В режиме щелчка плавно добавить газ не получится.",
    setupGuide: "forza-pad-setup",
    alternative:{"id":"flydigi-vader-4-pro","reason":"Для игры на ПК у 4 Pro есть гироскоп и беспроводной приёмник в комплекте."},
    gamepadla: { pollingRate:1000, cableBtn:3.5, cableStick:6.0, dongleBtn:4.5, dongleStick:6.0, btBtn:null, btStick:null, url:"https://gamepadla.com/" },
    prices: {
      ozon: { price:7900, url:"https://www.ozon.ru/search/?text=Flydigi%20Vader%205S" },
      wb: { price:7700, url:"https://www.wildberries.ru/catalog/0/search.aspx?search=Flydigi%20Vader%205S" },
      aliexpress: { price:6800, url:"https://aliexpress.ru/wholesale?SearchText=Flydigi%20Vader%205S" }
    }
  },
  {
    id:"flydigi-apex-4", name:"Flydigi Apex 4", price:10900, purchaseDate:"августе 2026", usageMonths:3,
    genres:["racing","shooter","arcade"], isMicrosoftCertified:false, hasGyro:true, hasHallEffect:true,
    isWireless:true, isCrossPlatform:false,
    wiredLatencyMs:7.0, wirelessLatencyMs:7.7, pollingRateHz:1000, sourceLabel:"Gamepadla",
    description:"Флагман с адаптивными силовыми триггерами (Force Feedback), цветным экраном, стиками Холла с натяжением 30–100 gf, 4 задними кнопками и гироскопом. Аккумулятор 1500 мАч, опрос 1000 Гц.",
    verdict:"Много функций и Force Feedback в триггерах: отлично для гонок и кинематографичных игр, для соревновательных шутеров есть варианты быстрее.",
    image:"images/flydigi-apex-4.webp", fullReview:"reviews.html#flydigi-apex-4",
    specLine:"FORCE FEEDBACK · HALL",
    specs: {
      sticks: "Холла, натяжение 30–100 gf",
      triggers: "Адаптивные силовые (Force Feedback)",
      connection: "Кабель 7.0 мс, донгл 7.7 мс, BT 22.4 мс (кнопки), опрос 1000 Гц",
      battery: "Аккумулятор 1500 мАч",
      weight: "—"
    },
    pros: ["Силовые триггеры Force Feedback", "Цветной экран для настроек", "Стики Холла с регулировкой натяжения", "4 задние кнопки, гироскоп", "Ёмкий аккумулятор 1500 мАч"],
    cons: ["Задержка стиков особенно заметна по Bluetooth", "Дорогой", "Нет лицензии Xbox"],
    fullVerdict:"Богатый на функции геймпад, но задержка стиков портит впечатление в динамичных играх.",
    myReview:"Больше всего в Apex 4 мне запомнилась отдача в курках. В гонках она добавляет ощущений, а настройки удобно менять на экране геймпада. В быстрых шутерах я замечаю запаздывание стиков. Для них я бы выбрал Apex 5 или G7 Pro.",
    firstSetup:"Включите силовую отдачу и несколько раз затормозите в одной точке трассы. Повторите с отключённой отдачей. Сравните, в каком режиме проще плавно отпускать тормоз перед поворотом.",
    setupGuide: "forza-pad-setup",
    alternative:{"id":"apex-5","reason":"У Apex 5 сохранились силовые курки, а стики по кабелю откликаются быстрее."},
    gamepadla: { pollingRate:1000, cableBtn:7.0, cableStick:42.8, dongleBtn:7.7, dongleStick:50.7, btBtn:22.4, btStick:73.5, url:"https://gamepadla.com/flydigi-apex-4.html" },
    prices: {
      ozon: { price:10900, url:"https://www.ozon.ru/search/?text=Flydigi%20Apex%204" },
      wb: { price:10500, url:"https://www.wildberries.ru/catalog/0/search.aspx?search=Flydigi%20Apex%204" },
      aliexpress: { price:9200, url:"https://aliexpress.ru/wholesale?SearchText=Flydigi%20Apex%204" }
    }
  },
  {
    id:"apex-5", name:"Flydigi Apex 5", price:13500, purchaseDate:"июле 2026", usageMonths:4,
    genres:["shooter","racing","arcade"], isMicrosoftCertified:false, hasGyro:false, hasHallEffect:true,
    isWireless:true, isCrossPlatform:false,
    wiredLatencyMs:3.0, wirelessLatencyMs:4.9, pollingRateHz:1000, sourceLabel:"Gamepadla",
    description:"NearLink 2.4 ГГц или кабель на 1000 Гц, стики Hall Effect 2.0 (30–100 gf), силовые триггеры Force Feedback и экран 150 FPS. Две фиксированные и две съёмные задние лепестка плюс 2 доп. бампера, аккумулятор 1500 мАч.",
    verdict:"Флагман Flydigi: отзывчивые стики Hall 2.0, силовые триггеры и NearLink. Дорого, но по ощущениям почти идеален.",
    image:"images/flydigi-apex-5.webp", fullReview:"gamepad-apex5.html",
    specLine:"NEARLINK · HALL 2.0",
    specs: {
      sticks: "Hall Effect 2.0, натяжение 30–100 gf",
      triggers: "Силовые Force Feedback",
      connection: "Кабель 3.0 мс, донгл 4.9 мс, BT 22.3 мс (кнопки), опрос 1000 Гц",
      battery: "Аккумулятор 1500 мАч",
      weight: "—"
    },
    pros: ["Подключение по NearLink", "Силовые триггеры Force Feedback", "Экран 150 FPS", "Лепестки: 2 фиксированных + 2 съёмных + 2 бампера", "Ёмкий аккумулятор"],
    cons: ["Высокая цена", "В режиме Bluetooth отклик медленнее, чем через NearLink", "Не имеет лицензии Xbox", "Фирменный софт обязателен для настройки"],
    fullVerdict:"Флагман Flydigi с лучшей задержкой стиков и Force Feedback в триггерах.",
    myReview:"Когда мне важен быстрый отклик, я выбираю Apex 5. Стик сразу реагирует на небольшие поправки, а в гонках мне нравится сопротивление курков. Для динамичных игр лучше подойдут кабель или NearLink. По Bluetooth задержка заметно выше.",
    firstSetup:"На длинной прямой слегка отклоните левый стик и верните его к центру. Если машина реагирует только после заметного движения, проверьте внутреннюю мёртвую зону в игре и в профиле геймпада.",
    setupGuide: "deadzones",
    alternative:{"id":"flydigi-apex-6","reason":"В Apex 6 появились стики TMR и гибридный режим курков."},
    gamepadla: { pollingRate:1000, cableBtn:3.0, cableStick:2.8, dongleBtn:4.9, dongleStick:5.5, btBtn:22.3, btStick:23.0, url:"https://gamepadla.com/flydigi-apex-5.html" },
    prices: {
      ozon: { price:13500, url:"https://www.ozon.ru/search/?text=Flydigi%20Apex%205" },
      wb: { price:13200, url:"https://www.wildberries.ru/catalog/0/search.aspx?search=Flydigi%20Apex%205" },
      aliexpress: { price:11500, url:"https://aliexpress.ru/wholesale?SearchText=Flydigi%20Apex%205" }
    }
  },
  {
    id:"flydigi-apex-6", name:"Flydigi Apex 6", price:15900, purchaseDate:"ноябре 2026", usageMonths:1,
    genres:["shooter","racing","fighting","arcade"], isMicrosoftCertified:false, hasGyro:false, hasHallEffect:true,
    isWireless:true, isCrossPlatform:false,
    wiredLatencyMs:3.0, wirelessLatencyMs:4.3, pollingRateHz:1000, sourceLabel:"Оценка по паспорту Flysync",
    description:"Самый новый флагман Flydigi: 1000 Гц Flysync, стики Alloy Joystick 3.0 на датчиках TMR (30–100 gf), триггеры VCM Force-Switching в 3 режимах, система X-Haptics, 6 доп. кнопок, экран 150 FPS и аккумулятор 1500 мАч.",
    verdict:"Самый технологичный в линейке: TMR-стики и триггеры в 3 режима. Берите, если нужен максимум и вас не пугает цена.",
    image:"images/flydigi-apex-6.webp", fullReview:"reviews.html#flydigi-apex-6",
    specLine:"TMR · FLYSYNC",
    specs: {
      sticks: "Alloy Joystick 3.0 на TMR, натяжение 30–100 gf",
      triggers: "VCM Force-Switching: клик 0.7 мм, адаптивный 9 мм, гибрид",
      connection: "Кабель ~3.0 мс, донгл ~4.3 мс (оценка по паспорту), 1000 Гц Flysync",
      battery: "Аккумулятор 1500 мАч",
      weight: "—"
    },
    pros: ["TMR-стики с регулировкой натяжения", "3 режима триггеров VCM Force-Switching", "X-Haptics: VCM + роторы", "6 доп. кнопок", "Экран 150 FPS"],
    cons: ["Дороже Apex 5", "Данные о задержке взяты из спецификации Flysync", "Нет лицензии Xbox", "Сложно настраивать: много режимов"],
    fullVerdict:"Новейший Flydigi с TMR и тройным режимом триггеров, но замеры пока оценочные.",
    myReview:"В Apex 6 меня больше всего заинтересовали стики TMR и три режима курков. Отдача X-Haptics ощущается богаче обычной вибрации. За это приходится доплачивать, и для большинства моих игр мне хватило бы Apex 5. Цифры задержки Flysync я беру из спецификации производителя.",
    firstSetup:"Для плавного газа начните с хода 9 мм. Затем попробуйте короткий щелчок на 0,7 мм в игре, где курок отвечает за одиночный выстрел. Сохраните режимы в разных профилях.",
    setupGuide: "steam-input",
    alternative:{"id":"apex-5","reason":"Если достаточно силовой отдачи без гибридного режима, сравните Apex 5 с NearLink."},
    gamepadla: { pollingRate:1000, cableBtn:3.0, cableStick:null, dongleBtn:4.3, dongleStick:null, btBtn:null, btStick:null, url:"https://gamepadla.com/" },
    prices: {
      ozon: { price:15900, url:"https://www.ozon.ru/search/?text=Flydigi%20Apex%206" },
      wb: { price:15500, url:"https://www.wildberries.ru/catalog/0/search.aspx?search=Flydigi%20Apex%206" },
      aliexpress: { price:13800, url:"https://aliexpress.ru/wholesale?SearchText=Flydigi%20Apex%206" }
    }
  },
  {
    id:"xbox-elite-2", name:"Xbox Elite Wireless Controller Series 2", price:16900, purchaseDate:"марте 2026", usageMonths:8,
    genres:["racing","shooter","fighting","arcade"], isMicrosoftCertified:true, hasGyro:false, hasHallEffect:false,
    isWireless:true, isCrossPlatform:true,
    wiredLatencyMs:7.9, wirelessLatencyMs:6.6, pollingRateHz:125, sourceLabel:"Gamepadla",
    description:"Премиальный геймпад Microsoft: потенциометры ALPS с регулировкой натяжения ключом, 3-позиционные ограничители триггеров, сменные стики и крестовина, 4 съёмных лепестка. До 40 часов автономности.",
    verdict:"Самый добротный и комфортный в руке. Потенциометры в такой цене — компромисс, но железо и эргономика на высоте.",
    image:"images/xbox-elite-2.webp", fullReview:"reviews.html#xbox-elite-2",
    specLine:"XBOX · ALPS · PRO",
    specs: {
      sticks: "Потенциометры ALPS, натяжение регулируется ключом, сменные",
      triggers: "3-позиционные ограничители хода",
      connection: "Кабель 7.9 мс, Xbox Wireless донгл 6.6 мс, BT 10.9 мс (кнопки)",
      battery: "До 40 часов от аккумулятора",
      weight: "—"
    },
    pros: ["Отличная сборка и эргономика", "Сменные стики, крестовина и 4 лепестка", "3-позиционные ограничители триггеров", "До 40 часов автономности", "Совместимость с Xbox и ПК"],
    cons: ["Очень дорогой", "Потенциометры ALPS: дрейф со временем возможен"],
    fullVerdict:"Эталонный по сборке и эргономике геймпад, но потенциометры за такую цену — спорно.",
    myReview:"Для долгих сессий в Forza это самый удобный геймпад в моей коллекции. Мне нравятся хват, задние лепестки и возможность менять насадки стиков. При такой цене я бы предпочёл другие датчики. Здесь по-прежнему стоят потенциометры ALPS.",
    firstSetup:"Назначьте повышение и понижение передачи на два задних лепестка. Начните только с этой пары, чтобы при сильном хвате случайно не нажимать соседние.",
    setupGuide: "steam-input",
    alternative:{"id":"gamesir-g7-pro","reason":"У G7 Pro стоят стики TMR. На Xbox он работает по кабелю."},
    gamepadla: { pollingRate:125, cableBtn:7.9, cableStick:13.2, dongleBtn:6.6, dongleStick:null, btBtn:10.9, btStick:null, url:"https://gamepadla.com/xbox-elite-series-2-controller.html" },
    prices: {
      ozon: { price:16900, url:"https://www.ozon.ru/search/?text=Xbox%20Elite%20Wireless%20Controller%20Series%202" },
      wb: { price:16500, url:"https://www.wildberries.ru/catalog/0/search.aspx?search=Xbox%20Elite%20Wireless%20Controller%20Series%202" },
      aliexpress: { price:14500, url:"https://aliexpress.ru/wholesale?SearchText=Xbox%20Elite%20Wireless%20Controller%20Series%202" }
    }
  },
  {
    id:"zd-ultimate-legend", name:"ZD Ultimate Legend", price:11500, purchaseDate:"сентябре 2026", usageMonths:2,
    genres:["shooter","fighting","arcade"], isMicrosoftCertified:false, hasGyro:true, hasHallEffect:true,
    isWireless:true, isCrossPlatform:false,
    wiredLatencyMs:1.0, wirelessLatencyMs:9.0, pollingRateHz:3000, sourceLabel:"Паспорт ZD (замер Gamepadla ожидается)",
    description:"Сверхвысокий опрос до 3000–8000 Гц по проводу и 900 Гц по 2.4 ГГц, модульные стики (Холл / TMR), переключаемые триггеры (линейные Холла / микропереключатели), 6 доп. кнопок, 6 вибромоторов и гироскоп. Аккумулятор 1500 мАч.",
    verdict:"Рекордный опрос по проводу и модульные стики. По донглу 2.4 ГГц тоже работает отлично.",
    image:"images/zd-ultimate-legend.webp", fullReview:"reviews.html#zd-ultimate-legend",
    specLine:"3000+ Гц · HALL/TMR",
    specs: {
      sticks: "Модульные, Холл или TMR",
      triggers: "Переключаемые: линейные Холла / микропереключатели",
      connection: "Кабель <1 мс (кнопки) / ~2 мс (стики), донгл <9 мс, опрос до 3000–8000 Гц по кабелю",
      battery: "Аккумулятор 1500 мАч",
      weight: "—"
    },
    pros: ["По кабелю частота опроса выше, чем по радиоканалу", "Модульные стики Холл/TMR", "6 вибромоторов, гироскоп", "6 доп. кнопок"],
    cons: ["Частота опроса указана производителем", "Нет лицензии Xbox", "Меньше документации и софта, чем у Flydigi"],
    fullVerdict:"Геймпад для тех, кто гонится за минимальной задержкой по проводу, но цифры пока по паспорту.",
    myReview:"Мне нравится, как Ultimate Legend лежит в руках. Главная причина выбрать его для меня — сменные модули стиков. В играх я не почувствовал заметной разницы с Apex 5, несмотря на высокую заявленную частоту опроса.",
    firstSetup:"После замены модуля проверьте, куда возвращается стик, если отпустить его из разных положений. Сравнивайте модули с одинаковыми настройками мёртвой зоны.",
    setupGuide: "stick-drift",
    alternative:{"id":"apex-5","reason":"У Apex 5 регулируется натяжение стиков. Менять модуль для этого не нужно."},
    gamepadla: { pollingRate:3000, cableBtn:1.0, cableStick:2.0, dongleBtn:9.0, dongleStick:null, btBtn:null, btStick:null, url:"https://gamepadla.com/" },
    prices: {
      ozon: { price:11500, url:"https://www.ozon.ru/search/?text=ZD%20Ultimate%20Legend" },
      wb: { price:11200, url:"https://www.wildberries.ru/catalog/0/search.aspx?search=ZD%20Ultimate%20Legend" },
      aliexpress: { price:9500, url:"https://aliexpress.ru/wholesale?SearchText=ZD%20Ultimate%20Legend" }
    }
  },
  {
    id:"gamesir-g7-pro", name:"GameSir G7 Pro", price:8500, purchaseDate:"апреле 2026", usageMonths:7,
    genres:["racing","shooter","fighting","arcade"], isMicrosoftCertified:true, hasGyro:true, hasHallEffect:true,
    isWireless:true, isCrossPlatform:true,
    wiredLatencyMs:2.4, wirelessLatencyMs:5.7, pollingRateHz:1000, sourceLabel:"Gamepadla",
    description:"Опрос 1000 Гц на ПК по кабелю и донглу 2.4 ГГц, лицензия Xbox (по проводу), стики Mag-Res TMR, триггеры Холла с механическими стопорами, оптические ABXY, гироскоп на ПК. В комплекте док-станция и аккумулятор 1200 мАч.",
    verdict:"Лучший баланс цены, функций и отзывчивости в моей коллекции. Док в комплекте — приятный бонус.",
    image:"images/gamesir-g7-pro.webp", fullReview:"reviews.html#gamesir-g7-pro",
    specLine:"TMR · XBOX LICENSED",
    specs: {
      sticks: "Mag-Res TMR",
      triggers: "Холла с механическими стопорами",
      connection: "Кабель 2.4 мс, донгл 5.7 мс, BT 5.4 мс (кнопки), опрос 1000 Гц",
      battery: "Аккумулятор 1200 мАч, док-станция в комплекте",
      weight: "—"
    },
    pros: ["TMR-стики и триггеры Холла", "Оптические ABXY", "Лицензия Xbox по проводу, гироскоп на ПК", "Док-станция в комплекте"],
    cons: ["Нет регулировки натяжения стиков как у Flydigi", "Дорогой по сравнению с обычным Xbox", "Лицензия Xbox только по проводу", "Фирменный софт GameSir обязателен для настроек"],
    fullVerdict:"Лучший баланс цены, задержки и функций: TMR, Холл, оптика и док в комплекте.",
    myReview:"G7 Pro я чаще других оставляю подключённым к ПК. В гонках мне удобны курки с механическими ограничителями, а после игры достаточно поставить геймпад на док. Для настройки нужен GameSir Nexus. На Xbox подключение только проводное.",
    firstSetup:"Снимите ограничитель с правого курка и проверьте в тестере, удаётся ли удержать половину газа. Верните ограничитель и сравните, сколько движения пальца остаётся для той же задачи.",
    setupGuide: "forza-pad-setup",
    alternative:{"id":"flydigi-vader-5s","reason":"У Vader 5S можно настроить натяжение стиков, которое у G7 Pro фиксировано."},
    gamepadla: { pollingRate:1000, cableBtn:2.4, cableStick:2.7, dongleBtn:5.7, dongleStick:5.8, btBtn:5.4, btStick:null, url:"https://gamepadla.com/gamesir-g7-pro.html" },
    prices: {
      ozon: { price:8500, url:"https://www.ozon.ru/search/?text=GameSir%20G7%20Pro" },
      wb: { price:8300, url:"https://www.wildberries.ru/catalog/0/search.aspx?search=GameSir%20G7%20Pro" },
      aliexpress: { price:7200, url:"https://aliexpress.ru/wholesale?SearchText=GameSir%20G7%20Pro" }
    }
  },
  {
    id:"dualsense", name:"Sony PlayStation 5 DualSense", price:7200, purchaseDate:"феврале 2026", usageMonths:9,
    genres:["arcade","racing"], isMicrosoftCertified:false, hasGyro:true, hasHallEffect:false,
    isWireless:true, isCrossPlatform:false,
    wiredLatencyMs:7.8, wirelessLatencyMs:9.0, pollingRateHz:250, sourceLabel:"Gamepadla",
    description:"Адаптивные триггеры и тактильная отдача Haptic Feedback, 6-осевой гироскоп, тачпад и потенциометры ALPS. Опрос 250 Гц, после разгона на ПК — до 1000 Гц. Аккумулятор 1560 мАч.",
    verdict:"Лучшие тактильные ощущения в классе, но на ПК без Steam Input раскрывается не полностью.",
    image:"images/dualsense.webp", fullReview:"reviews.html#dualsense",
    specLine:"HAPTICS · ADAPTIVE",
    specs: {
      sticks: "Потенциометры ALPS",
      triggers: "Адаптивные триггеры + Haptic Feedback",
      connection: "Кабель 7.8 мс, BT 9.0 мс (кнопки), опрос 250 Гц (до 1000 Гц после разгона на ПК)",
      battery: "Аккумулятор 1560 мАч",
      weight: "—"
    },
    pros: ["Тактильная отдача в играх с поддержкой DualSense", "Адаптивные триггеры", "6-осевой гироскоп и тачпад", "Ёмкий аккумулятор 1560 мАч", "Подключение без приёмника по Bluetooth"],
    cons: ["На ПК много функций работает только через Steam Input", "У потенциометров ALPS со временем возможен дрейф", "Нет донгла 2.4 ГГц, только BT и провод", "Нет лицензии Xbox"],
    fullVerdict:"Отличная отдача и гироскоп, но на ПК многое завязано на Steam Input.",
    myReview:"К DualSense я возвращаюсь из-за тактильной отдачи и адаптивных курков. В играх с их поддержкой ощущения совсем другие, чем на Xbox. На ПК больше времени уходит на настройку, особенно когда приходится подбирать профиль в Steam Input.",
    firstSetup:"В игре с поддержкой DualSense проверьте курки сначала по USB. Затем сравните с Bluetooth на той же сцене. Тестер показывает ход курка, а сопротивление проверяйте в самой игре.",
    setupGuide: "dualsense-wireless",
    alternative:{"id":"xbox-series-xs","reason":"Для ПК у Xbox Series есть штатная поддержка Windows, но нет адаптивных курков."},
    gamepadla: { pollingRate:250, cableBtn:7.8, cableStick:12.6, dongleBtn:null, dongleStick:null, btBtn:9.0, btStick:13.6, url:"https://gamepadla.com/sony-dualsense.html" },
    prices: {
      ozon: { price:7200, url:"https://www.ozon.ru/search/?text=Sony%20PlayStation%205%20DualSense" },
      wb: { price:7000, url:"https://www.wildberries.ru/catalog/0/search.aspx?search=Sony%20PlayStation%205%20DualSense" },
      aliexpress: { price:6400, url:"https://aliexpress.ru/wholesale?SearchText=Sony%20PlayStation%205%20DualSense" }
    }
  },
  {
    id:"xbox-one-1708", name:"Microsoft Xbox One Wireless Controller (Rev. 1708)", price:4800, purchaseDate:"январе 2026", usageMonths:10,
    genres:["racing","shooter","fighting","arcade"], isMicrosoftCertified:true, hasGyro:false, hasHallEffect:false,
    isWireless:true, isCrossPlatform:true,
    wiredLatencyMs:8.5, wirelessLatencyMs:7.5, pollingRateHz:125, sourceLabel:"Gamepadla (ориентир)",
    description:"Классический Xbox One геймпад: опрос 125 Гц, потенциометры ALPS, импульсные виброкурки. Подключение по Micro-USB, Bluetooth или Xbox Wireless донглу, питание от 2×AA.",
    verdict:"Старый добрый Xbox: дёшево и надёжно. Micro-USB и 125 Гц — цена возраста.",
    image:"images/xbox-one-1708.webp", fullReview:"reviews.html#xbox-one-1708",
    specLine:"XBOX ONE · 125 Гц",
    specs: {
      sticks: "Потенциометры ALPS",
      triggers: "Импульсные виброкурки",
      connection: "Кабель ~8.5 мс, Xbox Wireless ~7.5 мс, BT ~13.5 мс (кнопки), 125 Гц",
      battery: "2×AA",
      weight: "—"
    },
    pros: ["Поддержка Windows без дополнительного ПО", "Импульсные виброкурки", "Xbox Wireless и Bluetooth", "Элементы питания AA легко менять"],
    cons: ["Micro-USB вместо USB-C", "Потенциометры ALPS"],
    fullVerdict:"Дешёвый и проверенный геймпад. Устаревший разъём и 125 Гц — цена возраста.",
    myReview:"Xbox One 1708 я держу под рукой для игр с друзьями. Он подходит мне для гонок и платформеров, батарейки можно поменять за несколько секунд. Из неудобств — отдельный кабель Micro-USB. Для соревновательных шутеров мне хочется более быстрого отклика стиков.",
    firstSetup:"Если геймпад не определяется по кабелю, попробуйте Micro-USB с передачей данных. После подключения нажмите кнопку и проверьте в тестере оба стика и курки.",
    setupGuide: "check-new",
    alternative:{"id":"xbox-series-xs","reason":"Series перешёл на USB-C. Питание от двух AA сохранилось."},
    gamepadla: { pollingRate:125, cableBtn:8.5, cableStick:14.0, dongleBtn:7.5, dongleStick:null, btBtn:13.5, btStick:null, url:"https://gamepadla.com/" },
    prices: {
      ozon: { price:4800, url:"https://www.ozon.ru/search/?text=Xbox%20One%20Wireless%20Controller%201708" },
      wb: { price:4600, url:"https://www.wildberries.ru/catalog/0/search.aspx?search=Xbox%20One%20Wireless%20Controller%201708" },
      aliexpress: { price:4200, url:"https://aliexpress.ru/wholesale?SearchText=Xbox%20One%20Wireless%20Controller%201708" }
    }
  },
  {
    id:"xbox-series-xs", name:"Microsoft Xbox Wireless Controller (Series X|S)", price:5800, purchaseDate:"январе 2026", usageMonths:10,
    genres:["racing","shooter","fighting","arcade"], isMicrosoftCertified:true, hasGyro:false, hasHallEffect:false,
    isWireless:true, isCrossPlatform:true,
    wiredLatencyMs:8.0, wirelessLatencyMs:6.8, pollingRateHz:125, sourceLabel:"Gamepadla",
    description:"Актуальный геймпад Microsoft: гибридная крестовина, кнопка Share, импульсные триггеры, USB-C, Bluetooth LE и Xbox Wireless. Опрос 125 Гц, потенциометры ALPS, питание от 2×AA.",
    verdict:"Эталон совместимости: берёшь и играешь на ПК, Xbox, Android. Без изысков.",
    image:"images/xbox-series-xs.webp", fullReview:"reviews.html#xbox-series-xs",
    specLine:"XBOX · USB-C",
    specs: {
      sticks: "Потенциометры ALPS",
      triggers: "Импульсные виброкурки",
      connection: "Кабель ~8.0 мс, Xbox Wireless ~6.8 мс, BT ~11.5 мс (кнопки), 125 Гц",
      battery: "2×AA",
      weight: "—"
    },
    pros: ["USB-C, Bluetooth LE и Xbox Wireless", "Совместимость с Xbox и ПК", "Кнопка Share", "Импульсные триггеры"],
    cons: ["Потенциометры ALPS", "Нет гироскопа и задних кнопок"],
    fullVerdict:"Универсальный и недорогой геймпад. Без изысков, зато без проблем с совместимостью.",
    myReview:"На ПК я подключаю этот геймпад без дополнительной настройки. Мне больше нравится новая крестовина, чем у Xbox One, и пригодилась кнопка Share. Для игр, где важен быстрый отклик, я бы выбрал G7 Pro.",
    firstSetup:"Проведите пальцем по кругу на крестовине. Проверьте в тестере переходы между прямыми и диагональными направлениями, затем повторите привычную комбинацию в игре.",
    setupGuide: "check-new",
    alternative:{"id":"xbox-elite-2","reason":"У Elite есть задние лепестки и ограничители хода курков."},
    gamepadla: { pollingRate:125, cableBtn:8.0, cableStick:12.8, dongleBtn:6.8, dongleStick:null, btBtn:11.5, btStick:null, url:"https://gamepadla.com/xbox-series-x-s-controller.html" },
    prices: {
      ozon: { price:5800, url:"https://www.ozon.ru/search/?text=Xbox%20Wireless%20Controller%20Series%20X%7CS" },
      wb: { price:5600, url:"https://www.wildberries.ru/catalog/0/search.aspx?search=Xbox%20Wireless%20Controller%20Series%20X%7CS" },
      aliexpress: { price:5100, url:"https://aliexpress.ru/wholesale?SearchText=Xbox%20Wireless%20Controller%20Series%20X%7CS" }
    }
  }
];

window.GH_GAMEPADS = GAMEPADS;

// Shared by the homepage collection and the catalog.
const GAMEPAD_SHORT_NAMES = { dualsense: 'DualSense', 'xbox-elite-2': 'Elite Series 2', 'xbox-one-1708': 'Xbox One 1708', 'xbox-series-xs': 'Xbox Series X/S' };
const GAMEPAD_PASSPORTS = {
  'apex-5': ['Hall Effect 2.0', 'Силовая отдача|Force feedback', 'Кабель, NearLink, Bluetooth|Wired, NearLink, Bluetooth', '1000 Гц · кабель / NearLink|1000 Hz · wired / NearLink'],
  'flydigi-apex-4': ['Hall Effect', 'Адаптивные с отдачей|Adaptive force feedback', 'Кабель, 2,4 ГГц, Bluetooth|Wired, 2.4 GHz, Bluetooth'],
  'flydigi-apex-6': ['TMR', 'VCM Force-Switching', 'Кабель, Flysync|Wired, Flysync', '1000 Гц · Flysync|1000 Hz · Flysync'],
  'flydigi-vader-4-pro': ['Hall Effect', 'Холл / микропереключатели|Hall / microswitches', 'Кабель, 2,4 ГГц|Wired, 2.4 GHz'],
  'flydigi-vader-5s': ['FORCEFLEX · Hall / TMR', 'FORCESWITCH', 'Кабель|Wired', 'До 1000 Гц · ПК|Up to 1000 Hz · PC', 'Xbox'],
  'gamesir-g7-pro': ['Mag-Res TMR', 'Холл с ограничителями|Hall with stops', 'Кабель, 2,4 ГГц, Bluetooth|Wired, 2.4 GHz, Bluetooth', '', 'Xbox'],
  dualsense: ['ALPS · Potentiometer', 'Адаптивные|Adaptive', 'Кабель, Bluetooth|Wired, Bluetooth', '', 'PS5'],
  'xbox-elite-2': ['ALPS · Potentiometer', 'Три положения ограничителя|Three-position stops', 'Кабель, Xbox Wireless, Bluetooth|Wired, Xbox Wireless, Bluetooth', '', 'Xbox'],
  'xbox-one-1708': ['ALPS · Potentiometer', 'Импульсные|Impulse', 'Кабель, Xbox Wireless, Bluetooth|Wired, Xbox Wireless, Bluetooth', '', 'Xbox One'],
  'xbox-series-xs': ['ALPS · Potentiometer', 'Импульсные|Impulse', 'Кабель, Xbox Wireless, Bluetooth|Wired, Xbox Wireless, Bluetooth', '', 'Xbox Series X/S'],
  'zd-ultimate-legend': ['Сменные Hall / TMR|Interchangeable Hall / TMR', 'Холл / микропереключатели|Hall / microswitches', 'Кабель, донгл|Wired, dongle']
};

// ===== ЗАДЕРЖКИ (стиль Gamepadla) =====
// Источник правды для замеров — gamepadla-data.json (обновляется scripts/sync-gamepadla.js).
// Значения в GAMEPADS — фолбэк, если файл недоступен (например, страница открыта через file://).
// ===== ДОП. ДАННЫЕ ОБЗОРОВ: тип датчика, практический тег, ПО, расцветки, история цены =====
// Поля сливаются в объекты GAMEPADS ниже. Без них карточка работает как раньше (обратная совместимость).
//   sensor: 'Hall' | 'TMR' | 'Analog'      cardTag: практический тег вместо замеров задержки
//   software: { name, status: 'ok'|'warn'|'bad'|'none', note }
//   variants: [{ id, name, swatchColor, image, prices:{ozon,wb,aliexpress}, priceHistory }]  — image/prices/priceHistory необязательны
//   priceHistory: [{ m:'2026-07', v:цена }, ...] — по одной точке в месяц (до 6), порядок от старой к новой. Сейчас у каждой модели только текущая цена:
//   Историю показываем только с двух записей. У варианта может быть свой priceHistory.
var GAMEPAD_EXTRA = {
  "flydigi-vader-4-pro": {sensor:"Hall",cardTag:"Гироскоп",connectionInfo:"Кабель, донгл 2.4 ГГц",extraButtons:"4 задние + C/Z",software:{name:"Space Station 4",status:"warn",note:"Содержит баги: возможны сбросы профилей после обновлений. Для тонкой настройки нужен, но профили лучше сохранять в файл."},variants:[{id:"black",name:"Чёрный",swatchColor:"#1b1d22"},{id:"white",name:"Белый",swatchColor:"#e6e9ee"}],priceHistory:[{m:"2026-12",v:6500}]},
  "flydigi-vader-5s": {sensor:"Hall",cardTag:"Лицензия Xbox",connectionInfo:"Кабель, донгл 2.4 ГГц (у 5S Pro)",extraButtons:"6 доп.: M1/M2, LM/RM, C/Z",software:{name:"Space Station 4",status:"warn",note:"Содержит баги: возможны сбросы профилей после обновлений. Для тонкой настройки нужен, но профили лучше сохранять в файл."},priceHistory:[{m:"2026-12",v:7900}]},
  "flydigi-apex-4": {sensor:"Hall",cardTag:"Force Feedback",connectionInfo:"Кабель, донгл 2.4 ГГц, Bluetooth",extraButtons:"4 задние кнопки",software:{name:"Space Station 4",status:"warn",note:"Содержит баги: возможны сбросы профилей после обновлений. Для тонкой настройки нужен, но профили лучше сохранять в файл."},priceHistory:[{m:"2026-12",v:10900}]},
  "apex-5": {sensor:"Hall",cardTag:"Force Feedback",connectionInfo:"Кабель, NearLink 2.4 ГГц, Bluetooth",extraButtons:"2 фиксированных + 2 съёмных лепестка, 2 доп. бампера",software:{name:"Space Station 4",status:"warn",note:"Содержит баги: возможны сбросы профилей после обновлений. Для тонкой настройки нужен, но профили лучше сохранять в файл."},priceHistory:[{m:"2026-12",v:13500}]},
  "flydigi-apex-6": {sensor:"TMR",cardTag:"Триггеры в 3 режима",connectionInfo:"Кабель, Flysync 2.4 ГГц",software:{name:"Space Station 4",status:"warn",note:"Содержит баги: возможны сбросы профилей после обновлений. Для тонкой настройки нужен, но профили лучше сохранять в файл."},priceHistory:[{m:"2026-12",v:15900}]},
  "xbox-elite-2": {sensor:"Analog",cardTag:"Лепестки",connectionInfo:"Xbox Wireless, Bluetooth, USB-C",extraButtons:"4 съёмных лепестка",compat:"ПК, Xbox (лицензия)",software:{name:"Xbox Accessories",status:"ok",note:"Официальное приложение Microsoft: ремап, профили, чувствительность стиков и триггеров."},priceHistory:[{m:"2026-12",v:16900}]},
  "zd-ultimate-legend": {sensor:"Hall",cardTag:"Модульные стики",connectionInfo:"Кабель, донгл 2.4 ГГц",software:{name:"Фирменное ПО ZD",status:"warn",note:"Для тонкой настройки опроса и стиков нужен фирменный софт; версия зависит от ревизии геймпада."},priceHistory:[{m:"2026-12",v:11500}]},
  "gamesir-g7-pro": {sensor:"TMR",cardTag:"Лицензия Xbox",connectionInfo:"Кабель, донгл 2.4 ГГц, Bluetooth",software:{name:"GameSir Nexus",status:"ok",note:"Настройка кнопок, триггеров и профилей без заметных проблем."},priceHistory:[{m:"2026-12",v:8500}]},
  "dualsense": {sensor:"Analog",cardTag:"Адаптивные триггеры",connectionInfo:"Bluetooth, USB-C",compat:"PlayStation 5, ПК",software:{name:"Драйверы и ПО",status:"none",note:"Работает без драйверов; для ремапа на ПК — Steam Input."},variants:[{id:"white",name:"White",swatchColor:"#e8eaee"},{id:"midnight",name:"Midnight Black",swatchColor:"#1a1d22"},{id:"cosmic-red",name:"Cosmic Red",swatchColor:"#b3262e"}],priceHistory:[{m:"2026-12",v:7200}]},
  "xbox-one-1708": {sensor:"Analog",cardTag:"Bluetooth",connectionInfo:"Xbox Wireless, Bluetooth, Micro-USB",compat:"ПК, Xbox",software:{name:"Драйверы и ПО",status:"none",note:"Работает из коробки; ремап — через приложение Xbox Accessories."},variants:[{id:"black",name:"Чёрный",swatchColor:"#1b1d22"},{id:"white",name:"Белый",swatchColor:"#e6e9ee"}],priceHistory:[{m:"2026-12",v:4800}]},
  "xbox-series-xs": {sensor:"Analog",cardTag:"USB-C",connectionInfo:"Xbox Wireless, Bluetooth LE, USB-C",compat:"ПК, Xbox",software:{name:"Драйверы и ПО",status:"none",note:"Работает из коробки; ремап — через приложение Xbox Accessories."},variants:[{id:"carbon",name:"Carbon Black",swatchColor:"#1b1d22"},{id:"white",name:"Robot White",swatchColor:"#e8eaee"},{id:"blue",name:"Shock Blue",swatchColor:"#2a6fdb"}],priceHistory:[{m:"2026-12",v:5800}]}
};
(function() {
  for (var i = 0; i < GAMEPADS.length; i++) {
    var x = GAMEPAD_EXTRA[GAMEPADS[i].id];
    if (x) for (var k in x) if (x.hasOwnProperty(k)) GAMEPADS[i][k] = x[k];
  }
})();

var LATENCY_STATE = { source: 'data.js', updated: null, loaded: false };
var latencyListeners = [];

function numOrNull(v) { return typeof v === 'number' ? v : null; }

// Накладывает замеры из JSON на GAMEPADS; возвращает число обновлённых моделей
function applyLatencyData(json) {
  var n = 0;
  if (!json || !json.models) return n;
  GAMEPADS.forEach(function(g) {
    var m = json.models[g.id];
    if (!m) return;
    var l = g.gamepadla = g.gamepadla || {};
    ['pollingRate', 'cableBtn', 'cableStick', 'dongleBtn', 'dongleStick', 'btBtn', 'btStick'].forEach(function(k) {
      if (m[k] !== undefined || k === 'cableBtn' || k === 'cableStick') l[k] = numOrNull(m[k]);
    });
    if (m.url) l.url = m.url;
    l.verified = m.verified === true;
    if (typeof l.cableBtn === 'number') g.wiredLatencyMs = l.cableBtn;
    var wl = typeof l.dongleBtn === 'number' ? l.dongleBtn : l.btBtn;
    g.wirelessLatencyMs = typeof wl === 'number' ? wl : null;
    if (typeof l.pollingRate === 'number') g.pollingRateHz = l.pollingRate;
    g.sourceLabel = l.verified ? 'Gamepadla' : 'Gamepadla (оценка)';
    n++;
  });
  return n;
}

// Загрузка gamepadla-data.json (XHR, чтобы работать на ES5). cb(ok, errorText)
function loadLatencyData(cb, bust) {
  var xhr = new XMLHttpRequest();
  xhr.open('GET', 'gamepadla-data.json' + (bust ? '?t=' + Date.now() : ''), true);
  xhr.onreadystatechange = function() {
    if (xhr.readyState !== 4) return;
    var ok = false, err = '';
    if (xhr.status === 200 || (xhr.status === 0 && xhr.responseText)) {
      try {
        var json = JSON.parse(xhr.responseText);
        if (applyLatencyData(json)) {
          LATENCY_STATE.source = 'json';
          LATENCY_STATE.updated = json.updated || null;
          LATENCY_STATE.loaded = true;
          ok = true;
        } else err = 'в файле нет нужных моделей';
      } catch (e) { err = 'файл повреждён'; }
    } else err = 'файл недоступен (HTTP ' + xhr.status + ')';
    cb(ok, err);
  };
  try { xhr.send(); } catch (e) { cb(false, 'открыто без сервера'); }
}

function fmtUpdated(iso) {
  if (!iso) return '—';
  var d = new Date(iso);
  if (isNaN(d.getTime())) return '—';
  function p(n) { return n < 10 ? '0' + n : '' + n; }
  return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}

function hasLatency(g) { return typeof g.wiredLatencyMs === 'number'; }

function bestLatency(g) {
  var v = [g.wiredLatencyMs, g.wirelessLatencyMs].filter(function(x) { return typeof x === 'number'; });
  return v.length ? Math.min.apply(null, v) : Infinity;
}

function latencyLine(g) {
  if (!hasLatency(g)) return '';
  var s = 'Задержка: ' + g.wiredLatencyMs.toFixed(1) + ' мс';
  if (typeof g.wirelessLatencyMs === 'number') s += ' (BT/2.4G ' + g.wirelessLatencyMs.toFixed(1) + ' мс)';
  return s + ' · ' + g.pollingRateHz + ' Гц (' + g.sourceLabel + ')';
}

function updateLatencyStamp(msg) {
  var el = document.getElementById('latency-stamp');
  if (!el) return;
  var base = LATENCY_STATE.loaded
    ? 'Данные Gamepadla обновлены: <b>' + fmtUpdated(LATENCY_STATE.updated).split(' ')[0] + '</b>'
    : 'Показаны локальные данные Gamepadla';
  el.innerHTML = base + (msg ? ' · ' + msg : '');
}

function notifyLatencyChanged() {
  latencyListeners.forEach(function(fn) { fn(); });
  updateLatencyStamp();
  // A deep link may have opened the dialog before the local data arrived.
  var modal = document.getElementById('gamepad-modal');
  if (modal && modal.dataset.gid && modal.querySelector('.rv-panel[open]')) {
    var gamepad = getGamepadById(modal.dataset.gid);
    modal.querySelector('.rv-specs').innerHTML = specRows(gamepad);
    modal.querySelector('.rv-links').outerHTML = reviewLinks(gamepad);
  }
  if (typeof renderCatalog === 'function') renderCatalog();
}

// ===== КАТЕГОРИИ =====
const CATEGORIES = {
  all:         { label:"Все",                         filter:function(g){ return g.price > 0; } },
  budget:      { label:"До 6 000 ₽",                  filter:function(g){ var price = catalogPrice(g); return price > 0 && price <= 6000; } },
  shooter:     { label:"Для шутеров",                 filter:function(g){ return g.genres && g.genres.indexOf("shooter")!==-1; } },
  racing:      { label:"Для гонок",                   filter:function(g){ return g.genres && g.genres.indexOf("racing")!==-1; } },
  nofix:       { label:"Разные платформы",      filter:function(g){ return g.isCrossPlatform === true && g.price > 0; } },
  gyro:        { label:"С гироскопом",                filter:function(g){ return g.hasGyro === true; } },
  fighting:    { label:"Для файтингов",               filter:function(g){ return g.genres && g.genres.indexOf("fighting")!==-1; } },
  arcade:      { label:"Для аркад",                   filter:function(g){ return g.genres && g.genres.indexOf("arcade")!==-1; } },
  hall:        { label:"Стики Холла и TMR",           filter:function(g){ return g.price > 0 && g.hasHallEffect === true; } },
  highpoll:    { label:"Высокая частота опроса",      filter:function(g){ return g.price > 0 && g.pollingRateHz >= 1000; } },
  certified:   { label:"Сертификат Microsoft",        filter:function(g){ return g.isMicrosoftCertified === true; } }
};

// ===== SVG-PLACEHOLDER =====
var PLACEHOLDER_SVG = '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M6 9h12a4 4 0 014 4l-1 4a2 2 0 01-3.5 1L16 16H8l-1.5 2A2 2 0 013 17l-1-4a4 4 0 014-4z"/><circle cx="8.5" cy="12" r="1"/><circle cx="15.5" cy="12" r="1"/><path d="M7 14.5h3M7 13v3"/></svg>';

// Телеметрическая заглушка для геймпадов без фото
function renderTelemetryPlaceholder(g) {
  var tags = [];
  if (g.hasHallEffect) tags.push('HALL');
  if (g.hasGyro) tags.push('GYRO');
  if (g.isWireless) tags.push('WIRELESS');
  if (g.isMicrosoftCertified) tags.push('MS CERT');
  if (g.specLine) tags.unshift(g.specLine);
  var meta = tags.length ? tags.join(' · ') : 'NO IMAGE';
  return '<div class="telemetry-ph">'
    + '<span class="telemetry-ph-icon">' + PLACEHOLDER_SVG + '</span>'
    + '<span class="telemetry-ph-name">' + g.name + '</span>'
    + '<span class="telemetry-ph-spec">' + meta + '</span>'
    + '</div>';
}

// ===== СЛОВА ДЛЯ СЧЁТЧИКОВ =====
function wordForCount(n, one, few, many) {
  var mod10 = n % 10;
  var mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 19) return many;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}

// ===== МАГАЗИНЫ И ЗАДЕРЖКИ (Gamepadla) =====
var SHOPS = [
  { key: 'ozon', label: 'Ozon' },
  { key: 'wb', label: 'Wildberries' },
  { key: 'aliexpress', label: 'AliExpress' }
];

// Бейджи магазинов: фирменные цвета + буквенный знак
var SHOP_ICONS = {
  ozon: '<svg class="shop-ico" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#005BFF"/><circle cx="12" cy="12" r="5" fill="none" stroke="#fff" stroke-width="2.6"/></svg>',
  wb: '<svg class="shop-ico" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#CB11AB"/><path d="M4.5 8l2.8 8.5L12 10l4.7 6.5L19.5 8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  aliexpress: '<svg class="shop-ico" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#FF4747"/><path d="M12 5l6 13h-2.7l-1-2.4H9.7L8.7 18H6l6-13zm0 4.6L10.6 13.6h2.8L12 9.6z" fill="#fff"/></svg>'
};

function fmtMs(v) { return typeof v === 'number' ? v.toFixed(1) : '—'; }

function shopPrice(p) { return p && typeof p.price === 'number' && p.price > 0 ? '~' + p.price.toLocaleString('ru-RU') + ' ₽' : '—'; }

// Крупные плашки магазинов для модалки
function renderShopButtons(g) {
  if (!g.prices) return '';
  return SHOPS.map(function(sh) {
    var p = g.prices[sh.key];
    if (!p || !p.url) return '';
    return '<a class="shop-btn shop-' + sh.key + '" href="' + p.url + '" target="_blank" rel="noopener">' +
      SHOP_ICONS[sh.key] + '<span class="shop-name">' + sh.label + '</span><span class="shop-price">' + shopPrice(p) + '</span><span class="shop-go">↗</span></a>';
  }).join('');
}

// Монохромные иконки магазинов (цвет задаёт CSS: currentColor)
var MB_ICONS = {
  ozon: '<svg class="mb-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.2"><circle cx="12" cy="12" r="7.5"/></svg>',
  wb: '<svg class="mb-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><path d="M6.5 8.5l2.4 7 3.1-5.5 3.1 5.5 2.4-7"/></svg>',
  aliexpress: '<svg class="mb-ico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6.5a3 3 0 016 0V8"/></svg>'
};

// Строчные ссылки магазинов для футера модалки
function renderModalShops(g) {
  if (!g.prices) return '';
  return SHOPS.map(function(sh) {
    var p = g.prices[sh.key];
    if (!p || !p.url) return '';
    return '<a class="mb-link mb-' + sh.key + '" href="' + p.url + '" target="_blank" rel="noopener">' + (MB_ICONS[sh.key] || '') + '<span class="mb-name">' + sh.label + '</span> <span class="mb-price">' + shopPrice(p) + '</span> <span class="mb-go">↗</span></a>';
  }).join('');
}

// Компактная строка в карточке каталога (карточка — это <a>, поэтому без вложенных ссылок)
function renderCardPrices(g) {
  if (!g.prices || g.price === 0) return '';
  var items = SHOPS.map(function(sh) {
    var p = g.prices[sh.key];
    if (!p || !p.url) return '';
    return '<span class="cp-item" role="link" tabindex="0" data-href="' + p.url + '" onclick="return openShopLink(event, this)" onkeydown="if(event.keyCode===13)return openShopLink(event, this)">' +
      sh.label + ' <b>' + shopPrice(p) + '</b> ↗</span>';
  }).join('');
  return '<div class="card-prices" aria-label="Где купить">' + items + '</div>';
}

// Плашки магазинов в карточке каталога (карточка — <a>, поэтому span с data-href)
function renderCardShops(g) {
  if (!g.prices || g.price === 0) return '';
  var items = SHOPS.map(function(sh) {
    var p = g.prices[sh.key];
    if (!p || !p.url) return '';
    return '<span class="gc-shop gc-shop-' + sh.key + '" role="link" tabindex="0" data-href="' + p.url + '" onclick="return openShopLink(event, this)" onkeydown="if(event.keyCode===13)return openShopLink(event, this)">' +
      SHOP_ICONS[sh.key] + '<span class="gc-shop-name">' + sh.label + '</span><b class="gc-shop-price">' + shopPrice(p) + ' ↗</b></span>';
  }).join('');
  return items ? '<div class="gc-shops" aria-label="Где купить">' + items + '</div>' : '';
}

function openShopLink(e, el) {
  e.preventDefault();
  e.stopPropagation();
  window.open(el.getAttribute('data-href'), '_blank', 'noopener');
  return false;
}

// Телеметрическая таблица задержек
function renderModalLatency(g) {
  var l = g.gamepadla;
  if (!l) return '';
  var rows = [
    ['Отклик кнопок, мс', l.cableBtn, l.dongleBtn, l.btBtn],
    ['Отклик стиков, мс', l.cableStick, l.dongleStick, l.btStick]
  ];
  var body = rows.map(function(r) {
    return '<tr><th scope="row">' + r[0] + '</th><td>' + fmtMs(r[1]) + '</td><td>' + fmtMs(r[2]) + '</td><td>' + fmtMs(r[3]) + '</td></tr>';
  }).join('');
  return '<div class="modal-latency">' +
    '<h4>Задержки (Gamepadla)</h4>' +
    '<table class="mlat-table"><thead><tr><th></th><th>Кабель</th><th>Донгл 2.4 ГГц</th><th>Bluetooth</th></tr></thead><tbody>' + body + '</tbody></table>' +
    '<div class="mlat-foot"><span>Частота опроса: <b>' + (typeof l.pollingRate === 'number' ? l.pollingRate + ' Гц' : '—') + '</b></span>' +
    (l.url ? '<a href="' + l.url + '" target="_blank" rel="noopener">Источник: Gamepadla ↗</a>' : '') + '</div>' +
  '</div>';
}

// ===== РАСЦВЕТКИ, ЦЕНЫ, ПО, ГРАФИК =====
// Расцветки: если variants не заданы — одна базовая (обратная совместимость)
function getVariants(g) {
  if (g.variants && g.variants.length) return g.variants;
  return [{ id: 'base', name: 'Базовая', swatchColor: '#94A3B8', image: g.image, prices: g.prices }];
}
function variantImage(g, v) { return (v && v.image) || g.image || ''; }
function variantPrices(g, v) { return (v && v.prices) || g.prices || {}; }
function variantTitle(g, v, vs) { return g.name + (vs.length > 1 && v && v.name ? ' — ' + v.name : ''); }
function variantHistory(g, v) { return (v && v.priceHistory) || g.priceHistory || null; }
function minPriceOf(prices) {
  var m = 0;
  SHOPS.forEach(function(s) { var p = prices && prices[s.key]; if (p && typeof p.price === 'number' && p.price > 0 && (!m || p.price < m)) m = p.price; });
  return m;
}
function catalogPrice(g) {
  return getVariants(g).reduce(function(min, variant) {
    var price = minPriceOf(variantPrices(g, variant));
    return price && (!min || price < min) ? price : min;
  }, 0);
}
function fmtRub(n) { return Number(n).toLocaleString('ru-RU') + ' ₽'; }
function escAttr(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

var SW_STATUS = { ok: 'Стабильно', warn: 'Есть нюансы', bad: 'Проблемное ПО', none: 'Не требуется' };

// Бейджи в углу фото: максимум 2 (тип датчика + частота опроса); без цены — не выводим
function renderSpecBadges(g) {
  if (g.price === 0) return '';
  var b = [];
  b.push('<li title="Тип датчиков стиков">' + ((g.specLine || '').includes('HALL/TMR') ? 'Hall / TMR' : g.sensor || (g.hasHallEffect ? 'Hall' : 'Analog')) + '</li>');
  if (typeof g.pollingRateHz === 'number') b.push('<li title="Частота опроса">' + g.pollingRateHz + ' Гц</li>');
  else if (g.cardTag) b.push('<li>' + g.cardTag + '</li>');
  return '<ul class="gc-chips">' + b.slice(0, 2).join('') + '</ul>';
}

// Строка цены: «от ~N ₽» слева; справа — расцветки (hover/клик меняет фото) и индикатор ПО
function renderCardFoot(g) {
  if (g.price === 0) return '';
  var vs = getVariants(g), min = catalogPrice(g), dots = '';
  if (vs.length > 1) {
    dots = '<span class="gc-dots" role="group" aria-label="Расцветки">' + vs.map(function(v, k) {
      var img = variantImage(g, v);
      return '<i' + (k === 0 ? ' class="is-on"' : '') + (img ? ' data-img="' + escAttr(img) + '"' : '') + ' style="background:' + escAttr(v.swatchColor) + '" title="' + escAttr(v.name) + '"></i>';
    }).join('') + '</span>';
  }
  var s = g.software, sw = s && s.status && s.status !== 'none'
    ? '<span class="sw-mini sw-' + s.status + '" title="' + escAttr(s.name + ': ' + (s.note || SW_STATUS[s.status])) + '"><i></i>ПО</span>' : '';
  return '<div class="gc-foot"><span class="gc-from">' + (min ? 'от ~' + fmtRub(min) : 'цена уточняется') + '</span>' +
    (dots || sw ? '<span class="gc-aside">' + dots + sw + '</span>' : '') + '</div>';
}

// Таблица характеристик: пустые строки скрываются
function usbLatency(g, key) {
  var m = g.gamepadla;
  return m && m.verified && Number.isFinite(m[key]) ? fmtMs(m[key]) + ' мс' : '';
}

function comparisonRows(pads, en, differencesOnly) {
  const rows = [];
  function add(label, read) {
    const values = pads.map(read);
    if (values.some(Boolean) && (!differencesOnly || values[0] !== values[1])) {
      rows.push({label, values});
    }
  }
  add(en ? 'Catalog price from' : 'Цена в каталоге от', g => {
    const price = catalogPrice(g);
    return price ? fmtRub(price) : '';
  });
  add(en ? 'Sticks' : 'Стики', g => g.specs.sticks);
  add(en ? 'Triggers' : 'Триггеры', g => g.specs.triggers);
  add(en ? 'Connection' : 'Подключение', g => g.connectionInfo);
  add(en ? 'Gyro' : 'Гироскоп', g => g.hasGyro ? 'Есть' : 'Нет');
  add(en ? 'Xbox license' : 'Лицензия Xbox', g => g.isMicrosoftCertified ? 'Есть' : 'Нет');
  add(en ? 'Power' : 'Питание', g => g.specs.battery);
  add(en ? 'Button latency · USB' : 'Задержка кнопок · USB', g => usbLatency(g, 'cableBtn'));
  add(en ? 'Stick latency · USB' : 'Задержка стиков · USB', g => usbLatency(g, 'cableStick'));
  return rows;
}

function specRows(g) {
  var s = g.specs || {};
  var compat = g.compat || (g.isMicrosoftCertified ? 'ПК, Xbox (лицензия)' : 'ПК');
  var rows = [
    ['Стики', s.sticks], ['Триггеры', s.triggers], ['Кнопки / микропереключатели', g.buttonsInfo],
    ['Частота опроса', typeof g.pollingRateHz === 'number' ? g.pollingRateHz + ' Гц' : ''],
    ['Кнопки по USB · Gamepadla', usbLatency(g, 'cableBtn')],
    ['Стики по USB · Gamepadla', usbLatency(g, 'cableStick')],
    ['Подключение', g.connectionInfo], ['Доп. кнопки', g.extraButtons],
    ['Гироскоп', g.hasGyro ? 'Есть' : 'Нет'], ['Вес', s.weight], ['Батарея', s.battery], ['Совместимость', compat]
  ];
  return rows.filter(function(r) { return r[1] && r[1] !== '—'; }).map(function(r) {
    return '<div class="rv-row"><dt>' + escAttr(r[0]) + '</dt><dd>' + escAttr(r[1]) + '</dd></div>';
  }).join('');
}

function reviewPriceHistory(history) {
  var entries = (history || []).filter(function(p) {
    return p && /^\d{4}-(0[1-9]|1[0-2])$/.test(p.m) && Number.isFinite(p.v) && p.v > 0;
  });
  if (entries.length < 2) return '';
  return '<details class="rv-history"><summary>История цен</summary><ul>' +
    entries.map(function(p) {
      return '<li><time datetime="' + p.m + '">' + p.m + '</time><b>' + fmtRub(p.v) + '</b></li>';
    }).join('') + '</ul></details>';
}

// ===== РЕНДЕР КАРТОЧКИ =====
// Short editorial notes for the list. The full reviews remain in GAMEPADS.
const CATALOG_NOTES = {
  'flydigi-vader-4-pro': [
    'Для гонок оставьте полный ход курка. Для шутеров переключите его на короткий щелчок.',
    'Keep the full trigger travel for racing. Switch to a short click for shooters.'
  ],
  'flydigi-vader-5s': [
    'На Xbox подключается по кабелю. Если нужен гироскоп, он есть у Vader 4 Pro.',
    'Connects to Xbox by cable. If you need gyro controls, the Vader 4 Pro has them.'
  ],
  'flydigi-apex-4': [
    'Сопротивление курка помогает почувствовать торможение. Стики можно сделать туже.',
    'Trigger resistance gives braking a physical feel. You can also tighten the sticks.'
  ],
  'apex-5': [
    'Силовые курки остались, а стики быстрее реагируют на мелкие поправки рулём, чем у Apex 4.',
    'You still get force feedback in the triggers, with quicker stick response to small steering corrections than on the Apex 4.'
  ],
  'flydigi-apex-6': [
    'У курков три режима — щелчок на 0,7 мм, адаптивный ход на 9 мм и гибридный режим.',
    'Choose a 0.7 mm click, 9 mm of adaptive travel or a hybrid trigger mode.'
  ],
  'xbox-one-1708': [
    'Питается от двух батареек AA. Для игры по проводу понадобится кабель Micro-USB.',
    'Takes two AA batteries. For wired play, you’ll need a Micro-USB cable.'
  ],
  'xbox-series-xs': [
    'По сравнению с Xbox One изменились крестовина и разъём. Появилась кнопка Share.',
    'The Xbox One design gets a hybrid D-pad, a USB-C port and a Share button.'
  ],
  'xbox-elite-2': [
    'Назначьте переключение передач на задние лепестки, чтобы не снимать пальцы со стиков.',
    'Map gear shifts to the rear paddles to keep your thumbs on the sticks.'
  ],
  'zd-ultimate-legend': [
    'У этой модели можно менять сами модули стиков и выбирать между датчиками Холла и TMR.',
    'Swap entire stick modules to choose between Hall effect and TMR sensors.'
  ],
  'gamesir-g7-pro': [
    'Стики TMR, механические ограничители курков и док-станция в комплекте. Натяжение стиков фиксированное.',
    'TMR sticks, mechanical trigger stops and a charging dock. Stick tension is fixed.'
  ],
  dualsense: [
    'В играх с поддержкой DualSense курки меняют сопротивление. На ПК проверьте поддержку в самой игре.',
    'Trigger resistance changes in games with DualSense support. On PC, check support in each game.'
  ]
};

function renderCard(g) {
  var note = CATALOG_NOTES[g.id];
  var summary = note ? note[document.documentElement.lang === 'en' ? 1 : 0] : g.verdict;
  var isPlaceholder = g.price === 0;
  var hasReview = !isPlaceholder && g.fullReview;

  var media = '';
  if (g.image) {
    media = '<img src="' + g.image + '" alt="' + g.name + '" class="gamepad-image" loading="lazy" decoding="async">';
  } else {
    media = renderTelemetryPlaceholder(g);
  }

  var inner = '<div class="card-media">' + media + renderSpecBadges(g) + '</div>'
    + '<div class="card-info gc-body">'
    + renderCardFoot(g)
    + '<h3>' + g.name + '</h3>'
    + '<p class="gc-verdict">' + (isPlaceholder ? 'Данные не заполнены' : escAttr(summary)) + '</p>'
    + '</div>';

  var cardClass = 'gamepad-card';
  if (isPlaceholder) cardClass += ' placeholder';

  if (hasReview) {
    return '<a class="' + cardClass + '" href="' + g.fullReview + '" data-gamepad-id="' + g.id + '" onclick="return openGamepadModal(event, \'' + g.id + '\')">' + inner + '</a>';
  } else {
    return '<div class="' + cardClass + '" data-gamepad-id="' + g.id + '">' + inner + '</div>';
  }
}

// ===== РЕНДЕР СПИСКА =====
function renderGamepads(list, containerId) {
  containerId = containerId || 'gamepad-list';
  var container = document.getElementById(containerId);
  if (!container) { console.error('Не найден контейнер #' + containerId); return; }
  if (!list.length) {
    container.innerHTML = '<div class="empty-state"><p style="font-size:18px;margin-bottom:8px;">Ничего не найдено</p><p style="font-size:14px;">Измените запрос или сбросьте фильтр.</p></div>';
    return;
  }
  container.innerHTML = list.map(renderCard).join('');
  bindCardDots(container);
}

// Точки расцветок на карточке: hover/клик меняет фото, не открывая обзор (делегирование, один раз на контейнер)
function bindCardDots(container) {
  if (container._dotsBound) return;
  container._dotsBound = true;
  function pick(e) {
    var t = e.target;
    if (!t || !t.getAttribute || !t.getAttribute('data-img') || !t.closest) return false;
    var card = t.closest('.gamepad-card'), im = card && card.querySelector('img.gamepad-image');
    if (!im) return false;
    var src = t.getAttribute('data-img');
    if (im.getAttribute('src') !== src) im.setAttribute('src', src);
    var sibs = t.parentNode.children;
    for (var i = 0; i < sibs.length; i++) sibs[i].classList.toggle('is-on', sibs[i] === t);
    return true;
  }
  container.addEventListener('mouseover', pick);
  container.addEventListener('click', function(e) { if (pick(e)) { e.preventDefault(); e.stopPropagation(); } }, true);
}

// ===== ФИЛЬТРАЦИЯ =====
function filterGamepads(opts) {
  opts = opts || {};
  var q = (opts.q || '').toLowerCase().trim();
  var cat = opts.cat || '';
  var list = GAMEPADS.slice();
  if (Object.hasOwn(CATEGORIES, cat)) {
    list = list.filter(CATEGORIES[cat].filter);
  }
  if (q) {
    // поиск по задержке: «2 мс», «<3», «1000 гц»
    var num = parseFloat(q.replace(',', '.').replace(/[^0-9.]/g, ''));
    var lt = q.charAt(0) === '<';
    if (!isNaN(num) && (lt || /мс|ms|гц|hz/.test(q))) {
      var hz = /гц|hz/.test(q);
      return list.filter(function(g) {
        if (!hasLatency(g)) return false;
        return hz ? g.pollingRateHz >= num : bestLatency(g) <= num;
      });
    }
    // Mentioning another model in a comparison must not turn it into a name match.
    var named = GAMEPADS.find(function(g) {
      return [g.name, GAMEPAD_SHORT_NAMES[g.id], g.name.replace(/^Flydigi /, '')]
        .some(function(name) { return name && name.toLowerCase() === q; });
    });
    list = list.filter(function(g) {
      if (named) return g === named;
      return g.name.toLowerCase().indexOf(q) !== -1
        || (GAMEPAD_PASSPORTS[g.id] || []).some(function(spec) { return spec.toLowerCase().includes(q); })
        || (CATALOG_NOTES[g.id] || []).some(function(note) { return note.toLowerCase().includes(q); })
        || g.description.toLowerCase().indexOf(q) !== -1
        || g.verdict.toLowerCase().indexOf(q) !== -1;
    });
  }
  return list;
}

// ===== ОБНОВЛЕНИЕ СЧЁТЧИКОВ НА ГЛАВНОЙ =====
function updateCounters() {
  Object.keys(CATEGORIES).forEach(function(key) {
    var el = document.getElementById('count-' + key);
    if (el) {
      var count = GAMEPADS.filter(function(g) {
        return g.price > 0 && CATEGORIES[key].filter(g);
      }).length;
      el.textContent = count + ' ' + wordForCount(count, 'обзор', 'обзора', 'обзоров');
    }
  });
  var statG = document.getElementById('stat-gamepads');
  if (statG) statG.textContent = GAMEPADS.filter(function(g) { return g.price > 0; }).length;
  var statK = document.getElementById('stat-guides');
  if (statK && typeof GUIDES !== 'undefined') statK.textContent = GUIDES.length;
  var accEl = document.getElementById('count-accessories');
  if (accEl && typeof ACCESSORIES !== 'undefined') {
    var accN = ACCESSORIES.items.length;
    accEl.textContent = accN + ' ' + wordForCount(accN, 'позиция', 'позиции', 'позиций');
  }
}

// ===== ИНИЦИАЛИЗАЦИЯ =====
var catalogState = { q: '', cat: 'all' };

// A link with a preset query should open straight on the matching models.
function setCatalogLanding() {
  var reviews = document.getElementById('reviews');
  if (reviews) reviews.classList.toggle('from-query', !!catalogState.q || catalogState.cat !== 'all');
}

function renderCatalog() {
  if (!document.getElementById('gamepad-list')) return;
  var filtered = filterGamepads({ q: catalogState.q, cat: catalogState.cat }).filter(function(g) { return g.price > 0; });
  if (catalogState.sort === 'latency') filtered.sort(function(a, b) { return bestLatency(a) - bestLatency(b); });
  else if (catalogState.sort === 'polling') filtered.sort(function(a, b) { return (b.pollingRateHz || 0) - (a.pollingRateHz || 0); });
  renderGamepads(filtered, 'gamepad-list');

  var count = document.getElementById('catalog-count');
  if (count) count.textContent = filtered.length;
  var reset = document.getElementById('catalog-reset');
  if (reset) {
    reset.hidden = !(catalogState.q || catalogState.cat !== 'all' || catalogState.sort);
    if (reset.hidden) setCatalogLanding();
  }
  document.querySelectorAll('#reviews [data-filter]').forEach(function(t) {
    var pressed = t.dataset.filter === catalogState.cat;
    t.classList.toggle('active', pressed);
    t.setAttribute('aria-pressed', String(pressed));
  });
  var input = document.getElementById('catalog-search-input');
  if (input && input.value !== catalogState.q) input.value = catalogState.q;
}

// Вызывается вкладкой «Каталог обзоров»: opts = { q, cat }
window.setCatalogFilter = function(opts) {
  opts = opts || {};
  catalogState.q = opts.q || '';
  catalogState.cat = Object.hasOwn(CATEGORIES, opts.cat) ? opts.cat : 'all';
  setCatalogLanding();
  renderCatalog();
};

// Смена языка перезагружает страницу (js/i18n.js): фильтр, запрос и сортировка каталога переживают перезагрузку через sessionStorage.
window.addEventListener('gh:beforelang', function () {
  try { sessionStorage.setItem('gh_catalog', JSON.stringify({ q: catalogState.q, cat: catalogState.cat, sort: catalogState.sort || '' })); } catch (e) {}
});

function init() {
  var params = new URLSearchParams(window.location.search);
  catalogState.q = params.get('q') || '';
  catalogState.cat = params.get('cat') || 'all';
  var kept = null;
  try { kept = JSON.parse(sessionStorage.getItem('gh_catalog') || 'null'); sessionStorage.removeItem('gh_catalog'); } catch (e) { kept = null; }
  if (kept && !params.get('q') && !params.get('cat')) {
    catalogState.q = String(kept.q || '');
    catalogState.cat = kept.cat || 'all';
    if (kept.sort === 'latency' || kept.sort === 'polling') {
      catalogState.sort = kept.sort;
      var sortSel = document.getElementById('sort-select');
      if (sortSel) sortSel.value = kept.sort;
    }
  }
  if (!Object.hasOwn(CATEGORIES, catalogState.cat)) catalogState.cat = 'all';

  setCatalogLanding();
  renderCatalog();

  renderNews();
  // Подгружаем gamepadla-data.json; без сервера (file://) остаются значения из data.js
  loadLatencyData(function(ok) { if (ok) notifyLatencyChanged(); else updateLatencyStamp(); });
  var sortEl = document.getElementById('sort-select');
  if (sortEl) sortEl.addEventListener('change', function() { catalogState.sort = sortEl.value; renderCatalog(); });

  updateCounters();
  renderGuides();

  // Фильтры-теги каталога
  document.querySelectorAll('#reviews [data-filter]').forEach(function(tag) {
    tag.addEventListener('click', function() {
      catalogState.cat = tag.dataset.filter;
      renderCatalog();
    });
  });

  // Поиск (главная и каталог) -> экран каталога
  ['home-search', 'catalog-search'].forEach(function(id) {
    var form = document.getElementById(id);
    if (!form) return;
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      var q = form.querySelector('input').value;
      if (id === 'catalog-search') {
        catalogState.q = q.trim();
        renderCatalog();
        return;
      }
      if (typeof window.showTab === 'function') window.showTab('catalog', { q: q, cat: 'all' });
      else window.setCatalogFilter({ q: q });
    });
  });

  // Быстрые теги в hero -> каталог с фильтром
  document.querySelectorAll('.hero-tag[data-quick]').forEach(function(el) {
    el.addEventListener('click', function() {
      var cat = el.getAttribute('data-quick');
      if (typeof window.showTab === 'function') window.showTab('catalog', { cat: cat });
      else window.setCatalogFilter({ cat: cat });
    });
  });

  // Подборки из футера -> каталог с фильтром
  document.querySelectorAll('[data-footer-filter]').forEach(function(el) {
    el.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var cat = el.getAttribute('data-footer-filter');
      if (typeof window.showTab === 'function') window.showTab('catalog', { cat: cat });
      else window.setCatalogFilter({ cat: cat });
    });
  });

  // Карточки категорий на главной -> каталог с фильтром
  document.querySelectorAll('.cat[data-cat]').forEach(function(el) {
    el.addEventListener('click', function(e) {
      e.preventDefault();
      if (typeof window.showTab === 'function') window.showTab('catalog', { cat: el.getAttribute('data-cat') });
    });
  });
}

// ===== БАЗА ЗНАНИЙ: ШПАРГАЛКИ =====
const GUIDE_SOURCES = {
  api: { label: 'W3C · Gamepad API', url: 'https://www.w3.org/TR/gamepad/' },
  ps: { label: 'PlayStation · DualSense', url: 'https://www.playstation.com/en-us/support/hardware/pair-dualsense-controller-bluetooth/' },
  win: { label: 'Microsoft · Bluetooth', url: 'https://support.microsoft.com/en-us/windows/hardware/bluetooth/pair-a-bluetooth-device-in-windows' },
  bt: { label: 'Microsoft · Bluetooth в Windows', url: 'https://support.microsoft.com/en-us/windows/hardware/bluetooth/bluetooth-keeps-disconnecting-in-windows' },
  pot: { label: 'iFixit · DualSense', url: 'https://www.ifixit.com/News/48944/heres-why-ps5-joysticks-drift-and-why-theyll-only-get-worse' },
  hall: { label: 'Texas Instruments · Hall Effect', url: 'https://www.ti.com/document-viewer/lit/html/SBAA512B/GUID-DE91543C-830D-441F-827D-8CABEF54B837' },
  dead: { label: 'Microsoft · XInput', url: 'https://learn.microsoft.com/en-us/windows/win32/xinput/getting-started-with-xinput#dead-zone' },
  mode: { label: 'Microsoft · XInput / DirectInput', url: 'https://learn.microsoft.com/en-us/windows/win32/xinput/xinput-and-directinput' },
  care: { label: 'PlayStation · CFI-ZCT1W (PDF)', url: 'https://www.playstation.com/content/dam/global_pdc/en/corporate/support/manuals/accessories/ps5-accessories/dualsense-wireless-controller-cfi-zct1w/CFI-ZCT1W_PS5_Wireless%20Controller_Instruction_Manual%24en-gb.pdf' },
  steam: { label: 'Valve · Steam Input', url: 'https://partner.steamgames.com/doc/features/steam_controller/legacy_mode' },
  layer: { label: 'Valve · Action Set Layers', url: 'https://partner.steamgames.com/doc/features/steam_controller/action_set_layers' },
  rate: { label: 'Gamepadla · Vader 4 Pro', url: 'https://gamepadla.com/flydigi-vader-4-pro.html' },
  forza: { label: 'Forza Horizon 5 · настройки осей руля', url: 'https://support.forza.net/hc/en-us/articles/4409761195923-FH5-Wheel-Setup-and-Tuning' },
  xbox: { label: 'Xbox Wireless Controller', url: 'https://www.xbox.com/en-US/accessories/controllers/xbox-wireless-controller' },
  serial: { label: 'PlayStation · номер модели DualSense', url: 'https://www.playstation.com/en-us/support/hardware/find-dualsense-controller-serial-number/' }
};

var GUIDES = [
  { id: 'check-new', tag: 'Покупка', title: 'Как проверить новый геймпад при получении',
    summary: 'Кнопки, диагонали, возврат стиков и полный ход курков.',
    keywords: 'новый при получении тест проверка checklist',
    sources: ['api', 'dead'],
    body: '<p>Подключите один геймпад, выберите обычный профиль без турборежима и откройте тестер. Нажмите кнопку. Если индикаторы молчат, проверьте режим подключения и попробуйте кабель с передачей данных.</p><ol><li>Кнопки. Нажимайте по одной, затем удержите каждую. Индикатор должен гореть до отпускания. Повторите проверку, если он погас раньше.</li><li>Крестовина. Перекатите палец снизу вправо, затем снизу влево. При стандартной раскладке на диагонали загораются два соседних направления.</li><li>Стики. Опишите медленный круг каждым стиком. По очереди отпустите его сверху, снизу и с боков. Отметьте скачки и смещение, которое повторяется с одной стороны.</li><li>Курки. Включите полный аналоговый ход, если он доступен. Нажмите оба курка наполовину. Удерживая один, медленно отпустите другой. На раздельных шкалах должна измениться только одна.</li></ol><p>Если сбой повторяется в игре и тестере, снимите одним кадром руки и экран. Укажите профиль и подключение при обращении к продавцу. Вибрацию проверяйте отдельно в совместимой игре.</p>' },
  { id: 'dualsense-wireless', tag: 'Подключение', title: 'Как подключить DualSense к ПК по Bluetooth',
    summary: 'Сопряжение в Windows и проверка, если игра не видит контроллер.',
    sources: ['ps', 'win'],
    body: '<p>Для первой проверки закройте игру. Убедитесь, что на ПК есть Bluetooth и он включён. Отсоедините USB-кабель от геймпада.</p><ol><li>Если индикатор игрока горит, удерживайте PS, пока он не погаснет. Зажмите Create слева от сенсорной панели и, не отпуская её, удерживайте PS до мигания световой панели.</li><li>В Windows 11 откройте «Параметры» → «Bluetooth и устройства» → «Добавить устройство» → Bluetooth. Выберите появившийся контроллер.</li><li>Откройте тестер и нажмите кнопку. Если кнопки работают, запустите игру. Для игры в Steam без собственной поддержки DualSense попробуйте включить Steam Input в свойствах этой игры и перезапустить её.</li></ol><p>Кнопки работают, но тактильной отдачи нет? На ПК для неё нужны поддержка со стороны игры и USB. Проверьте ту же сцену по кабелю, прежде чем повторять сопряжение.</p>' },
  { id: 'hall-vs-pot', tag: 'Теория', title: 'Датчики Холла и потенциометры в стиках',
    summary: 'Что изнашивается в модуле и как проверить точность около центра.',
    keywords: 'Hall Effect потенциометр холл',
    sources: ['hall', 'pot'],
    body: '<p>У стика две отдельные задачи. Механизм возвращает рычаг к центру, а датчик сообщает его положение. Замена типа датчика решает только часть проблем.</p><ol><li>В потенциометре контакт движется по резистивной дорожке. Износ дорожки может проявиться как скачок в одном и том же месте хода.</li><li>Датчик Холла считывает магнитное поле без скользящего контакта. Пружина и шарниры остаются. Если рычаг останавливается сбоку, исправный датчик тоже покажет смещение.</li><li>Для сравнения двух моделей выберите обычные профили. В тестере медленно проведите стик через центр по горизонтали, затем по вертикали. Повторите в обратном направлении.</li></ol><p>Посмотрите, удаётся ли сделать маленькую поправку в обе стороны. Если точка сначала стоит, а затем прыгает, проверьте мёртвую зону профиля. По одной траектории нельзя определить тип или неисправность датчика.</p>' },
  { id: 'deadzones', tag: 'Настройка', title: 'Как настроить мёртвые зоны стиков в играх',
    summary: 'Камера ползёт в покое или прицел реагирует слишком поздно.',
    keywords: 'мертвая зона прицел dead zones aiming',
    sources: ['dead'],
    body: '<p>Внутренняя граница задаёт начало движения, внешняя задаёт точку полного отклонения. Сохраните исходные значения. Оставьте профиль геймпада и Steam Input без изменений, пока настраиваете игру.</p><ol><li>Встаньте перед неподвижной вертикальной линией, например краем двери. Отведите прицел в сторону, отпустите стик и уберите палец. Повторите с другой стороны.</li><li>Если прицел продолжает ползти, увеличьте внутреннюю зону на один шаг. Если он стоит, но мелкие движения теряются, уменьшите её на шаг. После каждой попытки повторяйте отпускание.</li><li>Внешнюю границу трогайте только при проблеме с полным ходом. По шкале игры проверьте, где достигается максимум. Он должен быть доступен без сильного давления на ободок. Сверьте направление регулировки с подсказкой игры.</li></ol><p>Для примера в демонстраторе выставьте границы 20% и 80%. При линейном отклике ввод 35% даст 25%. Это пример расчёта. Для игры оставьте минимальную устойчивую внутреннюю зону.</p>' },
  { id: 'xinput-dinput', tag: 'Подключение', title: 'XInput или DirectInput в Windows',
    summary: 'Как выбрать режим, если игра путает кнопки или объединяет курки.',
    sources: ['mode'],
    body: '<p>Проверьте в инструкции геймпада, есть ли выбор режима для ПК. На некоторых моделях он зависит от подключения. Запишите исходный режим и закройте игру.</p><ol><li>Если игра рассчитана на контроллер Xbox и доступен XInput, начните с него. Переподключите геймпад и запустите игру заново.</li><li>Назначьте газ и тормоз на разные курки. Нажмите каждый по отдельности, затем оба вместе. Когда игра читает XInput-устройство через DirectInput, курки могут оказаться противоположными направлениями одной оси.</li><li>Если старая игра предлагает ручную привязку осей DirectInput, попробуйте этот режим при наличии. Назначьте оси заново и сравните тот же манёвр.</li></ol><p>Оставьте режим, в котором игра различает нужные действия одновременно. При двойных нажатиях отдельно проверьте, не запущена ли ещё одна программа переназначения.</p>' },
  { id: 'battery-care', tag: 'Уход', title: 'Уход за DualSense и хранение между играми',
    summary: 'Как протирать стики и что проверить перед долгим хранением.',
    keywords: 'зарядка аккумулятор чистка батарея storage cleaning charge',
    sources: ['care'],
    body: '<p>Эти рекомендации относятся к DualSense CFI-ZCT1W. Для другой ревизии или другого покрытия сначала посмотрите раздел об уходе в её инструкции.</p><ol><li>Отключите контроллер и отсоедините кабель. Мягкой сухой тканью протрите корпус, кнопки и доступную поверхность шляпок стиков.</li><li>Для этой модели Sony исключает растворители и салфетки с химической пропиткой. Если после протирки поверхность остаётся липкой, проверьте, не повреждено ли само покрытие.</li><li>Уберите геймпад в сухое место вдали от солнца. Закрывая чехол, убедитесь, что крышка не прижимает стики. При длительном хранении Sony рекомендует полностью заряжать эту модель хотя бы раз в год.</li></ol><p>Если после чистки стик заедает или возвращается рывками, запишите, в каком направлении это происходит. Перед разборкой обратитесь в поддержку с номером модели и описанием проблемы.</p>' },
  { id: 'steam-input', tag: 'Настройка', title: 'Steam Input и двойные нажатия',
    summary: 'Одно нажатие перескакивает через два пункта меню. Где искать вторую команду?',
    keywords: 'раскладка переназначить remap layout binding',
    sources: ['steam', 'layer'],
    body: '<p>Выберите одно воспроизводимое действие, например переход вниз в меню. Подключите один геймпад. Сохраните текущую раскладку или сделайте снимки назначений.</p><ol><li>В библиотеке Steam откройте свойства игры и найдите раздел контроллера. Запомните текущую настройку Steam Input. Если игра сама поддерживает геймпад, отключите Steam Input только для неё и перезапустите игру.</li><li>Если ввод пропал, верните исходный режим. Если двойное нажатие исчезло, снова включите Steam Input и сравните с обычным шаблоном геймпада.</li><li>В раскладке проверьте проблемную кнопку. Оставьте одну команду на обычное нажатие. Проверьте повтор и действие при отпускании. Если сбой возникает только при прицеливании, проверьте назначения в слое раскладки, который включается при удержании курка.</li></ol><p>Сравните короткое нажатие и удержание. Если сбой остался даже с обычной раскладкой, временно закройте другие программы переназначения по одной. Верните настройки, которые ничего не изменили.</p>' },
  { id: 'bluetooth-fix', tag: 'Подключение', title: 'Bluetooth-геймпад теряет связь в Windows',
    summary: 'Как отличить разрыв связи от сбоя в одной игре или после сна.',
    keywords: 'отваливается пропадает обрыв разрыв отключается disconnect drops sleep сон',
    sources: ['bt', 'win'],
    body: '<p>В момент сбоя не выключайте геймпад. Откройте список устройств Bluetooth в Windows и проверьте, осталось ли подключение. Запись в списке сопряжённых устройств сама по себе связи не подтверждает.</p><ol><li>Откройте тестер, нажмите кнопку и пошевелите стиком. Если тестер реагирует, а игра молчит, перезапустите игру с уже подключённым геймпадом. Проверьте выбор устройства в игре.</li><li>Если связь пропадает и в Windows, зарядите геймпад или смените батарейки. Повторите проверку рядом с ПК. При повторном разрыве запустите диагностику Bluetooth в приложении «Получить помощь».</li><li>Если сбой возникает после сна, откройте свойства Bluetooth-адаптера в диспетчере устройств. При наличии вкладки управления питанием временно запретите отключение адаптера для экономии энергии. Повторите сон и пробуждение.</li></ol><p>Если это не помогло, верните исходный параметр. Перед повторным сопряжением проверьте, как включить его на вашей модели. Удалите из списка только этот геймпад и добавьте его заново.</p>' },
  { id: 'stick-drift', tag: 'Уход', title: 'Дрейф стиков или настройки игры',
    summary: 'Куда возвращается стик после отпускания и когда стоит обратиться в сервис.',
    keywords: 'уход в сторону снос смещение дрейфует drift',
    sources: ['dead', 'pot'],
    body: '<p>Уберите палец со стика. Если камера продолжает двигаться, запомните направление. Проверьте, включено ли управление гироскопом. На время проверки положите геймпад на стол и отключите гироскоп в игре.</p><ol><li>В тестере отклоните правый стик влево и отпустите. Дайте ему самому вернуться в центр. Повторите справа, сверху и снизу. Сравните несколько возвратов с каждой стороны.</li><li>Если точка каждый раз остаётся с одной стороны, повторите на обычном профиле и в другой игре. Если положение зависит от направления отпускания, запишите это на видео для поддержки.</li><li>Если проблема только в одной игре, поднимите внутреннюю мёртвую зону на шаг и повторите тест. Оцените, сохранились ли мелкие поправки прицела. Верните гироскоп в исходный режим.</li></ol><p>Стойкое смещение в нескольких играх или механическое заедание стоит показать сервису. Единого порога для замены модуля нет. Браузер показывает сигнал после обработки, по нему нельзя установить причину износа.</p>' },
  { id: 'latency-polling', tag: 'Теория', title: 'Задержка и частота опроса геймпада',
    summary: 'Почему 1000 Гц не гарантируют отклик за 1 мс.',
    keywords: 'лаг частота опроса polling rate latency input lag',
    sources: ['rate', 'api'],
    body: '<p>При равномерном опросе интервал в миллисекундах равен 1000, делённым на частоту в герцах. Для 125 Гц это 8 мс, для 1000 Гц — 1 мс. Это время между опросами.</p><ol><li>Для сравнения откройте таблицу Gamepadla по ссылке ниже. Выберите одну модель, один режим и один способ подключения. Проверьте, для какого действия приведён результат.</li><li>Сравнивайте кнопки с кнопками, стики со стиками. Если проверена только кнопка, задержка движения прицела остаётся неизвестной. Проверьте также метод и версию прошивки, если она указана.</li><li>Посмотрите на среднее время и разброс. Одинаковое среднее при разном разбросе означает, что стабильность отклика может различаться. Для сравнения кабеля и приёмника оставьте остальные условия одинаковыми.</li></ol><p>Тестер в браузере помогает проверить, доходит ли команда. По движению индикатора нельзя отделить задержку геймпада от обновления браузера и экрана.</p>' },
  { id: 'forza-pad-setup', tag: 'Настройка', title: 'Как настроить курки и руление в Forza',
    summary: 'Тест точности RT за пять нажатий. Настройка газа, тормоза и руления.',
    keywords: 'нажатия газ тормоз тест курков throttle test RT LT',
    sources: ['forza', 'dead'],
    body: '<p>Сфотографируйте исходные настройки. Возьмите одну машину и один участок дороги. Проверяйте по одному параметру. Названия осей могут различаться между Horizon и Motorsport.</p><ol><li>Сначала проверьте RT в тестере. Если шкала скачет от нуля к максимуму, проверьте, есть ли у курка цифровой режим или ограничитель. Выберите полный аналоговый ход. Добейтесь устойчивого промежуточного значения.</li><li>Газ. Если в тестере ход плавный, а игра рано показывает полный газ, найдите внешнюю границу оси ускорения (Acceleration Outside). Сдвиньте её на шаг и посмотрите, стал ли максимум наступать позже. Если раньше, вернитесь и попробуйте другую сторону.</li><li>Тормоз. Отпустите LT и проверьте шкалу тормоза. При остаточном вводе увеличьте внутреннюю зону торможения (Deceleration Inside) на шаг. Убедитесь, что лёгкое нажатие по-прежнему регистрируется.</li><li>Руление. Если первая поправка теряется, уменьшите внутреннюю зону руля (Steering Inside) на шаг. На прямой отпустите стик. Если остаётся ввод, верните старое значение.</li></ol><p>Повторите поворот с тем же режимом руления. Сравнивайте положение шкал, поскольку скорость машины зависит ещё и от передачи и сцепления. Ссылка Forza ниже объясняет названия осей на примере руля.</p>' },
  { id: 'wired-vs-wireless', tag: 'Покупка', title: 'Кабель, Bluetooth или USB-приёмник для ПК',
    summary: 'Что проверить в комплекте и какие функции сохранятся без провода.',
    keywords: 'донгл проводной беспроводной wireless dongle',
    sources: ['xbox', 'ps', 'rate'],
    body: '<p>Запишите, где будете играть и какая функция обязательна. Например, для игры с дивана важна связь на вашем расстоянии, а для конкретной игры на ПК может понадобиться тактильная отдача.</p><ol><li>Кабель. Проверьте поддержку передачи данных именно у контроллера и кабеля. Если хотите играть при разряженной батарее, уточните в инструкции, доступен ли проводной режим во время зарядки.</li><li>Bluetooth. Сверьте поддержку ПК для точной модели. Например, DualSense подключается к ПК по Bluetooth, но для тактильной отдачи в совместимых играх на ПК Sony указывает USB.</li><li>USB-приёмник. Проверьте артикул комплекта, наличие совместимого приёмника и свободный порт. Если планируете переходить между ПК и ноутбуком, уточните порядок смены устройства.</li></ol><p>Для выбора по задержке сравните результаты одной модели в нужных режимах. Если таких данных нет, оставьте этот пункт открытым. Тип подключения сам по себе не даёт разницу в миллисекундах.</p>' },
  { id: 'fake-check', tag: 'Покупка', title: 'Как проверить DualSense или Xbox перед покупкой',
    summary: 'Сверка модели и комплекта. Почему тестер не распознаёт подделку.',
    keywords: 'подделка оригинал номер серийный fake serial',
    sources: ['serial', 'xbox', 'api'],
    body: '<p>Попросите фото именно продаваемого экземпляра с обеих сторон и перечень комплекта. Сохраните описание товара. Отдельно запишите, что продавец обещает по подключению и функциям.</p><ol><li>Для DualSense сверьте номер модели на задней стороне с заявленной версией. Серийный номер можно посмотреть и в настройках подключённой консоли PS5. Полный номер не публикуйте.</li><li>Для Xbox уточните поколение. Сравните разъём, крестовину и расположение кнопок с описанием именно этой версии. На странице Xbox по ссылке ниже показана современная модель. У старой ревизии детали могут отличаться.</li><li>Если устройство можно проверить, подключите его заявленным способом. В тестере проверьте кнопки и оси. Отдельно проверьте обещанные функции в игре, которая их поддерживает.</li></ol><p>Имя в браузере, число осей, вес и даже совпавшая маркировка не доказывают подлинность. Если модель или комплект расходятся с описанием, попросите продавца объяснить расхождение до оплаты.</p>' }
];

// ===== НОВОСТИ =====
var NEWS = [
  { id: 'tmr-sticks', url: 'https://www.reddit.com/r/Controller/', tag: 'NEWS // ИНДУСТРИЯ', date: '18 ноября 2026', title: 'Новые модели переходят на TMR-стики вместо обычного Холла',
    summary: 'Туннельный магниторезистор обещает меньший расход энергии и более чистый сигнал у центра.',
    body: '<p>Производители всё чаще заменяют датчики Холла на TMR (туннельное магнитное сопротивление) в стиках новых геймпадов.</p><ul><li>Меньшее энергопотребление — геймпад дольше держит заряд.</li><li>Более высокая точность и стабильность около центра.</li><li>Износа, как у потенциометров, нет — дрейф по-прежнему не страшен.</li></ul><p>Пока такие модели дороже, но разница в цене постепенно сокращается. Мы возьмём первые TMR-геймпады на длительный тест.</p>' },
  { id: 'steam-gyro', url: 'https://store.steampowered.com/news/', tag: 'ОБНОВЛЕНИЯ', date: '12 ноября 2026', title: 'Steam Input: улучшенная поддержка гироскопа на ПК',
    summary: 'Обновление клиента Steam добавило более гибкую калибровку и режимы гироприцеливания.',
    body: '<p>В свежем обновлении Steam Input появились улучшенная калибровка гироскопа и новые режимы его работы.</p><ul><li>Отдельная чувствительность по осям и сглаживание дрожания.</li><li>Включение гиро по касанию стика или по удержанию кнопки.</li><li>Лучшая работа с DualSense и другими геймпадами с гироскопом.</li></ul><p>Особенно заметно улучшение в шутерах, где гироскоп помогает точной доводке прицела.</p>' },
  { id: 'dongle-1000', url: 'https://www.reddit.com/r/Controller/top/?t=month', tag: 'NEWS // ИНДУСТРИЯ', date: '5 ноября 2026', title: 'Выходят беспроводные донглы с частотой опроса 1000 Гц',
    summary: 'Задержка по радиоканалу 2.4 ГГц приближается к проводному подключению.',
    body: '<p>Новые донглы 2.4 ГГц поддерживают опрос на 1000 Гц, что уменьшает задержку до значений, близких к USB-кабелю.</p><ul><li>Заметный выигрыш в файтингах и шутерах.</li><li>Bluetooth по-прежнему ограничен по частоте опроса.</li><li>Донгл обычно идёт в комплекте или продаётся отдельно.</li></ul>' },
  { id: 'xbox-dualsense', url: 'https://news.xbox.com/', tag: 'ОБНОВЛЕНИЯ', date: '29 октября 2026', title: 'Сравнение ревизий Xbox и DualSense',
    summary: 'Что изменилось в последних партиях контроллеров Microsoft и Sony.',
    body: '<p>Мы сравнили последние ревизии Xbox Wireless Controller и Sony DualSense.</p><ul><li>Xbox: обновлённые триггеры и улучшенное Bluetooth-соединение.</li><li>DualSense: доработанные стики и более ёмкая батарея в новых партиях.</li><li>Совместимость с ПК у обоих осталась на высоком уровне.</li></ul><p>Подробности по каждому — в разделе «Каталог обзоров».</p>' },
  { id: 'drift-tips', url: 'https://www.reddit.com/r/Controller/', tag: 'ГАЙДЫ', date: '20 октября 2026', title: 'Как проверить стик на дрейф за минуту',
    summary: 'Простой тест в браузере поможет понять, пора ли менять стики или всё дело в мёртвой зоне.',
    body: '<p>Откройте онлайн-тестер на сайте и проверьте отклонение стиков в покое.</p>' },
];

var NEWS_SOURCES = [
  { label: 'REDDIT // R/CONTROLLER', url: 'https://www.reddit.com/r/Controller/top/.rss?t=week', filter: false },
  { label: 'STEAM NEWS', url: 'https://store.steampowered.com/feeds/news.xml', filter: true }
];
var NEWS_KEYWORDS = /gamepad|controller|dualsense|xbox|8bitdo|flydigi|геймпад|контроллер/i;
var NEWS_CACHE_KEY = 'gh_news_v1';
var NEWS_TTL = 6 * 60 * 60 * 1000;

function escNews(s) {
  return String(s).replace(/[&<>"']/g, function(c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function stripNews(html, max) {
  var d = document.createElement('div');
  d.innerHTML = html || '';
  var t = (d.textContent || '').replace(/\s+/g, ' ').trim();
  t = t.replace(/\[(link|comments)\]|submitted by\s+\/u\/\S+/gi, '').trim();
  return t.length > max ? t.slice(0, max - 1).replace(/\s+\S*$/, '') + '…' : t;
}

function fmtNewsDate(ts) {
  return new Date(ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

function fetchNewsSource(src) {
  var api = 'https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(src.url);
  return fetch(api).then(function(r) { return r.json(); }).then(function(j) {
    if (!j || j.status !== 'ok') throw new Error('rss');
    return j.items.map(function(it) {
      var ts = Date.parse(String(it.pubDate).replace(' ', 'T') + 'Z');
      return {
        source: src.label,
        ts: isNaN(ts) ? Date.now() : ts,
        title: stripNews(it.title, 140),
        summary: stripNews(it.description || it.content, 120),
        link: it.link
      };
    }).filter(function(n) {
      return n.link && n.title && (!src.filter || NEWS_KEYWORDS.test(n.title + ' ' + n.summary));
    });
  });
}

function loadLiveNews() {
  try {
    var c = JSON.parse(localStorage.getItem(NEWS_CACHE_KEY) || 'null');
    if (c && c.items && c.items.length && Date.now() - c.time < NEWS_TTL) return Promise.resolve(c.items);
  } catch (e) {}
  return Promise.all(NEWS_SOURCES.map(function(s) {
    return fetchNewsSource(s).catch(function() { return []; });
  })).then(function(res) {
    var items = [].concat.apply([], res).sort(function(a, b) { return b.ts - a.ts; }).slice(0, 5);
    if (!items.length) throw new Error('empty');
    try { localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify({ time: Date.now(), items: items })); } catch (e) {}
    return items;
  });
}

function newsCardHtml(n, i) {
  var feat = i === 0;
  return '<article class="news-card">' +
    '<div class="news-meta"><span class="news-tag">' + escNews(n.source) + '</span><span class="news-date">' + escNews(n.dateText) + '</span></div>' +
    '<h3>' + escNews(n.title) + '</h3>' +
    '<p>' + escNews(n.summary) + '</p>' +
    '<a href="' + escNews(n.link) + '" class="review-link" target="_blank" rel="noopener">Открыть источник ↗</a>' +
    '</article>';
}

function fallbackNewsItems() {
  return NEWS.map(function(n) {
    return { source: n.tag, dateText: n.date, title: n.title, summary: n.summary, link: n.url };
  });
}

function renderNewsFallback(box) {
  box.innerHTML = fallbackNewsItems().slice(0, 4).map(newsCardHtml).join('');
}

function renderNews() {
  var box = document.getElementById('news-list');
  if (!box) return;
  var sk = '';
  for (var i = 0; i < 4; i++) {
    sk += '<article class="news-card news-skeleton"><span class="sk sk-s"></span><span class="sk sk-t"></span><span class="sk sk-t"></span><span class="sk sk-p"></span><span class="sk sk-p"></span></article>';
  }
  box.innerHTML = sk;
  loadLiveNews().then(function(items) {
    var cards = items.filter(function(n) { return /^https?:\/\//i.test(n.link); }).map(function(n) {
      return { source: n.source, dateText: fmtNewsDate(n.ts), title: n.title, summary: n.summary, link: n.link };
    });
    // добираем резервными новостями до 4 карточек, чтобы сетка была заполнена
    var fb = fallbackNewsItems();
    for (var k = 0; cards.length < 4 && k < fb.length; k++) cards.push(fb[k]);
    box.innerHTML = cards.slice(0, 4).map(newsCardHtml).join('');
  }).catch(function() { renderNewsFallback(box); });
}

function openNewsModal(e, id) {
  e.preventDefault();
  var n = NEWS.filter(function(x) { return x.id === id; })[0];
  if (!n) return false;
  var modal = document.getElementById('gamepad-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'gamepad-modal';
    modal.className = 'gamepad-modal';
    document.body.appendChild(modal);
  }
  modal.innerHTML = '<div class="modal-overlay" onclick="closeGamepadModal()">' +
    '<div class="modal-content modal-guide" onclick="event.stopPropagation()">' +
      '<button class="modal-close" onclick="closeGamepadModal()" aria-label="Закрыть">✕</button>' +
      '<div class="modal-body modal-body-single">' +
        '<div class="modal-right">' +
          '<h2>' + n.title + '</h2>' +
          '<p class="modal-meta">' + n.tag + ' · ' + n.date + '</p>' +
          '<div class="guide-text">' + n.body + '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>';
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
  return false;
}

// The diagram is aligned with the 800 × 500 controller image.
const GUIDE_CHECKS = [
  {
    label: 'Стики', aliases: 'дрейф дрифт drift sticks camera', guide: 'stick-drift', position: 'right-bottom', line: '391,215 492,368 644,368',
    issue: 'Камера движется сама',
    action: 'Отпустите правый стик по очереди из четырёх крайних положений. В тестере посмотрите, куда возвращается точка.',
    next: 'Если точка каждый раз смещается в одну сторону, проверьте, повторяется ли движение в другой игре.'
  },
  {
    label: 'Курки', aliases: 'триггеры газ triggers throttle RT LT', guide: 'forza-pad-setup', position: 'left-top', line: '296,75 229,75 193,113 157,113',
    issue: 'Газ сразу на максимуме',
    action: 'Медленно нажмите RT до середины хода. Если шкала заполнилась сразу, проверьте, есть ли у курка цифровой режим или ограничитель. Для плавного газа выберите полный аналоговый ход.',
    next: 'Если в тестере ход плавный, проверьте внешнюю мёртвую зону ускорения в игре.'
  },
  {
    label: 'Крестовина', aliases: 'd-pad dpad diagonal', guide: 'check-new', position: 'left-bottom', line: '277,225 172,368 157,368',
    issue: 'Не срабатывает диагональ',
    action: 'Проведите пальцем от нижнего направления к правому. При стандартной раскладке в промежуточной точке загораются оба индикатора.',
    next: 'Повторите влево. Если обе диагонали видны в тестере, проверьте последовательность нажатий в тренировочном режиме игры.'
  },
  {
    label: 'Кнопки', aliases: 'двойное нажатие buttons double input', guide: 'steam-input', position: 'right-top', line: '523,147 584,113 644,113',
    issue: 'Одно нажатие, два действия',
    action: 'Нажмите кнопку один раз и отпустите. Если в тестере всё в порядке, верните исходную раскладку в игре и повторите нажатие.',
    next: 'Проверьте, не назначена ли одна команда одновременно в Steam Input и в программе геймпада.'
  }
];

function guideWords(text) {
  return text.toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim();
}

function guideMatches(guide, text, query, tag) {
  if (tag && guide.tag !== tag) return false;
  const terms = guideWords(query);
  if (!terms) return true;
  const check = GUIDE_CHECKS.find(item => item.guide === guide.id);
  const words = guideWords([guide.id, guide.tag, guide.title, guide.summary, text,
    guide.keywords,
    check?.label, check?.issue, check?.aliases].join(' '));
  return terms.split(' ').every(term => words.includes(term));
}

function renderGuides() {
  const box = document.getElementById('kb-grid');
  if (!box) return;
  const search = document.getElementById('kb-search');
  const topics = document.getElementById('kb-chips');
  const reset = document.getElementById('kb-reset');
  const explorer = document.getElementById('kb-explorer');
  let tag = '';
  const profiles = typeof GHThrottle !== 'undefined' && GHThrottle.profiles(FORZA_HALL);
  let selected = profiles ? GUIDE_CHECKS.findIndex(check => check.guide === 'forza-pad-setup') : 0;

  // Keep the same title, topic and summary nodes as the site translator switches languages.
  const entries = GUIDES.map(guide => {
    const link = document.createElement('a');
    link.id = 'guide-' + guide.id;
    link.className = 'knowledge-row';
    link.innerHTML = '<div><h3>' + escAttr(guide.title) + '</h3><p>' + escAttr(guide.summary) + '</p></div>' +
      '<span>' + escAttr(guide.tag) + '</span>';
    box.append(link);
    return {guide, link};
  });
  const filters = ['', ...new Set(GUIDES.map(g => g.tag))].map(topic => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.tag = topic;
    button.innerHTML = '<span>' + escAttr(topic || 'Все') + '</span><b>' +
      GUIDES.filter(g => !topic || g.tag === topic).length + '</b>';
    button.addEventListener('click', () => { tag = topic; filter(); });
    topics.append(button);
    return button;
  });

  explorer.innerHTML =
    '<div class="knowledge-map" role="group" aria-label="Что проверить">' +
      '<img src="images/flydigi-vader-4-pro.webp" width="800" height="500" loading="lazy" alt="">' +
      '<svg viewBox="0 0 800 500" aria-hidden="true" fill="none">' +
        GUIDE_CHECKS.map(check => {
          const [x, y] = check.line.split(' ')[0].split(',');
          return '<g><polyline points="' + check.line + '"/><circle cx="' + x + '" cy="' + y + '" r="10"/>' +
            '<circle class="knowledge-hit" cx="' + x + '" cy="' + y + '" r="10"/></g>';
        }).join('') +
      '</svg>' +
      GUIDE_CHECKS.map(check => '<button type="button" class="' + check.position + '">' + check.label + '</button>').join('') +
    '</div>' +
    '<div class="knowledge-tip">' +
      '<span>Быстрая проверка</span>' +
      '<div aria-live="polite" aria-atomic="true"></div>' +
      '<div class="knowledge-actions"><a>Читать инструкцию</a><a>Открыть тестер ↗</a></div>' +
    '</div>';
  const buttons = explorer.querySelectorAll('button');
  const lines = explorer.querySelectorAll('svg g');
  const actions = explorer.querySelectorAll('a');

  function select(index) {
    selected = index;
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      lines[i].classList.toggle('selected', i === index);
    });
    const check = GUIDE_CHECKS[index];
    const tip = explorer.querySelector('[aria-live]');
    const trial = profiles && check.guide === 'forza-pad-setup';
    explorer.querySelector('.knowledge-tip > span').textContent = trial ? 'Forza Hall / RT' : 'Быстрая проверка';
    actions[0].textContent = trial ? 'Пройти тест RT' : 'Читать инструкцию';
    if (trial) {
      GHThrottle.preview(tip, profiles);
    } else {
      tip.innerHTML = '<h2>' + escAttr(check.issue) + '</h2><p>' +
        escAttr(check.action) + '</p><p>' + escAttr(check.next) + '</p>';
    }
    actions[0].href = guideHref(check.guide);
  }

  function filter() {
    const q = search.value.trim();
    let count = 0;
    for (const {guide, link} of entries) {
      const text = q ? Array.from(link.querySelectorAll('h3,p,span'), node => node.textContent).join(' ') : '';
      link.hidden = !guideMatches(guide, text, q, tag);
      if (!link.hidden) count++;
    }
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tag === tag)));
    document.getElementById('kb-count').textContent = count;
    document.getElementById('kb-empty').hidden = count !== 0;
    reset.hidden = !q && !tag;
    explorer.hidden = !!q;
  }

  function localize() {
    entries.forEach(({guide, link}) => { link.href = guideHref(guide.id); });
    actions[1].href = 'tester.html?lang=' + document.documentElement.lang;
    select(selected);
    filter();
  }
  buttons.forEach((button, i) => {
    button.addEventListener('click', () => select(i));
    lines[i].addEventListener('click', () => select(i));
  });
  document.getElementById('guides').addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !link.hash.startsWith('#guide-') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    openGuideModal(event, link.hash.slice(7));
  });
  search.addEventListener('input', filter);
  reset.addEventListener('click', () => {
    search.value = tag = '';
    filter();
    search.focus();
  });
  window.addEventListener('gh:lang', localize);
  localize();
}

function guideHref(id) {
  const page = document.getElementById('view-home') ? '' : 'index.html';
  return page + '?lang=' + document.documentElement.lang + '#guide-' + encodeURIComponent(id);
}

// Reviews and instructions share one active reader and the same close behavior.
function readingPanel(label, meta, content) {
  var panel = document.createElement('dialog');
  panel.className = 'rv-panel';
  panel.setAttribute('aria-labelledby', 'rv-title');
  panel.innerHTML =
    '<div class="rv-bar"><span>' + escAttr(label) + '</span><b>' + escAttr(meta) + '</b>' +
      '<button type="button" class="rv-close" aria-label="Закрыть" autofocus>×</button></div>' + content;
  panel.addEventListener('click', function(event) {
    if (event.target.closest('.rv-close')) closeGamepadModal();
    if (event.target === panel) {
      var bounds = panel.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) closeGamepadModal();
    }
  });
  panel.addEventListener('cancel', function(event) {
    event.preventDefault();
    closeGamepadModal();
  });
  return panel;
}

function showReadingPanel(panel, gamepadId) {
  var modal = document.getElementById('gamepad-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'gamepad-modal';
    modal.className = 'gamepad-modal';
    document.body.appendChild(modal);
  }
  var previous = modal.querySelector('dialog[open]');
  if (previous) previous.close();
  if (gamepadId) modal.dataset.gid = gamepadId;
  else delete modal.dataset.gid;
  modal.replaceChildren(panel);
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
  panel.showModal();
  return false;
}

function openGuideModal(e, id) {
  if (e) e.preventDefault();
  var g = GUIDES.find(function(guide) { return guide.id === id; });
  if (!g) return false;
  const lang = document.documentElement.lang;
  const references = g.sources.map(id => {
    const source = GUIDE_SOURCES[id];
    return '<a href="' + escAttr(source.url) + '" target="_blank" rel="noopener noreferrer">' +
      escAttr(source.label) + '<span aria-hidden="true">&nbsp;↗</span></a>';
  });
  const actions = [];
  if (g.id === 'deadzones') {
    actions.push('<a class="rv-full" href="index.html?lang=' + lang + '#d-dz-title" target="_blank" rel="noopener">Открыть демонстратор ↗</a>');
  } else if (g.id === 'forza-pad-setup') {
    actions.push('<a class="rv-full" href="index.html?lang=' + lang + '#forza" target="_blank" rel="noopener">Настройки игроков Forza Hall ↗</a>');
  } else if (!['battery-care', 'latency-polling', 'wired-vs-wireless'].includes(id)) {
    actions.push('<a class="rv-full" href="tester.html?lang=' + lang + '">Открыть тестер геймпада →</a>');
  }
  const followUp = {
    'check-new': 'stick-drift', 'stick-drift': 'deadzones', 'hall-vs-pot': 'stick-drift',
    'dualsense-wireless': 'bluetooth-fix', 'bluetooth-fix': 'steam-input',
    'fake-check': 'check-new', 'wired-vs-wireless': 'latency-polling',
    'forza-pad-setup': 'deadzones', 'xinput-dinput': 'steam-input'
  }[id];
  const next = GUIDES.find(item => item.id === followUp);
  if (next) {
    actions.push('<a href="' + guideHref(next.id) + '" target="_blank" rel="noopener">' +
      escAttr(next.title) + '<span aria-hidden="true">&nbsp;↗</span></a>');
  }
  var panel = readingPanel('База знаний', g.tag,
    '<article class="rv-article">' +
      '<h2 id="rv-title">' + escAttr(g.title) + '</h2>' +
      g.body +
      (actions.length ? '<div class="rv-links">' + actions.join('') + '</div>' : '') +
      '<section class="guide-references"><h3>Источники и документация</h3>' +
        '<div class="rv-links">' + references.join('') + '</div></section>' +
    '</article>');
  panel.classList.add('rv-guide', 'modal-guide');
  if (id === 'forza-pad-setup' && typeof GHThrottle !== 'undefined') {
    const pair = GHThrottle.profiles(FORZA_HALL);
    if (pair) GHThrottle.mount(panel, pair);
  }
  return showReadingPanel(panel);
}

// ===== МОДАЛЬНОЕ ОКНО С ПОЛНЫМ ОБЗОРОМ =====
function getGamepadById(id) {
  return GAMEPADS.find(function(g) { return g.id === id; });
}

function reviewOffers(g, variant) {
  var prices = variantPrices(g, variant);
  var links = SHOPS.map(function(shop) {
    var offer = prices[shop.key];
    if (!offer || !offer.url) return '';
    return '<a class="rv-shop" href="' + escAttr(offer.url) + '" target="_blank" rel="noopener nofollow">' +
      '<span>' + shop.label + '</span><b>' + (offer.price > 0 ? shopPrice(offer) : '') + ' ↗</b></a>';
  }).join('');
  if (!links) return '';
  return '<div class="rv-offers"><h3>Цены в каталоге</h3>' + links +
    '<p>Ссылки ведут на поиск по магазинам. Цена и комплектация могут отличаться.</p>' +
    reviewPriceHistory(variantHistory(g, variant)) + '</div>';
}

function selectReviewVariant(panel, g, index) {
  var variants = getVariants(g);
  var v = variants[index] || variants[0];
  var img = panel.querySelector('.rv-img');
  if (img) {
    img.src = variantImage(g, v);
    img.alt = variantTitle(g, v, variants);
  }
  panel.querySelectorAll('[data-vi]').forEach(function(button) {
    button.setAttribute('aria-pressed', String(variants[Number(button.dataset.vi)] === v));
  });
  panel.querySelector('.rv-prices').innerHTML = reviewOffers(g, v);
}

function catalogGuideLink(id) {
  var guide = GUIDES.find(function(item) { return item.id === id; });
  if (!guide) return null;
  var link = document.createElement('a');
  link.className = 'catalog-guide';
  link.href = guideHref(guide.id);
  link.textContent = guide.title;
  return link;
}

function reviewLinks(g) {
  var lang = document.documentElement.lang === 'en' ? 'en' : 'ru';
  var links = '<a class="rv-tester" href="tester.html?lang=' + lang + '">Открыть тестер ↗</a>';
  if (g.fullReview === 'gamepad-apex5.html') {
    links = '<a class="rv-full" href="' + g.fullReview + '?lang=' + lang + '">Читать полный обзор ↗</a>' + links;
  }
  if (g.gamepadla && g.gamepadla.verified && /^https:\/\/gamepadla\.com\/[\w-]+\.html$/.test(g.gamepadla.url)) {
    links += '<a href="' + escAttr(g.gamepadla.url) + '" target="_blank" rel="noopener">Gamepadla ↗</a>';
  }
  return '<div class="rv-links">' + links + '</div>';
}

function reviewAlternative(g) {
  var other = g.alternative && getGamepadById(g.alternative.id);
  if (!other || !other.fullReview) return '';
  var lang = document.documentElement.lang === 'en' ? 'en' : 'ru';
  return '<div class="rv-alternative"><h3>С чем сравнить</h3>' +
    '<a href="?lang=' + lang + '&amp;model=' + encodeURIComponent(other.id) + '#catalog">' +
      '<img loading="lazy" src="' + escAttr(other.image) + '" alt="">' +
      '<span><strong>' + escAttr(other.name) + '</strong>' + escAttr(g.alternative.reason) + '</span>' +
      '<span aria-hidden="true">↗</span></a>' +
      (document.getElementById('catalog-comparison') ? '<button type="button" class="rv-compare" data-compare="' + escAttr(g.id) + '">Сравнить характеристики</button>' : '') + '</div>';
}

function openGamepadModal(e, gamepadId, vIndex) {
  if (e) e.preventDefault();
  var g = getGamepadById(gamepadId);
  if (!g) return;
  var variants = getVariants(g);
  var swatches = variants.length > 1 ? '<div class="rv-variants" role="group" aria-label="Расцветка">' +
    variants.map(function(v, i) {
      return '<button type="button" data-vi="' + i + '"><i style="background:' + escAttr(v.swatchColor) + '"></i>' +
        escAttr(v.name) + '</button>';
    }).join('') + '</div>' : '';
  if (swatches && variants.every(function(v) { return !v.image; })) {
    swatches += '<p class="rv-image-note">Цвета представлены для справки. Фото общее для всех вариантов.</p>';
  }
  var months = g.usageMonths + ' ' + wordForCount(g.usageMonths, 'месяц', 'месяца', 'месяцев');
  var list = function(items) {
    return '<ul>' + items.map(function(text) { return '<li>' + escAttr(text) + '</li>'; }).join('') + '</ul>';
  };
  var software = g.software;
  var panel = readingPanel('Обзор', 'Dual1ty',
    '<div class="rv-scroll">' +
      '<div class="rv-head"><h2 id="rv-title">' + escAttr(g.name) + '</h2>' +
        '<p>Куплен в ' + escAttr(g.purchaseDate) + ' · ' + months + ' тестов</p></div>' +
      '<div class="rv-side"><div class="rv-product">' +
        '<div class="rv-media">' + (g.image ? '<img class="rv-img" alt="">' : renderTelemetryPlaceholder(g)) + '</div>' +
        swatches +
      '</div><div class="rv-prices"></div></div>' +
      '<div class="rv-body">' +
        '<p class="rv-review">' + escAttr(g.myReview || g.fullVerdict) + '</p>' +
        (g.firstSetup ? '<div class="rv-setup"><h3>С чего начать</h3><p>' + escAttr(g.firstSetup) + '</p></div>' : '') +
        reviewLinks(g) +
        '<div class="rv-pc"><div><h3>Плюсы</h3>' + list(g.pros) + '</div>' +
          '<div><h3>Ограничения</h3>' + list(g.cons) + '</div></div>' +
        '<details class="rv-details"><summary>Характеристики и настройка</summary>' +
          '<dl class="rv-specs">' + specRows(g) + '</dl>' +
          (software ? '<div class="rv-software"><h3>' + escAttr(software.name) + '</h3><p>' +
            escAttr(software.note || SW_STATUS[software.status]) + '</p></div>' : '') +
        '</details>' + reviewAlternative(g) +
      '</div>' +
    '</div>');
  var setup = panel.querySelector('.rv-setup');
  if (setup && g.setupGuide) {
    var guide = catalogGuideLink(g.setupGuide);
    if (guide) setup.append(guide);
  }
  selectReviewVariant(panel, g, vIndex || 0);
  // The outer container is also used by articles. Bind controls to this dialog only.
  panel.addEventListener('click', function(event) {
    var button = event.target.closest('[data-vi]');
    if (button) selectReviewVariant(panel, g, Number(button.dataset.vi));
  });
  return showReadingPanel(panel, g.id);
}

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape' && !document.querySelector('#gamepad-modal dialog[open]')) closeGamepadModal();
});

function goToTester(e) {
  if (e) e.preventDefault();
  closeGamepadModal();
  location.href = 'tester.html'; // тестер — отдельная страница
  return false;
}

function closeGamepadModal(keepRoute) {
  var modal = document.getElementById('gamepad-modal');
  if (modal) {
    var dialog = modal.querySelector('dialog[open]');
    if (dialog) dialog.close();
    var deepView = modal.dataset.deepView;
    var deepId = modal.dataset.deepId;
    delete modal.dataset.deepView;
    delete modal.dataset.deepId;
    if (deepView && !keepRoute) {
      var url = new URL(location.href);
      if (deepView === 'catalog') url.searchParams.delete('model');
      else if (url.hash.indexOf('#guide-') === 0) url.hash = 'kb';
      history.replaceState(history.state, '', url);
    }
    modal.classList.remove('active');
    document.body.style.overflow = '';
    if (deepView && !keepRoute) {
      var target = deepView === 'kb' ? document.getElementById('guide-' + deepId) :
        Array.from(document.querySelectorAll('[data-gamepad-id]')).find(function(card) {
          return card.dataset.gamepadId === deepId;
        });
      target?.focus({preventScroll:true});
    }
  }
}

// ===== FORZA HALL =====
var FORZA_HALL = [
  { id: 'fh-1', team: 'ESV', rankBadge: 'GT2 / TORA PRO', nickname: 'ESV Aventra', tag: 'Коммьюнити ESV • Гайды и GT2', game: 'Forza Motorsport', gamepad: 'GameSir G7 Pro', settings: { steeringInside: 0, steeringOutside: 100, linearity: 50, accel: '0 / 100', decel: '0 / 100' }, steering: 'Simulation', note: 'Точный проводной контроллер с TMR-стиками и высокой частотой опроса; идеален для микрокоррекций в GT2 и Rivals.', links: [{ t: 'YouTube', u: 'https://www.youtube.com/@ESV_Aventra' }, { t: 'Twitch', u: 'https://www.twitch.tv/esv_aventra' }] },
  { id: 'fh-2', team: 'ESV', rankBadge: 'TORA ENDURANCE', nickname: 'ESV Phoenix', tag: 'Коммьюнити ESV • Endurance / TORA', game: 'Forza Motorsport', gamepad: 'Xbox Wireless Controller', settings: { steeringInside: 2, steeringOutside: 98, linearity: 50, accel: '5 / 95', decel: '5 / 95' }, steering: 'Стандартное', note: 'Длинные гонки на выносливость (TORA 24h) и ливреи; важна стабильность отклика стика на изношенной резине.', links: [{ t: 'YouTube', u: 'https://www.youtube.com/@ESV_Phoenix' }, { t: 'Twitch', u: 'https://www.twitch.tv/esv_phoenix' }] },
  { id: 'fh-3', team: 'K1Z', rankBadge: 'TOP 0.1% RIVALS', nickname: 'K1Z Bard', tag: 'Коммьюнити K1Z • Топ-тюнер и Rivals', game: 'Forza Horizon 6', gamepad: 'Xbox Controller (Controller Overlay)', settings: { steeringInside: 0, steeringOutside: 96, linearity: 50, accel: '0 / 100', decel: '0 / 100' }, steering: 'Стандартное', note: 'Рекордные заезды и дорожные тюнинги в FH6 и FH5; на видео всегда виден оверлей нажатий контроллера.', links: [{ t: 'YouTube', u: 'https://www.youtube.com/results?search_query=K1Z+Bard+Forza' }] },
  { id: 'fh-4', team: 'K1Z', rankBadge: 'WR HOLDER', nickname: 'K1Z Suimin', tag: 'Коммьюнити K1Z • Чемпион Rivals', game: 'Forza Horizon 6', gamepad: 'Xbox Wireless Controller', settings: { steeringInside: 0, steeringOutside: 95, linearity: 50, accel: '0 / 100', decel: '0 / 100' }, steering: 'Simulation', note: 'Один из быстрейших игроков в асфальтовых дисциплинах Horizon, ездит на стандартном хвате без помощников.', links: [{ t: 'YouTube', u: 'https://www.youtube.com/@Suimin03' }] },
  { id: 'fh-5', team: 'F1R', rankBadge: 'TORA PRO', nickname: 'F1R Batcda', tag: 'Коммьюнити F1R • Соревновательные заезды', game: 'Forza Motorsport', gamepad: 'Xbox Elite / Standard Controller', settings: { steeringInside: 2, steeringOutside: 98, linearity: 50, accel: '0 / 100', decel: '0 / 100' }, steering: 'Стандартное', note: 'Участник командных заездов F1R / TORA в Forza Motorsport, плотная борьба в топ-лобби.', links: [{ t: 'YouTube', u: 'https://www.youtube.com/results?search_query=F1R+Batcda+Forza' }] },
  { id: 'fh-6', team: 'ESV', rankBadge: 'FORZARC CHAMPION', nickname: 'ESV Green', tag: 'Коммьюнити ESV', game: 'Forza Motorsport', gamepad: 'Xbox Wireless Controller', settings: { steeringInside: 2, steeringOutside: 98, linearity: 50, accel: '0 / 100', decel: '0 / 100' }, steering: 'Стандартное', note: 'Многократный чемпион ForzaRC и топ-пилот ESV в кольцевых сериях.', links: [] },
  { id: 'fh-7', team: 'K1Z', rankBadge: 'RIVALS WR / TUNER', nickname: 'K1Z Bala', tag: 'Коммьюнити K1Z', game: 'Forza Horizon 6', gamepad: 'GameSir G7 Pro', settings: { steeringInside: 0, steeringOutside: 100, linearity: 50, accel: '0 / 100', decel: '0 / 100' }, steering: 'Стандартное', note: 'Мировые рекорды в Rivals и популярные дорожные тюнинги для FH5 / FH6.', links: [] },
  { id: 'fh-8', team: 'F1R', rankBadge: 'TORA PRO', nickname: 'F1R Alpha', tag: 'Коммьюнити F1R', game: 'Forza Motorsport', gamepad: 'Xbox Elite Series 2', settings: { steeringInside: 1, steeringOutside: 99, linearity: 50, accel: '0 / 100', decel: '0 / 100' }, steering: 'Стандартное', note: 'Пилот основного состава F1R в командных чемпионатах TORA.', links: [] },
  { id: 'fh-9', team: 'OPEN SLOT', rankBadge: 'COMMUNITY PR', nickname: 'Здесь могли быть ваши настройки', tag: 'Открытый слот для комьюнити', game: 'Forza Horizon 6', gamepad: 'Ваш контроллер', settings: { steeringInside: 0, steeringOutside: 100, linearity: 50, accel: '0 / 100', decel: '0 / 100' }, steering: 'Стандартное', note: 'Добавьте свой ник, клуб, модель геймпада и кривые стиков через Pull Request на GitHub или кнопку «Добавить свой сетап».', links: [] },
  { id: 'fh-10', team: 'OPEN SLOT', rankBadge: 'COMMUNITY PR', nickname: 'Здесь могли быть ваши настройки', tag: 'Открытый слот для комьюнити', game: 'Forza Motorsport', gamepad: 'Ваш контроллер', settings: { steeringInside: 0, steeringOutside: 100, linearity: 50, accel: '0 / 100', decel: '0 / 100' }, steering: 'Стандартное', note: 'Добавьте свой ник, клуб, модель геймпада и кривые стиков через Pull Request на GitHub или кнопку «Добавить свой сетап».', links: [] },
  { id: 'fh-11', team: 'OPEN SLOT', rankBadge: 'COMMUNITY PR', nickname: 'Здесь могли быть ваши настройки', tag: 'Открытый слот для комьюнити', game: 'Forza Horizon 6', gamepad: 'Ваш контроллер', settings: { steeringInside: 0, steeringOutside: 100, linearity: 50, accel: '0 / 100', decel: '0 / 100' }, steering: 'Стандартное', note: 'Добавьте свой ник, клуб, модель геймпада и кривые стиков через Pull Request на GitHub или кнопку «Добавить свой сетап».', links: [] }
];

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

(function() {
  var KEY = 'fhUserSetups';
  var grid = document.getElementById('fh-grid');
  if (!grid) return;
  var form = document.getElementById('fh-form');
  var q = '', game = 'all', teamFilter = '';
  var search = document.getElementById('fh-search');
  var filters = document.getElementById('fh-filters');

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeUrl(u) { return /^https?:\/\//i.test(u) ? u : ''; }

  function axesBtn(s) {
    return s ? '<button type="button" class="fh-axes-btn" data-axes aria-expanded="false">Расширенные параметры ▾</button>' : '';
  }
  function axesPanel(r) {
    var s = r.settings; if (!s) return '';
    var a = +s.steeringInside || 0, b = s.steeringOutside == null ? 100 : +s.steeringOutside;
    var rows = [['Тип руления', r.steering || '—'], ['Steering Inside / Outside', a + ' / ' + b], ['Steering Linearity', s.linearity == null ? 50 : s.linearity],
      ['Acceleration Inside / Outside', s.accel || '0 / 100'], ['Deceleration Inside / Outside', s.decel || '0 / 100'], ['Clutch Inside / Outside', s.clutch || '—']];
    return '<div class="fh-axes" hidden>' + rows.map(function(x) {
      return '<div class="fh-cell"><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>'; }).join('') + '</div>';
  }

  function telemetry(r) {
    var s = r.settings; if (!s) return '';
    var a = +s.steeringInside || 0, b = s.steeringOutside == null ? 100 : +s.steeringOutside;
    var lin = s.linearity == null ? 50 : s.linearity;
    return '<div class="fh-telem"><span>ST<b>' + a + '/' + b + '</b></span><span>LIN<b>' + esc(lin) + '</b></span></div>';
  }

  var K1Z_PATH = 'M0 0h14v100H0zM14 52L50 0h18L30 50l40 50H50zM88 18L112 0h14v100h-16V24L88 36zM142 0h58v16l-36 68h36v16h-58V84l36-68h-36z';
  function k1zSvg(cls, extra) {
    return '<svg class="' + cls + '" viewBox="-28 0 232 100" aria-hidden="true"' + (extra || '') + '><defs><linearGradient id="k1zg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#60A5FA"/><stop offset="1" stop-color="#3B82F6"/></linearGradient></defs><g transform="skewX(-14)" fill="url(#k1zg)"><path d="' + K1Z_PATH + '"/></g></svg>';
  }
  var K1Z_MARK = k1zSvg('fh-wm-logo fh-wm-k1z');
  var TEAM_ART = {
    ESV: { img: 'assets/teams/esv-emblem.png', emblem: 'assets/teams/esv-emblem.png', name: 'ESV MOTORSPORT' },
    F1R: { img: 'assets/teams/f1r-logo-transparent.png', emblem: 'assets/teams/f1r-emblem.png', name: 'FRIENDS 1ST' },
    K1Z: { svg: K1Z_MARK, badge: k1zSvg('fh-chevron-k1z-mark'), name: 'K1Z RACING' }
  };
  function teamBg(team, wm) {
    var t = TEAM_ART[team];
    if (!t) return '<span class="fh-wm" aria-hidden="true">' + esc(wm) + '</span>';
    return (t.svg || '<img class="fh-wm-logo" src="' + t.img + '" alt="" aria-hidden="true">') +
      '<span class="fh-wm-name" aria-hidden="true">' + t.name + '</span>';
  }

  function card(r) {
    var links = (r.links || (r.link ? [{ t: 'Профиль', u: r.link }] : [])).filter(function(l) { return safeUrl(l.u); });
    var icons = {
      YouTube: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="1" y="4.5" width="22" height="15" rx="4.5" fill="currentColor"/><path d="M9.8 8.6v6.8l6-3.4z" fill="#12161f"/></svg>',
      Twitch: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M3.2 1L1.5 5.4v14.3h5.2V23h3.2l3.3-3.3h4.3L22.5 14V1H3.2zm17.1 12l-3.3 3.3h-5.4l-2.9 2.9v-2.9H5.6V3.1h14.7V13zM16.8 6.4h-2.1v5.8h2.1V6.4zm-5.7 0H9v5.8h2.1V6.4z"/></svg>'
    };
    var known = /^(ESV|K1Z|F1R)$/.test(r.team);
    var custom = !known && /^[A-Z0-9]{2,4}$/.test(r.team || '') && r.team !== 'CUSTOM';
    var team = known ? r.team : 'CUSTOM';
    var open = r.team === 'OPEN SLOT';
    var tagText = known || custom || open ? r.team : '—';
    var wm = known ? { ESV: 'ESV MOTORSPORT', K1Z: 'K1Z', F1R: 'F1R // FRIENDS 1ST' }[team] : (custom || open ? r.team : 'CUSTOM');
    var style = '';
    if (!known && /^#[0-9a-f]{6}$/i.test(r.teamColor || '')) {
      var c = r.teamColor, rgb = [1, 3, 5].map(function(i) { return parseInt(c.substr(i, 2), 16); }).join(', ');
      style = ' style="--tc:' + c + ';--tc-rgb:' + rgb + '"';
    }
    return '<article class="fh-card fh-team-' + team.toLowerCase() + '" data-player-id="' + esc(r.id) + '"' + style + '>' +
      teamBg(team, wm) +
      '<div class="fh-who"><span class="fh-lbl">Игрок</span><strong>' + esc(r.nickname) + '</strong>' +
      (r.rankBadge ? '<div class="fh-rank">' + esc(r.rankBadge) + '</div>' : '') +
      '<span class="fh-badge">' + esc(r.game) + '</span></div>' +
      '<div class="fh-team"><span class="fh-lbl">Команда</span>' +
      '<div class="fh-tag">' + (TEAM_ART[team] && (TEAM_ART[team].emblem || TEAM_ART[team].badge) ? '<span class="fh-chevron fh-chevron-' + team.toLowerCase() + '">' + (TEAM_ART[team].badge || '<img src="' + TEAM_ART[team].emblem + '" alt="" width="18" height="18">') + '</span>' : '') + esc(tagText) + '</div></div>' +
      '<div class="fh-setup"><span class="fh-lbl">Геймпад</span><div class="fh-pad">' + esc(r.gamepad) + '</div>' +
      telemetry(r) + axesBtn(r.settings) + '</div>' +
      '<div class="fh-ach"><span class="fh-lbl">Достижения</span>' +
      '<p class="fh-note">' + esc(r.note) + '</p></div>' +
      '<div class="fh-links">' + links.map(function(l) {
        return '<a class="fh-ico fh-ico-' + esc(l.t.toLowerCase()) + '" href="' + esc(l.u) + '" target="_blank" rel="noopener" title="' + esc(l.t) + '" aria-label="' + esc(l.t) + '">' + (icons[l.t] || '↗') + '</a>';
      }).join('') +
      (r.mine ? '<button type="button" class="fh-del" title="Удалить" aria-label="Удалить" data-del="' + esc(r.id) + '">✕</button>' : '') + '</div>' +
      axesPanel(r) + '</article>';
  }

  function render() {
    var all = load().map(function(r) { r.mine = true; return r; }).reverse().concat(FORZA_HALL);
    var list = all.filter(function(r) {
      if (teamFilter && r.team !== teamFilter) return false;
      if (game !== 'all' && r.game !== game && r.game !== 'Обе') return false;
      return !q || (r.nickname + ' ' + r.gamepad).toLowerCase().indexOf(q) !== -1;
    });
    grid.innerHTML = (list.length ? list.map(card).join('') : '<p class="fh-empty">Ничего не найдено</p>') +
      '<button type="button" class="fh-slot" data-add-slot aria-haspopup="dialog"><span class="fh-slot-plus" aria-hidden="true">+</span> Добавить свой сетап</button>';
  }

  function setGame(next) {
    game = Array.from(filters.children).some(function(b) { return b.dataset.g === next; }) ? next : 'all';
    Array.from(filters.children).forEach(function(b) { b.classList.toggle('active', b.dataset.g === game); });
  }
  window.openForzaTarget = function(playerId, teamId) {
    var player = FORZA_HALL.find(function(r) { return r.team !== 'OPEN SLOT' && r.id === playerId; });
    var team = FORZA_HALL.some(function(r) { return r.team !== 'OPEN SLOT' && r.team === teamId; }) ? teamId : '';
    if (!player && !team && !teamFilter) return null;
    teamFilter = player ? '' : team;
    search.value = teamFilter;
    q = '';
    setGame(player ? player.game : 'all');
    render();
    if (!player) return null;
    var target = Array.from(grid.children).find(function(card) { return card.dataset.playerId === player.id; });
    if (target) target.querySelector('[data-axes]')?.click();
    return target;
  };
  search.addEventListener('input', function() { teamFilter = ''; q = this.value.trim().toLowerCase(); render(); });
  filters.addEventListener('click', function(e) {
    var b = e.target.closest('[data-g]'); if (!b) return;
    setGame(b.dataset.g);
    render();
  });
  form.addEventListener('input', function(e) {
    var t = e.target, w = t.parentNode;
    if (!w.classList.contains('fh-sync')) return;
    var o = w.querySelector(t.type === 'range' ? 'input[type=number]' : 'input[type=range]');
    if (o) o.value = t.value;
  });
  form.addEventListener('reset', function() {
    setTimeout(function() { [].forEach.call(form.querySelectorAll('.fh-sync input[type=number]'), function(n) { n.nextElementSibling.value = n.value; }); }, 0);
  });
  document.getElementById('fh-more').addEventListener('click', function() {
    var x = document.getElementById('fh-extra'); x.hidden = !x.hidden;
    this.setAttribute('aria-expanded', String(!x.hidden));
  });
  var TEAM_COLORS = { ESV: '#DC2626', K1Z: '#71717A', F1R: '#1B5E4B' };
  var colorTouched = false;
  form.elements.teamColor.addEventListener('input', function() { colorTouched = true; });
  form.elements.team.addEventListener('input', function() {
    var t = this.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    this.value = t;
    if (TEAM_COLORS[t]) { form.elements.teamColor.value = TEAM_COLORS[t]; colorTouched = false; }
  });
  form.addEventListener('reset', function() { colorTouched = false; form.classList.add('fh-simple'); });
  document.getElementById('fh-mode').addEventListener('change', function() { form.classList.toggle('fh-simple', this.checked); });
  // Выдвижная панель с формой: открывается кнопкой в шапке секции
  var backdrop = document.getElementById('fh-backdrop');
  var toggleBtn = document.getElementById('fh-toggle');
  function setDrawer(open) {
    form.hidden = !open;
    if (backdrop) backdrop.hidden = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { var f = form.elements.nickname; if (f) f.focus(); } else { toggleBtn.focus(); }
  }
  toggleBtn.addEventListener('click', function() { setDrawer(form.hidden); });
  document.getElementById('fh-close').addEventListener('click', function() { setDrawer(false); });
  if (backdrop) backdrop.addEventListener('click', function() { setDrawer(false); });
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && !form.hidden) setDrawer(false); });
  window.addEventListener('hashchange', function() { if (!form.hidden) setDrawer(false); });

  function vals() {
    var o = {}; ['nickname', 'game', 'gamepad', 'steering', 'note', 'link'].forEach(function(k) { o[k] = form.elements[k].value.trim(); });
    var n = function(k, d) { var v = parseFloat(form.elements[k].value); return isNaN(v) ? d : v; };
    var p = function(i, io) { return n(i, 0) + ' / ' + n(io, 100); };
    o.settings = { steeringInside: n('stIn', 0), steeringOutside: n('stOut', 95), linearity: n('lin', 50),
      accel: p('accIn', 'accOut'), decel: p('decIn', 'decOut'), clutch: p('clIn', 'clOut') };
    return o;
  }
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var o = vals(); o.id = 'u' + Date.now(); o.tag = 'Сообщество';
    var tg = form.elements.team.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    o.team = tg.length >= 2 ? tg : 'CUSTOM'; o.teamColor = form.elements.teamColor.value;
    o.rankBadge = (tg.length >= 2 ? tg + ' SETUP' : 'CUSTOM SETUP');
    var a = load(); a.push(o); save(a);
    form.reset(); setDrawer(false); render();
  });
  document.getElementById('fh-issue').addEventListener('click', function() {
    if (!form.reportValidity()) return;
    var o = vals();
    var body = '**Никнейм:** ' + o.nickname + '\n**Дисциплина:** ' + o.game + '\n**Геймпад:** ' + o.gamepad +
      '\n**Advanced Controls:** Steering ' + o.settings.steeringInside + '/' + o.settings.steeringOutside + ', Linearity ' + o.settings.linearity + ', Accel ' + o.settings.accel + ', Decel ' + o.settings.decel + ', Clutch ' + o.settings.clutch +'\n**Тип управления:** ' + o.steering + '\n**Комментарий:** ' + o.note + '\n**Ссылка:** ' + o.link;
    window.open('https://github.com/notdual1ty/gamepad-hub/issues/new?title=' + encodeURIComponent('Forza Hall: ' + o.nickname) +
      '&body=' + encodeURIComponent(body), '_blank', 'noopener');
  });
  grid.addEventListener('click', function(e) {
    var t = e.target;
    if (t.closest && t.closest('[data-add-slot]')) { setDrawer(true); return; }
    if (t.hasAttribute && t.hasAttribute('data-axes')) {
      var c = t.closest('.fh-card');
      var tb = c.querySelector('.fh-axes'); tb.hidden = !tb.hidden;
      t.setAttribute('aria-expanded', String(!tb.hidden)); t.textContent = tb.hidden ? 'Расширенные параметры ▾' : 'Расширенные параметры ▴'; return;
    }
    var id = t.getAttribute && t.getAttribute('data-del'); if (!id) return;
    save(load().filter(function(r) { return r.id !== id; })); render();
  });
  render();
})();

// ===== ИЗОБРАЖЕНИЯ-СЛОТЫ (NFS ProStreet и др.) =====
// Укажите путь к кадру, напр. 'images/prostreet-forza.jpg'. Пустая строка — слот остаётся градиентом.
// teamreact.jpg теперь общий фон сайта (style.css, body). Для виджета Forza Hall подставьте другой кадр в forzaHall.
var SITE_IMAGES = { forzaHall: '', racing: '' };

// Виджет «Топ по минимальной задержке»: модели из GAMEPADS (gamepadla: провод / 2.4 ГГц)
(function () {
  var box = document.getElementById('wg-models');
  if (!box || typeof GAMEPADS === 'undefined') return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { return typeof v === 'number' && isFinite(v) && v > 0 ? v : null; }
  var rows = [];
  GAMEPADS.forEach(function (g) {
    var l = g.gamepadla;
    if (!l) return;
    var cable = num(l.cableBtn), dongle = num(l.dongleBtn), best = null;
    if (cable !== null) best = { ms: cable, mode: 'Провод' };
    if (dongle !== null && (!best || dongle < best.ms)) best = { ms: dongle, mode: '2.4 ГГц' };
    if (best) rows.push({ id: g.id, name: g.name, ms: best.ms, mode: best.mode, hz: num(l.pollingRate) });
  });
  rows.sort(function (a, b) { return a.ms - b.ms; });
  rows = rows.slice(0, 4);
  if (!rows.length) { box.innerHTML = '<li class="wg-empty">Нет данных замеров</li>'; return; }
  var worst = rows[rows.length - 1].ms;
  box.innerHTML = rows.map(function (r, i) {
    var w = Math.max(10, Math.round(r.ms / worst * 100));
    return '<li class="wg-top-row"><span class="wg-top-pos">0' + (i + 1) + '</span>' +
      '<div class="wg-top-main"><div class="wg-top-head"><span class="wg-top-name">' + esc(r.name) + '</span>' +
      '<b class="wg-top-ms">' + r.ms.toFixed(1) + ' мс</b></div>' +
      '<div class="wg-top-meta"><span>' + r.mode + '</span>' + (r.hz ? '<span>' + r.hz + ' Гц</span>' : '') + '</div>' +
      '<div class="wg-top-bar"><i style="width:' + w + '%"></i></div></div></li>';
  }).join('');
})();
(function () {
  var els = document.querySelectorAll('[data-img]');
  for (var i = 0; i < els.length; i++) {
    var src = SITE_IMAGES[els[i].getAttribute('data-img')];
    if (src) els[i].style.setProperty('--img', 'url("' + src + '")');
  }
})();


// Превью сетапов в виджете Forza Hall на главной
(function () {
  var box = document.getElementById('wg-setups');
  if (!box || typeof FORZA_HALL === 'undefined') return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var K1Z_SVG = '<svg viewBox="-28 0 232 100" aria-hidden="true"><defs><linearGradient id="k1zgw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#60A5FA"/><stop offset="1" stop-color="#3B82F6"/></linearGradient></defs><g transform="skewX(-14)" fill="url(#k1zgw)"><path d="M0 0h14v100H0zM14 52L50 0h18L30 50l40 50H50zM88 18L112 0h14v100h-16V24L88 36zM142 0h58v16l-36 68h36v16h-58V84l36-68h-36z"/></g></svg>';
  var WG_TEAMS = {
    ESV: { c: '#E11D48', rgb: '225, 29, 72', icon: '<img src="assets/teams/esv-emblem.png" alt="">' },
    K1Z: { c: '#3B82F6', rgb: '59, 130, 246', icon: K1Z_SVG },
    F1R: { c: '#10B981', rgb: '16, 185, 129', icon: '<img src="assets/teams/f1r-emblem.png" alt="">' }
  };
  var picks = FORZA_HALL.slice(0, 5);
  box.innerHTML = picks.map(function(r) {
    var t = WG_TEAMS[r.team];
    var style = t ? ' style="--tc:' + t.c + ';--tc-rgb:' + t.rgb + '"' : '';
    var chev = '<span class="ws-chev">' + (t ? t.icon : esc(String(r.team).charAt(0))) + '</span>';
    var bg = t ? '<span class="ws-bg" aria-hidden="true">' + t.icon + '</span>' : '';
    var gp = String(r.gamepad).replace(/^Xbox Controller \(Controller Overlay\)$/, 'Xbox Wireless Controller');
    return '<li class="ws-card"' + style + '><a href="#forza">' + bg + chev +
      '<span class="ws-name">' + esc(r.nickname) + '</span>' +
      '<span class="ws-val">' + esc(gp) + '</span></a></li>';
  }).join('');
})();
