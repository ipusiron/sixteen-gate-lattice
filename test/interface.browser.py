"""Browser checks for Sixteen Gate Lattice (Playwright for Python; not part of CI).

Run with a Python that already has Playwright and its Chromium, Firefox and WebKit:
    python -X utf8 -B test/interface.browser.py
    python -X utf8 -B test/interface.browser.py --output <folder> --browser chromium

Layout: at 320, 390, 600, 900 and 1280 pixels wide, in Japanese and English, light and dark, in the three browsers, with the page
served over HTTP, the three tabs and the help are opened one by one: no console error, no CSP violation, no sideways scroll of the
page, nothing sticking out of the panel, no line break inside a word, and the tab bar stays where it was when the tab changes. On the
English page no Japanese is left. Behavior: the diagram opens with AND selected as an example that the first press replaces; pressing marks the looser and stricter operations
and gives the counts; a second press compares two (▼ on the AND and ▲ on the OR of the two); a third press starts again; pressing a selected
operation removes it; the keyboard (Tab, Enter, Space) selects without scrolling the page; the switch colors the operations by degree;
the Share button passes a link with sel and without lang (the clipboard, or a selected read-only box when that fails) and its
status does not move the buttons; the rules tab gives the four results with the arrow along the lines or the arc; the reference cards sit in five fields
(only the first open; a press, Enter or Space opens and closes one, and the figures inside are drawn when it opens); the card 8 button
selects A→B and A∧¬B in the diagram. The page also opens from file://. Screenshots of each tab (Japanese, light, 1280 and 390 wide) are written to --output
(default: a new folder in the system temporary directory). Nothing is written inside the repository.
"""
import argparse
import re
import sys
import tempfile
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SIZES = ((320, 568), (390, 844), (600, 900), (900, 900), (1280, 800))
BROWSERS = ("chromium", "firefox", "webkit")
TABS = ("diagram", "rules", "reference")
JAPANESE = re.compile("[　-〿぀-ヿ㐀-䶿一-鿿豈-﫿！-｠]")
CSP_WATCH = """document.addEventListener('securitypolicyviolation', (e) => {
  (window.__csp = window.__csp || []).push(e.violatedDirective + ' ' + e.blockedURI); });"""

# Lines breaking inside a word: two characters of one text node on two lines with no space between (a phrase is a text node: the
# scripts put a <wbr> between phrases)
WRAP_CHECK = """(help) => {
  const sel = help ? '.help-body li, .help-body p' : ['.intro-lead', '.intro-list li', '.intro-tf'].concat(['.lead', '.seg-note', '.rank-note',
    '.sel-line', '.count-line', '.legend li', '.detail p', '.detail dd', '.meaning', '.scene-desc', '.verdict', '.say', '.scene-note',
    '.study-card p', '.study-card td', '.study-card li', '.cases-table td', '.notes-body p', '.notes-body h3'].map((x) => '.panel:not([hidden]) ' + x)).join(', ');
  const out = [];
  for (const el of document.querySelectorAll(sel)) {
    if (!el.getClientRects().length) continue;
    const chars = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node, ni = 0;
    while ((node = walker.nextNode())) {
      const t = node.textContent;
      for (let i = 0; i < t.length; i++) {
        if (/\\s/.test(t[i])) { chars.push({ node: ni, space: true }); continue; }
        const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1);
        const rect = [...r.getClientRects()].find((x) => x.width > 0);
        if (rect) chars.push({ ch: t[i], node: ni, top: rect.top, space: false });
      }
      ni += 1;
    }
    const lines = [];
    for (const c of chars) {
      if (c.space) { if (lines.length) lines[lines.length - 1].push(c); continue; }
      const line = lines[lines.length - 1];
      const first = line && line.find((x) => !x.space);
      if (!line || Math.abs(c.top - first.top) > 4) lines.push([c]); else line.push(c);
    }
    const name = (el.className || el.tagName) + ': ' + el.textContent.slice(0, 24);
    for (let L = 0; L < lines.length - 1; L++) {
      const vis = lines[L].filter((c) => !c.space);
      const a = vis[vis.length - 1];
      const b = lines[L + 1].find((c) => !c.space);
      if (a && b && a.node === b.node && !lines[L][lines[L].length - 1].space && !/[-/]/.test(a.ch)) out.push([name, a.ch + '|' + b.ch]);
    }
  }
  return out;
}"""
STICK_OUT = """(panel) => { const p = document.getElementById(panel).getBoundingClientRect();
  return [...document.querySelectorAll('#' + panel + ' *')].filter(e => { const r = e.getBoundingClientRect();
    return r.width && e.getClientRects().length && (r.right > p.right + 1 || r.left < p.left - 1); })
    .map(e => e.tagName + '.' + (e.getAttribute('class') || '')).slice(0, 5); }"""

FAILURES = []
WRAP_ISSUES = []
SHOTS = None  # the folder for screenshots, set in main()


def check(condition, message):
    if not condition:
        FAILURES.append(message)
        print("FAIL", message)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextmanager
