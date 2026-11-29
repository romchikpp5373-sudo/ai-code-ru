#!/usr/bin/env python3
# Установщик русского языка для MiniMax Code (Windows), проверен на версии 3.1.19.
# Запуск: python install.py   (Python 3.10+, без сторонних зависимостей)
#
# Что делает:
#  1. Распаковывает app.asar в resources/app (оригинал сохраняется как app.asar.original)
#  2. Добавляет русский как третью локаль i18n (словари ru-main.json / ru-legacy.json)
#  3. Переводит зашитые слоганы и меню/трей
#  4. Подключает ru-dom.js — перевод серверного контента (цены, подписка) во всех фреймах
#  5. Включает русский язык по умолчанию
import json
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
RES = os.path.join(os.environ["LOCALAPPDATA"], "Programs", "MiniMax Code", "resources")
APP = os.path.join(RES, "app")
ASAR = os.path.join(RES, "app.asar")
ASAR_ORIG = os.path.join(RES, "app.asar.original")
CH = os.path.join(APP, "out", "_next", "static", "chunks")
CONFIG = os.path.join(os.environ["APPDATA"], "MiniMax Agent", "minimax-agent-config.json")

RU_MAIN_ID = 910001
RU_LEGACY_ID = 910002


def replace_once(src, old, new, label):
    n = src.count(old)
    if n != 1:
        raise RuntimeError(f"{label}: найдено {n} вхождений вместо 1 — версия не поддерживается")
    return src.replace(old, new, 1)


