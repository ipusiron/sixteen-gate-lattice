'use strict';
// 計算部：16個の真理値表・段と並び・線・含む関係・2つの AND と OR・否定と双対・判定・道・次数とつり合い
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/lattice-core.js');

const bitsOf = (id) => C.op(id).bits.map((b) => (b ? 'T' : 'F')).join('');

test('16個の真理値表：行の順は TT・TF・FT・FF で、16個はすべて違う', () => {
  assert.deepEqual(C.CASES, [[true, true], [true, false], [false, true], [false, false]]);
  assert.deepEqual(C.CASE_LABELS, ['TT', 'TF', 'FT', 'FF']);
  assert.equal(C.OPS.length, 16);
  assert.equal(new Set(C.OPS.map((o) => bitsOf(o.id))).size, 16);
  // 各演算を、論理の式で計算した値と比べる
  const formulas = {
    true: () => true, or: (a, b) => a || b, converse: (a, b) => a || !b, implies: (a, b) => !a || b, nand: (a, b) => !(a && b),
    a: (a) => a, b: (a, b) => b, xnor: (a, b) => a === b, xor: (a, b) => a !== b, notb: (a, b) => !b, nota: (a) => !a,
    and: (a, b) => a && b, anotb: (a, b) => a && !b, notab: (a, b) => !a && b, nor: (a, b) => !(a || b), false: () => false,
  };
  assert.deepEqual(Object.keys(formulas).sort(), [...C.IDS].sort());
  for (const [id, f] of Object.entries(formulas)) {
    assert.deepEqual(C.op(id).bits, C.CASES.map(([a, b]) => f(a, b)), id);
  }
  assert.equal(bitsOf('implies'), 'TFTT');
  assert.equal(bitsOf('converse'), 'TTFT');
  assert.throws(() => C.op('maybe'));
});

test('名前の表：16個すべてに書き方と英語の名前、図の印の名前は常に真・常に偽を除く14個', () => {
  assert.deepEqual(Object.keys(C.NOTATION).sort(), [...C.IDS].sort());
  assert.deepEqual(Object.keys(C.EN_NAMES).sort(), [...C.IDS].sort());
  assert.deepEqual(Object.keys(C.LABELS).sort(), C.IDS.filter((id) => id !== 'true' && id !== 'false').sort());
  const symbols = new Set(Object.values(C.NOTATION).flat().join('').replace(/[AB()1]/g, ''));
  assert.deepEqual([...symbols].sort(), ['¬', '→', '↔', '∧', '∨', '⊕', '⊤', '⊥'].sort());
});

test('段：上から真になる場合の数が4・3・2・1・0、個数は1・4・6・4・1。並びは決めた順', () => {
  assert.deepEqual(C.RANKS, [4, 3, 2, 1, 0]);
  assert.deepEqual(C.RANKS.map((r) => C.ORDER[r].length), [1, 4, 6, 4, 1]);
  for (const r of C.RANKS) for (const id of C.ORDER[r]) assert.equal(C.op(id).rank, r, id);
  assert.deepEqual(C.ORDER[3], ['or', 'converse', 'implies', 'nand']);
  assert.deepEqual(C.ORDER[2], ['a', 'b', 'xnor', 'xor', 'notb', 'nota']);
  assert.deepEqual(C.ORDER[1], ['and', 'anotb', 'notab', 'nor']);
  assert.equal(C.topDown().length, 16);
  assert.deepEqual(C.topDown().slice(0, 6), ['true', 'or', 'converse', 'implies', 'nand', 'a']);
  assert.deepEqual(C.position('xor'), { rank: 2, index: 3, count: 6 });
});

test('線：真になる場合が1つだけ違う組で32本。どの線も隣の段を結び、各演算から4本', () => {
  const edges = C.edges();
  assert.equal(edges.length, 32);
  for (const [hi, lo] of edges) {
    assert.equal(C.op(hi).rank, C.op(lo).rank + 1);
    assert.ok(C.within(lo, hi));
  }
  for (const id of C.IDS) assert.equal(edges.filter((e) => e.includes(id)).length, 4, id);
});

