<!--
---
id: day130
slug: sixteen-gate-lattice

title: "Sixteen Gate Lattice"
subtitle_ja: "2つの条件から作れる16の論理演算を、厳しさの順に1枚の図で見る"
subtitle_en: "See all 16 two-input logic operations on one diagram, from loosest to strictest"

description_ja: "2つの条件AとBから作れる16の論理演算を、真になる場合の数で5段に並べ、線で結んだ1枚の図（ハッセ図）で見るツール。演算を選ぶと、それより緩い演算と厳しい演算に色が付き、2つ選ぶと両方を満たす演算とどちらかを満たす演算がわかる。許可・検知・復旧のルールを書き換えたときに緩くなったか厳しくなったかを判定し、「ならば」の読み方、証明の型、暗号の安全性の証明と帰着を座学のカードで読める。計算はページの中だけで行う。日英対応。"
description_en: "A tool that places the 16 logic operations you can build from two conditions A and B on one diagram (a Hasse diagram) in five rows by how many cases make them true, joined by lines. Select an operation to color the looser and stricter ones; select two to see the operation that satisfies both and the one that satisfies either. It tells whether a rewritten access, detection or recovery rule became looser or stricter, and its reference cards explain how to read \"if ... then\", the types of proof, and security proofs of ciphers by reduction. Everything is calculated in the page. Japanese and English UI."

category_ja:
  - コンピューターサイエンス
  - 現代暗号
  - 可視化
  - 物理的セキュリティ
category_en:
  - Computer Science
  - Modern Cryptography
  - Visualization
  - Physical Security

difficulty: 2

tags:
  - boolean-logic
  - logic-gates
  - hasse-diagram
  - truth-table
  - implication
  - contrapositive
  - provable-security
  - reduction
  - education

repo_url: "https://github.com/ipusiron/sixteen-gate-lattice"
demo_url: "https://ipusiron.github.io/sixteen-gate-lattice/"
hub: true
---
-->

# Sixteen Gate Lattice - 2つの条件から作れる16の論理演算を、厳しさの順に1枚の図で見る

[English](README.en.md) · 日本語

