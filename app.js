/* Sixteen Gate Lattice - MIT (c) 2026 ipusiron. */
// 画面の処理。計算は LatticeCore（js/lattice-core.js）、図は LatticeDiagram（js/diagram.js）、
// 文言は LatticeI18n（js/i18n.js）と LatticeMessages（js/messages.js）に任せる。
// 文字は textContent と要素の組み立てだけで入れる（HTML として解釈しない）。保存するのは言語と明暗だけ。
(function () {
  'use strict';
  const Core = window.LatticeCore;
  const D = window.LatticeDiagram;
  const I18n = window.LatticeI18n;
  const Messages = window.LatticeMessages;
  const t = (key, vars) => I18n.t(key, vars);
  const $ = (id) => document.getElementById(id);
  const THEME_KEY = 'sixteen-gate-lattice.theme';
  const TABS = ['diagram', 'rules', 'reference'];
  const JAPANESE = /[぀-ヿ㐀-鿿]/;
  const wideQuery = window.matchMedia('(min-width: 900px)');

  // 要素を組み立てる（属性は setAttribute、中身は文字か要素）
  function E(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [name, value] of Object.entries(attrs || {})) {
      if (value === null || value === undefined || value === false) continue;
      el.setAttribute(name, value === true ? '' : String(value));
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined || child === '') continue;
      el.append(typeof child === 'string' ? document.createTextNode(child) : child);
    }
    return el;
  }
  function words(text, tag) {
    const el = E(tag || 'span');
    I18n.setText(el, text);
    return el;
  }
  const split = (s) => (JAPANESE.test(s) ? I18n.phrases(s) : s.split(/(?<=\s)/));

  // タブ1とタブ2の選んだ状態は別々に持つ（URL に持つのは、タブと、タブ1で選んだ演算だけ）
  const state = {
    tab: 'diagram',
    sel: ['and'],
    example: true, // 開いた直後の AND は例。利用者が最初に押した演算は、例と置き換える
    crypto: false,
    scene: 'permit',
    before: Core.SCENES[0].before, // 許可のルールの初めの変更前・変更後
    after: Core.SCENES[0].after,
  };

  // ===== 名前 =====
  const labelOf = (id) => Core.LABELS[id] || t('label.' + id);
  const nameOf = (id) => t('opName', { label: labelOf(id), name: t('name.' + id) });
  const tf = (b) => (b ? 'T' : 'F');
  function notation(id) {
    const [main, alt] = Core.NOTATION[id];
    if (!alt) return main;
    return I18n.lang === 'ja' ? `${main}（${alt}）` : `${main} (${alt})`;
  }

  // ===== 見出し・明暗・言語 =====
  function renderThemeButton() {
    const dark = document.documentElement.dataset.theme === 'dark';
    $('theme-label').textContent = t(dark ? 'themeLight' : 'themeDark');
  }
  $('theme').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch (_) { /* 保存は使えなくてもよい */ }
    renderThemeButton();
  });
  $('language').addEventListener('click', () => {
    I18n.set(document, I18n.lang === 'ja' ? 'en' : 'ja');
  });

  // 冒頭の「できること」：600px未満ではたたみ、600px以上では開いたままにする（開閉のボタンも隠す）

  // ===== ヘルプ（<dialog>）：開くと中へフォーカスが移り、Esc・「閉じる」・外側の暗い所で閉じる。閉じたらヘルプのボタンへ戻る =====
  const helpDialog = $('help-dialog');
  $('help').addEventListener('click', () => {
    if (helpDialog.open) return;
    document.documentElement.classList.add('dialog-open'); // 開いている間は後ろをスクロールさせない
    helpDialog.showModal();
    $('help-close').focus();
  });
  function closeHelp(focusHelp = true) {
    document.documentElement.classList.remove('dialog-open');
    if (helpDialog.open) helpDialog.close();
    if (focusHelp) $('help').focus();
  }
  $('help-close').addEventListener('click', () => closeHelp());
  helpDialog.addEventListener('click', (event) => { if (event.target === helpDialog) closeHelp(); });
  helpDialog.addEventListener('cancel', (event) => { event.preventDefault(); closeHelp(); }); // Esc
  helpDialog.addEventListener('close', () => document.documentElement.classList.remove('dialog-open'));
  for (const button of document.querySelectorAll('.help-go')) {
    button.addEventListener('click', () => {
      closeHelp(false);
      selectTab(button.dataset.go, true);
      document.querySelector('.tabs').scrollIntoView({ block: 'nearest' });
    });
  }
  function renderHelp() {
    const names = { diagram: 'tabDiagram', rules: 'tabRules', reference: 'tabReference' };
    for (const button of document.querySelectorAll('.help-go')) {
      I18n.setText(button, t('helpGo', { tab: t(names[button.dataset.go]).replace(/​/g, '') }));
    }
  }

  // ===== タブ =====
  function selectTab(name, focus) {
    if (!TABS.includes(name)) name = 'diagram';
    if (state.tab !== name) resetShare();
    state.tab = name;
    for (const tab of TABS) {
      const button = $('tab-' + tab);
      const on = tab === name;
      button.setAttribute('aria-selected', on ? 'true' : 'false');
      button.tabIndex = on ? 0 : -1;
      $('panel-' + tab).hidden = !on;
    }
    if (focus) $('tab-' + name).focus();
    writeUrl();
    fitFigures();
  }
  for (const tab of TABS) {
    $('tab-' + tab).addEventListener('click', () => selectTab(tab));
    $('tab-' + tab).addEventListener('keydown', (event) => {
      const at = TABS.indexOf(tab);
      const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: TABS.length - 1 }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      selectTab(TABS[(to + TABS.length) % TABS.length], true);
    });
  }
  // ?sel=implies,anotb のように、選んだ演算を順に2つまで持つ（1つ目が①、2つ目が②）。知らない名前は捨てる
  function selFromSearch(search) {
    const raw = new URLSearchParams(search).get('sel');
    if (raw === null) return null;
    const ids = [];
    for (const id of raw.split(',')) if (Core.IDS.includes(id) && !ids.includes(id) && ids.length < 2) ids.push(id);
    return ids;
  }
  function writeUrl() {
    const params = new URLSearchParams(location.search);
    // 開いた直後の例の AND は URL に書かない（書くと、読み込み直したときに例でなくなる）
    if (state.sel.length && !state.example) params.set('sel', state.sel.join(','));
    else params.delete('sel');
    // ?lang= で開いたあとに言語を替えたら、URL の lang も合わせる（読み込み直したときに元の言語へ戻らないように）
    if (params.has('lang')) params.set('lang', I18n.lang);
    const query = params.toString().replace(/%2C/g, ',');
    const url = (query ? '?' + query : location.pathname) + '#' + state.tab;
    if (location.search + location.hash !== (query ? '?' + query : '') + '#' + state.tab) {
      try { history.replaceState(null, '', url); } catch (_) { /* 履歴を更新できなくても図を描き直す */ }
    }
  }
  const tabFromHash = () => {
    const h = location.hash.replace('#', '');
    return TABS.includes(h) ? h : 'diagram';
  };
  window.addEventListener('hashchange', () => selectTab(tabFromHash()));

  // ===== 図の組み立て：枠の幅が変わったときと、言語を替えたときに組み直す =====
  const built = { figure: null, rules: null, reduction: null, quant: null, padlock: null, water: null };
  let diag = null, rulesDiag = null;
  function widthOf(box) { return Math.floor(box.clientWidth); }
  function buildFigure(force) {
    const box = $('figure');
    const width = widthOf(box);
    const key = width + (wideQuery.matches ? 'w' : 'n') + I18n.lang;
    if (!width || (!force && built.figure === key)) return;
    built.figure = key;
    const focused = document.activeElement && document.activeElement.closest ? document.activeElement.closest('#figure .node') : null;
    box.replaceChildren();
    diag = D.build(box, { width, wide: wideQuery.matches, labelOf, rankText: (r) => r + '/4', interactive: true, ariaLabel: t('figureLabel') });
    renderDiagram();
    if (focused) diag.nodes.get(focused.dataset.id).focus();
  }
  function buildRulesFigure(force) {
    const box = $('rules-figure');
    const width = widthOf(box);
    const key = width + (wideQuery.matches ? 'w' : 'n') + I18n.lang;
    if (!width || (!force && built.rules === key)) return;
    built.rules = key;
    box.replaceChildren();
    rulesDiag = D.build(box, { width, wide: wideQuery.matches, labelOf, rankText: (r) => r + '/4', interactive: false, ariaLabel: '' });
    renderRules();
  }
  function buildReduction(force) {
    const box = $('reduction-figure');
    const width = widthOf(box);
    const key = width + I18n.lang;
    if (!width || (!force && built.reduction === key)) return;
    built.reduction = key;
    box.replaceChildren();
    D.buildReduction(box, {
      width, split, ariaLabel: t('card11Figure'),
      texts: { r: t('fig.r'), f1: t('fig.f1'), f2: t('fig.f2'), p1: t('fig.p1'), e1: t('fig.e1'), e3: t('fig.e3'), m: t('fig.m') },
    });
  }
  function buildQuant(force) {
    const box = $('quant-figure');
    const width = widthOf(box);
    const key = width + I18n.lang;
    if (!width || (!force && built.quant === key)) return;
    built.quant = key;
    box.replaceChildren();
    D.buildQuantifier(box, {
      width, split, ariaLabel: t('card10Figure'), left: t('q.left'), right: t('q.right'), r: t('q.r'),
      attacker: (n) => t('q.attacker', { n }), solver: (n) => t('q.solver', { n }),
    });
  }
  function buildPadlock(force) {
    const box = $('padlock-figure');
    const width = widthOf(box);
    const key = width + I18n.lang;
    if (!width || (!force && built.padlock === key)) return;
    built.padlock = key;
    box.replaceChildren();
    D.buildPadlocks(box, {
      width, split, ariaLabel: t('cardPadFigure'),
      titles: { and: 'AND', or: 'OR', not: 'NOT', nand: 'NAND', nor: 'NOR' },
      captions: { and: t('pad.and'), or: t('pad.or'), not: t('pad.not'), nand: t('pad.nand'), nor: t('pad.nor') },
    });
  }
  function buildWaterFigure(force) {
    const box = $('water-figure');
    const width = widthOf(box);
    const key = width + I18n.lang;
    if (!width || (!force && built.water === key)) return;
    built.water = key;
    box.replaceChildren();
    D.buildWater(box, {
      width, split, ariaLabel: t('cardWaterFigure'), and: t('water.and'), or: t('water.or'), out: t('water.out'), vent: t('water.vent'),
      title1: 'AND / OR', title2: 'NOR', caption1: t('water.cap1'), caption2: t('water.cap2'),
      stateOff: t('water.off'), stateOn: t('water.on'), outT: t('water.outT'), outF: t('water.outF'), summary: t('water.sum'),
    });
  }
  function fitFigures(force) {
    if (state.tab === 'diagram') buildFigure(force);
    if (state.tab === 'rules') buildRulesFigure(force);
    if (state.tab === 'reference') { buildReduction(force); buildQuant(force); buildPadlock(force); buildWaterFigure(force); }
  }
  let resizeFrame = 0;
  window.addEventListener('resize', () => {
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(() => fitFigures());
  });

  // ===== タブ1：図で見る =====
  // 1回目で1つ目、別の印で2つ目。3つ目を押すと、それを1つ目にして選び直す。選んだ印をもう一度押すと外す
  function press(id) {
    if (state.example) { state.example = false; state.sel = [id]; renderDiagram(); return; }
    const at = state.sel.indexOf(id);
    if (at >= 0) state.sel.splice(at, 1);
    else if (state.sel.length < 2) state.sel.push(id);
    else state.sel = [id];
    renderDiagram();
  }
  $('figure').addEventListener('click', (event) => {
    const node = event.target.closest('.node');
    if (node) press(node.dataset.id);
  });
  $('figure').addEventListener('keydown', (event) => {
    const node = event.target.closest('.node');
    if (!node || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    press(node.dataset.id);
  });
  $('reset').addEventListener('click', () => { state.sel = []; state.example = false; renderDiagram(); });
  $('sel-line').addEventListener('click', (event) => {
    if (!event.target.closest('.to-detail')) return;
    event.preventDefault(); // URL の #diagram は変えない
    $('detail').scrollIntoView({ block: 'start' });
    $('detail-heading').setAttribute('tabindex', '-1');
    $('detail-heading').focus({ preventScroll: true });
  });

  // 共有：lang を除いたリンクを、共有の画面かクリップボードで渡す。どちらも使えないときは、読み取り専用の欄に出して選ぶ
  // パソコンのブラウザーの共有の画面に file:// の URL を渡すと不安定なため、共有の画面はスマホ・タブレットの http(s) だけで使い、パソコンではコピーにする
  const useShareSheet = () => /^https?:$/.test(location.protocol) && window.matchMedia('(pointer: coarse)').matches;
  let shareTimer = 0;
  let shareRevision = 0;
  let shareSelection = '';
  function resetShare(keepBox = false) {
    shareRevision++;
    shareStatus(null);
    if (!keepBox) {
      $('share-box').hidden = true;
      $('share-url').value = '';
    }
  }
  function shareStatus(key) {
    window.clearTimeout(shareTimer);
    if (key) I18n.setText($('share-status'), t(key));
    else $('share-status').replaceChildren();
    if (key) shareTimer = window.setTimeout(() => $('share-status').replaceChildren(), 4000);
  }
  function showShareBox(url) {
    const input = $('share-url');
    input.value = url;
    $('share-box').hidden = false;
    shareStatus('shareManual');
    try { input.focus(); input.select(); } catch (_) { /* 選べなくても欄は見える */ }
  }
  // 公開版のアドレス（og:url）。ファイルを直接開いたときの共有に使う
  function publicUrl() {
    const meta = document.querySelector('meta[property="og:url"]');
    return meta ? meta.getAttribute('content') : '';
  }
  async function share() {
    const url = Core.shareUrl(location.href, state.sel, publicUrl());
    resetShare();
    const revision = shareRevision;
    try {
      if (useShareSheet() && typeof navigator.share === 'function') {
        try {
          await navigator.share({ title: document.title, url });
          return;
        } catch (error) {
          if (error && error.name === 'AbortError') return; // 共有の画面を閉じただけ
        }
      }
      if (revision !== shareRevision) return;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(url);
        if (revision === shareRevision) shareStatus('shareCopied');
        return;
      }
    } catch (_) { /* 使えないときは下の欄に出す */ }
    if (revision === shareRevision) showShareBox(url);
  }
  $('share').addEventListener('click', () => { share(); });
  $('crypto').addEventListener('click', () => { state.crypto = !state.crypto; renderDiagram(); });

  function renderDiagram() {
    const selection = state.sel.join(',');
    if (shareSelection !== selection) {
      shareSelection = selection;
      resetShare(true); // 開いていた手動コピー欄は、描き直し時に最新の選択へ更新する
    }
    writeUrl();
    const sel = state.sel;
    const one = sel.length === 1 ? sel[0] : null;
    const two = sel.length === 2;
    const meet = two ? Core.meet(sel[0], sel[1]) : null;
    const join = two ? Core.join(sel[0], sel[1]) : null;
    if (diag) {
      for (const [id, g] of diag.nodes) {
        const cls = ['node'];
        let aria = t('nodeAria', { label: labelOf(id), k: Core.op(id).rank });
        let left = '', right = '';
        const at = sel.indexOf(id);
        if (state.crypto) {
          const linear = Core.degree(id) <= 1;
          cls.push(linear ? 'linear' : 'quadratic');
          aria += t(linear ? 'relLinear' : 'relQuadratic');
        }
        if (at >= 0) {
          cls.push('picked');
          aria += two ? t('relPicked', { n: at + 1 }) : t('relSelected');
          if (two) left = at ? '②' : '①';
        } else if (one && !state.crypto) {
          const rel = Core.relation(one, id);
          cls.push(rel);
          aria += t({ looser: 'relLooser', stricter: 'relStricter', incomparable: 'relIncomparable' }[rel], { sel: labelOf(one) });
        }
        if (two && !state.crypto) {
          if (id === meet) { right = '▼'; aria += t('relMeet'); }
          if (id === join) { right = '▲'; aria += t('relJoin'); }
        }
        g.setAttribute('class', cls.join(' '));
        g.setAttribute('aria-pressed', at >= 0 ? 'true' : 'false');
        g.setAttribute('aria-label', aria);
        g.querySelector('.corner-left').textContent = left;
        g.querySelector('.corner-right').textContent = right;
      }
      const up = (id) => one && (id === one || Core.relation(one, id) === 'looser');
      const down = (id) => one && (id === one || Core.relation(one, id) === 'stricter');
      for (const e of diag.edges) {
        const kind = state.crypto || !one ? '' : up(e.hi) && up(e.lo) ? ' up' : down(e.hi) && down(e.lo) ? ' down' : '';
        e.el.setAttribute('class', 'edge' + kind);
      }
      diag.svg.classList.toggle('show-band', state.crypto);
    }
    // 図のすぐ下の1行（900px未満）と、数の行
    // 図のすぐ下の1行（900px未満）。選んだ演算があれば、下の「選んだ演算」の欄へのリンクを添える（押したときだけ移る）
    const line = one ? t('selLineOne', { label: labelOf(one), k: Core.op(one).rank })
      : two ? t('selLineTwo', { x: labelOf(sel[0]), y: labelOf(sel[1]) }) : t('selLineNone');
    $('sel-line').replaceChildren(words(line), sel.length ? E('a', { href: '#detail', class: 'to-detail' }, words(t('toDetail'))) : '');
    const count = $('count-line');
    if (state.crypto) {
      const bal = Core.IDS.filter((id) => Core.balanced(id));
      count.replaceChildren(words(t('cryptoCount', { bal: bal.length, both: bal.filter((id) => Core.degree(id) > 1).length })));
    } else if (one) {
      count.replaceChildren(words(t('countLine', Object.assign({ label: labelOf(one) }, Core.countRelations(one)))));
    } else if (two) {
      count.replaceChildren(words(t('meetLine', { name: labelOf(meet) })), E('br'), words(t('joinLine', { name: labelOf(join) })));
    } else count.replaceChildren();
    renderLegend(one, two);
    $('crypto').setAttribute('aria-checked', state.crypto ? 'true' : 'false');
    $('crypto-state').textContent = t(state.crypto ? 'switchOn' : 'switchOff');
    $('reset').disabled = !sel.length;
    if (!$('share-box').hidden) $('share-url').value = Core.shareUrl(location.href, sel, publicUrl());
    renderDetail(meet, join);
  }

  // 凡例の小さな見本（図の印と同じクラスで描く）
  function swatch(kind) {
    const svg = document.createElementNS(D.NS, 'svg');
    svg.setAttribute('width', '26');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 26 18');
    svg.setAttribute('aria-hidden', 'true');
    const add = (parent, tag, attrs) => {
      const el = document.createElementNS(D.NS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      parent.appendChild(el);
      return el;
    };
    if (kind === 'band') {
      add(svg, 'rect', { x: 1, y: 2, width: 24, height: 14, rx: 4, class: 'balance-band legend-band' });
      return svg;
    }
    const g = add(svg, 'g', { class: 'node ' + kind });
    if (kind === 'linear') {
      const id = 'legend-hatch';
      const p = add(add(svg, 'defs', {}), 'pattern', { id, width: 7, height: 7, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
      add(p, 'rect', { width: 7, height: 7, class: 'hatch-bg' });
      add(p, 'line', { x1: 0, y1: 0, x2: 0, y2: 7, class: 'hatch-line' });
      svg.insertBefore(svg.lastChild, g);
      add(g, 'rect', { x: 2, y: 2, width: 22, height: 14, rx: 3, class: 'frame' });
      add(g, 'rect', { x: 2, y: 2, width: 22, height: 14, rx: 3, class: 'hatch', fill: `url(#${id})` });
      return svg;
    }
    add(g, 'rect', { x: 2, y: 2, width: 22, height: 14, rx: 3, class: 'frame' });
    add(g, 'rect', { x: 4, y: 2.5, width: 18, height: 3, rx: 1, class: 'bar-top' });
    add(g, 'rect', { x: 4, y: 12.5, width: 18, height: 3, rx: 1, class: 'bar-bottom' });
    if (kind === 'meet' || kind === 'join') {
      const tx = add(g, 'text', { x: 13, y: 14, 'text-anchor': 'middle', 'font-size': 13, class: 'corner-right' });
      tx.textContent = kind === 'meet' ? '▼' : '▲';
    }
    return svg;
  }
  function renderLegend(one, two) {
    const items = state.crypto ? [['linear', 'legendLinear'], ['quadratic', 'legendQuadratic'], ['band', 'legendBalance'], ['picked', 'legendSelected']]
      : two ? [['picked', 'legendPicked'], ['meet', 'legendMeet'], ['join', 'legendJoin']]
        : [['picked', 'legendSelected'], ['looser', 'legendLooser'], ['stricter', 'legendStricter'], ['', 'legendNone']];
    $('legend').replaceChildren(...items.map(([kind, key]) => E('li', null, swatch(kind), words(t(key)))));
    const note = $('legend-note');
    if (state.crypto) note.replaceChildren(words(t('cryptoNote')));
    else if (one && Core.countRelations(one).incomparable) note.replaceChildren(words(t('incomparableNote', { label: labelOf(one) })));
    else note.replaceChildren();
  }

  function truthTable(columns) {
    // columns: [{ head, bits }]
    return E('table', { class: 'truth-table' },
      E('thead', null, E('tr', null, E('th', { scope: 'col' }, 'A'), E('th', { scope: 'col' }, 'B'),
        ...columns.map((c) => E('th', { scope: 'col' }, c.head)))),
      E('tbody', null, ...Core.CASES.map(([a, b], i) => E('tr', null, E('td', null, tf(a)), E('td', null, tf(b)),
        ...columns.map((c) => E('td', { class: c.bits[i] ? 'yes' : null }, tf(c.bits[i])))))));
  }
  function renderDetail(meet, join) {
    const body = $('detail-body');
    const sel = state.sel;
    if (!sel.length) { body.replaceChildren(words(t('detailEmpty'), 'p')); return; }
    if (sel.length === 1) {
      const id = sel[0];
      const rows = [['rowNotation', notation(id)], ['rowAlias', Messages.has('alias.' + id) ? t('alias.' + id) : t('aliasNone')]];
      if (I18n.lang === 'ja') rows.push(['rowEnName', Core.EN_NAMES[id]]);
      rows.push(['rowTrue', t('trueCount', { k: Core.op(id).rank })]);
      const venn = E('div', { class: 'venn-wrap' });
      D.vennSvg(venn, Core.op(id).bits, 168, 104, t('vennCaption'));
      body.replaceChildren(
        E('p', { class: 'detail-name' }, nameOf(id)),
        E('dl', { class: 'detail-rows' }, ...rows.flatMap(([k, v]) => [E('dt', null, t(k)), E('dd', null, words(v))])),
        venn, E('p', { class: 'venn-caption' }, words(t('vennCaption'))),
        truthTable([{ head: labelOf(id), bits: Core.op(id).bits }]));
      return;
    }
    const [x, y] = sel;
    const pair = E('div', { class: 'detail-pair' }, ...sel.map((id, i) => {
      const box = E('div', null, words((i ? '② ' : '① ') + nameOf(id), 'p'));
      box.firstChild.className = 'pair-name';
      D.vennSvg(box, Core.op(id).bits, 112, 70, labelOf(id));
      return box;
    }));
    const lines = [E('p', { class: 'meet-join' }, t('meetLine', { name: labelOf(meet) })),
      E('p', { class: 'meet-join' }, t('joinLine', { name: labelOf(join) }))];
    const rel = Core.relation(x, y);
    if (rel === 'looser' || rel === 'stricter') {
      const [lo, hi] = rel === 'looser' ? [x, y] : [y, x];
      const key = lo === 'false' ? 'compFalse' : hi === 'true' ? 'compTrue' : 'compNote';
      lines.push(words(t(key, { x: labelOf(lo), y: labelOf(hi) }), 'p'));
    }
    body.replaceChildren(pair,
      truthTable([{ head: '① ' + labelOf(x), bits: Core.op(x).bits }, { head: '② ' + labelOf(y), bits: Core.op(y).bits },
        { head: '▼' + t('colMeet'), bits: Core.op(meet).bits }, { head: '▲' + t('colJoin'), bits: Core.op(join).bits }]),
      E('div', { class: 'detail-lines' }, ...lines));
  }

  // ===== タブ2：ルールで読む =====
  const sceneButtons = [...document.querySelectorAll('[data-scene]')];
  for (const b of sceneButtons) {
    b.addEventListener('click', () => {
      const scene = Core.SCENES.find((s) => s.id === b.dataset.scene);
      state.scene = scene.id;
      state.before = scene.before;
      state.after = scene.after;
      renderRules();
    });
  }
  function fillSelects() {
    for (const id of ['before', 'after']) {
      const select = $(id);
      select.replaceChildren(...Core.topDown().map((op) => E('option', { value: op }, nameOf(op))));
      select.value = state[id];
    }
  }
  $('before').addEventListener('change', () => { state.before = $('before').value; renderRules(); });
  $('after').addEventListener('change', () => { state.after = $('after').value; renderRules(); });

  // 一番下の「解説」：選んでいる場面の段落を順に出す（notes.<場面>.1, .2, …）
  function renderNotes(id) {
    const parts = [E('h3', null, words(t('notesTitle', { scene: t(`scene.${id}.label`).replace(/​/g, '') }))), words(t('notesLead'), 'p')];
    for (let i = 1; Messages.has(`notes.${id}.${i}`); i++) parts.push(words(t(`notes.${id}.${i}`), 'p'));
    $('notes-body').replaceChildren(...parts);
  }
  function renderRules() {
    const scene = Core.SCENES.find((s) => s.id === state.scene);
    for (const b of sceneButtons) b.setAttribute('aria-pressed', b.dataset.scene === scene.id ? 'true' : 'false');
    $('scene-meaning').replaceChildren(words(t('meaningLine', { a: t(`scene.${scene.id}.a`), b: t(`scene.${scene.id}.b`) })));
    $('scene-desc').replaceChildren(words(t(`scene.${scene.id}.desc`)));
    $('scene-link').hidden = scene.id !== 'recovery';
    $('before').value = state.before;
    $('after').value = state.after;
    const r = Core.compare(state.before, state.after);
    const verdict = $('verdict');
    verdict.className = 'verdict ' + r.verdict;
    verdict.replaceChildren(words(t('verdictLabel') + t('verdict.' + r.verdict)));
    $('say').replaceChildren(words(t(Core.sentenceKey(scene.kind, r.verdict))));
    $('arrow-note').replaceChildren(words(t('arrow.' + r.verdict)));
    $('col-before').replaceChildren(t('beforeLabel'), E('br'), labelOf(state.before));
    $('col-after').replaceChildren(t('afterLabel'), E('br'), labelOf(state.after));
    $('cases-body').replaceChildren(...r.rows.map((row, i) => E('tr', {
      class: [row.change, scene.id === 'implication' && i === 2 ? 'focus-row' : null].filter(Boolean).join(' ') || null,
    }, E('td', null, tf(row.a)), E('td', null, tf(row.b)), E('td', { class: row.before ? 'yes' : null }, tf(row.before)),
    E('td', { class: row.after ? 'yes' : null }, tf(row.after)), E('td', { class: 'change' }, row.change ? words(t(row.change)) : ''))));
    renderNotes(scene.id);
    const note = $('scene-note');
    note.hidden = !Messages.has(`scene.${scene.id}.note`);
    note.replaceChildren(note.hidden ? '' : words(t(`scene.${scene.id}.note`)));
    if (!rulesDiag) return;
    const route = Core.path(state.before, state.after);
    for (const [id, g] of rulesDiag.nodes) {
      const cls = ['node'];
      let mark = '';
      if (id === state.before) { cls.push('before'); mark = '○'; }
      if (id === state.after) { cls.push('after'); mark = '●'; }
      if (id === state.before && id === state.after) { cls.push('same'); mark = '○●'; }
      if (route && route.indexOf(id) > 0 && route.indexOf(id) < route.length - 1) cls.push('via');
      g.setAttribute('class', cls.join(' '));
      g.querySelector('.corner-left').textContent = mark;
      g.querySelector('.corner-right').textContent = '';
    }
    rulesDiag.svg.setAttribute('aria-label', t('rulesFigureAria', { before: labelOf(state.before), after: labelOf(state.after) }));
    D.drawChange(rulesDiag, state.before, state.after, r.verdict);
  }

  // ===== タブ3：座学 =====
  // 幅の狭い画面で行ごとに縦に並べる表は、各欄の前に見出しを出す
  function labelStackTables() {
    for (const table of document.querySelectorAll('.stack-table')) {
      const heads = [...table.querySelectorAll('thead th')].map((th) => th.textContent.replace(/​/g, ''));
      for (const tr of table.querySelectorAll('tbody tr')) {
        [...tr.children].forEach((td, i) => { if (i) td.setAttribute('data-label', heads[i]); });
      }
    }
  }
  // 分野を開いたときは、中の図を描き直す（閉じている間は幅が0で描けないため）
  for (const genre of document.querySelectorAll('#panel-reference details.genre')) {
    genre.addEventListener('toggle', () => { if (genre.open) fitFigures(true); });
  }
  $('card8-go').addEventListener('click', () => {
    state.sel = ['implies', 'anotb'];
    state.example = false;
    state.crypto = false;
    renderDiagram();
    selectTab('diagram', true);
    document.querySelector('.tabs').scrollIntoView({ block: 'nearest' });
  });

  // ===== 言語を替えたときは描き直すだけ（計算し直さない） =====
  function renderAll() {
    renderThemeButton();
    renderHelp();
    fillSelects();
    labelStackTables();
    built.figure = built.rules = built.reduction = built.quant = built.padlock = built.water = null;
    renderDiagram();
    renderRules();
    fitFigures(true);
  }
  I18n.onChange(() => { resetShare(); renderAll(); });

  // ===== 開始 =====
  I18n.init(document);
  state.tab = tabFromHash();
  const fromUrl = selFromSearch(location.search);
  if (fromUrl) { state.sel = fromUrl; state.example = false; }
  selectTab(state.tab);
  renderAll();
  wideQuery.addEventListener('change', () => fitFigures(true));
}());