def serve():
    handler = partial(QuietHandler, directory=str(ROOT))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        yield f"http://127.0.0.1:{server.server_address[1]}/index.html"
    finally:
        server.shutdown()


def open_page(browser, url, width, height, language, theme, hash_=""):
    context = browser.new_context(viewport={"width": width, "height": height}, color_scheme=theme, reduced_motion="reduce",
                                  locale="ja-JP" if language == "ja" else "en-US")
    page = context.new_page()
    errors = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script(CSP_WATCH)
    page.goto(url + "?lang=" + language + hash_)
    page.wait_for_function("document.querySelectorAll('#figure .node, #rules-figure .node').length >= 16")
    page.wait_for_timeout(100)
    return context, page, errors


def assert_clean(page, errors, name):
    check(not errors, (name, "console errors", errors))
    check(page.evaluate("window.__csp || []") == [], (name, "CSP violations", page.evaluate("window.__csp || []")))


def overflow(page):
    return page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")


def visible_text(page, prose_only=False):
    # prose_only: without the names of books, tools and formulas (links, the list of sources and table cells in a fixed-width font)
    return page.evaluate("""(prose) => { const clone = document.body.cloneNode(true);
      for (const el of clone.querySelectorAll('[hidden], noscript' + (prose ? ', a, .sources, .source-line, .mono, .mono-cells, .tab-en, h1, svg' : ''))) el.remove();
      return clone.textContent; }""", prose_only)


def node_classes(page, figure="figure"):
    return page.evaluate(f"""() => Object.fromEntries([...document.querySelectorAll('#{figure} .node')]
      .map(g => [g.dataset.id, g.getAttribute('class').replace('node', '').trim()]))""")


