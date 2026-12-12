# -*- coding: utf-8 -*-
"""
Сбор ленты Telegram для виджета на главной: scripts/fetch_tg_feed.py  ->  tg-latest.json (в корне сайта).

Источники:
  1. «Геймпад Бар» (@gamepadbar)       — посты канала; реклама и посты не по теме геймпадов отбрасываются.
  2. «Беседка» (t.me/gamepadofftop)    — только два топика: «Новости» и «Kageiyo - анонсы» (ID задаются ниже).
  3. «FLYDIGI Russia — Помощь»         — не поток вопросов: только закреплённые, сообщения с файлами/прошивками
                                         и развёрнутые ответы-решения по ключевым словам.

=== README (Windows 11 / PowerShell) =======================================================
1. Установите зависимость (один раз):
       py -m pip install telethon
2. Получите API_ID и API_HASH: https://my.telegram.org -> API development tools -> создать приложение.
   НЕ вписывайте их в файл, если репозиторий публичный — задайте переменные окружения в текущей сессии PowerShell:
       $env:TG_API_ID   = "1234567"
       $env:TG_API_HASH = "0123456789abcdef0123456789abcdef"
   (Постоянно: [Environment]::SetEnvironmentVariable("TG_API_ID","1234567","User") и то же для TG_API_HASH.)
3. Как получить ID топиков «Беседки» — любой из способов:
   а) Запустите:  py scripts\\fetch_tg_feed.py --list-topics    — скрипт выведет «ID  название» всех топиков;
   б) в Telegram Desktop/Web: ПКМ по топику -> «Копировать ссылку» -> t.me/gamepadofftop/<ЭТО_И_ЕСТЬ_TOPIC_ID>.
   Впишите числа в TOPICS ниже (0 = топик отключён).
4. Первый запуск попросит номер телефона и код из Telegram (интерактивно) — запускайте в обычном окне PowerShell:
       py scripts\\fetch_tg_feed.py
   Дальше вход сохранён в файле scripts\\tg_session.session (он в .gitignore — НЕ публикуйте его: это доступ к аккаунту).
5. Проверка фильтров без сети и без Telegram:   py scripts\\fetch_tg_feed.py --selftest
6. Автозапуск по расписанию (пример, каждые 3 часа):
       schtasks /Create /SC HOURLY /MO 3 /TN "GamepadHub TG feed" /TR "py D:\\GitHub\\gamepad-hub\\scripts\\fetch_tg_feed.py"
   Затем закоммитьте обновлённый tg-latest.json.
=============================================================================================
"""
import argparse
import asyncio
import io
import json
import os
import re
import sys
import tempfile

# ============================== НАСТРОЙКИ ==============================
API_ID = int(os.environ.get("TG_API_ID") or 0)
API_HASH = os.environ.get("TG_API_HASH") or ""

SESSION_NAME = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tg_session")

# Источник 1: «Геймпад Бар»
GAMEPADBAR_CHANNEL = "gamepadbar"
GAMEPADBAR_NEW_TAGS = ["#новинка", "#новинки", "#новое"]   # посты с этими тегами получают раздел «Новинки», остальные — «Канал»

# Источник 2: «Беседка» (форум-группа) — ID топиков. 0 = отключено. Узнать: --list-topics (см. README выше)
BESEDKA_CHAT = "gamepadofftop"
TOPICS = [
    {"id": 0, "name": "Новости"},               # TODO: впишите TOPIC_ID топика «Новости»
    {"id": 0, "name": "Kageiyo - анонсы"},      # TODO: впишите TOPIC_ID топика «Kageiyo - анонсы»
]

# Источник 3: «FLYDIGI Russia — Помощь». Username/ссылка/числовой ID группы помощи (при необходимости поправьте)
FLYDIGI_HELP_CHAT = "FlydigiRussia"
SOLUTION_KEYWORDS = ["прошивка", "прошивк", "калибровка", "калибровк", "space station", "сброс", "инструкция", "донгл"]
SOLUTION_MIN_LEN = 220                  # «развёрнутый ответ»: минимум символов вместе с ключевым словом
FILE_EXTENSIONS = (".zip", ".rar", ".7z", ".exe", ".msi", ".bin", ".apk", ".pdf", ".img", ".dfu")

