/* Sixteen Gate Lattice - MIT (c) 2026 ipusiron. */
// 計算部：2つの条件 A・B から作れる16の論理演算の真理値表・図の段と並び・線・含む関係・2つの AND と OR・
// 変更の判定・代数標準形の次数。DOM に触れず、ほかのファイルを読まない（テストから直接呼ぶ）。
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LatticeCore = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // 4つの場合（A, B）の順。真理値表・ベン図・表はすべてこの順（TT・TF・FT・FF）で並べる
  const CASES = Object.freeze([[true, true], [true, false], [false, true], [false, false]].map((c) => Object.freeze(c)));
  const CASE_LABELS = Object.freeze(['TT', 'TF', 'FT', 'FF']);

  // 16個の演算。bits は CASES の順に、その場合に真（1）か偽（0）か
  const DEFS = [
    ['true', '1111'], ['or', '1110'], ['converse', '1101'], ['implies', '1011'], ['nand', '0111'],
    ['a', '1100'], ['b', '1010'], ['xnor', '1001'], ['xor', '0110'], ['notb', '0101'], ['nota', '0011'],
    ['and', '1000'], ['anotb', '0100'], ['notab', '0010'], ['nor', '0001'], ['false', '0000'],
  ];
  const OPS = Object.freeze(DEFS.map(([id, s]) => {
    const bits = Object.freeze(Array.from(s, (ch) => ch === '1'));
    return Object.freeze({ id, bits, rank: bits.filter(Boolean).length });
  }));
  const IDS = Object.freeze(OPS.map((o) => o.id));
  const BY_ID = new Map(OPS.map((o) => [o.id, o]));

  // 図の段（上から、真になる場合の数が4・3・2・1・0）と、段の中の並び（左から）。
  // 線の交わりが最も少ない並び（22カ所）で、どの演算も、図を180度回した位置に自分の否定が来る
  const RANKS = Object.freeze([4, 3, 2, 1, 0]);
  const ORDER = Object.freeze({
    4: Object.freeze(['true']),
    3: Object.freeze(['or', 'converse', 'implies', 'nand']),
    2: Object.freeze(['a', 'b', 'xnor', 'xor', 'notb', 'nota']),
    1: Object.freeze(['and', 'anotb', 'notab', 'nor']),
    0: Object.freeze(['false']),
  });

  // 記号での書き方（1つ目が主な書き方。2つ目は同じ演算の別の書き方）と、図の印の名前
  const NOTATION = Object.freeze({
    true: ['⊤'], or: ['A∨B'], converse: ['B→A', 'A∨¬B'], implies: ['A→B', '¬A∨B'], nand: ['¬(A∧B)'],
    a: ['A'], b: ['B'], xnor: ['A↔B'], xor: ['A⊕B'], notb: ['¬B'], nota: ['¬A'],
    and: ['A∧B'], anotb: ['A∧¬B'], notab: ['¬A∧B'], nor: ['¬(A∨B)'], false: ['⊥'],
  });
  // 図の印の名前（常に真・常に偽は言語ごとの辞書で出す）
  const LABELS = Object.freeze({
    or: 'OR', converse: 'B→A', implies: 'A→B', nand: 'NAND', a: 'A', b: 'B', xnor: 'XNOR', xor: 'XOR',
    notb: '¬B', nota: '¬A', and: 'AND', anotb: 'A∧¬B', notab: '¬A∧B', nor: 'NOR',
  });
  // 英語の名前（日本語の画面の詳しい欄に出す）
  const EN_NAMES = Object.freeze({
    true: 'Always true', or: 'OR', converse: 'Converse implication', implies: 'Implication', nand: 'NAND',
    a: 'A', b: 'B', xnor: 'XNOR (equivalence)', xor: 'XOR', notb: 'NOT B', nota: 'NOT A', and: 'AND',
    anotb: 'Nonimplication', notab: 'Converse nonimplication', nor: 'NOR', false: 'Always false',
  });

  function op(id) {
    const o = BY_ID.get(id);
    if (!o) throw new Error('unknown operation: ' + id);
    return o;
  }
  function byBits(bits) {
    const found = OPS.find((o) => o.bits.every((b, i) => b === Boolean(bits[i])));
    return found ? found.id : null;
  }
  function position(id) {
    const r = op(id).rank;
    return { rank: r, index: ORDER[r].indexOf(id), count: ORDER[r].length };
  }
  // 段と並びのとおりに、上の段から並べた16個（Tab キーで移る順）
  function topDown() {
    return RANKS.flatMap((r) => ORDER[r]);
  }

  // x の真になる場合が、すべて y でも真（x ⊆ y）
  function within(x, y) {
    const bx = op(x).bits, by = op(y).bits;
    return bx.every((b, i) => !b || by[i]);
  }
  // 選んだ演算 sel から見た other：同じ・緩い（sel が真なら other も必ず真）・厳しい（other が真なら sel も必ず真）・比べられない
  function relation(sel, other) {
    if (sel === other) return 'same';
    if (within(sel, other)) return 'looser';
    if (within(other, sel)) return 'stricter';
    return 'incomparable';
  }
  // 選んだ演算自身は数えない
  function countRelations(sel) {
    const counts = { looser: 0, stricter: 0, incomparable: 0 };
    for (const id of IDS) if (id !== sel) counts[relation(sel, id)] += 1;
    return counts;
  }

  // 線：真になる場合が1つだけ違う2つ。[上の演算, 下の演算]（32本）
  function edges() {
    const out = [];
    for (let i = 0; i < OPS.length; i++) {
      for (let j = i + 1; j < OPS.length; j++) {
        const x = OPS[i], y = OPS[j];
        if (x.bits.filter((b, k) => b !== y.bits[k]).length !== 1) continue;
        out.push(x.rank > y.rank ? [x.id, y.id] : [y.id, x.id]);
      }
    }
    return out;
  }

  // 2つの AND（両方を満たす）と OR（どちらかを満たす）
  function meet(x, y) {
    return byBits(op(x).bits.map((b, i) => b && op(y).bits[i]));
  }
  function join(x, y) {
    return byBits(op(x).bits.map((b, i) => b || op(y).bits[i]));
  }
  // 否定と双対（A と B を否定して入れ、結果も否定したもの）
  function negation(id) {
    return byBits(op(id).bits.map((b) => !b));
  }
  function dual(id) {
    const value = (a, b) => op(id).bits[CASES.findIndex((c) => c[0] === a && c[1] === b)];
    return byBits(CASES.map(([a, b]) => !value(!a, !b)));
  }
  // 図を180度回した位置
  function rotated(id) {
    const p = position(id);
    return ORDER[4 - p.rank][p.count - 1 - p.index];
  }

  // 変更前から変更後への判定：緩くなった・厳しくなった・どちらでもない・同じ。各場合の変化（gained＝当てはまるようになった、lost＝外れた）
  function compare(before, after) {
    const b = op(before).bits, a = op(after).bits;
    const rows = CASES.map((c, i) => ({
      a: c[0], b: c[1], before: b[i], after: a[i],
      change: !b[i] && a[i] ? 'gained' : b[i] && !a[i] ? 'lost' : null,
    }));
    const gained = rows.filter((r) => r.change === 'gained').length;
    const lost = rows.filter((r) => r.change === 'lost').length;
    const verdict = !gained && !lost ? 'same' : gained && !lost ? 'looser' : lost && !gained ? 'stricter' : 'neither';
    return { verdict, rows, gained, lost };
  }
  // 線をたどる道（比べられる2つのときだけ。場合を1つずつ TT・TF・FT・FF の順に足すか外す）。比べられなければ null
  function path(from, to) {
    const rel = relation(from, to);
    if (rel === 'incomparable') return null;
    const out = [from];
    const bits = op(from).bits.slice();
    const target = op(to).bits;
    for (let i = 0; i < bits.length; i++) {
      if (bits[i] === target[i]) continue;
      bits[i] = target[i];
      out.push(byBits(bits));
    }
    return out;
  }

  // 場面：種類（許可・検知・復旧・自由）と、初めの変更前・変更後
  const SCENES = Object.freeze([
    Object.freeze({ id: 'permit', kind: 'permit', before: 'or', after: 'and' }),
    Object.freeze({ id: 'detect', kind: 'detect', before: 'or', after: 'and' }),
    Object.freeze({ id: 'implication', kind: 'free', before: 'implies', after: 'converse' }),
    Object.freeze({ id: 'recovery', kind: 'recovery', before: 'or', after: 'and' }),
    Object.freeze({ id: 'free', kind: 'free', before: 'or', after: 'and' }),
  ]);
  const KINDS = Object.freeze(['permit', 'detect', 'recovery', 'free']);
  const VERDICTS = Object.freeze(['looser', 'stricter', 'neither', 'same']);
  // 判定の意味を場面の種類で読み替えた文のキー
  function sentenceKey(kind, verdict) {
    if (!KINDS.includes(kind) || !VERDICTS.includes(verdict)) throw new Error('unknown kind or verdict');
    return `say.${kind}.${verdict}`;
  }

  // 代数標準形（T＝1、F＝0。XOR と AND の式）の係数：定数・A・B・AB
  function anf(id) {
    const f = op(id).bits.map(Number); // TT, TF, FT, FF
    return { one: f[3], a: f[1] ^ f[3], b: f[2] ^ f[3], ab: f[0] ^ f[1] ^ f[2] ^ f[3] };
  }
  function anfText(id) {
    const c = anf(id);
    const terms = [c.one && '1', c.a && 'A', c.b && 'B', c.ab && 'AB'].filter(Boolean);
    return terms.length ? terms.join('⊕') : '0';
  }
  // 次数：AB の項があれば2、A か B があれば1、定数なら0
  function degree(id) {
    const c = anf(id);
    return c.ab ? 2 : c.a || c.b ? 1 : 0;
  }
  // つり合い：4つの場合のうち、真と偽が2つずつ
  function balanced(id) {
    return op(id).rank === 2;
  }

  // 共有するリンク：今のURLから lang を除き、選んだ演算を順に sel へ入れ、「図で見る」タブ（#diagram）を開く形にする
  // ファイルを直接開いているとき（file:// など）は、手元のパスでなく公開版のアドレス publicUrl を使う
  function shareUrl(href, sel, publicUrl) {
    const from = new URL(href);
    const url = /^https?:$/.test(from.protocol) || !publicUrl ? from : new URL(publicUrl);
    if (url !== from) url.search = from.search;
    url.searchParams.delete('lang');
    if (sel && sel.length) url.searchParams.set('sel', sel.join(','));
    else url.searchParams.delete('sel');
    url.hash = 'diagram';
    return url.href.replace(/%2C/g, ',');
  }

  return Object.freeze({
    CASES, CASE_LABELS, OPS, IDS, RANKS, ORDER, NOTATION, LABELS, EN_NAMES, SCENES, KINDS, VERDICTS,
    op, byBits, position, topDown, within, relation, countRelations, edges, meet, join, negation, dual, rotated,
    compare, path, sentenceKey, anf, anfText, degree, balanced, shareUrl,
  });
}));