def test_layout(browser, url, width, height, language, theme, name):
    context, page, errors = open_page(browser, url, width, height, language, theme)
    check(page.evaluate("document.documentElement.lang") == language, (name, "lang"))
    check(page.evaluate("document.documentElement.dataset.theme") == theme, (name, "theme"))
    # The intro lists the three tabs from 600 px; below that it is folded
    for selector in ("h1", ".subtitle", ".footer-note", ".github"):
        off = page.evaluate(f"""() => {{ const el = document.querySelector('{selector}'); const r = document.createRange();
          r.selectNodeContents(el); const box = r.getBoundingClientRect();
          return (box.left + box.right) / 2 - document.documentElement.clientWidth / 2; }}""")
        check(abs(off) < 2, (name, selector, "not centered", off))
    bar_top = "document.querySelector('.tabs').getBoundingClientRect().top"
    for tab in TABS:
        before = page.evaluate(bar_top)
        page.evaluate(f"document.getElementById('tab-{tab}').click()")
        page.wait_for_timeout(80)
        check(abs(page.evaluate(bar_top) - before) < 1, (name, tab, "tab bar moved"))
        check(page.is_visible(f"#panel-{tab}"), (name, tab, "panel shown"))
        for other in TABS:
            if other != tab:
                check(page.is_hidden(f"#panel-{other}"), (name, tab, other, "other panel hidden"))
        check(page.evaluate("location.hash") == "#" + tab, (name, tab, "hash"))
        if tab == "rules":
            page.evaluate("document.getElementById('rules-notes').open = true")
            page.wait_for_timeout(50)
        if tab == "reference":
            # Only the first field is open at first; summaries are at least 44 px high. Open all of them before measuring
            check(page.evaluate("[...document.querySelectorAll('#panel-reference details.genre')].map(d => d.open)") == [True, False, False, False, False],
                  (name, "only the first field is open"))
            heights = page.evaluate("[...document.querySelectorAll('#panel-reference .genre-summary')].map(s => s.getBoundingClientRect().height)")
            check(min(heights) >= 44, (name, "summary height", heights))
            page.evaluate("document.querySelectorAll('#panel-reference details.genre').forEach(d => { d.open = true; })")
            page.wait_for_timeout(150)
            water = page.evaluate("""() => { const svg = document.querySelector('#water-figure svg'); if (!svg) return null;
              const c = svg.closest('.study-card').getBoundingClientRect(), r = svg.getBoundingClientRect();
              return { n: svg.querySelectorAll('.pad-art').length, inside: r.left >= c.left - 1 && r.right <= c.right + 1 }; }""")
            check(water and water["n"] == 3 and water["inside"], (name, "water figure", water))
            check(page.evaluate("!!document.querySelector('#reduction-figure svg') && !!document.querySelector('#quant-figure svg')"),
                  (name, "figures drawn when the fields open"))
        check(overflow(page) <= 0, (name, tab, "sideways scroll", overflow(page)))
        wide = page.evaluate(STICK_OUT, f"panel-{tab}")
        # the figure frame is widened into the padding of the panel below 600 px; it must stay inside the panel border
        check(not wide, (name, tab, "sticks out of the panel", wide))
        for issue in page.evaluate(WRAP_CHECK, False):
            WRAP_ISSUES.append((name, tab, *issue))
            check(False, (name, tab, "mid-word", *issue))
        if tab == "diagram":
            # Narrow screens: name-only marks of at least 44 px with gaps of 2 px or more; from 900 px, marks with a Venn diagram
            # measured from the geometry of the frames (browsers differ in whether the stroke counts in getBoundingClientRect)
            sizes = page.evaluate("""() => [...document.querySelectorAll('#figure .node .frame')].map(r => {
              const [x, y, w, h] = ['x', 'y', 'width', 'height'].map(a => parseFloat(r.getAttribute(a)));
              return [w, h, x, x + w, y]; })""")
            if width < 900:
                check(all(w >= 44 and h >= 44 for w, h, *_ in sizes), (name, "marks smaller than 44 px"))
                check(page.evaluate("document.querySelectorAll('#figure .venn').length") == 0, (name, "no Venn on narrow marks"))
            else:
                check(page.evaluate("document.querySelectorAll('#figure .venn').length") == 16, (name, "Venn on wide marks"))
            row = sorted([s for s in sizes if abs(s[4] - sorted(x[4] for x in sizes)[5]) < 1], key=lambda s: s[2])
            gaps = [round(b[2] - a[3], 1) for a, b in zip(row, row[1:])]
            check(len(row) == 6 and min(gaps) >= 2, (name, "gaps in the row of six", gaps))
            fs = page.evaluate("Math.min(...[...document.querySelectorAll('#figure .label')].map(t => parseFloat(getComputedStyle(t).fontSize)))")
            check(fs >= 12, (name, "label font size", fs))
            check(page.evaluate("document.querySelectorAll('#figure .rank-label').length") == 5, (name, "rank numbers"))
    # Help
    page.click("#help")
    page.wait_for_timeout(80)
    check(page.evaluate("document.getElementById('help-dialog').open"), (name, "help opens"))
    check(page.evaluate("document.querySelector('.help-body').scrollWidth <= document.querySelector('.help-body').clientWidth"),
          (name, "no sideways scroll in the help"))
    for issue in page.evaluate(WRAP_CHECK, True):
        WRAP_ISSUES.append((name, "help", *issue))
        check(False, (name, "help", "mid-word", *issue))
    if language == "en":
        check(not JAPANESE.search(page.evaluate("document.getElementById('help-dialog').textContent")), (name, "Japanese in the help"))
    page.keyboard.press("Escape")
    if language == "en":
        left = JAPANESE.findall(visible_text(page))
        check(not left, (name, "Japanese on the English page", "".join(left)[:40]))
        attrs = page.evaluate("[...document.querySelectorAll('[aria-label], [data-label]')].map(e => (e.getAttribute('aria-label') || '') + (e.getAttribute('data-label') || ''))")
        check(not [a for a in attrs if JAPANESE.search(a)], (name, "Japanese in aria-label"))
    else:
        # The Japanese page has no English sentence left (the names of operations, T and F, and the tab names under the Japanese ones aside)
        sentences = re.findall(r"[A-Za-z][A-Za-z ,']{24,}", visible_text(page, True))
        check(not sentences, (name, "English sentences on the Japanese page", sentences[:3]))
    # Scroll down, change the tab: the place on the page does not jump
    page.click("#tab-reference")
    page.evaluate("window.scrollTo(0, document.querySelector('.tabs').getBoundingClientRect().top + window.scrollY - 10)")
    before = page.evaluate("window.scrollY")
    page.click("#tab-diagram")
    page.wait_for_timeout(80)
    check(abs(page.evaluate("window.scrollY") - before) < 2, (name, "scroll jumped when the tab changed"))
    assert_clean(page, errors, name)
    context.close()