test('並び：線の交わりは22カ所。同じ段の中の並びを変えても、22カ所より少なくはならない', () => {
  const crossings = (order) => {
    const xy = (id) => { const r = C.op(id).rank; return [(order[r].indexOf(id) + 0.5) / order[r].length, 4 - r]; };
    const segs = C.edges().map(([a, b]) => [xy(a), xy(b)]);
    let n = 0;
    for (let i = 0; i < segs.length; i++) {
      for (let j = i + 1; j < segs.length; j++) {
        const [p1, p2] = segs[i], [q1, q2] = segs[j];
        if (p1[1] !== q1[1]) continue;
        const pts = new Set([p1, p2, q1, q2].map(String));
        if (pts.size < 4) continue;
        if ((p1[0] - q1[0]) * (p2[0] - q2[0]) < 0) n += 1;
      }
    }
    return n;
  };
  assert.equal(crossings(C.ORDER), 22);
  // 3段目と1段目の並びを入れ替えた形（ほかの段は同じ）と、名前の順に並べた形は、交わりが多い
  const permutations = (list) => (list.length <= 1 ? [list]
    : list.flatMap((x, i) => permutations([...list.slice(0, i), ...list.slice(i + 1)]).map((p) => [x, ...p])));
  let best = Infinity;
  for (const p3 of permutations(C.ORDER[3])) {
    for (const p1 of permutations(C.ORDER[1])) best = Math.min(best, crossings({ ...C.ORDER, 3: p3, 1: p1 }));
  }
  assert.equal(best, 22);
});

test('否定は図を180度回した位置にある。上下だけ返した位置ではない', () => {
  for (const id of C.IDS) assert.equal(C.rotated(id), C.negation(id), id);
  assert.equal(C.negation('and'), 'nand');
  assert.equal(C.negation('implies'), 'anotb');
  assert.equal(C.negation('xor'), 'xnor');
  const flipped = (id) => { const p = C.position(id); return C.ORDER[4 - p.rank][p.index]; };
  assert.ok(C.IDS.some((id) => flipped(id) !== C.negation(id)));
});

test('双対：AND と OR、XOR と XNOR。自分自身が双対なのは A・B・¬A・¬B の4つ', () => {
  assert.equal(C.dual('and'), 'or');
  assert.equal(C.dual('or'), 'and');
  assert.equal(C.dual('xor'), 'xnor');
  assert.equal(C.dual('implies'), 'notab');
  assert.equal(C.dual('true'), 'false');
  assert.deepEqual(C.IDS.filter((id) => C.dual(id) === id).sort(), ['a', 'b', 'nota', 'notb']);
  for (const id of C.IDS) assert.equal(C.dual(C.dual(id)), id);
});

test('含む関係：B を選ぶと緩い3・厳しい3・比べられない9。AND は7・1・7', () => {
  assert.deepEqual(C.countRelations('b'), { looser: 3, stricter: 3, incomparable: 9 });
  assert.deepEqual(C.countRelations('and'), { looser: 7, stricter: 1, incomparable: 7 });
  assert.deepEqual(C.countRelations('true'), { looser: 0, stricter: 15, incomparable: 0 });
  assert.deepEqual(C.countRelations('xor'), { looser: 3, stricter: 3, incomparable: 9 });
  const looserThanB = C.IDS.filter((id) => C.relation('b', id) === 'looser').sort();
  assert.deepEqual(looserThanB, ['implies', 'or', 'true']);
  const stricterThanB = C.IDS.filter((id) => C.relation('b', id) === 'stricter').sort();
  assert.deepEqual(stricterThanB, ['and', 'false', 'notab']);
  assert.equal(C.relation('implies', 'converse'), 'incomparable');
  assert.equal(C.relation('a', 'a'), 'same');
});

test('含む関係：どの演算でも、緩い＋厳しい＋比べられない＝15。緩い数は2の(4−段)乗−1', () => {
  for (const id of C.IDS) {
    const c = C.countRelations(id);
    assert.equal(c.looser + c.stricter + c.incomparable, 15, id);
    const r = C.op(id).rank;
    assert.equal(c.looser, 2 ** (4 - r) - 1, id);
    assert.equal(c.stricter, 2 ** r - 1, id);
  }
});

