// Editorial selections. Hardware details and guide content live in data.js.
(function () {
  'use strict';
  const root = document.getElementById('generations');
  if (!root) return;

  const families = {
    apex: {
      practice: [
        ['Выставьте одинаковую мёртвую зону в игре. На длинной прямой попробуйте удержать машину у края разметки мелкими движениями стика. Повторите с другим натяжением, оставив чувствительность прежней.',
         'Set the same in-game dead zone. On a long straight, make small corrections to follow a lane marking. Try a different stick tension without changing steering sensitivity.'],
        ['Плавно нажмите RT до четверти хода и удерживайте газ. Повторите на половине хода. Если индикатор сразу доходит до максимума, проверьте режим курка и внешнюю мёртвую зону.',
         'Ease RT up to a quarter of its range, then hold it halfway. If the input jumps straight to full throttle, check the trigger mode and outer dead zone.'],
        ['Сначала подключите геймпад к ПК кабелем, затем через приёмник. В обоих случаях проверьте, видит ли игра плавный ход LT и RT. Совпадение показаний само по себе ничего не говорит о задержке.',
         'Connect by cable, then try the receiver. Check whether the game reads gradual LT and RT movement in both modes. Matching readings alone tell you nothing about latency.']
      ],
      ids: ['flydigi-apex-4', 'apex-5', 'flydigi-apex-6'],
      title: ['От Apex 4 до Apex 6', 'From Apex 4 to Apex 6'],
      notes: [
        ['У всех трёх моделей натяжение регулируется от 30 до 100 gf. В Apex 5 обновили датчики Холла, а в Apex 6 перешли на TMR.',
         'All three let you adjust stick tension from 30 to 100 gf. Apex 5 updated the Hall sensors, while Apex 6 switched to TMR.'],
        ['Силовая отдача есть уже у Apex 4. В Apex 6 можно выбрать ход 9 мм для плавного газа, щелчок на 0,7 мм или гибридный режим.',
         'Apex 4 already has force feedback. Apex 6 offers 9 mm of travel for gradual throttle input, a 0.7 mm click or a hybrid mode.'],
        ['На ПК все три работают по кабелю. Для беспроводной игры у Apex 4 свой приёмник 2,4 ГГц, у Apex 5 — NearLink, у Apex 6 — Flysync.',
         'All three support wired play on PC. For wireless play, Apex 4 uses a 2.4 GHz receiver, Apex 5 uses NearLink and Apex 6 uses Flysync.']
      ]
    },
    vader: {
      practice: [
        ['Ослабьте натяжение правого стика и медленно обведите прицелом одну цель. Затем затяните кольцо на одно деление. Сравните, как часто приходится поправлять прицел.',
         'Loosen the right stick and slowly trace a target with the crosshair. Tighten the ring one step and compare how often you need to correct your aim.'],
        ['Переведите RT в аналоговый режим. Попробуйте удержать индикатор на середине шкалы. Повторите в режиме щелчка и посмотрите, остались ли промежуточные значения.',
         'Set RT to analog and hold the indicator halfway up the scale. Switch to click mode and check whether intermediate inputs are still available.'],
        ['Сверьте название на корпусе с названием в инструкции. Если у вас 5S без приставки Pro, начните с USB. На ПК проверьте, что после подключения появился один контроллер.',
         'Check the model on the case against the manual. For the standard 5S, start with USB. On PC, check that a single controller appears.']
      ],
      ids: ['flydigi-vader-4-pro', 'flydigi-vader-5s'],
      title: ['Vader 4 Pro и 5S', 'Vader 4 Pro and 5S'],
      notes: [
        ['У обеих моделей кольца регулируют натяжение от 40 до 100 gf. Если вы доводите прицел гироскопом, выбирайте 4 Pro. У 5S гироскопа нет.',
         'Both models have tension rings that adjust from 40 to 100 gf. For fine aiming with gyro, pick the 4 Pro. The 5S has no gyro.'],
        ['Оба геймпада позволяют переключаться между плавным ходом и щелчком. У 5S полный ход составляет 9 мм, короткий — 0,7 мм.',
         'Both controllers switch between analog travel and a click. On the 5S, full travel is 9 mm and the short click takes 0.7 mm.'],
        ['Для Xbox берите проводной 5S. Если нужен беспроводной геймпад для ПК, у 4 Pro есть приёмник. В линейке 5S он идёт с версией Pro.',
         'For Xbox, pick the wired 5S. For wireless PC play, the 4 Pro includes a receiver. In the 5S line, that receiver comes with the Pro version.']
      ]
    },
    xbox: {
      practice: [
        ['Отпустите стик из четырёх крайних положений и посмотрите, куда возвращается точка в тестере. Если у вас Elite, повторите с другим натяжением.',
         'Release the stick from each of the four main directions and watch where the dot settles. On Elite, repeat with a different tension setting.'],
        ['Нажмите LT до упора и проверьте максимальное значение. На Elite повторите для каждого положения ограничителя. В гонке убедитесь, что игра по-прежнему видит полное торможение.',
         'Press LT all the way and check the maximum reading. On Elite, repeat at each stop position. Make sure the game still registers full braking.'],
        ['Подключите геймпад к ПК кабелем с передачей данных и нажмите кнопку. Если тестер видит контроллер, отсоедините кабель и повторите через Bluetooth.',
         'Connect to a PC with a USB data cable and press a button. Once the tester sees the controller, unplug it and repeat over Bluetooth.']
      ],
      ids: ['xbox-one-1708', 'xbox-series-xs', 'xbox-elite-2'],
      title: ['От Xbox One до Elite', 'From Xbox One to Elite'],
      notes: [
        ['Во всех трёх стоят потенциометры ALPS. У Elite Series 2 можно менять насадки и регулировать натяжение стиков ключом.',
         'All three use ALPS potentiometers. Elite Series 2 adds swappable thumbstick caps and a tool to adjust stick tension.'],
        ['Для плавного газа оставьте полный ход. На Elite Series 2 можно отдельно укоротить ход левого курка, если он отвечает за тормоз.',
         'Keep full travel for smooth throttle control. On Elite Series 2 you can shorten just the left trigger if you use it for braking.'],
        ['У Xbox One 1708 разъём Micro-USB, у Series и Elite — USB-C. Первые две модели питаются от батареек AA, а у Elite встроенный аккумулятор.',
         'Xbox One 1708 uses Micro-USB. Series and Elite use USB-C. The first two take AA batteries, while Elite has a built-in rechargeable battery.']
      ]
    }
  };

  const scenarios = {
    racing: {
      label: ['Гонки', 'Racing'],
      title: ['Газ на выходе из поворота', 'Throttle on corner exit'],
      note: ['Когда задние колёса срываются в пробуксовку, проверьте, сколько хода курка вы используете. Для начала снимите ограничитель RT и выберите аналоговый режим.',
        'If the rear wheels spin on exit, check how much trigger travel you use. Start with the RT stop off and the trigger in analog mode.'],
      practice: ['Удержите RT на четверти шкалы, затем на половине. Если тестер показывает плавный ход, а в игре газ сразу достигает 100%, проверьте внешнюю мёртвую зону ускорения. Повторите один поворот на той же передаче.',
        'Hold RT at a quarter, then halfway. If the tester shows gradual movement but the game jumps to full throttle, check the outer acceleration dead zone. Repeat the same corner in the same gear.'],
      guide: 'forza-pad-setup',
      picks: [
        ['apex-5', 'Силовые курки дают ощутимое сопротивление под пальцем.', 'Force feedback lets you feel resistance under your finger.'],
        ['gamesir-g7-pro', 'Механический ограничитель можно отключить для полного хода RT.', 'Disengage the mechanical stop for full RT travel.'],
        ['xbox-elite-2', 'Переключайте передачи лепестками, оставляя пальцы на стиках.', 'Shift with the paddles and keep your thumbs on the sticks.']
      ]
    },
    shooter: {
      label: ['Шутеры', 'Shooters'],
      title: ['Доводка прицела', 'Fine aiming'],
      note: ['Если прицел перескакивает через цель, сначала проверьте, когда игра замечает движение правого стика. Меняйте по одному параметру, начиная с внутренней мёртвой зоны.',
        'If the crosshair overshoots, check when the game first registers the right stick. Change one setting at a time, starting with the inner dead zone.'],
      practice: ['Отпустите правый стик из четырёх крайних положений. Посмотрите, куда возвращается точка в тестере. В игре найдите минимальную зону, при которой камера остаётся на месте, и медленно обведите прицелом одну цель.',
        'Release the right stick from each of the four main directions and watch where the dot settles in the tester. In the game, find the smallest dead zone that keeps the camera still, then slowly trace one target.'],
      guide: 'deadzones',
      picks: [
        ['flydigi-vader-4-pro', 'Попробуйте довести прицел гироскопом там, где игра его поддерживает.', 'Use gyro for the last small adjustment in supported games.'],
        ['flydigi-apex-6', 'На стиках TMR регулируется усилие. Начните с небольшого натяжения.', 'Adjust the tension on the TMR sticks. Start with light resistance.'],
        ['zd-ultimate-legend', 'Можно сменить модуль стика и повторить тот же проход прицелом.', 'Swap the stick module and repeat the same tracking exercise.']
      ]
    },
    fighting: {
      label: ['Файтинги', 'Fighting'],
      title: ['Диагонали и серии ударов', 'Diagonals and combos'],
      note: ['Когда приём срабатывает через раз, разделите движение и удар. Сначала проверьте переход через диагональ на крестовине, затем добавьте кнопку атаки.',
        'If a move only works some of the time, separate direction from attack. Check the diagonal on the D-pad first, then add the attack button.'],
      practice: ['Медленно проведите пальцем от «вниз» к «вправо». На стандартной раскладке в промежуточной точке должны загореться оба направления. Повторите влево. Порядок нажатий и момент удара проверьте в тренировочном режиме игры.',
        'Roll from down to right. With standard mapping, both directions should light up halfway through. Repeat to the left. Check the input order and attack timing in the game’s training mode.'],
      guide: 'check-new',
      picks: [
        ['xbox-series-xs', 'На гибридной крестовине попробуйте провести четверть круга одним движением.', 'Try rolling a quarter circle on the hybrid D-pad in one motion.'],
        ['flydigi-vader-5s', 'Кнопки C и Z позволяют вынести ещё два удара под большой палец.', 'Map two more attacks to C and Z under your thumb.'],
        ['gamesir-g7-pro', 'Попробуйте серию быстрых нажатий на оптических кнопках ABXY.', 'Try a quick sequence on the optical ABXY buttons.']
      ]
    },
    arcade: {
      label: ['Аркады', 'Arcade'],
      title: ['Вдвоём на одном ПК', 'Two players on one PC'],
      note: ['Если оба геймпада управляют первым игроком, проверьте их по очереди. Затем подключите оба и посмотрите, сколько устройств видит игра.',
        'If both controllers move player one, test them separately. Then connect both and check how many devices the game sees.'],
      practice: ['Проверьте крестовину и кнопку прыжка на каждом геймпаде отдельно. В игре с локальным режимом назначьте устройства разным игрокам. Если одна кнопка выполняет два действия, проверьте назначения в игре и Steam Input.',
        'Check the D-pad and jump button on each controller separately. In a local multiplayer game, assign one controller per player. If one press triggers two actions, check both the game bindings and Steam Input.'],
      guide: 'steam-input',
      picks: [
        ['xbox-one-1708', 'Для проводной игры понадобится кабель Micro-USB с передачей данных.', 'For wired play, use a Micro-USB data cable.'],
        ['dualsense', 'Для игры по Bluetooth подключите геймпад к ПК до запуска игры.', 'For Bluetooth play, pair the controller with the PC before starting the game.'],
        ['flydigi-apex-4', 'Приёмник 2,4 ГГц пригодится, если на компьютере нет Bluetooth.', 'Use the 2.4 GHz receiver if the computer has no Bluetooth.']
      ]
    }
  };

  const modes = root.querySelectorAll('[data-mode]');
  const games = document.getElementById('gen-games');
  const gameButtons = Object.keys(scenarios).map(id => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.game = id;
    games.append(button);
    return button;
  });
  let mode = 'family';
  let game = 'racing';
  function selectedIds() {
    return mode === 'game' ? scenarios[game].picks.map(pick => pick[0]) : families[family].ids;
  }

  function selectPair() {
    const ids = selectedIds();
    picks.forEach((select, i) => { select.value = ids[i]; });
  }

  const familyButtons = root.querySelectorAll('[data-family]');
  const topics = root.querySelectorAll('[data-topic]');
  const models = document.getElementById('gen-models');
  const search = document.getElementById('catalog-search-input');
  const jump = document.getElementById('catalog-jump');
  let family = 'apex';
  let topic = 0;

  const comparison = document.getElementById('catalog-comparison');
  const toggle = document.getElementById('compare-toggle');
  const differences = document.getElementById('compare-differences');
  const picks = [...comparison.querySelectorAll('select')];
  const available = GAMEPADS.filter(g => g.price > 0 && g.fullReview && GAMEPAD_PASSPORTS[g.id]);
  const shortName = g => GAMEPAD_SHORT_NAMES[g.id] || g.name.replace(/^Flydigi /, '');

  function modelLink(g, standalone) {
    const link = document.createElement('a');
    const lang = document.documentElement.lang;
    if (standalone && g.fullReview === 'gamepad-apex5.html') {
      link.href = g.fullReview + '?lang=' + lang;
    } else {
      link.href = '?lang=' + lang + '&model=' + encodeURIComponent(g.id) + '#catalog';
      link.addEventListener('click', event => {
        if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) openGamepadModal(event, g.id);
      });
    }
    const img = new Image();
    img.loading = 'lazy';
    img.alt = '';
    img.src = g.image;
    const name = document.createElement('strong');
    name.textContent = shortName(g);
    link.append(img, name);
    return link;
  }

  function updateFacts() {
    if (comparison.hidden) return;
    const en = document.documentElement.lang === 'en';
    const pads = picks.map(select => getGamepadById(select.value));
    const rows = comparisonRows(pads, en, differences.checked);
    const body = comparison.querySelector('tbody');
    body.replaceChildren();
    for (const {label, values} of rows) {
      const row = body.insertRow();
      const title = document.createElement('th');
      title.scope = 'row';
      title.textContent = label;
      row.append(title);
      for (const value of values) row.insertCell().textContent = value || (en ? 'No data' : 'Нет данных');
    }
    const usb = rows.some(row => row.label.endsWith('USB'));
    document.getElementById('compare-source').textContent = (usb
      ? (en ? 'USB latency from Gamepadla. ' : 'Данные о задержке по USB взяты из Gamepadla. ') : '') +
      (en ? 'Prices are the lowest listed in the catalog. Store prices may vary.'
          : 'В таблице указаны минимальные цены из каталога. В магазинах они могут отличаться.');
  }

  // Unordered pairs. Keep the advice useful whichever controller is on the left.
  const choices = [
    ['flydigi-apex-4', 'apex-5',
      'Если в повороте приходится несколько раз поправлять руль, присмотритесь к Apex 5. По USB стики откликаются быстрее. Ради силовой отдачи в курках менять Apex 4 не придётся.',
      'If you keep correcting your line through a turn, consider the Apex 5. Its sticks respond faster over USB. The Apex 4 already has force feedback in the triggers.'],
    ['flydigi-apex-4', 'flydigi-apex-6',
      'Для плавного газа подходят оба. У Apex 6 правый курок можно переключить на короткий щелчок для стрельбы. Диапазон натяжения стиков остался прежним.',
      'Both offer smooth throttle control. The Apex 6 can also switch the right trigger to a short click for shooting. The stick tension range is unchanged.'],
    ['apex-5', 'flydigi-apex-6',
      'Если играете в гонки на Apex 5, силовая отдача у вас уже есть. В Apex 6 стоит попробовать гибридный режим курков и стики TMR.',
      'If you race on the Apex 5, you already have trigger feedback. The Apex 6 adds a hybrid trigger mode and TMR sticks.'],
    ['flydigi-vader-4-pro', 'flydigi-vader-5s',
      'Для Xbox подходит проводной 5S. На ПК у 4 Pro два преимущества для шутеров — можно доводить прицел гироскопом и играть через приёмник. У обычного 5S приёмника нет.',
      'For Xbox, choose the wired 5S. On PC, the 4 Pro lets you fine-tune your aim with the gyro and play via a receiver. The standard 5S lacks that receiver.'],
    ['xbox-one-1708', 'xbox-series-xs',
      'У Series удобнее записывать клипы кнопкой Share, а для подключения к ПК нужен USB-C. Если вас устраивают крестовина и Micro-USB у 1708, питание и тип стиков у Series те же.',
      'The Series adds a Share button for clips and switches to USB-C. If you like the D-pad and Micro-USB on the 1708, the Series keeps the same battery and stick types.'],
    ['xbox-one-1708', 'xbox-elite-2',
      'На Elite можно вынести переключение передач на лепестки и оставить пальцы на стиках. Вместо запасных батареек AA понадобится зарядка для встроенного аккумулятора.',
      'Map shifting to the Elite paddles to keep your thumbs on the sticks. You’ll need to recharge the built-in battery instead of swapping in spare AAs.'],
    ['xbox-series-xs', 'xbox-elite-2',
      'У Elite можно независимо ограничить ход курков и настроить усилие на стиках. Если вы играете с полным ходом и не пользуетесь лепестками, у Series такой же тип датчиков стиков.',
      'Elite lets you set each trigger stop and adjust stick tension. If you use full travel and don’t need paddles, the Series has the same type of stick sensors.'],
    ['apex-5', 'flydigi-vader-4-pro',
      'В гонках Apex 5 меняет сопротивление курка. У Vader 4 Pro можно переключить курок с плавного хода на щелчок и доводить прицел гироскопом.',
      'The Apex 5 varies trigger resistance in races. The Vader 4 Pro lets you switch from analog travel to a click and use gyro for fine aiming.']
  ];

  function comparisonSummary(pads, en) {
    const cell = comparison.querySelector('thead td');
    const choice = choices.find(([a, b]) => pads.every(g => g.id === a || g.id === b));
    const prices = pads.map(catalogPrice);
    cell.replaceChildren();
    if (prices.every(Boolean)) {
      const label = document.createElement('span');
      label.textContent = en ? 'Price difference' : 'Разница в цене';
      const delta = document.createElement('strong');
      delta.textContent = fmtRub(Math.abs(prices[0] - prices[1]));
      cell.append(label, delta);
    }
    if (choice) {
      const advice = document.createElement('p');
      advice.textContent = choice[en ? 3 : 2];
      cell.append(advice);
    }
    return !!choice;
  }

  function drawComparison() {
    const open = !comparison.hidden;
    const en = document.documentElement.lang === 'en';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? (en ? 'Close comparison' : 'Закрыть сравнение') : (en ? 'Compare' : 'Сравнить');
    if (!open) return;
    const pads = picks.map(select => getGamepadById(select.value));
    const hasAdvice = comparisonSummary(pads, en);
    comparison.querySelectorAll('thead th').forEach((col, i) => {
      const g = pads[i];
      const link = modelLink(g, false);
      link.setAttribute('aria-label', (en ? 'Read review of ' : 'Читать обзор ') + g.name);
      col.replaceChildren(link);
      if (!hasAdvice) {
        const note = document.createElement('p');
        note.textContent = CATALOG_NOTES[g.id]?.[en ? 1 : 0] || g.verdict;
        col.append(note);
      }
      for (const option of picks[i].options) option.disabled = option.value === pads[1 - i].id;
    });
    updateFacts();
  }

  function compare(left, right) {
    if (left && right && left !== right) {
      picks[0].value = left;
      picks[1].value = right;
    }
    if (!picks[0].value || !picks[1].value || picks[0].value === picks[1].value) {
      selectPair();
    }
    comparison.hidden = false;
    root.hidden = true;
    drawComparison();
    document.getElementById('reviews').scrollIntoView({block: 'start'});
    picks[0].focus({preventScroll: true});
  }

  for (const select of picks) {
    for (const g of available) select.add(new Option(shortName(g), g.id));
    select.addEventListener('change', drawComparison);
  }
  differences.addEventListener('change', updateFacts);
  latencyListeners.push(updateFacts);
  toggle.addEventListener('click', () => {
    if (comparison.hidden) return compare();
    comparison.hidden = true;
    draw();
    toggle.focus({preventScroll: true});
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('.rv-compare');
    if (!button) return;
    const g = getGamepadById(button.dataset.compare);
    closeGamepadModal();
    compare(g.id, g.alternative.id);
  });

  function draw() {
    drawComparison();
    const en = document.documentElement.lang === 'en' ? 1 : 0;
    const scenario = mode === 'game' ? scenarios[game] : null;
    const series = families[family];
    const pads = selectedIds().map(getGamepadById).filter(g => g && GAMEPAD_PASSPORTS[g.id]);
    root.hidden = !comparison.hidden || pads.length < 2;
    modes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    familyButtons[0].parentElement.hidden = !!scenario;
    games.hidden = !scenario;
    root.querySelector('.gen-controls').hidden = !!scenario;
    familyButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.family === family)));
    gameButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.game === game)));
    topics.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.topic) === topic)));
    document.getElementById('gen-title').textContent = (scenario || series).title[en];
    document.getElementById('gen-note').textContent = (scenario ? scenario.note : series.notes[topic])[en];
    const practice = document.getElementById('gen-practice');
    practice.querySelector('summary').textContent = en ? 'Try it yourself' : 'Как проверить';
    practice.querySelector('p').textContent = (scenario ? scenario.practice : series.practice[topic])[en];
    const links = practice.querySelector('.gen-links');
    const tester = links.firstElementChild;
    tester.textContent = en ? 'Open tester ↗' : 'Открыть тестер ↗';
    tester.href = 'tester.html?lang=' + document.documentElement.lang;
    const guide = catalogGuideLink(scenario ? scenario.guide : ['deadzones', 'forza-pad-setup', 'wired-vs-wireless'][topic]);
    links.replaceChildren(tester);
    if (guide) links.append(guide);
    models.style.setProperty('--model-count', pads.length);
    models.replaceChildren(...pads.map(g => {
      const link = modelLink(g, !scenario);
      const spec = document.createElement('span');
      if (scenario) {
        spec.textContent = scenario.picks.find(pick => pick[0] === g.id)[en + 1];
      } else {
        const values = GAMEPAD_PASSPORTS[g.id][topic].split('|');
        spec.textContent = family === 'xbox' && topic === 2 ? g.connectionInfo : values[en] || values[0];
      }
      link.append(spec);
      return link;
    }));
  }

  function localize() {
    const en = document.documentElement.lang === 'en';
    root.querySelector('.gen-modes').setAttribute('aria-label', en ? 'Choose a controller' : 'Подбор геймпада');
    modes[0].textContent = en ? 'Generations' : 'Поколения';
    modes[1].textContent = en ? 'By genre' : 'По играм';
    familyButtons[0].parentElement.setAttribute('aria-label', en ? 'Series' : 'Серия');
    games.setAttribute('aria-label', en ? 'Genre' : 'Жанр');
    gameButtons.forEach(b => { b.textContent = scenarios[b.dataset.game].label[en ? 1 : 0]; });
    root.querySelector('.gen-controls').setAttribute('aria-label', en ? 'Compare by' : 'Что сравнить');
    const labels = en ? ['Sticks', 'Triggers', 'Connection'] : ['Стики', 'Триггеры', 'Подключение'];
    topics.forEach((b, i) => { b.textContent = labels[i]; });
    jump.textContent = en ? 'All models ↓' : 'Все модели ↓';
    document.getElementById('catalog-caption').textContent = en ? 'Models in the collection' : 'Модели в коллекции';
    search.setAttribute('aria-label', en ? 'Search the catalog' : 'Поиск по каталогу');
    draw();
  }

  root.querySelector('.gen-nav').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.getAttribute('aria-pressed') === 'true') return;
    mode = button.dataset.mode || mode;
    family = button.dataset.family || family;
    game = button.dataset.game || game;
    selectPair();
    draw();
  });
  topics.forEach(b => b.addEventListener('click', () => {
    topic = Number(b.dataset.topic);
    draw();
  }));
  jump.addEventListener('click', () => {
    search.focus({preventScroll: true});
    document.getElementById('catalog-models').scrollIntoView({block: 'start'});
  });
  document.getElementById('catalog-reset').addEventListener('click', () => {
    document.getElementById('sort-select').value = catalogState.sort = '';
    window.setCatalogFilter({});
    search.focus({preventScroll: true});
  });
  search.addEventListener('input', () => {
    catalogState.q = search.value;
    renderCatalog();
  });
  window.addEventListener('gh:lang', () => { localize(); renderCatalog(); });
  localize();
}());
