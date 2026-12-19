'use strict';
// index.html とスクリプトの構造：CSP・読み込みの順・タブとパネル・座学のカード・ヘルプ・外部リンク・送信と保存をしない・
// HTML として解釈しない・手元の印を書かない
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../js/messages.js');
const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; "
  + "base-uri 'none'; form-action 'none'; frame-src 'none'; object-src 'none'; connect-src 'none'";
const SCRIPTS = ['theme-init.js', 'js/lattice-core.js', 'js/messages.js', 'js/i18n.js', 'js/diagram.js', 'app.js'];
const CODE = ['app.js', 'theme-init.js', 'js/lattice-core.js', 'js/messages.js', 'js/i18n.js', 'js/diagram.js'];

test('厳しい CSP・referrer・アイコン・noscript・インラインのコードなし', () => {
  assert.ok(html.includes(`<meta http-equiv="Content-Security-Policy"
    content="${CSP}">`));
  assert.doesNotMatch(html, /frame-ancestors/);
  assert.match(html, /<meta name="referrer" content="no-referrer">/);
  assert.match(html, /<link rel="icon" href="data:,">/);
  assert.match(html, /<noscript>[^<]+<\/noscript>/);
  assert.match(html, /<title>Sixteen Gate Lattice<\/title>/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/, 'no inline script');
  assert.doesNotMatch(html, /<script[^>]*\btype=/, 'classic scripts only (file:// で動くように)');
  assert.doesNotMatch(html, /<style\b|\sstyle=/, 'no inline style');
  assert.doesNotMatch(html, /\son[a-z]+=/i, 'no inline event handlers');
  assert.deepEqual([...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), SCRIPTS);
});

