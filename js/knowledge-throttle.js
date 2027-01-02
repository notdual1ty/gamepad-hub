// Compare the same RT samples under two linear mappings. No game telemetry or storage.
const GHThrottle = (() => {
  function profiles(roster = []) {
    if (!Array.isArray(roster)) return null;
    // Match the same game, controller and steering setup. Use only the accelerator field.
    const rows = ['fh-6', 'fh-2'].map(id => roster.find(row => row.id === id));
    if (rows.some(row => !row?.settings || row.team === 'OPEN SLOT')) return null;
    const [a, b] = rows;
    if (['game', 'gamepad', 'steering'].some(key => a[key] !== b[key]) ||
        ['steeringInside', 'steeringOutside', 'linearity'].some(key => a.settings[key] !== b.settings[key])) return null;
    const result = [];
    for (const row of rows) {
      const match = /^(\d+)\s*\/\s*(\d+)$/.exec(row.settings.accel);
      if (!match) return null;
      const low = Number(match[1]), high = Number(match[2]);
      if (low >= high || high > 100) return null;
      result.push({low, high, label: low + '–' + high, id: row.id});
    }
    return result[0].label === result[1].label ? null : result;
  }

  function response(input, {low, high}) {
    return Math.max(0, Math.min(100, 100 * (input - low) / (high - low)));
  }

  function meanError(peaks, profile) {
    return peaks.reduce((sum, peak) => sum + Math.abs(response(peak, profile) - 10), 0) / peaks.length;
  }

  function format(value) {
    return value.toLocaleString(document.documentElement.lang, {maximumFractionDigits: 1});
  }

  function preview(box, pair) {
    const previous = box.querySelector('.rt-slider input')?.value;
    box.innerHTML = '<h2>Сможете дать ровно 10% газа?</h2>' +
      '<p>Один курок, два профиля из Forza Hall. Сдвиньте ползунок и сравните расчётный газ при одинаковом нажатии.</p>' +
      '<label class="rt-slider"><span>Ход RT</span><input type="range" min="0" max="100" value="10"><b></b></label>' +
      pair.map(p => '<div class="rt-meter"><span>' + p.label +
        '</span><span class="rt-track"><i></i></span><b></b></div>').join('');
    const slider = box.querySelector('input');
    if (previous != null) slider.value = previous;
    const meters = box.querySelectorAll('.rt-meter');
    function update() {
      const input = slider.valueAsNumber;
      slider.nextElementSibling.textContent = input + '%';
      meters.forEach((meter, index) => {
        const value = response(input, pair[index]);
        meter.querySelector('i').style.width = value + '%';
        meter.lastElementChild.textContent = format(value) + '%';
      });
    }
    slider.addEventListener('input', update);
    update();
  }

  function mount(panel, pair) {
    const box = document.createElement('section');
    box.className = 'rt-trial';
    box.innerHTML = '<h3>Пять попыток дать 10% газа</h3>' +
      '<p>Возьмите один геймпад со стандартной раскладкой и аналоговым RT. Нажмите любую лицевую кнопку, затем начните серию. Пять раз плавно нажмите RT примерно на десятую часть хода и полностью отпустите.</p>' +
      '<div class="rt-controls"><button type="button">Начать серию</button><span role="status"></span></div>' +
      '<div class="rt-results"></div>' +
      '<details><summary>Как устроен расчёт</summary>' +
      '<p>Берём максимальный сигнал RT за каждое нажатие. Начало попытки от 2%, отпускание до 1%. Для каждого профиля ниже нижней границы газ равен нулю, выше верхней достигает максимума. Между границами отклик линейный.</p>' +
      '<p>Цель — 10% газа. Для каждого профиля берём разницу между расчётным газом и целью по модулю, затем находим среднее за пять попыток. Меньшее число означает более точное попадание в этой серии.</p>' +
      '<p>Границы взяты из двух карточек Forza Hall. Это иллюстрация на данных сайта. Игра может иначе обрабатывать сигнал. Настройки геймпада остаются прежними, результаты хранятся только в этом окне.</p>' +
      '<div class="rv-links">' + pair.map(p => '<a href="index.html?player=' + p.id + '&amp;lang=' +
        document.documentElement.lang + '#forza" target="_blank" rel="noopener">Forza Hall · ' + p.label + ' ↗</a>').join('') +
      '</div></details>';
    panel.querySelector('#rv-title').after(box);
    const button = box.querySelector('button'), status = box.querySelector('[role=status]');
    const results = box.querySelector('.rt-results');
    let frame = 0;
    function stop(message) {
      cancelAnimationFrame(frame);
      frame = 0;
      document.removeEventListener('visibilitychange', pause);
      button.textContent = 'Начать серию';
      status.textContent = message;
    }
    function pause() {
      if (document.hidden) stop('Серия прервана. Начните заново.');
    }
    function finish(peaks) {
      stop('Серия завершена');
      button.textContent = 'Повторить';
      const row = cells => '<tr>' + cells.map(cell => '<td>' + cell + '</td>').join('') + '</tr>';
      const averages = pair.map(p => meanError(peaks, p));
      const error = averages.map(format);
      const saturated = peaks.every(v => v >= 99);
      const closer = pair[averages[0] < averages[1] ? 0 : 1];
      const result = saturated || error[0] === error[1] ? '' :
        '<p><strong>Ближе к цели в этой серии</strong> · <b>' + closer.label + '</b></p>';
      results.innerHTML = '<table><caption>Пик RT и расчётный газ</caption>' +
        '<thead><tr><th>№</th><th>RT</th>' + pair.map(p => '<th>' + p.label + '</th>').join('') +
        '</tr></thead><tbody>' + peaks.map((v, i) => row([i + 1, format(v) + '%',
          ...pair.map(p => format(response(v, p)) + '%')])).join('') +
        '</tbody><tfoot><tr><th colspan="2">Ход RT для цели</th>' +
        pair.map(p => '<td>' + format(p.low + 0.1 * (p.high - p.low)) + '%</td>').join('') +
        '</tr><tr><th colspan="2">Ошибка, п. п.</th><td>' + error[0] + '</td><td>' + error[1] + '</td></tr></tfoot></table>' +
        result + '<p>' + (saturated ? 'Все пики близки к максимуму. Проверьте цифровой режим и ограничитель RT, затем повторите с лёгким нажатием.' :
        error[0] === error[1] ? 'Средняя ошибка одинакова с точностью до округления. Повторите серию и сравните разброс пиков.' :
        'Сравните среднюю ошибку в процентных пунктах. Повторите серию с тем же хватом. Сохранилась ли разница?') + '</p>';
    }
    function start() {
      results.replaceChildren();
      const peaks = [];
      let peak = 0, armed = false, device, last = performance.now();
      status.textContent = 'Нажмите лицевую кнопку геймпада и отпустите RT.';
      button.textContent = 'Остановить';
      document.addEventListener('visibilitychange', pause);
      function tick(now) {
        if (!panel.open || !panel.isConnected || document.hidden) return stop('');
        if (now - last > 60000) return stop('Время ожидания истекло. Начните заново.');
        let pads;
        try {
          pads = Array.from(navigator.getGamepads()).filter(p => p?.connected);
        } catch {
          return stop('Браузер не предоставил доступ к геймпаду.');
        }
        if (pads.length > 1) return stop('Оставьте подключённым один геймпад.');
        const pad = pads[0];
        if (device && (!pad || pad.index !== device.index || pad.id !== device.id)) return stop('Геймпад отключён. Начните заново.');
        if (pad) {
          const value = pad.buttons?.[7]?.value;
          if (pad.mapping !== 'standard' || !Number.isFinite(value) || value < 0 || value > 1) {
            return stop('Для этой раскладки нельзя определить RT.');
          }
          device = pad;
          if (!armed && value <= 0.01) {
            armed = true;
            status.textContent = 'Готово. Плавно нажмите и отпустите RT.';
          }
          if (armed && value >= 0.02) peak = Math.max(peak, value);
          if (peak && value <= 0.01) {
            peaks.push(peak * 100);
            if (peaks.length === 5) return finish(peaks);
            status.textContent = peaks.length + ' / 5';
            last = now;
            peak = 0;
          }
        }
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    button.addEventListener('click', () => frame ? stop('Серия прервана. Начните заново.') : start());
    panel.addEventListener('close', () => stop(''), {once: true});
  }
  return {profiles, response, meanError, preview, mount};
})();