# Общие лимиты
SCAN_LIMIT = 400            # сколько последних сообщений просматривать в каждом источнике
KEEP_PER_SOURCE = 30        # сколько записей оставить на источник
TITLE_MAX = 90
TEXT_MAX = 360

OUTPUT_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tg-latest.json")
# =======================================================================

SRC_BAR, SRC_BESEDKA, SRC_FLYDIGI = "gamepadbar", "gamepadofftop", "flydigirussia"

# ---- фильтры рекламы и тематики (чистые функции, проверяются --selftest) ----
AD_PATTERNS = [
    r"\berid\b", r"реклам", r"\bинн\b", r"\bогрн\b", r"промокод", r"промо-?код", r"\bpromo\b", r"купон",
    r"партн[её]рск", r"реферал", r"по\s+моей\s+ссылке", r"скидк\w*\s+по\s+(?:ссылке|коду)",
]
AD_URL_PATTERNS = [
    r"[?&](?:ref|referral|aff|aff_id|partner|affiliate|utm_(?:source|medium|campaign)|erid)=",
    r"ali\.ski", r"s\.click\.aliexpress", r"clck\.ru", r"\bsmq\.sh", r"cutt\.ly", r"bit\.ly", r"\bsvyaz-?ref",
    r"ozon\.ru/t/", r"\bwb\.ru/", r"\bmegamarket\.ru/.*[?&]partner", r"admitad", r"ad\.admitad", r"\bepn\.bz",
]
TOPIC_KEYWORDS = [
    "геймпад", "джойстик", "джойпад", "контроллер", "gamepad", "controller", "joystick", "стик", "триггер",
    "dualsense", "dualshock", "xbox", "playstation", "switch", "flydigi", "8bitdo", "gulikit", "razer wolverine",
    "hall", "холл", "tmr", "дрейф", "drift", "вибрац", "прошивк", "steam input", "ps5", "ps4",
]
URL_RE = re.compile(r"https?://[^\s)>\]]+", re.IGNORECASE)


def is_ad(text):
    """True, если пост похож на рекламу: маркеры erid/реклама/ИНН/промокод или партнёрские ссылки."""
    low = (text or "").lower()
    for p in AD_PATTERNS:
        if re.search(p, low):
            return True
    for url in URL_RE.findall(low):
        if "t.me/" in url:
            continue
        for p in AD_URL_PATTERNS:
            if re.search(p, url):
                return True
    return False


def is_on_topic(text):
    """True, если в тексте есть слова по теме геймпадов (для «Геймпад Бар»)."""
    low = (text or "").lower()
    return any(k in low for k in TOPIC_KEYWORDS)


def has_solution_keyword(text):
    low = (text or "").lower()
    return any(k in low for k in SOLUTION_KEYWORDS)


def is_flydigi_keeper(text, pinned, has_file, file_name=""):
    """Решает, брать ли сообщение из чата помощи: закреплённое / файл-прошивка / развёрнутое решение."""
    text = (text or "").strip()
    if pinned:
        return True
    if has_file and (has_solution_keyword(text) or (file_name or "").lower().endswith(FILE_EXTENSIONS)):
        return True
    if len(text) >= SOLUTION_MIN_LEN and has_solution_keyword(text):
        return True
    return False


def clean(text):
    text = re.sub(r"[ \t]+", " ", text or "")
    return re.sub(r"\n{3,}", "\n\n", text).strip()


def split_title_text(text):
    """Первая непустая строка — заголовок (до TITLE_MAX), остальное — тизер (до TEXT_MAX)."""
    text = clean(text)
    if not text:
        return "", ""
    lines = [ln.strip() for ln in text.split("\n") if ln.strip()]
    title, rest = lines[0], " ".join(lines[1:])
    if len(title) > TITLE_MAX:
        cut = title[:TITLE_MAX].rsplit(" ", 1)[0]
        rest = (title[len(cut):].strip() + " " + rest).strip()
        title = cut.rstrip(",;:.") + "…"
    if len(rest) > TEXT_MAX:
        rest = rest[:TEXT_MAX].rsplit(" ", 1)[0].rstrip(",;:.") + "…"
    return title, rest


