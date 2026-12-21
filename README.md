<div align="center">

<img src="images/apple-touch-icon.png" alt="Gamepad Hub" width="96" height="96">

# GAMEPAD-HUB.RU

**Портал, мастерская и база знаний по геймпадам: замеры инпут-лага, тюнинг стиков, настройки и классические гонки.**

[![Сайт](https://img.shields.io/badge/сайт-gamepad--hub.ru-38bdf8?style=for-the-badge&logo=googlechrome&logoColor=white)](https://gamepad-hub.ru)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript ES5](https://img.shields.io/badge/Vanilla_JS-ES5-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Gamepad API](https://img.shields.io/badge/Gamepad-API-0f1217?style=for-the-badge&logo=gamedeveloper&logoColor=white)
![WebAssembly](https://img.shields.io/badge/WebAssembly-654FF0?style=for-the-badge&logo=webassembly&logoColor=white)

</div>

---

## О проекте

`gamepad-hub.ru` — авторский веб-портал в эстетике гоночного уик-энда Need For Speed ProStreet и тёмной паддок-мастерской. Вместо сухих таблиц здесь реальные тесты контроллеров, замеры задержек, стенд аксессуаров и интерактивный ретро-зал. Сайт на русском, есть переключение RU/EN.

## Скриншоты

<table>
  <tr>
    <td width="50%" align="center">
      <a href="https://gamepad-hub.ru"><img src="images/readme-home.png" alt="Главная"></a><br>
      <sub><b>Главная</b> — поиск, телеметрия и блок «Новые видео производителей» (YouTube)</sub>
    </td>
    <td width="50%" align="center">
      <a href="https://gamepad-hub.ru/#catalog"><img src="images/readme-catalog.png" alt="Каталог обзоров"></a><br>
      <sub><b>Каталог обзоров</b> — карточки с ценой, цветами и вердиктом</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="https://gamepad-hub.ru/accesories.html"><img src="images/accessories.png" alt="Аксессуары"></a><br>
      <sub><b>Аксессуары</b> — витрина стиков, грипсов и модов с вердиктом</sub>
    </td>
    <td width="50%" align="center">
      <a href="https://gamepad-hub.ru/#tester"><img src="images/readme-tester.png" alt="Тестер геймпада"></a><br>
      <sub><b>Тестер геймпада</b> — кнопки, стики и курки в браузере (Gamepad API)</sub>
    </td>
  </tr>
</table>

## Разделы портала

| Раздел | Статус | Что внутри |
|---|:---:|---|
| Каталог обзоров | ✅ | Flydigi, GameSir, DualSense, Xbox, ZD и др.: цена, цвета, ПО, вердикт, фильтры и сортировка |
| Аксессуары | ✅ | Стики, грипсы, кольца, моды, кейсы и доки с личным вердиктом и ценами |
| База знаний | ✅ | Инструкции по покупке, подключению, настройке, совместимости и уходу |
| Тестер геймпада | ✅ | Проверка кнопок, стиков и курков, окружность стика (Circularity Test), экспорт карточки замера в PNG |
| Стики | ✅ | Сравнение стиков, замеры и телеметрия |
| Forza Hall | ✅ | Сетапы и карточки пилотов сообщества |
| Драйверы и утилиты | ✅ | Каталог драйверов, прошивок и утилит с совместимостью |
| Лента сообщества | ✅ | Посты «Геймпад Бар» и FLYDIGI Russia, обновляются автоматически |
| Ретро-зал (WebAssembly) | 🛠 | Классические гонки и игры прямо в браузере |
| Больше обзоров и замеров задержки | 🗓 | Новые контроллеры, данные по частоте опроса и мёртвым зонам |
| Посты «Беседки» в ленте | 🗓 | Ветки «Новости» и «Kageiyo - анонсы» (сейчас добавляются вручную) |

✅ реализовано · 🛠 в работе · 🗓 в планах

## Стек и архитектура

| Слой | Технологии |
|---|---|
| Разметка и стили | Vanilla HTML5, CSS3 (CSS-переменные, перспектива, параллакс) |
| Скрипты | JavaScript ES5 в IIFE, без фреймворков и сборщика |
| Графика и ввод | HTML5 `<canvas>`, Gamepad API, WebAssembly (эмуляция ретро-платформ) |
| Данные | `data.js` (обзоры), `drivers.js` (драйверы), `data/youtube-releases.json` (видео производителей) |
| Хостинг и автоматизация | GitHub Pages + GitHub Actions |

**Автообновление ленты.** [Workflow](.github/workflows/youtube-feed.yml) раз в 6 часов читает RSS официальных YouTube-каналов (Flydigi, GameSir, 8BitDo, Xbox, PlayStation) скриптом [`scripts/fetch-youtube.js`](scripts/fetch-youtube.js) и коммитит `data/youtube-releases.json`. Список каналов — массив `CHANNELS` в скрипте.

**Данные из `data.js`.** Новый обзор добавляется в массив `GAMEPADS`, карточки рисуются существующими функциями. HTML с данными не правится.

## Запуск локально

```powershell
py -m http.server 8000     # затем открыть http://localhost:8000
```

---

<div align="center">
<sub>Личный проект notdual1ty · © 2026 Gamepad Hub</sub>
</div>
