import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa04Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da04',
  revision: 4,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA04',
    orderInChapter: 4,
    sourcePages: [148, 149, 150, 151],
  },
  title: '分散と標準偏差',
  source: {
    type: 'reference',
    label: '啓林館版 深進数学Ⅰ 第5章 第1節 分散と標準偏差',
    rightsNote: '準拠ガイド p.177–179 の対応範囲を参照。本文・設問・図表は新規制作。',
  },
  objectives: [
    '偏差から分散と標準偏差を求め、その単位を区別する',
    '偏差の二乗を展開して分散の別式を導く',
    '同じ一次変換を各値に行うときの平均と散らばりを比べる',
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'baseline-number-line', src: '/assets/math/textbook/data-analysis/da04/baseline-number-line.svg',
        alt: '数直線に三日分の2、4、6ページを示します。平均は4ページです。', overlays: [],
        answerLayers: { width: 408, height: 128, images: [
          { id: 'baseline-deviation-arrow-layer', src: '/assets/math/textbook/data-analysis/da04/baseline-deviation-arrow-layer.svg',
            alt: '平均4から2へ左向きの矢印を示します。', afterItemIds: ['da04-01'] },
        ] },
      },
      {
        id: 'deviations-table',
        src: '/assets/math/textbook/data-analysis/da04/deviations-table.svg',
        alt: "記録2、4、6ページと、平均との差−2、0、＋2ページ。",
        overlays: [],
      },
      {
        id: 'squared-deviations-table',
        src: '/assets/math/textbook/data-analysis/da04/squared-deviations-table.svg',
        alt: "記録2、4、6ページ。偏差は−2、0、＋2、二乗は4、0、4。",
        overlays: [],
      },
      {
        id: 'variance-table', src: '/assets/math/textbook/data-analysis/da04/variance-table-staged.svg',
        alt: '記録は2、4、6ページです。偏差と偏差の二乗の欄があります。', overlays: [],
        answerLayers: { width: 408, height: 220, images: [
          { id: 'variance-deviation-layer', src: '/assets/math/textbook/data-analysis/da04/variance-deviation-layer.svg',
            alt: '偏差はマイナス2、0、プラス2ページです。', afterItemIds: ['da04-01'] },
          { id: 'variance-square-layer', src: '/assets/math/textbook/data-analysis/da04/variance-square-layer.svg',
            alt: '偏差の二乗は4、0、4です。', afterItemIds: ['da04-r062-first-square'] },
          { id: 'variance-result-layer', src: '/assets/math/textbook/data-analysis/da04/variance-result-layer.svg',
            alt: '偏差の二乗を足して3で割ると、分散は3分の8です。', afterItemIds: ['da04-03'] },
        ] },
      },
      {
        id: 'variance-identity-comparison',
        src: '/assets/math/textbook/data-analysis/da04/variance-identity-comparison.svg',
        alt: "記録1、2、6の分散。偏差の二乗を平均すると(4＋1＋9)÷3。二乗の平均から平均の二乗を引くと41/3−9。どちらも14/3。",
        overlays: [],
      },
      {
        id: 'translated-number-line', src: '/assets/math/textbook/data-analysis/da04/translated-number-line.svg',
        alt: '同じ尺度で元の2、4、6ページと、1を足した3、5、7ページを示します。', overlays: [],
        answerLayers: { width: 408, height: 164, images: [
          { id: 'translated-deviation-arrow-layer', src: '/assets/math/textbook/data-analysis/da04/translated-deviation-arrow-layer.svg',
            alt: '平均は5ページです。平均から3と7に向かう矢印を示します。', afterItemIds: ['da04-07'] },
        ] },
      },
      {
        id: 'scaled-number-line', src: '/assets/math/textbook/data-analysis/da04/scaled-number-line.svg',
        alt: '同じ尺度で元の2、4、6ページと、2倍して1を足した5、9、13ページを示します。', overlays: [],
        answerLayers: { width: 408, height: 164, images: [
          { id: 'scaled-deviation-arrow-layer', src: '/assets/math/textbook/data-analysis/da04/scaled-deviation-arrow-layer.svg',
            alt: '平均は9ページです。平均から5と13に向かう矢印を示します。', afterItemIds: ['da04-08'] },
        ] },
      },
      {
        id: 'negative-scale', src: '/assets/math/textbook/data-analysis/da04/negative-scale-unmarked.svg',
        alt: '同じ尺度で元の2、4、6ページと、変換後の9、5、1ページを示します。', overlays: [],
        answerLayers: { width: 408, height: 174, images: [
          { id: 'negative-deviation-arrow-layer', src: '/assets/math/textbook/data-analysis/da04/negative-deviation-arrow-layer.svg',
            alt: '新しい平均5から1と9に向かう矢印を示します。', afterItemIds: ['da04-10'] },
        ] },
      },
    ],
    readingFlow: [
      { id: 'deviations', type: 'heading', text: "離れ方を一つの値にまとめる" },
      {
        id: "intro", type: "paragraph", derivationId: "da04-01-mean",
        parts: [
          { type: "text", text: "三日間に読んだページ数は2、4、6ページでした。3日分の平均を " },
          { type: "math", latex: "m" },
          { type: "text", text: " とします。" },
        ],
      },
      {
        id: "da04-01-mean", type: "formula", derivationId: "da04-01-mean",
        axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ],
        parts: [
          { type: "math", latex: "m" },
          { type: "math", latex: "\\frac{2+4+6}{3}" },
          { type: "math", latex: "\\frac{12}{3}" },
          { type: "math", latex: "4" },
        ],
      },
      {
        id: 'da04-01-setup', type: 'paragraph', derivationId: 'da04-01-mean', parts: [
          { type: 'text', text: "平均は4ページです。各日の記録は、平均からどれくらい離れているでしょうか。" },
        ],
      },
      { id: 'baseline-number-line', type: 'figure', figureId: 'baseline-number-line' },
      { id: 'variance-table', type: 'figure', figureId: 'variance-table' },
      {
        id: "da04-01-deviation-intro", type: "paragraph", derivationId: "da04-01-calculation",
        parts: [
          { type: "text", text: "2ページの日の偏差を " },
          { type: "math", latex: "d" },
          { type: "text", text: " とします。記録から平均を引きます。" },
        ],
      },
      {
        id: "da04-01-deviation", type: "formula", derivationId: "da04-01-calculation",
        axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ],
        parts: [
          { type: "math", latex: "d" },
          { type: "choice", itemId: "da04-r062-first-deviation" },
          { type: "choice", itemId: "da04-01" },
        ],
      },
      {
        id: 'explain-da04-01', type: 'paragraph', derivationId: 'da04-01-calculation', parts: [
          { type: 'text', text: "2ページの日は平均より2ページ少ないことが分かります。各値から平均を引いた値を" },
          { type: 'term', text: "偏差" },
          { type: 'text', text: "といいます。" },
        ],
      },
      {
        id: 'da04-02-deviations-intro', type: 'paragraph', derivationId: 'da04-02-preparation', parts: [
          { type: 'text', text: "各日の記録から4を引き、三つの偏差を求めます。" },
        ],
      },
      {
        id: 'da04-02-deviations', type: 'formula', derivationId: 'da04-02-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}2-4&=-2\\\\4-4&=0\\\\6-4&=2\\end{aligned}" },
        ],
      },
      {
        id: "ask-da04-02", type: "formula", derivationId: "da04-02-calculation", axisRows: [{"left":[0],"relation":"=","right":[1]}],
        parts: [
          { type: "math", latex: "(-2)+0+2" },
          { type: "choice", itemId: "da04-02" },
        ],
      },
      {
        id: "explain-da04-02", type: "paragraph", derivationId: "da04-02-calculation",
        parts: [
          { type: "text", text: "正のずれと負のずれが打ち消し合います。" },
          { type: "math", latex: "x_1,\\dots,x_n" },
          { type: "text", text: " は " },
          { type: "math", latex: "n" },
          { type: "text", text: " 日分の記録、" },
          { type: "math", latex: "m" },
          { type: "text", text: " はその平均です。記録の合計は " },
          { type: "math", latex: "nm" },
          { type: "text", text: " です。" },
        ],
      },
      {
        id: "da04-02-subtraction-count", type: "paragraph", derivationId: "da04-02-calculation",
        parts: [
          { type: "text", text: "各値から " },
          { type: "math", latex: "m" },
          { type: "text", text: " を引くので、合計からは " },
          { type: "math", latex: "m" },
          { type: "text", text: " を" },
          { type: "choice", itemId: "da04-r062-subtraction-count" },
          { type: "text", text: "引きます。" },
        ],
      },
      {
        id: "da04-02-rule", type: "formula", derivationId: "da04-02-calculation",
        parts: [
          { type: "math", latex: "\\begin{aligned}&(x_1-m)+\\cdots+(x_n-m)\\\\&=(x_1+\\cdots+x_n)-nm\\\\&=nm-nm=0\\end{aligned}" },
        ],
      },
      {
        id: "da04-02-sum-result", type: "paragraph", derivationId: "da04-02-calculation",
        parts: [
          { type: "text", text: "偏差を符号つきのまま足すと、散らばりがあっても和は0になります。" },
        ],
      },
      {
        id: "square-reason", type: "paragraph", parts: [
          { type: "text", text: "符号つきの偏差は、平均すると0になります。" },
        ],
      },
      {
        id: "da04-square-purpose", type: "paragraph", parts: [
          { type: "text", text: "離れ方の大きさを調べるため、偏差を二乗します。" },
        ],
      },
      {
        id: "da04-03-square-choice", type: "formula", derivationId: "da04-03-calculation", axisRows: [{"left":[0],"relation":"=","right":[1]}],
        parts: [
          { type: "math", latex: "(-2)^2" },
          { type: "choice", itemId: "da04-r062-first-square" },
        ],
      },
      {
        id: "da04-03-squares", type: "paragraph", derivationId: "da04-03-calculation",
        parts: [
          { type: "text", text: "残りの二つは " },
          { type: "math", latex: "0^2=0" },
          { type: "text", text: "、" },
          { type: "math", latex: "2^2=4" },
          { type: "text", text: " です。偏差の二乗の平均を" },
          { type: "term", text: "分散" },
          { type: "text", text: " " },
          { type: "math", latex: "V" },
          { type: "text", text: " とします。" },
        ],
      },
      {
        id: "ask-da04-03", type: "paragraph", derivationId: "da04-03-calculation",
        parts: [
          { type: "text", text: "三日分の偏差の二乗の平均を表す式は" },
          { type: "choice", itemId: "da04-03" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: "da04-03-variance", type: "formula", derivationId: "da04-03-calculation",
        parts: [
          { type: "math", latex: "V=\\frac{4+0+4}{3}=\\frac83" },
        ],
      },
      {
        id: "explain-da04-03", type: "paragraph", derivationId: "da04-03-calculation",
        parts: [
          { type: "text", text: "この例の分散は " },
          { type: "math", latex: "\\frac83" },
          { type: "text", text: " ページ²です。" },
        ],
      },
      {
        id: "da04-03-zero-question", type: "paragraph", derivationId: "da04-03-calculation",
        parts: [
          { type: "text", text: "分散が0の場合、偏差について言えるのは" },
          { type: "choice", itemId: "da04-r062-zero-variance" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: "da04-03-zero-explanation", type: "paragraph", derivationId: "da04-03-calculation",
        parts: [
          { type: "text", text: "二乗が一つでも正なら合計は正です。全ての偏差が0のとき、ちょうど分散も0になります。" },
        ],
      },
      {
        id: 'absolute-difference', type: 'paragraph', parts: [
          { type: 'text', text: "平均からの距離をまとめるには、偏差の絶対値を平均する方法もあります。ここでは二乗を使う分散を学び、絶対偏差は探究で比べます。" },
        ],
      },
      {
        id: 'da04-04-squared-unit', type: 'paragraph', derivationId: 'da04-04-preparation', parts: [
          { type: 'text', text: "偏差の単位はページです。二乗して平均した分散の単位はページの二乗になります。" },
        ],
      },
      {
        id: "da04-04-operation-reason", type: "paragraph", derivationId: "da04-04-calculation",
        parts: [
          { type: "text", text: "平均したのは偏差の二乗です。二乗する前と同じ単位に戻す操作を考えます。" },
        ],
      },
      {
        id: "ask-da04-04", type: "paragraph",
        parts: [
          { type: "text", text: "元のページの単位に戻すため、分散に行う操作は" },
          { type: "choice", itemId: "da04-04" },
          { type: "text", text: "という操作です。" },
        ],
      },
      {
        id: "da04-04-square-root-intro", type: "paragraph", derivationId: "da04-04-calculation",
        parts: [
          { type: "term", text: "標準偏差" },
          { type: "text", text: "は分散の非負の方の平方根です。平方根を取ると、元のページの単位に戻ります。標準偏差を " },
          { type: "math", latex: "s" },
          { type: "text", text: " とします。" },
        ],
      },
      {
        id: "da04-04-square-root", type: "formula", derivationId: "da04-04-calculation",
        axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ],
        parts: [
          { type: "math", latex: "s" },
          { type: "math", latex: "\\sqrt V" },
          { type: "math", latex: "\\sqrt{\\frac83}" },
        ],
      },
      {
        id: 'unit-and-definition', type: 'paragraph', parts: [
          { type: 'text', text: "標準偏差は「二乗した偏差の平均」の平方根です。求めるときは二乗してから平均し、最後に平方根をとります。" },
        ],
      },
      { id: 'variance-identity', type: 'heading', text: "分散の別式がなぜ成り立つか" },
      {
        id: "constant-mean", type: "paragraph", derivationId: "da04-variance-expand",
        parts: [
          { type: "math", latex: "x" },
          { type: "text", text: " を各記録、" },
          { type: "math", latex: "m" },
          { type: "text", text: " を全体の平均とします。まず " },
          { type: "math", latex: "(x-m)^2=(x-m)(x-m)" },
          { type: "text", text: " を展開します。" },
        ],
      },
      {
        id: "expand-deviation", type: "formula", derivationId: "da04-variance-expand", equationNumber: 1, axisRows: [{"left":[0],"relation":"=","right":[1,2,3]}],
        parts: [
          { type: "math", latex: "(x-m)^2" },
          { type: "math", latex: "x^2" },
          { type: "choice", itemId: "da04-r062-expand-middle" },
          { type: "math", latex: "+m^2" },
        ],
      },
      {
        id: "variance-middle-term", type: "paragraph", derivationId: "da04-variance-expand", parts: [
          { type: "text", text: "式(1)の各項を平均します。" },
          { type: "math", latex: "x^2" },
          { type: "text", text: "の平均を" },
          { type: "math", latex: "A" },
          { type: "text", text: "とします。" },
        ],
      },
      {
        id: "da04-average-common-factor", type: "paragraph", derivationId: "da04-variance-expand", parts: [
          { type: "text", text: "どの記録にも共通する" },
          { type: "math", latex: "-2m" },
          { type: "text", text: "は平均の外に出せます。残った各" },
          { type: "math", latex: "x" },
          { type: "text", text: "の平均は" },
          { type: "math", latex: "m" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: "ask-da04-05", type: "formula", derivationId: "da04-variance-expand",
        axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ],
        parts: [
          { type: "math", latex: "\\text{平均}(-2mx)" },
          { type: "math", latex: "-2m\\,\\text{平均}(x)" },
          { type: "math", latex: "-2m\\cdot m" },
          { type: "choice", itemId: "da04-05" },
        ],
      },
      {
        id: "explain-da04-05", type: "paragraph", derivationId: "da04-variance-expand",
        parts: [
          { type: "text", text: "最後の " },
          { type: "math", latex: "m^2" },
          { type: "text", text: " は全記録で同じなので、平均も " },
          { type: "math", latex: "m^2" },
          { type: "text", text: " です。" },
        ],
      },
      {
        id: "variance-identity-line", type: "formula", derivationId: "da04-variance-expand", equationNumber: 2,
        parts: [
          { type: "math", latex: "\\begin{aligned}V&=A-2m^2+m^2\\\\&=A-m^2\\end{aligned}" },
        ],
      },
      {
        id: "variance-identity-result", type: "paragraph", derivationId: "da04-variance-expand",
        parts: [
          { type: "text", text: "分散は、記録を二乗してから平均した値から、記録を平均してから二乗した値を引いても求まります。" },
        ],
      },
      {
        id: 'da04-06-new-records', type: 'paragraph', derivationId: 'da04-06-preparation', parts: [
          { type: 'text', text: "新しい記録は1、2、6です。値の平均を" },
          { type: 'math', latex: "m" },
          { type: 'text', text: "、二乗した値の平均を" },
          { type: 'math', latex: "\\overline{x^2}" },
          { type: 'text', text: "とします。" },
        ],
      },
      {
        id: 'da04-06-mean', type: 'formula', derivationId: 'da04-06-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}m&=\\frac{1+2+6}{3}\\\\&=\\frac{9}{3}\\\\&=3\\end{aligned}" },
        ],
      },
      {
        id: 'da04-06-mean-square', type: 'formula', derivationId: 'da04-06-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}\\overline{x^2}&=\\frac{1^2+2^2+6^2}{3}\\\\&=\\frac{1+4+36}{3}\\\\&=\\frac{41}{3}\\end{aligned}" },
        ],
      },
      {
        id: "da04-06-identity-recall", type: "paragraph", derivationId: "da04-06-calculation",
        parts: [
          { type: "text", text: "二乗平均を " },
          { type: "math", latex: "A=\\overline{x^2}=\\frac{41}{3}" },
          { type: "text", text: " とします。" },
          { type: "math", latex: "V" },
          { type: "text", text: " と " },
          { type: "math", latex: "s^2" },
          { type: "text", text: " は同じ分散を表します。式(2)で、二乗平均から引く項を確かめます。" },
        ],
      },
      {
        id: "da04-06-term-choice", type: "formula", derivationId: "da04-06-calculation", axisRows: [{"left":[0],"relation":"=","right":[1,2]}],
        parts: [
          { type: "math", latex: "V" },
          { type: "math", latex: "A-" },
          { type: "choice", itemId: "da04-r062-mean-square-term" },
        ],
      },
      {
        id: "da04-06-operation", type: "paragraph", derivationId: "da04-06-calculation",
        parts: [
          { type: "text", text: "記録の分散を求めるため、二乗平均から平均の二乗 " },
          { type: "math", latex: "m^2=3^2" },
          { type: "text", text: " を引きます。" },
        ],
      },
      {
        id: "ask-da04-06", type: "formula", derivationId: "da04-06-calculation", axisRows: [{"left":[0],"relation":"=","right":[1]}],
        parts: [
          { type: "math", latex: "V" },
          { type: "choice", itemId: "da04-06" },
        ],
      },
      {
        id: "da04-06-alternative", type: "formula", derivationId: "da04-06-calculation",
        axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
          { left: [], relation: "=", right: [4], continuation: true },
        ],
        parts: [
          { type: "math", latex: "V" },
          { type: "math", latex: "s^2" },
          { type: "math", latex: "\\frac{41}{3}-9" },
          { type: "math", latex: "\\frac{41}{3}-\\frac{27}{3}" },
          { type: "math", latex: "\\frac{14}{3}" },
        ],
      },
      {
        id: 'da04-06-direct', type: 'paragraph', derivationId: 'da04-06-calculation', parts: [
          { type: 'text', text: "平均との差は、1−3、2−3、6−3なので、順に−2、−1、3です。定義に戻って、偏差の二乗の平均を求めます。" },
        ],
      },
      {
        id: 'da04-06-verify', type: 'formula', derivationId: 'da04-06-calculation', parts: [
          { type: 'math', latex: "\\small \\begin{aligned}s^2&=\\frac{(-2)^2+(-1)^2+3^2}{3}\\\\&=\\frac{4+1+9}{3}\\\\&=\\frac{14}{3}\\end{aligned}" },
        ],
      },
      {
        id: 'da04-06-result', type: 'paragraph', derivationId: 'da04-06-calculation', parts: [
          { type: 'text', text: "どちらの方法でも、分散は" },
          { type: 'math', latex: "\\frac{14}{3}" },
          { type: 'text', text: "です。" },
        ],
      },
      { id: 'variance-identity-comparison', type: 'figure', figureId: 'variance-identity-comparison' },
      { id: 'transformations', type: 'heading', text: "全員の値に同じ計算をするとき" },
      { id: 'translated-number-line', type: 'figure', figureId: 'translated-number-line' },
      {
        id: "da04-07-mean-setup", type: "paragraph", derivationId: "da04-07-preparation",
        parts: [
          { type: "text", text: "元の平均は " },
          { type: "math", latex: "m=4" },
          { type: "text", text: " です。記録3、5、7の平均を " },
          { type: "math", latex: "m'" },
          { type: "text", text: " とします。" },
        ],
      },
      {
        id: "da04-07-mean", type: "formula", derivationId: "da04-07-preparation",
        axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ],
        parts: [
          { type: "math", latex: "m'" },
          { type: "math", latex: "\\frac{3+5+7}{3}" },
          { type: "math", latex: "\\frac{15}{3}" },
          { type: "math", latex: "5" },
        ],
      },
      {
        id: "da04-07-deviation-setup", type: "paragraph", derivationId: "da04-07-preparation",
        parts: [
          { type: "text", text: "最初の記録は2から3に変わります。新しい記録3の偏差を " },
          { type: "math", latex: "d'" },
          { type: "text", text: " とします。" },
        ],
      },
      {
        id: 'da04-07-deviation-choice', type: 'formula', derivationId: 'da04-07-preparation',
        axisRows: [{ left: [0], relation: '=', right: [1] }], parts: [
          { type: 'math', latex: "d'" },
          { type: 'choice', itemId: 'da04-r042-shifted-deviation' },
        ],
      },
      {
        id: "da04-07-deviations", type: "formula", derivationId: "da04-07-preparation",
        parts: [
          { type: "math", latex: "\\begin{aligned}3-5&=(2+1)-(4+1)\\\\&=2-4=-2\\\\5-5&=0\\\\7-5&=2\\end{aligned}" },
        ],
      },
      {
        id: "da04-07-spread-preparation", type: "paragraph", derivationId: "da04-07-preparation",
        parts: [
          { type: "text", text: "記録と平均の両方に1を足したので、差を取ると1が消えます。" },
        ],
      },
      {
        id: "da04-07-shift-cancels", type: "formula", derivationId: "da04-07-preparation",
        parts: [
          { type: "math", latex: "(x+1)-(m+1)=x-m" },
        ],
      },
      {
        id: "ask-da04-07", type: "paragraph", derivationId: "da04-07-preparation",
        parts: [
          { type: "text", text: "各記録に1を足すと、" },
          { type: "choice", itemId: "da04-07" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'da04-07-variance-intro', type: 'paragraph', derivationId: 'da04-07-calculation', parts: [
          { type: 'text', text: "二乗する値が元の偏差と同じです。" },
        ],
      },
      {
        id: 'da04-07-variance', type: 'formula', derivationId: 'da04-07-calculation', parts: [
          { type: 'math', latex: "\\frac{(-2)^2+0^2+2^2}{3}=\\frac{8}{3}" },
        ],
      },
      {
        id: 'da04-07-result', type: 'paragraph', derivationId: 'da04-07-calculation', parts: [
          { type: 'text', text: "平均は4から5に増え、分散は元と同じ " },
          { type: 'math', latex: "\\dfrac83" },
          { type: 'text', text: " です。" },
        ],
      },
      { id: 'scaled-number-line', type: 'figure', figureId: 'scaled-number-line' },
      {
        id: 'da04-08-mean-intro', type: 'paragraph', derivationId: 'da04-08-preparation', parts: [
          { type: 'text', text: "記録を5、9、13に換えたときの平均を先に求めます。" },
        ],
      },
      {
        id: 'da04-08-mean', type: 'formula', derivationId: 'da04-08-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{5+9+13}{3}\\\\&=\\frac{27}{3}\\\\&=9\\end{aligned}" },
        ],
      },
      {
        id: "da04-08-first-deviation-prompt", type: "paragraph", derivationId: "da04-08-preparation",
        parts: [
          { type: "text", text: "変換後の最初の記録は " },
          { type: "math", latex: "5=2\\cdot2+1" },
          { type: "text", text: "、変換後の平均は " },
          { type: "math", latex: "9=2\\cdot4+1" },
          { type: "text", text: " です。この二つの差と、元の差 " },
          { type: "math", latex: "2-4" },
          { type: "text", text: " を比べます。" },
        ],
      },
      {
        id: "da04-08-first-deviation", type: "formula", derivationId: "da04-08-preparation", axisRows: [{"left":[0],"relation":"=","right":[1]}],
        parts: [
          { type: "math", latex: "5-9" },
          { type: "choice", itemId: "da04-r062-scaled-first-deviation" },
        ],
      },
      {
        id: "da04-08-first-result", type: "formula", derivationId: "da04-08-preparation",
        parts: [
          { type: "math", latex: "\\begin{aligned}5-9&=(2\\cdot2+1)\\\\&\\quad-(2\\cdot4+1)\\\\&=2(2-4)=-4\\end{aligned}" },
        ],
      },
      {
        id: "ask-da04-08", type: "paragraph", derivationId: "da04-08-preparation",
        parts: [
          { type: "text", text: "新しい三つの偏差は、記録の順に" },
          { type: "choice", itemId: "da04-08" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'explain-da04-08', type: 'paragraph', derivationId: 'da04-08-calculation', parts: [
          { type: 'text', text: "各値から新しい平均9を引きます。" },
        ],
      },
      {
        id: 'da04-08-deviations', type: 'formula', derivationId: 'da04-08-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}5-9&=-4\\\\9-9&=0\\\\13-9&=4\\end{aligned}" },
        ],
      },
      {
        id: "da04-08-variance-intro", type: "paragraph", derivationId: "da04-08-calculation",
        parts: [
          { type: "text", text: "元の偏差の2倍になっています。新たな偏差を二乗して平均を取ります。変換後の分散を " },
          { type: "math", latex: "V'" },
          { type: "text", text: "、標準偏差を " },
          { type: "math", latex: "s'" },
          { type: "text", text: " とします。" },
        ],
      },
      {
        id: "da04-08-variance", type: "formula", derivationId: "da04-08-calculation",
        axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ],
        parts: [
          { type: "math", latex: "V'" },
          { type: "math", latex: "\\frac{16+0+16}{3}" },
          { type: "math", latex: "\\frac{32}{3}" },
          { type: "math", latex: "4V" },
        ],
      },
      {
        id: "da04-08-standard-deviation", type: "formula", derivationId: "da04-08-calculation",
        axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ],
        parts: [
          { type: "math", latex: "s'" },
          { type: "math", latex: "\\sqrt{4V}" },
          { type: "math", latex: "2s" },
        ],
      },
      {
        id: 'da04-08-result', type: 'paragraph', derivationId: 'da04-08-calculation', parts: [
          { type: 'text', text: "分散は元の4倍、標準偏差は元の2倍です。" },
        ],
      },
      {
        id: 'da04-example-affine-deviation-heading', type: 'heading', exampleFrameId: 'da04-example-affine-deviation',
        exampleLabel: "例題5", text: "一次変換後の偏差と散らばり",
      },
      {
        id: "da04-example-affine-deviation-prompt", type: "paragraph", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation",
        parts: [
          { type: "text", text: "各値 " },
          { type: "math", latex: "x" },
          { type: "text", text: " を " },
          { type: "math", latex: "y=ax+b" },
          { type: "text", text: " に変えます。変換後の偏差は元の偏差の何倍ですか？ その結果から分散と標準偏差も求めます。" },
        ],
      },
      { id: "da04-affine-solution", type: "marker", kind: "solution", text: "解法", exampleFrameId: "da04-example-affine-deviation" },
      {
        id: "transform-mean", type: "paragraph", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation", parts: [
          { type: "text", text: "変換前の平均を" },
          { type: "math", latex: "m" },
          { type: "text", text: "、変換後の平均を" },
          { type: "math", latex: "m'" },
          { type: "text", text: "とします。" },
        ],
      },
      {
        id: "da04-transform-total-offset", type: "paragraph", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation", parts: [
          { type: "math", latex: "n" },
          { type: "text", text: "個すべてに同じ" },
          { type: "math", latex: "a,b" },
          { type: "text", text: "を使います。各記録に" },
          { type: "math", latex: "b" },
          { type: "text", text: "を足すので、合計には" },
          { type: "math", latex: "nb" },
          { type: "text", text: "が加わります。" },
        ],
      },
      {
        id: "da04-09-new-mean", type: "formula", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation", equationNumber: 3,
        parts: [
          { type: "math", latex: "\\begin{aligned}m'&=\\frac{a(x_1+\\cdots+x_n)+nb}{n}\\\\&=a\\frac{x_1+\\cdots+x_n}{n}+b\\\\&=am+b\\end{aligned}" },
        ],
      },
      {
        id: "da04-09-shift-prompt", type: "paragraph", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation",
        parts: [
          { type: "text", text: "式(3)を使って、新しい値から新しい平均を引きます。後ろの括弧の前の負号は各項に掛け、最後に残る項から共通因数をくくります。" },
        ],
      },
      {
        id: "da04-09-shift-sign", type: "formula", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation", equationNumber: 4,
        axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2,3,4], continuation: true },
          { left: [], relation: "=", right: [5], continuation: true },
          { left: [], relation: "=", right: [6], continuation: true },
        ],
        parts: [
          { type: "math", latex: "y-m'" },
          { type: "math", latex: "(ax+b)-(am+b)" },
          { type: "math", latex: "ax+b-am" },
          { type: "choice", itemId: "da04-r006-shift-sign" },
          { type: "math", latex: "b" },
          { type: "math", latex: "ax-am" },
          { type: "choice", itemId: "da04-r062-factor-deviation" },
        ],
      },
      {
        id: "ask-da04-09", type: "paragraph", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation",
        parts: [
          { type: "text", text: "変換後の偏差は、元の偏差の" },
          { type: "choice", itemId: "da04-09" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: "da04-09-zero-deviation", type: "paragraph", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation", parts: [
          { type: "text", text: "元の偏差が0でも式(4)は成り立ちます。" },
        ],
      },
      {
        id: "da04-transformed-spread-purpose", type: "paragraph", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation", parts: [
          { type: "text", text: "元の分散・標準偏差を" },
          { type: "math", latex: "V,s" },
          { type: "text", text: "、変換後を" },
          { type: "math", latex: "V',s'" },
          { type: "text", text: "とします。変換後の分散を求めるため、偏差を二乗します。" },
        ],
      },
      {
        id: "da04-09-square-factor", type: "formula", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation", axisRows: [{"left":[0],"relation":"=","right":[1,2]}],
        parts: [
          { type: "math", latex: "[a(x-m)]^2" },
          { type: "choice", itemId: "da04-r062-variance-factor" },
          { type: "math", latex: "(x-m)^2" },
        ],
      },
      {
        id: "da04-09-variance-intro", type: "paragraph", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation",
        parts: [
          { type: "text", text: "二乗した値をすべての記録について平均します。" },
          { type: "math", latex: "a^2" },
          { type: "text", text: " は共通なので、平均の外に出せます。" },
        ],
      },
      {
        id: "transformed-spread", type: "formula", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation", equationNumber: 5,
        axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ],
        parts: [
          { type: "math", latex: "V'" },
          { type: "math", latex: "\\text{平均}([a(x-m)]^2)" },
          { type: "math", latex: "a^2\\text{平均}((x-m)^2)" },
          { type: "math", latex: "a^2V" },
        ],
      },
      {
        id: "da04-09-root-intro", type: "paragraph", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation",
        parts: [
          { type: "text", text: "式(5)の非負の平方根を取ると、標準偏差になります。" },
        ],
      },
      {
        id: "da04-09-standard-deviation", type: "formula", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation", axisRows: [{"left":[0],"relation":"=","right":[1]},{"left":[],"relation":"=","right":[2],"continuation":true},{"left":[],"relation":"=","right":[3,4],"continuation":true}],
        parts: [
          { type: "math", latex: "s'" },
          { type: "math", latex: "\\sqrt{a^2V}" },
          { type: "math", latex: "\\sqrt{a^2}\\,s" },
          { type: "choice", itemId: "da04-r062-standard-factor" },
          { type: "math", latex: "s" },
        ],
      },
      {
        id: "da04-09-result", type: "paragraph", exampleFrameId: "da04-example-affine-deviation", derivationId: "da04-09-calculation",
        parts: [
          { type: "text", text: "答え　偏差は " },
          { type: "math", latex: "a" },
          { type: "text", text: " 倍、分散は " },
          { type: "math", latex: "a^2" },
          { type: "text", text: " 倍、標準偏差は " },
          { type: "math", latex: "|a|" },
          { type: "text", text: " 倍です。足した " },
          { type: "math", latex: "b" },
          { type: "text", text: " は偏差の式で打ち消されます。" },
        ],
      },
      {
        id: "da04-10-start", type: "paragraph", derivationId: "da04-10-calculation",
        parts: [
          { type: "text", text: "記録2、4、6を " },
          { type: "math", latex: "y=-2x+13" },
          { type: "text", text: " に変えると、同じ順で9、5、1です。式(3)では、平均も各値と同じ式で変換できます。" },
        ],
      },
      {
        id: "da04-10-mean", type: "formula", derivationId: "da04-10-calculation",
        parts: [
          { type: "math", latex: "m'=-2\\cdot4+13=5" },
        ],
      },
      { id: "negative-scale", type: "figure", figureId: "negative-scale" },
      {
        id: "da04-10-factor", type: "paragraph", derivationId: "da04-10-calculation",
        parts: [
          { type: "text", text: "偏差の向きは反対になります。標準偏差の倍率は" },
          { type: "choice", itemId: "da04-r062-negative-factor" },
          { type: "text", text: "で求めます。" },
        ],
      },
      {
        id: "ask-da04-10", type: "paragraph", derivationId: "da04-10-calculation",
        parts: [
          { type: "text", text: "標準偏差は元の" },
          { type: "choice", itemId: "da04-10" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'da04-10-deviations', type: 'formula', derivationId: 'da04-10-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}9-5&=4\\\\5-5&=0\\\\1-5&=-4\\end{aligned}" },
        ],
      },
      {
        id: 'da04-10-result', type: 'paragraph', derivationId: 'da04-10-calculation', parts: [
          { type: 'text', text: "新しい偏差は元の−2、0、2を−2倍した値です。標準偏差の倍率は−2の絶対値なので2倍です。" },
        ],
      },
      {
        id: "da04-11-start", type: "paragraph", derivationId: "da04-11-calculation",
        parts: [
          { type: "text", text: "華氏 " },
          { type: "math", latex: "F" },
          { type: "text", text: " から摂氏 " },
          { type: "math", latex: "C" },
          { type: "text", text: " へは " },
          { type: "math", latex: "C=\\frac59(F-32)" },
          { type: "text", text: " と換算します。華氏50、59、68度を換算したときの標準偏差の倍率を調べます。" },
        ],
      },
      {
        id: "da04-11-factor-prompt", type: "paragraph", derivationId: "da04-11-calculation",
        parts: [
          { type: "math", latex: "\\frac59" },
          { type: "text", text: " を " },
          { type: "math", latex: "F" },
          { type: "text", text: " と " },
          { type: "math", latex: "-32" },
          { type: "text", text: " のそれぞれに掛けます。定数項は " },
          { type: "math", latex: "\\frac59\\cdot(-32)=-\\frac{160}{9}" },
          { type: "text", text: " です。" },
        ],
      },
      {
        id: "da04-11-factor", type: "formula", derivationId: "da04-11-calculation", axisRows: [{"left":[0],"relation":"=","right":[1,2]}],
        parts: [
          { type: "math", latex: "C" },
          { type: "choice", itemId: "da04-r062-temperature-factor" },
          { type: "math", latex: "F-\\frac{160}{9}" },
        ],
      },
      {
        id: "da04-11-standard-factor", type: "paragraph", derivationId: "da04-11-calculation",
        parts: [
          { type: "text", text: "標準偏差の倍率には、" },
          { type: "math", latex: "F" },
          { type: "text", text: " の係数の絶対値を使います。" },
        ],
      },
      {
        id: "ask-da04-11", type: "paragraph", derivationId: "da04-11-calculation",
        parts: [
          { type: "text", text: "換算後の標準偏差は元の" },
          { type: "choice", itemId: "da04-11" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'da04-11-conversion', type: 'formula', derivationId: 'da04-11-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}C&=\\frac{5}{9}(F-32)\\\\&=\\frac{5}{9}F-\\frac{160}{9}\\end{aligned}" },
        ],
      },
      {
        id: "da04-11-deviations-intro", type: "paragraph", derivationId: "da04-11-calculation",
        parts: [
          { type: "text", text: "華氏50、59、68度を換算すると摂氏10、15、20度です。華氏の平均を " },
          { type: "math", latex: "\\bar F" },
          { type: "text", text: "、摂氏の平均を " },
          { type: "math", latex: "\\bar C" },
          { type: "text", text: " とします。" },
        ],
      },
      {
        id: "da04-11-mean-f", type: "formula", derivationId: "da04-11-calculation",
        axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ],
        parts: [
          { type: "math", latex: "\\bar F" },
          { type: "math", latex: "\\frac{50+59+68}{3}" },
          { type: "math", latex: "59" },
        ],
      },
      {
        id: "da04-11-mean-c", type: "formula", derivationId: "da04-11-calculation",
        axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ],
        parts: [
          { type: "math", latex: "\\bar C" },
          { type: "math", latex: "\\frac59(59-32)" },
          { type: "math", latex: "15" },
        ],
      },
      {
        id: "da04-11-deviations-prompt", type: "paragraph", derivationId: "da04-11-calculation",
        parts: [
          { type: "text", text: "それぞれの平均からの差を、記録順に並べます。" },
        ],
      },
      {
        id: 'da04-11-deviations', type: 'formula', derivationId: 'da04-11-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}50-59&=-9\\\\59-59&=0\\\\68-59&=9\\\\10-15&=-5\\\\15-15&=0\\\\20-15&=5\\end{aligned}" },
        ],
      },
      {
        id: 'da04-11-result', type: 'paragraph', derivationId: 'da04-11-calculation', parts: [
          { type: 'text', text: "摂氏の偏差は対応する華氏の偏差の5/9倍です。一次変換後の標準偏差も5/9倍です。" },
        ],
      },
      {
        id: 'summary', type: 'paragraph', parts: [
          { type: 'text', text: "一つの値の散らばりを測りました。次は二つの測定値を組にすると、どんな関係が見えるでしょうか。" },
        ],
      },
    ],
    items: [
      {
        id: "da04-r062-first-deviation", label: "最初の偏差の引き算",
        prompt: "偏差を表す式は【　】です。", answer: "2-4", answerType: "formula",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["2-4","4-2","2+4"],
        wrongChoiceHints: {
          "4-2": "記録は平均より左です。値から平均を引きましょう。",
          "2+4": "記録は平均より左です。値から平均を引きましょう。",
        },
        hints: ["記録は平均より左です。値から平均を引きましょう。"],
      },
      {
        id: 'da04-01', label: "平均との差の符号を決める",
        prompt: "2ページの日は、平均からいくつずれていますか。左を負、右を正として答えましょう。", answer: "−2ページ", answerType: 'text',
        purpose: 'concept-formation', scaffoldLevel: 'strong',
        choices: ["−2ページ", "＋2ページ"],
        wrongChoiceHints: {
          "＋2ページ": "2は4より数直線のどちら側ですか。",
        },
        hints: ["その日の値から平均を引きましょう。"],
      },
      {
        id: 'da04-02', label: "偏差を足して打ち消しを確かめる",
        prompt: "三つの偏差 −2、0、＋2 を足すと、いくつですか？", answer: "0", answerType: 'number',
        purpose: 'concept-formation', scaffoldLevel: 'strong',
        choices: ["0", "4"],
        wrongChoiceHints: {
          "4": "負の偏差も符号を保って足しましょう。",
        },
        hints: ["−2と＋2を先に足すとどうなりますか。"],
      },
      {
        id: "da04-r062-subtraction-count", label: "平均との差を取る回数",
        prompt: "合計から平均を【　】引きます。", answer: "n回", answerType: "text",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["1回","n回","m回"],
        wrongChoiceHints: {
          "1回": "差を取るのは全データについて一回ずつです。",
          "m回": "差を取るのは全データについて一回ずつです。",
        },
        hints: ["差を取るのは全データについて一回ずつです。"],
      },
      {
        id: "da04-r062-first-square", label: "負の偏差を二乗",
        prompt: "最初の偏差の二乗は【　】です。", answer: "4", answerType: "number",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["4","−4","2"],
        wrongChoiceHints: {
          "−4": "マイナスを含む−2全体を二回掛けます。",
          "2": "マイナスを含む−2全体を二回掛けます。",
        },
        hints: ["マイナスを含む−2全体を二回掛けます。"],
      },
      {
        id: 'da04-03', label: "偏差の二乗を平均する",
        prompt: "すべての偏差を二乗しました。二乗した離れ方の平均を表す式はどれですか？", answer: "(4＋0＋4)÷3", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["(4＋0＋4)÷3", "(4＋0＋4)÷2", "(−2＋0＋2)÷3"],
        wrongChoiceHints: {
          "(4＋0＋4)÷2": "0も4ページだった日の偏差の二乗です。記録は何日分ありますか。",
          "(−2＋0＋2)÷3": "二乗した列を使いましょう。",
        },
        hints: ["三つの二乗を足し、記録の日数で割りましょう。"],
      },
      {
        id: "da04-r062-zero-variance", label: "分散が0のときの偏差",
        prompt: "分散が0の場合、偏差について言えるのは【　】です。", answer: "すべての偏差が0", answerType: "text",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["すべての偏差が0","正と負が打ち消し合う","一つだけ0ならよい"],
        wrongChoiceHints: {
          "正と負が打ち消し合う": "すでに二乗した数はどれも0以上です。",
          "一つだけ0ならよい": "すでに二乗した数はどれも0以上です。",
        },
        hints: ["すでに二乗した数はどれも0以上です。"],
      },
      {
        id: 'da04-04', label: "元の単位に戻す演算を選ぶ",
        prompt: "ページと同じ単位で散らばりを表すには、分散にどんな操作をしますか？", answer: "平方根をとる", answerType: 'text',
        purpose: 'concept-formation', scaffoldLevel: 'medium',
        choices: ["平方根をとる", "二乗する", "日数でさらに割る"],
        wrongChoiceHints: {
          "二乗する": "ページの二乗からページの単位へ戻す操作を考えましょう。",
          "日数でさらに割る": "日数で割る操作は分散を求めるときに済ませました。",
        },
        hints: ["ある量を二乗する前の大きさは、どう求められますか。"],
      },
      {
        id: "da04-r062-expand-middle", label: "偏差の二乗の展開",
        prompt: "展開した中央の項は【　】です。", answer: "-2mx", answerType: "formula",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["-2mx","+2mx","-mx"],
        wrongChoiceHints: {
          "+2mx": "−mxになる掛け算は二つの括弧から何通りできますか。",
          "-mx": "−mxになる掛け算は二つの括弧から何通りできますか。",
        },
        hints: ["−mxになる掛け算は二つの括弧から何通りできますか。"],
      },
      {
        id: 'da04-05', label: "展開した交差項の平均を求める",
        prompt: "展開した中央の項 −2mx の平均を求めると、どうなりますか？", answer: "−2m²", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'light',
        choices: ["−2m²", "−2m", "0", "＋2m²"],
        wrongChoiceHints: {
          "−2m": "平均を表す分数をmに置き換えます。係数−2mはそのままです。",
          "0": "ここで平均する項は、符号のある偏差そのものではありません。",
          "＋2m²": "中央の項の符号を確認しましょう。",
        },
        hints: ["−2mをまとめて外に出し、xの平均を代入しましょう。"],
      },
      {
        id: "da04-r062-mean-square-term", label: "分散の別式で引く項",
        prompt: "二乗の平均から【　】を引きます。", answer: "m^2", answerType: "formula",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["m^2","m","A^2"],
        wrongChoiceHints: {
          "m": "式(2)の右辺を見ます。",
          "A^2": "式(2)の右辺を見ます。",
        },
        hints: ["式(2)の右辺を見ます。"],
      },
      {
        id: 'da04-06', label: "新しい例に分散の別式を用いる",
        prompt: "二つの平均を使います。分散を求める式はどれですか？", answer: "41/3−9＝14/3", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: ["41/3−9＝14/3", "41/3", "41/3−3", "9−41/3"],
        wrongChoiceHints: {
          "41/3": "各値を二乗した平均だけでは、平均からの離れ方を測れません。",
          "41/3−3": "引くのは平均そのものか、平均を二乗した数かを確かめましょう。",
          "9−41/3": "どちらの項から引くか、導いた式をたどりましょう。",
        },
        hints: ["平均3を二乗してから、二乗の平均より引きましょう。"],
      },
      {
        id: 'da04-r042-shifted-deviation', label: "変更後の最初の記録の偏差を表す",
        prompt: "新しい記録3の偏差を表す式はどれですか？", answer: "3-m'", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["3-m'", "3-m", "m'-3"],
        wrongChoiceHints: {
          "3-m": "3は変更後の記録です。平均も変更後の記録から求めます。",
          "m'-3": "偏差の式では最初に記録の値を書きます。",
        },
        hints: ["記録と平均が、どちらも変更後のものか確かめましょう。"],
      },
      {
        id: 'da04-07', label: "平行移動の前後を比べる",
        prompt: "すべてに1を足して 3、5、7 にすると、平均と分散はどうなりますか？", answer: "平均は1増え、分散は同じ", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: ["平均は1増え、分散は同じ", "平均と分散がどちらも1増える", "平均も分散も同じ", "平均は同じで分散が1増える"],
        wrongChoiceHints: {
          "平均と分散がどちらも1増える": "値と平均が同じだけ動くと、差も変わるでしょうか。",
          "平均も分散も同じ": "列全体を数直線の右へ動かしたとき、平均はどこに動きますか。",
          "平均は同じで分散が1増える": "平均の位置と、平均からの差を一つずつ比べましょう。",
        },
        hints: ["3、5、7の平均5を先に求め、差を元の−2、0、＋2と比べましょう。"],
      },
      {
        id: "da04-r062-scaled-first-deviation", label: "変換後の偏差を元の偏差で表す",
        prompt: "最初の偏差を元の偏差で表すと【　】です。", answer: "2(2-4)", answerType: "formula",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["2(2-4)","2(2-4)+1","(2-4)+1"],
        wrongChoiceHints: {
          "2(2-4)+1": "値と平均の両方に足した1は、差を取ると打ち消し合います。",
          "(2-4)+1": "値と平均の両方に足した1は、差を取ると打ち消し合います。",
        },
        hints: ["値と平均の両方に足した1は、差を取ると打ち消し合います。"],
      },
      {
        id: 'da04-08', label: "倍率で偏差が変わる理由を確かめる",
        prompt: "すべてを2倍して1を足すと 5、9、13 です。新しい偏差を並べるとどうなりますか？", answer: "−4、0、＋4", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'light',
        choices: ["−4、0、＋4", "−3、1、5", "−2、0、＋2", "−4、0、＋8"],
        wrongChoiceHints: {
          "−3、1、5": "1を足したとき、平均も同じだけ動くことを使いましょう。",
          "−2、0、＋2": "2倍すると、平均との距離はどうなりますか。",
          "−4、0、＋8": "左と右の値をそれぞれ新しい平均9から見ましょう。",
        },
        hints: ["5−9、9−9、13−9を一つずつ求めましょう。"],
      },
      {
        id: 'da04-r006-shift-sign', label: "平均を引くときの符号を選ぶ",
        prompt: "後ろの括弧を外すと、最後のbの前はどちらの符号ですか？", answer: "−", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'strong',
        choices: ["−", "＋"],
        wrongChoiceHints: { "＋": "後ろの括弧全体を引いています。中の am と b の両方に −1 を掛けます。" },
        hints: ["値から平均を引くので、平均の括弧全体にマイナスを分配しましょう。"],
      },
      {
        id: "da04-r062-factor-deviation", label: "偏差の共通因数をくくる",
        prompt: "二項をくくると【　】です。", answer: "a(x-m)", answerType: "formula",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["a(x-m)","b(x-m)","a(x+m)"],
        wrongChoiceHints: {
          "b(x-m)": "axと−amの両方に何が掛かっていますか。",
          "a(x+m)": "axと−amの両方に何が掛かっていますか。",
        },
        hints: ["axと−amの両方に何が掛かっていますか。"],
      },
      {
        id: 'da04-09', label: "一次変換後の偏差を導く",
        prompt: "一般に y＝ax＋b とすると、yの偏差はxの偏差の何倍になりますか？", answer: "a倍", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'light',
        choices: ["a倍", "b倍", "a²倍", "常に同じ"],
        wrongChoiceHints: {
          "b倍": "bは値と平均の両方に加わります。",
          "a²倍": "二乗するのは、偏差を出した次の段階です。",
          "常に同じ": "残った二項と、仮の係数を掛けて展開した二項を見比べましょう。",
        },
        hints: ["yの平均はam＋bです。ax＋bからam＋bを引いてまとめましょう。"],
      },
      {
        id: "da04-r062-variance-factor", label: "偏差の二乗に掛かる数",
        prompt: "偏差の二乗に掛かる数は【　】です。", answer: "a^2", answerType: "formula",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["a","a^2","|a|"],
        wrongChoiceHints: {
          "a": "二乗は掛けた数と偏差の両方にかかります。",
          "|a|": "二乗は掛けた数と偏差の両方にかかります。",
        },
        hints: ["二乗は掛けた数と偏差の両方にかかります。"],
      },
      {
        id: "da04-r062-standard-factor", label: "変換後の標準偏差の倍率",
        prompt: "標準偏差の倍率は【　】です。", answer: "|a|", answerType: "formula",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["a","|a|","a^2"],
        wrongChoiceHints: {
          "a": "aが負でも、標準偏差は0以上です。",
          "a^2": "aが負でも、標準偏差は0以上です。",
        },
        hints: ["aが負でも、標準偏差は0以上です。"],
      },
      {
        id: "da04-r062-negative-factor", label: "負の倍率の絶対値",
        prompt: "標準偏差の倍率を決める式は【　】です。", answer: "|-2|", answerType: "formula",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["|-2|","-2","(-2)^2","13"],
        wrongChoiceHints: {
          "-2": "標準偏差の倍率には偏差の倍率の大きさを使います。",
          "(-2)^2": "標準偏差の倍率には偏差の倍率の大きさを使います。",
          "13": "標準偏差の倍率には偏差の倍率の大きさを使います。",
        },
        hints: ["標準偏差の倍率には偏差の倍率の大きさを使います。"],
      },
      {
        id: 'da04-10', label: "負の倍率と標準偏差を区別する",
        prompt: "y＝−2x＋13に換えます。標準偏差は元の何倍ですか？", answer: "2倍", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: ["2倍", "−2倍", "4倍", "13倍"],
        wrongChoiceHints: {
          "−2倍": "標準偏差は0以上の平方根です。倍率の符号を確かめましょう。",
          "4倍": "4倍になるのは分散です。",
          "13倍": "13は全体に加える量です。偏差を取るとどうなるでしょうか。",
        },
        hints: ["分散の倍率4の平方根をとりましょう。"],
      },
      {
        id: "da04-r062-temperature-factor", label: "温度換算で変数に掛かる数",
        prompt: "Fに掛かる数は【　】です。", answer: "\\frac59", answerType: "formula",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["\\frac59","\\frac95","\\frac{25}{81}","32"],
        wrongChoiceHints: {
          "\\frac95": "括弧の外の数を中の各項に掛けます。",
          "\\frac{25}{81}": "括弧の外の数を中の各項に掛けます。",
          "32": "括弧の外の数を中の各項に掛けます。",
        },
        hints: ["括弧の外の数を中の各項に掛けます。"],
      },
      {
        id: 'da04-11', label: "温度換算で標準偏差の倍率を読む",
        prompt: "華氏50、59、68度を摂氏に換えます。C＝(5/9)(F−32)を使うと、標準偏差は何倍ですか？", answer: "5/9倍", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: ["5/9倍", "9/5倍", "25/81倍", "32倍"],
        wrongChoiceHints: {
          "9/5倍": "華氏から摂氏にするときに掛ける数を式で読みましょう。",
          "25/81倍": "その倍率は分散に対応します。",
          "32倍": "−32は全体を移す操作です。単位の刻みを変える倍率を探しましょう。",
        },
        hints: ["Cの式でFに掛かっている係数を見ましょう。"],
      },
    ],
  }],
}

export const [mathDataAnalysisDa04Unit] = validateTextbookUnits([rawDa04Unit])