def make_url(username, msg_id, topic_id=None, chat_id=None):
    if username:
        return "https://t.me/%s/%s/%s" % (username, topic_id, msg_id) if topic_id else "https://t.me/%s/%s" % (username, msg_id)
    cid = str(chat_id or "").replace("-100", "", 1)      # приватные группы: t.me/c/<id>[/<topic>]/<msg>
    return "https://t.me/c/%s/%s/%s" % (cid, topic_id, msg_id) if topic_id else "https://t.me/c/%s/%s" % (cid, msg_id)


def record(source, topic_name, msg, url, is_solution, topic_id=None):
    title, text = split_title_text(msg.message or "")
    return {
        "id": "%s-%s-%s" % (source, topic_id or 0, msg.id),
        "source": source,
        "topicName": topic_name,
        "title": title,
        "text": text,
        "date": msg.date.isoformat(),
        "url": url,
        "isSolution": bool(is_solution),
    }


# ---------------------------- сбор по источникам ----------------------------
async def fetch_gamepadbar(client):
    ent = await client.get_entity(GAMEPADBAR_CHANNEL)
    out = []
    async for m in client.iter_messages(ent, limit=SCAN_LIMIT):
        text = m.message or ""
        if not text.strip() or getattr(m, "action", None):
            continue
        if is_ad(text) or not is_on_topic(text):
            continue
        low = text.lower()
        topic = "Новинки" if any(t in low for t in GAMEPADBAR_NEW_TAGS) else "Канал"
        out.append(record(SRC_BAR, topic, m, make_url(ent.username or GAMEPADBAR_CHANNEL, m.id), False))
        if len(out) >= KEEP_PER_SOURCE:
            break
    return out


async def fetch_besedka(client):
    ent = await client.get_entity(BESEDKA_CHAT)
    out = []
    for t in TOPICS:
        if not t["id"]:
            print("  [besedka] топик «%s» пропущен: TOPIC_ID не задан (см. --list-topics)" % t["name"])
            continue
        n = 0
        async for m in client.iter_messages(ent, limit=SCAN_LIMIT, reply_to=t["id"]):
            text = m.message or ""
            if m.id == t["id"] or getattr(m, "action", None) or len(text.strip()) < 15 or is_ad(text):
                continue
            out.append(record(SRC_BESEDKA, t["name"], m, make_url(ent.username or BESEDKA_CHAT, m.id, topic_id=t["id"], chat_id=ent.id), False, topic_id=t["id"]))
            n += 1
            if n >= KEEP_PER_SOURCE:
                break
    return out


async def fetch_flydigi(client):
    from telethon.tl.types import InputMessagesFilterPinned
    ent = await client.get_entity(FLYDIGI_HELP_CHAT)
    pinned_ids = set()
    async for m in client.iter_messages(ent, limit=50, filter=InputMessagesFilterPinned()):
        pinned_ids.add(m.id)
    out, seen = [], set()
    async for m in client.iter_messages(ent, limit=SCAN_LIMIT):
        if m.id in seen or getattr(m, "action", None):
            continue
        text = m.message or ""
        fname = (m.file.name or "") if getattr(m, "file", None) else ""
        has_file = bool(getattr(m, "document", None)) and not (getattr(m, "sticker", None) or getattr(m, "voice", None) or getattr(m, "gif", None))
        if is_ad(text) or not is_flydigi_keeper(text, m.id in pinned_ids, has_file, fname):
            continue
        if not text.strip() and not fname:
            continue
        seen.add(m.id)
        rec = record(SRC_FLYDIGI, "Закреплено" if m.id in pinned_ids else "Решение", m, make_url(getattr(ent, "username", None) or None, m.id, chat_id=ent.id), True)
        if not rec["title"] and fname:
            rec["title"] = fname
        out.append(rec)
        if len(out) >= KEEP_PER_SOURCE:
            break
    return out


# ------------------------------- запись файла -------------------------------
def load_previous():
    try:
        with io.open(OUTPUT_PATH, encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, list) else []
    except (IOError, OSError, ValueError):
        return []