def test_diagram(browser, url, name, width, height):
    context, page, errors = open_page(browser, url, width, height, "ja", "light")
    classes = node_classes(page)
    # AND is selected when the page opens: 7 looser, 1 stricter, 7 not comparable
    check(classes["and"] == "picked", (name, "AND selected at first", classes["and"]))
    check(sum(c == "looser" for c in classes.values()) == 7 and sum(c == "stricter" for c in classes.values()) == 1, (name, "AND counts"))
    check(page.text_content("#count-line") == "ANDより緩い演算7個、厳しい演算1個、比べられない演算7個", (name, "count line AND"))
    check(page.text_content("#sel-line") == "選んだ演算：AND（真になる場合1/4）下の「選んだ演算」の欄へ", (name, "sel line", page.text_content("#sel-line")))
    check(page.text_content(".detail-name") == "AND（論理積）", (name, "detail name"))
    check(page.evaluate("document.querySelectorAll('#detail-body .truth-table tbody tr').length") == 4, (name, "truth table"))
    rows = page.evaluate("[...document.querySelectorAll('#detail-body .truth-table tbody tr')].map(r => r.textContent)")
    check(rows == ["TTT", "TFF", "FTF", "FFF"], (name, "rows in the order TT, TF, FT, FF", rows))
    y = page.evaluate("window.scrollY")
    page.evaluate("window.scrollTo(0, 200)")
    y = page.evaluate("window.scrollY")
    check(page.text_content("#example-note") == "初めはANDを選んでいます。", (name, "example note"))
    # The first AND is an example: the first press replaces it (no second mark)
    page.click("#figure .node[data-id=or]")
    check(page.evaluate("window.scrollY") == y, (name, "pressing does not scroll"))
    check(page.evaluate("[...document.querySelectorAll('#figure .node.picked')].map(g => g.dataset.id)") == ["or"], (name, "first press replaces the example"))
    check(page.text_content("#figure .node[data-id=or] .corner-left") == "", (name, "no (2) after the first press"))
    # Press OR again: nothing selected
    page.click("#figure .node[data-id=or]")
    check(set(node_classes(page).values()) == {""}, (name, "nothing selected"))
    check(page.is_disabled("#reset"), (name, "reset disabled when nothing is selected"))
    # B: 3 looser, 3 stricter, 9 not comparable
    page.click("#figure .node[data-id=b]")
    classes = node_classes(page)
    check(sorted(k for k, c in classes.items() if c == "looser") == ["implies", "or", "true"], (name, "looser than B"))
    check(sorted(k for k, c in classes.items() if c == "stricter") == ["and", "false", "notab"], (name, "stricter than B"))
    check(page.text_content("#count-line") == "Bより緩い演算3個、厳しい演算3個、比べられない演算9個", (name, "count line B"))
    check(page.evaluate("document.querySelectorAll('#figure .edge.up').length") == 4
          and page.evaluate("document.querySelectorAll('#figure .edge.down').length") == 4, (name, "highlighted lines"))
    label = page.get_attribute("#figure .node[data-id=or]", "aria-label")
    check(label == "OR、真になる場合3/4、Bより緩い", (name, "aria-label", label))
    # A as the second: AND gets the down triangle (both), OR the up triangle (either)
    page.click("#figure .node[data-id=a]")
    classes = node_classes(page)
    check(classes["a"] == "picked" and classes["b"] == "picked", (name, "two picked"))
    marks = page.evaluate("Object.fromEntries([...document.querySelectorAll('#figure .corner-right')].filter(t => t.textContent).map(t => [t.parentNode.dataset.id, t.textContent]))")
    check(marks == {"and": "▼", "or": "▲"}, (name, "meet and join marks", marks))
    heads = page.evaluate("[...document.querySelectorAll('#detail-body .truth-table thead th')].map(th => th.textContent)")
    check(heads[-2:] == ["▼両方", "▲どちらか"], (name, "table heads", heads))
    legend = page.evaluate("[...document.querySelectorAll('#legend li > span')].map(li => li.textContent)")
    check(legend[1:] == ["▼＝両方を満たす演算（2つから線を下へたどって出会う所）", "▲＝どちらかを満たす演算（2つから線を上へたどって出会う所）"], (name, "legend", legend))
    check(page.text_content("#figure .node[data-id=b] .corner-left") == "①", (name, "badge 1"))
    check("▼両方を満たす演算：AND" in page.text_content("#count-line"), (name, "meet line"))
    check(page.evaluate("document.querySelectorAll('#detail-body .truth-table thead th').length") == 6, (name, "two-column truth table"))
    # B and OR: the AND is B itself, with the reason
    page.click("#figure .node[data-id=a]")
    page.click("#figure .node[data-id=or]")
    check("Bが真ならORも必ず真なので" in page.text_content("#detail-body"), (name, "reason when one contains the other"))
    # A third press starts again from that operation
    page.click("#figure .node[data-id=xor]")
    check(page.evaluate("[...document.querySelectorAll('#figure .node.picked')].map(g => g.dataset.id)") == ["xor"], (name, "third press"))
    # Keyboard: Tab moves in the order of the rows; Enter and Space select; the page does not scroll
    page.focus("#figure .node[data-id=true]")
    page.keyboard.press("Tab")
    check(page.evaluate("document.activeElement.dataset.id") == "or", (name, "Tab goes to OR"))
    y = page.evaluate("window.scrollY")
    page.keyboard.press("Space")
    check(page.evaluate("window.scrollY") == y, (name, "Space does not scroll"))
    check(page.evaluate("[...document.querySelectorAll('#figure .node.picked')].map(g => g.dataset.id)") == ["or", "xor"], (name, "Space"))
    page.keyboard.press("Enter")
    check(page.evaluate("[...document.querySelectorAll('#figure .node.picked')].map(g => g.dataset.id)") == ["xor"], (name, "Enter removes"))
    check(page.evaluate("document.activeElement.dataset.id") == "or", (name, "focus stays"))
    # The tools row: Clear and Share at the right end just above the diagram
    tools = page.evaluate("""() => { const f = document.getElementById('figure').getBoundingClientRect();
      const r = document.getElementById('reset').getBoundingClientRect(), s = document.getElementById('share').getBoundingClientRect();
      const box = document.querySelector('.figure-tools').getBoundingClientRect();
      return { order: r.right <= s.left, right: Math.abs(s.right - box.right), above: s.bottom <= f.top + 1, row: Math.abs(r.top - s.top) }; }""")
    check(tools["order"] and tools["right"] < 2 and tools["above"] and tools["row"] < 1, (name, "tools row", tools))
    page.click("#reset")
    check(page.text_content("#sel-line") == "演算を押して選んでください。", (name, "reset"))
    # The switch: 8 of degree 1 or less, 8 with AB, the band on the balanced row
    page.click("#figure .node[data-id=and]")
    page.click("#crypto")
    classes = node_classes(page)
    check(sum("linear" in c for c in classes.values()) == 8 and sum("quadratic" in c for c in classes.values()) == 8, (name, "degree colors"))
    check(all("linear" in classes[i] for i in ("a", "b", "xnor", "xor", "notb", "nota")), (name, "balanced row is linear"))
    check(page.is_visible("#figure .balance-band"), (name, "band"))
    check(classes["and"] == "quadratic picked", (name, "picked frame stays", classes["and"]))
    check(page.text_content("#count-line") == "半々に出る演算6個（帯の段）、そのうちA×Bが要る演算0個", (name, "crypto count"))
    check(page.get_attribute("#crypto", "aria-checked") == "true", (name, "switch on"))
    page.click("#crypto")
    check(page.is_hidden("#figure .balance-band"), (name, "band off"))
    assert_clean(page, errors, name)
    context.close()