test('2つの AND と OR：全組で、両方より下の最も上・両方より上の最も下になっている', () => {
  for (const x of C.IDS) {
    for (const y of C.IDS) {
      const m = C.meet(x, y), j = C.join(x, y);
      assert.ok(C.within(m, x) && C.within(m, y) && C.within(x, j) && C.within(y, j), `${x} ${y}`);
      for (const z of C.IDS) {
        if (C.within(z, x) && C.within(z, y)) assert.ok(C.within(z, m), `meet ${x} ${y} ${z}`);
        if (C.within(x, z) && C.within(y, z)) assert.ok(C.within(j, z), `join ${x} ${y} ${z}`);
      }
      assert.equal(C.meet(x, y), C.meet(y, x));
      assert.equal(C.join(x, y), C.join(y, x));
    }
  }
  assert.equal(C.meet('a', 'b'), 'and');
  assert.equal(C.join('a', 'b'), 'or');
  assert.equal(C.meet('implies', 'converse'), 'xnor');
  assert.equal(C.join('implies', 'converse'), 'true');
  assert.equal(C.meet('b', 'or'), 'b');
  assert.equal(C.join('b', 'or'), 'or');
  assert.equal(C.meet('a', 'nota'), 'false');
  assert.equal(C.join('implies', 'anotb'), 'true');
});

test('判定：緩くなった・厳しくなった・どちらでもない・同じと、各場合の変化', () => {
  const r = C.compare('and', 'or');
  assert.equal(r.verdict, 'looser');
  assert.deepEqual(r.rows.map((x) => x.change), [null, 'gained', 'gained', null]);
  assert.equal(C.compare('or', 'and').verdict, 'stricter');
  assert.deepEqual(C.compare('or', 'and').rows.map((x) => x.change), [null, 'lost', 'lost', null]);
  const n = C.compare('implies', 'converse');
  assert.equal(n.verdict, 'neither');
  assert.deepEqual([n.gained, n.lost], [1, 1]);
  // A＝F、B＝T の行（3行目）は、A→B では真、B→A では偽
  assert.deepEqual([n.rows[2].a, n.rows[2].b, n.rows[2].before, n.rows[2].after, n.rows[2].change], [false, true, true, false, 'lost']);
  assert.equal(C.compare('a', 'nor').verdict, 'neither');
  assert.equal(C.compare('and', 'and').verdict, 'same');
  for (const x of C.IDS) {
    for (const y of C.IDS) {
      const v = C.compare(x, y).verdict;
      const rel = C.relation(x, y);
      assert.equal(v, { same: 'same', looser: 'looser', stricter: 'stricter', incomparable: 'neither' }[rel], `${x} ${y}`);
    }
  }
});

test('線をたどる道：比べられる組は、隣の段へ1本ずつ進む。比べられない組は null', () => {
  assert.deepEqual(C.path('and', 'or'), ['and', 'a', 'or']);
  assert.deepEqual(C.path('or', 'and'), ['or', 'b', 'and']);
  assert.deepEqual(C.path('and', 'and'), ['and']);
  assert.equal(C.path('implies', 'converse'), null);
  const edgeSet = new Set(C.edges().map((e) => e.join(' ')));
  for (const x of C.IDS) {
    for (const y of C.IDS) {
      const p = C.path(x, y);
      if (!p) continue;
      assert.equal(p.length - 1, Math.abs(C.op(x).rank - C.op(y).rank), `${x} ${y}`);
      for (let i = 1; i < p.length; i++) {
        assert.ok(edgeSet.has([p[i - 1], p[i]].join(' ')) || edgeSet.has([p[i], p[i - 1]].join(' ')), `${x} ${y}`);
      }
    }
  }
});

test('場面：5つの場面の初めの判定と、種類と判定の16文のキー', () => {
  const verdicts = Object.fromEntries(C.SCENES.map((s) => [s.id, C.compare(s.before, s.after).verdict]));
  assert.deepEqual(verdicts, { permit: 'stricter', detect: 'stricter', implication: 'neither', recovery: 'stricter', free: 'stricter' });
  const keys = C.KINDS.flatMap((k) => C.VERDICTS.map((v) => C.sentenceKey(k, v)));
  assert.equal(new Set(keys).size, 16);
  assert.equal(C.sentenceKey('detect', 'looser'), 'say.detect.looser');
  assert.throws(() => C.sentenceKey('other', 'looser'));
  for (const s of C.SCENES) assert.ok(C.KINDS.includes(s.kind), s.id);
});

