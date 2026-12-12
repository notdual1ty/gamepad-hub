# -*- coding: utf-8 -*-
"""
Сбор ленты Telegram для виджета на главной: scripts/fetch_tg_feed.py  ->  tg-latest.json (в корне сайта).

БЕЗ Telethon, API_ID, номера телефона и сессий: читаются только публичные веб-страницы каналов
https://t.me/s/<канал>. Нужен только стандартный Python 3.8+ (внешние библиотеки не требуются).

Источники:
  1. «Геймпад Бар» (t.me/s/gamepadbar)    — реклама (erid, реклама, ИНН, промокоды, партнёрские ссылки) и посты не про геймпады отбрасываются.
  2. «FLYDIGI Russia» (t.me/s/FlydigiRussia) — официальный канал; реклама отбрасывается.

«Беседка» (ветки «Новости» и «Kageiyo - анонсы») — закрытая группа с топиками, публичной веб-страницы у неё нет.
Эти посты добавляются вручную в CURATED_POSTS в tg-feed.js (шаблон — в комментарии в начале того файла).

Запуск (Windows 11 PowerShell):
    py scripts\\fetch_tg_feed.py            # собрать tg-latest.json
    py scripts\\fetch_tg_feed.py --selftest # проверить фильтры без сети
Автообновление: .github/workflows/update-tg-feed.yml (секреты не нужны).
"""
import argparse
import html
import io
import json
import os
import re
import sys
import tempfile
import time
from html.parser import HTMLParser
from urllib.request import Request, urlopen

# ============================== НАСТРОЙКИ ==============================
PAGES_PER_CHANNEL = 3       # сколько страниц t.me/s/ (по ~20 постов) читать на канал
KEEP_PER_SOURCE = 20        # сколько записей оставить на источник
TITLE_MAX = 90
TEXT_MAX = 360
BODY_MAX = 2000
MIN_TEXT = 15               # короче — считаем постом без текста (картинка/видео без подписи)
SOLUTION_KEYWORDS = ["прошивка", "прошивк", "калибровка", "калибровк", "space station", "сброс", "инструкция", "донгл"]
GAMEPADBAR_NEW_TAGS = ["#новинка", "#новинки", "#новое"]

# source — ключ источника в tg-feed.js (TG_SOURCES); avatar — путь к локальной картинке
CHANNELS = [
    {"source": "gamepadbar",    "channel": "gamepadbar",    "name": "Геймпад Бар",    "avatar": "images/avatars/gamepadbar.jpg", "strict_topic": True},
    {"source": "flydigirussia", "channel": "FlydigiRussia", "name": "FLYDIGI Russia", "avatar": "images/avatars/flydigi.jpg",    "strict_topic": False},
]

OUTPUT_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tg-latest.json")
UA = "Mozilla/5.0 (compatible; GamepadHubFeed/1.0; +https://github.com/notdual1ty/gamepad-hub)"
# =======================================================================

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
    "scuf", "gamesir", "vader", "apex", "периферия", "клавиатур", "мыш", "руль",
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
    """True, если в тексте есть слова по теме геймпадов/периферии."""
    low = (text or "").lower()
    return any(k in low for k in TOPIC_KEYWORDS)


def has_solution_keyword(text):
    low = (text or "").lower()
    return any(k in low for k in SOLUTION_KEYWORDS)


def clean(text):
    text = re.sub(r"[ \t ]+", " ", text or "")
    text = re.sub(r" *\n *", "\n", text)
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


# ----------------------------- разбор t.me/s/<канал> -----------------------------
class PageParser(HTMLParser):
    """Достаёт из публичной страницы канала посты: id, ISO-дата, текст (с переносами строк)."""

    def __init__(self):
        HTMLParser.__init__(self, convert_charrefs=True)
        self.posts = []
        self.cur = None
        self.text_depth = 0      # >0, пока мы внутри div с текстом поста (вложенные div считаем)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = (a.get("class") or "").split()
        if tag == "div" and "tgme_widget_message" in cls and a.get("data-post"):
            self.cur = {"post": a["data-post"], "date": "", "text": []}
            self.posts.append(self.cur)
            self.text_depth = 0
            return
        if self.cur is None:
            return
        if self.text_depth:
            if tag == "div":
                self.text_depth += 1
            elif tag == "br":
                self.cur["text"].append("\n")
            return
        if tag == "div" and "js-message_text" in cls:
            self.text_depth = 1
        elif tag == "time" and a.get("datetime") and not self.cur["date"]:
            self.cur["date"] = a["datetime"]

    def handle_endtag(self, tag):
        if self.text_depth and tag == "div":
            self.text_depth -= 1
            if self.text_depth == 0:
                self.cur["text"].append("\n")

    def handle_data(self, data):
        if self.cur is not None and self.text_depth:
            self.cur["text"].append(data)