def test_rules(browser, url, name, width, height):
    context, page, errors = open_page(browser, url, width, height, "ja", "light", "#rules")
    verdict = lambda: page.text_content("#verdict")
    check(verdict() == "判定：厳しくなった（当てはまる場合が減った）", (name, "permit", verdict()))
    check(page.evaluate("document.querySelectorAll('#rules-figure .edge.path').length") == 2, (name, "path along two lines"))
    check(page.evaluate("document.querySelectorAll('#rules-figure .arrow-head').length") == 1, (name, "arrow head"))
    check(page.evaluate("[...document.querySelectorAll('#cases-body tr')].map(r => r.className)") == ["", "lost", "lost", ""], (name, "rows"))
    check(page.text_content("#say") == "通れる場合が減りました。これまで通れた人が通れなくなります。", (name, "say permit"))
    # Notes at the bottom: closed at first; the text follows the situation
    check(not page.evaluate("document.getElementById('rules-notes').open"), (name, "notes closed at first"))
    page.click("#rules-notes > summary")
    notes = lambda: page.text_content("#notes-body")
    permit_notes = notes()
    check(permit_notes.startswith("許可のルールについて") and "ゼロトラスト" in permit_notes, (name, "notes permit", permit_notes[:30]))
    check(page.evaluate("document.querySelectorAll('#notes-body p').length") == 4, (name, "notes permit paragraphs"))
    page.click("[data-scene=detect]")
    check(page.text_content("#say").startswith("警告を出す場合が減りました。"), (name, "detect"))
    check(notes() != permit_notes and "相関ルール" in notes(), (name, "notes follow the situation"))
    page.click("[data-scene=implication]")
    check(verdict() == "判定：どちらでもない（当てはまる場合が入れ替わった）", (name, "implication"))
    check(page.evaluate("document.querySelectorAll('#rules-figure .arrow-line.neither').length") == 1, (name, "arc"))
    check(page.text_content("#arrow-note").startswith("線をたどって行き来できないので、どちらが厳しいとは言えません。"), (name, "arc note"))
    check(page.is_visible("#scene-note") and page.evaluate("document.querySelector('#cases-body tr.focus-row td').textContent") == "F",
          (name, "the row A = F, B = T"))
    page.click("[data-scene=recovery]")
    check(verdict() == "判定：厳しくなった（当てはまる場合が減った）", (name, "recovery"))
    check(page.is_visible("#scene-link a") and page.get_attribute("#scene-link a", "target") == "_blank", (name, "link to the related tool"))
    check("SIMスワップ" in page.text_content("#notes-body"), (name, "notes recovery"))
    check(not page.evaluate(STICK_OUT, "panel-rules"), (name, "notes inside the panel"))
    for issue in page.evaluate(WRAP_CHECK, False):
        WRAP_ISSUES.append((name, "notes", *issue))
        check(False, (name, "notes", "mid-word", *issue))
    page.select_option("#after", "or")
    check(verdict() == "判定：同じ（当てはまる場合は変わらない）", (name, "same"))
    check("same" in page.get_attribute("#rules-figure .node[data-id=or]", "class"), (name, "double frame"))
    check(page.text_content("#say") == "再設定を受け付ける場合は変わりません。", (name, "say same"))
    page.select_option("#after", "nor")
    page.select_option("#before", "a")
    check(verdict().startswith("判定：どちらでもない"), (name, "A to NOR"))
    page.click("[data-scene=free]")
    check(page.text_content("#scene-meaning") == "A＝条件A　B＝条件B", (name, "free meaning"))
    # The diagram of the tab is only a picture: pressing selects nothing
    page.evaluate("document.querySelector('#rules-figure .node[data-id=xor]').dispatchEvent(new MouseEvent('click', { bubbles: true }))")
    check(page.input_value("#before") == "or" and page.input_value("#after") == "and", (name, "rules diagram is display only"))
    check(page.evaluate("document.querySelectorAll('#rules-figure .node[tabindex]').length") == 0, (name, "no focusable marks"))
    # The selection of the diagram tab is kept apart
    page.click("#tab-diagram")
    check(page.evaluate("[...document.querySelectorAll('#figure .node.picked')].map(g => g.dataset.id)") == ["and"], (name, "tab 1 kept"))
    # The card 8 button
    page.click("#tab-reference")
    page.click("#genre-b > summary")
    page.click("#card8-go")
    check(page.evaluate("location.hash") == "#diagram", (name, "card 8 goes to the diagram"))
    check(page.evaluate("[...document.querySelectorAll('#figure .node.picked')].map(g => g.dataset.id)") == ["implies", "anotb"], (name, "card 8"))
    check("sel=implies,anotb" in page.evaluate("location.search"), (name, "card 8 writes the selection to the URL"))
    tabs = page.evaluate("document.querySelector('.tabs').getBoundingClientRect().top")
    check(-1 <= tabs < height, (name, "the tabs are on the screen after the card 8 button", tabs))
    # The reduction of card 18: drawn when its field is opened by a press, text of 12 px or more, inside the card
    page.click("#tab-reference")
    check(not page.evaluate("document.getElementById('genre-d').open"), (name, "field D closed"))
    page.click("#genre-d > summary")
    page.wait_for_timeout(100)
    check(page.evaluate("document.getElementById('genre-d').open"), (name, "field D opens"))
    sizes = page.evaluate("[...document.querySelectorAll('#reduction-figure text')].map(t => parseFloat(getComputedStyle(t).fontSize))")
    check(sizes and min(sizes) >= 12, (name, "reduction text size"))
    # The table of names (card 3): no sideways scroll inside the card
    page.click("#genre-a > summary") if not page.evaluate("document.getElementById('genre-a').open") else None
    fits = page.evaluate("""() => { const t = document.getElementById('names-table'), c = t.closest('.study-card');
      return t.getBoundingClientRect().right <= c.getBoundingClientRect().right + 1; }""")
    check(fits, (name, "names table inside the card"))
    # The logic padlocks of card 20: five drawings, three columns when wide and stacked when narrow, inside the card, text of 12 px or more
    pads = page.evaluate("""() => { const c = document.querySelector('#padlock-figure').closest('.study-card').getBoundingClientRect();
      const svg = document.querySelector('#padlock-figure svg'); if (!svg) return null; const r = svg.getBoundingClientRect();
      const arts = [...svg.querySelectorAll('.pad-art')].map(g => g.getAttribute('transform').split(' ')[0]);
      return { n: arts.length, cols: new Set(arts).size, inside: r.left >= c.left && r.right <= c.right,
        fs: Math.min(...[...svg.querySelectorAll('text')].map(t => parseFloat(getComputedStyle(t).fontSize))) }; }""")
    check(pads and pads["n"] == 5 and pads["inside"] and pads["fs"] >= 12 and pads["cols"] == (3 if width >= 1000 else 1), (name, "padlocks", pads))
    inside = page.evaluate("""() => { const c = document.querySelector('#reduction-figure').closest('.study-card').getBoundingClientRect();
      const r = document.querySelector('#reduction-figure svg').getBoundingClientRect(); return r.left >= c.left && r.right <= c.right; }""")
    check(inside, (name, "reduction inside the card"))
    assert_clean(page, errors, name)
    context.close()
    # ?sel= opens with the two operations selected in that order; unknown names are dropped
    context, page, errors = open_page(browser, url, width, height, "ja", "light", "&sel=anotb,xyz,implies#diagram")
    picked = page.evaluate("[...document.querySelectorAll('#figure .node.picked')].map(g => g.dataset.id)")
    check(sorted(picked) == ["anotb", "implies"], (name, "sel picked", picked))
    check(page.text_content("#figure .node[data-id=anotb] .corner-left") == "①", (name, "sel order 1"))
    check(page.text_content("#figure .node[data-id=implies] .corner-left") == "②", (name, "sel order 2"))
    page.click("#reset")
    check("sel=" not in page.evaluate("location.search") and page.evaluate("location.hash") == "#diagram", (name, "reset clears sel"))
    assert_clean(page, errors, name)
    context.close()
    # A selection from ?sel= is not an example: the next press adds a second operation
    context, page, errors = open_page(browser, url, width, height, "ja", "light", "&sel=and#diagram")
    page.click("#figure .node[data-id=or]")
    picked = page.evaluate("[...document.querySelectorAll('#figure .node.picked')].map(g => g.dataset.id)")
    check(sorted(picked) == ["and", "or"], (name, "?sel is not an example", picked))
    # Below 900 px the line just below the diagram links to the details; it jumps only when pressed
    link = page.locator("#sel-line .to-detail")
    if width < 900:
        check(link.is_visible(), (name, "link to the details"))
        link.click()
        page.wait_for_timeout(200)
        top = page.evaluate("document.getElementById('detail').getBoundingClientRect().top")
        check(-2 <= top < height / 2 and page.evaluate("location.hash") == "#diagram", (name, "jump to the details", top))
    else:
        check(not link.is_visible(), (name, "no link from 900 px"))
    assert_clean(page, errors, name)
    context.close()


