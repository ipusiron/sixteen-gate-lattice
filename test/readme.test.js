'use strict';
// README（日英）：YAML の構造と値・見出しの順と対応・例の値を計算部で出し直す・画像の実在と大きさ・ツリー・使わない語・手元の印
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../js/lattice-core.js');
const M = require('../js/messages.js');
const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const ja = read('README.md');
const en = read('README.en.md');
const html = read('index.html');

const yaml = ja.slice(ja.indexOf('<!--\n---\n') + 9, ja.indexOf('\n---\n-->'));
const value = (key) => (yaml.match(new RegExp(`^${key}: "?(.*?)"?$`, 'm')) || [])[1];
const list = (key) => {
  const at = yaml.indexOf(`\n${key}:\n`);
  assert.ok(at >= 0, key);
  const items = [];
  for (const line of yaml.slice(at + key.length + 3).split('\n')) {
    if (!line.startsWith('  - ')) break;
    items.push(line.slice(4));
  }
  return items;
};

test('YAML：HTMLコメントの中に置き、id・slug・URL・hub の値、カテゴリーとタグはブロック形式', () => {
  assert.ok(ja.startsWith('<!--\n---\nid: day130\nslug: sixteen-gate-lattice\n'));
  assert.equal(value('title'), 'Sixteen Gate Lattice');
  assert.equal(value('repo_url'), 'https://github.com/ipusiron/sixteen-gate-lattice');
  assert.equal(value('demo_url'), 'https://ipusiron.github.io/sixteen-gate-lattice/');
  assert.equal(value('hub'), 'true');
  assert.equal(value('difficulty'), '2');
  assert.deepEqual(list('category_ja'), ['コンピューターサイエンス', '現代暗号', '可視化', '物理的セキュリティ']);
  assert.deepEqual(list('category_en'), ['Computer Science', 'Modern Cryptography', 'Visualization', 'Physical Security']);
  assert.ok(list('tags').includes('hasse-diagram'));
  assert.ok(list('tags').length >= 5);
  for (const key of ['subtitle_ja', 'subtitle_en', 'description_ja', 'description_en']) assert.ok(value(key), key);
  assert.equal(value('subtitle_ja'), M.ja.subtitle);
  assert.equal(value('subtitle_en'), M.en.subtitle);
  assert.doesNotMatch(value('subtitle_ja'), /ツール$/);
  assert.doesNotMatch(en, /<!--\n---/, 'YAML is only in README.md');
});

test('OGP とページの説明は description_ja と同じ', () => {
  const desc = value('description_ja');
  assert.ok(html.includes(`<meta name="description" content="${desc}">`));
  assert.ok(html.includes(`<meta property="og:description" content="${desc}">`));
  assert.ok(html.includes('<meta property="og:title" content="Sixteen Gate Lattice">'));
  assert.ok(html.includes('<meta property="og:url" content="https://ipusiron.github.io/sixteen-gate-lattice/">'));
  assert.ok(html.includes('<meta property="og:image" content="https://ipusiron.github.io/sixteen-gate-lattice/assets/screenshot.png">'));
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'));
});

const HEADINGS = [
  ['🌐 デモページ', '🌐 Demo'], ['📸 スクリーンショット', '📸 Screenshots'], ['✨ 機能', '✨ Features'], ['📖 使い方', '📖 How to use'],
  ['🎯 ユースケース', '🎯 Use cases'], ['🔬 技術的な説明', '🔬 Technical notes'], ['🔒 セキュリティ', '🔒 Security'], ['🔗 参考', '🔗 References'],
  ['🧪 テスト', '🧪 Tests'], ['📁 ディレクトリー構造', '📁 Directory structure'], ['💻 動作環境', '💻 Requirements'], ['📄 ライセンス', '📄 License'],
  ['🛠️ このツールについて', '🛠️ About this tool'],
];
const headings = (text, level) => [...text.replace(/```[\s\S]*?```/g, '').matchAll(new RegExp(`^${level} (.+)$`, 'gm'))].map((m) => m[1]);

