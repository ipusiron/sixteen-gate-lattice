"""Startup checks for Sixteen Gate Lattice (Playwright for Python; not part of CI).

The first view without saved preferences, a page that keeps its text when a script is missing or JavaScript is disabled, storage that
cannot be used, and the shared summary (OGP) present with JavaScript disabled, in Chromium, Firefox and WebKit. The repository is served
on an ephemeral loopback port while the checks run.
    python -X utf8 -B test/startup.browser.py
Nothing is written inside the repository.
"""
import re
import sys
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PREFIX = "sixteen-gate-lattice."
DESCRIPTION_JA = re.search(r'^description_ja: "(.*)"$', (ROOT / "README.md").read_text(encoding="utf-8"), re.M).group(1)
OGP = (("property", "og:title", "Sixteen Gate Lattice"), ("property", "og:description", DESCRIPTION_JA),
       ("property", "og:url", "https://ipusiron.github.io/sixteen-gate-lattice/"),
       ("property", "og:image", "https://ipusiron.github.io/sixteen-gate-lattice/assets/screenshot.png"),
       ("property", "og:type", "website"), ("name", "twitter:card", "summary_large_image"), ("name", "description", DESCRIPTION_JA))
OGP_STATE = """() => Array.from(document.head.querySelectorAll('meta[property], meta[name]'),
  m => [m.hasAttribute('property') ? 'property' : 'name', m.getAttribute('property') || m.getAttribute('name'), m.getAttribute('content')])"""
CASES = (
    dict(name="first-view-ja", browser="chromium", width=320, locale="ja-JP", theme="light"),
    dict(name="first-view-en", browser="firefox", width=1280, locale="en-US", theme="dark"),
    dict(name="first-view-webkit", browser="webkit", width=390, locale="ja-JP", theme="dark"),
    dict(name="missing-core", browser="chromium", width=390, locale="ja-JP", theme="light", fail="js/lattice-core.js"),
    dict(name="missing-diagram", browser="firefox", width=390, locale="ja-JP", theme="light", fail="js/diagram.js"),
    dict(name="missing-messages", browser="webkit", width=1280, locale="en-US", theme="light", fail="js/messages.js"),
    dict(name="missing-app", browser="chromium", width=1280, locale="ja-JP", theme="dark", fail="app.js"),
    dict(name="javascript-disabled-chromium", browser="chromium", width=320, locale="ja-JP", theme="light", disabled=True),
    dict(name="javascript-disabled-firefox", browser="firefox", width=1280, locale="en-US", theme="dark", disabled=True),
    dict(name="javascript-disabled-webkit", browser="webkit", width=390, locale="ja-JP", theme="dark", disabled=True),
    dict(name="storage-denied", browser="chromium", width=390, locale="en-US", theme="dark", storage_denied=True),
    dict(name="saved-preferences", browser="webkit", width=390, locale="en-US", theme="light", saved={"lang": "ja", "theme": "dark"}),
)
DENY_STORAGE = """Object.defineProperty(window, 'localStorage', { get() { throw new Error('denied'); } });"""
FAILURES = []


def check(condition, message):
    if not condition:
        FAILURES.append(message)
        print("FAIL", message)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextmanager
def serve():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        yield f"http://127.0.0.1:{server.server_address[1]}/"
    finally:
        server.shutdown()


def run(p, base, case):
    name = case["name"]
    browser = getattr(p, case["browser"]).launch()
    context = browser.new_context(viewport={"width": case["width"], "height": 800}, locale=case["locale"], color_scheme=case["theme"],
                                  java_script_enabled=not case.get("disabled"))
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    if case.get("storage_denied"):
        page.add_init_script(DENY_STORAGE)
    if case.get("saved"):
        page.add_init_script(f"localStorage.setItem('{PREFIX}lang', '{case['saved']['lang']}');"
                             f"localStorage.setItem('{PREFIX}theme', '{case['saved']['theme']}');")
    if case.get("fail"):
        page.route("**/" + case["fail"], lambda route: route.abort())
    page.goto(base + "index.html")
    page.wait_for_timeout(400)
    texts = page.evaluate("""() => ({ h1: document.querySelector('h1').textContent, intro: document.querySelector('.intro-lead').textContent,
      lang: document.documentElement.lang, theme: document.documentElement.dataset.theme || null,
      nodes: document.querySelectorAll('#figure .node').length, scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      tabs: [...document.querySelectorAll('.tab-name')].map(t => t.textContent) })""")
    check(texts["h1"] == "Sixteen Gate Lattice", (name, "title"))
    check(texts["intro"].strip() != "", (name, "intro text"))
    check(texts["scroll"] <= 0, (name, "sideways scroll", texts["scroll"]))
    state = page.evaluate(OGP_STATE)
    check(all(list(x) in state for x in OGP), (name, "OGP and description"))
    if case.get("disabled"):
        check(page.is_visible("noscript"), (name, "noscript shown"))
        check(texts["nodes"] == 0, (name, "no diagram without JavaScript"))
    elif case.get("fail"):
        # The static Japanese text stays readable; app.js stops quietly when a part is missing
        check(texts["intro"].startswith("2つの条件AとBから"), (name, "static text kept", texts["intro"][:20]))
        check(all(e for e in errors) and len(errors) <= 2, (name, "errors only from the missing part", errors))
    else:
        check(not errors, (name, "page errors", errors))
        check(texts["nodes"] == 16, (name, "diagram drawn"))
        expected_lang = case["saved"]["lang"] if case.get("saved") else ("ja" if case["locale"].startswith("ja") else "en")
        expected_theme = case["saved"]["theme"] if case.get("saved") else case["theme"]
        check(texts["lang"] == expected_lang, (name, "language", texts["lang"]))
        check(texts["theme"] == expected_theme, (name, "theme", texts["theme"]))
        if not case.get("storage_denied") and not case.get("saved"):
            stored = page.evaluate(f"[localStorage.getItem('{PREFIX}lang'), localStorage.getItem('{PREFIX}theme')]")
            check(stored == [None, None], (name, "nothing saved on the first view", stored))
        if case.get("storage_denied"):
            page.click("#language")
            page.click("#theme")
            check(page.evaluate("document.documentElement.lang") == "ja", (name, "language switches without storage"))
    context.close()
    browser.close()


def main():
    with serve() as base, sync_playwright() as p:
        for case in CASES:
            run(p, base, case)
    print(f"cases: {len(CASES)}, failures: {len(FAILURES)}")
    sys.exit(1 if FAILURES else 0)


if __name__ == "__main__":
    main()