SHARE_STUB = """(mode) => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
  const clip = mode === 'ok' ? { writeText: (s) => { window.__copied = s; return Promise.resolve(); } }
    : mode === 'fail' ? { writeText: () => Promise.reject(new Error('denied')) } : undefined;
  Object.defineProperty(navigator, 'clipboard', { value: clip, configurable: true }); }"""


def test_share(browser, url, name, width, height, language):
    context, page, errors = open_page(browser, url, width, height, language, "light", "&sel=implies,anotb#diagram")
    page.evaluate(SHARE_STUB, "ok")
    # A computer (a fine pointer) copies the link and does not open the share sheet
    page.evaluate("""() => { window.__shares = 0;
      Object.defineProperty(navigator, 'share', { value: () => { window.__shares += 1; return Promise.resolve(); }, configurable: true }); }""")
    before = page.evaluate("[document.getElementById('reset').getBoundingClientRect().left, document.getElementById('share').getBoundingClientRect().left]")
    page.click("#share")
    page.wait_for_function("document.getElementById('share-status').textContent !== ''")
    check(page.evaluate("window.__shares") == 0, (name, "no share sheet on a computer"))
    copied = page.evaluate("window.__copied")
    check(copied and "sel=implies,anotb" in copied and "lang=" not in copied and copied.endswith("#diagram"), (name, "copied link", copied))
    status = page.text_content("#share-status")
    check(status == ("リンクをコピーしました" if language == "ja" else "Link copied"), (name, "copied status", status))
    after = page.evaluate("[document.getElementById('reset').getBoundingClientRect().left, document.getElementById('share').getBoundingClientRect().left]")
    check(before == after, (name, "the buttons stay where they were", before, after))
    check(overflow(page) <= 0, (name, "sideways scroll with the status", overflow(page)))
    for issue in page.evaluate(WRAP_CHECK.replace("'.sel-line',", "'.sel-line', '.share-status', '.pair-name',"), False):
        WRAP_ISSUES.append((name, "share", *issue))
        check(False, (name, "share", "mid-word", *issue))
    if SHOTS and name[0] == "chromium":
        page.screenshot(path=str(SHOTS / f"share_{language}_{width}.png"), caret="initial")
    # Neither the share sheet nor the clipboard: the link goes into a read-only box, selected
    page.evaluate(SHARE_STUB, "fail")
    page.click("#share")
    page.wait_for_function("!document.getElementById('share-box').hidden")
    box = page.evaluate("""() => { const i = document.getElementById('share-url');
      return [i.value, i.readOnly, document.activeElement === i, i.selectionStart, i.selectionEnd]; }""")
    check("sel=implies,anotb" in box[0] and "lang=" not in box[0] and box[1] and box[2] and box[3] == 0 and box[4] == len(box[0]),
          (name, "fallback box", box))
    check(not page.evaluate(STICK_OUT, "panel-diagram"), (name, "fallback box inside the panel"))
    page.evaluate(SHARE_STUB, "none")
    page.click("#figure .node[data-id=xor]")
    check("sel=xor" in page.input_value("#share-url"), (name, "the box follows the selection"))
    assert_clean(page, errors, name)
    context.close()


