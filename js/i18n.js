/* Sixteen Gate Lattice - MIT (c) 2026 ipusiron. */
// 言語の選択と、HTML に書いた静的な文言（data-i18n・data-i18n-attr）の差し替え。
// 日本語の文は語の切れ目に <wbr> を入れる（style.css の word-break: keep-all と組で、語の途中で折り返さない）。
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./messages.js'));
  else root.LatticeI18n = factory(root.LatticeMessages);
}(typeof globalThis !== 'undefined' ? globalThis : this, function (Messages) {
  'use strict';
  const STORAGE_KEY = 'sixteen-gate-lattice.lang';
  const JAPANESE = /[　-〿぀-ヿ㐀-鿿＀-￯]/;
  const PHRASE_MAX = 16; // これより長い句は、狭い画面ではみ出さないよう、句の中でも折り返せるままにする

  // ===== 日本語の文の折り返してよい位置 =====
  // 助詞のあと（次がひらがなでないとき）・句読点のあと・カタカナと漢字の境目・英字とカタカナの境目・開きかっこの前・閉じかっこのあとで区切る。
  // ZWSP（U+200B）は明示の区切り。行頭に来てはいけない文字の前では区切らない。日本語を含まない文はそのまま返す。
  const ZWSP = String.fromCharCode(0x200b);
  const PARTICLES = 'のでをにがはとかもへや';
  const TAIL_WORDS = ['から', 'まで', 'より', 'ずつ', 'ように', 'ため', 'とき', 'ごと', 'なら', 'ならば'];
  const WHOLE_WORDS = ['Sボックス', 'RSA問題', 'RSA仮定', 'Rabin暗号', 'A・B', 'ド・モルガン', 'つり合い', '多要素認証', '「T（True）＝1＝真」',
    '「F（False）＝0＝偽」と', '2×2×2×2＝16通り', 'ブドウ糖', 'ブール・ネットワーク'];
  const NO_CUT_AFTER = ['ある', 'この', 'その', 'どの', 'あの']; // 次の名詞とつながる語のあとでは区切らない
  const NO_LINE_START ='、。，．・：；？！＝ー）」』】〕ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ〜';
  const scriptOf = (ch) => (/[゠-ヿ]/.test(ch) ? 'katakana' : /[㐀-䶿一-鿿]/.test(ch) ? 'kanji'
    : /[぀-ゟ]/.test(ch) ? 'hiragana' : /[A-Za-z0-9]/.test(ch) ? 'latin' : 'other');
  function phrases(text) {
    const source = String(text);
    if (!/[　-〿぀-ヿ㐀-䶿一-鿿]/.test(source)) return source.split(ZWSP).filter((p) => p !== '');
    const chars = Array.from(source);
    // 短いかぎかっこ（10文字まで）の中では区切らない
    const inside = new Set();
    let open = -1;
    chars.forEach((ch, i) => {
      if (ch === '「') open = i;
      else if (ch === '」' && open >= 0) {
        if (i - open <= 11) for (let k = open; k < i; k++) inside.add(k);
        open = -1;
      }
    });
    // 1語として扱う語（カタカナと漢字の境目などでも区切らない）
    for (const word of WHOLE_WORDS) {
      const size = Array.from(word).length;
      for (let at = source.indexOf(word); at >= 0; at = source.indexOf(word, at + word.length)) {
        const start = Array.from(source.slice(0, at)).length;
        for (let k = start; k < start + size - 1; k++) inside.add(k);
      }
    }
    const out = [];
    let piece = '';
    chars.forEach((ch, i) => {
      if (ch === ZWSP) { if (piece) out.push(piece); piece = ''; return; }
      piece += ch;
      const next = chars[i + 1];
      if (next === undefined || next === ZWSP || NO_LINE_START.includes(next) || inside.has(i)) return;
      const a = scriptOf(ch), b = scriptOf(next);
      const tail = chars.slice(Math.max(0, i - 2), i + 1).join('');
      let run = 0;
      for (let k = i; k >= 0 && scriptOf(chars[k]) === 'hiragana'; k--) run += 1;
      const cut = (PARTICLES.includes(ch) && b !== 'hiragana')
        || (a === 'hiragana' && b === 'kanji' && run >= 2 && !NO_CUT_AFTER.some((w) => tail.endsWith(w)))
        || (b !== 'hiragana' && TAIL_WORDS.some((w) => tail.endsWith(w)))
        || (a === 'katakana' && b === 'kanji') || (a === 'kanji' && b === 'katakana') || (a === 'latin' && b === 'katakana')
        || ((next === '（' || next === '「' || next === '『') && !' （「『'.includes(ch))
        || (')）」』'.includes(ch) && b !== 'hiragana')
        || '、。・：'.includes(ch);
      if (cut) { out.push(piece); piece = ''; }
    });
    if (piece) out.push(piece);
    return out;
  }

  // ?lang= → 保存した選択 → ブラウザーの言語（ja で始まれば日本語、ほかは英語）
  function detectLanguage(search, stored, navigatorLanguage) {
    const q = new URLSearchParams(search || '').get('lang');
    if (Messages.LANGS.includes(q)) return q;
    if (Messages.LANGS.includes(stored)) return stored;
    return String(navigatorLanguage || '').toLowerCase().startsWith('ja') ? 'ja' : 'en';
  }

  function readStored() {
    try { return globalThis.localStorage.getItem(STORAGE_KEY); } catch (_) { return null; }
  }
  function store(lang) {
    try { globalThis.localStorage.setItem(STORAGE_KEY, lang); } catch (_) { /* 保存できない環境では、そのページの間だけ切り替える */ }
  }

  // 文を要素へ入れる（HTML として解釈しない）
  function setText(el, text) {
    const doc = el.ownerDocument;
    const parts = [];
    phrases(text).forEach((piece, i) => {
      if (i) parts.push(doc.createElement('wbr'));
      // 日本語を含む短い句は、句の中で折り返さない（閉じかっこのあとの助詞などが行頭に来ないように）
      if (JAPANESE.test(piece) && Array.from(piece).length <= PHRASE_MAX) {
        const span = doc.createElement('span');
        span.className = 'ph';
        span.textContent = piece;
        parts.push(span);
      } else parts.push(doc.createTextNode(piece));
    });
    el.replaceChildren(...parts);
  }

  const listeners = [];
  const api = {
    lang: 'ja',
    STORAGE_KEY,
    phrases,
    detectLanguage,
    setText,
    t(key, vars) { return Messages.t(key, vars, api.lang); },
    applyStatic(doc) {
      for (const el of doc.querySelectorAll('[data-i18n]')) setText(el, api.t(el.dataset.i18n));
      for (const el of doc.querySelectorAll('[data-i18n-attr]')) {
        for (const pair of el.dataset.i18nAttr.split(';')) {
          const [attr, key] = pair.split(':');
          if (attr && key) el.setAttribute(attr.trim(), api.t(key.trim()));
        }
      }
      doc.documentElement.lang = api.lang;
    },
    init(doc) {
      api.lang = detectLanguage(globalThis.location.search, readStored(), globalThis.navigator.language);
      api.applyStatic(doc);
    },
    set(doc, lang) {
      if (!Messages.LANGS.includes(lang)) return;
      api.lang = lang;
      store(lang);
      api.applyStatic(doc);
      for (const fn of listeners) fn(lang);
    },
    onChange(fn) { listeners.push(fn); },
  };
  return api;
}));
