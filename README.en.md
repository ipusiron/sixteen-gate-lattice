English · [日本語](README.md)

# Sixteen Gate Lattice - See all 16 two-input logic operations on one diagram, from loosest to strictest

[![GitHub stars](https://img.shields.io/github/stars/ipusiron/sixteen-gate-lattice?style=social)](https://github.com/ipusiron/sixteen-gate-lattice/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/ipusiron/sixteen-gate-lattice?style=social)](https://github.com/ipusiron/sixteen-gate-lattice/forks)
[![Last commit](https://img.shields.io/github/last-commit/ipusiron/sixteen-gate-lattice)](https://github.com/ipusiron/sixteen-gate-lattice/commits)
[![License](https://img.shields.io/github/license/ipusiron/sixteen-gate-lattice)](LICENSE)
[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-blue?logo=github)](https://ipusiron.github.io/sixteen-gate-lattice/)

**Day130 - 200 Security Tools with Generative AI**

Sixteen Gate Lattice places the 16 logic operations you can build from two conditions A and B (AND, OR, XOR, A→B and the others) on one diagram by the cases in which each one is true. The higher the row, the more cases are true (the looser the operation), and a line joins two operations that differ in exactly one case. From the positions you can tell whether one operation is stricter than another, looser, or neither.

It has three tabs: Diagram, where you select operations and see the looser and stricter ones; Rules, which tells whether a rewritten access, detection or recovery rule became looser or stricter; and Reference, with cards from how to count the 16 to the types of proof and security proofs of ciphers. Everything is calculated in the page, and nothing is sent anywhere.

## 🌐 Demo

👉 **[https://ipusiron.github.io/sixteen-gate-lattice/](https://ipusiron.github.io/sixteen-gate-lattice/)**

You can try it directly in the browser. There is nothing to build or install. It also works when you download the repository and open `index.html` (with `file://`).

The three buttons in the heading (below the title when the page is narrower than 900 px) switch the language ("JA" on the English page, "EN" on the Japanese page), switch between light and dark, and open the help. The help lists what you can do here, how to read the diagram, the sources and related tools. The open tab is shown in the URL as `#diagram`, `#rules` or `#reference`, and opening such a URL starts on that tab.

## 📸 Screenshots

These are the English screens in light mode. Use the "Dark" button in the heading for dark mode, and "JA" for the Japanese screen. The Japanese screenshots are in [README.md](README.md).

![The Diagram tab with two operations selected](assets/en/screenshot.png)

> *The Diagram tab seen from the top of the page, with A→B and A∧¬B selected: the operation that satisfies either (Always true) gets a ▲, and the details show two Venn diagrams and a truth table with ▼ Both and ▲ Either columns. Clear and Share sit just above the diagram on the right*

![The access rule in the Rules tab](assets/en/screenshot-rules.png)

> *The access rule right after opening the Rules tab: rewriting OR as AND is "stricter", the thick line and arrow follow the lines down, and the table shows the two cases that no longer match. The notes at the bottom are open*

![The Reference tab with the first field open](assets/en/screenshot-reference.png)

> *The Reference tab: the cards are grouped into five fields, and only "The 16 operations and the diagram" is open at first*

![The logic padlocks in the Reference tab](assets/en/screenshot-padlock.png)

> *Card 20 in the Reference tab (logic padlocks): AND and OR from chains and padlocks, and NOT, NAND and NOR from a spring-loaded bolt, with the door on the left and the post on the right*

## ✨ Features

- Diagram: the 16 operations in five rows by how many cases make them true (4/4 to 0/4), joined by 32 lines. From 900 px wide each mark has a Venn diagram; on narrow screens the marks show only the name
- One selection: the operations looser than the selected one (always true when it is true) are blue with a thick top edge, the stricter ones orange with a thick bottom edge, with the line "○ looser, ○ stricter, ○ not comparable"
- Details: the name of the operation, the notation (∧, ∨, ¬, →, ↔, ⊕), other names, a large Venn diagram and the truth table (in the order TT, TF, FT, FF)
- Two selections: the operation that satisfies both gets a ▼ and the one that satisfies either a ▲, with the truth tables side by side. When one contains the other, a sentence gives the reason
- Share: the Share button just above the diagram passes a link that keeps the selected operations in order (`?sel=…#diagram`, without the display language) through the share sheet on phones and tablets, or by copying it to the clipboard on computers. When neither works, the link appears in a read-only box. When the page is opened directly as a file, the link uses the public address (GitHub Pages) instead of the local path
- Color by use in ciphers: the 8 operations whose algebraic normal form is of degree 1 or less and the 8 with the term A×B (A and B) get different colors, and the balanced row (true in 2 of 4 cases) gets a band
- Rules: in five situations (access rule, detection rule, misreading "if ... then", recovery and multi-factor authentication, free choice), choose the operation before and after a change, and the tool answers looser, stricter, neither or the same. The diagram shows the path along the lines with an arrow (an arc for neither), and the table marks the cases that now match and those that no longer do. "Notes" at the bottom (closed at first) explains the security side of the selected situation
- Reference: 23 cards in five fields, each opened by pressing its heading (only "The 16 operations and the diagram" is open at first)
  - The 16 operations and the diagram: where the 16 come from, reading the diagram, names of the 16 operations (a table of notation by field), AND and OR of two operations, "if A then B", negation and duality
  - Logic and proof: tautology, De Morgan and chaining, three types of proof, "for every" and "there exists", everyday "or" and the words of law
  - Circuits, communication and data: NAND alone builds everything, NAND and NOR as the basic parts of circuits, logic with flowing water (valves in series and in parallel, fluidic elements), XOR in parity and the one-time pad, shading Venn diagrams and SQL WHERE
  - Cryptography and security: what ciphers need from their parts, security proofs of ciphers use the contrapositive, an example of a reduction, how loose a detection rule is, logic padlocks (AND and OR from chains and padlocks, NOT, NAND and NOR from a spring-loaded bolt)
  - Life sciences and medicine: a gene switch (the lac operon), a molecular AND gate read out by light, combining two medical tests
- Keyboard: Tab moves through the marks row by row, and Enter or Space selects. Pressing does not make the page jump
- Japanese and English screens, light and dark, usable from 320 px wide

## 📖 How to use

1. In the Diagram tab, press an operation. When the page opens, AND is selected as an example, and the first operation you press replaces it. The looser operations turn blue, the stricter ones orange, and the details show its name and truth table. Press another one to compare the two. A third press starts again from that operation. Below 900 px wide, the link just below the diagram jumps to the details.
2. In the Rules tab, choose a situation, then the operation before and after the change. The result appears with a sentence that fits the situation. Open "Notes" at the bottom to read about security in that situation.
3. In the Reference tab, press the heading of a field to open it and read the cards. The button on card 8 selects A→B and A∧¬B in the Diagram tab.

## 🎯 Use cases

### Ways of using this tool in particular

- Sort a change to an access rule before review: rewriting the condition from `OR` to `AND` is "stricter", with two fewer cases matching (TF and FT). Someone reading a configuration diff can explain from the movement in the diagram whether a change narrows or widens what gets through.
- Catch "if A then B" mistaken for "if B then A" in statements about records: rewriting A→B as B→A is "neither", with one case that now matches and one that no longer does. An auditor can show with one row of the table that the two similar statements claim different things.
- Find the result of keeping two policies together, or either of them: the operation that satisfies both A→B and B→A is `XNOR` (equivalence), and the one that satisfies either is `Always true`. When you combine two rules, the ▼ and ▲ in the diagram show which operation you get.
- Show in numbers how many rewrites cannot be compared: select B, and there are 3 looser, 3 stricter and 9 not comparable operations. In training, the numbers show that many rewrites of a rule cannot be called simply stricter or looser.
- Check every two-input part against what ciphers need: turn the coloring on, and 8 operations are of degree 1 or less and 8 have the term A×B; all six balanced operations are of degree 1 or less. In a cryptography class, the band shows that with two inputs no operation is both balanced and nonlinear.
- Explain the contrapositive and proof by contradiction by positions in a proof class: A→B and its contrapositive ¬B→¬A are the same mark, and A∧¬B, which proof by contradiction shows to be false, is the negation of A→B, so it is where A→B lands when the diagram is turned 180 degrees.

### Other uses

- In a class on logic circuits or programming, press the 16 operations one by one to check their truth tables and Venn diagrams.
- When the condition of a detection rule changes from AND to OR, discuss with the sentences of the situation which way false alarms and missed attacks move.
- Learn, together with the related tool Account Domino Mapper, that when recovery routes are joined by OR the weakest route decides the strength.
- If you are reading a security proof of a cipher for the first time, check the order of "for every" and "there exists" and what a reduction shows and does not show, with cards 9, 17 and 18.

### Limits

- The tool deals only with the truth values of two conditions. Claims with three or more conditions, or with "for every" and "there exists", are explained on the cards but not shown in the diagram.
- Security proofs of ciphers involve probability and computation time. The diagrams of this tool show only the skeleton written in truth values.
- The sentences of the situations are examples of reading a result. Whether a real rule is good depends on the conditions of each situation.

## 🔬 Technical notes

- The calculation (`js/lattice-core.js`) does not touch the DOM. It holds the 16 truth tables (in the order TT, TF, FT, FF), the rows and the order within each row, the lines, containment, the AND and OR of two operations, negation and duality, the result of a change, the path along the lines and the degree of the algebraic normal form. The tests call it directly.
- An operation x is stricter than an operation y when every case that makes x true also makes y true (inclusion of the sets of true cases). Under this order the 16 operations form a lattice (a Boolean lattice), and the diagram is its Hasse diagram. The lines join pairs that differ in exactly one case: the 32 edges of a four-dimensional cube.
- The order within each row has the fewest crossings of lines (22). In this order every operation's negation is where the operation lands when the diagram is turned 180 degrees.
- The result of a change counts the cases that are false before and true after (now match) and the reverse (no longer match). Only the first means looser, only the second stricter, both neither, and none the same.
- The algebraic normal form takes T = 1 and F = 0 and finds the coefficients of the constant, A, B and A×B with XOR. With the coefficient of A×B equal to 1 the degree is 2.
- The diagrams are SVG elements built with DOM functions, and colored with CSS classes. From 900 px wide the marks carry a Venn diagram (about 92 × 84 px, names at 15 px); on narrow screens they show only the name (44 px or more, names at 12 px).

## 🔒 Security

- Everything is calculated in the page. There is no code that talks to the outside (such as fetch).
- The CSP starts from `default-src 'none'`, and scripts and styles are limited to files from the same place. There are no inline scripts, styles or event handlers.
- Text is put on the screen only with `textContent` and built elements, and is never parsed as HTML.
- Only the choice of language and light or dark is saved (localStorage).

## 🔗 References

- IPUSIRON, Ango Gijutsu no Subete, Shoeisha, 2017 (Figures 4.24 and 4.25, pp. 302–303, the basis of the diagram on card 18; Japanese-language book)
- Donald E. Knuth, The Art of Computer Programming, Vol. 4A, Section 7.1.1 (names and notation of the 16 two-variable operations)
- Jonathan Katz and Yehuda Lindell, Introduction to Modern Cryptography, 3rd ed., CRC Press, 2020 (security proofs by reduction, the RSA assumption)
- O. Reingold, L. Trevisan and S. Vadhan, "Notions of Reducibility between Cryptographic Primitives", TCC 2004 (kinds of reduction)
- D. Boneh and R. Venkatesan, "Breaking RSA May Not Be Equivalent to Factoring", EUROCRYPT 1998
- A. P. de Silva, H. Q. N. Gunaratne and C. P. McCoy, "A molecular photoionic AND gate based on fluorescent signalling", Nature 364, 42–44, 1993 (a molecular AND gate)
- Related tools: [OTP Animation](https://ipusiron.github.io/otp-animation/), [Perceptron OTP Visualizer](https://ipusiron.github.io/perceptron-otp-visualizer/), [Account Domino Mapper](https://ipusiron.github.io/account-domino-mapper/)

## 🧪 Tests

```bash
npm test
```

- Runs on Node.js 22 or later, with no dependencies. GitHub Actions runs it on every push and pull request.
- It checks the calculation (truth tables, rows of 1/4/6/4/1, 32 lines, 22 crossings, containment, AND and OR of two operations, negation and duality, results, degrees), the Japanese and English dictionaries, the structure and CSP of index.html, the contrast of the colors, and the structure and example values of the README. The example values of the README are recalculated with the calculation.
- The browser checks (`test/interface.browser.py`) and the startup checks (`test/startup.browser.py`) drive Chromium, Firefox and WebKit with Playwright for Python (not part of CI).

## 📁 Directory structure

```text
sixteen-gate-lattice/          # Root of the repository
|-- .gitattributes             # Keeps line endings as LF
|-- .github/                   # GitHub settings
|   `-- workflows/             # Automated tests
|       `-- test.yml           # Syntax check and npm test (Node 22) on every push and pull_request
|-- LICENSE                    # MIT
|-- README.md                  # Japanese description (the only file with the YAML)
|-- README.en.md               # English description (the same sections as README.md)
|-- index.html                 # The page (CSP, OGP, three tabs, reference cards, help)
|-- style.css                  # Look, light and dark colors, colors of the marks, narrow layouts
|-- theme-init.js              # Decides light or dark before drawing
|-- app.js                     # Screen logic (selecting, showing results, tabs, help)
|-- package.json               # npm test (no dependencies)
|-- js/                        # Calculation, diagrams and text
|   |-- lattice-core.js        # Calculation (truth tables, rows, lines, containment, results, degrees; UMD, no DOM)
|   |-- diagram.js             # Builds the diagrams as SVG elements (16 operations, Venn, arrows, reduction)
|   |-- messages.js            # Japanese and English dictionaries
|   `-- i18n.js                # Language choice and line breaks between Japanese phrases
|-- assets/                    # Screenshots for the README (screenshot.png is also the shared image)
|   |-- screenshot.png         # The Diagram tab with two operations selected
|   |-- screenshot-padlock.png # The logic padlocks in the Reference tab
|   |-- screenshot-reference.png # The Reference tab with a field open
|   |-- screenshot-rules.png   # The Rules tab with the notes open
|   `-- en/                    # English screens
|       |-- screenshot.png     # Two operations selected (English)
|       |-- screenshot-padlock.png # The logic padlocks (English)
|       |-- screenshot-reference.png # The Reference tab (English)
|       `-- screenshot-rules.png # The Rules tab (English)
`-- test/                      # Automated tests
    |-- core.test.js           # Truth tables, rows, lines, containment, AND and OR, results, paths, degrees
    |-- i18n.test.js           # Dictionary keys, avoided words, filled-in sentences, language choice
    |-- structure.test.js      # Structure of index.html, CSP, card numbers, help, no sending or storing
    |-- contrast.test.js       # Contrast of text and lines against the background
    |-- format.test.js         # Longest lines and line counts
    |-- readme.test.js         # README structure, YAML, matching headings, example values, images
    |-- interface.browser.py   # Browser checks (Playwright for Python; not in CI)
    `-- startup.browser.py     # Startup checks (Playwright for Python; not in CI)
```

## 💻 Requirements

- Runs on HTML, CSS and plain JavaScript (UMD) only. There is nothing to build and no external library at run time.
- Open `index.html` in a browser. It works the same when downloaded and opened with `file://` and on GitHub Pages.
- The tests need Node.js 22 or later (`npm test`). The browser checks need Python and Playwright (Chromium, Firefox and WebKit).

## 📄 License

The source code is under the MIT License ([LICENSE](LICENSE), Copyright (c) 2026 ipusiron). No external library is loaded at run time. The materials listed in the references are subject to their own rights.

## 🛠️ About this tool

This tool was developed as part of the "200 Security Tools with Generative AI" project.
The project creates and publishes a variety of security-related tools over 100 days, with the help of AI.

For details of the project and the other tools, see the following page.

🔗 [https://akademeia.info/?page_id=44607](https://akademeia.info/?page_id=44607)

The list of tools and the starting points for learning are on [Hacking Lab Online](https://hackinglab.online/?lang=en).

You can mark your progress with this tool on [its card at Hacking Lab Online](https://hackinglab.online/?lang=en#day130).