def js_string(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("\\", "\\\\").replace("'", "\\'")


def kill_app():
    subprocess.run(["taskkill", "/IM", "MiniMax Code.exe", "/F"], capture_output=True)


def step_extract():
    if os.path.isdir(APP):
        print("resources/app уже существует — пропускаю распаковку")
        return
    assert os.path.isfile(ASAR), f"Не найден {ASAR}"
    sys.path.insert(0, ROOT)
    from asar_tool import read_header, walk

    print("Распаковка app.asar (займёт пару минут)...")
    with open(ASAR, "rb") as f:
        tree, data_start = read_header(f)
        for path, node in walk(tree):
            if node.get("unpacked"):
                continue
            dest = os.path.join(APP, path.replace("/", os.sep))
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            f.seek(data_start + int(node["offset"]))
            with open(dest, "wb") as out:
                remaining = node["size"]
                while remaining:
                    chunk = f.read(min(remaining, 1 << 20))
                    out.write(chunk)
                    remaining -= len(chunk)
    unpacked = os.path.join(RES, "app.asar.unpacked")
    if os.path.isdir(unpacked):
        shutil.copytree(unpacked, APP, dirs_exist_ok=True)
    os.rename(ASAR, ASAR_ORIG)
    print("OK: приложение распаковано, оригинал сохранён")


def step_i18n():
    ru_main = json.load(open(os.path.join(ROOT, "ru-main.json"), encoding="utf-8"))
    ru_legacy = json.load(open(os.path.join(ROOT, "ru-legacy.json"), encoding="utf-8"))

    p = os.path.join(CH, "88822-3b418a02ee2f449b.js")
    src = open(p, encoding="utf-8").read()
    if f"{RU_MAIN_ID}:" not in src:
        pos = src.rfind("}]);")
        assert pos > 0
        modules = (
            f",{RU_MAIN_ID}:function(e){{e.exports=JSON.parse('{js_string(ru_main)}')}}"
            f",{RU_LEGACY_ID}:function(e){{e.exports=JSON.parse('{js_string(ru_legacy)}')}}"
        )
        src = src[:pos] + modules + src[pos:]
        open(p, "w", encoding="utf-8").write(src)
    print("OK: ru-словари")

    registrations = [
        ("27158-da377f9c5e945eab.js", "let g={[_.fQ.EN]:{translation:s,subscriptionLegacy:n},", "t", "_.fQ", "r"),
        ("52921-71ced5e9489be8ad.js", "let f={[u.fQ.EN]:{translation:d,subscriptionLegacy:i},", "n", "u.fQ", "t"),
        (os.path.join("app/(pages)/archon-mini-chat/page-6071cb864249a576.js"), "let _={[a.fQ.EN]:{translation:f,subscriptionLegacy:i},", "t", "a.fQ", "n"),
        ("app/layout-72a52db86c5d37f4.js", "let m={[s.fQ.EN]:{translation:d,subscriptionLegacy:i},", "n", "s.fQ", "t"),
    ]
    for fname, en_frag, req, fqn, var in registrations:
        p = os.path.join(CH, fname)
        src = open(p, encoding="utf-8").read()
        if f"{fqn}.RU]" not in src:
            ru_frag = f"[{fqn}.RU]:{{translation:{req}({RU_MAIN_ID}),subscriptionLegacy:{req}({RU_LEGACY_ID})}},"
            src = replace_once(src, en_frag, en_frag + ru_frag, fname)
            old_norm = f'"zh"==={var}||{var}.startsWith("zh-")?{fqn}.ZH_HANS:null:null'
            new_norm = f'"zh"==={var}||{var}.startsWith("zh-")?{fqn}.ZH_HANS:"ru"==={var}||{var}.startsWith("ru-")?{fqn}.RU:null:null'
            src = replace_once(src, old_norm, new_norm, fname + " norm")
        open(p, "w", encoding="utf-8").write(src)
        print("OK: регистрация", fname)

    for fname in [r[0] for r in registrations] + ["31167.c4b4e49531f8b75b.js"]:
        p = os.path.join(CH, fname)
        src = open(p, encoding="utf-8").read()
        for m in list(re.finditer(r'([A-Za-z_$][\w$]*)\.ZH_HANS="zh-Hans"', src)):
            v = m.group(1)
            src = src.replace(f'{v}.ZH_HANS="zh-Hans"', f'{v}.ZH_HANS="zh-Hans",{v}.RU="ru"')
        open(p, "w", encoding="utf-8").write(src)
    print("OK: enum RU")


def step_hardcode():
    p = os.path.join(CH, "app/(pages)/(mavis)/archon/page-317bb0610746c933.js")
    src = open(p, encoding="utf-8").read()
    old = 'resolvedLanguage?.toLowerCase().startsWith("en")?"en":"zh"'
    if src.count(old):
        src = src.replace(old, 'resolvedLanguage?.toLowerCase().startsWith("zh")?"zh":"en"')
    TR = {
        "Let me write the first line of code today.": "Первую строку кода сегодня напишу я.",
        "Ready when you are. Let’s make today count.": "Я готов. Проведём этот день с пользой.",
        "Stuck on some code? Send it my way.": "Код не идёт? Отправляйте — разберёмся.",
        "I’m here and ready to jump in.": "Я здесь и готов включиться в работу.",
        "Once this code is fixed, then we’ll call it a day.": "Починим этот код — и на сегодня закончим.",
        "Almost done for the day. Let me help you wrap things up.": "День почти закончен. Давайте я помогу всё завершить.",
        "It’s already midnight. Once we get the code, we’re calling it a day.": "Уже полночь. Допишем код — и на этом всё.",
        "The world’s asleep. I’ll quietly take it from here.": "Весь мир спит. Я тихо доделаю всё за вас.",
    }
    for en, ru in TR.items():
        src = src.replace(f'en:"{en}"', f'en:"{ru}"')
    open(p, "w", encoding="utf-8").write(src)
    print("OK: слоганы")


def step_menu():
    pat = re.compile(r"isEn(?:Language)? \? '((?:[^'\\]|\\.)*)' : '(?:[^'\\]|\\.)*'")
    TR = {
        "Actual Size": "Реальный размер", "Check for Updates": "Проверить обновления", "Close": "Закрыть",
        "Copy": "Копировать", "Cut": "Вырезать", "Delete": "Удалить", "Developer": "Разработчик",
        "Docs": "Документация", "Edit": "Правка", "Enable Developer Features": "Включить функции разработчика",
        "Feedback": "Обратная связь", "Help": "Помощь", "Hide Others": "Скрыть остальные", "Hide": "Скрыть",
        "Minimize": "Свернуть", "Open Logs": "Открыть логи", "Paste as Plain Text": "Вставить как текст",
        "Paste": "Вставить", "Quit": "Выход", "Redo": "Повторить", "Reload": "Обновить",
        "Select All": "Выделить всё", "Settings": "Настройки", "Toggle Fullscreen": "Полный экран",
        "Undo": "Отменить", "Unhide": "Показать", "View": "Вид", "Window": "Окно",
        "Zoom In": "Увеличить", "Zoom Out": "Уменьшить", "Mini Chat": "Мини-чат",
    }
    for rel in ("menu/index.js", "tray/index.js"):
        p = os.path.join(APP, "dist", "main", "modules", rel)
        src = open(p, encoding="utf-8").read()
        for en, ru in TR.items():
            for var in ("isEn", "isEnLanguage"):
                src = src.replace(f"{var} ? '{en}'", f"{var} ? '{ru}'")
        src = pat.sub(r"'\1'", src)
        open(p, "w", encoding="utf-8").write(src)
        print("OK: меню/трей", rel)


def step_dom_layer():
    out = os.path.join(APP, "out")
    shutil.copy(os.path.join(ROOT, "ru-dom.js"), os.path.join(out, "ru-dom.js"))
    for f, src_attr in (("archon/index.html", "../ru-dom.js"), ("index.html", "./ru-dom.js"), ("archon-mini-chat/index.html", "../ru-dom.js")):
        p = os.path.join(out, f)
        src = open(p, encoding="utf-8").read()
        if "ru-dom.js" not in src:
            src = src.replace("<head>", f'<head><script src="{src_attr}"></script>', 1)
            src = src.replace('<html lang="en"', '<html lang="ru"', 1)
            open(p, "w", encoding="utf-8").write(src)
        print("OK: html", f)

    p = os.path.join(APP, "dist", "main", "index.js")
    src = open(p, encoding="utf-8").read()
    if "RU_SCRIPT" not in src:
        src += """
// Русификатор: перевод во все фреймы, включая iframe с серверными страницами
try {
    const { app } = require('electron');
    const fs = require('fs');
    const path = require('path');
    const RU_SCRIPT = fs.readFileSync(path.join(__dirname, '../../out/ru-dom.js'), 'utf8');
    function ruInject(contents) {
        const run = () => {
            try {
                for (const frame of contents.frames) {
                    try { frame.executeJavaScript(RU_SCRIPT).catch(() => { }); } catch { }
                }
            } catch { }
        };
        contents.on('did-frame-navigate', () => setTimeout(run, 600));
        contents.on('did-finish-load', () => setTimeout(run, 600));
    }
    app.on('web-contents-created', (_event, contents) => ruInject(contents));
    app.whenReady().then(() => {
        const { webContents } = require('electron');
        webContents.getAllWebContents().forEach(ruInject);
    }).catch(() => { });
} catch { }
"""
        open(p, "w", encoding="utf-8").write(src)
    print("OK: внедрение во фреймы")


def step_locale_default():
    p = os.path.join(APP, "dist", "main", "ipc", "storage.ipc.js")
    src = open(p, encoding="utf-8").read()
    old = "event.returnValue = config.language || (env_1.isEn ? 'en' : 'zh');"
    if src.count(old):
        src = src.replace(old, "event.returnValue = config.language || 'ru';")
        open(p, "w", encoding="utf-8").write(src)

    p = os.path.join(APP, "dist", "main", "preload.js")
    src = open(p, encoding="utf-8").read()
    src = src.replace("process.env.NEXT_PUBLIC_LOCALE || 'en'", "process.env.NEXT_PUBLIC_LOCALE || 'ru'")
    src = src.replace("storedLanguage === 'en' || storedLanguage === 'zh'", "storedLanguage === 'en' || storedLanguage === 'zh' || storedLanguage === 'ru'")
    open(p, "w", encoding="utf-8").write(src)

    if os.path.isfile(CONFIG):
        cfg = json.load(open(CONFIG, encoding="utf-8"))
        if isinstance(cfg.get("config"), dict):
            cfg["config"]["language"] = "ru"
            json.dump(cfg, open(CONFIG, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print("OK: русский по умолчанию")


def main():
    kill_app()
    step_extract()
    step_i18n()
    step_hardcode()
    step_menu()
    step_dom_layer()
    step_locale_default()
    print("\nРусификатор установлен. Запустите MiniMax Code.")


if __name__ == "__main__":
    main()