test('代数標準形：1次以下が8個、ABの項を含むのが8個。つり合いの6個はすべて1次以下', () => {
  assert.equal(C.IDS.filter((id) => C.degree(id) <= 1).length, 8);
  assert.equal(C.IDS.filter((id) => C.degree(id) === 2).length, 8);
  const balanced = C.IDS.filter(C.balanced);
  assert.deepEqual(balanced, C.ORDER[2]);
  assert.equal(balanced.length, 6);
  for (const id of balanced) assert.ok(C.degree(id) <= 1, id);
  // 真になる場合の数が奇数の段は AB の項を含み、偶数の段は1次以下
  for (const id of C.IDS) assert.equal(C.degree(id) === 2, C.op(id).rank % 2 === 1, id);
  assert.equal(C.anfText('and'), 'AB');
  assert.equal(C.anfText('or'), 'A⊕B⊕AB');
  assert.equal(C.anfText('xor'), 'A⊕B');
  assert.equal(C.anfText('xnor'), '1⊕A⊕B');
  assert.equal(C.anfText('nand'), '1⊕AB');
  assert.equal(C.anfText('false'), '0');
  // 代数標準形の式を計算すると、元の真理値表に戻る
  for (const id of C.IDS) {
    const c = C.anf(id);
    const values = C.CASES.map(([a, b]) => Boolean(c.one ^ (c.a & a) ^ (c.b & b) ^ (c.ab & a & b)));
    assert.deepEqual(values, C.op(id).bits, id);
  }
});

test('3入力の多数決は、つり合い（8つの場合のうち4つが真）と2次を両立する', () => {
  const cases = [];
  for (let n = 0; n < 8; n++) cases.push([n >> 2 & 1, n >> 1 & 1, n & 1]);
  const maj = cases.map(([a, b, c]) => (a + b + c >= 2 ? 1 : 0));
  assert.equal(maj.filter(Boolean).length, 4);
  // 代数標準形 AB⊕BC⊕CA
  assert.deepEqual(cases.map(([a, b, c]) => (a & b) ^ (b & c) ^ (c & a)), maj);
});

test('NAND だけで作る：¬A・A∧B・A∨B', () => {
  const nand = (x, y) => x.map((v, i) => !(v && y[i]));
  const A = C.op('a').bits, B = C.op('b').bits;
  assert.equal(C.byBits(nand(A, A)), 'nota');
  assert.equal(C.byBits(nand(nand(A, B), nand(A, B))), 'and');
  assert.equal(C.byBits(nand(nand(A, A), nand(B, B))), 'or');
});

test('共有するリンク：lang を除き、選んだ演算を順に sel へ入れ、#diagram を開く。ファイルで開いたときは公開版のアドレス', () => {
  const base = 'https://example.org/sixteen-gate-lattice/index.html';
  assert.equal(C.shareUrl(base + '?lang=en&sel=and#reference', ['implies', 'anotb']), base + '?sel=implies,anotb#diagram');
  assert.equal(C.shareUrl(base + '?sel=or&lang=ja#rules', ['b']), base + '?sel=b#diagram');
  assert.equal(C.shareUrl(base + '?lang=ja#diagram', []), base + '#diagram');
  const pub = 'https://ipusiron.github.io/sixteen-gate-lattice/';
  const local = C.shareUrl('file:///work/index.html?lang=en', ['xor'], pub);
  assert.equal(local, pub + '?sel=xor#diagram');
  assert.equal(C.shareUrl(base + '?lang=en', ['a'], pub), base + '?sel=a#diagram'); // http(s) で開いているときはそのアドレス
  assert.equal(C.shareUrl('file:///work/index.html', ['xor']), 'file:///work/index.html?sel=xor#diagram'); // 公開版のアドレスがないとき
  for (const url of [local, C.shareUrl(base + '?lang=en', ['and', 'or'])]) {
    assert.doesNotMatch(url, /lang=/);
    assert.match(url, /[?&]sel=/);
  }
});
