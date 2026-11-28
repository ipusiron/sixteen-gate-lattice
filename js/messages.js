/* Sixteen Gate Lattice - MIT (c) 2026 ipusiron. */
// 日英の辞書。日本語の文は、和文と英数字の間に空白を入れない。{…}は差し込む値。
// 演算の記号（∧・∨・¬・→・↔・⊕）と図の印の名前は js/lattice-core.js に置き、言語で変わる名前だけをここに置く。
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LatticeMessages = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const ja = {
    // ===== 見出し・冒頭 =====
    title: 'Sixteen Gate Lattice',
    subtitle: '2つの条件から作れる16の論理演算を、厳しさの順に1枚の図で見る',
    themeDark: '暗くする',
    themeLight: '明るくする',
    languageButton: 'EN',
    languageToggle: 'EN：英語の表示にする',
    helpButton: 'ヘルプ',
    introLead: '2つの条件AとBから作れる論理演算は、ANDやORを含めて16個あります。'
      + 'このツールは16個を「どの場合に真になるか」で1枚の図に並べ、ある演算が別の演算より厳しいか緩いかを、図の上の位置で見せます。',
    introTF: '「T（True）＝1＝真」「F（False）＝0＝偽」と\u200bします。',
    noscript: 'このツールを使うには、JavaScriptを有効にしてください。',
    tabsLabel: 'ツールのタブ',
    tabDiagram: '図で見る',
    tabRules: 'ルールで\u200b読む',
    tabReference: '座学',
    introNote: '計算はすべてこのページの中で行い、外部へ送りません。',
    githubLink: 'GitHub（ipusiron/sixteen-gate-lattice）',

    // ===== 演算の名前（図の印の名前は常に真・常に偽だけが言語で変わる） =====
    'label.true': '常に真',
    'label.false': '常に偽',
    'name.true': '恒真',
    'name.or': '論理和',
    'name.converse': '逆含意',
    'name.implies': '含意',
    'name.nand': '否定論理積',
    'name.a': 'Aそのもの',
    'name.b': 'Bそのもの',
    'name.xnor': '同値',
    'name.xor': '排他的論理和',
    'name.notb': 'Bの否定',
    'name.nota': 'Aの否定',
    'name.and': '論理積',
    'name.anotb': '非含意',
    'name.notab': '逆非含意',
    'name.nor': '否定論理和',
    'name.false': '恒偽',
    'alias.true': 'トートロジー',
    'alias.converse': 'A←B',
    'alias.nand': 'シェファーの棒（A↑B）',
    'alias.xnor': '一致、¬(A⊕B)',
    'alias.xor': '不一致',
    'alias.anotb': '¬(A→B)',
    'alias.notab': '¬(B→A)',
    'alias.nor': 'パースの矢（A↓B）',
    'alias.false': '矛盾',
    opName: '{label}（{name}）',

    // ===== タブ1：図で見る =====
    diagramLead: '演算を押すと、それより緩い演算を青、厳しい演算を橙で示します。別の演算をもう1つ押すと、2つを比べます。',
    exampleNote: '初めはANDを選んでいます。',
    rankNote: '左の数は、4つの場合のうち真になる場合の数です。',
    figureLabel: '16の演算の図',
    selLineOne: '選んだ演算：{label}（真になる場合{k}/4）',
    selLineTwo: '選んだ演算：①{x}、②{y}',
    selLineNone: '演算を押して選んでください。',
    toDetail: '下の「選んだ演算」の欄へ',
    countLine: '{label}より緩い演算{looser}個、厳しい演算{stricter}個、比べられない演算{incomparable}個',
    incomparableNote: '色のない演算は、{label}が真でもその演算が偽になる場合と、{label}が偽でもその演算が真になる場合の両方があります。',
    meetLine: '▼両方を満たす演算：{name}',
    joinLine: '▲どちらかを満たす演算：{name}',
    compNote: '{x}が真なら{y}も必ず真なので、両方を満たす演算は{x}、どちらかを満たす演算は{y}そのものです。',
    compFalse: '常に偽は真になる場合がないので、両方を満たす演算は常に偽、どちらかを満たす演算は{y}です。',
    compTrue: '常に真はどの場合も真なので、両方を満たす演算は{x}、どちらかを満たす演算は常に真です。',
    legendSelected: '太枠＝選んだ演算',
    legendLooser: '青＝選んだ演算が真なら、必ず真になる演算（緩い）',
    legendStricter: '橙＝この演算が真なら、選んだ演算も必ず真になる演算（厳しい）',
    legendNone: '色なし＝比べられない演算',
    legendPicked: '太枠と①②＝選んだ2つの演算',
    legendMeet: '▼＝両方を満たす演算（2つから線を下へたどって出会う所）',
    legendJoin: '▲＝どちらかを満たす演算（2つから線を上へたどって出会う所）',
    legendLinear: '灰色の斜線＝XORと否定だけで作れる演算',
    legendQuadratic: '紫＝XORと否定だけでは作れず、A×B（AかつB）が要る演算',
    legendBalance: '帯＝つり合い（真になる場合が2/4の段）',
    cryptoCount: '半々に出る演算{bal}個（帯の段）、そのうちA×Bが要る演算{both}個',
    cryptoNote: '暗号の部品には、出力が半々に出て、しかもA×Bが要る演算が向いています。2入力の演算には、その両方を満たすものがありません。'
      + 'そのため、3入力の多数決のように入力を増やした演算を使います。くわしくは座学のカード16にあります。',
    cryptoHint: '暗号の部品（Sボックスなど）に使える演算はどれか、色分けで確かめられます。',
    resetButton: '選び直す',
    shareButton: '共有',
    shareCopied: 'リンクをコピーしました',
    shareManual: '下の欄のリンクをコピーしてください',
    shareUrlLabel: '共有するリンク',
    figureTools: '図の操作',
    cryptoSwitch: '暗号の部品に使えるか色分け',
    switchOn: 'オン',
    switchOff: 'オフ',
    detailHeading: '選んだ演算',
    detailEmpty: '図の演算を押すと、ここに名前と真理値表が出ます。',
    rowNotation: '書き方',
    rowAlias: '別名',
    rowEnName: '英語名',
    rowTrue: '真になる場合',
    aliasNone: 'なし',
    trueCount: '{k}/4',
    vennCaption: 'ベン図：左の円がA、右の円がB。枠の中で円の外は、AもBも偽の場合。塗った所で真になる。',
    colMeet: '両方',
    colJoin: 'どちらか',
    nodeAria: '{label}、真になる場合{k}/4',
    relSelected: '、選んだ演算',
    relPicked: '、選んだ演算（{n}つ目）',
    relLooser: '、{sel}より緩い',
    relStricter: '、{sel}より厳しい',
    relIncomparable: '、{sel}と比べられない',
    relMeet: '、両方を満たす演算',
    relJoin: '、どちらかを満たす演算',
    relLinear: '、XORと否定だけで作れる',
    relQuadratic: '、A×Bが要る',

    // ===== タブ2：ルールで読む =====
    rulesLead: '場面を選ぶと、AとBに意味が付きます。AとBの意味は場面ごとに変わります。変更前と変更後の演算を選ぶと、ルールが緩くなったか厳しくなったかを判定します。',
    sceneLegend: '場面',
    'scene.permit.label': '許可のルール',
    'scene.permit.a': '社内からの接続',
    'scene.permit.b': '多要素認証を済ませた',
    'scene.permit.desc': 'ログインを許可する条件です。ANDは両方を満たす接続だけを通し、ORはどちらか一方を満たせば通します。',
    'scene.detect.label': '検知のルール',
    'scene.detect.a': '深夜のログイン',
    'scene.detect.b': '初めての端末',
    'scene.detect.desc': '警告を出す条件です。ANDは両方がそろったときだけ警告し、ORはどちらか一方で警告します。',
    'scene.implication.label': '「ならば」の読み違い',
    'scene.implication.a': '社外からの接続',
    'scene.implication.b': '多要素認証を済ませた',
    'scene.implication.desc': '接続の記録について書いた2つの文です。変更前のA→Bは「社外からの接続は、すべて多要素認証を済ませている」、'
      + '変更後のB→Aは「多要素認証を済ませた接続は、すべて社外からのものだ」です。似ていますが、別の演算です。',
    'scene.implication.note': '社内から多要素認証を済ませた接続（A＝F、B＝T）は、A→Bの文には反しませんが、B→Aの文には反します（表の3行目）。Aが偽の行（3行目と4行目）では、Bにかかわらず、A→BはTです。'
      + '社外からの接続が1件もなければ、「社外からの接続はすべて多要素認証を済ませている」に反する接続もないので、この文は破れていません。そのため、Aが偽の場合は、Bにかかわらず真と数えます。',
    'scene.recovery.label': '復旧の入口と多要素認証',
    'scene.recovery.a': 'メールの確認を通った',
    'scene.recovery.b': 'SMSの確認を通った',
    'scene.recovery.desc': 'パスワードの再設定を受け付ける条件です。ORはどちらか1つの確認で受け付けるので、攻撃者は破りやすいほうの入口を選べます。'
      + 'ANDは両方の確認を求めます。',
    'scene.recovery.link': '復旧の入口のつながりを地図にするツール（Account Domino Mapper）',
    'scene.free.label': '自由に選ぶ',
    'scene.free.a': '条件A',
    'scene.free.b': '条件B',
    'scene.free.desc': 'AとBに意味を付けずに、変更前と変更後を選びます。',
    meaningLine: 'A＝{a}　B＝{b}',
    beforeLabel: '変更前',
    afterLabel: '変更後',
    rulesFigureNote: '○の印が変更前、●の印が変更後です。この図は表示だけで、押しても選びません。',
    rulesFigureAria: '変更前の{before}から変更後の{after}への図',
    verdictLabel: '判定：',
    'verdict.looser': '緩くなった（当てはまる場合が増えた）',
    'verdict.stricter': '厳しくなった（当てはまる場合が減った）',
    'verdict.neither': 'どちらでもない（当てはまる場合が入れ替わった）',
    'verdict.same': '同じ（当てはまる場合は変わらない）',
    'arrow.looser': '太い線と矢印は、変更前から線を上へたどって変更後へ行く道です。',
    'arrow.stricter': '太い線と矢印は、変更前から線を下へたどって変更後へ行く道です。',
    'arrow.neither': '線をたどって行き来できないので、どちらが厳しいとは言えません。弧の矢印は、変更前と変更後を結んだだけのものです。',
    'arrow.same': '変更前と変更後は同じ演算です（二重の枠）。',
    casesHeading: '4つの場合',
    colChange: '変化',
    gained: '＋新たに当てはまる',
    lost: '−外れる',
    'say.permit.looser': '通れる場合が増えました。通してはいけない場合まで通していないかを確かめてください。',
    'say.permit.stricter': '通れる場合が減りました。これまで通れた人が通れなくなります。',
    'say.permit.neither': '通れる場合が入れ替わりました。新しく通れる人と、通れなくなる人の両方がいます。',
    'say.permit.same': '通れる場合は変わりません。',
    'say.detect.looser': '警告を出す場合が増えました。見逃しは減りますが、誤検知も増えることがあります。',
    'say.detect.stricter': '警告を出す場合が減りました。誤検知は減りますが、見逃しが増えることがあります。',
    'say.detect.neither': '警告を出す場合が入れ替わりました。新しく警告するものと、警告しなくなるものの両方があります。',
    'say.detect.same': '警告を出す場合は変わりません。',
    'say.recovery.looser': '再設定を受け付ける場合が増えました。攻撃者が使える入口も増えます。',
    'say.recovery.stricter': '再設定を受け付ける場合が減りました。正しい持ち主が再設定できない場合も増えます。',
    'say.recovery.neither': '再設定を受け付ける場合が入れ替わりました。新しく受け付ける場合と、受け付けなくなる場合の両方があります。',
    'say.recovery.same': '再設定を受け付ける場合は変わりません。',
    'say.free.looser': '真になる場合が増えました。',
    'say.free.stricter': '真になる場合が減りました。',
    'say.free.neither': '真になる場合が入れ替わりました。',
    'say.free.same': '真になる場合は変わりません。',
    notesHeading: '解説',
    notesTitle: '{scene}について',
    notesLead: '解説は場面についての話で、変更前・変更後の組を選び替えても変わりません。',
    'notes.permit.1': 'ANDは、社内からの接続で、しかも多要素認証を済ませた接続だけを通します。ORにすると、社外からでも多要素認証を済ませていれば通り、社内からなら多要素認証なしでも通ります。'
      + 'ANDとORで通る接続が違うのは、表のTFとFTの2行です。',
    'notes.permit.2': '通る場合が増えるほど、攻撃者が入り込める道も増えます（攻撃面が広がる）。たとえば社内のネットワークに入り込んだ攻撃者は、ORのルールなら多要素認証なしで通れます。'
      + 'ORからANDへの書き換えは、この道を閉じる変更です。',
    'notes.permit.3': '発展：ゼロトラストの考え方では、「社内からなら信用する」という前提を置かず、接続のたびに利用者と端末を確かめます。'
      + '条件付きアクセスと呼ばれる仕組みでは、場所・端末の状態・サインインの危険度などを組み合わせて、許可するか、追加の確認を求めるか、拒否するかを決めます。条件をANDで足すほど、図の下の段へ動きます。',
    'notes.detect.1': 'ANDは、深夜で、しかも初めての端末からのログインだけに警告を出します。ORにすると、どちらか一方でも警告します。'
      + '厳しくする（AND）と誤検知は減りますが見逃しが増え、緩くする（OR）とその逆になります。',
    'notes.detect.2': 'ORからANDへの書き換えでは、昼間に初めての端末から入った攻撃者には警告が出なくなります。どの見逃しなら受け入れられるかを決めてから、ルールを厳しくする必要があります。',
    'notes.detect.3': '発展：実際の監視では、1つ1つは弱い兆候を組み合わせて警告を出す相関ルールがよく使われます。兆候ごとに点数を付け、合計がしきい値を超えたら警告する方法もあります。'
      + '兆候が「ある・ない」だけでなく強さを持つ場合や、兆候の数が多い場合は、2つの条件の真偽だけを扱うこのツールの外の話です。',
    'notes.implication.1': '「社外からの接続は、すべて多要素認証を済ませている」（A→B）と「多要素認証を済ませた接続は、すべて社外からのものだ」（B→A）は、似ていても別の主張です。'
      + 'ポリシーの文を書き直すときや、監査で確かめるときに、この取り違えが起こります。',
    'notes.implication.2': 'たとえばA→Bを確かめたいのに、多要素認証を済ませた接続を集めて「すべて社外からだった」と確かめても、それはB→Aです。'
      + 'A→Bを確かめるには、社外からの接続を集めて、そのすべてが多要素認証を済ませているかを見ます。',
    'notes.implication.3': '発展：監査では、A→Bが破れる場合、つまりA∧¬B（社外からで、多要素認証を済ませていない接続）の件数を数えると確かめられます。'
      + '0件ならA→Bは記録の上で成り立っており、1件でもあれば、その記録が反例です。A∧¬BはA→Bの否定（A→Bが偽になる、AがTでBがFの場合だけが真）で、'
      + '図ではA→Bのちょうど反対側（図を180度回すと重なる位置）にあります。',
    'notes.recovery.1': 'パスワードの再設定を、メールの確認かSMSの確認のどちらかで受け付ける（OR）と、攻撃者は破りやすいほうの入口を選べます。アカウント全体の強さは、一番弱い入口の強さで決まります。',
    'notes.recovery.2': 'たとえば、攻撃者が携帯電話会社をだまして電話番号を自分のSIMカードに移す（SIMスワップ）と、SMSで届く確認のコードを受け取れます。'
      + 'SMSの確認だけで再設定できるなら、パスワードがどれだけ強くても、そこから乗っ取られます。',
    'notes.recovery.3': 'ORからANDへの書き換えは両方の確認を求めるので、攻撃者が選べる入口は減ります。その代わり、正しい持ち主がメールかSMSのどちらかを使えなくなったときに、再設定できない場合が増えます。',
    'notes.recovery.4': '発展：入口そのものを減らすことも大切です。パスキーは端末に保存した鍵で利用者を確かめる方式で、フィッシングに強く、パスワードの再設定に頼る場面を減らせます。'
      + 'あるアカウントの復旧の入口が別のアカウントにつながっている様子は、Account Domino Mapperで地図にできます。',
    'notes.free.1': 'AとBに意味を付けない場面です。図の上の段ほど真になる場合が多い緩い演算、下の段ほど真になる場合が少ない厳しい演算です。',
    'notes.free.2': '変更前から線を上へたどって変更後へ行ければ「緩くなった」、下へたどれれば「厳しくなった」、どちらへもたどれなければ「どちらでもない」です。'
      + 'ほかの場面に当てはまらないルールは、AとBを自分の条件に置き換えて、ここで判定できます。',

    // ===== タブ3：座学 =====
    refLead: 'カードを5つの分野に分けました。分野の見出しを押すと、開いたり閉じたりできます。最初は1つ目の分野だけ開いています。',
    genreA: '16個の演算と図（6枚）',
    genreB: '論理学と証明（4枚）',
    genreC: '回路・通信・データ（5枚）',
    genreD: '暗号とセキュリティ（5枚）',
    genreE: '生命科学と医学（3枚）',
    card1Title: '16個はどこから来るか',
    card1Body: 'AとBの真偽の組み合わせ（場合）は、TT・TF・FT・FFの4つです。演算は、この4つの場合それぞれで、答えを真にするか偽にするかを決めたものです。'
      + 'TTの演算結果が真か偽かの2通り、TFで2通り、FTで2通り、FFで2通りを選べるので、組み合わせは全部で2×2×2×2＝16通り\u200bになります。'
      + '真になる場合の数で分けると、下の表のとおりです。',
    card1Head1: '真になる場合の数',
    card1Head2: '演算の数',
    card2Title: '図の読み方',
    card2Body1: '上の段ほど真になる場合が多く、条件として緩い演算です。線は、4つの場合のうち、答え（真か偽か）が違う場合が1つだけの2つの演算を結びます。線は全部で32本あります。'
      + '補足すると、この図は4次元の立方体の辺を平面に描いた形になっています。',
    card2Body2: '線を上へたどって行ける演算は、選んだ演算が真なら必ず真になります。同じ段の2つのように、線をたどって行き来できない組は、どちらが厳しいとも言えません。',
    card2Head1: '図の上の位置',
    card2Head2: '選んだ演算との関係',
    card2Row1a: '線を上へたどって行ける',
    card2Row1b: '緩い（青）',
    card2Row2a: '線を下へたどって行ける',
    card2Row2b: '厳しい（橙）',
    card2Row3a: '線をたどって行き来できない',
    card2Row3b: '比べられない（色なし）',
    cardNamesTitle: '16個の演算の名前と読み方',
    cardNamesBody1: '同じ演算にも、記号・英語の名前・日本語の名前・日常の言い方がいくつもあり、記号は分野によって書き方が違います。表の日本語の名前は、選んだ演算の欄など、このツールのほかの所と同じです。',
    cardNamesBody2: '書き方の列の「C」は、C言語の流れをくむプログラミング言語での書き方で、「/」の左が真偽値の論理演算、右がビット演算です。上線は否定を表します。真理値はTT・TF・FT・FFの順です。',
    cardNamesHead1: '演算',
    cardNamesHead2: '書き方（分野ごと）',
    cardNamesHead3: '英語の名前（読み）',
    cardNamesHead4: '日本語の名前',
    cardNamesHead5: '日常の言い方',
    cardNamesHead6: '真理値',
    'nt.logic': '論理学',
    'nt.circuit': '回路',
    'nt.c': 'C',
    'gate.or': 'OR（オア）',
    'gate.implies': 'IMPLY（インプライ）',
    'gate.nand': 'NAND（ナンド）',
    'gate.xnor': 'XNOR（エックスノア）',
    'gate.xor': 'XOR（エックスオア）',
    'gate.notb': 'NOT（ノット）',
    'gate.nota': 'NOT（ノット）',
    'gate.and': 'AND（アンド）',
    'gate.nor': 'NOR（ノア）',
    'daily.true': 'いつも成り立つ',
    'daily.or': 'AまたはB（両方でもよい）',
    'daily.converse': 'BならばA',
    'daily.implies': 'AならばB',
    'daily.nand': '「AかつB」ではない',
    'daily.a': 'Aのとおり',
    'daily.b': 'Bのとおり',
    'daily.xnor': 'AとBが同じ',
    'daily.xor': 'どちらか一方だけ',
    'daily.notb': 'Bでない',
    'daily.nota': 'Aでない',
    'daily.and': 'AかつB',
    'daily.anotb': 'AだがBでない',
    'daily.notab': 'BだがAでない',
    'daily.nor': 'AでもBでもない',
    'daily.false': '決して成り立たない',
    card3Title: '2つのANDとOR',
    card3Body: '2つの演算XとYについて、両方が真のときだけ真になる演算（X∧Y）と、どちらかが真なら真になる演算（X∨Y）が1つずつ決まります。'
      + 'X∧Yは、XからもYからも線を下へたどって行ける演算のうち、いちばん上の段にあるものです。X∨Yは、XからもYからも線を上へたどって行ける演算のうち、いちばん下の段にあるものです。'
      + '「図で見る」で2つ選ぶと、X∧Yに▼、X∨Yに▲が付きます。',
    card4Title: '「AならばB」',
    card4Body1: 'A→B（AならばB）は、Aが真でBが偽の場合だけ偽になります。Aが偽なら、Bにかかわらず真です。たとえばA＝社外からの接続、B＝多要素認証を済ませた、とします。'
      + '社外からの接続が1件もなければ、「社外からの接続はすべて多要素認証を済ませている」に反する接続もないので、この文は破れていません。そのため、Aが偽の場合は、Bにかかわらず真と数えます。',
    card4Body2: 'B→Aは別の演算で、図では同じ段の別の位置にあります。一方、対偶の¬B→¬Aは、4つの場合すべてでA→Bと同じ真偽になるので、図の同じ位置（同じ演算）です。',
    card5Title: '否定と双対',
    card5Body1: '図を180度回すと、各演算が自分の否定の位置に来ます。たとえば、ANDの位置にはNANDが、A→Bの位置にはA∧¬Bが来ます。',
    card5Body2: '演算に入れるAとBをどちらも否定し、出てきた結果も否定してできる演算を、元の演算の双対と呼びます。ANDとORは互いに双対です（ド・モルガンの法則）。'
      + '2入力で自分自身が双対になるのは、A・B・¬A・¬Bの4つです。',
    card5Head1: '演算',
    card5Head2: '否定',
    card5Head3: '双対',
    card6Title: '共通鍵暗号の部品に求める性質',
    card6Body1: 'このカードでいう暗号は、ビットを混ぜ合わせて作る共通鍵暗号（ブロック暗号やストリーム暗号）とハッシュ関数です。RSAのような公開鍵暗号は数の性質（素因数分解の難しさなど）を使うので、この話とは別です。'
      + 'このカードでは、T（真）を1、F（偽）を0と書きます。'
      + '共通鍵暗号の部品（Sボックスなど）には、出力に0と1が半々に出ること（つり合い）と、XORだけの1次式（A×Bのような掛け算の項がない式）で書けないこと（非線形）が求められます。',
    card6Body2: 'XOR（⊕）とAND（かけ算）で書いた式を代数標準形と呼びます。A×BはAとBのかけ算で、AかつB（AND）と同じです。'
      + '式にA×Bの項があれば2次、なければ1次以下です。'
      + '2入力では、つり合いの6個（真になる場合が2/4の段）はすべて1次以下なので、2つを両立する演算はありません。',
    card6Body3: '3入力なら、多数決（3つのうち2つ以上が1なら1）が両立します。代数標準形はA×B⊕B×C⊕C×Aの2次で、8つの場合のうち4つで1になります。'
      + 'ハッシュ関数のSHA-256も、この多数決をMajという名前の部品として使っています。',
    card6Head1: '演算',
    card6Head2: '代数標準形',
    card6Head3: '次数',
    card6Head4: 'つり合い',
    card6Link: 'XORで暗号化するワンタイムパッドの動きを見るツール（OTP Animation）',
    card7Title: 'NANDだけで全部作れる',
    card7Body: 'NANDだけを組み合わせると、16個のどの演算も作れます。NORにも同じ性質があります。下の表は、否定・AND・ORをNANDだけで書いた式です。'
      + 'この3つが作れれば、ほかの演算も組み立てられます。',
    card7Head1: '作るもの',
    card7Head2: 'NANDだけの式',
    card7Link: 'ニューロン1つでNANDは作れてもXORは作れないことを見るツール（Perceptron OTP Visualizer）',
    card7Game: 'NANDから順に部品を作り、最後はCPUまで組み立てるゲームもあります。2つのゲームの攻略記事は次のとおりです。',
    card7NandGame: 'ミジンコによる\u200bNandGame攻略',
    card7Turing: 'ミジンコによる\u200bTuring Complete攻略',
    card8Title: '証明の3つの型',
    card8Body1: '同じ「AならばB」を示すやり方は3つあります。例：整数nについて「n²が偶数ならば、nは偶数」（A＝n²が偶数、B＝nは偶数）。',
    card8Head1: '型',
    card8Head2: '仮定するもの',
    card8Head3: '導くもの',
    card8Head4: '図の上の演算',
    card8Row1a: '直接証明',
    card8Row2a: '対偶による証明',
    card8Row2d: '¬B→¬A（A→Bと同じ演算）',
    card8Row3a: '背理法',
    card8Row3b: 'Aと¬B',
    card8Row3c: '矛盾',
    card8Row3d: 'A∧¬Bが常に偽になる',
    card8Body2: 'この例は、直接証明では書きにくい形です。n²が偶数であることから、nについて言えることを引き出しにくいからです。'
      + '対偶による証明なら、「nが奇数ならn²も奇数」を示せば足ります。n＝2k＋1とおくと、n²＝(2k＋1)²\u200b＝4k²＋4k＋1\u200b＝2(2k²＋2k)＋1なので奇数です。',
    card8Body3: '対偶による証明は、¬Aという決まった結論を目指します。背理法では、導く矛盾は何でもかまいません。'
      + '¬Bから¬Aを導けば、仮定したAと矛盾するので、対偶による証明は背理法の特別な形として書き直せます。'
      + '背理法の行のA∧¬BはA→Bの否定で（A→Bが偽になる、AがTでBがFの場合だけが真）、'
      + '図ではA→Bのちょうど反対側（図を180度回すと重なる位置。カード6）にあります。',
    card8Button: '「図で見る」でA→BとA∧¬Bを選ぶ',
    card9Title: '暗号の安全性の証明は対偶で書く',
    card9Body1: 'これはカード8の「対偶による証明」の型です。例として、RSA仮定に基づく暗号の安全性の証明を取り上げます。'
      + '示したいのは「A（RSA問題が効率よく解けない）ならば、B（その暗号は安全である）」です。'
      + 'Aそのものはまだ証明されていない仮定（証明されていないが、暗号学者には広く信じられている仮定。RSA仮定と呼ぶ）なので、示せるのは「Aを認めればBが成り立つ」という条件付きの安全性です。',
    card9Body2: '実際の証明では対偶を示します。「Bでない（その暗号を無視できない確率で破る、効率のよい攻撃者がいる）ならば、Aでない（その攻撃者を部品として使い、RSA問題を効率よく解くアルゴリズムを組める）」。'
      + '効率のよいは、入力が大きくなっても現実的な時間で終わることで、無視できない確率は、小さすぎて0とみなせる、とは言えない確率のことです。この組み立てを帰着（リダクション）と呼びます。'
      + '攻撃者の中身はわからないので、攻撃者を入出力だけで呼び出す形でアルゴリズムを組みます。',
    card9Body3: '¬B→¬AはA→Bと同じ演算なので（カード5）、対偶を示せば元の主張を示したことになります。'
      + 'どの問題に帰着するかは方式で違い、RSA-OAEPはランダムオラクルモデル（ハッシュ関数を理想的なでたらめの関数とみなして証明する考え方）のもとでRSA問題に、Rabin暗号は素因数分解に帰着します。'
      + '実際の証明は確率と計算量を含むので、真偽だけの図で示せるのは骨組みです。「どの攻撃者も」と「攻撃者がいる」の使い分けは、カード9で扱います。',
    card9Head1: '記号',
    card9Head2: '暗号の証明での意味',
    card9Row1: 'RSA問題が効率よく解けない（RSA仮定）',
    card9Row2: 'その暗号は安全である（示したいこと）',
    card9Row3: 'その暗号を無視できない確率で破る、効率のよい攻撃者がいる',
    card9Row4: 'その攻撃者を部品にして、RSA問題を効率よく解くアルゴリズムを組める',
    card10Title: '「任意」と「存在」',
    card10Body0: '16の演算の図で扱うのは、AとBが真か偽かだけです。このカードでは図から一歩進んで、「どの〜も」（任意、∀）と「ある〜が」（存在、∃）という言い方を扱います。',
    card10Body1: '順番で意味が変わります。「どのアカウントにも、それを開けるパスワードがある」（∀アカウント\u200b∃パスワード）では、パスワードはアカウントごとに違ってかまいません。'
      + '「どのアカウントも開ける1つのパスワードがある」（∃パスワード\u200b∀アカウント）は、マスターパスワードがあるという主張で、前の主張より強い主張です。'
      + 'ここでいう強い主張は、図の「厳しい」と同じ意味で、強いほうが成り立てば弱いほうも必ず成り立ちます。',
    card10Body2: '否定すると、∀と∃が入れ替わります。「どの攻撃者も破れない」の否定は「破れる攻撃者がいる」（¬∀＝∃¬）、'
      + '「破れる攻撃者がいる」の否定は「どの攻撃者も破れない」（¬∃＝∀¬）です。',
    card10Body3: '暗号の安全性の証明（分野「暗号とセキュリティ」のカード17とカード18でくわしく扱います）の対偶に当てはめます。'
      + '効率のよい（入力が大きくなっても現実的な時間で終わる）攻撃者について、B＝「どの効率のよい攻撃者も破れない」（∀）なので、¬B＝「破る攻撃者がいる」（∃）です。'
      + 'A＝「どの効率のよいアルゴリズムも解けない」（∀）なので、¬A＝「解くアルゴリズムがある」（∃）です。対偶にすると、両側の∀が∃に入れ替わります。',
    card10Body4: '∀と∃の順番の違いは、帰着の強さの違いにもなります。暗号を破る攻撃者が3人いるとして、2つの形を図で比べます。',
    card10Body5: '左は「どの攻撃者についても、その攻撃者を使って問題を解く方法がある」という形（∀攻撃者∃解き方）です。'
      + '解き方は攻撃者ごとに作り直してかまいません。上のパスワードの例でいえば、アカウントごとに違うパスワードにあたります。',
    card10Body6: '右は「1つの組み立て方Rがあって、どの攻撃者を差し込んでも問題を解ける」という形（∃R∀攻撃者）です。'
      + 'Rは攻撃者の中身を見ず、問いを渡して答えを受け取るだけで使います。これをブラックボックスの帰着と呼びます。'
      + 'マスターパスワードと同じで、右のほうが強い主張です。カード18のRも、どの素因数分解のアルゴリズムFを差し込んでも動くので、右の形です。',
    card10Figure: '攻撃者ごとに別の解き方を用意する形と、1つの組み立て方Rがどの攻撃者にも使える形を並べた図',
    'q.left': '攻撃者ごとに別の解き方（∀∃）',
    'q.right': '1つのRがどの攻撃者にも使える（∃∀）',
    'q.attacker': '攻撃者{n}',
    'q.solver': '解き方{n}',
    'q.r': 'R（中を見ずに使う）',
    card10Head1: '形',
    card10Head2: '日常の例',
    card10Head3: '暗号の例',
    card10Row1b: 'どのアカウントにも、それを開けるパスワードがある',
    card10Row1c: 'どの攻撃者についても、それが暗号を破るなら、数学の問題（RSA問題など）を解くアルゴリズムがある',
    card10Row2b: 'どのアカウントも開ける1つのパスワードがある',
    card10Row2c: '1つの組み立て方Rが、どの攻撃者にも使える（ブラックボックスの帰着）',
    card10Row3b: '「全員が鍵をかけた」の否定は「かけていない人がいる」',
    card10Row3c: '「どの攻撃者も破れない」の否定は「破れる攻撃者がいる」',
    card10Row4b: '「かけ忘れた人がいる」の否定は「全員がかけた」',
    card10Row4c: '「解くアルゴリズムがある」の否定は「どのアルゴリズムも解けない」',
    card11Title: '帰着の例：素因数分解からRSA問題へ',
    card11Body1: 'RSA問題は、公開鍵(N, e)と暗号文cから、m^e≡c (mod N)となる平文mを求める問題です。'
      + '「Nを素因数分解する\u200bアルゴリズムFがある」と仮定し、Fを部品として、RSA問題を解くアルゴリズムRを次のように組みます。',
    card11Figure: 'Fを部品にして、RSA問題を解くアルゴリズムRを組んだ図',
    'fig.r': 'R：RSA問題を解くアルゴリズム',
    'fig.f1': 'F：素因数分解を解く',
    'fig.f2': 'アルゴリズム（中は見ない）',
    'fig.p1': 'p−1とq−1を計算する',
    'fig.e1': '拡張ユークリッドの互除法',
    'fig.e3': 'となるdを求める',
    'fig.m': 'm＝c^d mod Nを計算する',
    card11Source: '出典：IPUSIRON『暗号技術のすべて』（翔泳社）の図4.25（P303）をもとに作図。'
      + '本書では素因数分解のアルゴリズムをA、RSA問題を解くアルゴリズムをBと呼んでいます。'
      + '本ツールでは、AとBを条件の名前で使っているため、それぞれをF（Factoring）とR（RSA）に呼び変えました。',
    card11Step1: 'FにNを渡し、素因数pとqを受け取る（Fの中身は見ない）。',
    card11Step2: 'φ(N)（オイラーのφ関数。1からNまでのうちNと共通の約数を持たない数の個数）を計算する。N＝pqのとき、φ(N)＝(p−1)(q−1)である。',
    card11Step3: 'ed≡1 (mod φ(N))となるdを、拡張ユークリッドの互除法（このようなdを速く求める計算の方法）で求める。',
    card11Step4: 'm＝c^d mod Nを計算して出力する。',
    card11Body2: 'F以外の手順は効率のよい計算だけなので、Fが効率よく動けばRも効率よく動きます。'
      + 'RはFの中身を見ず、Nを渡してpとqを受け取るだけなので、素因数分解を解くどのアルゴリズムをFに差し込んでも動きます。'
      + 'Fを別の素因数分解のアルゴリズムに取り替えても、Rの手順は同じままで、作り直す必要はありません。'
      + 'これは「任意」と「存在」のカード（カード9）の右の図と同じ形で、図の攻撃者の代わりにFを差し込んでいます。記号で書くと∃R∀Fです。',
    card11Head1: '区分',
    card11Head2: '内容',
    card11Row1a: 'この帰着が示すこと',
    card11Row1b: '素因数分解が解けるなら、RSA問題も解ける。対偶にすると、RSA問題が難しいなら、素因数分解も難しい',
    card11Row2a: '示していないこと',
    card11Row2b: '素因数分解が難しいなら、RSA問題も難しい（RSA問題が素因数分解と同じ難しさかは、わかっていない）',
    card11Body3: 'そのため、RSA仮定（RSA問題が難しいという仮定）は、素因数分解が難しいという仮定より強い仮定です（強い・弱いの意味はカード9と同じです）。'
      + 'RSA問題を解く方法が見つかっても、それで秘密鍵dが求まるかはわかりません。暗号の安全性を素因数分解の難しさに帰着できる方式には、Rabin暗号があります。',
    card11Body4: 'ここで示したのは「RSA問題が難しいならば、素因数分解も難しい」です。素因数分解の難しさは結論の側にあるので、「素因数分解が難しいならRSA問題も難しい」とは、前と後ろが入れ替わった主張です。',
    cardLogicTitle: 'トートロジー、ド・モルガン、推移',
    cardLogicBody1: 'どんな場合でも真になる式をトートロジー（恒真式）、どんな場合でも偽になる式を矛盾と呼びます。'
      + '「明日は雨が降るか、降らないか」（A∨¬A）はAが真でも偽でも真なのでトートロジーで、「雨が降り、しかも降らない」（A∧¬A）は矛盾です。'
      + '図では、トートロジーが一番上の常に真（4/4）、矛盾が一番下の常に偽（0/4）です。常に真はどの演算よりも緩く、常に偽はどの演算よりも厳しい演算です。',
    cardLogicBody2: 'ド・モルガンの法則は、「かつ」と「または」を否定したときの関係です。¬(A∧B)＝¬A∨¬B、¬(A∨B)＝¬A∧¬Bが成り立ちます。'
      + '「社内からの接続で、しかも多要素認証を済ませた」ではない接続は、「社外からの接続か、多要素認証を済ませていない接続」です。'
      + '図では、ANDを180度回した位置にNAND（¬A∨¬B）が、ORを180度回した位置にNOR（¬A∧¬B）があります（カード6）。',
    cardLogicBody3: 'A→BとB→Cが成り立てば、A→Cも成り立ちます（推移）。「管理者ならば社員である」と「社員ならば入館証を持つ」から、「管理者ならば入館証を持つ」が言えます。図で線を上へ続けてたどるのも同じ形です。'
      + 'ANDからAへ、AからORへと上へたどれるので、ANDが真ならORも必ず真です。',
    cardLawTitle: '日常の「または」と法令の言葉',
    cardLawBody1: '日常の「または」には2つの意味があります。「身分証には運転免許証またはパスポートを使えます」では、両方を持ってきてもかまいません（OR）。'
      + '「ランチにはスープまたはサラダが付きます」では、ふつうはどちらか一方だけです（XOR）。',
    cardLawBody2: '図では、XORはORのすぐ下の段にあり、線でつながっています。両方が真の場合（TT）を外すぶんだけ、XORのほうが厳しい演算です。'
      + 'どちらの意味かを取り違えると、ルールが思っていたより緩くなったり厳しくなったりします。',
    cardLawBody3: '日本の法令では、選ぶ意味の「又は」「若しくは」と、並べる意味の「及び」「並びに」を使い分けます。'
      + '選ぶ語を重ねるときは大きい区切りに「又は」、小さい区切りに「若しくは」を使い、並べる語を重ねるときは小さい区切りに「及び」、大きい区切りに「並びに」を使います。'
      + 'たとえば「A若しくはB又はC」は「(AかB)か、C」、「A及びB並びにC」は「(AとB)と、C」と読みます。',
    cardLawBody4: '法令の「又は」は、両方に当てはまる場合も含むORとして読みます。図では、「又は」「若しくは」がOR、「及び」「並びに」がANDです。',
    cardLawHead1: '語',
    cardLawHead2: '意味',
    cardLawHead3: '区切り',
    cardLawRow1a: '又は',
    cardLawRow2a: '若しくは',
    cardLawRow3a: '及び',
    cardLawRow4a: '並びに',
    cardLawChoose: '選ぶ（OR）',
    cardLawJoin: '並べる（AND）',
    cardLawLarge: '大きい区切り',
    cardLawSmall: '小さい区切り',
    cardCircuitTitle: '回路ではNANDとNORが基本の部品',
    cardCircuitBody1: 'トランジスターは、電気で開け閉めするスイッチの部品です。集積回路で広く使われるCMOS（2種類のトランジスターを組にした回路の作り方）では、NANDのゲートはトランジスター4個で作れます。'
      + 'ANDは、NANDのあとに否定（トランジスター2個）を付けて作るので6個になります。NORも4個で作れます。そのため回路では、ANDやORよりもNANDやNORが基本の部品になります。'
      + 'カード11のとおり、NANDだけでどの演算も作れることも、この使い方を支えています。',
    cardCircuitBody2: '1桁の2進数を足す半加算器は、和がXOR、桁上がりがANDです。1＋1＝10（2進数）では、和の桁が1⊕1＝0、桁上がりが1∧1＝1になります。半加算器は、NAND5個でも組めます。',
    cardCircuitBody3: '「図で見る」でXORとANDを選ぶと、両方を満たす演算は常に偽です。和と桁上がりが同時に1になることはない、ということが図から読めます。'
      + 'どちらかを満たす演算はORなので、和か桁上がりのどちらかが1になるのは、AかBの少なくとも一方が1のときです。',
    cardCircuitHead3: '和（XOR）',
    cardCircuitHead4: '桁上がり（AND）',
    cardWaterTitle: '水の流れで作る論理演算',
    cardWaterBody1: '水の流れでも論理演算を作れます。弁が開いていることを入力の真（T）、出口に水が出ることを出力の真（T）とみます。管の途中に弁を2つ直列に付けると、両方が開いたときだけ水が流れるのでANDです。'
      + '弁を2つ並列に付けると、どちらか1つが開いていれば流れるのでORです。',
    cardWaterBody2: 'これは電気回路でスイッチを直列・並列につなぐのと同じ形です。論理南京錠（カード20）では関係が入れ替わります。'
      + '南京錠は開けると輪が切れる部品なので、1本の輪に続けてつなぐとOR、別々の鎖に分けるとANDになります。弁の直列・並列と見比べると、違いがわかります。'
      + '一方、NOTは弁だけでは作れず、水の圧力で別の弁を閉める仕掛けが要ります。南京錠のNOTに、閂を押し出すばねが要ったのと同じ事情です。',
    cardWaterBody3: '電気を使わず、流れだけで動く論理素子を流体素子（フルイディクス）と呼びます。1960年代ごろに盛んに研究され、主に空気で使われましたが、液体でも原理は同じです。'
      + '細い噴流（主流）はコアンダ効果（流れが近くの壁に沿って曲がる性質）で左右どちらかの壁に沿って流れ、横から制御の噴流を当てると、反対側の出口へ切り替わります。',
    cardWaterBody4: '制御の入力がどちらもないときだけ決まった出口に流れるようにするとNORになり、NORだけでどの演算も組めます（カード11）。'
      + '電気が使いにくい場所や、電磁波・高温に強いことが求められる場所で検討されました。'
      + '微小な流路（マイクロ流体）の中で論理ゲートを作る研究もあり、化学のカード（カード22）の分子の論理ゲートと近い考え方です。',
    cardWaterFigure: '水の流れで作る論理演算の図。上は弁2つを直列につないだANDと並列につないだOR。下は流体素子のNORで、制御がないと主流が出力の出口へ流れ、Aの制御が当たると排出の出口へ移る様子を並べて比べる',
    'water.and': 'AND（直列）',
    'water.or': 'OR（並列）',
    'water.out': '出力',
    'water.cap1': '弁を直列にするとAND、並列にするとOR。弁が開いている＝T、出口に水が出る＝T',
    'water.cap2': '制御がないと主流は出力へ。AかBの制御が当たると主流は排出の出口へ移り、出力から出なくなる＝NOR',
    'water.vent': '排出',
    'water.off': '制御なし（A＝F、B＝F）',
    'water.on': 'Aの制御あり（A＝T）',
    'water.outT': '出力＝T',
    'water.outF': '出力＝F',
    'water.sum': 'AとBがどちらもFのときだけ出力＝T（NOR）',
    cardCommTitle: 'パリティとワンタイムパッドのXOR',
    cardCommBody1: '偶数パリティは、データのビットをすべてXORした値を、もう1ビット付け足す方法です。データ1011なら1⊕0⊕1⊕1＝1なので、1を付けて10111を送ります。これで1の個数は必ず偶数になります。',
    cardCommBody2: '受け取った側も全ビットをXORし、結果が1なら、どこかで誤りが起きたとわかります。1ビットの誤りは必ず見つかりますが、2ビットが同時に反転すると結果は0に戻るので、見つけられません。'
      + 'たとえば10111が10100に化けても、1の個数は2個で偶数のままです。',
    cardCommBody3: 'XORには、同じ値をもう一度XORすると元に戻る性質があります（A⊕K⊕K＝A）。'
      + 'ワンタイムパッドでは、平文1010と鍵0110のXORで暗号文1100を作り、暗号文に同じ鍵0110をXORすると平文1010に戻ります。暗号化と復号が同じ演算です。',
    cardCommBody4: '図では、XORは真ん中の段（2/4）にあり、出力が半々に出ます。鍵のビットが0と1を半々の確率でとるなら、暗号文のビットも平文によらず半々になります。'
      + 'ただしXORは1次式なので、カード16のとおり、それだけでは暗号の部品として足りません。ワンタイムパッドは、鍵を一度しか使わないことで安全性を保っています。',
    cardSetTitle: 'ベン図の塗り方とSQLのWHERE',
    cardSetBody1: 'ベン図は、Aだけ・Bだけ・両方・どちらでもない、の4つの領域に分かれます。各領域を塗るか塗らないかで2×2×2×2＝16通りになり、16の演算にそのまま対応します。'
      + '「図で見る」で演算を選ぶと、詳しい欄にそのベン図が出ます。',
    cardSetBody2: '下の表では、A＝Pythonを書ける人、B＝SQLを書ける人とします。',
    cardSetBody3: 'SQLのWHERE（データベースから行を選ぶ条件）に条件をANDで足すと、返る行は減るか変わりません（厳しくなる）。ORで足すと、増えるか変わりません（緩くなる）。'
      + '図でいえば、ANDで足すと線を下へ、ORで足すと線を上へたどる動きです。',
    cardSetBody4: 'ただしSQLには値がないことを表すNULLがあり、比較の結果は真・偽・不明の3つです（3値論理）。WHEREは結果が真の行だけを返します。'
      + 'そのため、xがNULLの行は、WHERE x = 1 OR NOT (x = 1)でも返りません。真偽2値のこのツールでは常に真になる式ですが、SQLでは結果が違います。',
    cardSetHead1: '集合の演算',
    cardSetHead2: '論理の演算',
    cardSetHead3: '当てはまる人',
    cardSetRow1a: '積（A∩B）',
    cardSetRow1c: 'PythonもSQLも書ける人',
    cardSetRow2a: '和（A∪B）',
    cardSetRow2c: '少なくとも一方を書ける人',
    cardSetRow3a: '差（A−B）',
    cardSetRow3c: 'Pythonは書けるがSQLは書けない人',
    cardSetRow4a: '対称差',
    cardSetRow4c: '一方だけを書ける人',
    cardSecTitle: '検知のルールの緩さと、見逃し・誤検知',
    cardSecBody1: '検知のルールでは、攻撃を見逃すこと（見逃し）と、攻撃でないものに警告を出すこと（誤検知）の両方を減らしたいのですが、ふつうは一方を減らすと他方が増えます。'
      + 'ここでは、A＝深夜のログイン、B＝初めての端末とします。',
    cardSecBody2: 'ルールを緩くする（ANDからORへ、図の上の段へ）と、どちらか一方の兆候でも警告するので見逃しは減ります。その代わり、深夜にいつもの端末で作業しただけの人にも警告が出て、誤検知が増えます。'
      + '厳しくする（ORからANDへ、図の下の段へ）と誤検知は減りますが、昼間に初めての端末から入った攻撃者を見逃します。',
    cardSecBody3: '「ルールで読む」タブの「検知のルール」で変更前と変更後を選ぶと、この増減を判定と表で確かめられます。'
      + '判定が「どちらでもない」の書き換えでは、新しく警告する場合と警告しなくなる場合が同時に生じるので、見逃しと誤検知の両方を見直す必要があります。',
    cardPadTitle: '論理南京錠：南京錠のつなぎ方で作る論理演算',
    cardPadBody1: '論理南京錠は、南京錠と掛け金のつなぎ方で論理演算を作る考え方です。南京錠1つを入力とみて、開いているときを真（T）、閉じているときを偽（F）とし、扉が開くかどうかを出力とみます。',
    cardPadBody2: 'それぞれ別の南京錠で留めた2本の鎖で扉と柱を巻くと、両方の南京錠を開けないと扉は開かないのでANDです。'
      + '1本の鎖の輪に南京錠を2つ続けてつなぎ（デイジーチェーン）、その輪で扉を留めると、どちらか1つを開ければ輪が切れて扉が開くのでORです。'
      + '南京錠は開けると輪が切れる部品なので、水の流れのカード（カード13）の弁とは、続けてつなぐか分けるかとAND・ORの関係が入れ替わります。'
      + '共用の門では、使う人がそれぞれ自分の南京錠を輪に足して、自分の鍵だけで開けられるようにする使い方があります。',
    cardPadBody3: 'セキュリティの目で見ると、ORでつないだ扉では、攻撃者はいちばん破りやすい南京錠を選べるので、全体の強さはいちばん弱い錠で決まります。ANDなら、全部を破る必要があります。'
      + '「ルールで読む」タブの「復旧の入口と多要素認証」の場面で、ORの入口のうち弱いほうが攻撃者に選ばれるのと同じ形です。',
    cardPadBody4: '鍵の複製を配ってANDとORを組み合わせると、「3人のうち2人がそろえば開く」扉も作れます。式は(A∧B)∨(B∧C)∨(C∧A)で、カード16にある3入力の多数決と同じです。'
      + '決まった人数がそろったときだけ秘密を取り出せる秘密分散（しきい値法）の考え方につながります。',
    cardPadBody5: 'NOT・NAND・NORは、ばねで閂（かんぬき）を押し出す仕掛けを足せば作れる形の一つとして示しました。実物で確かめた形ではありません。'
      + 'NANDとNORは、それだけでどの演算も組み立てられる演算です（カード11）。下の図の左が扉、右が柱です。',
    cardPadFigure: 'AND・OR・NOT・NAND・NORの5つの論理南京錠の図。左が扉、右が柱。ANDは2本の鎖を別々の南京錠で留め、ORは1本の輪に南京錠を2つ続けてつなぐ。'
      + 'NOT・NAND・NORは、ばねが押し出す閂を、閉じた南京錠で引いた位置に留める',
    'pad.and': '2本の鎖を別々の南京錠で留める。両方を開けると扉が開く',
    'pad.or': '1本の輪に南京錠を続けてつなぐ。どちらかを開ければ輪が切れて扉が開く',
    'pad.not': 'ばねが閂を押し出す。南京錠が閉じて閂を留めている間は扉が開き、南京錠を開けて外すと閂が柱に入る',
    'pad.nand': '同じ閂を南京錠2つで留める。両方を開けて外したときだけ閂が出て扉が閉まる',
    'pad.nor': '同じ閂を、南京錠2つをはさんだ鎖の輪で留める。どちらかを開けると閂が出る',
    cardBioTitle: '遺伝子のスイッチ：ラクトースオペロン',
    cardBioBody1: '大腸菌は、ラクトース（乳糖）を分解するための遺伝子を、ひとまとまり（ラクトースオペロン）で持っています。'
      + 'おおまかに言うと、このまとまりは、ラクトースがあって、グルコース（ブドウ糖）がないときに強く働きます。',
    cardBioBody2: 'ラクトースがないときは、抑える役のたんぱく質（リプレッサー）が遺伝子の読み出しを止めるので、ほとんど作られません。グルコースがあるときは、ラクトースがあっても働きは弱くなります。'
      + 'A＝ラクトースがある、B＝グルコースがあるとすると、強く働く条件はおおまかにA∧¬Bです。',
    cardBioBody3: '図では、A∧¬Bは下から2段目（1/4）にあります。A∧¬BはA→Bの否定なので、'
      + '図ではA→Bのちょうど反対側（図を180度回すと重なる位置。カード6）にあります（カード8の背理法の行と同じ演算）。'
      + '遺伝子どうしが互いのスイッチを入れたり切ったりする様子を、真偽の組み合わせで表す考え方をブール・ネットワークと呼びます。実際の細胞では量が連続して変わるので、真偽で表すのはおおまかな見取り図です。',
    cardChemTitle: '光で読み出す分子のANDゲート',
    cardChemBody1: '1993年、A. P. de Silvaらは、2種類のイオンがそろったときだけ強い蛍光を出す分子をNatureで報告しました。'
      + '入力は2種類のイオンがあるかないか、出力は光るかどうかで、真理値表はANDと同じです。',
    cardChemBody2: '分子の反応を論理演算として読むこうした研究は、分子の論理ゲートと呼ばれる分野になっています。',
    cardChemBody3: 'イオンの濃さや光の強さは連続した量なので、ある値（しきい値）より上か下かで真と偽に分けて読みます。'
      + '図では、この分子はANDと同じ下から2段目（1/4）の演算で、2つの入力がそろう1つの場合だけ真になる厳しい条件です。',
    cardMedTitle: '2つの検査の組み合わせ方',
    cardMedBody1: '検査の性能は、病気の人を陽性と判定する割合（感度）と、病気でない人を陰性と判定する割合（特異度）で表します。'
      + '2つの検査を組み合わせるときは、両方が陽性なら陽性とする方法（AND、直列）と、どちらかが陽性なら陽性とする方法（OR、並列）があります。',
    cardMedBody2: '例として、検査1を感度90％・特異度90％、検査2を感度80％・特異度95％とし、2つの検査の誤りは互いに独立とします。'
      + 'ANDの感度は0.9×0.8＝0.72、ORの特異度は0.9×0.95＝0.855​です。'
      + 'ANDの特異度は、病気でない人を2つの検査がどちらも陽性と誤る割合を1から引いて、1−0.1×0.05＝0.995​です。'
      + 'ORの感度は、病気の人を2つの検査がどちらも陰性と誤る割合を1から引いて、1−0.1×0.2＝0.98​です。',
    cardMedBody3: '病気でない人を陽性と判定することを偽陽性、病気の人を陰性と判定すること（見逃し）を偽陰性と呼びます。図では、ANDは厳しい側（1/4）、ORは緩い側（3/4）です。'
      + '厳しくすると偽陽性が減って偽陰性が増え、緩くすると逆になります。カード19の検知のルールと同じ関係です。',
    cardMedHead1: '判定のしかた',
    cardMedHead2: '感度',
    cardMedHead3: '特異度',
    cardMedRow1: '検査1だけ',
    cardMedRow2: '検査2だけ',
    cardMedRow3: 'AND（両方とも陽性）',
    cardMedRow4: 'OR（どちらかが陽性）',
    yes: '○',
    no: '×',

    // ===== ヘルプ =====
    helpTitle: 'ヘルプ',
    helpClose: '閉じる',
    helpGo: '「{tab}」タブを開く',
    introFeaturesHeading: 'このツールでできること',
    helpFeature1: '演算を選んで、緩い演算と厳しい演算を見る',
    helpFeature2: 'ルールの書き換えが緩くしたか厳しくしたかを判定する',
    helpFeature3: '16個の数え方、証明の型、暗号の安全性の証明から、回路・通信・医学などでの使われ方までを読む',
    helpReadHeading: '図の読み方',
    helpRead1: '「T（True）＝1＝真」「F（False）＝0＝偽」と\u200bします。真理値表とベン図の場合は、TT・TF・FT・FF（AとBの順）の順に並べています。',
    helpRead2: 'ベン図：左の円がA、右の円がBです。枠の中で円の外は、AもBも偽の場合です。塗った所で、その演算が真になります。',
    helpRead3: '上の段ほど、真になる場合が多い（緩い）演算です。線は、4つの場合のうち、答え（真か偽か）が違う場合が1つだけの2つの演算を結びます。',
    helpRead4: '線をたどって上へ行ける演算は、選んだ演算より緩い演算です。下へ行ける演算は、厳しい演算です。',
    helpRead5: '押し方：1回押すと1つ目、別の演算を押すと2つ目を選びます。3つ目を押すと、それを1つ目にして選び直します。開いた直後は、例としてANDを選んでいます。最初に押した演算は、この例と置き換わります。'
      + '1つ目の演算に①、2つ目の演算に②の印が付き、2つの両方を満たす演算に▼、どちらかを満たす演算に▲が付きます。選んだ演算をもう一度押すと外します。'
      + 'キーボードでは、Tabで移って、EnterかSpaceで選びます。',
    helpRead6: '幅の狭い画面では、図の印にベン図を出しません。選んだ演算のベン図は、図の下の欄に出ます。',
    helpRead7: '紫と灰色の斜線：⊕はXORを表します。16個の演算は、どれも1・A・B・A×BをXORでつないだ式で書けます（例：OR＝A⊕B⊕A×B、AND＝A×B、XOR＝A⊕B）。'
      + 'A×B（掛け算）の項がない式を1次式と呼びます。1次式で書ける演算は、連立1次方程式を解く方法で入力を割り出せてしまうので、暗号の部品には使えません。',
    sourcesHeading: '出典',
    source1: 'IPUSIRON『暗号技術のすべて』翔泳社、2017年（図4.24・図4.25、P302〜303）',
    source2: 'Donald E. Knuth『The Art of Computer Programming』Vol. 4A、7.1.1節（2変数の16の論理演算の名前と記号）',
    source3: 'Jonathan Katz、Yehuda Lindell『Introduction to Modern Cryptography』第3版、CRC Press、2020年（帰着による安全性の証明、RSA仮定）',
    source4: 'O. Reingold、L. Trevisan、S. Vadhan「Notions of Reducibility between Cryptographic Primitives」TCC 2004（帰着の分類）',
    source5: 'D. Boneh、R. Venkatesan「Breaking RSA May Not Be Equivalent to Factoring」EUROCRYPT 1998',
    source6: 'A. P. de Silva、H. Q. N. Gunaratne、'
      + 'C. P. McCoy「A molecular photoionic AND gate based on fluorescent signalling」Nature 364、42〜44、1993年',
    relatedHeading: '関連ツール',
    related1: 'OTP Animation（XORで暗号化するワンタイムパッドの動き）',
    related2: 'Perceptron OTP Visualizer（ニューロン1つで作れるNANDと、作れないXOR）',
    related3: 'Account Domino Mapper（アカウントの復旧の入口と多要素認証）',
  };

  const en = {
    title: 'Sixteen Gate Lattice',
    subtitle: 'See all 16 two-input logic operations on one diagram, from loosest to strictest',
    themeDark: 'Dark',
    themeLight: 'Light',
    languageButton: 'JA',
    languageToggle: 'JA: Switch to Japanese',
    helpButton: 'Help',
    introLead: 'From two conditions A and B you can build 16 logic operations, AND and OR among them. '
      + 'This tool places all 16 on one diagram by the cases in which each one is true, so that you can see from the positions '
      + 'whether one operation is stricter or looser than another.',
    introTF: 'T stands for true (1) and F for false (0).',
    noscript: 'Enable JavaScript to use this tool.',
    tabsLabel: 'Tool tabs',
    tabDiagram: 'Diagram',
    tabRules: 'Rules',
    tabReference: 'Reference',
    introNote: 'Everything is calculated in this page. Nothing is sent anywhere.',
    githubLink: 'GitHub (ipusiron/sixteen-gate-lattice)',

    'label.true': 'Always true',
    'label.false': 'Always false',
    'name.true': 'tautology',
    'name.or': 'disjunction',
    'name.converse': 'converse implication',
    'name.implies': 'implication',
    'name.nand': 'negated conjunction',
    'name.a': 'A itself',
    'name.b': 'B itself',
    'name.xnor': 'equivalence',
    'name.xor': 'exclusive or',
    'name.notb': 'negation of B',
    'name.nota': 'negation of A',
    'name.and': 'conjunction',
    'name.anotb': 'nonimplication',
    'name.notab': 'converse nonimplication',
    'name.nor': 'negated disjunction',
    'name.false': 'contradiction',
    'alias.true': 'Verum',
    'alias.converse': 'A←B',
    'alias.nand': 'Sheffer stroke (A↑B)',
    'alias.xnor': 'Biconditional, ¬(A⊕B)',
    'alias.xor': 'Nonequivalence',
    'alias.anotb': '¬(A→B)',
    'alias.notab': '¬(B→A)',
    'alias.nor': 'Peirce arrow (A↓B)',
    'alias.false': 'Falsum',
    opName: '{label} ({name})',

    diagramLead: 'Press an operation: the looser operations turn blue and the stricter ones orange. Press another one to compare the two.',
    exampleNote: 'AND is selected at first.',
    rankNote: 'The number on the left is how many of the four cases make the operation true.',
    figureLabel: 'Diagram of the 16 operations',
    selLineOne: 'Selected: {label} (true in {k} of 4 cases)',
    selLineTwo: 'Selected: (1) {x}, (2) {y}',
    selLineNone: 'Press an operation to select it.',
    toDetail: 'Go to "Selected operation" below',
    countLine: '{looser} looser than {label}, {stricter} stricter, {incomparable} not comparable',
    incomparableNote: 'An operation without a color is false in some case where {label} is true, and true in some case where {label} is false.',
    meetLine: '▼ Satisfies both: {name}',
    joinLine: '▲ Satisfies either: {name}',
    compNote: 'Whenever {x} is true, {y} is true too, so {x} itself satisfies both and {y} itself satisfies either.',
    compFalse: 'Always false is never true, so Always false satisfies both and {y} satisfies either.',
    compTrue: 'Always true is true in every case, so {x} satisfies both and Always true satisfies either.',
    legendSelected: 'Thick frame = the selected operation',
    legendLooser: 'Blue = always true when the selected operation is true (looser)',
    legendStricter: 'Orange = whenever it is true, the selected operation is true too (stricter)',
    legendNone: 'No color = not comparable',
    legendPicked: 'Thick frame with (1) and (2) = the two selected operations',
    legendMeet: '▼ = the operation that satisfies both (where lines down from the two meet)',
    legendJoin: '▲ = the operation that satisfies either (where lines up from the two meet)',
    legendLinear: 'Gray hatching = can be made with XOR and negation alone',
    legendQuadratic: 'Purple = cannot be made with XOR and negation alone; needs A×B (A and B)',
    legendBalance: 'Band = balanced (the row that is true in 2 of 4 cases)',
    cryptoCount: '{bal} balanced operations (the band), {both} of them need A×B',
    cryptoNote: 'Cipher components need operations that are balanced and also need A×B. No two-input operation has both. '
      + 'Ciphers therefore use operations with more inputs, such as the three-input majority. Card 16 in Reference explains more.',
    cryptoHint: 'The colors show which operations could serve in a cipher component such as an S-box.',
    resetButton: 'Clear',
    shareButton: 'Share',
    shareCopied: 'Link copied',
    shareManual: 'Copy the link in the box below',
    shareUrlLabel: 'Link to share',
    figureTools: 'Diagram tools',
    cryptoSwitch: 'Color by use in ciphers',
    switchOn: 'On',
    switchOff: 'Off',
    detailHeading: 'Selected operation',
    detailEmpty: 'Press an operation in the diagram to see its name and truth table here.',
    rowNotation: 'Notation',
    rowAlias: 'Also',
    rowEnName: 'English name',
    rowTrue: 'True in',
    aliasNone: 'None',
    trueCount: '{k} of 4 cases',
    vennCaption: 'Venn diagram: the left circle is A and the right circle is B. Inside the frame but outside the circles, A and B are both false. '
      + 'The shaded areas are where the operation is true.',
    colMeet: 'Both',
    colJoin: 'Either',
    nodeAria: '{label}, true in {k} of 4 cases',
    relSelected: ', selected',
    relPicked: ', selected ({n})',
    relLooser: ', looser than {sel}',
    relStricter: ', stricter than {sel}',
    relIncomparable: ', not comparable with {sel}',
    relMeet: ', satisfies both',
    relJoin: ', satisfies either',
    relLinear: ', can be made with XOR and negation alone',
    relQuadratic: ', needs A×B',

    rulesLead: 'Choose a situation to give A and B a meaning; their meaning changes from situation to situation. '
      + 'Choose the operation before and after a change, and the tool tells you whether the rule became looser or stricter.',
    sceneLegend: 'Situation',
    'scene.permit.label': 'Access rule',
    'scene.permit.a': 'connection from inside the company',
    'scene.permit.b': 'multi-factor authentication done',
    'scene.permit.desc': 'The condition for allowing a login. AND lets in only connections that meet both; OR lets in a connection that meets either.',
    'scene.detect.label': 'Detection rule',
    'scene.detect.a': 'login late at night',
    'scene.detect.b': 'device never seen before',
    'scene.detect.desc': 'The condition for raising an alert. AND alerts only when both happen together; OR alerts on either one.',
    'scene.implication.label': 'Misreading "if ... then"',
    'scene.implication.a': 'connection from outside the company',
    'scene.implication.b': 'multi-factor authentication done',
    'scene.implication.desc': 'Two statements about the connection records. Before, A→B says "Every connection from outside has completed '
      + 'multi-factor authentication." After, B→A says "Every connection that completed multi-factor authentication came from outside." '
      + 'They look alike, but they are different operations.',
    'scene.implication.note': 'A connection from inside that completed multi-factor authentication (A = F, B = T) does not go against A→B, '
      + 'but goes against B→A (row 3 of the table). '
      + 'In the rows where A is false (rows 3 and 4), A→B is T whatever B is. '
      + 'If there are no connections from outside at all, '
      + 'no connection goes against "every connection from outside has passed multi-factor authentication", '
      + 'so the statement is not broken. That is why, when A is false, it counts as true whatever B is.',
    'scene.recovery.label': 'Recovery and multi-factor authentication',
    'scene.recovery.a': 'passed the email check',
    'scene.recovery.b': 'passed the SMS check',
    'scene.recovery.desc': 'The condition for accepting a password reset. OR accepts one check of the two, so an attacker can pick the easier way in. '
      + 'AND asks for both checks.',
    'scene.recovery.link': 'A tool that maps how recovery routes connect accounts (Account Domino Mapper)',
    'scene.free.label': 'Free choice',
    'scene.free.a': 'condition A',
    'scene.free.b': 'condition B',
    'scene.free.desc': 'Choose the operation before and after without giving A and B a meaning.',
    meaningLine: 'A = {a}, B = {b}',
    beforeLabel: 'Before',
    afterLabel: 'After',
    rulesFigureNote: 'The open circle marks the operation before, and the filled circle the operation after. '
      + 'This diagram only shows the change; pressing it selects nothing.',
    rulesFigureAria: 'Diagram of the change from {before} to {after}',
    verdictLabel: 'Result: ',
    'verdict.looser': 'Looser (more cases match)',
    'verdict.stricter': 'Stricter (fewer cases match)',
    'verdict.neither': 'Neither (some cases came in and others went out)',
    'verdict.same': 'The same (the cases that match do not change)',
    'arrow.looser': 'The thick lines and the arrow follow the lines up from the operation before to the operation after.',
    'arrow.stricter': 'The thick lines and the arrow follow the lines down from the operation before to the operation after.',
    'arrow.neither': 'No path of lines leads from one to the other, so neither one is stricter. The curved arrow only joins the two.',
    'arrow.same': 'The operations before and after are the same (double frame).',
    casesHeading: 'The four cases',
    colChange: 'Change',
    gained: '+ now matches',
    lost: '− no longer matches',
    'say.permit.looser': 'More cases get through. Check that cases that should be stopped are not let through.',
    'say.permit.stricter': 'Fewer cases get through. Some people who got through before are now stopped.',
    'say.permit.neither': 'The cases that get through changed: some people now get through, and others are now stopped.',
    'say.permit.same': 'The cases that get through do not change.',
    'say.detect.looser': 'More cases raise an alert. Fewer attacks are missed, but there may be more false alarms.',
    'say.detect.stricter': 'Fewer cases raise an alert. There are fewer false alarms, but more attacks may be missed.',
    'say.detect.neither': 'The cases that raise an alert changed: some now raise an alert, and others no longer do.',
    'say.detect.same': 'The cases that raise an alert do not change.',
    'say.recovery.looser': 'More cases are accepted for a reset. An attacker also has more ways in.',
    'say.recovery.stricter': 'Fewer cases are accepted for a reset. The rightful owner may also be unable to reset more often.',
    'say.recovery.neither': 'The cases accepted for a reset changed: some are now accepted, and others no longer are.',
    'say.recovery.same': 'The cases accepted for a reset do not change.',
    'say.free.looser': 'More cases are true.',
    'say.free.stricter': 'Fewer cases are true.',
    'say.free.neither': 'The cases that are true changed places.',
    'say.free.same': 'The cases that are true do not change.',
    notesHeading: 'Notes',
    notesTitle: 'About: {scene}',
    notesLead: 'These notes are about the situation and stay the same whichever pair of rules you choose.',
    'notes.permit.1': 'AND lets through only connections that come from inside the office and have passed multi-factor authentication. '
      + 'With OR, a connection from outside passes if it has multi-factor authentication, and one from inside passes even without it. '
      + 'AND and OR differ in the two rows TF and FT of the table.',
    'notes.permit.2': 'The more cases pass, the more ways an attacker has to get in (the attack surface grows). '
      + 'An attacker who has got into the office network, for example, passes an OR rule without multi-factor authentication. '
      + 'Changing OR to AND closes that way in.',
    'notes.permit.3': 'Going further: zero trust drops the assumption that a connection from inside the office can be trusted, '
      + 'and checks the user and the device on every connection. '
      + 'With what is called conditional access, conditions such as location, '
      + 'device state and sign-in risk are combined to allow access, ask for another check, or block it. '
      + 'Each condition added with AND moves the rule down the diagram.',
    'notes.detect.1': 'AND raises an alert only for a login that is late at night and from a new device; OR raises one for either. '
      + 'Stricter (AND) means fewer false alarms but more misses; looser (OR) means the opposite.',
    'notes.detect.2': 'When OR is changed to AND, an attacker who logs in from a new device in the daytime no longer raises an alert. '
      + 'Before making a rule stricter, decide which misses are acceptable.',
    'notes.detect.3': 'Going further: real monitoring often uses correlation rules that raise an alert from a combination of signs that are each weak on their own. '
      + 'Another way gives each sign a score and raises an alert when the total passes a threshold. '
      + 'When signs have strengths rather than just being present or absent, or when there are many of them, '
      + 'this goes beyond this tool, which handles only the truth values of two conditions.',
    'notes.implication.1': '"Every connection from outside has passed multi-factor authentication" (A→B) and '
      + '"every connection that passed multi-factor authentication came from outside" (B→A) look alike but claim different things. '
      + 'The two get mixed up when a policy is reworded or checked in an audit.',
    'notes.implication.2': 'For example, if you want to check A→B but collect the connections that passed multi-factor authentication '
      + 'and find that all came from outside, you have checked B→A. '
      + 'To check A→B, collect the connections from outside and see whether every one of them passed multi-factor authentication.',
    'notes.implication.3': 'Going further: an audit can check A→B by counting the cases that break it, that is, '
      + 'A∧¬B (connections from outside without multi-factor authentication). '
      + 'If there are none, A→B holds in the records; if there is even one, that record is a counterexample. '
      + 'A∧¬B is the negation of A→B (true only when A is T and B is F, the one case where A→B is false); '
      + 'in the diagram it sits directly opposite A→B, where A→B lands when the diagram is turned 180 degrees.',
    'notes.recovery.1': 'If a password reset is accepted after either an email check or an SMS check (OR), '
      + 'an attacker can pick whichever way in is easier to break. '
      + 'The account as a whole is only as strong as its weakest way in.',
    'notes.recovery.2': 'For example, an attacker who tricks a mobile carrier into moving the phone number to the attacker\'s SIM card '
      + '(a SIM swap) receives the codes sent by SMS. '
      + 'If an SMS check alone is enough for a reset, the account can be taken over that way, however strong the password is.',
    'notes.recovery.3': 'Changing OR to AND asks for both checks, so the attacker has fewer ways in to choose from. '
      + 'In exchange, the rightful owner can no longer reset the password after losing access to either the email or the phone.',
    'notes.recovery.4': 'Going further: reducing the ways in matters too. '
      + 'A passkey confirms the user with a key stored on the device; it resists phishing and leaves fewer occasions to rely on a password reset. '
      + 'Account Domino Mapper maps how the recovery routes of one account lead to other accounts.',
    'notes.free.1': 'Here A and B have no meaning. '
      + 'The higher the row, the more cases are true and the looser the operation; the lower the row, the stricter.',
    'notes.free.2': 'If you can follow the lines up from the rule before to the rule after, it became looser; if down, '
      + 'stricter; if neither way, the answer is neither. '
      + 'A rule that fits none of the other situations can be judged here by reading A and B as your own conditions.',

    refLead: 'The cards are grouped into five fields. Press the heading of a field to open or close it. '
      + 'Only the first field is open at first.',
    genreA: 'The 16 operations and the diagram (6 cards)',
    genreB: 'Logic and proof (4 cards)',
    genreC: 'Circuits, communication and data (5 cards)',
    genreD: 'Cryptography and security (5 cards)',
    genreE: 'Life sciences and medicine (3 cards)',
    card1Title: 'Where the 16 come from',
    card1Body: 'The truth values of A and B make four combinations (cases): TT, TF, FT and FF. '
      + 'An operation decides whether the answer is true or false in each of the four cases. '
      + 'The result for TT is true or false (2 choices), and there are 2 for TF, 2 for FT and 2 for FF, so there are 2×2×2×2 = 16 combinations in all. '
      + 'Sorted by how many cases are true, they are as in the table below.',
    card1Head1: 'Cases that are true',
    card1Head2: 'Operations',
    card2Title: 'Reading the diagram',
    card2Body1: 'The higher the row, the more cases are true, and the looser the operation is as a condition. '
      + 'A line joins two operations whose answers (true or false) differ in exactly one of the four cases. '
      + 'There are 32 lines in all. '
      + 'As an aside, the diagram is the edges of a four-dimensional cube drawn on a plane.',
    card2Body2: 'An operation you can reach by following lines upward is always true when the selected operation is true. '
      + 'For a pair you cannot connect by following lines, such as two operations in the same row, neither one is stricter.',
    card2Head1: 'Place in the diagram',
    card2Head2: 'Relation to the selected operation',
    card2Row1a: 'Reached by following lines up',
    card2Row1b: 'Looser (blue)',
    card2Row2a: 'Reached by following lines down',
    card2Row2b: 'Stricter (orange)',
    card2Row3a: 'Cannot be reached either way',
    card2Row3b: 'Not comparable (no color)',
    cardNamesTitle: 'Names of the 16 operations',
    cardNamesBody1: 'One operation can have several symbols, names and everyday phrasings, and the notation differs from field to field. '
      + 'The names in the table are the same as elsewhere in this tool, such as the details of a selected operation.',
    cardNamesBody2: 'In the notation column, '
      + '"C" is the notation of programming languages in the C family: left of the slash is the logical operation on truth values, '
      + 'right of it the bitwise one. An overline means negation. '
      + 'Truth values are in the order TT, TF, FT, FF.',
    cardNamesHead1: 'Operation',
    cardNamesHead2: 'Notation by field',
    cardNamesHead3: 'Gate name',
    cardNamesHead4: 'Name',
    cardNamesHead5: 'Everyday phrasing',
    cardNamesHead6: 'Truth values',
    'nt.logic': 'Logic',
    'nt.circuit': 'Circuits',
    'nt.c': 'C',
    'gate.or': 'OR',
    'gate.implies': 'IMPLY',
    'gate.nand': 'NAND',
    'gate.xnor': 'XNOR',
    'gate.xor': 'XOR',
    'gate.notb': 'NOT',
    'gate.nota': 'NOT',
    'gate.and': 'AND',
    'gate.nor': 'NOR',
    'daily.true': 'always',
    'daily.or': 'A or B (or both)',
    'daily.converse': 'if B then A',
    'daily.implies': 'if A then B',
    'daily.nand': 'not both A and B',
    'daily.a': 'just A',
    'daily.b': 'just B',
    'daily.xnor': 'A and B are the same',
    'daily.xor': 'either but not both',
    'daily.notb': 'not B',
    'daily.nota': 'not A',
    'daily.and': 'A and B',
    'daily.anotb': 'A but not B',
    'daily.notab': 'B but not A',
    'daily.nor': 'neither A nor B',
    'daily.false': 'never',
    card3Title: 'AND and OR of two operations',
    card3Body: 'For two operations X and Y, there is one operation that is true only when both are true (X∧Y), '
      + 'and one that is true when either is true (X∨Y). '
      + 'X∧Y is the highest operation you can reach by following lines down from both X and Y. '
      + 'X∨Y is the lowest operation you can reach by following lines up from both. '
      + 'Select two in Diagram, and X∧Y gets a ▼ and X∨Y a ▲.',
    card4Title: '"If A then B"',
    card4Body1: 'A→B (if A then B) is false only when A is true and B is false. '
      + 'When A is false, it is true whatever B is. '
      + 'For example, let A = a connection from outside and B = multi-factor authentication passed. '
      + 'If there are no connections from outside at all, '
      + 'no connection goes against "every connection from outside has passed multi-factor authentication", '
      + 'so the statement is not broken. That is why, when A is false, it counts as true whatever B is.',
    card4Body2: 'B→A is a different operation, at another place in the same row of the diagram. '
      + 'The contrapositive ¬B→¬A, on the other hand, has the same truth value as A→B in all four cases, '
      + 'so it is at the same place (the same operation).',
    card5Title: 'Negation and duality',
    card5Body1: 'Turn the diagram 180 degrees, and every operation lands where its negation is. NAND is where AND was, and A∧¬B is where A→B was.',
    card5Body2: 'Negate both inputs A and B, then negate the result too: the operation you get is the dual of the original. '
      + 'AND and OR are duals of each other (De Morgan\'s laws). With two inputs, the operations that are their own duals are A, B, ¬A and ¬B.',
    card5Head1: 'Operation',
    card5Head2: 'Negation',
    card5Head3: 'Dual',
    card6Title: 'What symmetric ciphers need from their parts',
    card6Body1: 'The ciphers on this card are symmetric-key ciphers built by mixing bits (block ciphers and stream ciphers), and hash functions. '
      + 'Public-key ciphers such as RSA rely on properties of numbers (such as the hardness of factoring), which is a separate story. '
      + 'On this card T (true) is written 1 and F (false) 0. '
      + 'A part of a symmetric cipher, such as an S-box, should output 0 and 1 equally often (balanced), '
      + 'and should not be a first-degree expression of XOR alone, one without product terms such as A×B (nonlinear).',
    card6Body2: 'An expression written with XOR (⊕) and AND (multiplication) is called the algebraic normal form. A×B is A times B, which is the same '
      + 'as A and B (AND). '
      + 'With the term A×B it is of degree 2; '
      + 'without it, of degree 1 or less. With two inputs, all six balanced operations (the row that is true in 2 of 4 cases) are of degree 1 or less, '
      + 'so no operation has both properties.',
    card6Body3: 'With three inputs, the majority function (1 when at least two of the three are 1) has both. '
      + 'Its algebraic normal form A×B⊕B×C⊕C×A is of degree 2, and it is 1 in four of the eight cases. '
      + 'The hash function SHA-256 uses this majority function as a part named Maj.',
    card6Head1: 'Operation',
    card6Head2: 'Algebraic normal form',
    card6Head3: 'Degree',
    card6Head4: 'Balanced',
    card6Link: 'A tool that shows a one-time pad encrypting with XOR (OTP Animation)',
    card7Title: 'NAND alone builds everything',
    card7Body: 'With NAND alone you can build every one of the 16 operations. NOR has the same property. '
      + 'The table writes negation, AND and OR with NAND alone. Once you have these three, you can put together the others.',
    card7Head1: 'To build',
    card7Head2: 'With NAND alone',
    card7Link: 'A tool that shows one neuron can make NAND but not XOR (Perceptron OTP Visualizer)',
    card7Game: 'Some games have you build parts from NAND, step by step, up to a CPU. Walkthroughs of two of them (in Japanese) are below.',
    card7NandGame: 'NandGame walkthrough (Japanese)',
    card7Turing: 'Turing Complete walkthrough (Japanese)',
    card8Title: 'Three types of proof',
    card8Body1: 'There are three ways to show the same "if A then B". Example: for an integer n, "if n² is even, then n is even" '
      + '(A = n² is even, B = n is even).',
    card8Head1: 'Type',
    card8Head2: 'Assume',
    card8Head3: 'Derive',
    card8Head4: 'Operation in the diagram',
    card8Row1a: 'Direct proof',
    card8Row2a: 'Proof by contrapositive',
    card8Row2d: '¬B→¬A (the same operation as A→B)',
    card8Row3a: 'Proof by contradiction',
    card8Row3b: 'A and ¬B',
    card8Row3c: 'A contradiction',
    card8Row3d: 'A∧¬B is always false',
    card8Body2: 'This example is hard to write as a direct proof, because knowing that n² is even does not easily tell you about n. '
      + 'By contrapositive, it is enough to show "if n is odd, n² is odd". Put n = 2k + 1; then n² = (2k + 1)² = 4k² + 4k + 1 = 2(2k² + 2k) + 1, which is odd.',
    card8Body3: 'A proof by contrapositive aims at a fixed conclusion, ¬A. A proof by contradiction may derive any contradiction. '
      + 'Deriving ¬A from ¬B contradicts the assumed A, so a proof by contrapositive can be rewritten as a special case of a proof by contradiction. '
      + 'A∧¬B in the row of proof by contradiction is the negation of A→B (true only when A is T and B is F, the one case where A→B is false). '
      + 'In the diagram it sits directly opposite A→B, where A→B lands when the diagram is turned 180 degrees (card 6).',
    card8Button: 'Select A→B and A∧¬B in Diagram',
    card9Title: 'Security proofs of ciphers use the contrapositive',
    card9Body1: 'This is the type "proof by contrapositive" of card 8. As an example, take the security proof of a cipher based on the RSA assumption. '
      + 'What we want to show is "if A (the RSA problem cannot be solved efficiently), then B (the cipher is secure)". '
      + 'A itself is an assumption that has not been proven yet (unproven, but widely believed by cryptographers; it is called the RSA assumption), '
      + 'so what can be shown is conditional security: "B holds if A is granted".',
    card9Body2: 'The actual proof shows the contrapositive: "if not B (there is an efficient attacker that breaks the cipher with non-negligible '
      + 'probability), then not A (that attacker can be used as a part to build an algorithm that solves the RSA problem efficiently)". '
      + '"Efficient" means finishing in a practical time even as the input grows, '
      + 'and a non-negligible probability is one that cannot be treated as 0 for being tiny. '
      + 'This construction is called a reduction. '
      + 'Nothing is known about the inside of the attacker, so the algorithm calls the attacker only through its inputs and outputs.',
    card9Body3: '¬B→¬A is the same operation as A→B (card 5), so showing the contrapositive shows the original claim. '
      + 'Which problem a cipher reduces to depends on the scheme: RSA-OAEP reduces to the RSA problem in the random oracle model (an approach that '
      + 'proves security by treating a hash function as an ideal random function), and the Rabin cipher reduces to factoring. '
      + 'Real proofs involve probability and computation time, so a diagram of truth values shows only the skeleton. '
      + 'Card 9 covers where "every attacker" and "there is an attacker" belong.',
    card9Head1: 'Symbol',
    card9Head2: 'Meaning in a security proof',
    card9Row1: 'The RSA problem cannot be solved efficiently (the RSA assumption)',
    card9Row2: 'The cipher is secure (what we want to show)',
    card9Row3: 'There is an efficient attacker that breaks the cipher with non-negligible probability',
    card9Row4: 'That attacker can be used as a part to build an algorithm that solves the RSA problem efficiently',
    card10Title: '"For every" and "there exists"',
    card10Body0: 'The diagram of the 16 operations deals only with the truth values of A and B. '
      + 'This card goes a step further and deals with the phrases "for every" (∀) and "there exists" (∃).',
    card10Body1: 'The order changes the meaning. '
      + 'In "every account has a password that opens it" (∀ account ∃ password), each account may have its own password. '
      + '"There is one password that opens every account" (∃ password ∀ account) claims a master password, and is the stronger claim. '
      + 'A stronger claim here means the same as "stricter" in the diagram: whenever the stronger one holds, the weaker one holds too.',
    card10Body2: 'Negation swaps ∀ and ∃. The negation of "no attacker can break it" is "some attacker can break it" (¬∀ = ∃¬), '
      + 'and the negation of "some attacker can break it" is "no attacker can break it" (¬∃ = ∀¬).',
    card10Body3: 'Apply this to the contrapositive in security proofs of ciphers (covered in detail on card 17 and card 18 in the field "Cryptography '
      + 'and security"). '
      + 'Here "efficient" means finishing in a practical time even as the input grows. '
      + 'B = "no efficient attacker can break it" (∀), so ¬B = "there is an attacker that breaks it" (∃). '
      + 'A = "no efficient algorithm can solve it" (∀), so ¬A = "there is an algorithm that solves it" (∃). '
      + 'Taking the contrapositive turns ∀ into ∃ on both sides.',
    card10Body4: 'The order of ∀ and ∃ also makes reductions stronger or weaker. Suppose three attackers break the cipher; the figure compares the two forms.',
    card10Body5: 'On the left: "for every attacker, there is a way to solve the problem using that attacker" (∀ attacker ∃ solver). '
      + 'The solver may be built anew for each attacker. In the password example above, this is a different password for each account.',
    card10Body6: 'On the right: "there is one construction R that solves the problem whichever attacker is plugged in" (∃R ∀ attacker). '
      + 'R does not look inside the attacker; it only hands over questions and takes the answers. This is called a black-box reduction. '
      + 'Like a master password, the right side is the stronger claim. R in card 18 works whichever factoring algorithm F is plugged in, so it has '
      + 'the right-hand form.',
    card10Figure: 'A figure comparing a separate solver for each attacker with one construction R that works for every attacker',
    'q.left': 'A separate solver for each attacker (∀∃)',
    'q.right': 'One R works for every attacker (∃∀)',
    'q.attacker': 'Attacker {n}',
    'q.solver': 'Solver {n}',
    'q.r': 'R (used without looking inside)',
    card10Head1: 'Form',
    card10Head2: 'Everyday example',
    card10Head3: 'Cryptographic example',
    card10Row1b: 'Every account has a password that opens it',
    card10Row1c: 'For every attacker, if it breaks the cipher, there is an algorithm that solves the mathematical problem (such as the RSA problem)',
    card10Row2b: 'There is one password that opens every account',
    card10Row2c: 'One construction R works for every attacker (a black-box reduction)',
    card10Row3b: 'The negation of "everyone locked the door" is "someone did not lock it"',
    card10Row3c: 'The negation of "no attacker can break it" is "some attacker can break it"',
    card10Row4b: 'The negation of "someone forgot to lock it" is "everyone locked it"',
    card10Row4c: 'The negation of "some algorithm solves it" is "no algorithm solves it"',
    card11Title: 'An example of a reduction: from factoring to the RSA problem',
    card11Body1: 'The RSA problem asks, given the public key (N, e) and a ciphertext c, for the plaintext m with m^e ≡ c (mod N). '
      + 'Assume "there is an algorithm F that factors N". Using F as a part, an algorithm R that solves the RSA problem is built as follows.',
    card11Figure: 'Diagram of the algorithm R that solves the RSA problem with F as a part',
    'fig.r': 'R: algorithm for the RSA problem',
    'fig.f1': 'F: algorithm for factoring',
    'fig.f2': '(not looked inside)',
    'fig.p1': 'compute p−1 and q−1',
    'fig.e1': 'Extended Euclidean algorithm',
    'fig.e3': 'finds d',
    'fig.m': 'compute m = c^d mod N',
    card11Source: 'Source: redrawn from Figure 4.25 (p. 303) of IPUSIRON, Ango Gijutsu no Subete (Shoeisha; Japanese-language book). '
      + 'The book calls the factoring algorithm A and the algorithm for the RSA problem B. '
      + 'This tool uses A and B for the two conditions, so they are renamed F (Factoring) and R (RSA).',
    card11Step1: 'Give N to F and receive the prime factors p and q (without looking inside F).',
    card11Step2: 'Compute Euler\'s totient φ(N), the count of numbers from 1 to N that share no common factor with N. When N = pq, φ(N) = (p − 1)(q − 1).',
    card11Step3: 'Find d with ed ≡ 1 (mod φ(N)) by the extended Euclidean algorithm (a fast way to compute such a d).',
    card11Step4: 'Compute m = c^d mod N and output it.',
    card11Body2: 'Apart from F, every step is an efficient computation, so if F runs efficiently, so does R. '
      + 'R does not look inside F; it only gives N and receives p and q, so it works whichever factoring algorithm is plugged in as F. '
      + 'Even if F is replaced with another factoring algorithm, the steps of R stay the same and R need not be rebuilt. '
      + 'This is the same form as the right-hand figure in the card on "for every" and "there exists" (card 9), with F plugged in where the attacker was. '
      + 'In symbols, ∃R ∀F.',
    card11Head1: 'Point',
    card11Head2: 'Content',
    card11Row1a: 'What this reduction shows',
    card11Row1b: 'If factoring can be solved, so can the RSA problem. As the contrapositive: if the RSA problem is hard, factoring is hard too',
    card11Row2a: 'What it does not show',
    card11Row2b: 'If factoring is hard, the RSA problem is hard too (it is not known whether the RSA problem is as hard as factoring)',
    card11Body3: 'So the RSA assumption (that the RSA problem is hard) is a stronger assumption than the assumption that factoring is hard '
      + '("stronger" means the same as on card 9). '
      + 'Even a way to solve the RSA problem is not known to give the secret key d. '
      + 'The Rabin cipher is a scheme whose security reduces to the hardness of factoring.',
    card11Body4: 'What was shown here is "if the RSA problem is hard, factoring is hard too". '
      + 'The hardness of factoring is on the conclusion side, so "if factoring is hard, '
      + 'the RSA problem is hard too" is the claim with the two parts swapped.',
    cardLogicTitle: 'Tautology, De Morgan and chaining',
    cardLogicBody1: 'A formula that is true in every case is a tautology, and one that is false in every case is a contradiction. '
      + '"Tomorrow it will rain or it will not" (A∨¬A) is true whether A is true or false, '
      + 'so it is a tautology; "it rains and it does not" (A∧¬A) is a contradiction. '
      + 'In the diagram, the tautology is Always true at the top (4/4) and the contradiction is Always false at the bottom (0/4). '
      + 'Always true is looser than every operation, and Always false is stricter than every operation.',
    cardLogicBody2: 'De Morgan\'s laws relate "and" and "or" under negation: ¬(A∧B) = ¬A∨¬B and ¬(A∨B) = ¬A∧¬B. '
      + 'A connection that is not "from inside the office and with multi-factor authentication" is "from outside the office, '
      + 'or without multi-factor authentication". '
      + 'In the diagram, NAND (¬A∨¬B) sits where AND lands when the diagram is turned 180 degrees, '
      + 'and NOR (¬A∧¬B) sits where OR lands (card 6).',
    cardLogicBody3: 'If A→B and B→C hold, then A→C holds too (chaining). '
      + 'From "an administrator is an employee" and "an employee has an entry badge" follows "an administrator has an entry badge". '
      + 'Following lines upward in the diagram has the same shape: you can go up from AND to A and from A to OR, '
      + 'so whenever AND is true, OR is true as well.',
    cardLawTitle: 'Everyday "or" and the words of law',
    cardLawBody1: 'The everyday "or" has two meanings. '
      + 'In "you can show a driver\'s license or a passport as ID", bringing both is fine (OR). '
      + 'In "lunch comes with soup or salad", you usually get only one of them (XOR).',
    cardLawBody2: 'In the diagram, XOR is in the row just below OR, joined to it by a line. '
      + 'XOR leaves out the case where both are true (TT), so it is the stricter one. '
      + 'Mixing up the two meanings makes a rule looser or stricter than intended.',
    cardLawBody3: 'Japanese statutes distinguish two words for choosing, matawa and moshikuwa, and two for joining, oyobi and narabini. '
      + 'When choices are nested, matawa marks the larger grouping and moshikuwa the smaller; when items are joined in layers, '
      + 'oyobi marks the smaller grouping and narabini the larger. '
      + 'So "A moshikuwa B matawa C" reads as (A or B) or C, and "A oyobi B narabini C" reads as (A and B) and C.',
    cardLawBody4: 'Matawa in a statute is read as OR, which includes the case where both apply. '
      + 'In the diagram, matawa and moshikuwa are OR, and oyobi and narabini are AND.',
    cardLawHead1: 'Word',
    cardLawHead2: 'Meaning',
    cardLawHead3: 'Grouping',
    cardLawRow1a: 'matawa',
    cardLawRow2a: 'moshikuwa',
    cardLawRow3a: 'oyobi',
    cardLawRow4a: 'narabini',
    cardLawChoose: 'choose (OR)',
    cardLawJoin: 'join (AND)',
    cardLawLarge: 'larger',
    cardLawSmall: 'smaller',
    cardCircuitTitle: 'In circuits, NAND and NOR are the basic parts',
    cardCircuitBody1: 'A transistor is a part that works as a switch opened and closed by electricity. '
      + 'In CMOS (a way of building circuits from pairs of two kinds of transistors), '
      + 'the technology most integrated circuits use, a NAND gate takes four transistors. '
      + 'AND is a NAND followed by a NOT (two more transistors), so it takes six. NOR also takes four. '
      + 'This is why NAND and NOR, rather than AND and OR, are the basic parts of circuits. '
      + 'That NAND alone can build every operation (card 11) supports this as well.',
    cardCircuitBody2: 'A half adder, which adds two one-digit binary numbers, gives the sum by XOR and the carry by AND. '
      + 'For 1 + 1 = 10 (binary), the sum digit is 1⊕1 = 0 and the carry is 1∧1 = 1. '
      + 'A half adder can also be built from five NANDs.',
    cardCircuitBody3: 'Select XOR and AND in the Diagram tab: the operation that satisfies both is Always false. '
      + 'The diagram shows that the sum and the carry are never 1 at the same time. '
      + 'The one that satisfies either is OR, so the sum or the carry is 1 exactly when at least one of A and B is 1.',
    cardCircuitHead3: 'Sum (XOR)',
    cardCircuitHead4: 'Carry (AND)',
    cardWaterTitle: 'Logic operations from flowing water',
    cardWaterBody1: 'Logic operations can be made with flowing water too. '
      + 'An open valve is a true input (T), and water coming out of the outlet is a true output (T). '
      + 'Two valves in series on a pipe let water through only when both are open, so they make AND. '
      + 'Two valves in parallel let it through when either one is open, so they make OR.',
    cardWaterBody2: 'This is the same shape as switches wired in series and in parallel in an electric circuit. '
      + 'With logic padlocks (card 20) the roles swap. '
      + 'A padlock is a part that breaks the loop when opened, so padlocks joined one after the other in one loop make OR, '
      + 'and padlocks on separate chains make AND. Compare them with valves in series and in parallel. '
      + 'NOT, on the other hand, '
      + 'cannot be made with valves alone; it needs a device in which the water pressure closes another valve, '
      + 'just as the padlock NOT needed a spring to push the bolt out.',
    cardWaterBody3: 'Logic elements that work by flow alone, without electricity, are called fluidic elements (fluidics). '
      + 'They were studied widely around the 1960s, mostly with air, but the principle is the same with liquids. '
      + 'A narrow jet (the main jet) follows one of the side walls because of the Coanda effect (a flow bends to follow a nearby wall), and a control '
      + 'jet from the side switches it to the outlet on the other side.',
    cardWaterBody4: 'Arranging the element so that the jet reaches a given outlet only when neither control input is present makes NOR, '
      + 'and NOR alone can build every operation (card 11). '
      + 'Such elements were considered for places where electricity is hard to use, '
      + 'or where resistance to electromagnetic waves or high temperature is needed. '
      + 'Logic gates are also built in tiny channels (microfluidics), '
      + 'an idea close to the molecular logic gates on the chemistry card (card 22).',
    cardWaterFigure: 'Logic with flowing water: above, AND with two valves in series and OR with two valves in parallel; below, '
      + 'a fluidic NOR side by side, with the main jet flowing to the output without control and moving to the exhaust when A blows',
    'water.and': 'AND (series)',
    'water.or': 'OR (parallel)',
    'water.out': 'Output',
    'water.cap1': 'Valves in series give AND; in parallel, OR. An open valve is T, and water at the outlet is T',
    'water.cap2': 'Without control the main jet goes to the output. '
      + 'A control jet from A or B moves it to the exhaust, so nothing comes out of the output: NOR',
    'water.vent': 'Exhaust',
    'water.off': 'No control (A = F, B = F)',
    'water.on': 'Control from A (A = T)',
    'water.outT': 'Output = T',
    'water.outF': 'Output = F',
    'water.sum': 'Output = T only when A and B are both F (NOR)',
    cardCommTitle: 'XOR in parity and the one-time pad',
    cardCommBody1: 'Even parity appends one more bit: the XOR of all the data bits. '
      + 'For the data 1011, 1⊕0⊕1⊕1 = 1, so 10111 is sent. The number of 1s is then always even.',
    cardCommBody2: 'The receiver also XORs all the bits; a result of 1 means an error happened somewhere. '
      + 'A one-bit error is always found, but when two bits flip at once the result goes back to 0, so the error is missed. '
      + 'If 10111 turns into 10100, for example, the number of 1s is two, still even.',
    cardCommBody3: 'XORing the same value twice gives back the original (A⊕K⊕K = A). '
      + 'In a one-time pad, the plaintext 1010 XOR the key 0110 gives the ciphertext 1100, '
      + 'and XORing the ciphertext with the same key 0110 gives back 1010. '
      + 'Encryption and decryption are the same operation.',
    cardCommBody4: 'In the diagram, XOR is in the middle row (2/4), so its output is balanced. '
      + 'If each key bit is 0 or 1 with equal probability, each ciphertext bit is too, whatever the plaintext. '
      + 'XOR is of degree 1, though, so as card 16 explains, it is not enough on its own as a cipher component. '
      + 'The one-time pad stays secure by never using a key twice.',
    cardSetTitle: 'Shading Venn diagrams and SQL WHERE',
    cardSetBody1: 'A Venn diagram has four regions: A only, B only, both, and neither. '
      + 'Shading each region or not gives 2×2×2×2 = 16 ways, one for each of the 16 operations. '
      + 'Select an operation in the Diagram tab to see its Venn diagram in the details.',
    cardSetBody2: 'In the table below, A = people who can write Python and B = people who can write SQL.',
    cardSetBody3: 'Adding a condition to an SQL WHERE clause (the condition that picks rows from a database) with AND returns fewer rows or the same '
      + '(stricter); adding one with OR returns more or the same (looser). '
      + 'In the diagram, AND moves down along the lines and OR moves up.',
    cardSetBody4: 'SQL, however, has NULL for a missing value, and a comparison can be true, false or unknown (three-valued logic). '
      + 'WHERE returns only the rows where the result is true. '
      + 'So a row where x is NULL is not returned even by WHERE x = 1 OR NOT (x = 1). '
      + 'In this tool, with only true and false, that formula is always true, but SQL gives a different result.',
    cardSetHead1: 'Set operation',
    cardSetHead2: 'Logic operation',
    cardSetHead3: 'Who is in it',
    cardSetRow1a: 'Intersection (A∩B)',
    cardSetRow1c: 'People who can write both',
    cardSetRow2a: 'Union (A∪B)',
    cardSetRow2c: 'People who can write at least one',
    cardSetRow3a: 'Difference (A−B)',
    cardSetRow3c: 'People who can write Python but not SQL',
    cardSetRow4a: 'Symmetric difference',
    cardSetRow4c: 'People who can write exactly one',
    cardSecTitle: 'How loose a detection rule is: misses and false alarms',
    cardSecBody1: 'A detection rule should miss few attacks (misses) and raise few alerts on harmless events (false alarms), '
      + 'but reducing one usually increases the other. '
      + 'Here, A = a login late at night and B = a login from a new device.',
    cardSecBody2: 'Loosening the rule (from AND to OR, up the diagram) raises an alert on either sign alone, so there are fewer misses. '
      + 'In exchange, someone who just works late on their usual device also gets an alert, and false alarms increase. '
      + 'Tightening it (from OR to AND, '
      + 'down the diagram) reduces false alarms but misses an attacker who logs in from a new device in the daytime.',
    cardSecBody3: 'Choose the rule before and after a change under "Detection rule" in the Rules tab to see these changes in the result and the table. '
      + 'A change judged "neither" both adds and removes cases that raise an alert, so both misses and false alarms need another look.',
    cardPadTitle: 'Logic padlocks: logic operations from how padlocks are joined',
    cardPadBody1: 'Logic padlocks build logic operations from the way padlocks and hasps are joined. '
      + 'Each padlock is an input, true (T) when open and false (F) when closed, and the output is whether the door opens.',
    cardPadBody2: 'Two chains wrapped around the door and the post, each held by its own padlock, '
      + 'make AND: the door opens only when both padlocks are open. '
      + 'Two padlocks joined one after the other in one loop of chain (a daisy chain) that holds the door shut make OR: opening either one breaks the '
      + 'loop and the door opens. '
      + 'A padlock is a part that breaks the loop when opened, '
      + 'so compared with the valves on the card on flowing water (card 13), '
      + 'joining one after the other and splitting into separate chains swap their roles of AND and OR. '
      + 'On a shared gate, each user can add their own padlock to the loop and open the gate with their own key alone.',
    cardPadBody3: 'From a security point of view, on a door joined with OR the attacker can pick the padlock that is easiest to break, '
      + 'so the whole is only as strong as the weakest lock. With AND, every lock has to be broken. '
      + 'It is the same shape as the recovery situation in the Rules tab, '
      + 'where the attacker picks the weaker of the ways in joined with OR.',
    cardPadBody4: 'Handing out copies of keys and combining AND and OR also gives a door that opens when any two of three people are present. '
      + 'The formula is (A∧B)∨(B∧C)∨(C∧A), the same as the three-input majority on card 16. '
      + 'This leads to the idea of secret sharing (threshold schemes), '
      + 'where a secret can be recovered only when enough people come together.',
    cardPadBody5: 'NOT, NAND and NOR are shown as one possible form, made by adding a spring that pushes a bolt out. '
      + 'They have not been tried with real locks. '
      + 'NAND and NOR are each enough on their own to build every operation (card 11). '
      + 'In the figure below, the door is on the left and the post on the right.',
    cardPadFigure: 'Five logic padlocks, AND, OR, NOT, NAND and NOR, with the door on the left and the post on the right. '
      + 'AND holds two chains with separate padlocks, OR joins two padlocks one after the other in one loop, and NOT, '
      + 'NAND and NOR hold back a spring-loaded bolt with closed padlocks',
    'pad.and': 'Two chains held by separate padlocks. The door opens when both are open',
    'pad.or': 'Padlocks joined one after the other in one loop. Opening either breaks the loop and the door opens',
    'pad.not': 'A spring pushes the bolt out. '
      + 'While the closed padlock holds the bolt back, the door opens; opening and removing the padlock sends the bolt into the post',
    'pad.nand': 'The same bolt held back by two padlocks. '
      + 'Only opening and removing both lets the bolt out and shuts the door',
    'pad.nor': 'The same bolt held back by a loop of chain with two padlocks. Opening either lets the bolt out',
    cardBioTitle: 'A gene switch: the lac operon',
    cardBioBody1: 'The bacterium E. '
      + 'coli keeps the genes for breaking down lactose (milk sugar) together in one unit, the lac operon. '
      + 'Roughly speaking, this unit is strongly active when lactose is present and glucose is absent.',
    cardBioBody2: 'Without lactose, a protein that holds it back (the repressor) stops the genes from being read, so almost nothing is made. '
      + 'With glucose present, activity stays weak even if lactose is there. '
      + 'With A = lactose is present and B = glucose is present, the condition for strong activity is roughly A∧¬B.',
    cardBioBody3: 'In the diagram, A∧¬B is in the second row from the bottom (1/4), '
      + 'and since it is the negation of A→B, it sits directly opposite A→B, where A→B lands when the diagram is turned 180 degrees '
      + '(card 6; the same operation as in the row for proof by contradiction on card 8). '
      + 'Describing genes that switch one another on and off with combinations of true and false is called a Boolean network. '
      + 'In real cells the amounts change continuously, so true and false give only a rough sketch.',
    cardChemTitle: 'A molecular AND gate read out by light',
    cardChemBody1: 'In 1993, A. P. '
      + 'de Silva and colleagues reported in Nature a molecule that gives off strong fluorescence only when two kinds of ions are both present. '
      + 'The inputs are whether each kind of ion is there, the output is whether it glows, and the truth table is that of AND.',
    cardChemBody2: 'Research that reads molecular reactions as logic operations like this has become a field called molecular logic gates.',
    cardChemBody3: 'The concentration of ions and the brightness of light are continuous, '
      + 'so they are read as true or false by whether they are above or below a set value (a threshold). '
      + 'In the diagram, the molecule is AND in the second row from the bottom (1/4): a strict condition, '
      + 'true only in the one case where both inputs are present.',
    cardMedTitle: 'Combining two medical tests',
    cardMedBody1: 'A test is described by the share of sick people it calls positive (sensitivity) and the share of healthy people it calls negative (specificity). '
      + 'Two tests can be combined by calling the result positive only when both are positive (AND, '
      + 'in series) or when either is positive (OR, in parallel).',
    cardMedBody2: 'As an example, let test 1 have sensitivity 90% and specificity 90%, and test 2 sensitivity 80% and specificity 95%, '
      + 'with errors of the two tests independent of each other. '
      + 'The sensitivity of AND is 0.9×0.8 = 0.72, and the specificity of OR is 0.9×0.95 = 0.855. '
      + 'The specificity of AND is 1 minus the share of healthy people both tests wrongly call positive: 1 − 0.1×0.05 = 0.995. '
      + 'The sensitivity of OR is 1 minus the share of sick people both tests wrongly call negative: 1 − 0.1×0.2 = 0.98.',
    cardMedBody3: 'Calling a healthy person positive is a false positive, and calling a sick person negative (a miss) is a false negative. '
      + 'In the diagram, AND is on the strict side (1/4) and OR on the loose side (3/4). '
      + 'Stricter means fewer false positives and more false negatives; looser means the opposite. '
      + 'It is the same relation as for the detection rule on card 19.',
    cardMedHead1: 'Rule',
    cardMedHead2: 'Sensitivity',
    cardMedHead3: 'Specificity',
    cardMedRow1: 'Test 1 alone',
    cardMedRow2: 'Test 2 alone',
    cardMedRow3: 'AND (both positive)',
    cardMedRow4: 'OR (either positive)',
    yes: 'Yes',
    no: 'No',

    helpTitle: 'Help',
    helpClose: 'Close',
    helpGo: 'Open the {tab} tab',
    introFeaturesHeading: 'What this tool does',
    helpFeature1: 'Select an operation and see the looser and stricter ones',
    helpFeature2: 'Tell whether a rewritten rule became looser or stricter',
    helpFeature3: 'Read how to count the 16, the types of proof and security proofs of ciphers, up to their uses in circuits, communication, medicine and more',
    helpReadHeading: 'Reading the diagram',
    helpRead1: 'T is true (1) and F is false (0). Truth tables and Venn diagrams list the cases in the order TT, TF, FT, FF (A first, then B).',
    helpRead2: 'Venn diagram: the left circle is A and the right circle is B. Inside the frame but outside both circles, A and B are both false. '
      + 'The shaded areas are where the operation is true.',
    helpRead3: 'The higher the row, the more cases are true (the looser the operation). '
      + 'A line joins two operations whose answers (true or false) differ in exactly one of the four cases.',
    helpRead4: 'Operations reached by following lines up are looser than the selected one. Those reached by following lines down are stricter.',
    helpRead5: 'Selecting: the first press selects one operation, and pressing another selects a second. '
      + 'A third press starts again from that operation. '
      + 'When the page opens, AND is selected as an example; the first operation you press replaces it. '
      + 'The first operation gets (1) and the second gets (2); ▼ marks the operation that satisfies both and ▲ the one that satisfies either. '
      + 'Pressing a selected operation again removes it. '
      + 'With a keyboard, move with Tab and select with Enter or Space.',
    helpRead6: 'On a narrow screen the marks in the diagram have no Venn diagram. The Venn diagram of the selected operation is shown below the diagram.',
    helpRead7: 'Purple and gray hatching: ⊕ stands for XOR. '
      + 'Each of the 16 operations can be written as an XOR of 1, A, B and A×B (for example, OR = A⊕B⊕A×B, AND = A×B, XOR = A⊕B). '
      + 'A formula without the product term A×B is called linear (of degree 1). '
      + 'Operations written as linear formulas can be undone by solving a system of linear equations, '
      + 'so they do not suit cipher components.',
    sourcesHeading: 'Sources',
    source1: 'IPUSIRON, Ango Gijutsu no Subete, Shoeisha, 2017 (Figures 4.24 and 4.25, pp. 302–303; Japanese-language book)',
    source2: 'Donald E. Knuth, The Art of Computer Programming, Vol. 4A, Section 7.1.1 (names and notation of the 16 two-variable operations)',
    source3: 'Jonathan Katz and Yehuda Lindell, Introduction to Modern Cryptography, 3rd ed., CRC Press, 2020 (security proofs by reduction, the RSA assumption)',
    source4: 'O. Reingold, L. Trevisan and S. Vadhan, "Notions of Reducibility between Cryptographic Primitives", TCC 2004 (kinds of reduction)',
    source5: 'D. Boneh and R. Venkatesan, "Breaking RSA May Not Be Equivalent to Factoring", EUROCRYPT 1998',
    source6: 'A. P. de Silva, H. Q. N. Gunaratne and C. P. '
      + 'McCoy, "A molecular photoionic AND gate based on fluorescent signalling", Nature 364, 42–\u206044, 1993',
    relatedHeading: 'Related tools',
    related1: 'OTP Animation (a one-time pad encrypting with XOR)',
    related2: 'Perceptron OTP Visualizer (one neuron can make NAND but not XOR)',
    related3: 'Account Domino Mapper (account recovery routes and multi-factor authentication)',
  };

  const LANGS = ['ja', 'en'];
  function has(key) {
    return Object.prototype.hasOwnProperty.call(ja, key);
  }
  function t(key, vars, lang) {
    const table = lang === 'en' ? en : ja;
    const text = Object.prototype.hasOwnProperty.call(table, key) ? table[key] : key;
    return text.replace(/\{([a-zA-Z0-9_]+)\}/g, (m, name) => (vars && name in vars ? String(vars[name]) : m));
  }
  return { ja, en, LANGS, has, t };
}));