test('タブ3つ（diagram・rules・reference）と、それぞれのパネル。主な要素', () => {
  const tabs = ['diagram', 'rules', 'reference'];
  assert.deepEqual([...html.matchAll(/<button\s+id="tab-([a-z]+)" class="tab" type="button" role="tab"/g)].map((m) => m[1]), tabs);
  assert.deepEqual([...html.matchAll(/<section id="panel-([a-z]+)" class="panel" role="tabpanel" aria-labelledby="tab-\1"/g)].map((m) => m[1]), tabs);
  for (const id of ['figure', 'sel-line', 'count-line', 'legend', 'reset', 'share', 'share-status', 'share-url', 'crypto', 'detail-body',
    'scene-buttons', 'before', 'after', 'verdict', 'rules-notes', 'notes-body',
    'say', 'rules-figure', 'cases-body', 'reduction-figure', 'card8-go', 'theme', 'language', 'help', 'help-dialog', 'help-close']) {
    assert.match(html, new RegExp(`id="${id}"`), id);
  }
  assert.match(html, /<button id="crypto" class="switch" type="button" role="switch" aria-checked="false" aria-describedby="crypto-hint">/);
  assert.equal((html.match(/data-scene="/g) || []).length, 5);
});

test('図で見る：図のすぐ上の道具の行に、知らせ・「選び直す」・「共有」の順。色分けのスイッチは図の下で、説明の1文と組', () => {
  const col = html.slice(html.indexOf('<div class="figure-col">'), html.indexOf('<aside id="detail"'));
  const tools = col.slice(col.indexOf('<div class="figure-tools"'), col.indexOf('</div>', col.indexOf('<div class="figure-tools"')));
  assert.deepEqual([...tools.matchAll(/id="([a-z-]+)"/g)].map((m) => m[1]), ['share-status', 'reset', 'share']);
  assert.match(tools, /<p id="share-status" class="share-status" role="status">/);
  assert.ok(col.indexOf('class="figure-tools"') < col.indexOf('id="figure"'), 'tools above the diagram');
  assert.ok(col.indexOf('id="share-box"') < col.indexOf('id="figure"'));
  assert.match(col, /<input id="share-url" class="share-url" type="text" readonly/);
  const group = col.slice(col.indexOf('<div class="crypto-group">'));
  assert.ok(col.indexOf('id="figure"') < col.indexOf('<div class="crypto-group">'), 'switch below the diagram');
  assert.deepEqual([...group.matchAll(/<(?:button|p) id="([a-z-]+)"/g)].map((m) => m[1]), ['crypto', 'crypto-hint']);
  assert.doesNotMatch(group, /id="reset"/);
});

test('座学のカードは1〜23の通し番号。表と図の広いカードは横いっぱい', () => {
  const numbers = [...html.matchAll(/<h3><span class="no">(\d+)<\/span>/g)].map((m) => Number(m[1]));
  assert.deepEqual(numbers, Array.from({ length: 23 }, (_, i) => i + 1));
  const cards = [...html.matchAll(/<article class="study-card( wide-card)?">\s*<h3><span class="no">(\d+)/g)];
  assert.deepEqual(cards.filter((m) => m[1]).map((m) => Number(m[2])), [3, 7, 8, 9, 10, 13, 16, 17, 18, 19, 20]);
  // 文と表のキーは辞書にある
  for (const m of html.matchAll(/data-i18n="([^"]+)"/g)) assert.ok(M.has(m[1]), m[1]);
});

// 分野ごとのアコーディオン：5つの <details>、最初はAだけ開く。見出しの枚数は中のカードの数と同じ
const GENRES = [['a', 'genreA', [1, 2, 3, 4, 5, 6]], ['b', 'genreB', [7, 8, 9, 10]], ['c', 'genreC', [11, 12, 13, 14, 15]],
  ['d', 'genreD', [16, 17, 18, 19, 20]], ['e', 'genreE', [21, 22, 23]]];

test('座学：5つの分野の <details> にカードを分け、最初は「16個の演算と図」だけ開く', () => {
  const panel = html.slice(html.indexOf('<section id="panel-reference"'), html.indexOf('</section>', html.indexOf('<section id="panel-reference"')));
  const pattern = /<details id="genre-([a-e])" class="genre"( open)?>\s*<summary class="genre-summary"><span data-i18n="(genre[A-E])"><\/span><\/summary>/g;
  const details = [...panel.matchAll(pattern)];
  assert.deepEqual(details.map((m) => [m[1], m[3]]), GENRES.map(([id, key]) => [id, key]));
  assert.deepEqual(details.map((m) => Boolean(m[2])), [true, false, false, false, false]);
  const parts = panel.split(/<details id="genre-/).slice(1);
  GENRES.forEach(([id, key, nums], i) => {
    assert.deepEqual([...parts[i].matchAll(/<span class="no">(\d+)<\/span>/g)].map((m) => Number(m[1])), nums, id);
    assert.ok(M.ja[key].endsWith(`（${nums.length}枚）`), M.ja[key]);
    assert.ok(M.en[key].endsWith(`(${nums.length} cards)`), M.en[key]);
  });
  // 中の図は描き直す（閉じている間は幅が0）
  const app = read('app.js');
  assert.match(app, /addEventListener\('toggle', \(\) => \{ if \(genre\.open\) fitFigures\(true\); \}\)/);
});

test('名前の表：16行を図の段の順に並べ、日本語の名前の列は name.* と同じキー、真理値は計算部と同じ', () => {
  const C = require('../js/lattice-core.js');
  const table = html.slice(html.indexOf('<table id="names-table"'), html.indexOf('</table>', html.indexOf('<table id="names-table"')));
  const rows = [...table.matchAll(/<tr data-op="([a-z]+)">([\s\S]*?)<\/tr>/g)];
  assert.equal(rows.length, 16);
  assert.deepEqual(rows.map((m) => m[1]), C.topDown());
  for (const [, id, body] of rows) {
    const cells = [...body.matchAll(/<td([^>]*)>([\s\S]*?)<\/td>/g)];
    assert.equal(cells.length, 6, id);
    assert.match(cells[3][1], new RegExp(`data-i18n="name\\.${id}"`), id);
    assert.equal(cells[5][2], C.op(id).bits.map((b) => (b ? 'T' : 'F')).join(''), id);
    assert.equal((cells[1][2].match(/class="nt"/g) || []).length, 3, id);
    assert.match(cells[4][1], new RegExp(`data-i18n="daily\\.${id}"`), id);
  }
  assert.equal((table.match(/<th scope="col"/g) || []).length, 6);
  assert.match(table, /class="stack-table names-table"/);
});

// カードの番号：見出しの題のキーから番号を引く
const cardNo = (key) => Number((html.match(new RegExp(`<span class="no">(\\d+)</span><span data-i18n="${key}">`)) || [])[1]);

test('水の流れのカードは電子回路のカードの直後。文中のカードの参照は、指している題のカードの番号と同じ', () => {
  assert.equal(cardNo('cardWaterTitle'), cardNo('cardCircuitTitle') + 1);
  assert.match(html, /<div id="water-figure" class="reduction-box"><\/div>/);
  // 日英とも、参照先の題のカードの番号を書いている
  const refs = [['cardWaterBody2', 'cardPadTitle'], ['cardWaterBody4', 'card7Title'], ['cardWaterBody4', 'cardChemTitle'],
    ['cardPadBody4', 'card6Title'], ['cardCommBody4', 'card6Title'], ['cardCircuitBody1', 'card7Title'], ['cryptoNote', 'card6Title'],
    ['card9Body1', 'card8Title'], ['card9Body3', 'card10Title'], ['card10Body3', 'card9Title'], ['card10Body6', 'card11Title'],
    ['card11Body2', 'card10Title'], ['card10Body3', 'card11Title'], ['cardBioBody3', 'card8Title'], ['cardMedBody3', 'cardSecTitle'],
    ['cardLogicBody2', 'card5Title']];
  for (const [key, target] of refs) {
    const n = cardNo(target);
    assert.ok(n > 0, target);
    assert.ok(M.ja[key].includes(`カード${n}`), `${key} → カード${n}`);
    assert.match(M.en[key], new RegExp(`[Cc]ard ${n}\\b`), `${key} → card ${n}`);
  }
  // 文中の「カードN」は、どれも実在する番号
  const max = Math.max(...[...html.matchAll(/<span class="no">(\d+)<\/span>/g)].map((m) => Number(m[1])));
  for (const [key, value] of Object.entries(M.ja)) {
    for (const m of value.matchAll(/カード(\d+)/g)) assert.ok(Number(m[1]) <= max, `${key}: ${m[0]}`);
  }
});

test('共有：共有の画面は http(s) でタッチの端末のときだけ。ほかはクリップボード、だめなら読み取り専用の欄', () => {
  const app = read('app.js');
  assert.match(app, /const useShareSheet = \(\) => \/\^https\?:\$\/\.test\(location\.protocol\) && window\.matchMedia\('\(pointer: coarse\)'\)\.matches;/);
  assert.match(app, /if \(useShareSheet\(\) && typeof navigator\.share === 'function'\)/);
  const share = app.slice(app.indexOf('async function share()'), app.indexOf("$('share').addEventListener"));
  const at = (s) => share.indexOf(s);
  assert.ok(at('navigator.share') < at('navigator.clipboard') && at('navigator.clipboard') < at('showShareBox(url)'));
});

test('ヘルプ：ダイアログの中に、できること・図の読み方・出典・関連ツールの順。フッターは注記と GitHub のリンクだけ', () => {
  const dialog = html.slice(html.indexOf('<dialog id="help-dialog"'), html.indexOf('</dialog>'));
  assert.match(html, /<dialog id="help-dialog" class="help-dialog" aria-labelledby="help-title">/);
  assert.match(html, /<button id="help" class="tool-button" type="button" aria-haspopup="dialog" aria-controls="help-dialog">/);
  const order = ['introFeaturesHeading', 'helpReadHeading', 'sourcesHeading', 'relatedHeading'].map((k) => dialog.indexOf('data-i18n="' + k + '"'));
  assert.ok(order.every((at) => at >= 0), String(order));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.equal((dialog.match(/class="help-go"/g) || []).length, 3);
  for (const href of ['otp-animation', 'perceptron-otp-visualizer', 'account-domino-mapper']) assert.ok(dialog.includes(href), href);
  const footer = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
  assert.deepEqual([...footer.matchAll(/data-i18n="([a-zA-Z0-9]+)"/g)].map((m) => m[1]), ['introNote', 'githubLink']);
  // 冒頭は目的の段落と T/F の対応だけ（タブでできることはヘルプにある）
  const intro = html.slice(html.indexOf('<section class="intro"'), html.indexOf('</section>', html.indexOf('<section class="intro"')));
  assert.deepEqual([...intro.matchAll(/data-i18n="([a-zA-Z0-9]+)"/g)].map((m) => m[1]),
    ['introLead', 'introTF']);
});

test('外部リンクはすべて別タブ・opener なし。フッターに GitHub のリンク', () => {
  const links = [...html.matchAll(/<a [^>]*href="(https?:[^"]+)"[^>]*>/g)];
  assert.ok(links.length >= 7);
  for (const m of links) assert.match(m[0], /target="_blank" rel="noopener noreferrer"/, m[1]);
  assert.match(html, /href="https:\/\/github.com\/ipusiron\/sixteen-gate-lattice"[^>]*data-i18n="githubLink"/);
});

test('スクリプト：HTML として解釈しない・送信しない・乱数を使わない・保存は言語と明暗だけ', () => {
  for (const file of CODE) {
    const src = read(file).replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(src, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/, file);
    assert.doesNotMatch(src, /\.style\b/, file);
    assert.doesNotMatch(src, /\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/, file);
    assert.doesNotMatch(src, /Math\.random/, file);
    assert.doesNotMatch(src, /\beval\(|new Function/, file);
    assert.doesNotMatch(src, /sessionStorage|indexedDB|document\.cookie/, file);
  }
  const keys = CODE.flatMap((file) => [...read(file).matchAll(/'(sixteen-gate-lattice\.[a-z]+)'/g)].map((m) => m[1]));
  assert.deepEqual([...new Set(keys)].sort(), ['sixteen-gate-lattice.lang', 'sixteen-gate-lattice.theme']);
});

test('公開する文書に手元のパスや作業の印を書かない', () => {
  const files = [...CODE, 'index.html', 'style.css', 'package.json', ...fs.readdirSync(path.join(root, 'test')).map((f) => 'test/' + f)];
  if (fs.existsSync(path.join(root, 'README.md'))) files.push('README.md', 'README.en.md');
  const marks = /(?<![A-Za-z])[A-Z]:[\\/]|ipusiron-work|scratchpad|\btmp\/|試作|プロトタイプ|渚|作者|本人|決定\d|抜け\d/;
  for (const file of files) {
    const lines = read(file).split('\n').filter((line) => !line.includes('const marks ='));
    for (const line of lines) assert.doesNotMatch(line, marks, `${file}: ${line}`);
  }
});

test('明暗の初期化：保存した値か端末の設定で、描画の前に決める', () => {
  const src = read('theme-init.js');
  assert.match(src, /'sixteen-gate-lattice\.theme'/);
  assert.match(src, /prefers-color-scheme: dark/);
  assert.doesNotMatch(src, /setItem/, '初回は保存しない');
  assert.ok(html.indexOf('href="style.css"') < html.indexOf('src="theme-init.js"'));
});

test('共有の取り消し後に以前のコピー結果や代替の共有欄を出さない', async () => {
  const app = read('app.js');
  const elements = { 'share-url': {}, 'share-box': {}, 'share-status': { replaceChildren() {} } };
  const pending = [], messages = [];
  const api = require('node:vm').runInNewContext(
    app.slice(app.indexOf('let shareTimer'), app.indexOf("$('share').addEventListener")) + '\n({ share, resetShare })', {
      $: id => elements[id], t: key => key, state: { sel: [] }, location: {}, document: { querySelector: () => null },
      Core: { shareUrl: () => 'https://example.org/' }, I18n: { setText: (_, msg) => messages.push(msg) },
      window: { clearTimeout() {}, setTimeout() {} }, useShareSheet: () => false,
      navigator: { clipboard: { writeText: () => new Promise((ok, fail) => pending.push({ ok, fail })) } }
    });
  const first = api.share(), second = api.share();
  pending[1].ok(); await second;
  pending[0].fail(); await first;
  assert.equal(elements['share-box'].hidden, true);
  assert.deepEqual(messages, ['shareCopied']);
  const third = api.share();
  api.resetShare();
  pending[2].ok(); await third;
  assert.deepEqual(messages, ['shareCopied']);
});

test('URL：開いた直後の例の AND は書かず、?lang= で開いたあとに替えた言語を URL にも合わせる', () => {
  const app = read('app.js');
  const run = (search, state, lang) => {
    const written = [];
    const api = require('node:vm').runInNewContext(
      app.slice(app.indexOf('function writeUrl'), app.indexOf('const tabFromHash')) + '\n({ writeUrl })', {
        URLSearchParams, state, I18n: { lang },
        location: { search, hash: '#diagram', pathname: '/sixteen-gate-lattice/' },
        history: { replaceState: (_, __, url) => written.push(url) },
      });
    api.writeUrl();
    return written.at(-1) || search + '#diagram';
  };
  // 例の AND は URL に書かない（読み込み直しても例のまま）
  assert.equal(run('', { tab: 'diagram', sel: ['and'], example: true }, 'ja'), '#diagram'); // 書き換えない
  // 利用者が選んだ AND は書く
  assert.equal(run('', { tab: 'diagram', sel: ['and'], example: false }, 'ja'), '?sel=and#diagram');
  // ?lang=en で開いて日本語へ替えたら、lang も ja にする
  assert.equal(run('?lang=en&sel=or', { tab: 'rules', sel: ['or'], example: false }, 'ja'), '?lang=ja&sel=or#rules');
  // lang のない URL には足さない
  assert.equal(run('?sel=or', { tab: 'diagram', sel: ['or'], example: false }, 'en'), '?sel=or#diagram');
});
