/* Sixteen Gate Lattice - MIT (c) 2026 ipusiron. */
// 図を SVG の要素で組む（文字は textContent で入れ、HTML として解釈しない）。色は style.css のクラスで付ける。
// 16の演算の図（広い画面はベン図付きの印、狭い画面は名前だけの印）、ベン図、矢印、座学のカード11の帰着の図。
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./lattice-core.js'));
  else root.LatticeDiagram = factory(root.LatticeCore);
}(typeof globalThis !== 'undefined' ? globalThis : this, function (Core) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  let uid = 0;

  function S(tag, attrs, parent) {
    const el = parent.ownerDocument.createElementNS(NS, tag);
    for (const [name, value] of Object.entries(attrs || {})) {
      if (value === null || value === undefined) continue;
      el.setAttribute(name, String(value));
    }
    parent.appendChild(el);
    return el;
  }
  function text(parent, x, y, content, attrs) {
    const el = S('text', Object.assign({ x, y }, attrs || {}), parent);
    el.textContent = content;
    return el;
  }
  const round = (n) => Math.round(n * 10) / 10;

  // 文字の幅の見積もり（全角は1文字ぶん、半角は0.6文字ぶん）
  function textWidth(s, fs) {
    return Array.from(String(s)).reduce((w, ch) => w + (/[　-鿿＀-￯]/.test(ch) ? fs : fs * 0.6), 0);
  }
  // 句（split が返す切れ目）ごとに詰めて、maxWidth に収まる行に分ける
  function wrap(content, maxWidth, fs, split) {
    const pieces = split(content);
    const lines = [];
    let line = '';
    for (const piece of pieces) {
      const next = line + piece;
      if (line && textWidth(next.trimEnd(), fs) > maxWidth) { lines.push(line.trimEnd()); line = piece.trimStart(); } else line = next;
    }
    if (line) lines.push(line.trimEnd());
    return lines;
  }

  // ===== ベン図：四角い枠の中に左の円A・右の円B。枠の中で円の外は「AもBも偽」。bits は TT・TF・FT・FF =====
  function venn(parent, x, y, w, h, bits, withNames) {
    const g = S('g', { class: 'venn' }, parent);
    const id = 'venn-clip-' + (++uid);
    const r = h * 0.36, ax = x + w * 0.39, bx = x + w * 0.61, cy = y + h / 2;
    const on = (b) => (b ? 'venn-on' : 'venn-off');
    S('rect', { x: round(x), y: round(y), width: round(w), height: round(h), class: on(bits[3]) }, g);
    const clip = S('clipPath', { id }, S('defs', {}, g));
    S('circle', { cx: round(ax), cy: round(cy), r: round(r) }, clip);
    S('circle', { cx: round(ax), cy: round(cy), r: round(r), class: on(bits[1]) }, g);
    S('circle', { cx: round(bx), cy: round(cy), r: round(r), class: on(bits[2]) }, g);
    S('circle', { cx: round(bx), cy: round(cy), r: round(r), class: on(bits[0]), 'clip-path': `url(#${id})` }, g);
    S('circle', { cx: round(ax), cy: round(cy), r: round(r), class: 'venn-edge' }, g);
    S('circle', { cx: round(bx), cy: round(cy), r: round(r), class: 'venn-edge' }, g);
    S('rect', { x: round(x), y: round(y), width: round(w), height: round(h), class: 'venn-edge' }, g);
    if (withNames) {
      const fs = Math.max(12, Math.round(h * 0.16));
      text(g, round(ax - r * 0.72), round(y + fs + 3), 'A', { class: 'venn-name', 'font-size': fs, 'text-anchor': 'middle' });
      text(g, round(bx + r * 0.72), round(y + fs + 3), 'B', { class: 'venn-name', 'font-size': fs, 'text-anchor': 'middle' });
    }
    return g;
  }
  // ベン図だけの SVG（詳しい欄）
  function vennSvg(parent, bits, w, h, label) {
    const svg = S('svg', { viewBox: `0 0 ${w} ${h}`, width: w, height: h, class: 'venn-big', role: 'img', 'aria-label': label }, parent);
    venn(svg, 1, 1, w - 2, h - 2, bits, true);
    return svg;
  }

  // ===== 16の演算の図の寸法 =====
  // wide：ベン図付きの印（約92×84・名前15px）。narrow：名前だけの印（44px以上・名前12px）。
  // narrow で段の数を左に置く幅がないときは、段の数を各段の左上に置く
  function layout(width, wide, labelOf) {
    const W = Math.max(250, Math.floor(width));
    let labelCol, above, fs, nw, nh, pitch, top;
    if (wide) {
      labelCol = 40; above = false; fs = 15; nh = 84;
      nw = Math.min(92, Math.floor((W - labelCol) / 6 - 8));
      pitch = nh + 46; top = 10;
    } else {
      fs = 12; labelCol = 30; above = false;
      if ((W - labelCol) / 6 < 48) { labelCol = 0; above = true; }
      const s = Math.max(44, Math.min(56, Math.floor((W - labelCol) / 6 - 3)));
      nw = s; nh = s; pitch = s + (above ? 34 : 30); top = above ? 20 : 8;
    }
    const size = {};
    const pos = {};
    for (const r of Core.RANKS) {
      const ids = Core.ORDER[r];
      ids.forEach((id, i) => {
        const w = ids.length === 1 ? Math.max(nw, Math.ceil(textWidth(labelOf(id), fs) + 18)) : nw;
        size[id] = { w, h: nh };
        pos[id] = [round(labelCol + (i + 0.5) * (W - labelCol) / ids.length), round(top + (4 - r) * pitch + nh / 2)];
      });
    }
    return { W, H: Math.ceil(top + 4 * pitch + nh + 10), labelCol, above, fs, nw, nh, pitch, top, size, pos, wide };
  }

  // opts: { width, wide, labelOf(id), rankText(r), interactive, ariaLabel }
  function build(container, opts) {
    const L = layout(opts.width, opts.wide, opts.labelOf);
    const svg = S('svg', {
      viewBox: `0 0 ${L.W} ${L.H}`, width: L.W, height: L.H, class: 'lattice ' + (L.wide ? 'wide' : 'narrow'),
      role: opts.interactive ? 'group' : 'img', 'aria-label': opts.ariaLabel,
    }, container);
    const hatchId = 'hatch-' + (++uid);
    const pattern = S('pattern', { id: hatchId, width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, S('defs', {}, svg));
    S('rect', { width: 7, height: 7, class: 'hatch-bg' }, pattern);
    S('line', { x1: 0, y1: 0, x2: 0, y2: 7, class: 'hatch-line' }, pattern);
    // つり合いの帯（真になる場合が2/4の段）
    const rowY = (r) => L.top + (4 - r) * L.pitch;
    const band = S('rect', { x: round(L.labelCol + 2), y: round(rowY(2) - 7), width: round(L.W - L.labelCol - 4), height: L.nh + 14, rx: 10,
      class: 'balance-band' }, svg);
    // 段の数（4/4〜0/4）
    for (const r of Core.RANKS) {
      if (L.above) text(svg, 2, round(rowY(r) - 6), opts.rankText(r), { class: 'rank-label', 'font-size': 12 });
      else {
        text(svg, L.labelCol - 6, round(rowY(r) + L.nh / 2 + 4), opts.rankText(r),
          { class: 'rank-label', 'font-size': L.wide ? 13 : 12, 'text-anchor': 'end' });
      }
    }
    // 線（下に置く）・道の矢印の層・印・矢印の先の層（上に置く）
    const edgeLayer = S('g', { class: 'edges' }, svg);
    const edges = Core.edges().map(([hi, lo]) => {
      const [x1, y1] = L.pos[hi], [x2, y2] = L.pos[lo];
      return { hi, lo, el: S('line', { x1, y1, x2, y2, class: 'edge' }, edgeLayer) };
    });
    const nodeLayer = S('g', { class: 'nodes' }, svg);
    const nodes = new Map();
    for (const id of Core.topDown()) {
      const [cx, cy] = L.pos[id];
      const { w, h } = L.size[id];
      const x = round(cx - w / 2), y = round(cy - h / 2);
      const g = S('g', { class: 'node', 'data-id': id }, nodeLayer);
      if (opts.interactive) { g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); }
      S('rect', { x: x - 7, y: y - 7, width: w + 14, height: h + 14, rx: 12, class: 'same-ring' }, g);
      S('rect', { x: x - 4, y: y - 4, width: w + 8, height: h + 8, rx: 10, class: 'focus-ring' }, g);
      S('rect', { x, y, width: w, height: h, rx: 8, class: 'frame' }, g);
      S('rect', { x, y, width: w, height: h, rx: 8, class: 'hatch', fill: `url(#${hatchId})` }, g);
      S('rect', { x: x + 5, y: y + 1, width: w - 10, height: 5, rx: 2, class: 'bar-top' }, g);
      S('rect', { x: x + 5, y: y + h - 6, width: w - 10, height: 5, rx: 2, class: 'bar-bottom' }, g);
      if (L.wide) {
        const vw = Math.min(72, w - 18), vh = Math.round(vw * 0.6);
        venn(g, round(cx - vw / 2), y + 9, vw, vh, Core.op(id).bits, false);
      }
      const labelY = L.wide ? y + h - 10 : cy + L.fs * 0.36;
      text(g, cx, round(labelY), opts.labelOf(id), { class: 'label', 'font-size': L.fs, 'text-anchor': 'middle' });
      const cornerFs = L.wide ? 14 : 12;
      text(g, x + 2, round(y - 3), '', { class: 'corner-left', 'font-size': cornerFs });
      text(g, x + w - 2, round(y - 3), '', { class: 'corner-right', 'font-size': cornerFs, 'text-anchor': 'end' });
      nodes.set(id, g);
    }
    const arrowLayer = S('g', { class: 'arrows' }, svg);
    return { svg, layout: L, nodes, edges, band, arrowLayer };
  }

  // ===== 矢印（多角形の先。marker は使わない） =====
  function head(layer, tip, from, size, cls) {
    const dx = tip[0] - from[0], dy = tip[1] - from[1];
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const bx = tip[0] - ux * size, by = tip[1] - uy * size;
    const px = -uy * size * 0.55, py = ux * size * 0.55;
    const pts = [tip, [bx + px, by + py], [bx - px, by - py]].map((p) => `${round(p[0])},${round(p[1])}`).join(' ');
    return S('polygon', { points: pts, class: cls }, layer);
  }
  // 印の中心から target の方向へ出た線が、印の枠（少し外）と交わる点
  function edgePoint(d, id, target, margin) {
    const [cx, cy] = d.layout.pos[id];
    const { w, h } = d.layout.size[id];
    const dx = target[0] - cx, dy = target[1] - cy;
    const sx = dx ? (w / 2 + margin) / Math.abs(dx) : Infinity;
    const sy = dy ? (h / 2 + margin) / Math.abs(dy) : Infinity;
    const s = Math.min(sx, sy);
    return [cx + dx * s, cy + dy * s];
  }
  // 変更前から変更後への矢印。道（path）があれば線の上をたどり、最後の線に先を付ける。なければ印の外を通る弧
  function drawChange(d, before, after, verdict) {
    d.arrowLayer.replaceChildren();
    for (const e of d.edges) e.el.classList.remove('path');
    if (verdict === 'same') return;
    const cls = 'arrow ' + verdict;
    const route = Core.path(before, after);
    if (route) {
      for (let i = 1; i < route.length; i++) {
        const e = d.edges.find((x) => (x.hi === route[i - 1] && x.lo === route[i]) || (x.lo === route[i - 1] && x.hi === route[i]));
        if (e) e.el.classList.add('path', verdict);
      }
      const last = route[route.length - 2];
      const from = d.layout.pos[last];
      const tip = edgePoint(d, after, from, 3);
      head(d.arrowLayer, tip, from, 13, cls + ' arrow-head');
      return;
    }
    const p0 = d.layout.pos[before], p1 = d.layout.pos[after];
    let c;
    if (p0[1] === p1[1]) {
      c = [(p0[0] + p1[0]) / 2, p0[1] - d.layout.size[before].h / 2 - d.layout.pitch * 0.75];
    } else {
      const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
      const len = Math.hypot(dx, dy);
      let nx = -dy / len, ny = dx / len;
      // 図の外側（中心から離れる側）へふくらませる
      if ((mx + nx - d.layout.W / 2) ** 2 < (mx - nx - d.layout.W / 2) ** 2) { nx = -nx; ny = -ny; }
      c = [mx + nx * len * 0.3, my + ny * len * 0.3];
    }
    const start = edgePoint(d, before, c, 3);
    const end = edgePoint(d, after, c, 4);
    const dAttr = `M${round(start[0])} ${round(start[1])} Q${round(c[0])} ${round(c[1])} ${round(end[0])} ${round(end[1])}`;
    S('path', { d: dAttr, class: 'arrow-halo' }, d.arrowLayer);
    S('path', { d: dAttr, class: cls + ' arrow-line' }, d.arrowLayer);
    head(d.arrowLayer, end, c, 13, cls + ' arrow-head');
  }

  // ===== 座学のカード11：素因数分解のアルゴリズム F を部品にして、RSA問題を解くアルゴリズム R を組む図 =====
  // 外の箱 R に上から c と (N, e) が入り、N → F → p, q → 拡張ユークリッドの互除法 → d → m＝c^d mod N → m が出る
  function buildReduction(container, opts) {
    const W = Math.max(226, Math.min(560, Math.floor(opts.width)));
    const fs = 13, lh = 18;
    // 左の通り道＝c、右の2本＝N と e。箱はその間に置く
    const laneC = 18, laneN = W - 34, laneE = W - 18, x0 = 40, x1 = W - 48, xc = (x0 + x1) / 2;
    const svg = S('svg', { viewBox: `0 0 ${W} 100`, width: W, height: 100, class: 'reduction', role: 'img', 'aria-label': opts.ariaLabel }, container);
    const lines = (s, max) => wrap(s, max, fs, opts.split);
    const writeLines = (list, x, y, attrs) => list.forEach((l, i) => text(svg, round(x), round(y + i * lh), l, Object.assign({ 'font-size': fs }, attrs)));
    const label = (x, y, s, anchor) => text(svg, round(x), round(y), s, { 'font-size': fs, class: 'io', 'text-anchor': anchor || 'start' });
    const vArrow = (x, y1, y2) => {
      S('line', { x1: round(x), y1: round(y1), x2: round(x), y2: round(y2 - 9), class: 'flow' }, svg);
      head(svg, [x, y2], [x, y1], 10, 'flow-head');
    };
    // 通り道から箱の横へ入る矢印（左からか右から）
    const enter = (lane, y, fromRight) => {
      const tip = fromRight ? x1 : x0;
      S('line', { x1: lane, y1: round(y), x2: round(tip + (fromRight ? 9 : -9)), y2: round(y), class: 'flow' }, svg);
      head(svg, [tip, y], [lane, y], 10, 'flow-head');
    };
    const inner = x1 - x0 - 16;
    const box = (y, list, cls) => {
      const h = list.length * lh + 14;
      S('rect', { x: x0, y: round(y), width: round(x1 - x0), height: h, rx: 6, class: 'box ' + cls }, svg);
      if (cls === 'box-f') S('rect', { x: x0 + 4, y: round(y + 4), width: round(x1 - x0 - 8), height: h - 8, rx: 4, class: 'box box-inner' }, svg);
      writeLines(list, xc, y + 7 + lh - 4, { 'text-anchor': 'middle', class: 'box-text' });
      return h;
    };
    // 長い式は、収まらなければ「mod」の前で2行に分ける
    const formula = (s) => (textWidth(s, fs) <= inner ? [s] : s.split(/ (?=\(mod)/));
    // 入力
    label(laneC, 14, 'c', 'middle');
    label((laneN + laneE) / 2, 14, '(N, e)', 'middle');
    const rTop = 26;
    const title = lines(opts.texts.r, laneN - 12 - (laneC + 10));
    writeLines(title, laneC + 10, rTop + 18, { class: 'box-title' });
    let y = rTop + 18 + (title.length - 1) * lh + 16;
    const gap = 34;
    // F（中を見ない箱は二重の枠）。N は右から入る
    const fLines = lines(opts.texts.f1, inner - 4).concat(lines(opts.texts.f2, inner - 4));
    const fTop = y;
    const fh = box(y, fLines, 'box-f');
    const nY = fTop + fh / 2;
    enter(laneN, nY, true);
    label(x1 + 4, nY - 5, 'N');
    y += fh;
    // p, q → p−1, q−1 を計算
    vArrow(xc, y, y + gap);
    label(xc + 8, y + 22, 'p, q');
    y += gap;
    y += box(y, lines(opts.texts.p1, inner), 'box-e');
    // p−1, q−1 と e → 拡張ユークリッドの互除法
    vArrow(xc, y, y + gap);
    label(xc + 8, y + 22, 'p−1, q−1');
    y += gap;
    const eTop = y;
    const eLines = lines(opts.texts.e1, inner).concat(formula('ed≡1 (mod (p−1)(q−1))'), lines(opts.texts.e3, inner));
    const eh = box(y, eLines, 'box-e');
    const eY = eTop + eh / 2;
    enter(laneE, eY, true);
    label(x1 + 4, eY - 5, 'e');
    y += eh;
    // d → m を計算。c は左から、N は右から入る
    vArrow(xc, y, y + gap);
    label(xc + 8, y + 22, 'd');
    y += gap;
    const mTop = y;
    const mh = box(y, lines(opts.texts.m, inner), 'box-m');
    const mY = mTop + mh / 2;
    S('line', { x1: laneC, y1: 20, x2: laneC, y2: round(mY), class: 'flow' }, svg);
    enter(laneC, mY, false);
    S('line', { x1: laneN, y1: 20, x2: laneN, y2: round(mY), class: 'flow' }, svg);
    S('circle', { cx: laneN, cy: round(nY), r: 3, class: 'flow-head' }, svg);
    enter(laneN, mY, true);
    label(x1 + 4, mY - 5, 'N');
    S('line', { x1: laneE, y1: 20, x2: laneE, y2: round(eY), class: 'flow' }, svg);
    y += mh;
    const rBottom = y + 14;
    S('rect', { x: 4, y: rTop, width: W - 8, height: round(rBottom - rTop), rx: 8, class: 'box box-r' }, svg);
    vArrow(xc, y, rBottom + 26);
    label(xc + 8, rBottom + 20, 'm');
    const H = Math.ceil(rBottom + 32);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('height', H);
    // 外の箱を最初に描いたことにする（ほかの線と文字の下に置く）
    svg.insertBefore(svg.querySelector('.box-r'), svg.firstChild);
    return svg;
  }

  // ∀攻撃者∃解き方（攻撃者ごとに別の解き方）と、∃R∀攻撃者（1つのRがどの攻撃者にも使える）を並べる。狭い幅では縦に積む
  function buildQuantifier(container, opts) {
    const W = Math.max(226, Math.min(640, Math.floor(opts.width)));
    const fs = 13, lh = 18, bh = 30, gap = 8;
    const side = W >= 520;
    const P = side ? (W - 16) / 2 : W;
    const svg = S('svg', { viewBox: `0 0 ${W} 100`, width: W, height: 100, class: 'reduction quant', role: 'img', 'aria-label': opts.ariaLabel }, container);
    const box = (x, y, w, label, cls) => {
      S('rect', { x: round(x), y: round(y), width: round(w), height: bh, rx: 6, class: 'box ' + (cls || '') }, svg);
      if (cls === 'box-f') S('rect', { x: round(x + 4), y: round(y + 4), width: round(w - 8), height: bh - 8, rx: 4, class: 'box box-inner' }, svg);
      text(svg, round(x + w / 2), round(y + bh / 2 + fs / 2 - 2), label, { 'font-size': fs, 'text-anchor': 'middle', class: 'box-text' });
    };
    const arrow = (from, tip) => {
      const dx = tip[0] - from[0], dy = tip[1] - from[1], len = Math.hypot(dx, dy);
      S('line', { x1: round(from[0]), y1: round(from[1]), x2: round(tip[0] - dx / len * 9), y2: round(tip[1] - dy / len * 9), class: 'flow' }, svg);
      head(svg, tip, from, 10, 'flow-head');
    };
    // 1つの枠：題・攻撃者3つ・下の箱
    const panel = (x0, y0, title, one) => {
      const lines = wrap(title, P - 8, fs, opts.split);
      lines.forEach((l, i) => text(svg, round(x0 + P / 2), round(y0 + 14 + i * lh), l, { 'font-size': fs, 'text-anchor': 'middle', class: 'box-title' }));
      const top = y0 + 14 + (lines.length - 1) * lh + 14;
      const bw = (P - 2 * gap) / 3, low = top + bh + 46;
      for (let i = 0; i < 3; i++) {
        const x = x0 + i * (bw + gap);
        box(x, top, bw, opts.attacker(i + 1), 'box-a');
        if (!one) {
          box(x, low, bw, opts.solver(i + 1), 'box-s');
          arrow([x + bw / 2, top + bh], [x + bw / 2, low]);
        } else arrow([x + bw / 2, top + bh], [x0 + P / 2 + (i - 1) * Math.min(bw / 2, 40), low]);
      }
      if (one) box(x0, low, P, opts.r, 'box-f');
      return low + bh;
    };
    let H;
    if (side) H = Math.max(panel(0, 0, opts.left, false), panel(P + 16, 0, opts.right, true));
    else H = panel(0, panel(0, 0, opts.left, false) + 18, opts.right, true);
    H = Math.ceil(H + 4);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('height', H);
    return svg;
  }

  // ===== 座学の論理南京錠のカード：AND・OR・NOT・NAND・NOR を、共通の部品（扉・すき間・柱・南京錠・鎖・閂）で描く =====
  // 各図は幅220・高さ140の座標で描き、枠の幅に合わせて拡大する。左が扉（右端だけ見える）、右が柱。
  // 広い幅は3列（上段 AND・OR・NOT、下段 NAND・NOR）、中くらいは2列、狭い幅は縦に積む
  function padlock(g, cx, top, w, h, reach) {
    const r = w * 0.3, up = h * (reach || 0.5);
    const arc = `A${round(r)} ${round(r)} 0 0 1 ${round(cx + r)} ${round(top - up)}`;
    S('path', { d: `M${round(cx - r)} ${top} V${round(top - up)} ${arc} V${top}`, class: 'pad-shackle' }, g);
    S('rect', { x: round(cx - w / 2), y: top, width: w, height: h, rx: 2.5, class: 'pad-body' }, g);
    const cy = top + h * 0.4;
    S('circle', { cx: round(cx), cy: round(cy), r: round(h * 0.12), class: 'pad-hole' }, g);
    const foot = round(cy + h * 0.34);
    S('polygon', { points: `${round(cx - h * 0.09)},${foot} ${round(cx + h * 0.09)},${foot} ${round(cx)},${round(cy)}`, class: 'pad-hole' }, g);
  }
  // 扉（右端が x=92）・すき間・柱（x=112〜132）
  function doorAndPost(g) {
    S('rect', { x: 6, y: 8, width: 86, height: 124, class: 'pad-door' }, g);
    S('rect', { x: 112, y: 2, width: 20, height: 136, class: 'pad-post' }, g);
  }
  // 扉と柱をまたいで巻いた鎖の輪（角の丸い長方形の破線）
  const chainLoop = (g, x, y, w, h) => S('rect', { x, y, width: w, height: h, rx: 7, class: 'pad-chain' }, g);
  // ばねに押される閂。ばねは扉の左の留め具から閂の左端へ。閂は受け金（扉）を通り、柱の受けへ向かう
  function bolt(g, y) {
    S('rect', { x: 10, y: y - 9, width: 6, height: 18, class: 'pad-plate' }, g);
    const pts = [[16, y]];
    for (let i = 1; i <= 6; i++) pts.push([16 + i * 3, y + (i % 2 ? -6 : 6)]);
    pts.push([36, y]);
    S('polyline', { points: pts.map((p) => p.join(',')).join(' '), class: 'pad-spring' }, g);
    S('rect', { x: 36, y: y - 4, width: 52, height: 8, rx: 2, class: 'pad-plate' }, g);
    S('rect', { x: 80, y: y - 7, width: 6, height: 14, class: 'pad-guide' }, g);
    S('rect', { x: 112, y: y - 6, width: 8, height: 12, class: 'pad-keeper' }, g);
    // 閂が飛び出す向き（南京錠を外したとき）
    S('line', { x1: 92, y1: y - 14, x2: 103, y2: y - 14, class: 'flow' }, g);
    head(g, [110, y - 14], [92, y - 14], 7, 'flow-head');
  }
  const hole = (g, cx, y) => S('circle', { cx, cy: y, r: 2.2, class: 'pad-bolthole' }, g);
  const PADLOCK_ART = {
    // 鎖2本を上下に巻き、それぞれの両端を南京錠で留める（閂の代わり）
    and(g) {
      doorAndPost(g);
      for (const y of [34, 92]) {
        chainLoop(g, 70, y - 8, 90, 16);
        padlock(g, 160, y + 2, 22, 18, 0.65);
      }
    },
    // 1本の鎖の輪に南京錠を2つはさむ（鎖—A—鎖—B—鎖で1周）
    or(g) {
      doorAndPost(g);
      chainLoop(g, 70, 34, 104, 74);
      padlock(g, 174, 46, 20, 17, 0.55);
      padlock(g, 174, 84, 20, 17, 0.55);
    },
    // 南京錠のツルが閂の穴を通り、受け金の手前で閂を引いた位置に留める
    not(g) {
      doorAndPost(g);
      bolt(g, 64);
      hole(g, 66, 64);
      padlock(g, 66, 76, 20, 17, 0.75);
    },
    nand(g) {
      doorAndPost(g);
      bolt(g, 64);
      for (const cx of [46, 70]) { hole(g, cx, 64); padlock(g, cx, 76, 18, 16, 0.8); }
    },
    // 閂の穴と扉の受け金を通した鎖の輪に、南京錠を2つはさむ
    nor(g) {
      doorAndPost(g);
      bolt(g, 50);
      hole(g, 66, 50);
      S('path', { d: 'M60 128 V120 A6 6 0 0 1 72 120 V128', class: 'pad-staple' }, g);
      chainLoop(g, 50, 46, 32, 78);
      padlock(g, 50, 82, 16, 14, 0.5);
      padlock(g, 82, 82, 16, 14, 0.5);
    },
  };
  function buildPadlocks(container, opts) {
    const W = Math.max(226, Math.min(780, Math.floor(opts.width)));
    const fs = 13, lh = 18, gapX = 16, cols = W >= 640 ? 3 : W >= 440 ? 2 : 1;
    const P = (W - (cols - 1) * gapX) / cols;
    const s = Math.min(1.3, P / 220);
    const svg = S('svg', { viewBox: `0 0 ${W} 100`, width: W, height: 100, class: 'reduction padlocks', role: 'img', 'aria-label': opts.ariaLabel }, container);
    let y = 0, rowH = 0;
    ['and', 'or', 'not', 'nand', 'nor'].forEach((kind, i) => {
      const col = i % cols;
      if (col === 0 && i) { y += rowH + 16; rowH = 0; }
      const x0 = col * (P + gapX);
      text(svg, round(x0 + P / 2), y + 14, opts.titles[kind], { 'font-size': fs, 'text-anchor': 'middle', class: 'box-title' });
      const art = S('g', { transform: `translate(${round(x0 + (P - 220 * s) / 2)} ${y + 24}) scale(${round(s * 100) / 100})`, class: 'pad-art' }, svg);
      PADLOCK_ART[kind](art);
      const capTop = y + 24 + 140 * s + 18;
      const lines = wrap(opts.captions[kind], P - 8, fs, opts.split);
      lines.forEach((l, j) => text(svg, round(x0 + P / 2), round(capTop + j * lh), l, { 'font-size': fs, 'text-anchor': 'middle', class: 'box-text' }));
      rowH = Math.max(rowH, capTop - y + (lines.length - 1) * lh + 6);
    });
    const H = Math.ceil(y + rowH);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('height', H);
    return svg;
  }

  // ===== 座学の水の流れのカード：弁の直列（AND）と並列（OR）、流体素子の NOR =====
  // 弁の図は幅220の座標で描いて拡大する。流体素子は2つの状態を広い幅で左右に、狭い幅で縦に並べる
  function valve(g, x, y, name, below) {
    S('polygon', { points: `${x - 9},${y - 8} ${x - 9},${y + 8} ${x},${y} ${x + 9},${y - 8} ${x + 9},${y + 8} ${x},${y}`, class: 'water-valve' }, g);
    text(g, x, below ? y + 24 : y - 13, name, { 'font-size': 13, 'text-anchor': 'middle', class: 'box-title' });
  }
  const pipe = (g, d) => S('path', { d, class: 'water-pipe' }, g);
  function waterValves(g, o) {
    text(g, 6, 16, o.and, { 'font-size': 13, class: 'box-text' });
    pipe(g, 'M8 42 H200');
    valve(g, 80, 42, 'A');
    valve(g, 140, 42, 'B');
    head(g, [214, 42], [200, 42], 10, 'water-head');
    text(g, 6, 84, o.or, { 'font-size': 13, class: 'box-text' });
    pipe(g, 'M8 122 H50 V104 H170 V122 H200 M50 122 V140 H170 V122');
    valve(g, 110, 104, 'A');
    valve(g, 110, 140, 'B', true);
    head(g, [214, 122], [200, 122], 10, 'water-head');
  }
  // 流体素子：上が入口（主流）、中ほどで左右の出口に分かれる流路（右の出口が出力、左が排出）。右の壁の上に制御の入口 A・B。
  // 幅200・高さ210の座標。壁は2本の線で描き、主流は壁の内側を通る。on のときは A の制御の噴流が主流を左へ押す
  const rightWallX = (y) => 108 + (y - 40) * 0.48;
  function waterElement(g, o, on) {
    const seg = (y1, y2) => `M${round(rightWallX(y1))} ${y1} L${round(rightWallX(y2))} ${y2}`;
    S('path', { d: 'M92 4 V40 L44 140 V186', class: 'water-wall' }, g);
    S('path', { d: `M108 4 V40 ${seg(40, 50)} ${seg(58, 66)} ${seg(74, 140)} V186`, class: 'water-wall' }, g);
    S('path', { d: 'M80 186 L100 120 L120 186', class: 'water-wall' }, g);
    for (const [y, name] of [[54, 'A'], [70, 'B']]) {
      const xw = rightWallX(y);
      S('path', { d: `M${round(rightWallX(y - 4))} ${y - 4} H184 M${round(rightWallX(y + 4))} ${y + 4} H184`, class: 'water-wall' }, g);
      text(g, 192, y + 5, name, { 'font-size': 13, class: 'box-title' });
      if (on && name === 'A') {
        S('line', { x1: 180, y1: y, x2: round(xw - 2), y2: y, class: 'water-ctrl-on' }, g);
        head(g, [round(xw - 10), y], [180, y], 9, 'water-head');
      }
    }
    const jet = on ? 'M100 6 V40 Q96 60 74 96 L62 130 V176' : 'M100 6 V40 Q104 60 126 96 L138 130 V176';
    S('path', { d: jet, class: 'water-flow' }, g);
    head(g, [on ? 62 : 138, 188], [on ? 62 : 138, 176], 10, 'water-head');
    text(g, 62, 204, o.vent, { 'font-size': 13, 'text-anchor': 'middle', class: 'box-text' });
    text(g, 138, 204, o.out, { 'font-size': 13, 'text-anchor': 'middle', class: 'box-title' });
  }
  function buildWater(container, opts) {
    const W = Math.max(226, Math.min(760, Math.floor(opts.width)));
    const fs = 13, lh = 18, gapX = 16, cols = W >= 440 ? 2 : 1;
    const P = (W - (cols - 1) * gapX) / cols;
    const svg = S('svg', { viewBox: `0 0 ${W} 100`, width: W, height: 100, class: 'reduction water', role: 'img', 'aria-label': opts.ariaLabel }, container);
    const lines = (x, y, s, width, cls) => {
      const list = wrap(s, width, fs, opts.split);
      list.forEach((l, j) => text(svg, round(x), round(y + j * lh), l, { 'font-size': fs, 'text-anchor': 'middle', class: cls || 'box-text' }));
      return list.length;
    };
    // 弁の直列（AND）と並列（OR）
    const s1 = Math.min(1.3, P / 224);
    text(svg, round(W / 2), 14, opts.title1, { 'font-size': fs, 'text-anchor': 'middle', class: 'box-title' });
    waterValves(S('g', { transform: `translate(${round((W - 220 * s1) / 2)} 24) scale(${round(s1 * 100) / 100})`, class: 'pad-art' }, svg), opts);
    let y = 24 + 172 * s1 + 18;
    y += lines(W / 2, y, opts.caption1, Math.min(W, 2 * P) - 8) * lh + 16;
    // 流体素子の NOR：制御なしと A の制御ありを並べる
    text(svg, round(W / 2), round(y + 14), opts.title2, { 'font-size': fs, 'text-anchor': 'middle', class: 'box-title' });
    y += 24;
    const s2 = Math.min(1.2, P / 210);
    let rowTop = y, rowH = 0;
    [[false, opts.stateOff, opts.outT], [true, opts.stateOn, opts.outF]].forEach(([on, state, result], i) => {
      const col = cols === 2 ? i : 0;
      if (cols === 1 && i) { rowTop += rowH + 12; rowH = 0; }
      const x0 = col * (P + gapX);
      const n = lines(x0 + P / 2, rowTop + 14, state, P - 8, 'box-title');
      const artTop = rowTop + 14 + (n - 1) * lh + 10;
      const place = `translate(${round(x0 + (P - 210 * s2) / 2)} ${round(artTop)}) scale(${round(s2 * 100) / 100})`;
      waterElement(S('g', { transform: place, class: 'pad-art' }, svg), opts, on);
      const resY = artTop + 210 * s2 + 18;
      text(svg, round(x0 + P / 2), round(resY), result, { 'font-size': fs, 'text-anchor': 'middle', class: 'box-title' });
      rowH = Math.max(rowH, resY - rowTop + 4);
    });
    y = rowTop + rowH + 16;
    y += lines(W / 2, y, opts.summary, W - 8, 'box-title') * lh + 4;
    y += lines(W / 2, y, opts.caption2, W - 8) * lh;
    const H = Math.ceil(y);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('height', H);
    return svg;
  }

  return Object.freeze({ NS, textWidth, wrap, layout, build, venn, vennSvg, drawChange, buildReduction, buildQuantifier, buildPadlocks, buildWater });
}));