def save(items):
    items.sort(key=lambda x: x["date"], reverse=True)
    fd, tmp = tempfile.mkstemp(suffix=".json", dir=os.path.dirname(OUTPUT_PATH))
    with io.open(fd, "w", encoding="utf-8", newline="\n") as f:
        json.dump(items, f, ensure_ascii=False, indent=2)
        f.write("\n")
    os.replace(tmp, OUTPUT_PATH)        # атомарно: сайт никогда не увидит половину файла


async def run(list_topics):
    from telethon import TelegramClient
    if not API_ID or not API_HASH:
        sys.exit("Не заданы TG_API_ID / TG_API_HASH. См. README в начале файла (PowerShell: $env:TG_API_ID = \"...\").")
    async with TelegramClient(SESSION_NAME, API_ID, API_HASH) as client:
        if list_topics:
            from telethon.tl.functions.channels import GetForumTopicsRequest
            ent = await client.get_entity(BESEDKA_CHAT)
            res = await client(GetForumTopicsRequest(channel=ent, offset_date=None, offset_id=0, offset_topic=0, limit=100))
            print("Топики %s:" % BESEDKA_CHAT)
            for t in res.topics:
                print("  %-8s %s" % (t.id, getattr(t, "title", "")))
            return
        prev = load_previous()
        result = []
        for key, fn in ((SRC_BAR, fetch_gamepadbar), (SRC_BESEDKA, fetch_besedka), (SRC_FLYDIGI, fetch_flydigi)):
            try:
                items = await fn(client)
                print("  [%s] записей: %d" % (key, len(items)))
            except Exception as e:      # один упавший источник не стирает прошлые данные
                items = [x for x in prev if x.get("source") == key]
                print("  [%s] ОШИБКА: %s — оставлены прошлые записи (%d)" % (key, e, len(items)))
            result.extend(items)
        save(result)
        print("Готово: %d записей -> %s" % (len(result), OUTPUT_PATH))


# --------------------------------- самопроверка ---------------------------------
def selftest():
    assert is_ad("Новый геймпад! Реклама. erid: 2VtzqwP")
    assert is_ad("Скидка по промокоду GAME10")
    assert is_ad("ООО Ромашка, ИНН 7700000000")
    assert is_ad("Берите тут https://ali.ski/abc")
    assert is_ad("https://example.com/p?ref=gamepadbar")
    assert not is_ad("Вышла прошивка 1.2 для Apex 4, ссылка https://t.me/FlydigiRussia/12")
    assert not is_ad("Обзор Vader 5S: стики Hall, опрос 1000 Гц")
    assert is_on_topic("Flydigi Vader 5S: новый контроллер") and not is_on_topic("Скидки на холодильники")
    long_fix = "Если стики дрейфуют, сделайте калибровку в Space Station: " + "подробно " * 30
    assert is_flydigi_keeper(long_fix, False, False)
    assert not is_flydigi_keeper("Ребята, а как сбросить?", False, False)
    assert is_flydigi_keeper("Закреплённое правило", True, False)
    assert is_flydigi_keeper("", False, True, "Apex4_v1.2.zip")
    assert not is_flydigi_keeper("", False, True, "photo.jpg")
    assert make_url("gamepadofftop", 77, topic_id=5) == "https://t.me/gamepadofftop/5/77"
    assert make_url("gamepadbar", 9) == "https://t.me/gamepadbar/9"
    assert make_url(None, 9, chat_id=-1001234) == "https://t.me/c/1234/9"
    t, x = split_title_text("Заголовок\nОписание " * 1)
    assert t == "Заголовок" and x.startswith("Описание")
    print("selftest OK")


def main():
    ap = argparse.ArgumentParser(description="Сбор ленты Telegram -> tg-latest.json")
    ap.add_argument("--list-topics", action="store_true", help="показать ID топиков «Беседки» и выйти")
    ap.add_argument("--selftest", action="store_true", help="проверить фильтры без сети")
    a = ap.parse_args()
    if a.selftest:
        selftest()
        return
    asyncio.run(run(a.list_topics))


if __name__ == "__main__":
    main()