test('見出し：シリーズの順で、日英が同じ数・同じ順', () => {
  assert.deepEqual(headings(ja, '##'), HEADINGS.map((h) => h[0]));
  assert.deepEqual(headings(en, '##'), HEADINGS.map((h) => h[1]));
  assert.deepEqual(headings(ja, '###'), ['このツールならではの使い方', 'ほかの使い方', '限界']);
  assert.deepEqual(headings(en, '###'), ['Ways of using this tool in particular', 'Other uses', 'Limits']);
  assert.equal(headings(ja, '#').length, 1);
  assert.equal(headings(en, '#').length, 1);
  assert.match(ja, /^# Sixteen Gate Lattice - 2つの条件から作れる16の論理演算を、厳しさの順に1枚の図で見る$/m);
  assert.match(ja, /^\*\*Day130 - 生成AIで作るセキュリティツール200\*\*$/m);
  assert.match(en, /^\*\*Day130 - 200 Security Tools with Generative AI\*\*$/m);
  assert.ok(en.startsWith('English · [日本語](README.md)\n'));
  assert.ok(ja.includes('[English](README.en.md) · 日本語'));
  assert.ok(ja.includes('https://akademeia.info/?page_id=44607') && en.includes('https://akademeia.info/?page_id=44607'));
  assert.ok(ja.includes('(https://hackinglab.online/#day130)'));
  assert.ok(en.includes('(https://hackinglab.online/?lang=en#day130)'));
  assert.doesNotMatch(ja + en, /\?ref=/);
});

test('例の値：このツールならではの使い方の値を、計算部で出し直して日英とも照らし合わせる', () => {
  const change = C.compare('or', 'and');
  assert.equal(change.verdict, 'stricter');
  const lostCases = change.rows.map((r, i) => (r.change === 'lost' ? C.CASE_LABELS[i] : null)).filter(Boolean);
  assert.deepEqual(lostCases, ['TF', 'FT']);
  assert.ok(ja.includes(`当てはまる場合が${change.lost}つ減ります（${lostCases.join('と')}）`));
  assert.ok(en.includes(`with two fewer cases matching (${lostCases.join(' and ')})`) && change.lost === 2);
  // 許可のルールを開いた直後の変更前・変更後と同じ
  const permit = C.SCENES.find((s) => s.id === 'permit');
  assert.deepEqual([permit.before, permit.after], ['or', 'and']);
  const swap = C.compare('implies', 'converse');
  assert.equal(swap.verdict, 'neither');
  assert.ok(ja.includes(`当てはまるようになった場合が${swap.gained}つ、外れた場合が${swap.lost}つ`));
  assert.ok(en.includes('with one case that now matches and one that no longer does') && swap.gained === 1 && swap.lost === 1);
  assert.equal(C.meet('implies', 'converse'), 'xnor');
  assert.equal(C.join('implies', 'converse'), 'true');
  assert.ok(ja.includes('`XNOR`（同値）') && ja.includes(`\`${M.ja['label.true']}\``));
  assert.ok(en.includes('`XNOR` (equivalence)') && en.includes(`\`${M.en['label.true']}\``));
  const b = C.countRelations('b');
  assert.ok(ja.includes(`緩い演算${b.looser}個、厳しい演算${b.stricter}個、比べられない演算${b.incomparable}個`));
  assert.ok(en.includes(`there are ${b.looser} looser, ${b.stricter} stricter and ${b.incomparable} not comparable operations`));
  const low = C.IDS.filter((id) => C.degree(id) <= 1).length;
  assert.ok(ja.includes(`1次以下が${low}個、A×Bの項を含むのが${16 - low}個`));
  assert.ok(en.includes(`${low} operations are of degree 1 or less and ${16 - low} have the term A×B`));
  assert.ok(C.ORDER[2].every((id) => C.degree(id) <= 1) && C.ORDER[2].length === 6);
  assert.equal(C.rotated('implies'), 'anotb');
  // 機能と技術的な説明の数
  assert.equal(C.edges().length, 32);
  assert.ok(ja.includes('線32本') && en.includes('32 lines'));
  assert.ok(ja.includes('（22カ所）') && en.includes('(22)'));
  assert.ok(ja.includes('段の個数1/4/6/4/1') && en.includes('rows of 1/4/6/4/1'));
  assert.ok(ja.includes('カード23枚') && en.includes('23 cards'));
  assert.equal((html.match(/class="study-card/g) || []).length, 23);
});

// PNG の幅と高さ（IHDR）
function pngSize(file) {
  const b = fs.readFileSync(path.join(root, file));
  assert.equal(b.toString('latin1', 1, 4), 'PNG', file);
  return [b.readUInt32BE(16), b.readUInt32BE(20), b.length];
}

test('画像：README から参照する画像はすべて実在し、幅1280px・高さ1100px以下・300KB以下。assets の直下の PNG は README から参照されているものだけ', () => {
  const refs = (text) => [...text.matchAll(/!\[[^\]]*\]\((assets\/[^)]+)\)/g)].map((m) => m[1]);
  const jaRefs = refs(ja);
  const enRefs = refs(en);
  assert.equal(jaRefs.length, 4);
  assert.deepEqual(enRefs, jaRefs.map((r) => r.replace('assets/', 'assets/en/')));
  for (const ref of [...jaRefs, ...enRefs]) {
    assert.ok(fs.existsSync(path.join(root, ref)), ref);
    const [w, h, bytes] = pngSize(ref);
    assert.equal(w, 1280, ref);
    assert.ok(h <= 1100 && bytes <= 300000, `${ref}: ${h} ${bytes}`);
  }
  for (const dir of ['assets', 'assets/en']) {
    for (const f of fs.readdirSync(path.join(root, dir)).filter((x) => x.endsWith('.png'))) {
      assert.ok([...jaRefs, ...enRefs].includes(`${dir}/${f}`), `${dir}/${f} is not referenced`);
    }
  }
  assert.equal((ja.match(/^> \*.+\*$/gm) || []).length, 4);
  assert.equal((en.match(/^> \*.+\*$/gm) || []).length, 4);
});

test('ディレクトリー構造：リポジトリーのファイルがすべて載り、どの行にも説明がある（日英）', () => {
  const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((d) => {
    const rel = dir ? `${dir}/${d.name}` : d.name;
    if (d.name === '.git' || d.name === 'node_modules') return [];
    return d.isDirectory() ? walk(rel) : [rel];
  });
  for (const text of [ja, en]) {
    const start = text.indexOf('```text\nsixteen-gate-lattice/');
    const tree = text.slice(start, text.indexOf('```', start + 7));
    const lines = tree.split('\n').slice(1).filter(Boolean);
    for (const line of lines) assert.match(line, /\S\s+# \S/, line);
    const names = lines.map((l) => l.replace(/\s+#.*$/, '').replace(/^[|`\- ]+/, ''));
    for (const file of walk('')) {
      const base = file.split('/').pop();
      assert.ok(names.includes(base), `${file} is not in the tree`);
    }
  }
});

test('文：使わない語・内部の印・手元のパス・作業の回を書かない。英語版に日本語を残さない', () => {
  const AVOIDED = ['分かる', '全て', '既に', '無い', 'おすすめ', 'オススメ', '効く', '走る', '照合', '突き合わせ', '断定', '構図', '落とし穴', '潰す',
    '踏み込', '向き', '浮く', '崩す', 'てみる', 'ブラウザ ', 'サーバ ', 'ユーザ ', 'インターフェース'];
  for (const word of AVOIDED) assert.ok(!ja.includes(word), word);
  const marks = /(?<![A-Za-z])[A-Z]:[\\/]|ipusiron-work|scratchpad|\btmp\/|試作|プロトタイプ|渚|本人|作者|第[0-9０-９]+弾|以前は|改修前/;
  for (const [name, text] of [['ja', ja], ['en', en]]) {
    for (const line of text.split('\n')) assert.doesNotMatch(line, marks, `${name}: ${line}`);
  }
  // 英語版：1行目（日本語への切り替え）を除いて、日本語の文字を残さない
  const JAPANESE = /[ぁ-んァ-ヶ一-龯]/;
  for (const line of en.split('\n').slice(1)) assert.doesNotMatch(line, JAPANESE, line);
  // 日本語版：和文と英数字の間に空白を入れない（コードの中と表は除く）
  const prose = ja.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, 'X').split('\n').filter((l) => !l.startsWith('|') && !l.startsWith('description_'));
  const jaChar = '[\\u3040-\\u30ff\\u3400-\\u9fff]';
  for (const line of prose) assert.doesNotMatch(line, new RegExp(`${jaChar} [A-Za-z0-9]|[A-Za-z0-9] ${jaChar}`), line);
  // 強調（**）は一節に二か所まで
  for (const section of ja.split(/^## /m)) assert.ok((section.match(/\*\*/g) || []).length / 2 <= 2, section.slice(0, 20));
});
