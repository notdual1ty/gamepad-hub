/* Gamepad Hub i18n (RU / EN). Single module for all pages.
 * - Russian is the source language in HTML / data.js / drivers.js.
 * - English is applied at runtime: text nodes and attributes are looked up in DICT
 *   (normalized: spaces collapsed, numbers -> {n}); data-i18n="key" uses KEYS.
 * - A MutationObserver translates dynamically rendered content (cards, modals, tables).
 * - Language lives in localStorage 'lang' ('ru' | 'en'); switching reloads the page.
 * Regenerate the dictionary block with scripts/i18n-build.js. ES5 only. */
(function () {
  'use strict';
  var DICT = {
 "')\">Обзор →": "')\">Review →",
 "**Геймпад:**": "**Gamepad:**",
 "**Дисциплина:**": "**Discipline:**",
 "**Комментарий:**": "**Comment:**",
 "**Никнейм:**": "**Nickname:**",
 "**Ссылка:**": "**Link:**",
 "**Тип управления:**": "**Control type:**",
 "+ Добавить свой сетап": "+ Add your setup",
 "+ Дополнительные оси (Газ, Тормоз, Сцепление, Линейность)": "+ Additional axes (Throttle, Brake, Clutch, Linearity)",
 "Acceleration/Deceleration Inside {n}, Outside {n} — линейная педаль; для мощных RWD-машин поднимайте Inside до {n}–{n} против пробуксовки.": "Acceleration/Deceleration Inside {n}, Outside {n} — a linear pedal; for powerful RWD cars, raise Inside to {n}–{n} to fight wheelspin.",
 "Alloy Joystick {n} на TMR, натяжение {n}–{n} gf": "Alloy Joystick {n} on TMR, tension {n}–{n} gf",
 "Apex {n} впечатляет с первого включения: экран, силовые триггеры, куча настроек. В гонках Force Feedback в триггерах реально добавляет ощущений. Но я смотрел замеры Gamepadla и ощущения подтверждаются: стики отстают сильно — {n} мс по кабелю и {n} мс по донглу, а по Bluetooth вообще {n} мс. Для кинематографичных игр нормально, для соревновательных шутеров я бы взял Apex {n} или G{n} Pro.": "The Apex {n} impresses from the first power-on: a screen, force triggers, a ton of settings. In racing, Force Feedback in the triggers genuinely adds feel. But I looked at the Gamepadla measurements and they match what I felt: the sticks lag a lot — {n} ms wired and {n} ms over the dongle, and over Bluetooth a whopping {n} ms. Fine for cinematic games; for competitive shooters I'd pick the Apex {n} or G{n} Pro.",
 "Apex {n} я пока считаю самым интересным и самым дорогим Flydigi. TMR-стики и три режима триггеров дают много свободы, а X-Haptics отдаёт заметно богаче, чем простая вибрация. Но будем честны: цифры {n} и {n} мс — по паспорту Flysync, независимого замера на Gamepadla я не видел, поэтому в таблице это оценка. Берите, если цена вас не пугает; иначе Apex {n} даёт почти то же за меньшие деньги.": "So far I consider the Apex {n} the most interesting and most expensive Flydigi. TMR sticks and three trigger modes give a lot of freedom, and X-Haptics feels noticeably richer than plain vibration. But let's be honest: the {n} and {n} ms figures come from the Flysync spec sheet, and I haven't seen an independent Gamepadla measurement, so in the table they are an estimate. Get it if the price doesn't scare you; otherwise the Apex {n} gives almost the same for less money.",
 "Apex {n} — мой выбор, когда нужна максимальная отзывчивость. Стики по Gamepadla дают {n} мс по кабелю и {n} мс по донглу, и это чувствуется: стик отвечает без ощущения «резины». Force Feedback в триггерах приятен в гонках, экран — приятная мелочь. Минусы: цена, и по Bluetooth лучше не играть в динамичное ({n} мс). Если бюджет позволяет — это лучший Flydigi.": "The Apex {n} is my pick when I need maximum responsiveness. According to Gamepadla the sticks give {n} ms wired and {n} ms over the dongle, and you can feel it: the stick responds without a \"rubbery\" feel. Force Feedback in the triggers is nice in racing, and the screen is a pleasant extra. Downsides: the price, and you shouldn't play anything fast-paced over Bluetooth ({n} ms). If your budget allows, it's the best Flydigi.",
 "Apex {n} — хороший бюджетный геймпад для аркадных игр и казуальных гонок. Если вы не играете в шутеры и вам не нужен гироскоп, это достойный выбор до {n} ₽.": "The Apex {n} is a good budget gamepad for arcade games and casual racing. If you don't play shooters and don't need a gyro, it's a solid choice under {n} ₽.",
 "Apex {n} — это честный геймпад за адекватную цену.": "The Apex {n} is an honest gamepad at a fair price.",
 "Bluetooth быстрый: {n} мс": "Bluetooth is fast: {n} ms",
 "Bluetooth заметно медленнее донгла ({n} мс)": "Bluetooth is noticeably slower than the dongle ({n} ms)",
 "Bluetooth ограничивает опрос (часто {n} Гц), {n} ГГц-донгл и USB дают {n}–{n} Гц.": "Bluetooth limits polling (often {n} Hz); a {n} GHz dongle and USB give {n}–{n} Hz.",
 "Bluetooth по-прежнему ограничен по частоте опроса.": "Bluetooth is still limited in polling rate.",
 "Bluetooth-подключение, Steam Input и частые проблемы.": "Bluetooth connection, Steam Input, and common issues.",
 "Bluetooth: {n} мс на стиках": "Bluetooth: {n} ms on the sticks",
 "Bluetooth: удобно для ноутбука и планшета, но выше задержка и больше разрывов связи.": "Bluetooth: convenient for a laptop or tablet, but with higher latency and more disconnects.",
 "CS{n} (шутер)": "CS{n} (shooter)",
 "Casual-геймеры, не требующие максимальной точности": "Casual gamers who don't need maximum precision",
 "DualSense работает по Bluetooth без адаптера, если у ПК есть Bluetooth {n}+.": "DualSense works over Bluetooth without an adapter if your PC has Bluetooth {n}+.",
 "DualSense — геймпад, который хочется держать в руках из-за отдачи: Haptic Feedback и адаптивные триггеры ощущаются иначе, чем у любого Xbox. По Bluetooth задержка всего {n} мс — это хорошо. На ПК приходится возиться со Steam Input и DS{n}Windows-подобными вещами, чтобы получить всё. Дрейф ALPS — вопрос времени, об этом стоит помнить при покупке.": "The DualSense is a gamepad you want to hold because of its feedback: Haptic Feedback and adaptive triggers feel different from any Xbox. Over Bluetooth the latency is just {n} ms — that's good. On PC you have to fiddle with Steam Input and DS{n}Windows-like tools to get everything working. ALPS drift is a matter of time, so keep that in mind when buying.",
 "DualSense: доработанные стики и более ёмкая батарея в новых партиях.": "DualSense: refined sticks and a larger battery in newer batches.",
 "Elite Series {n} держишь в руке и сразу понимаешь, за что просят деньги: прорезиненные лепестки, сменные стики, ограничители триггеров. Для длинных сессий в Forza это самый удобный геймпад в коллекции. Минусы очевидны: стики на потенциометрах ALPS, опрос {n} Гц и цена, за которую берут Flydigi Apex {n}. Если важна эргономика и лицензия — берите; если гонитесь за задержкой, смотрите Flydigi и G{n} Pro.": "You pick up the Elite Series {n} and immediately understand what you're paying for: rubberized paddles, swappable sticks, trigger locks. For long Forza sessions it's the most comfortable gamepad in my collection. The downsides are obvious: ALPS potentiometer sticks, {n} Hz polling, and a price for which you can buy a Flydigi Apex {n}. If ergonomics and the official license matter, get it; if you're chasing low latency, look at Flydigi and the G{n} Pro.",
 "FORCEFLEX (Холл / TMR), кольца натяжения {n}–{n} gf": "FORCEFLEX (Hall Effect / TMR), tension rings {n}–{n} gf",
 "FORCESWITCH: клик {n} мм или аналог {n} мм": "FORCESWITCH: click {n} mm or analog {n} mm",
 "Gamepad Hub — это база знаний о геймпадах без маркетинга и рекламных роликов. Только реальный опыт использования, конкретные цифры и честные выводы.": "Gamepad Hub is a knowledge base about gamepads without marketing or promo videos. Only real hands-on experience, concrete numbers, and honest conclusions.",
 "Gamepad Hub: личная база замеров и обзоров геймпадов": "Gamepad Hub: a personal database of gamepad measurements and reviews",
 "Gamepad Hub: личная база замеров и обзоров геймпадов. Реальные цифры задержек, тест стиков в браузере и рабочие сетапы для Forza Horizon.": "Gamepad Hub: a personal database of gamepad measurements and reviews. Real latency numbers, an in-browser stick test and working setups for Forza Horizon.",
 "Gamepadla (ориентир)": "Gamepadla (reference)",
 "Gamepadla (ориентир, серия {n}S / {n}S Pro)": "Gamepadla (reference, {n}S / {n}S Pro series)",
 "Gamepadla (оценка)": "Gamepadla (estimate)",
 "G{n} Pro — геймпад, который я чаще всего оставляю подключённым к ПК. Задержка в Gamepadla отличная: {n} мс по кабелю, {n} мс по донглу, и по Bluetooth тоже всего {n} мс. TMR-стики не дрейфуют, триггеры Холла с механическими стопорами удобны в гонках. Док в комплекте — это мелочь, но сильно упрощает жизнь. Из минусов — софт приходится ставить, а Xbox-лицензия действует по проводу.": "The G{n} Pro is the gamepad I most often leave plugged into my PC. Latency in Gamepadla is excellent: {n} ms wired, {n} ms over the dongle, and just {n} ms over Bluetooth too. TMR sticks don't drift, and Hall Effect triggers with mechanical stops are great for racing. The included dock is a small thing, but it makes life much easier. On the downside, you have to install the software, and the Xbox license only applies when wired.",
 "HALL · {n} Гц": "HALL · {n} Hz",
 "Hall Effect {n}, натяжение {n}–{n} gf": "Hall Effect {n}, tension {n}–{n} gf",
 "Hall Effect стики": "Hall Effect sticks",
 "Micro-USB вместо USB-C": "Micro-USB instead of USB-C",
 "NEWS // ИНДУСТРИЯ": "NEWS // INDUSTRY",
 "NearLink {n} ГГц или кабель на {n} Гц, стики Hall Effect {n} ({n}–{n} gf), силовые триггеры Force Feedback и экран {n} FPS. Две фиксированные и две съёмные задние лепестка плюс {n} доп. бампера, аккумулятор {n} мАч.": "NearLink {n} GHz or a cable at {n} Hz, Hall Effect {n} sticks ({n}–{n} gf), Force Feedback force triggers, and a {n} FPS screen. Two fixed and two removable rear paddles plus {n} extra bumpers, {n} mAh battery.",
 "Steam Input превращает почти любой геймпад в стандартный XInput-контроллер.": "Steam Input turns almost any gamepad into a standard XInput controller.",
 "Steam Input: один профиль для любого геймпада": "Steam Input: one profile for any gamepad",
 "Steam Input: улучшенная поддержка гироскопа на ПК": "Steam Input: improved gyro support on PC",
 "Steering Inside: {n}–{n} для геймпадов на Холле, {n}–{n} для потенциометров с лёгким дрейфом.": "Steering Inside: {n}–{n} for Hall Effect gamepads, {n}–{n} for potentiometers with slight drift.",
 "Steering Linearity ниже {n} делает руль острее у центра, выше — мягче.": "Steering Linearity below {n} makes the steering sharper near the center, above — softer.",
 "Steering Outside: {n}–{n}, чтобы стик давал полный угол поворота.": "Steering Outside: {n}–{n}, so the stick gives the full steering angle.",
 "TMR-стики и триггеры Холла": "TMR sticks and Hall Effect triggers",
 "TMR-стики с регулировкой натяжения": "TMR sticks with adjustable tension",
 "USB-C зарядка": "USB-C charging",
 "USB-C, Bluetooth LE и Xbox Wireless": "USB-C, Bluetooth LE, and Xbox Wireless",
 "VCM Force-Switching: клик {n} мм, адаптивный {n} мм, гибрид": "VCM Force-Switching: click {n} mm, adaptive {n} mm, hybrid",
 "Vader {n} Pro — геймпад, который я ставлю на ПК, когда не хочу заморачиваться выбором. Стики Холла с регулировкой натяжения хорошо ложатся в руку: в гонках я ослабляю натяжение. Триггеры {n}-в-{n} — реально полезная штука: линейные Холла для Forza, микропереключатели для быстрых нажатий. Из минусов — замеры Gamepadla показывают, что стики отстают от кнопок ({n} мс по кабелю), и аккумулятор на {n} мАч не рекордный. Для своих денег — отличный выбор.": "The Vader {n} Pro is the gamepad I pick for PC when I don't want to overthink the choice. Hall Effect sticks with adjustable tension sit well in the hand: for racing I loosen the tension. The {n}-in-{n} triggers are genuinely useful: linear Hall Effect for Forza, microswitches for fast presses. On the downside, Gamepadla measurements show the sticks lag behind the buttons ({n} ms wired), and the {n} mAh battery isn't a record-setter. For the money, an excellent choice.",
 "Vader {n}S — тот случай, когда лицензия Xbox не делает геймпад скучным. Кольца натяжения на стиках и переключаемые триггеры FORCESWITCH дают гибкость, которой нет у обычного Xbox-контроллера, а задержка стиков в районе {n}–{n} мс на фоне Vader {n} Pro выглядит прыжком вперёд. Честно: гироскопа нет, и это единственное, что меня остановило бы, если он нужен. Для Xbox и ПК без костылей — один из лучших вариантов.": "The Vader {n}S is a case where the Xbox license doesn't make a gamepad boring. Tension rings on the sticks and switchable FORCESWITCH triggers give flexibility a regular Xbox controller lacks, and stick latency around {n}–{n} ms looks like a leap forward next to the Vader {n} Pro. Honestly: there's no gyro, and that's the only thing that would stop me if you need one. For Xbox and PC with no workarounds, it's one of the best options.",
 "Web-версия": "Web version",
 "X-Haptics: VCM + роторы": "X-Haptics: VCM + rotors",
 "XBOX ONE · {n} Гц": "XBOX ONE · {n} Hz",
 "XInput или DInput: что выбрать": "XInput or DInput: which to choose",
 "XInput поддерживается почти всеми современными играми, DInput нужен старым играм и эмуляторам.": "XInput is supported by almost all modern games; DInput is needed for older games and emulators.",
 "Xbox One Rev. {n} — мой «геймпад на всякий случай». Он стоит копейки, подключается по Bluetooth или Xbox Wireless и работает везде. Micro-USB давно устарел, а опрос {n} Гц и задержка стиков около {n} мс для соревновательных шутеров маловаты. Зато для гонок, платформеров и игр с друзьями — всё в порядке, а батарейки AA меняются за секунду.": "The Xbox One Rev. {n} is my \"just in case\" gamepad. It costs next to nothing, connects over Bluetooth or Xbox Wireless, and works everywhere. Micro-USB is long outdated, and {n} Hz polling with stick latency around {n} ms is not enough for competitive shooters. But for racing, platformers, and games with friends it's all fine, and AA batteries swap in a second.",
 "Xbox Series X|S — геймпад, который работает без вопросов. USB-C, Bluetooth LE, Xbox Wireless — выбирай любой способ, Windows подхватит сразу. Крестовина лучше, чем у старого Xbox One, а Share — приятная мелочь. Но {n} Гц и ALPS — это потолок: тем, кому важна минимальная задержка, лучше смотреть в сторону G{n} Pro. Для обычного гейминга и совместимости — безопасный выбор.": "The Xbox Series X|S is a gamepad that just works. USB-C, Bluetooth LE, Xbox Wireless — pick any method, Windows picks it up right away. The D-pad is better than on the old Xbox One, and Share is a nice little extra. But {n} Hz and ALPS are the ceiling: if minimal latency matters to you, look toward the G{n} Pro. For regular gaming and compatibility, it's a safe choice.",
 "Xbox Wireless и Bluetooth": "Xbox Wireless and Bluetooth",
 "Xbox: обновлённые триггеры и улучшенное Bluetooth-соединение.": "Xbox: updated triggers and improved Bluetooth connection.",
 "ZD Ultimate Legend — это геймпад про цифры. Опрос в несколько тысяч герц по проводу и задержка меньше миллисекунды звучат как маркетинг, и я бы хотел увидеть независимый замер на Gamepadla — пока опираюсь на паспорт. В руках он приятный, модульные стики — удобно. Работает отлично, но заметной разницы с Apex {n} в играх я не ощутил: человеческая реакция не измеряется в тысячных долях секунды. Берите ради характеристик и модульности.": "The ZD Ultimate Legend is a gamepad about numbers. Polling of several thousand hertz when wired and latency under a millisecond sound like marketing, and I'd like to see an independent Gamepadla measurement — for now I rely on the spec sheet. It feels good in the hand, and the modular sticks are convenient. It works great, but I didn't feel a noticeable difference from the Apex {n} in games: human reaction isn't measured in thousandths of a second. Get it for the specs and modularity.",
 "[{n} г]": "[{n} g]",
 "[{n} месяцев]": "[{n} months]",
 "[{n} часов]": "[{n} hours]",
 "[Геймпад]": "[Gamepad]",
 "[Да, XInput]": "[Yes, XInput]",
 "[Игра {n}]": "[Game {n}]",
 "[НАЗВАНИЕ ГЕЙМПАДА]": "[GAMEPAD NAME]",
 "[НАЗВАНИЕ]": "[NAME]",
 "[НАЗВАНИЕ] | Gamepad Hub": "[NAME] | Gamepad Hub",
 "[НАЗВАНИЕ] — Gamepad Hub": "[NAME] — Gamepad Hub",
 "[Одна честная фраза без «рекомендуем»]": "[One honest phrase without \"we recommend\"]",
 "[Одно честное предложение о сути устройства]": "[One honest sentence about what the device is]",
 "[Честный опыт: как ведёт себя в этой игре и почему]": "[Honest experience: how it behaves in this game and why]",
 "[Честный опыт]": "[Honest experience]",
 "[минус {n}]": "[con {n}]",
 "[плюс {n}]": "[pro {n}]",
 "https://github.com/ваш-username/gamepad-hub/discussions/{n}": "https://github.com/your-username/gamepad-hub/discussions/{n}",
 "vWeb-версия": "Web version",
 "vВстроено в Steam": "Built into Steam",
 "{n} ГГц": "{n} GHz",
 "{n} ГГц: задержка на {n}–{n} мс выше, нужен USB-порт под донгл, автономность {n}–{n} часов.": "{n} GHz: latency {n}–{n} ms higher, needs a USB port for the dongle, battery life {n}–{n} hours.",
 "{n} Гц по кабелю и донглу": "{n} Hz wired and over the dongle",
 "{n} МБ": "{n} MB",
 "{n} вибромоторов, гироскоп": "{n} vibration motors, gyro",
 "{n} г": "{n} g",
 "{n} доп. кнопок": "{n} extra buttons",
 "{n} доп. кнопок: M{n}/M{n}, LM/RM, C/Z": "{n} extra buttons: M{n}/M{n}, LM/RM, C/Z",
 "{n} задние кнопки + C/Z": "{n} rear buttons + C/Z",
 "{n} задние кнопки, гироскоп": "{n} rear buttons, gyro",
 "{n} кнопок": "{n} buttons",
 "{n} месяцев": "{n} months",
 "{n} мин": "{n} min",
 "{n} мотора вибрации": "{n} vibration motors",
 "{n} ноября {n}": "November {n}, {n}",
 "{n} обзор": "{n} review",
 "{n} обзора": "{n} reviews",
 "{n} обзоров": "{n} reviews",
 "{n} октября {n}": "October {n}, {n}",
 "{n} позиции": "{n} items",
 "{n} позиций": "{n} items",
 "{n} позиция": "{n} item",
 "{n} режима триггеров VCM Force-Switching": "{n} VCM Force-Switching trigger modes",
 "{n} часов": "{n} hours",
 "{n}+ Гц · HALL/TMR": "{n}+ Hz · HALL/TMR",
 "{n}-в-{n}: линейные Холла или микропереключатели": "{n}-in-{n}: linear Hall Effect or microswitches",
 "{n}-осевой гироскоп и тачпад": "{n}-axis gyro and touchpad",
 "{n}-позиционные ограничители триггеров": "{n}-position trigger locks",
 "{n}-позиционные ограничители хода": "{n}-position travel limiters",
 "~{n} часов": "~{n} hours",
 "© {n} Gamepad Hub. Все права защищены.": "© {n} Gamepad Hub. All rights reserved.",
 "· найдено": "· found",
 "· слот": "· slot",
 "Ёмкий аккумулятор": "Large battery",
 "Ёмкий аккумулятор {n} мАч": "Large {n} mAh battery",
 "Автономность": "Battery life",
 "Автономность:": "Battery life:",
 "Адаптивные силовые (Force Feedback)": "Adaptive force (Force Feedback)",
 "Адаптивные триггеры": "Adaptive triggers",
 "Адаптивные триггеры + Haptic Feedback": "Adaptive triggers + Haptic Feedback",
 "Адаптивные триггеры и тактильная отдача Haptic Feedback, {n}-осевой гироскоп, тачпад и потенциометры ALPS. Опрос {n} Гц, после разгона на ПК — до {n} Гц. Аккумулятор {n} мАч.": "Adaptive triggers and Haptic Feedback, {n}-axis gyro, touchpad, and ALPS potentiometers. {n} Hz polling, up to {n} Hz after overclocking on PC. {n} mAh battery.",
 "Адаптивные триггеры, вибрация и световая панель DualSense на ПК": "DualSense adaptive triggers, vibration, and light bar on PC",
 "Аккумулятор {n} мАч": "{n} mAh battery",
 "Аккумулятор {n} мАч, док-станция в комплекте": "{n} mAh battery, dock included",
 "Аккумулятор всего {n} мАч": "Battery is only {n} mAh",
 "Аксессуары | Gamepad Hub": "Accessories | Gamepad Hub",
 "Аксессуары для геймпадов": "Gamepad accessories",
 "Аксессуары и допы": "Accessories and add-ons",
 "Аксессуары — Gamepad Hub": "Accessories — Gamepad Hub",
 "Актуальный геймпад Microsoft: гибридная крестовина, кнопка Share, импульсные триггеры, USB-C, Bluetooth LE и Xbox Wireless. Опрос {n} Гц, потенциометры ALPS, питание от {n}×AA.": "Microsoft's current gamepad: hybrid D-pad, Share button, impulse triggers, USB-C, Bluetooth LE, and Xbox Wireless. {n} Hz polling, ALPS potentiometers, powered by {n}×AA.",
 "Альтернативы": "Alternatives",
 "Альтернативы в этой цене": "Alternatives at this price",
 "Аркада": "Arcade",
 "База замеров, обзоров и настроек геймпадов": "Database of gamepad measurements, reviews, and settings",
 "База замеров, обзоров и настроек геймпадов. Реальные цифры задержек, тест стиков в браузере и рабочие сетапы в первую очередь для гоночных игр серии Forza Horizon.": "Database of gamepad measurements, reviews, and settings. Real latency numbers, an in-browser stick test, and working setups, primarily for the Forza Horizon racing series.",
 "База знаний": "Knowledge Base",
 "База знаний и инструкции": "Knowledge base and guides",
 "Батарея": "Battery",
 "Батарея встроенная и неменяемая. После {n}-{n} лет активного использования ёмкость падает на {n}-{n}%. В этот момент рекомендуется замена устройства.": "The battery is built in and non-replaceable. After {n}-{n} years of heavy use, capacity drops by {n}-{n}%. At that point, replacing the device is recommended.",
 "Без костылей в Windows": "No workarounds on Windows",
 "Без родного софта": "Without the official software",
 "Без софта": "No software needed",
 "Беспровод, мс": "Wireless, ms",
 "Беспроводной геймпад": "Wireless gamepad",
 "Беспроводной геймпад до {n} ₽ с USB-C и Bluetooth": "Wireless gamepad under {n} ₽ with USB-C and Bluetooth",
 "Беспроводной геймпад с USB-C и Bluetooth {n}. Работает в Windows {n} без родного софта как XInput-устройство. Вибрация есть, гироскоп отсутствует. Заряда хватает на {n} часов активного использования.": "Wireless gamepad with USB-C and Bluetooth {n}. Works in Windows {n} without the official software as an XInput device. Vibration is present, no gyro. A charge lasts {n} hours of active use.",
 "Богатый на функции геймпад, но задержка стиков портит впечатление в динамичных играх.": "A feature-rich gamepad, but stick latency spoils the experience in fast-paced games.",
 "Более высокая точность и стабильность около центра.": "Higher precision and stability near the center.",
 "Большинство геймпадов переключаются зажатием кнопки при включении (см. инструкцию).": "Most gamepads switch modes by holding a button while powering on (see the manual).",
 "Большинство обзоров геймпадов написаны по пресс-релизам производителей или сняты в формате рекламных роликов. Там нет контекста: в каких играх геймпад удобен, а в каких нет. Нет информации о том, работает ли он без родного софта. Нет честных минусов.": "Most gamepad reviews are written from manufacturers' press releases or filmed as promo videos. They lack context: which games the gamepad is comfortable in and which not. No information on whether it works without the official software. No honest downsides.",
 "Быстрое подключение по Bluetooth {n}": "Fast Bluetooth {n} connection",
 "Быстрый дрейф стиков через месяц — типичный признак дешёвых потенциометров.": "Stick drift after a month is a typical sign of cheap potentiometers.",
 "В Forza все параметры лежат в Настройки → Управление → Advanced Controls. Стартовая точка для большинства геймпадов — минимальная внутренняя зона и линейность {n}.": "In Forza all parameters are under Settings → Controls → Advanced Controls. The starting point for most gamepads is a minimal inner deadzone and linearity {n}.",
 "В Windows {n}/{n} перейдите в Параметры → Устройства → Геймпады. Если стики дрейфят, используйте x{n}ce для софт-калибровки. Это бесплатное приложение доступно на GitHub.": "In Windows {n}/{n}, go to Settings → Devices → Gamepads. If the sticks drift, use x{n}ce for software calibration. This free app is available on GitHub.",
 "В аркадных гонках геймпад показывает себя отлично. Стики достаточно отзывчивые для управления дрифтом, триггеры удобные. Вибрация работает корректно и не мешает.": "In arcade racing the gamepad performs great. The sticks are responsive enough for drifting, and the triggers are comfortable. Vibration works correctly and doesn't get in the way.",
 "В аркадных играх геймпад работает идеально. Крестовина чёткая, кнопки отзывчивые. Для платформеров и beat 'em up это отличный бюджетный вариант.": "In arcade games the gamepad works perfectly. The D-pad is crisp and the buttons are responsive. For platformers and beat 'em ups it's an excellent budget option.",
 "В гонках и RPG выше {n} Гц заметного выигрыша обычно нет — важнее качество стика.": "In racing and RPGs, going above {n} Hz usually brings no noticeable gain — stick quality matters more.",
 "В играх без настроек используйте Steam Input: «Мёртвая зона» и «Кривая отклика».": "In games without settings, use Steam Input: \"Deadzone\" and \"Response Curve\".",
 "В настройках раскладки меняйте кнопки, мёртвые зоны и включайте гироскоп.": "In the layout settings, remap buttons, adjust deadzones, and enable the gyro.",
 "В основе базы лежат замеры задержки по методике Gamepadla при подключении по проводу, {n} ГГц и Bluetooth, а также практический опыт использования в гоночной серии Forza Horizon. Помимо обзоров, на сайте доступны браузерный тестер стиков и курков, проверенные утилиты для Windows и таблица сетапов комьюнити Forza Hall.": "The database is built on latency measurements using the Gamepadla methodology over Wired, {n} GHz, and Bluetooth, plus hands-on experience in the Forza Horizon racing series. Besides reviews, the site offers an in-browser stick and trigger tester, vetted Windows utilities, and a table of setups from the Forza Hall community.",
 "В свежем обновлении Steam Input появились улучшенная калибровка гироскопа и новые режимы его работы.": "The latest Steam Input update brings improved gyro calibration and new gyro modes.",
 "В тестере проверьте число кнопок и осей: у копий часто нет гироскопа или адаптивных триггеров.": "In the tester, check the number of buttons and axes: knockoffs often lack a gyro or adaptive triggers.",
 "В шутерах, файтингах и ритм-играх разницу в {n}–{n} мс при опыте можно почувствовать.": "In shooters, fighting games, and rhythm games, with experience you can feel a difference of {n}–{n} ms.",
 "Ваш контроллер": "Your controller",
 "Вердикт": "Verdict",
 "Вес": "Weight",
 "Вес и пластик: копии заметно легче или шероховатые, швы корпуса неровные.": "Weight and plastic: knockoffs are noticeably lighter or rough, with uneven body seams.",
 "Вес:": "Weight:",
 "Вибрация": "Vibration",
 "Вибрация работает везде, не только в фирменных приложениях": "Vibration works everywhere, not just in the official apps",
 "Видео": "Video",
 "Включение гиро по касанию стика или по удержанию кнопки.": "Enable the gyro by touching the stick or holding a button.",
 "Включите Steam Input в параметрах контроллера. Это позволит использовать геймпад во всех играх библиотеки, даже тех, которые не знают про Apex {n}.": "Enable Steam Input in the controller settings. This lets you use the gamepad in every game in your library, even ones that don't know about the Apex {n}.",
 "Внешнюю зону ставьте {n}–{n}%, чтобы стик достигал максимума.": "Set the outer zone to {n}–{n}% so the stick reaches its maximum.",
 "Внутренняя и внешняя мёртвая зона, кривые отклика.": "Inner and outer deadzone, response curves.",
 "Все": "All",
 "Все контроллеры": "All controllers",
 "Все цены указаны на момент покупки, не рекомендованные": "All prices are as of purchase, not recommended retail",
 "Встроенный аккумулятор": "Built-in battery",
 "Встроено в Steam": "Built into Steam",
 "Встроено в Steam. Поддержка любого геймпада в Steam-играх, кастомизация кнопок, гироскоп, макросы. Бесплатно.": "Built into Steam. Support for any gamepad in Steam games, button customization, gyro, macros. Free.",
 "Высокая цена": "High price",
 "Высокая частота опроса": "High polling rate",
 "Выходят беспроводные донглы с частотой опроса {n} Гц": "Wireless dongles with {n} Hz polling rate are coming out",
 "ГАЙДЫ": "GUIDES",
 "Где купить": "Where to buy",
 "Где купить / Актуальные цены": "Where to buy / Current prices",
 "Геймпад": "Gamepad",
 "Геймпад для тех, кто гонится за минимальной задержкой по проводу, но цифры пока по паспорту.": "A gamepad for those chasing minimal wired latency, but the numbers are still from the spec sheet.",
 "Геймпад с опросом {n} Гц, стиками Холла с регулировкой натяжения {n}–{n} gf и триггерами {n}-в-{n} (линейные Холла или микропереключатели). Есть {n} задние кнопки плюс C/Z, гироскоп и аккумулятор на {n} мАч.": "Gamepad with {n} Hz polling, Hall Effect sticks with adjustable tension {n}–{n} gf, and {n}-in-{n} triggers (linear Hall Effect or microswitches). It has {n} rear buttons plus C/Z, a gyro, and a {n} mAh battery.",
 "Геймпад:": "Gamepad:",
 "Геймпад: не подключён · нажмите любую кнопку на контроллере для определения": "Gamepad: not connected · press any button on the controller to detect it",
 "Геймпадов": "Gamepads",
 "Геймпады сообщества": "Community Gamepads",
 "Гироскоп": "Gyro",
 "Главная": "Home",
 "Гонки": "Racing",
 "Готовые наборы от коммьюнити смотрите во вкладке «Forza Hall».": "Ready-made community setups are in the \"Forza Hall\" tab.",
 "Гц": "Hz",
 "Гц (": "Hz (",
 "Да": "Yes",
 "Да, DualMotor": "Yes, DualMotor",
 "Данные Gamepadla обновлены:": "Gamepadla data updated:",
 "Данные не заполнены": "No data filled in",
 "Датчики Холла vs потенциометры": "Hall Effect sensors vs potentiometers",
 "Дешёвый и проверенный геймпад. Устаревший разъём и {n} Гц — цена возраста.": "A cheap, proven gamepad. The outdated connector and {n} Hz are the price of age.",
 "Дисциплина": "Discipline",
 "Длинные гонки на выносливость (TORA {n}h) и ливреи; важна стабильность отклика стика на изношенной резине.": "Long endurance races (TORA {n}h) and liveries; stick response consistency matters on worn tires.",
 "Для аркад": "For arcade games",
 "Для гонок": "For racing",
 "Для гонок уменьшайте внутреннюю зону руления до {n}–{n}% и правьте линейность.": "For racing, reduce the inner steering deadzone to {n}–{n}% and adjust linearity.",
 "Для игр без поддержки DualSense включите Steam Input и добавьте игру в Steam.": "For games without DualSense support, enable Steam Input and add the game to Steam.",
 "Для игр не из Steam: «Добавить игру» → «Добавить стороннюю игру» и запускайте через Steam.": "For non-Steam games: \"Add a Game\" → \"Add a Non-Steam Game\" and launch through Steam.",
 "Для известных тегов подбирается автоматически": "Picked automatically for known tags",
 "Для кого подходит": "Who it's for",
 "Для старых игр используйте обёртки вроде x{n}ce или Steam Input.": "For older games, use wrappers like x{n}ce or Steam Input.",
 "Для файтингов": "For fighting games",
 "Для шутеров": "For shooters",
 "До {n} {n} ₽": "Up to {n} {n} ₽",
 "До {n} часов автономности": "Up to {n} hours of battery life",
 "До {n} часов от аккумулятора": "Up to {n} hours on the battery",
 "Добавить свой сетап": "Add your setup",
 "Добавьте свой ник, клуб, модель геймпада и кривые стиков через Pull Request на GitHub или кнопку «Добавить свой сетап».": "Add your nickname, club, gamepad model and stick curves via a Pull Request on GitHub or the \"Add your setup\" button.",
 "Добавьте устройство в Windows: Параметры → Bluetooth → «Беспроводной контроллер».": "Add the device in Windows: Settings → Bluetooth → \"Wireless Controller\".",
 "Док-станция в комплекте": "Dock included",
 "Долгая батарея — {n} часов на одной зарядке": "Long battery life — {n} hours per charge",
 "Донгл {n} ГГц": "{n} GHz dongle",
 "Донгл обычно идёт в комплекте или продаётся отдельно.": "The dongle usually comes in the box or is sold separately.",
 "Донгл по замерам только у {n}S Pro": "Dongle measured only on the {n}S Pro",
 "Дорогой": "Expensive",
 "Дорогой по сравнению с обычным Xbox": "Expensive compared to a standard Xbox controller",
 "Дороже Vader {n} Pro": "More expensive than the Vader {n} Pro",
 "Достижения": "Achievements",
 "Драйвер": "Driver",
 "Драйверы": "Drivers",
 "Драйверы и утилиты": "Drivers and Utilities",
 "Драйверы и утилиты | Gamepad Hub": "Drivers and Utilities | Gamepad Hub",
 "Драйверы и утилиты — Gamepad Hub": "Drivers and Utilities — Gamepad Hub",
 "Драйверы, прошивки и утилиты": "Drivers, Firmware and Utilities",
 "Дрейф стиков: диагностика и что делать": "Stick drift: diagnosis and what to do",
 "Дрейф — самопроизвольное смещение стика в нейтральном положении.": "Drift is a stick moving on its own while in the neutral position.",
 "Единственная проблема — отсутствие тонкой настройки зон мёртвых стиков в самом геймпаде. Приходится настраивать в игре.": "The only problem is the lack of fine stick deadzone tuning on the gamepad itself. You have to set it up in the game.",
 "Если вы много играете в шутеры и гонки — выбирайте Холл.": "If you play a lot of shooters and racing games, go for Hall Effect.",
 "Если вы нашли ошибку в обзоре или хотите предложить геймпад для тестирования — создайте обсуждение или Pull Request в": "If you found a mistake in a review or want to suggest a gamepad for testing, open a discussion or a Pull Request on",
 "Если вы только начинаете с PC-гейминга или переходите со Steam Deck, Apex {n} — один из самых безопасных вариантов. Он не разочарует, не сломается через месяц, и не потребует лишних трат на софт. Просто используйте его и получайте удовольствие от игр.": "If you're just starting out with PC gaming or moving over from a Steam Deck, the Apex {n} is one of the safest options. It won't disappoint, won't break in a month, and won't require extra spending on software. Just use it and enjoy your games.",
 "Если геймпад отваливается — отключите экономию энергии для Bluetooth-адаптера в диспетчере устройств.": "If the gamepad keeps dropping out, turn off power saving for the Bluetooth adapter in Device Manager.",
 "Если геймпад перестал работать, переподключитесь через Bluetooth. Если проблема не решилась, обновите драйверы контроллера в диспетчере устройств Windows.": "If the gamepad stops working, reconnect it over Bluetooth. If that doesn't fix it, update the controller drivers in Windows Device Manager.",
 "Если дрейф больше {n} — меняйте модуль стика или геймпад по гарантии.": "If drift is greater than {n}, replace the stick module or get the gamepad replaced under warranty.",
 "Если игра не видит геймпад — переключите режим на XInput.": "If the game doesn't see the gamepad, switch the mode to XInput.",
 "Если играете по {n}+ часа подряд — берите модель, которую можно использовать по кабелю во время зарядки.": "If you play {n}+ hours in a row, get a model you can use wired while charging.",
 "Если не помогает — используйте USB-кабель или {n} ГГц-донгл.": "If that doesn't help, use a USB cable or the {n} GHz dongle.",
 "Если не работает": "If it doesn't work",
 "Если нужна точность для шутеров и кроссплатформенность, лучше доплатить за официальный геймпад Microsoft. Работает везде из коробки.": "If you need shooter accuracy and cross-platform support, it's better to pay extra for the official Microsoft controller. It works everywhere out of the box.",
 "Жанр": "Genre",
 "Жанр: [жанр]": "Genre: [genre]",
 "За {n} ₽ вы получаете полнофункциональный беспроводной геймпад с вибрацией, приличным временем работы и совместимостью практически со всем софтом. Он не идеален для шутеров и не заменит DualSense для эксклюзивных игр PS{n}, но для всего остального — отличный выбор.": "For {n} ₽ you get a full-featured wireless gamepad with rumble, decent battery life and compatibility with nearly all software. It isn't ideal for shooters and won't replace the DualSense for PS{n} exclusives, but for everything else it's an excellent choice.",
 "За что брать": "Why buy it",
 "Задержка и частота опроса: на что смотреть": "Latency and polling rate: what to look at",
 "Задержка по донглу {n} ГГц": "Latency over {n} GHz dongle",
 "Задержка по кабелю": "Wired latency",
 "Задержка по кабелю меньше {n} мс": "Wired latency under {n} ms",
 "Задержка по радиоканалу {n} ГГц приближается к проводному подключению.": "Latency over the {n} GHz radio link comes close to a wired connection.",
 "Задержка стиков {n} мс по кабелю и {n} мс по донглу": "Stick latency {n} ms wired and {n} ms over the dongle",
 "Задержка стиков: {n} мс по кабелю": "Stick latency: {n} ms wired",
 "Задержка, автономность и цена: что выбрать для ПК.": "Latency, battery life and price: what to choose for PC.",
 "Задержка:": "Latency:",
 "Задержка: чем меньше, тем лучше": "Latency: lower is better",
 "Задержки (Gamepadla)": "Latency (Gamepadla)",
 "Задержки взяты по паспорту, независимого замера Gamepadla у меня нет": "Latency figures are from the spec sheet; I don't have an independent Gamepadla measurement",
 "Зажмите кнопки PS + Create до быстрого мигания световой панели.": "Hold the PS + Create buttons until the light bar blinks rapidly.",
 "Закрыть": "Close",
 "Замена батарей": "Battery replacement",
 "Замеры Gamepadla: нажатие кнопки, лучший из режимов «провод / {n} ГГц»": "Gamepadla measurements: button press, best of the \"Wired / {n} GHz\" modes",
 "Замеры, обзоры и настройки геймпадов": "Measurements, reviews and settings for gamepads",
 "Заметный выигрыш в файтингах и шутерах.": "A noticeable advantage in fighting games and shooters.",
 "Запустите «Test Circularity» и прокрутите стики по кругу: фигура должна быть ровной окружностью.": "Run \"Test Circularity\" and rotate the sticks in a circle: the shape should be a smooth circle.",
 "Заряд, хранение, чистка шляпок стиков.": "Charging, storage, cleaning the stick caps.",
 "Зарядные станции, сменные стики, накладки и другие полезные дополнения. Все позиции проверены на совместимость с геймпадами из нашей базы.": "Charging stations, replacement sticks, grips and other useful add-ons. Every item has been checked for compatibility with the gamepads in our database.",
 "Защита от грязи": "Dirt protection",
 "Здесь могли быть ваши настройки": "Your settings could be here",
 "Здесь начинаются проблемы. Стики недостаточно точные для прицеливания на средних и дальних дистанциях. В ближнем бою играть можно, но для соревновательного уровня этот геймпад не подходит.": "This is where the problems start. The sticks aren't accurate enough for aiming at medium and long range. Close combat is playable, but this gamepad isn't suitable for competitive play.",
 "Здесь собраны подробные обзоры и сравнения контроллеров для гоночных игр: от массовых моделей до кастомных решений на датчиках Холла и TMR. В каталоге нет рекламных интеграций и пересказа пресс-релизов: акцент сделан на реальных характеристиках, эргономике и поведении стиков и триггеров в игре.": "Here you'll find detailed reviews and comparisons of controllers for racing games: from mass-market models to custom Hall Effect and TMR builds. The catalog has no ad integrations or press-release rewrites: the focus is on real specs, ergonomics, and how the sticks and triggers behave in game.",
 "Значения приведены по паспорту, не по моему замеру": "Values are from the spec sheet, not my own measurement",
 "Золотая середина по цене с Hall Effect стиками. Нет гироскопа, но стики точнее и не будет дрифта.": "The sweet spot on price with Hall Effect sticks. No gyro, but the sticks are more accurate and won't drift.",
 "Игрок": "Player",
 "Идеален для Soulslike игр. Вибрация помогает чувствовать каждый удар и отскоки врагов. Хватка удобна даже при многочасовых сеансах. Единственное — стики слегка иррадиируют во время интенсивного боя, но для RPG это не критично.": "Ideal for Soulslike games. The rumble helps you feel every hit and enemy recoil. The grip is comfortable even in multi-hour sessions. The only thing is that the sticks wobble slightly during intense combat, but that's not critical for RPGs.",
 "Измените запрос или сбросьте фильтр.": "Change your query or reset the filter.",
 "Измерьте дрейф в тестере и поставьте внутреннюю зону чуть выше этого значения.": "Measure the drift in the tester and set the inner deadzone slightly above that value.",
 "Износа, как у потенциометров, нет — дрейф по-прежнему не страшен.": "There's no wear like with potentiometers, so drift is still not a concern.",
 "Импульсные виброкурки": "Impulse rumble motors",
 "Импульсные триггеры": "Impulse triggers",
 "Импульсные триггеры, гибридная крестовина": "Impulse triggers, hybrid D-pad",
 "Инструкции по настройке геймпадов, подключению и уходу. Всё проверено на практике, без воды.": "Instructions for setting up, connecting and caring for gamepads. Everything is tested in practice, no fluff.",
 "Инструкций": "Guides",
 "Искать": "Search",
 "Использую": "In use",
 "Источник": "Source",
 "Исходный код и база данных": "Source code and database",
 "Итоговые мысли": "Final thoughts",
 "Итоговый вердикт": "Final verdict",
 "Кабель": "Wired",
 "Кабель <{n} мс (кнопки) / ~{n} мс (стики), донгл <{n} мс, опрос до {n}–{n} Гц по кабелю": "Wired <{n} ms (buttons) / ~{n} ms (sticks), dongle <{n} ms, polling up to {n}–{n} Hz wired",
 "Кабель {n} мс, BT {n} мс (кнопки), опрос {n} Гц (до {n} Гц после разгона на ПК)": "Wired {n} ms, BT {n} ms (buttons), polling {n} Hz (up to {n} Hz after overclocking on PC)",
 "Кабель {n} мс, Xbox Wireless донгл {n} мс, BT {n} мс (кнопки)": "Wired {n} ms, Xbox Wireless dongle {n} ms, BT {n} ms (buttons)",
 "Кабель {n} мс, донгл {n} ГГц {n} мс (кнопки), опрос {n} Гц": "Wired {n} ms, {n} GHz dongle {n} ms (buttons), polling {n} Hz",
 "Кабель {n} мс, донгл {n} мс, BT {n} мс (кнопки), опрос {n} Гц": "Wired {n} ms, dongle {n} ms, BT {n} ms (buttons), polling {n} Hz",
 "Кабель ~{n} мс, Xbox Wireless ~{n} мс, BT ~{n} мс (кнопки), {n} Гц": "Wired ~{n} ms, Xbox Wireless ~{n} ms, BT ~{n} ms (buttons), {n} Hz",
 "Кабель ~{n} мс, донгл ~{n} мс (оценка по паспорту), {n} Гц Flysync": "Wired ~{n} ms, dongle ~{n} ms (estimated from spec sheet), {n} Hz Flysync",
 "Каждый геймпад покупается на личные средства": "Every gamepad is bought with my own money",
 "Как заставить Steam видеть геймпад и переназначить кнопки.": "How to make Steam see your gamepad and remap buttons.",
 "Как отличить дрейф от грязи и когда нужен ремонт.": "How to tell drift from dirt and when you need a repair.",
 "Как отличить подделку DualSense и Xbox Controller": "How to spot a fake DualSense or Xbox Controller",
 "Как проверить новый геймпад при получении": "How to check a new gamepad on arrival",
 "Как проверить стик на дрейф за минуту": "How to check a stick for drift in a minute",
 "Как продлить жизнь батареи и стиков": "How to extend battery and stick life",
 "Как убрать мёртвые зоны в играх": "How to remove deadzones in games",
 "Калибровка стиков": "Stick calibration",
 "Калибровка через joy.cpl и проверка дрейфа и мёртвых зон в нашем тестере": "Calibration via joy.cpl and checking drift and deadzones in our tester",
 "Канал на Twitch ↗": "Twitch channel ↗",
 "Каталог обзоров": "Reviews Catalog",
 "Каталог проверенных файлов для геймпадов. Все ссылки ведут на официальные источники. Обсуждения ведутся в GitHub Discussions.": "A catalog of verified files for gamepads. All links lead to official sources. Discussions take place in GitHub Discussions.",
 "Качество пластика среднее": "Average plastic quality",
 "Киберспортивный шутер": "Esports shooter",
 "Киберспортсмены и профессиональные игроки": "Esports athletes and professional players",
 "Классический Xbox One геймпад: опрос {n} Гц, потенциометры ALPS, импульсные виброкурки. Подключение по Micro-USB, Bluetooth или Xbox Wireless донглу, питание от {n}×AA.": "The classic Xbox One gamepad: {n} Hz polling, ALPS potentiometers, impulse rumble motors. Connects via Micro-USB, Bluetooth or the Xbox Wireless dongle, powered by {n}×AA.",
 "Кнопка Share": "Share button",
 "Кнопки": "Buttons",
 "Кнопки издают звук при нажатии, иногда раздражает": "Buttons make a noise when pressed, which can be annoying",
 "Команда": "Team",
 "Команда (ESV, K{n}Z, F{n}R или свой тег)": "Team (ESV, K{n}Z, F{n}R or your own tag)",
 "Комментарий о хвате / настройках": "Comment on grip / settings",
 "Коммьюнити ESV": "ESV community",
 "Коммьюнити ESV • Endurance / TORA": "ESV community • Endurance / TORA",
 "Коммьюнити ESV • Гайды и GT{n}": "ESV community • Guides and GT{n}",
 "Коммьюнити F{n}R": "F{n}R community",
 "Коммьюнити F{n}R • Соревновательные заезды": "F{n}R community • Competitive races",
 "Коммьюнити K{n}Z": "K{n}Z community",
 "Коммьюнити K{n}Z • Топ-тюнер и Rivals": "K{n}Z community • Top tuner and Rivals",
 "Коммьюнити K{n}Z • Чемпион Rivals": "K{n}Z community • Rivals champion",
 "Комфорт": "Comfort",
 "Контакты": "Contacts",
 "Кроссплатформенность": "Cross-platform",
 "Куплен": "Bought",
 "Куплен в": "Bought in",
 "Куплен в марте {n} · Опыт использования: {n} месяцев": "Bought in March {n} · Used for {n} months",
 "Лепестки: {n} фиксированных + {n} съёмных + {n} бампера": "Paddles: {n} fixed + {n} removable + {n} bumpers",
 "Лицензированный Xbox-геймпад с Холлом/TMR и переключаемыми триггерами.": "A licensed Xbox gamepad with Hall Effect/TMR and switchable triggers.",
 "Лицензия Xbox и быстрые стики в одном корпусе. Брать, если нужен Xbox-совместимый геймпад с Холлом/TMR.": "Xbox licensing and fast sticks in one body. Get it if you need an Xbox-compatible gamepad with Hall Effect/TMR.",
 "Лицензия Xbox по проводу, гироскоп на ПК": "Xbox licensing when wired, gyro on PC",
 "Лицензия Xbox только по проводу": "Xbox licensing only when wired",
 "Лицензия Xbox/PC, работает везде": "Xbox/PC licensed, works everywhere",
 "Личная база": "Personal database",
 "Личный проект Dual{n}ty. Замеры задержек, онлайн-тестер, софт для Windows и сетапы комьюнити.": "A personal project by Dual{n}ty. Latency measurements, an online tester, Windows software and community setups.",
 "Личный проект notdual{n}ty": "A personal project by notdual{n}ty",
 "Личный проект notdual{n}ty. Замеры задержек, онлайн-тестер, софт для Windows и сетапы комьюнити.": "A personal project by notdual{n}ty. Latency measurements, an online tester, Windows software and community setups.",
 "Лучшая работа с DualSense и другими геймпадами с гироскопом.": "Best handling of the DualSense and other gamepads with gyro.",
 "Лучшая тактильная отдача": "Best haptic feedback",
 "Лучшие стики во всей линейке Flydigi по замерам: {n} мс по кабелю. Дорого, но по задержке почти идеален.": "The best sticks in the entire Flydigi lineup by measurements: {n} ms wired. Expensive, but nearly perfect on latency.",
 "Лучшие тактильные ощущения в классе, но на ПК без Steam Input раскрывается не полностью.": "The best tactile feel in its class, but on PC it doesn't fully shine without Steam Input.",
 "Лучший баланс цены, задержки и функций в моей коллекции. Док в комплекте — приятный бонус.": "The best balance of price, latency and features in my collection. The included dock is a nice bonus.",
 "Лучший баланс цены, задержки и функций: TMR, Холл, оптика и док в комплекте.": "The best balance of price, latency and features: TMR, Hall Effect, optical and a dock included.",
 "Любая ОС с браузером": "Any OS with a browser",
 "Любители RPG и action-adventure игр": "RPG and action-adventure fans",
 "Любой DirectInput-геймпад": "Any DirectInput gamepad",
 "Любой геймпад": "Any gamepad",
 "Люди с ограниченным бюджетом (до {n} ₽)": "People on a limited budget (up to {n} ₽)",
 "Люди, предпочитающие PlayStation DualSense": "People who prefer the PlayStation DualSense",
 "МОЙ ОПЫТ ВЛАДЕНИЯ": "MY OWNERSHIP EXPERIENCE",
 "Маркировка на задней стороне должна быть чёткой и совпадать с коробкой.": "The markings on the back should be sharp and match the box.",
 "Март {n}": "March {n}",
 "Материал липнет к рукам при интенсивной игре": "The material gets sticky in the hands during intense play",
 "Меньше документации и софта, чем у Flydigi": "Less documentation and software than Flydigi",
 "Меньшее энергопотребление — геймпад дольше держит заряд.": "Lower power consumption means the gamepad holds its charge longer.",
 "Мета": "Meta",
 "Методология тестирования": "Testing methodology",
 "Минусы": "Cons",
 "Мировые рекорды в Rivals и популярные дорожные тюнинги для FH{n} / FH{n}.": "World records in Rivals and popular road tunes for FH{n} / FH{n}.",
 "Много функций и Force Feedback в триггерах, но стики по задержке на {n}–{n} мс — это заметный минус для шутеров.": "Lots of features and Force Feedback in the triggers, but sticks that are {n}–{n} ms slower on latency are a noticeable minus for shooters.",
 "Многократный чемпион ForzaRC и топ-пилот ESV в кольцевых сериях.": "Multiple-time ForzaRC champion and top ESV driver in circuit series.",
 "Модель": "Model",
 "Модель {n}": "Model {n}",
 "Модель геймпада *": "Gamepad model *",
 "Модульные стики Холл/TMR": "Modular Hall Effect/TMR sticks",
 "Модульные, Холл или TMR": "Modular, Hall Effect or TMR",
 "Мы сравнили последние ревизии Xbox Wireless Controller и Sony DualSense.": "We compared the latest revisions of the Xbox Wireless Controller and the Sony DualSense.",
 "Мёртвая зона нужна, чтобы дрейф не двигал камеру. Но слишком большая делает управление «ватным».": "A deadzone is there so drift doesn't move the camera. But too large a one makes the controls feel \"mushy\".",
 "Мёртвые зоны, линейность и триггеры для Forza Horizon и Motorsport.": "Deadzones, linearity and triggers for Forza Horizon and Motorsport.",
 "На ПК много функций работает только через Steam Input": "On PC, many features only work through Steam Input",
 "Навигация": "Navigation",
 "Нажмите каждую кнопку B{n}–B{n}, убедитесь, что нет залипаний и двойных срабатываний.": "Press each button B{n}–B{n} and make sure there is no sticking or double presses.",
 "Назначение действий клавиатуры на кнопки геймпада. Полезно для старых игр и эмуляторов. Условно-бесплатная (${n}).": "Maps keyboard actions to gamepad buttons. Useful for old games and emulators. Shareware (${n}).",
 "Например, ESV": "For example, ESV",
 "Настройка": "Setup",
 "Настройка DualSense на ПК без проводов": "Setting up DualSense on PC without wires",
 "Настройка геймпада для Forza: Advanced Controls": "Gamepad setup for Forza: Advanced Controls",
 "Настройки игры (Advanced Controls)": "Game settings (Advanced Controls)",
 "Не имеет лицензии Xbox": "No Xbox license",
 "Не имеет лицензии Xbox, на консолях не заведётся": "No Xbox license, won't work on consoles",
 "Не найден контейнер #": "Container not found: #",
 "Не оставляйте аккумулятор полностью разряженным надолго.": "Don't leave the battery fully discharged for long.",
 "Не подходит": "Not suitable",
 "Не тяните за кабель — берегите разъём USB.": "Don't pull on the cable — protect the USB port.",
 "Несколько привычек, которые заметно продлевают срок службы геймпада.": "A few habits that noticeably extend your gamepad's lifespan.",
 "Нестабильный Bluetooth в Windows — обычно вопрос настроек питания и помех.": "Unstable Bluetooth on Windows is usually a matter of power settings and interference.",
 "Нет": "No",
 "Нет адаптивных триггеров как в DualSense": "No adaptive triggers like the DualSense",
 "Нет гироскопа": "No gyro",
 "Нет гироскопа и задних кнопок": "No gyro or back buttons",
 "Нет гироскопа — не подойдёт для игр, требующих наклонов": "No gyro — not suitable for games that require tilting",
 "Нет данных замеров": "No measurement data",
 "Нет донгла {n} ГГц, только BT и провод": "No {n} GHz dongle, only BT and Wired",
 "Нет лицензии Xbox": "No Xbox license",
 "Нет регулировки натяжения стиков как у Flydigi": "No stick tension adjustment like Flydigi",
 "Нет сенсорной панели для быстрого доступа": "No touchpad for quick access",
 "Низкая задержка стиков (~{n}–{n} мс)": "Low stick latency (~{n}–{n} ms)",
 "Низкая цена": "Low price",
 "Никнейм / Gamertag *": "Nickname / Gamertag *",
 "Ничего не найдено": "Nothing found",
 "Ничего не найдено. Попробуйте другой запрос или тему.": "Nothing found. Try a different query or topic.",
 "Ничего не найдено. Попробуйте изменить запрос или фильтр.": "Nothing found. Try changing your query or filter.",
 "Но если вы играете в соревновательные шутеры или хотите геймпад \"на годы\" — лучше доплатить за Xbox Wireless Controller или {n}BitDo Ultimate с Hall Effect стиками.": "But if you play competitive shooters or want a gamepad \"for years\" — it's better to pay extra for the Xbox Wireless Controller or the {n}BitDo Ultimate with Hall Effect sticks.",
 "Новейший Flydigi с TMR и тройным режимом триггеров, но замеры пока оценочные.": "The newest Flydigi with TMR and a triple trigger mode, but the measurements are still estimates.",
 "Новые донглы {n} ГГц поддерживают опрос на {n} Гц, что уменьшает задержку до значений, близких к USB-кабелю.": "New {n} GHz dongles support {n} Hz polling, which reduces latency to values close to a USB cable.",
 "Новые модели переходят на TMR-стики вместо обычного Холла": "New models are switching to TMR sticks instead of regular Hall Effect",
 "О ПРОЕКТЕ": "ABOUT",
 "О проекте": "About",
 "О проекте и методика": "About and methodology",
 "О проекте — Gamepad Hub": "About — Gamepad Hub",
 "ОБНОВЛЕНИЯ": "UPDATES",
 "Обе": "Both",
 "Обзор": "Review",
 "Обзор Apex 5 — Gamepad Hub": "Apex 5 Review — Gamepad Hub",
 "Обзор Apex {n} | Gamepad Hub": "Apex {n} Review | Gamepad Hub",
 "Обзор →": "Review →",
 "Обзоры геймпадов | Gamepad Hub": "Gamepad Reviews | Gamepad Hub",
 "Обзоры — Gamepad Hub": "Reviews — Gamepad Hub",
 "Обновление клиента Steam добавило более гибкую калибровку и режимы гироприцеливания.": "A Steam client update added more flexible calibration and gyro aiming modes.",
 "Обновление прошивки геймпадов {n}BitDo. Добавляет поддержку новых платформ, исправляет баги подключения.": "Firmware update for {n}BitDo gamepads. Adds support for new platforms and fixes connection bugs.",
 "Обновление через USB-C. Улучшает работу адаптивных триггеров в PC-портах, исправляет дрифт стиков на ранних ревизиях.": "Update via USB-C. Improves adaptive trigger behavior in PC ports and fixes stick drift on early revisions.",
 "Обновлено": "Updated",
 "Обсудить": "Discuss",
 "Один из быстрейших игроков в асфальтовых дисциплинах Horizon, ездит на стандартном хвате без помощников.": "One of the fastest players in Horizon's asphalt disciplines, drives with a standard grip and no assists.",
 "Ожидание подключения контроллера...": "Waiting for a controller to connect...",
 "Он не претендует на звание лучшего, не имеет RGB-подсветки и не обещает революционные фичи. Это просто рабочий инструмент, который делает свою работу хорошо.": "It doesn't claim to be the best, has no RGB lighting and doesn't promise revolutionary features. It's just a working tool that does its job well.",
 "Онлайн": "Online",
 "Онлайн-проверка всех кнопок, стиков и триггеров. Показывает deadzone, кривые отклика, точные значения осей. Бесплатно.": "Online check of all buttons, sticks and triggers. Shows deadzone, response curves and exact axis values. Free.",
 "Опрос {n} Гц": "{n} Hz polling",
 "Опрос {n} Гц на ПК по кабелю и донглу {n} ГГц, лицензия Xbox (по проводу), стики Mag-Res TMR, триггеры Холла с механическими стопорами, оптические ABXY, гироскоп на ПК. В комплекте док-станция и аккумулятор {n} мАч.": "{n} Hz polling on PC over Wired and the {n} GHz dongle, Xbox license (Wired), Mag-Res TMR sticks, Hall Effect triggers with mechanical stops, optical ABXY, gyro on PC. Includes a dock and a {n} mAh battery.",
 "Опрос до {n}–{n} Гц по проводу": "Polling up to {n}–{n} Hz over Wired",
 "Опрос от {n} Гц": "Polling from {n} Hz",
 "Опрос, Гц": "Polling Rate, Hz",
 "Оптические ABXY": "Optical ABXY",
 "Ориентировочная цена": "Approximate price",
 "Ориентиры": "Benchmarks",
 "Осмотрите корпус: зазоры, скрип, люфт шляпок стиков.": "Inspect the body: gaps, creaking, stick cap wobble.",
 "Особенно заметно улучшение в шутерах, где гироскоп помогает точной доводке прицела.": "The improvement is especially noticeable in shooters, where the gyro helps with fine aim adjustment.",
 "Отдельная чувствительность по осям и сглаживание дрожания.": "Separate sensitivity per axis and jitter smoothing.",
 "Отклик": "Latency",
 "Отклик кнопок, мс": "Button Latency, ms",
 "Отклик стиков, мс": "Stick Latency, ms",
 "Отключайте вибрацию в меню, если не играете в активные игры. Это может увеличить время работы на {n}-{n}%. Заряжайте по USB-C, не используйте дешевые кабели.": "Turn off vibration in the menu if you're not playing action games. This can extend battery life by {n}-{n}%. Charge over USB-C and don't use cheap cables.",
 "Отключите энергосбережение адаптера в диспетчере устройств.": "Disable the adapter's power saving in Device Manager.",
 "Откройте Steam → Настройки → Контроллер и включите поддержку вашего типа геймпада.": "Open Steam → Settings → Controller and enable support for your gamepad type.",
 "Откройте онлайн-тестер на сайте и проверьте отклонение стиков в покое.": "Open the online tester on the site and check the stick deviation at rest.",
 "Открытый слот для комьюнити": "Open slot for the community",
 "Открыть": "Open",
 "Открыть Forza Hall": "Open Forza Hall",
 "Открыть Forza Hall →": "Open Forza Hall →",
 "Открыть обзор": "Open review",
 "Открыть репозиторий на GitHub ↗": "Open the repository on GitHub ↗",
 "Открыть тестер геймпада →": "Open Gamepad Tester →",
 "Отличная отдача и гироскоп, но на ПК многое завязано на Steam Input.": "Great feedback and gyro, but on PC a lot depends on Steam Input.",
 "Отличная сборка и эргономика": "Excellent build quality and ergonomics",
 "Отличная цена — {n} ₽ за качественный геймпад": "Great price — {n} ₽ for a quality gamepad",
 "Отлично подходит. Кнопки расположены удобно для множественных комбо. Вибрация дает хороший фидбек при атаках. Батарея держит весь день игры без подзарядки. Геймпад ощущается премиальнее, чем его цена.": "Works great. The buttons are well placed for multi-button combos. Vibration gives good feedback on attacks. The battery lasts a whole day of play without recharging. The gamepad feels more premium than its price.",
 "Отпустите стики: значения должны быть около {n}. Дрейф больше {n} — повод для возврата.": "Release the sticks: values should be around {n}. Drift above {n} is grounds for a return.",
 "Отсутствие гироскопа — критический минус. В шутерах гироскоп даёт точность, сравнимую с мышью.": "The lack of a gyro is a critical drawback. In shooters, a gyro gives mouse-like accuracy.",
 "Официальная лицензия Xbox": "Official Xbox license",
 "Официальное приложение Microsoft. Обновление прошивки, настройка кнопок Elite, проверка подключения. Обязательно для владельцев Xbox-геймпадов на PC.": "Official Microsoft app. Firmware updates, Elite button configuration, connection check. A must for owners of Xbox gamepads on PC.",
 "Официальное приложение: кнопки, триггеры, стики и прошивка геймпадов Xbox": "Official app: buttons, triggers, sticks and firmware for Xbox gamepads",
 "Оценка по паспорту Flysync": "Estimate from the Flysync spec sheet",
 "Оценок \"{n}/{n}\" без объяснения": "\"{n}/{n}\" ratings without explanation",
 "Очень дорогой": "Very expensive",
 "Паспорт ZD (замер Gamepadla ожидается)": "ZD spec sheet (Gamepadla measurement pending)",
 "Перейти в каталог обзоров →": "Go to the reviews catalog →",
 "Перейти к обзорам": "Go to reviews",
 "Переключаемые: линейные Холла / микропереключатели": "Switchable: linear Hall Effect / Microswitches",
 "Пилот основного состава F{n}R в командных чемпионатах TORA.": "Main-roster F{n}R driver in TORA team championships.",
 "Плюсы": "Pros",
 "Плюсы и минусы": "Pros and cons",
 "По донглу опрос только {n} Гц": "Only {n} Hz polling over the dongle",
 "По умолчанию": "Default",
 "Подделки встречаются на маркетплейсах, особенно среди «бывших в употреблении» контроллеров.": "Fakes turn up on marketplaces, especially among \"used\" controllers.",
 "Подключение": "Connection",
 "Подключение & отклик:": "Connection & latency:",
 "Подключите геймпад и откройте тестер на этом сайте — он покажет все оси и кнопки.": "Connect your gamepad and open the tester on this site — it will show all axes and buttons.",
 "Подключите геймпад по USB или Bluetooth и нажмите любую кнопку.": "Connect your gamepad via USB or Bluetooth and press any button.",
 "Подробности по каждому — в разделе «Каталог обзоров».": "Details on each are in the \"Reviews Catalog\" section.",
 "Подходит": "Suitable",
 "Подходит для: DualSense, DualSense Edge": "Compatible with: DualSense, DualSense Edge",
 "Подходит для: DualShock {n}, DualSense, DualSense Edge": "Compatible with: DualShock {n}, DualSense, DualSense Edge",
 "Подходит для: Xbox Wireless, Elite Series {n}, Adaptive": "Compatible with: Xbox Wireless, Elite Series {n}, Adaptive",
 "Подходит для: Xbox, PlayStation, Switch Pro, {n}BitDo, Flydigi": "Compatible with: Xbox, PlayStation, Switch Pro, {n}BitDo, Flydigi",
 "Подходит для: Все геймпады, определяемые Windows": "Compatible with: All gamepads recognized by Windows",
 "Подходит для: Любые HID-геймпады": "Compatible with: Any HID gamepads",
 "Подходит для: Старые и бюджетные DirectInput-геймпады, рули": "Compatible with: Old and budget DirectInput gamepads, wheels",
 "Поиск по базе знаний": "Search the knowledge base",
 "Поиск по базе знаний…": "Search the knowledge base…",
 "Поиск по нику или геймпаду": "Search by nickname or gamepad",
 "Поиск: Apex {n}, DualSense, Bluetooth…": "Search: Apex {n}, DualSense, Bluetooth…",
 "Поиск: Apex {n}, прошивка, x{n}ce…": "Search: Apex {n}, firmware, x{n}ce…",
 "Пока такие модели дороже, но разница в цене постепенно сокращается. Мы возьмём первые TMR-геймпады на длительный тест.": "For now such models are pricier, but the price gap is gradually narrowing. We'll take the first TMR gamepads for a long-term test.",
 "Показаны локальные данные Gamepadla": "Showing local Gamepadla data",
 "Покупайте у официальных продавцов и сохраняйте чек для возврата.": "Buy from official sellers and keep the receipt for returns.",
 "Покупка": "Purchase",
 "Полезное | Gamepad Hub": "Useful | Gamepad Hub",
 "Полезное ПО для настройки, эмуляции и калибровки геймпадов на ПК.": "Useful software for configuring, emulating and calibrating gamepads on PC.",
 "Полезное — Gamepad Hub": "Useful — Gamepad Hub",
 "Пользователи MacOS (нет поддержки)": "MacOS users (no support)",
 "Пользователи Steam Deck и Windows": "Steam Deck and Windows users",
 "После": "After",
 "Последнее обновление: ноябрь {n} · {n} месяцев использования · Состояние отличное": "Last updated: November {n} · {n} months of use · Condition excellent",
 "Потенциометр — это контакт, который трётся о резистивную дорожку, поэтому изнашивается и начинает дрейфовать. Датчик Холла измеряет положение магнита без контакта.": "A potentiometer is a contact that rubs against a resistive track, so it wears out and starts to drift. A Hall Effect sensor measures the magnet's position without contact.",
 "Потенциометр: дёшево, легко заменить, но ресурс ограничен.": "Potentiometer: cheap, easy to replace, but with a limited lifespan.",
 "Потенциометры ALPS": "ALPS potentiometers",
 "Потенциометры ALPS, натяжение регулируется ключом, сменные": "ALPS potentiometers, tension adjustable with a key, replaceable",
 "Потенциометры ALPS: дрейф со временем": "ALPS potentiometers: drift over time",
 "Потенциометры ALPS: дрейф со временем возможен": "ALPS potentiometers: drift over time is possible",
 "Почему одни стики дрейфуют через год, а другие нет.": "Why some sticks drift after a year and others don't.",
 "Почему этот проект?": "Why this project?",
 "Практические советы": "Practical tips",
 "Предложить в общую базу (GitHub) ↗": "Suggest for the shared database (GitHub) ↗",
 "Предложить сетап или правку на GitHub ↗": "Suggest a setup or edit on GitHub ↗",
 "Премиальный геймпад Microsoft: потенциометры ALPS с регулировкой натяжения ключом, {n}-позиционные ограничители триггеров, сменные стики и крестовина, {n} съёмных лепестка. До {n} часов автономности.": "Microsoft's premium gamepad: ALPS potentiometers with key-adjustable tension, {n}-position Trigger Locks, swappable sticks and D-pad, {n} removable paddles. Up to {n} hours of battery life.",
 "Признаки копии: вес, маркировка, поведение в тестере.": "Signs of a fake: weight, markings, behavior in the tester.",
 "Приличная автономность ({n} часов)": "Decent battery life ({n} hours)",
 "Проверить в тестере →": "Test in tester →",
 "Проверить геймпад в тестере →": "Test gamepad in tester →",
 "Проверить отклик своего геймпада можно во вкладке «Тестер геймпада».": "You can check your gamepad's latency in the \"Gamepad Tester\" tab.",
 "Проверка в разных жанрах игр (в первую очередь гонки Forza Horizon, а также RPG и файтинги)": "Testing across different game genres (primarily Forza Horizon racing, plus RPGs and fighting games)",
 "Проверка работы без родного софта": "Checking operation without the native software",
 "Проверка совместимости с Windows, Steam, эмуляторами": "Compatibility check with Windows, Steam and emulators",
 "Проверьте вибрацию обоих моторов и плавный ход триггеров LT/RT.": "Check the vibration of both motors and the smooth travel of the LT/RT triggers.",
 "Проверьте значения в тестере: при отпущенных стиках должно быть около {n}.": "Check the values in the tester: with the sticks released they should be around {n}.",
 "Провод": "Wired",
 "Провод ~{n} мс, донгл ~{n} мс (у {n}S Pro), до {n} Гц на ПК": "Wired ~{n} ms, dongle ~{n} ms (on the {n}S Pro), up to {n} Hz on PC",
 "Провод, мс": "Wired, ms",
 "Провод, мс ▲": "Wired, ms ▲",
 "Провод: минимальная задержка, не нужна зарядка, обычно дешевле на {n}–{n} ₽ — лучший выбор для файтингов.": "Wired: minimal latency, no charging needed, usually {n}–{n} ₽ cheaper — the best choice for fighting games.",
 "Проводной или беспроводной геймпад": "Wired or wireless gamepad",
 "Продвинутый реммаппинг. Макросы, слои, эмуляция гироскопа, поддержка Steam Deck. Платная (${n}), есть триал {n} дней.": "Advanced remapping. Macros, layers, gyro emulation, Steam Deck support. Paid (${n}), with a {n}-day trial.",
 "Продление батареи": "Extending battery life",
 "Продуйте основание стика сжатым воздухом и покрутите его несколько раз.": "Blow compressed air around the base of the stick and rotate it a few times.",
 "Проект полностью открыт: исходный код, база контроллеров и таблица участников находятся в репозитории на GitHub. Добавить свой геймпад в Forza Hall, поделиться замером или предложить правку можно через Pull Request.": "The project is fully open: the source code, the controller database and the members table are in the GitHub repository. You can add your gamepad to Forza Hall, share a measurement or suggest an edit via a Pull Request.",
 "Производители всё чаще заменяют датчики Холла на TMR (туннельное магнитное сопротивление) в стиках новых геймпадов.": "Manufacturers are increasingly replacing Hall Effect sensors with TMR (tunnel magnetoresistance) in the sticks of new gamepads.",
 "Простой режим: только ник, геймпад и базовые настройки": "Simple mode: just nickname, gamepad and basic settings",
 "Простой тест в браузере поможет понять, пора ли менять стики или всё дело в мёртвой зоне.": "A simple test in the browser will help you tell whether it's time to replace the sticks or it's just the deadzone.",
 "Протирайте геймпад микрофиброй раз в неделю. Не используйте влажные салфетки. Стики можно чистить жёсткой щёткой, если они залипают от пыли.": "Wipe the gamepad with microfiber once a week. Don't use wet wipes. You can clean the sticks with a stiff brush if they stick from dust.",
 "Протирайте шляпки стиков спиртовой салфеткой раз в месяц.": "Wipe the stick caps with an alcohol wipe once a month.",
 "Профиль": "Profile",
 "Прошивка": "Firmware",
 "Прошивки": "Firmware",
 "Работает в Windows {n} без драйверов (XInput)": "Works in Windows {n} without drivers (XInput)",
 "Работает в Windows без установки софта из коробки": "Works in Windows out of the box with no software installed",
 "Работает везде без драйверов": "Works everywhere without drivers",
 "Разделы": "Sections",
 "Разделы каталога": "Catalog sections",
 "Расширенные параметры ▴": "Advanced options ▴",
 "Расширенные параметры ▾": "Advanced options ▾",
 "Режимы работы геймпада и когда переключаться.": "Gamepad operating modes and when to switch.",
 "Рекламных интеграций и спонсорских обзоров": "Ad integrations and sponsored reviews",
 "Рекомендаций \"берите, не пожалеете\"": "\"Buy it, you won't regret it\" recommendations",
 "Рекордные заезды и дорожные тюнинги в FH{n} и FH{n}; на видео всегда виден оверлей нажатий контроллера.": "Record runs and road tunes in FH{n} and FH{n}; the controller input overlay is always visible in the videos.",
 "Рекордные цифры задержки по проводу. По донглу ~{n} мс — не рекорд, но тоже хорошо.": "Record latency figures over Wired. Over the dongle ~{n} ms — not a record, but also good.",
 "Репозиторий ↗": "Repository ↗",
 "Родной драйвер. Нужен только для RGB-подсветки и макросов. Для базовой работы в Windows не требуется: определяется как XInput.": "Native driver. Only needed for RGB lighting and macros. Not required for basic use in Windows: it's detected as XInput.",
 "С гироскопом": "With gyro",
 "С чем мириться": "What you'll have to live with",
 "Самая высокая цена в каталоге": "Highest price in the catalog",
 "Самая низкая цена в коллекции": "Lowest price in the collection",
 "Самый добротный и комфортный в руке. Потенциометры в такой цене — компромисс, но железо и эргономика на высоте.": "The best built and most comfortable in the hand. Potentiometers at this price are a compromise, but the hardware and ergonomics are excellent.",
 "Самый новый флагман Flydigi: {n} Гц Flysync, стики Alloy Joystick {n} на датчиках TMR ({n}–{n} gf), триггеры VCM Force-Switching в {n} режимах, система X-Haptics, {n} доп. кнопок, экран {n} FPS и аккумулятор {n} мАч.": "The newest Flydigi flagship: {n} Hz Flysync, Alloy Joystick {n} sticks with TMR sensors ({n}–{n} gf), VCM Force-Switching triggers in {n} modes, X-Haptics system, {n} extra buttons, a {n} FPS screen and a {n} mAh battery.",
 "Самый технологичный в линейке, но замеры пока оценочные. Берите, если нужен максимум и вас не пугает цена.": "The most advanced in the lineup, but the measurements are still estimates. Get it if you want the maximum and the price doesn't scare you.",
 "Самый универсальный Flydigi за свои деньги: Холл, гироскоп и переключаемые триггеры. Стики отстают от кнопок по задержке.": "The most versatile Flydigi for the money: Hall Effect, gyro and switchable triggers. The sticks lag behind the buttons in latency.",
 "Сбросить": "Reset",
 "Сверхвысокий опрос до {n}–{n} Гц по проводу и {n} Гц по {n} ГГц, модульные стики (Холл / TMR), переключаемые триггеры (линейные Холла / микропереключатели), {n} доп. кнопок, {n} вибромоторов и гироскоп. Аккумулятор {n} мАч.": "Ultra-high polling rate up to {n}–{n} Hz Wired and {n} Hz over {n} GHz, modular sticks (Hall Effect / TMR), switchable triggers (linear Hall Effect / Microswitches), {n} extra buttons, {n} vibration motors and gyro. {n} mAh battery.",
 "Серия Vader {n}S для Xbox и ПК с официальной лицензией Xbox. Стики FORCEFLEX (Холл / TMR) с кольцами натяжения {n}–{n} gf, триггеры FORCESWITCH (клик {n} мм или аналог {n} мм), {n} доп. кнопок и {n} мотора вибрации.": "The Vader {n}S series for Xbox and PC with an official Xbox license. FORCEFLEX sticks (Hall Effect / TMR) with tension rings of {n}–{n} gf, FORCESWITCH triggers (click {n} mm or analog {n} mm), {n} extra buttons and {n} vibration motors.",
 "Сертификат Microsoft": "Microsoft certificate",
 "Сертификация Microsoft": "Microsoft certification",
 "Силовые Force Feedback": "Force Feedback",
 "Силовые триггеры Force Feedback": "Force Feedback triggers",
 "Скачать": "Download",
 "Скачать / Перейти": "Download / Open",
 "Скрывает физический геймпад от игр и убирает двойной ввод": "Hides the physical gamepad from games and removes double input",
 "Сложно настраивать: много режимов": "Hard to set up: lots of modes",
 "Сменные стики, крестовина и {n} лепестка": "Swappable sticks, D-pad and {n} paddles",
 "Смотреть все обзоры": "See all reviews",
 "Совместимо:": "Compatible:",
 "Совместимость": "Compatibility",
 "Совместимость с ПК у обоих осталась на высоком уровне.": "PC compatibility remains excellent on both.",
 "Совместимость со Steam": "Steam compatibility",
 "Современные {n} ГГц-донглы почти догнали кабель, но компромиссы остаются.": "Modern {n} GHz dongles have almost caught up with Wired, but trade-offs remain.",
 "Сообщество": "Community",
 "Сортировка по клику на заголовок столбца · Источник замеров:": "Click a column header to sort · Measurements source:",
 "Сортировка:": "Sort:",
 "Сохранить": "Save",
 "Список релизов недоступен": "Release list unavailable",
 "Сравнение": "Compare",
 "Сравнение задержек": "Latency comparison",
 "Сравнение моделей": "Model comparison",
 "Сравнение ревизий Xbox и DualSense": "Xbox and DualSense revision comparison",
 "Сравнение с альтернативами": "Comparison with alternatives",
 "Сравнений по характеристикам из коробки": "Out-of-the-box spec comparisons",
 "Сравнивайте только замеры одного метода: в нашей таблице данные в стиле Gamepadla, значения ориентировочные.": "Only compare measurements made with the same method: our table uses Gamepadla-style data, and the values are approximate.",
 "Сравнить модели →": "Compare models →",
 "Среднее": "Average",
 "Средняя ошибка:": "Average error:",
 "Срок использования": "Usage period",
 "Ссылка на профиль / канал": "Profile / channel link",
 "Ссылки": "Links",
 "Стандартная раскладка": "Standard layout",
 "Стандартное": "Standard",
 "Старый добрый Xbox: дёшево и надёжно. Micro-USB и {n} Гц — цена возраста.": "Good old Xbox: cheap and reliable. Micro-USB and {n} Hz are the price of age.",
 "Стики Холл/TMR с кольцами натяжения": "Hall Effect/TMR sticks with tension rings",
 "Стики Холла и TMR": "Hall Effect and TMR sticks",
 "Стики Холла с регулировкой натяжения": "Hall Effect sticks with adjustable tension",
 "Стики Холла: дрейфа не жду, натяжение подстраивается": "Hall Effect sticks: I don't expect drift, and the tension is adjustable",
 "Стики без Hall Effect (будет дрифт через год)": "Sticks without Hall Effect (drift will appear within a year)",
 "Стики заметно медленнее кнопок: {n} мс по кабелю, {n} мс по донглу": "Sticks are noticeably slower than the buttons: {n} ms Wired, {n} ms via dongle",
 "Стики не очень точные для шутеров вроде CS{n}": "The sticks aren't very precise for shooters like CS{n}",
 "Стики по кабелю {n} мс": "Sticks Wired {n} ms",
 "Стики по кабелю ~{n} мс": "Sticks Wired ~{n} ms",
 "Стики слегка дрейфят при резких движениях. Для casual-игры нормально, но для конкурентного уровня лучше взять Xbox с более точными стиками. Вибрация помогает чувствовать отдачу, но триггеры мягкие, не дают четкого feedback.": "The sticks drift slightly on sharp movements. Fine for casual play, but for competitive level it's better to get an Xbox with more precise sticks. The vibration helps feel recoil, but the triggers are soft and don't give clear feedback.",
 "Стики:": "Sticks:",
 "Стики: {n} мс по кабелю, {n} мс по донглу": "Sticks: {n} ms Wired, {n} ms via dongle",
 "Те, кто играет в Dark Souls и требует точного управления": "Those who play Dark Souls and demand precise control",
 "Те, кто играет в VR-игры": "Those who play VR games",
 "Те, кто хочет работающий без софта геймпад": "Those who want a gamepad that works without software",
 "Те, кто ценит долгую батарею": "Those who value long battery life",
 "Теория": "Theory",
 "Тестер геймпада": "Gamepad Tester",
 "Тестирование длится минимум {n} месяца": "Testing lasts at least {n} months",
 "Тесты в играх": "In-game tests",
 "Технические характеристики": "Technical specifications",
 "Тип руления": "Steering type",
 "Тип стиков": "Stick type",
 "Тип триггеров": "Trigger type",
 "Тип управления": "Control type",
 "Только Windows": "Windows only",
 "Только для Windows": "Windows only",
 "Топ по минимальной задержке": "Lowest Latency Leaderboard",
 "Точность": "Precision",
 "Точность стиков недостаточна для шутеров": "Stick precision is not enough for shooters",
 "Точный проводной контроллер с TMR-стиками и высокой частотой опроса; идеален для микрокоррекций в GT{n} и Rivals.": "A precise Wired controller with TMR sticks and a high Polling Rate; ideal for micro-corrections in GT{n} and Rivals.",
 "Триггеры {n}-в-{n}: гонки и шутеры на одном геймпаде": "{n}-in-{n} triggers: racing and shooters on one gamepad",
 "Триггеры с переключением клик/аналог": "Triggers with click/analog switching",
 "Триггеры:": "Triggers:",
 "Туннельный магниторезистор обещает меньший расход энергии и более чистый сигнал у центра.": "Tunnel magnetoresistance promises lower power consumption and a cleaner signal near the center.",
 "Уберите геймпад от Wi-Fi-роутера и USB {n} портов — они создают помехи.": "Move the gamepad away from the Wi-Fi router and USB {n} ports — they cause interference.",
 "Увеличьте внутреннюю мёртвую зону как временное решение.": "Increase the inner deadzone as a temporary fix.",
 "Удалите устройство и подключите заново; обновите драйвер адаптера.": "Remove the device and reconnect it; update the adapter driver.",
 "Удалить": "Delete",
 "Удобная эргономика": "Comfortable ergonomics",
 "Удобный хват для больших и маленьких рук": "A comfortable grip for both large and small hands",
 "Удобство": "Comfort",
 "Универсальная настройка геймпадов: переназначение, гироскоп, профили по играм": "Universal gamepad configuration: remapping, gyro, per-game profiles",
 "Универсальный геймпад с Холлом, гироскопом и переключаемыми триггерами по цене ниже {n} {n} ₽.": "A versatile gamepad with Hall Effect, gyro and switchable triggers for under {n} {n} ₽.",
 "Универсальный и недорогой геймпад. Без изысков, зато без проблем с совместимостью.": "A versatile, inexpensive gamepad. No frills, but no compatibility problems.",
 "Управление": "Controls",
 "Утилита": "Utility",
 "Утилиты": "Utilities",
 "Уход": "Care",
 "Участник командных заездов F{n}R / TORA в Forza Motorsport, плотная борьба в топ-лобби.": "Participant in F{n}R / TORA team races in Forza Motorsport, tight battles in top lobbies.",
 "Файлов": "Files",
 "Фанаты Nintendo (нужен гироскоп для Zelda)": "Nintendo fans (you need gyro for Zelda)",
 "Фильтр:": "Filter:",
 "Фирменный софт GameSir обязателен для настроек": "GameSir's own software is required for settings",
 "Фирменный софт нужен для тонкой настройки": "Official software is needed for fine-tuning",
 "Фирменный софт обязателен для настройки": "Official software is required for setup",
 "Флагман Flydigi с лучшей задержкой стиков и Force Feedback в триггерах.": "Flydigi flagship with the best Stick Latency and Force Feedback in the triggers.",
 "Флагман с адаптивными силовыми триггерами (Force Feedback), цветным экраном, стиками Холла с натяжением {n}–{n} gf, {n} задними кнопками и гироскопом. Аккумулятор {n} мАч, опрос {n} Гц.": "Flagship with adaptive Force Feedback triggers, a color screen, Hall Effect sticks with {n}–{n} gf tension, {n} back buttons and gyro. {n} mAh battery, {n} Hz polling.",
 "Фотографии": "Photos",
 "Характеристики": "Specifications",
 "Холл и TMR": "Hall Effect and TMR",
 "Холл: нет износа, стабильный центр, обычно дороже на {n}–{n} ₽.": "Hall Effect: no wear, a stable center, usually {n}–{n} ₽ more expensive.",
 "Холла с механическими стопорами": "Hall Effect with mechanical stops",
 "Холла, натяжение {n}–{n} gf": "Hall Effect, {n}–{n} gf tension",
 "Холла, натяжение регулируется {n}–{n} gf": "Hall Effect, adjustable tension {n}–{n} gf",
 "Хорошая цена до {n} ₽": "Good price under {n} ₽",
 "Хорошее": "Good",
 "Хороший вариант до {n} ₽, если не нужен гироскоп и точные стики для шутеров. Для RPG и casual-игр — один из лучших выборов в ценовом диапазоне. Работает везде без софта и держит батарею долго.": "A good option under {n} ₽ if you don't need gyro and precise sticks for shooters. For RPGs and casual games, it's one of the best choices in the price range. Works everywhere without software and the battery lasts long.",
 "Храните геймпад вдали от прямого солнца и влаги.": "Keep the gamepad away from direct sunlight and moisture.",
 "Цвет команды": "Team color",
 "Цвет команды (необязательно)": "Team color (optional)",
 "Цветной экран для настроек": "Color screen for settings",
 "Цена": "Price",
 "Цена на момент покупки": "Price at time of purchase",
 "Цифры задержки у {n}S и {n}S Pro отличаются: смотрите свою модель": "Latency figures differ between the {n}S and {n}S Pro: check your model",
 "Частота опроса": "Polling Rate",
 "Частота опроса — сколько раз в секунду ПК получает состояние геймпада. При {n} Гц это {n} мс между отчётами, при {n} Гц — {n} мс. Задержка — полное время от нажатия до появления отчёта на ПК.": "Polling Rate is how many times per second the PC receives the gamepad state. At {n} Hz that is {n} ms between reports, at {n} Hz — {n} ms. Latency is the full time from the press to the report appearing on the PC.",
 "Частота опроса:": "Polling Rate:",
 "Частота опроса: чем выше, тем лучше": "Polling Rate: the higher, the better",
 "Частые причины разрывов связи и быстрые способы их убрать.": "Common causes of connection drops and quick ways to fix them.",
 "Чек-лист на {n} минут: дрифт, кнопки, вибрация, люфты.": "A {n}-minute checklist: drift, buttons, vibration, play.",
 "Чем {n} Гц отличается от {n} Гц и когда это реально чувствуется.": "How {n} Hz differs from {n} Hz and when you can actually feel it.",
 "Читать обзор →": "Read review →",
 "Читать →": "Read →",
 "Что вы не найдёте на этом сайте": "What you won't find on this site",
 "Что делать, если Bluetooth-геймпад отваливается": "What to do if a Bluetooth gamepad keeps disconnecting",
 "Что изменилось в последних партиях контроллеров Microsoft и Sony.": "What changed in the latest batches of Microsoft and Sony controllers.",
 "Что плохо": "Cons",
 "Что хорошо": "Pros",
 "Шутер": "Shooter",
 "Экран {n} FPS": "{n} FPS screen",
 "Элементы питания AA легко менять": "AA batteries are easy to replace",
 "Эмулятор": "Emulator",
 "Эмулятор XInput для старых DirectInput-геймпадов и рулей, ручной маппинг": "XInput emulator for old DirectInput gamepads and wheels, manual mapping",
 "Эмуляция Xbox {n} для DualShock {n} и DualSense: тачпад, гироскоп, макросы": "Xbox {n} emulation for DualShock {n} and DualSense: touchpad, gyro, macros",
 "Эмуляция Xbox {n}-контроллера для геймпадов Sony. Бесплатно, open-source. Поддержка гироскопа, тачпада, RGB.": "Xbox {n} controller emulation for Sony gamepads. Free, open-source. Supports gyro, touchpad, RGB.",
 "Эмуляция Xbox {n}-контроллера. Позволяет использовать любой геймпад в играх без поддержки DirectInput. Бесплатно, open-source.": "Xbox {n} controller emulation. Lets you use any gamepad in games without DirectInput support. Free, open-source.",
 "Эргономика": "Ergonomics",
 "Эталон совместимости: берёшь и играешь на ПК, Xbox, Android. Без изысков.": "The compatibility benchmark: you just pick it up and play on PC, Xbox, Android. No frills.",
 "Эталонный по сборке и эргономике геймпад, но потенциометры за такую цену — спорно.": "A benchmark gamepad for build quality and ergonomics, but potentiometers at this price are debatable.",
 "Этот проект заполняет этот пробел.": "This project fills that gap.",
 "августе {n}": "August {n}",
 "активен": "active",
 "апреле {n}": "April {n}",
 "в базе": "in the database",
 "в использовании": "in use",
 "в каталоге": "in the catalog",
 "в файле нет нужных моделей": "the file doesn't contain the needed models",
 "июле {n}": "July {n}",
 "марте {n}": "March {n}",
 "мес. тестирования": "mo. of testing",
 "месяц": "month",
 "месяца": "months",
 "месяцев": "months",
 "мс": "ms",
 "мс)": "ms)",
 "неактивен": "inactive",
 "нет замера": "no measurement",
 "ноябре {n}": "November {n}",
 "обзор": "review",
 "обзора": "reviews",
 "обзоров": "reviews",
 "октябре {n}": "October {n}",
 "открыто без сервера": "opened without a server",
 "по запросу «": "for query \"",
 "по настройке": "on setup",
 "позиции": "items",
 "позиций": "items",
 "позиция": "item",
 "репозитории на GitHub": "repository on GitHub",
 "сентябре {n}": "September {n}",
 "тестов": "tests",
 "файл недоступен (HTTP": "file unavailable (HTTP",
 "файл повреждён": "file is corrupted",
 "феврале {n}": "February {n}",
 "чтения": "read",
 "январе {n}": "January {n}",
 "— [чем лучше/хуже]": "— [how it's better/worse]",
 "← Все обзоры": "← All reviews",
 "← Назад к обзорам": "← Back to reviews",
 "✓ Да": "✓ Yes",
 "✕ Закрыть": "✕ Close",
 "✗ Нет": "✗ No"
};
  var KEYS = {
 "nav.home": {
  "ru": "Главная",
  "en": "Home"
 },
 "nav.catalog": {
  "ru": "Каталог обзоров",
  "en": "Reviews Catalog"
 },
 "nav.kb": {
  "ru": "База знаний",
  "en": "Knowledge Base"
 },
 "nav.compare": {
  "ru": "Сравнение",
  "en": "Compare"
 },
 "nav.tester": {
  "ru": "Тестер геймпада",
  "en": "Gamepad Tester"
 },
 "widget.latency": {
  "ru": "Топ по минимальной задержке",
  "en": "Lowest Latency Leaderboard"
 },
 "widget.community": {
  "ru": "Геймпады сообщества",
  "en": "Community Gamepads"
 },
 "widget.openForza": {
  "ru": "Открыть Forza Hall →",
  "en": "Open Forza Hall →"
 }
};

  var lang = 'ru';
  try {
    var m = /[?&]lang=(ru|en)\b/.exec(location.search);
    if (m) localStorage.setItem('lang', m[1]);
    var saved = localStorage.getItem('lang');
    if (saved === 'en' || saved === 'ru') lang = saved;
  } catch (e) {}
  document.documentElement.setAttribute('lang', lang);
  window.GH_LANG = lang;

  var CYR = /[Ѐ-ӿ]/;
  var NUM = /\d+(?:[.,]\d+)?/g;
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];

  // Fallback for composite strings built in code (units, dates, "bought in ..."), longest phrases first.
  var WORDS = [
    ['Источник', 'Source'], ['чтения', 'read'], ['тестирования', 'of testing'], ['мес[.]', 'mo.'], ['После', 'After'], ['тестов', 'of testing'],
    ['Оценка по паспорту', 'Estimate from spec sheet'], ['Паспорт', 'Spec sheet'], ['ожидается', 'pending'], ['замер', 'measurement'],
    ['ориентир', 'reference'], ['серия', 'series'], ['Куплен в', 'Purchased in'], ['в использовании', 'in use'], ['Обновлено', 'Updated'],
    ['Задержка', 'Latency'], ['Провод', 'Wired'], ['Модель', 'Model'],
    ['января', 'January'], ['январе', 'January'], ['февраля', 'February'], ['феврале', 'February'], ['марта', 'March'], ['марте', 'March'],
    ['апреля', 'April'], ['апреле', 'April'], ['мая', 'May'], ['мае', 'May'], ['июня', 'June'], ['июне', 'June'], ['июля', 'July'], ['июле', 'July'],
    ['августа', 'August'], ['августе', 'August'], ['сентября', 'September'], ['сентябре', 'September'], ['октября', 'October'], ['октябре', 'October'],
    ['ноября', 'November'], ['ноябре', 'November'], ['декабря', 'December'], ['декабре', 'December'],
    ['месяцев', 'months'], ['месяца', 'months'], ['месяц', 'month'],
    ['ГГц', 'GHz'], ['Гц', 'Hz'], ['мс', 'ms'], ['МБ', 'MB'], ['ГБ', 'GB'], ['КБ', 'KB'], ['мин', 'min'], ['мАч', 'mAh'], ['мм', 'mm']
  ];
  var WORD_RE = [];
  (function () {
    for (var i = 0; i < WORDS.length; i++) {
      WORD_RE.push([new RegExp('(^|[^\\u0400-\\u04FF])' + WORDS[i][0] + '(?![\\u0400-\\u04FF])', 'g'), WORDS[i][1]]);
    }
  })();
  function lookup(part, nums) {
    var key = part.replace(/[  ]/g, ' ').replace(/\s+/g, ' ').replace(NUM, '{n}');
    var en = DICT[key];
    return en == null ? null : en;
  }
  function fallback(core) {
    var out = core.replace(/(^|[^\d])1 месяц[а-я]*/g, '$11 month'), changed = out !== core, i, prev;
    for (i = 0; i < WORD_RE.length; i++) {
      prev = out;
      out = out.replace(WORD_RE[i][0], function (m, p) { return p + WORD_RE[i][1]; });
      if (out !== prev) changed = true;
    }
    return changed && !CYR.test(out) ? out : null;
  }
  var PREFIX = /^(\s*[•▸▪◦✓✔+\-–—]\s+)/;
  function tr(s) {
    var whole = tr0(s);
    if (whole != null) return whole;
    var pm = PREFIX.exec(s);
    if (pm) { var r = tr0(s.slice(pm[1].length)); return r == null ? null : pm[1] + r; }
    return null;
  }
  function tr0(s) {
    if (!CYR.test(s)) return null;
    var mm = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    var core = mm[2];
    if (!core) return null;
    var nums = core.match(NUM) || [];
    var en = lookup(core);
    if (en != null) {
      var i = 0;
      en = en.replace(/\{n\}/g, function () { return i < nums.length ? nums[i++] : '{n}'; });
      return mm[1] + en + mm[3];
    }
    // split composite strings on " · " and translate each part; then word-level fallback
    var parts = core.split(' · '), res = [], ok = true;
    for (var p = 0; p < parts.length; p++) {
      if (!CYR.test(parts[p])) { res.push(parts[p]); continue; }
      var pn = parts[p].match(NUM) || [], pe = lookup(parts[p]);
      if (pe != null) { var k = 0; res.push(pe.replace(/\{n\}/g, function () { return k < pn.length ? pn[k++] : '{n}'; })); continue; }
      pe = fallback(parts[p]);
      if (pe == null) { ok = false; break; }
      res.push(pe);
    }
    if (ok && parts.length > 0) return mm[1] + res.join(' · ') + mm[3];
    var fb = fallback(core);
    return fb == null ? null : mm[1] + fb + mm[3];
  }

  function doText(node) {
    var t = tr(node.nodeValue);
    if (t != null && t !== node.nodeValue) node.nodeValue = t;
  }
  function doAttrs(el) {
    var i, a, v, t;
    for (i = 0; i < ATTRS.length; i++) {
      a = ATTRS[i];
      v = el.getAttribute(a);
      if (v && CYR.test(v)) { t = tr(v); if (t != null) el.setAttribute(a, t); }
    }
    if (el.nodeName === 'META' && el.getAttribute('name') === 'description') {
      v = el.getAttribute('content');
      if (v) { t = tr(v); if (t != null) el.setAttribute('content', t); }
    }
    if (el.nodeName === 'INPUT' && /^(button|submit)$/.test(el.type || '')) {
      v = el.value; if (v && CYR.test(v)) { t = tr(v); if (t != null) el.value = t; }
    }
  }
  function doKeyed(el) {
    var k = el.getAttribute('data-i18n');
    var row = k && KEYS[k];
    if (row && row[lang] != null) el.textContent = row[lang];
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1) return;
    if (root.nodeName === 'SCRIPT' || root.nodeName === 'STYLE') return;
    doAttrs(root);
    if (root.hasAttribute('data-i18n')) doKeyed(root);
    var c = root.firstChild;
    while (c) { walk(c); c = c.nextSibling; }
  }

  function setLang(next) {
    if (next !== 'ru' && next !== 'en') return;
    try { localStorage.setItem('lang', next); } catch (e) {}
    if (next === lang) return;
    location.reload();
  }
  window.setSiteLang = setLang;

  function switcherHtml() {
    return '<button type="button" class="lang-btn' + (lang === 'ru' ? ' active' : '') + '" data-lang="ru" aria-pressed="' + (lang === 'ru') + '">RU</button>' +
      '<span class="lang-sep" aria-hidden="true">/</span>' +
      '<button type="button" class="lang-btn' + (lang === 'en' ? ' active' : '') + '" data-lang="en" aria-pressed="' + (lang === 'en') + '">EN</button>';
  }
  function makeSwitcher(extra) {
    var d = document.createElement('div');
    d.className = 'lang-switch' + (extra ? ' ' + extra : '');
    d.setAttribute('role', 'group');
    d.setAttribute('aria-label', 'Language');
    d.innerHTML = switcherHtml();
    d.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-lang]') : null;
      if (b) setLang(b.getAttribute('data-lang'));
    });
    return d;
  }
  function mountSwitchers() {
    var hi = document.querySelector('header .header-inner') || document.querySelector('header');
    if (hi && !hi.querySelector('.lang-switch')) hi.appendChild(makeSwitcher('lang-switch--header'));
    var ft = document.querySelector('footer');
    if (ft && !ft.querySelector('.lang-switch')) {
      var host = ft.querySelector('.footer-bottom, .footer-copy, .footer-inner') || ft;
      host.appendChild(makeSwitcher('lang-switch--footer'));
    }
  }

  function start() {
    mountSwitchers();
    if (lang === 'en') walk(document.documentElement);
    var t = document.querySelector('title');
    if (t && lang === 'en') walk(t);
  }

  if (lang === 'en' && window.MutationObserver) {
    var busy = false;
    var obs = new MutationObserver(function (recs) {
      if (busy) return;
      busy = true;
      obs.disconnect();
      try {
        for (var i = 0; i < recs.length; i++) {
          var r = recs[i];
          if (r.type === 'characterData') doText(r.target);
          else if (r.type === 'attributes') doAttrs(r.target);
          else for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
        }
      } finally {
        busy = false;
        obs.observe(document.documentElement, OPTS);
      }
    });
    var OPTS = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS };
    obs.observe(document.documentElement, OPTS);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
