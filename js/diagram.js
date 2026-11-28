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

  // ===== 座学の論理南京錠のカード：AND・OR と、考案中の NOT・NAND/NOR のスケッチを線画で並べる =====
  // 各図は幅200・高さ130の座標で描き、枠の幅に合わせて拡大する。縦の線は扉の縁。広い幅は2×2、狭い幅は縦に積む
  function padlock(g, cx, top, w, h, angle, reach) {
    const k = S('g', angle ? { transform: `rotate(${angle} ${cx} ${top + h / 2})` } : {}, g);
    const r = w * 0.28, up = h * (reach || 0.45);
    const arc = `A${round(r)} ${round(r)} 0 0 1 ${round(cx + r)} ${round(top - up)}`;
    S('path', { d: `M${round(cx - r)} ${top} V${round(top - up)} ${arc} V${top}`, class: 'pad-shackle' }, k);
    S('rect', { x: round(cx - w / 2), y: top, width: w, height: h, rx: 3, class: 'pad-body' }, k);
    keyhole(k, cx, top + h * 0.4, h);
    return k;
  }
  function keyhole(g, cx, cy, h) {
    S('circle', { cx: round(cx), cy: round(cy), r: round(h * 0.12), class: 'pad-hole' }, g);
    const foot = round(cy + h * 0.34);
    S('polygon', { points: `${round(cx - h * 0.09)},${foot} ${round(cx + h * 0.09)},${foot} ${round(cx)},${round(cy)}`, class: 'pad-hole' }, g);
  }
  function screw(g, cx, cy, r) {
    S('circle', { cx, cy, r, class: 'pad-plate' }, g);
    S('path', { d: `M${cx - r * 0.6} ${cy} H${cx + r * 0.6} M${cx} ${cy - r * 0.6} V${cy + r * 0.6}`, class: 'pad-line' }, g);
  }
  const edge = (g, x) => S('line', { x1: x, y1: 2, x2: x, y2: 128, class: 'pad-edge' }, g);
  const PADLOCK_ART = {
    // 扉の縁をまたぐ掛け金が2本。それぞれの受け金に南京錠を1つずつ掛ける
    and(g) {
      edge(g, 100);
      for (const y of [30, 84]) {
        S('rect', { x: 62, y: y - 6, width: 46, height: 12, rx: 3, class: 'pad-plate' }, g);
        screw(g, 71, y, 3.5);
        S('path', { d: `M108 ${y + 4} V${y - 10} A5 5 0 0 1 118 ${y - 10} V${y + 4}`, class: 'pad-staple' }, g);
        padlock(g, 113, y + 10, 24, 20, 0, 0.55);
      }
    },
    // 2つの南京錠のツルがからみ合って輪になり、扉の縁に掛かる
    or(g) {
      edge(g, 100);
      padlock(g, 80, 70, 34, 30, 20, 1.0);
      padlock(g, 120, 66, 34, 30, -20, 1.0);
    },
    // 縁の左に、ねじ2本で留めた錠の本体。そこから出た棒が縁をまたいで2つの受け金を通り、先にツルの輪がある
    not(g) {
      edge(g, 128);
      for (const cy of [40, 92]) {
        S('ellipse', { cx: 50, cy, rx: 10, ry: 12, class: 'pad-plate' }, g);
        screw(g, 50, cy + (cy < 60 ? -2 : 2), 5);
      }
      S('rect', { x: 18, y: 48, width: 62, height: 36, rx: 2, class: 'pad-body' }, g);
      keyhole(g, 34, 60, 30);
      S('rect', { x: 80, y: 62, width: 70, height: 7, class: 'pad-plate' }, g);
      for (const x of [118, 138]) S('path', { d: `M${x - 4} 48 Q${x + 8} 65.5 ${x - 4} 83`, class: 'pad-guide' }, g);
      S('path', { d: 'M148 58 H162 A12 12 0 0 1 162 82 H148', class: 'pad-shackle' }, g);
    },
    // 縁をはさんで1本の棒。棒は縁の受け金を通り、左右に南京錠が1つずつ掛かる
    nand(g) {
      edge(g, 100);
      S('rect', { x: 22, y: 40, width: 156, height: 7, rx: 3, class: 'pad-plate' }, g);
      for (const x of [92, 100, 108]) S('path', { d: `M${x - 3} 30 Q${x + 5} 43.5 ${x - 3} 57`, class: 'pad-guide' }, g);
      for (const cx of [52, 148]) {
        padlock(g, cx, 58, 34, 28, 0, 0.75);
        screw(g, cx - 23, 76, 4);
        screw(g, cx + 23, 76, 4);
      }
    },
  };
  function buildPadlocks(container, opts) {
    const W = Math.max(226, Math.min(640, Math.floor(opts.width)));
    const fs = 13, lh = 18, gapX = 16, cols = W >= 440 ? 2 : 1;
    const P = (W - (cols - 1) * gapX) / cols;
    const s = Math.min(1.4, P / 200);
    const svg = S('svg', { viewBox: `0 0 ${W} 100`, width: W, height: 100, class: 'reduction padlocks', role: 'img', 'aria-label': opts.ariaLabel }, container);
    let y = 0, rowH = 0;
    ['and', 'or', 'not', 'nand'].forEach((kind, i) => {
      const col = i % cols;
      if (col === 0 && i) { y += rowH + 16; rowH = 0; }
      const x0 = col * (P + gapX);
      text(svg, round(x0 + P / 2), y + 14, opts.titles[kind], { 'font-size': fs, 'text-anchor': 'middle', class: 'box-title' });
      const art = S('g', { transform: `translate(${round(x0 + (P - 200 * s) / 2)} ${y + 24}) scale(${round(s * 100) / 100})`, class: 'pad-art' }, svg);
      PADLOCK_ART[kind](art);
      const capTop = y + 24 + 130 * s + 18;
      const lines = wrap(opts.captions[kind], P - 8, fs, opts.split);
      lines.forEach((l, j) => text(svg, round(x0 + P / 2), round(capTop + j * lh), l, { 'font-size': fs, 'text-anchor': 'middle', class: 'box-text' }));
      rowH = Math.max(rowH, capTop - y + (lines.length - 1) * lh + 6);
    });
    const H = Math.ceil(y + rowH);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('height', H);
    return svg;
  }

  return Object.freeze({ NS, textWidth, wrap, layout, build, venn, vennSvg, drawChange, buildReduction, buildQuantifier, buildPadlocks });
}));