[![GitHub stars](https://img.shields.io/github/stars/ipusiron/sixteen-gate-lattice?style=social)](https://github.com/ipusiron/sixteen-gate-lattice/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/ipusiron/sixteen-gate-lattice?style=social)](https://github.com/ipusiron/sixteen-gate-lattice/forks)
[![Last commit](https://img.shields.io/github/last-commit/ipusiron/sixteen-gate-lattice)](https://github.com/ipusiron/sixteen-gate-lattice/commits)
[![License](https://img.shields.io/github/license/ipusiron/sixteen-gate-lattice)](LICENSE)
[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-blue?logo=github)](https://ipusiron.github.io/sixteen-gate-lattice/)

**Day130 - 生成AIで作るセキュリティツール200**

Sixteen Gate Latticeは、2つの条件AとBから作れる16の論理演算（AND・OR・XOR・A→Bなど）を、「どの場合に真になるか」で1枚の図に並べるツールです。上の段ほど真になる場合が多い（緩い）演算で、線は真になる場合が1つだけ違う2つを結びます。ある演算が別の演算より厳しいか、緩いか、どちらとも言えないかを、図の上の位置で確かめられます。

演算を選んで緩い演算と厳しい演算を見る「図で見る」、許可・検知・復旧のルールを書き換えたときに緩くなったか厳しくなったかを判定する「ルールで読む」、16個の数え方から証明の型と暗号の安全性の証明までを読む「座学」の3つのタブがあります。計算はすべてページの中で行い、外部へ送りません。

## 🌐 デモページ

👉 **[https://ipusiron.github.io/sixteen-gate-lattice/](https://ipusiron.github.io/sixteen-gate-lattice/)**

ブラウザーで直接お試しいただけます。ビルドもインストールも要りません。リポジトリーをダウンロードして`index.html`を開く（`file://`で開く）だけでも動きます。

見出しにあるボタン3つ（幅900px未満では題名の下）は、言語の切り替え（「EN」。英語の画面では「JA」）・明暗の切り替え・ヘルプです。ヘルプには、このツールでできること・図の読み方・出典・関連ツールをまとめています。開いているタブはURLの`#diagram`・`#rules`・`#reference`で示し、このURLを開くとそのタブから始まります。

## 📸 スクリーンショット

ライトモードの日本語の画面です。ダークモードは見出しの「暗くする」、英語の画面は「EN」のボタンで切り替えます。英語の画面の画像は[README.en.md](README.en.md)に載せています。

![2つの演算を選んだ「図で見る」タブ](assets/screenshot.png)

> *「図で見る」タブでA→BとA∧¬Bを選んだところ。両方を満たす演算（常に偽）と、どちらかを満たす演算（常に真）に◆が付き、右の欄に2つのベン図と真理値表が出る。図のすぐ上の右端に「選び直す」と「共有」*

![「ルールで読む」タブの許可のルール](assets/screenshot-rules.png)

> *「ルールで読む」タブを開いた直後の許可のルール。ORからANDへの書き換えは「厳しくなった」で、太い線と矢印が線を下へたどり、表には外れる2つの場合が出る。一番下の「解説」を開いた状態*

![分野「16個の演算と図」を開いた「座学」タブ](assets/screenshot-reference.png)

> *「座学」タブ。カードを5つの分野に分け、最初は「16個の演算と図」だけを開いている*

![「座学」タブの論理南京錠の図](assets/screenshot-padlock.png)

> *「座学」タブのカード20（論理南京錠）。鎖と南京錠で作るANDとOR、ばねで押し出す閂で作るNOT・NAND・NOR。左が扉、右が柱*

## ✨ 機能

- 図で見る：16の演算を、真になる場合の数（4/4〜0/4）で5段に並べ、線32本で結んだ図。幅900px以上では各演算の印にベン図を付け、狭い画面では名前だけの印にする
- 1つ選ぶ：選んだ演算より緩い演算（選んだ演算が真なら必ず真）を青と上辺の太線、厳しい演算を橙と下辺の太線で示し、「緩い演算○個、厳しい演算○個、比べられない演算○個」を出す
- 詳しい欄：演算の名前（日本語名・英語名）、記号での書き方（∧・∨・¬・→・↔・⊕）、別名、大きなベン図、真理値表（TT・TF・FT・FFの順）
- 2つ選ぶ：2つの両方を満たす演算と、どちらかを満たす演算に◆を付け、真理値表を並べる。一方が他方を含む組では、理由を1文で添える
- 共有：図のすぐ上の「共有」ボタンで、選んだ演算を順に持つリンク（`?sel=…#diagram`、表示の言語は含めない）を、スマホ・タブレットでは端末の共有の画面で、パソコンではクリップボードへのコピーで渡す。どちらも使えないときは、リンクを読み取り専用の欄に出す。ファイルを直接開いているときは、手元のパスでなく公開版のアドレス（GitHub Pages）でリンクを作る
- 暗号の部品に使えるか色分け：代数標準形が1次以下の8個と、A×B（AかつB）の項を含む8個を塗り分け、つり合い（真になる場合が2/4）の段に帯を付ける
- ルールで読む：5つの場面（許可のルール・検知のルール・「ならば」の読み違い・復旧の入口と多要素認証・自由に選ぶ）で、変更前と変更後の演算を選ぶと、緩くなった・厳しくなった・どちらでもない・同じの4つで判定する。図には線をたどる道と矢印（どちらでもないときは弧）、表には当てはまるようになった場合と外れた場合を出す。一番下の「解説」（最初は閉じている）には、選んでいる場面のセキュリティの解説を出す
- 座学：カード23枚を5つの分野に分け、分野ごとに見出しを押して開く（最初は「16個の演算と図」だけ開いている）
  - 16個の演算と図：16個はどこから来るか・図の読み方・16個の演算の名前と読み方（分野ごとの書き方の表）・2つのANDとOR・「AならばB」・否定と双対
  - 論理学と証明：トートロジー、ド・モルガン、推移・証明の3つの型・「任意」と「存在」・日常の「または」と法令の言葉
  - 回路・通信・データ：NANDだけで全部作れる・回路ではNANDとNORが基本の部品・水の流れで作る論理演算（弁の直列・並列と流体素子）・パリティとワンタイムパッドのXOR・ベン図の塗り方とSQLのWHERE
  - 暗号とセキュリティ：共通鍵暗号の部品に求める性質・暗号の安全性の証明は対偶で書く・帰着の例・検知のルールの緩さと、見逃し・誤検知・論理南京錠（鎖と南京錠で作るANDとOR、ばねで押し出す閂で作るNOT・NAND・NOR）
  - 生命科学と医学：遺伝子のスイッチ（ラクトースオペロン）・光で読み出す分子のANDゲート・2つの検査の組み合わせ方
- キーボード：図の印はTabで段の順に移り、EnterかSpaceで選ぶ。押しても画面は飛ばない
- 日英の画面、明暗の切り替え、幅320pxから使える画面

## 📖 使い方

1. 「図で見る」タブで、図の演算を押します。緩い演算が青、厳しい演算が橙になり、詳しい欄に名前と真理値表が出ます。別の演算をもう1つ押すと、2つを比べます。3つ目を押すと、それを1つ目にして選び直します。
2. 「ルールで読む」タブで場面を選び、変更前と変更後の演算を選びます。判定と、場面に合わせた1文が出ます。一番下の「解説」を開くと、その場面のセキュリティの話を読めます。
3. 「座学」タブで、分野の見出しを押して開き、カードを読みます。カード8のボタンを押すと、「図で見る」タブでA→BとA∧¬Bを選んだ状態になります。

## 🎯 ユースケース

### このツールならではの使い方

- アクセス制御のルールの変更を、レビューの前に分類する：許可の条件を`OR`から`AND`へ書き換えると、判定は「厳しくなった」で、当てはまる場合が2つ減ります（TFとFT）。設定の差分を見る人が、変更が通す範囲を狭めるものか広げるものかを、図の上の動きで説明できます。
- 「AならばB」と「BならばA」の取り違えを、記録の文で見つける：A→BからB→Aへの書き換えは「どちらでもない」で、当てはまるようになった場合が1つ、外れた場合が1つです。監査の担当者が、似た2つの文が別の主張であることを、表の1行で示せます。
- 2つの方針を両方守るとき・どちらかを守ればよいときの結果を求める：A→BとB→Aを両方満たす演算は`XNOR`（同値）で、どちらかを満たす演算は`常に真`です。2つの規則を足すときに、結果がどの演算になるかを図の◆で確かめられます。
- 比べられない書き換えがどれだけあるかを数で示す：Bを選ぶと、緩い演算3個、厳しい演算3個、比べられない演算9個です。ルールの書き換えの多くが「厳しくした／緩めた」の一言で言えないことを、研修で数で伝えられます。
- 暗号の部品の条件を、2入力で全部調べる：色分けをオンにすると、1次以下が8個、A×Bの項を含むのが8個で、つり合いの6個はすべて1次以下です。暗号の授業で、2入力ではつり合いと非線形を両立できないことを、図の帯で示せます。
- 証明の授業で、対偶と背理法の関係を図の位置で説明する：A→Bと対偶¬B→¬Aは図の同じ印で、背理法で偽になることを示すA∧¬Bは、A→Bを180度回した位置にあります。

### ほかの使い方

- 論理回路やプログラミングの授業で、16の演算の真理値表とベン図を、1つずつ押して確かめる。
- 検知ルールの条件をANDからORへ変えたとき、誤検知と見逃しがどちらへ動くかを、場面の文で話し合う。
- アカウントの復旧の入口をORで並べたときに、いちばん弱い入口で強さが決まることを、関連ツールのAccount Domino Mapperと組み合わせて学ぶ。
- 暗号の安全性の証明を初めて読む人が、「任意」と「存在」の順番と、帰着が何を示して何を示さないかを、カード9・17・18で確かめる。

### 限界

- 扱うのは2つの条件の真偽だけです。3つ以上の条件や、「どの〜も」「ある〜が」を含む主張は、座学のカードで説明するだけで、図には出しません。
- 暗号の安全性の証明は確率と計算量を含みます。このツールの図が示すのは、真偽だけで書いた骨組みです。
- 場面の文は、判定の意味を読み替えた例です。実際のルールの良し悪しは、場面ごとの条件で決まります。

## 🔬 技術的な説明

- 計算部（`js/lattice-core.js`）はDOMに触れず、16個の真理値表（TT・TF・FT・FFの順）、段と段の中の並び、線、含む関係、2つのANDとOR、否定と双対、変更の判定、線をたどる道、代数標準形の次数を持ちます。テストから直接呼びます。
- 演算xが演算yより厳しいのは、xが真になる場合がすべてyでも真になるときです（真になる場合の集合の包含）。この順序で16個は束（ブール束）になり、図はそのハッセ図です。線は真になる場合が1つだけ違う組で、4次元の立方体の辺と同じ32本です。
- 段の中の並びは、線の交わりがもっとも少ない並び（22カ所）にしました。この並びでは、どの演算も、図を180度回した位置に自分の否定が来ます。
- 変更の判定は、変更前に偽で変更後に真の場合（当てはまるようになった）と、その逆の場合（外れた）を数えます。前者だけなら緩くなった、後者だけなら厳しくなった、両方あればどちらでもない、どちらもなければ同じです。
- 代数標準形は、T＝1・F＝0として、定数・A・B・A×Bの係数をXORで求めます。A×Bの係数が1なら2次です。
- 図はSVGの要素をDOMの関数で組み、色はCSSのクラスで付けます。幅900px以上ではベン図付きの印（約92×84px・名前15px）、狭い画面では名前だけの印（44px以上・名前12px）にします。

## 🔒 セキュリティ

- 計算はすべてページの中で行い、外部と通信するコード（fetchなど）はありません。
- CSPは`default-src 'none'`を基本に、スクリプトとスタイルは同じ場所のファイルだけに限っています。インラインのスクリプト・スタイル・イベントハンドラーはありません。
- 文字は`textContent`と要素の組み立てだけで画面に入れ、HTMLとして解釈しません。
- 保存するのは言語と明暗の選択だけ（localStorage）です。

## 🔗 参考

- IPUSIRON『暗号技術のすべて』翔泳社、2017年（図4.24・図4.25、P302〜303。カード18の図のもと）
- Donald E. Knuth『The Art of Computer Programming』Vol. 4A、7.1.1節（2変数の16の論理演算の名前と記号）
- Jonathan Katz、Yehuda Lindell『Introduction to Modern Cryptography』第3版、CRC Press、2020年（帰着による安全性の証明、RSA仮定）
- O. Reingold、L. Trevisan、S. Vadhan「Notions of Reducibility between Cryptographic Primitives」TCC 2004（帰着の分類）
- D. Boneh、R. Venkatesan「Breaking RSA May Not Be Equivalent to Factoring」EUROCRYPT 1998
- A. P. de Silva、H. Q. N. Gunaratne、C. P. McCoy「A molecular photoionic AND gate based on fluorescent signalling」Nature 364、42〜44、1993年（分子のANDゲート）
- 関連ツール：[OTP Animation](https://ipusiron.github.io/otp-animation/)・[Perceptron OTP Visualizer](https://ipusiron.github.io/perceptron-otp-visualizer/)・[Account Domino Mapper](https://ipusiron.github.io/account-domino-mapper/)

## 🧪 テスト

```bash
npm test
```

- Node.js 22以上で動き、依存はありません。GitHub Actionsでpushとpull requestのたびに自動で実行します。
- 計算部（真理値表・段の個数1/4/6/4/1・線32本・線の交わり22カ所・含む関係・2つのANDとOR・否定と双対・判定・次数）、日英の辞書、index.htmlの構造とCSP、配色のコントラスト比、READMEの構造と例の値を確かめます。READMEの例の値は、計算部で出し直して照らし合わせます。
- 画面の検査（`test/interface.browser.py`）と、開き始めの検査（`test/startup.browser.py`）は、PythonのPlaywrightでChromium・Firefox・WebKitを動かします（CIには入れていません）。

## 📁 ディレクトリー構造

```text
sixteen-gate-lattice/          # リポジトリーのルート
|-- .gitattributes             # 改行をLFに保つ
|-- .github/                   # GitHubの設定
|   `-- workflows/             # 自動テストの定義
|       `-- test.yml           # pushとpull_requestのたびに構文の確認とnpm test（Node 22）
|-- LICENSE                    # MIT
|-- README.md                  # 日本語の説明（YAMLはここだけ）
|-- README.en.md               # 英語の説明（README.mdと同じ節）
|-- index.html                 # 画面（CSP・OGP・3つのタブ・座学のカード・ヘルプ）
|-- style.css                  # 見た目・明暗の色・図の印の色・狭い画面の並び
|-- theme-init.js              # 描画の前に明暗を決める
|-- app.js                     # 画面の処理（選び方・判定の表示・タブ・ヘルプ）
|-- package.json               # npm testの定義（依存なし）
|-- js/                        # 計算部・図・文言
|   |-- lattice-core.js        # 計算部（真理値表・段・線・含む関係・判定・次数。UMD・DOM非依存）
|   |-- diagram.js             # 図をSVGの要素で組む（16の演算の図・ベン図・矢印・帰着の図）
|   |-- messages.js            # 日英の辞書
|   `-- i18n.js                # 言語の選択と、語の切れ目での折り返し
|-- assets/                    # READMEの画面の画像（screenshot.pngは共有のときの画像にも使う）
|   |-- screenshot.png         # 2つの演算を選んだ「図で見る」タブ
|   |-- screenshot-padlock.png # 「座学」タブの論理南京錠の図
|   |-- screenshot-reference.png # 分野を開いた「座学」タブ
|   |-- screenshot-rules.png   # 「ルールで読む」タブ（解説を開いた状態）
|   `-- en/                    # 英語の画面
|       |-- screenshot.png     # 2つの演算を選んだところ（英語）
|       |-- screenshot-padlock.png # 論理南京錠の図（英語）
|       |-- screenshot-reference.png # 「座学」タブ（英語）
|       `-- screenshot-rules.png # 「ルールで読む」タブ（英語）
`-- test/                      # 自動テスト
    |-- core.test.js           # 真理値表・段・線・含む関係・2つのANDとOR・判定・道・次数
    |-- i18n.test.js           # 日英の辞書のキー・使わない語・差し込んだ文・言語の選び方
    |-- structure.test.js      # index.htmlの構造・CSP・カードの番号・ヘルプ・送信と保存の禁止
    |-- contrast.test.js       # 文字と背景・線と背景のコントラスト比
    |-- format.test.js         # 最長行と行数
    |-- readme.test.js         # READMEの構造・YAML・見出しの対応・例の値・画像
    |-- interface.browser.py   # 画面の検査（PythonのPlaywright。CIに入れない）
    `-- startup.browser.py     # 開き始めの検査（PythonのPlaywright。CIに入れない）
```

## 💻 動作環境

- HTML・CSS・通常のJavaScript（UMD形式）だけで動く。ビルドも、実行時の外部ライブラリーも要らない。
- `index.html`をブラウザーで開くだけで動く。ダウンロードして`file://`で開いても、GitHub Pagesでも同じである。
- テストに要るのは、Node.js 22以上（`npm test`）である。画面の検査には、PythonとPlaywright（Chromium・Firefox・WebKit）が要る。

## 📄 ライセンス

ソースコードのライセンスはMIT Licenseです（[LICENSE](LICENSE)。Copyright (c) 2026 ipusiron）。実行時に読み込む外部ライブラリーはありません。参考に挙げた資料には、それぞれの権利が適用されます。

## 🛠️ このツールについて

本ツールは、「生成AIで作るセキュリティツール200」プロジェクトの一環として開発されました。
このプロジェクトでは、AIの支援を活用しながら、セキュリティに関連するさまざまなツールを100日間にわたり制作・公開していく取り組みを行っています。

プロジェクトの詳細やほかのツールについては、以下のページをご覧ください。

🔗 [https://akademeia.info/?page_id=44607](https://akademeia.info/?page_id=44607)

ツールの一覧と学習の入口は、[ハッキング・ラボ・オンライン](https://hackinglab.online/)にまとめています。

このツールの進捗は、[ハッキング・ラボ・オンラインのこのツールのカード](https://hackinglab.online/#day130)で付けられます。
