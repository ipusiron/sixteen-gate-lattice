'use strict';
// 日英の辞書：同じキーと差し込む値、英語に日本語を残さない、和文と英数字の間に空白を入れない、使わない語、名前の表、
// 値を差し込んだ文、言語の選び方、語の切れ目
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../js/messages.js');
const C = require('../js/lattice-core.js');
const I18n = require('../js/i18n.js');

const JAPANESE = /[　-〿぀-ヿ㐀-䶿一-鿿豈-﫿！-｠]/;
const placeholders = (s) => [...new Set([...s.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((m) => m[1]))].sort();
// 画面で使わない語（直訳調の語・勧める言い方・表記の決まり）
const AVOIDED = ['効く', '走る', '照合', '突き合わせ', '断定', '構図', '落とし穴', '潰す', '踏み込', '向き', '浮く', '浮か', '崩す', '崩し',
  'おすすめ', 'オススメ', 'てみる', 'てみて', '分かる', '全て', '既に', '無い', '出来る'];

test('日英で同じキー・空でない文字列・同じ差し込む値', () => {
  assert.deepEqual(Object.keys(M.ja).sort(), Object.keys(M.en).sort());
  for (const key of Object.keys(M.ja)) {
    assert.equal(typeof M.ja[key], 'string', key);
    assert.ok(M.ja[key].trim() && M.en[key].trim(), key);
    assert.deepEqual(placeholders(M.ja[key]), placeholders(M.en[key]), key);
  }
});

test('英語の値に日本語の文字と全角の記号がない。英語は米国式の綴り', () => {
  for (const [key, value] of Object.entries(M.en)) assert.doesNotMatch(value, JAPANESE, `${key}: ${value}`);
  for (const [key, value] of Object.entries(M.en)) assert.doesNotMatch(value, /colour|behaviour|centre|analyse|recognise|organise/i, key);
  assert.ok(M.ja.languageToggle.startsWith('EN：'));
  assert.ok(M.en.languageToggle.startsWith('JA: '));
});

test('日本語の値：和文と英数字の間に半角の空白を入れない（値を差し込んだ形も）', () => {
  const ja = '[\\u3040-\\u30ff\\u3400-\\u4dbf\\u4e00-\\u9fff]';
  const pattern = new RegExp(`${ja} [A-Za-z0-9]|[A-Za-z0-9] ${ja}`);
  for (const [key, value] of Object.entries(M.ja)) {
    assert.doesNotMatch(value, pattern, key);
    assert.doesNotMatch(value.replace(/\{[a-zA-Z0-9_]+\}/g, '0'), pattern, key);
    assert.doesNotMatch(value.replace(/\{[a-zA-Z0-9_]+\}/g, 'AND'), pattern, key);
  }
});

test('日本語の値は使わない語を含まない。英語の値も勧める言い方をしない', () => {
  for (const [key, value] of Object.entries(M.ja)) {
    for (const word of AVOIDED) assert.ok(!value.includes(word), `${key} uses ${word}`);
  }
  for (const [key, value] of Object.entries(M.en)) assert.doesNotMatch(value, /\brecommend|\btry it\b/i, key);
});

test('名前の表：16個すべてに日英の名前。別名は決めた9個。図の印の名前は常に真・常に偽だけ辞書から', () => {
  for (const id of C.IDS) assert.ok(M.has('name.' + id), id);
  const aliases = Object.keys(M.ja).filter((k) => k.startsWith('alias.')).map((k) => k.slice(6)).sort();
  assert.deepEqual(aliases, ['converse', 'false', 'nand', 'nor', 'notab', 'anotb', 'true', 'xnor', 'xor'].sort());
  assert.equal(M.ja['label.true'], '常に真');
  assert.equal(M.ja['label.false'], '常に偽');
  assert.equal(M.ja['name.and'], '論理積');
  assert.equal(M.ja['name.implies'], '含意');
  assert.equal(M.ja['name.converse'], '逆含意');
  assert.equal(M.ja['name.anotb'], '非含意');
  assert.equal(M.ja['alias.nand'], 'シェファーの棒（A↑B）');
  assert.equal(M.ja['alias.nor'], 'パースの矢（A↓B）');
});

test('場面の種類×判定の16文と、5つの場面の文がそろっている', () => {
  for (const kind of C.KINDS) for (const v of C.VERDICTS) assert.ok(M.has(C.sentenceKey(kind, v)), `${kind} ${v}`);
  for (const s of C.SCENES) for (const part of ['label', 'a', 'b', 'desc']) assert.ok(M.has(`scene.${s.id}.${part}`), `${s.id} ${part}`);
  for (const v of C.VERDICTS) assert.ok(M.has('verdict.' + v) && M.has('arrow.' + v), v);
  assert.equal(M.ja['scene.implication.a'], '社外からの接続');
  assert.ok(M.ja['scene.implication.desc'].includes('「社外からの接続は、すべて多要素認証を済ませている」'));
  assert.ok(M.ja['scene.implication.desc'].includes('「多要素認証を済ませた接続は、すべて社外からのものだ」'));
  assert.equal(M.ja['arrow.neither'].split('。')[0], '線をたどって行き来できないので、どちらが厳しいとは言えません');
});

test('値を差し込む文：差し込んだ形を読む', () => {
  const count = (id, lang) => M.t('countLine', Object.assign({ label: id }, C.countRelations(id === '常に真' ? 'true' : id.toLowerCase())), lang);
  assert.equal(count('B', 'ja'), 'Bより緩い演算3個、厳しい演算3個、比べられない演算9個');
  assert.equal(count('AND', 'ja'), 'ANDより緩い演算7個、厳しい演算1個、比べられない演算7個');
  assert.equal(count('B', 'en'), '3 looser than B, 3 stricter, 9 not comparable');
  assert.equal(M.t('selLineOne', { label: 'AND', k: 1 }, 'ja'), '選んだ演算：AND（真になる場合1/4）');
  assert.equal(M.t('selLineTwo', { x: 'A', y: 'B' }, 'ja'), '選んだ演算：①A、②B');
  assert.equal(M.t('compNote', { x: 'B', y: 'OR' }, 'ja'), 'Bが真ならORも必ず真なので、両方を満たす演算はB、どちらかを満たす演算はORそのものです。');
  assert.equal(M.t('compTrue', { x: 'A' }, 'ja'), '常に真はどの場合も真なので、両方を満たす演算はA、どちらかを満たす演算は常に真です。');
  assert.equal(M.t('compFalse', { y: 'NOR' }, 'ja'), '常に偽は真になる場合がないので、両方を満たす演算は常に偽、どちらかを満たす演算はNORです。');
  assert.equal(M.t('nodeAria', { label: 'OR', k: 3 }, 'ja') + M.t('relLooser', { sel: 'AND' }, 'ja'), 'OR、真になる場合3/4、ANDより緩い');
  assert.equal(M.t('opName', { label: 'A→B', name: M.ja['name.implies'] }, 'ja'), 'A→B（含意）');
  assert.equal(M.t('opName', { label: 'A→B', name: M.en['name.implies'] }, 'en'), 'A→B (implication)');
  assert.equal(M.t('meaningLine', { a: '社内からの接続', b: '多要素認証を済ませた' }, 'ja'), 'A＝社内からの接続　B＝多要素認証を済ませた');
  assert.equal(M.t('cryptoCount', { bal: 6, both: 0 }, 'ja'), '半々に出る演算6個（帯の段）、そのうちA×Bが要る演算0個');
  assert.equal(M.t('helpGo', { tab: '図で見る' }, 'ja'), '「図で見る」タブを開く');
  assert.equal(M.t('rulesFigureAria', { before: 'AND', after: 'OR' }, 'ja'), '変更前のANDから変更後のORへの図');
});

test('言語の選び方：?lang= → 保存した選択 → ブラウザーの言語（日本語以外は英語）', () => {
  assert.equal(I18n.detectLanguage('?lang=en', 'ja', 'ja-JP'), 'en');
  assert.equal(I18n.detectLanguage('?lang=xx', 'en', 'ja-JP'), 'en');
  assert.equal(I18n.detectLanguage('', null, 'ja-JP'), 'ja');
  assert.equal(I18n.detectLanguage('', null, 'fr-FR'), 'en');
  assert.equal(I18n.detectLanguage('', 'zz', ''), 'en');
  assert.equal(I18n.STORAGE_KEY, 'sixteen-gate-lattice.lang');
});

test('語の切れ目：句に分けても元の文に戻り、1語として扱う語の中では区切らない', () => {
  for (const value of Object.values(M.ja)) assert.equal(I18n.phrases(value).join(''), value.replace(/​/g, ''));
  assert.deepEqual(I18n.phrases('ルールで​読む'), ['ルールで', '読む']);
  assert.ok(I18n.phrases(M.ja.card6Body1).some((p) => p.includes('Sボックス')));
  assert.ok(I18n.phrases(M.ja.card6Body1).some((p) => p.includes('つり合い')));
  assert.ok(!I18n.phrases(M.ja.card11Body3).some((p) => p.endsWith('RSA')));
  assert.deepEqual(I18n.phrases('Plain English text'), ['Plain English text']);
});

test('解説：5つの場面それぞれに2〜4段落（日英）', () => {
  for (const s of C.SCENES) {
    let n = 0;
    while (M.has(`notes.${s.id}.${n + 1}`)) n += 1;
    assert.ok(n >= 2 && n <= 4, `${s.id}: ${n}`);
    for (let i = 1; i <= n; i++) assert.ok(M.en[`notes.${s.id}.${i}`], `${s.id} ${i}`);
  }
});

test('2つ選んだときの印：両方を満たす演算は▼、どちらかを満たす演算は▲。文・凡例・ヘルプ・カードで合わせ、◆は使わない', () => {
  for (const lang of ['ja', 'en']) {
    assert.ok(M[lang].meetLine.startsWith('▼') && M[lang].joinLine.startsWith('▲'), lang);
    assert.ok(M[lang].legendMeet.startsWith('▼') && M[lang].legendJoin.startsWith('▲'), lang);
    for (const key of ['helpRead5', 'card3Body']) assert.ok(M[lang][key].includes('▼') && M[lang][key].includes('▲'), `${lang} ${key}`);
    for (const [key, value] of Object.entries(M[lang])) assert.ok(!value.includes('◆'), `${lang} ${key}`);
  }
  assert.ok(M.ja.exampleNote === '初めはANDを選んでいます。' && M.en.exampleNote);
});