def test_help(browser, url, name):
    context, page, errors = open_page(browser, url, 390, 844, "ja", "dark")
    dialog = "document.getElementById('help-dialog')"
    page.click("#help")
    check(page.evaluate(dialog + ".contains(document.activeElement)"), (name, "focus inside"))
    links = page.evaluate("[...document.querySelectorAll('#help-dialog a')].map(a => [a.target, a.rel])")
    check(len(links) == 3 and all(t == "_blank" and "noopener" in r for t, r in links), (name, "links open in a new tab", links))
    page.keyboard.press("Escape")
    page.wait_for_timeout(100)
    check(not page.evaluate(dialog + ".open") and page.evaluate("document.activeElement.id") == "help", (name, "Escape"))
    page.click("#help")
    page.click(".help-go[data-go=rules]")
    check(page.evaluate("location.hash") == "#rules" and page.evaluate("document.activeElement.id") == "tab-rules", (name, "help go"))
    page.click("#help")
    page.mouse.click(3, 840)
    check(not page.evaluate(dialog + ".open"), (name, "outside closes"))
    # The language and the theme are kept; switching the language keeps the selection
    page.click("#tab-diagram")
    page.click("#figure .node[data-id=b]")
    page.click("#language")
    check(page.evaluate("document.documentElement.lang") == "en", (name, "English"))
    check(page.evaluate("[...document.querySelectorAll('#figure .node.picked')].map(g => g.dataset.id)") == ["b"], (name, "kept"))
    check(page.text_content("#theme-label") == "Light", (name, "theme label"))
    # Fields open and close with the keyboard; the figure inside follows the language
    page.click("#tab-reference")
    page.focus("#genre-c > summary")
    page.keyboard.press("Enter")
    check(page.evaluate("document.getElementById('genre-c').open"), (name, "Enter opens a field"))
    page.keyboard.press("Space")
    check(not page.evaluate("document.getElementById('genre-c').open"), (name, "Space closes a field"))
    page.focus("#genre-b > summary")
    page.keyboard.press("Enter")
    page.wait_for_timeout(100)
    label = page.get_attribute("#quant-figure svg", "aria-label") or ""
    check(label and not JAPANESE.search(label), (name, "figure drawn in English when the field opens", label))
    page.click("#language")
    page.wait_for_timeout(100)
    label = page.get_attribute("#quant-figure svg", "aria-label") or ""
    check(JAPANESE.search(label), (name, "figure redrawn in Japanese", label))
    assert_clean(page, errors, name)
    context.close()


