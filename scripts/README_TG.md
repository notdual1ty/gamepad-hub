# Лента сообщества: как обновляется

Лента на главной собирается из двух источников (гибридная схема, **без** API_ID, телефона и сессий):

1. **Автоматически — `tg-latest.json`.** Скрипт `scripts/fetch_tg_feed.py` читает публичные страницы `t.me/s/gamepadbar` («Геймпад Бар», с фильтром рекламы и не-тематических постов) и `t.me/s/FlydigiRussia`. Нужен только стандартный Python, `pip install` не требуется.
2. **Вручную — `CURATED_POSTS` в `tg-feed.js`.** Для закрытой «Беседки» (ветки «Новости» и «Kageiyo - анонсы»): публичной страницы у неё нет, посты добавляются руками. Шаблон лежит в комментарии в начале `tg-feed.js` и внутри массива: скопировать, раскомментировать, заполнить `source`, `title`, `body`, `url`, `date`.

## Локальный запуск (Windows 11, PowerShell)

```powershell
py scripts\fetch_tg_feed.py            # обновить tg-latest.json (в консоли — по строке на источник: прочитано / реклама / прошло фильтр)
py scripts\fetch_tg_feed.py --selftest # проверка фильтров и разбора HTML без сети
```

Если все источники недоступны, файл не перезаписывается; если недоступен один — остаются его прошлые записи.

## GitHub Actions

`.github/workflows/update-tg-feed.yml` запускается каждые 2 часа и вручную (Actions → Update Telegram feed → Run workflow), делает коммит и push `tg-latest.json` только при изменениях, после чего GitHub Pages обновляет сайт. Секреты не нужны. Один раз включите: Settings → Actions → General → Workflow permissions → **Read and write permissions**.