def parse_page(markup):
    p = PageParser()
    p.feed(markup)
    out = []
    for it in p.posts:
        m = re.match(r"^([^/]+)/(\d+)$", it["post"])
        if m:
            out.append({"id": int(m.group(2)), "date": it["date"], "text": clean("".join(it["text"]))})
    return out


def http_get(url):
    req = Request(url, headers={"User-Agent": UA, "Accept-Language": "ru,en;q=0.8"})
    last = None
    for attempt in range(3):            # разовые сетевые сбои (DNS, таймаут) переживаем повтором
        try:
            with urlopen(req, timeout=25) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:
            last = e
            time.sleep(2 * (attempt + 1))
    raise last


def fetch_channel_posts(channel):
    """Последние посты канала (страницы t.me/s/<канал>?before=<id>), от новых к старым. Печатает диагностику."""
    posts, before = {}, None
    for page in range(PAGES_PER_CHANNEL):
        url = "https://t.me/s/%s" % channel + ("?before=%d" % before if before else "")
        items = parse_page(http_get(url))
        print("  [%s] страница %d: %d постов (%s)" % (channel, page + 1, len(items), url))
        if not items:
            break
        for it in items:
            posts[it["id"]] = it
        new_before = min(it["id"] for it in items)
        if before is not None and new_before >= before:
            break
        before = new_before
        time.sleep(1)
    return [posts[k] for k in sorted(posts, reverse=True)]


def record(ch, post, topic, is_solution):
    title, text = split_title_text(post["text"])
    return {
        "id": "%s-%s" % (ch["source"], post["id"]),
        "source": ch["source"],
        "channelName": ch["name"],
        "avatar": ch["avatar"],
        "topicName": topic,
        "title": title,
        "text": text,
        "body": clean(post["text"])[:BODY_MAX],
        "date": post["date"],
        "url": "https://t.me/%s/%s" % (ch["channel"], post["id"]),
        "isSolution": bool(is_solution),
    }


def collect(ch):
    posts = fetch_channel_posts(ch["channel"])
    out, st = [], {"empty": 0, "ads": 0, "off": 0}
    for p in posts:
        text = p["text"]
        if len(text) < MIN_TEXT:
            st["empty"] += 1
            continue
        if is_ad(text):
            st["ads"] += 1
            continue
        if ch["strict_topic"] and not is_on_topic(text):
            st["off"] += 1
            continue
        low = text.lower()
        if ch["source"] == "gamepadbar":
            topic = "Новинки" if any(t in low for t in GAMEPADBAR_NEW_TAGS) else ""
        else:
            topic = ""
        out.append(record(ch, p, topic, ch["source"] == "flydigirussia" and has_solution_keyword(text)))
        if len(out) >= KEEP_PER_SOURCE:
            break
    print("  [%s] прочитано %d, без текста %d, реклама %d, не по теме %d, прошло фильтр %d"
          % (ch["source"], len(posts), st["empty"], st["ads"], st["off"], len(out)))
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


def run():
    prev = load_previous()
    result, failed = [], 0
    for ch in CHANNELS:
        try:
            items = collect(ch)
        except Exception as e:      # один упавший источник не стирает прошлые данные
            failed += 1
            items = [x for x in prev if x.get("source") == ch["source"]]
            print("  [%s] ОШИБКА: %s — оставлены прошлые записи (%d)" % (ch["source"], e, len(items)))
        result.extend(items)
    if failed == len(CHANNELS):
        sys.exit("Все источники недоступны — tg-latest.json не изменён.")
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
    t, x = split_title_text("Заголовок\nОписание " * 1)
    assert t == "Заголовок" and x.startswith("Описание")
    sample = ('<div class="tgme_widget_message_wrap"><div class="tgme_widget_message js-widget_message" data-post="chan/42">'
              '<div class="tgme_widget_message_text js-message_text" dir="auto">Первая строка<br/>Вторая &amp; третья '
              '<i class="emoji"><b>x</b></i></div>'
              '<span class="tgme_widget_message_meta"><a class="tgme_widget_message_date" href="https://t.me/chan/42">'
              '<time datetime="2026-12-09T11:41:31+00:00" class="time">11:41</time></a></span></div></div>'
              '<div class="tgme_widget_message_wrap"><div class="tgme_widget_message js-widget_message" data-post="chan/41">'
              '<time datetime="2026-12-08T10:00:00+00:00">10:00</time></div></div>')
    ps = parse_page(sample)
    assert [p["id"] for p in ps] == [42, 41], ps
    assert ps[0]["text"].startswith("Первая строка\nВторая & третья") and ps[0]["date"].startswith("2026-12-09"), ps[0]
    assert ps[1]["text"] == "" and ps[1]["date"].startswith("2026-12-08")
    print("selftest OK")


def main():
    ap = argparse.ArgumentParser(description="Сбор публичных каналов Telegram -> tg-latest.json (без авторизации)")
    ap.add_argument("--selftest", action="store_true", help="проверить фильтры и разбор HTML без сети")
    a = ap.parse_args()
    if a.selftest:
        selftest()
        return
    run()


if __name__ == "__main__":
    main()