def test_file_url(browser, name):
    context = browser.new_context(viewport={"width": 390, "height": 844})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((ROOT / "index.html").as_uri() + "#rules")
    page.wait_for_function("document.querySelectorAll('#rules-figure .node').length === 16")
    check(not page.evaluate("document.getElementById('panel-rules').hidden"), (name, "file:// opens #rules"))
    # Share from file:// never opens the share sheet: it copies the link, or shows it in the box, without an error
    page.click("#tab-diagram")
    page.evaluate("""() => { window.__shares = 0;
      Object.defineProperty(navigator, 'share', { value: () => { window.__shares += 1; return Promise.resolve(); }, configurable: true });
      window.__copied = '';
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t) => { window.__copied = t; return Promise.resolve(); } }, configurable: true }); }""")
    page.click("#share")
    page.wait_for_timeout(300)
    shown = page.evaluate("[document.getElementById('share-status').textContent, document.getElementById('share-box').hidden, window.__shares]")
    check(shown[2] == 0, (name, "file:// does not call navigator.share", shown))
    check(shown[0] != "" or not shown[1], (name, "file:// share gives the link", shown))
    copied = page.evaluate("window.__copied")
    check(copied.startswith("https://ipusiron.github.io/sixteen-gate-lattice/?sel=") and copied.endswith("#diagram"), (name, "file:// shares the public address", copied))
    check(not errors, (name, "file:// errors", errors))
    context.close()


def shots(browser, url, output):
    for width, height in ((1280, 800), (390, 844)):
        context, page, errors = open_page(browser, url, width, height, "ja", "light")
        for tab in TABS:
            page.click(f"#tab-{tab}")
            page.evaluate("window.scrollTo(0, 0)")
            page.wait_for_timeout(300)
            page.screenshot(path=str(output / f"{tab}_{width}.png"), caret="initial")
            page.screenshot(path=str(output / f"{tab}_{width}_full.png"), full_page=True, caret="initial")
        context.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output")
    parser.add_argument("--browser", choices=BROWSERS)
    args = parser.parse_args()
    output = Path(args.output) if args.output else Path(tempfile.mkdtemp(prefix="sixteen-gate-lattice-"))
    output.mkdir(parents=True, exist_ok=True)
    global SHOTS
    SHOTS = output
    cases = 0
    with serve() as url, sync_playwright() as p:
        for browser_name in ([args.browser] if args.browser else BROWSERS):
            browser = getattr(p, browser_name).launch()
            for width, height in SIZES:
                for language in ("ja", "en"):
                    for theme in ("light", "dark"):
                        test_layout(browser, url, width, height, language, theme, (browser_name, width, language, theme))
                        cases += 1
            for width, height in ((320, 568), (390, 844), (1280, 800)):
                for language in ("ja", "en"):
                    test_share(browser, url, (browser_name, "share", width, language), width, height, language)
                    cases += 1
            for width, height in ((390, 844), (1280, 800)):
                test_diagram(browser, url, (browser_name, "diagram", width), width, height)
                test_rules(browser, url, (browser_name, "rules", width), width, height)
                cases += 2
            test_help(browser, url, (browser_name, "help"))
            test_file_url(browser, (browser_name, "file"))
            cases += 2
            if browser_name == "chromium":
                shots(browser, url, output)
            browser.close()
    print(f"wrap issues (all browsers): {len(WRAP_ISSUES)}")
    for issue in WRAP_ISSUES[:40]:
        print("  ", issue)
    print(f"cases: {cases}, failures: {len(FAILURES)}, output: {output}")
    sys.exit(1 if FAILURES else 0)


if __name__ == "__main__":
    main()
