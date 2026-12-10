import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa09Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da09',
  revision: 3,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA09',
    orderInChapter: 9,
    sourcePages: [161, 162],
  },
  title: '第1節の活用と表計算',
  source: {
    type: 'reference',
    label: '啓林館版 深進数学Ⅰ 第5章 第1節の活用・表計算',
    rightsNote: '準拠ガイド p.185–188 を参照。事例、本文、設問、図表は新規制作。',
  },
  objectives: [
    '分散の式から求めた候補を、もとの条件と分散で確かめる',
    '一方の変量を換えたときの分散、共分散、相関係数を区別する',
    '表の二つの値を一組として扱い、並べ替えても対応を保つ',
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'variance-check',
        src: '/assets/math/textbook/data-analysis/da09/variance-check.svg',
        alt: "得点2、4、6。平均4からの偏差は−2、0、2、二乗は4、0、4。二乗の平均は8/3。",
        overlays: [],
      },
      {
        id: 'linear-transform',
        src: '/assets/math/textbook/data-analysis/da09/linear-transform.svg',
        alt: "(1,1)、(2,3)、(3,2)は、xを2x＋5にすると(7,1)、(9,3)、(11,2)。xの分散は2/3から8/3、共分散は1/3から2/3、相関係数はどちらも1/2。",
        overlays: [],
      },
      {
        id: 'rows-before',
        src: '/assets/math/textbook/data-analysis/da09/rows-before.svg',
        alt: "もとの表は行Aが(3,8)、行Bが(1,4)、行Cが(2,6)。",
        overlays: [],
      },
      {
        id: 'rows-sorted',
        src: '/assets/math/textbook/data-analysis/da09/rows-sorted.svg',
        alt: "xが小さい順に行全体を並べるとB(1,4)、C(2,6)、A(3,8)。x列だけを並べるとA(1,8)、B(2,4)、C(3,6)になり、組が変わる。",
        overlays: [],
      },
    ],
    readingFlow: [
      { id: 'recover-score', type: 'heading', exampleFrameId: 'da09-example-variance', text: "応用例　分散から未知の得点を求める" },
      {
        id: 'score-start', type: 'paragraph', exampleFrameId: 'da09-example-variance', parts: [
          { type: 'text', text: "3人の得点は2、4、" },
          { type: 'math', latex: 'a' },
          { type: 'text', text: "です。3人目の得点を" },
          { type: 'math', latex: 'a' },
          { type: 'text', text: "、平均を" },
          { type: 'math', latex: '\\bar{x}' },
          { type: 'text', text: "、分散を" },
          { type: 'math', latex: 's^2' },
          { type: 'text', text: "とします。条件は" },
          { type: 'math', latex: '\\mathord{a>4}' },
          { type: 'text', text: "で、" },
          { type: 'math', latex: '\\mathord{s^2=\\frac83}' },
          { type: 'text', text: "です。" },
        ],
      },
      {
        id: 'da09-score-sums', type: 'formula', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'math', latex: '\\begin{aligned}2+4+a&=6+a\\\\2^2+4^2+a^2&=20+a^2\\end{aligned}' },
        ],
      },
      {
        id: 'da09-score-averages', type: 'paragraph', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'text', text: "上は得点の和、下は二乗した得点の和です。平均を求めるときは、3人分の和を3で割ります。" },
        ],
      },
      {
        id: 'ask-da09-01', type: 'paragraph', exampleFrameId: 'da09-example-variance', parts: [
          { type: 'text', text: "得点が2、4、aで、分散が" },
          { type: 'math', latex: "\\frac{8}{3}" },
          { type: 'text', text: "になる式はどれですか？" },
          { type: 'choice', itemId: 'da09-01' },
        ],
      },
      {
        id: 'explain-da09-01', type: 'paragraph', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'text', text: "得点を二乗した値の平均から、得点の平均の二乗を引きます。平均の二乗の分母は9になります。" },
        ],
      },
      {
        id: 'equation-steps', type: 'formula', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'math', latex: '\\begin{aligned}&\\frac{20+a^2}{3}\\\\&\\quad{}-\\frac{(6+a)^2}{9}=\\frac83\\end{aligned}' },
        ],
      },
      {
        id: 'da09-01-clear-denominators', type: 'paragraph', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'text', text: "両辺を9倍して、分母を払います。" },
        ],
      },
      {
        id: 'da09-01-cleared', type: 'formula', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'math', latex: '\\begin{aligned}&3(20+a^2)\\\\&\\quad{}-(6+a)^2=24\\end{aligned}' },
        ],
      },
      {
        id: 'da09-01-expand', type: 'paragraph', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'text', text: "後ろのかっこの二乗を展開します。かっこ全体を引くので、その前の負号を残します。" },
        ],
      },
      {
        id: 'da09-01-square', type: 'formula', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'math', latex: '\\begin{aligned}(6+a)^2&=(6+a)(6+a)\\\\&=36+12a+a^2\\end{aligned}' },
        ],
      },
      {
        id: 'da09-01-expanded', type: 'formula', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'math', latex: '\\begin{aligned}&3(20+a^2)\\\\&{}-(36+12a+a^2)=24\\end{aligned}' },
        ],
      },
      {
        id: 'ask-da09-r021-linear-term', type: 'paragraph', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'text', text: "後ろのかっこ全体を引くと、かっこの中の" },
          { type: 'math', latex: '12a' },
          { type: 'text', text: "は何になりますか？" },
          { type: 'choice', itemId: 'da09-r021-linear-term' },
        ],
      },
      {
        id: 'explain-da09-r021-linear-term', type: 'paragraph', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'text', text: "後ろのかっこの各項に負号をかけて、かっこを外します。" },
        ],
      },
      {
        id: 'da09-01-distributed', type: 'formula', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'math', latex: '\\begin{aligned}&60+3a^2\\\\&\\quad{}-36-12a-a^2=24\\end{aligned}' },
        ],
      },
      {
        id: 'da09-01-collect', type: 'paragraph', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'text', text: "同類項をまとめます。両辺から24を引き、左辺を" },
          { type: 'math', latex: '2a' },
          { type: 'text', text: "でくくります。" },
        ],
      },
      {
        id: 'da09-01-factored', type: 'formula', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}2a^2-12a+24&=24\\\\2a^2-12a&=0\\\\2a(a-6)&=0\\end{aligned}" },
        ],
      },
      {
        id: 'da09-01-roots', type: 'paragraph', exampleFrameId: 'da09-example-variance', derivationId: 'da09-01-calculation', parts: [
          { type: 'text', text: "積が0になるには、少なくとも一方の因数が0です。" },
          { type: 'math', latex: '\\mathord{2a=0}' },
          { type: 'text', text: "または" },
          { type: 'math', latex: '\\mathord{a-6=0}' },
          { type: 'text', text: "なので、" },
          { type: 'math', latex: '\\mathord{a=0,6}' },
          { type: 'text', text: "が候補です。" },
        ],
      },
      {
        id: 'ask-da09-02', type: 'paragraph', exampleFrameId: 'da09-example-variance', parts: [
          { type: 'text', text: "候補は0と6です。もとの条件 " },
          { type: 'math', latex: '\\mathord{a>4}' },
          { type: 'text', text: " を満たす得点はどれですか？" },
          { type: 'choice', itemId: 'da09-02' },
        ],
      },
      {
        id: 'explain-da09-02', type: 'paragraph', exampleFrameId: 'da09-example-variance', derivationId: 'da09-02-calculation', parts: [
          { type: 'text', text: "0は4以下、6は4より大きいので、" },
          { type: 'math', latex: '\\mathord{a=6}' },
          { type: 'text', text: "です。元の分散と一致するか確かめるため、三人の得点2、4、6の平均を求めます。" },
        ],
      },
      {
        id: 'da09-02-mean', type: 'formula', exampleFrameId: 'da09-example-variance', derivationId: 'da09-02-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}\\bar{x}&=\\frac{2+4+6}{3}\\\\&=\\frac{12}{3}\\\\&=4\\end{aligned}" },
        ],
      },
      {
        id: 'da09-02-variance-intro', type: 'paragraph', exampleFrameId: 'da09-example-variance', derivationId: 'da09-02-calculation', parts: [
          { type: 'text', text: "平均4を各得点から引くと偏差は−2、0、2。二乗して足し、3で割ります。" },
        ],
      },
      {
        id: 'da09-02-variance', type: 'formula', exampleFrameId: 'da09-example-variance', derivationId: 'da09-02-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}s^2&=\\frac{(-2)^2+0^2+2^2}{3}\\\\&=\\frac{4+0+4}{3}\\\\&=\\frac83\\end{aligned}" },
        ],
      },
      {
        id: 'da09-02-result', type: 'paragraph', exampleFrameId: 'da09-example-variance', derivationId: 'da09-02-calculation', parts: [
          { type: 'text', text: "元の分散" },
          { type: 'math', latex: "\\frac{8}{3}" },
          { type: 'text', text: "と一致するので、求める得点は6です。" },
        ],
      },
      { id: 'variance-check', type: 'figure', exampleFrameId: 'da09-example-variance', figureId: 'variance-check' },
      { id: 'transform', type: 'heading', text: "片方の変量を換える" },
      {
        id: 'transform-start', type: 'paragraph', derivationId: 'da09-03-preparation', parts: [
          { type: 'text', text: "元の組は " },
          { type: 'math', latex: "(1,1),(2,3),(3,2)" },
          { type: 'text', text: " です。横の値だけを " },
          { type: 'math', latex: "\\mathord{x'=2x+5}" },
          { type: 'text', text: " に換えると、横の記録は7、9、11になります。" },
        ],
      },
      {
        id: 'da09-03-original-mean', type: 'formula', derivationId: 'da09-03-preparation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: "\\bar x" },
          { type: 'math', latex: "\\frac{1+2+3}{3}" },
          { type: 'math', latex: "2" },
        ],
      },
      {
        id: 'da09-03-mean', type: 'formula', derivationId: 'da09-03-preparation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: "\\overline{x'}" },
          { type: 'math', latex: "\\frac{7+9+11}{3}" },
          { type: 'math', latex: "9" },
        ],
      },
      {
        id: 'da09-03-deviation-intro', type: 'paragraph', derivationId: 'da09-03-preparation', parts: [
          { type: 'text', text: "横の偏差は、横の記録から同じ列の平均を引いた差です。変更後の横の偏差を表す式はどれですか？" },
        ],
      },
      {
        id: 'da09-03-deviation', type: 'formula', derivationId: 'da09-03-preparation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
          { left: [], relation: '=', right: [3], continuation: true },
          { left: [], relation: '=', right: [4], continuation: true },
        ], parts: [
          { type: 'math', latex: "d_x'" },
          { type: 'choice', itemId: 'da09-r042-transformed-x-deviation' },
          { type: 'math', latex: "2x-4" },
          { type: 'math', latex: "2(x-2)" },
          { type: 'math', latex: "2d_x" },
        ],
      },
      {
        id: 'da09-03-deviation-pair', type: 'paragraph', derivationId: 'da09-03-denominator-preparation', parts: [
          { type: 'text', text: "括弧の " },
          { type: 'math', latex: "x-2" },
          { type: 'text', text: " は元の横の偏差 " },
          { type: 'math', latex: "d_x" },
          { type: 'text', text: " です。縦の値と縦の平均はそのままなので、縦の偏差 " },
          { type: 'math', latex: "d_y" },
          { type: 'text', text: " はそのままです。横と縦の元の標準偏差を " },
          { type: 'math', latex: "s_x,s_y" },
          { type: 'text', text: " とします。横の新しい標準偏差は、" },
          { type: 'math', latex: "2d_x" },
          { type: 'text', text: " を組ごとに二乗し、平均して平方根を取ったものです。" },
        ],
      },
      {
        id: 'da09-03-standard-deviation-setup', type: 'formula', derivationId: 'da09-03-denominator-preparation', parts: [
          { type: 'math', latex: "s_x'=\\sqrt{\\overline{(2d_x)^2}}" },
        ],
      },
      {
        id: 'da09-03-denominator-prompt', type: 'paragraph', derivationId: 'da09-03-denominator-preparation', parts: [
          { type: 'text', text: "この式の上線は、三つの組について平均することを表します。新しい標準偏差の積 " },
          { type: 'math', latex: "s_x's_y'" },
          { type: 'text', text: " を、元の " },
          { type: 'math', latex: "s_x,s_y" },
          { type: 'text', text: " で表すとどれですか？" },
        ],
      },
      {
        id: 'da09-03-denominator-choice', type: 'formula', derivationId: 'da09-03-denominator-preparation',
        axisRows: [{ left: [0], relation: '=', right: [1] }], parts: [
          { type: 'math', latex: "s_x's_y'" },
          { type: 'choice', itemId: 'da09-r042-correlation-scale-denominator' },
        ],
      },
      {
        id: 'da09-03-statistics-reminder', type: 'paragraph', derivationId: 'da09-03-denominator-preparation', parts: [
          { type: 'text', text: "分散は偏差の二乗の平均、共分散は同じ組の偏差の積の平均です。相関係数では、共分散を二つの標準偏差の積で割ります。" },
        ],
      },
      {
        id: 'ask-da09-03', type: 'paragraph', parts: [
          { type: 'text', text: "横の値の分散、共分散、相関係数はどう変わりますか？" },
          { type: 'choice', itemId: 'da09-03' },
        ],
      },
      {
        id: 'da09-03-deviation-square', type: 'formula', derivationId: 'da09-03-calculation', parts: [
          { type: 'math', latex: "(2d_x)^2=4d_x^2" },
        ],
      },
      {
        id: 'da09-03-deviation-product', type: 'formula', derivationId: 'da09-03-calculation', parts: [
          { type: 'math', latex: "(2d_x)d_y=2d_xd_y" },
        ],
      },
      {
        id: 'da09-03-dispersion', type: 'paragraph', derivationId: 'da09-03-calculation', parts: [
          { type: 'text', text: "各組で共通の倍率は、平均の外に出せます。元の共分散を " },
          { type: 'math', latex: "s_{xy}" },
          { type: 'text', text: " とします。" },
        ],
      },
      {
        id: 'da09-03-scaled-statistics', type: 'formula', derivationId: 'da09-03-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [2], relation: '=', right: [3] },
          { left: [4], relation: '=', right: [5] },
          { left: [], relation: '=', right: [6], continuation: true },
          { left: [7], relation: '=', right: [8] },
        ], parts: [
          { type: 'math', latex: "(s_x')^2" },
          { type: 'math', latex: "4s_x^2" },
          { type: 'math', latex: "s_{xy}'" },
          { type: 'math', latex: "2s_{xy}" },
          { type: 'math', latex: "s_x'" },
          { type: 'math', latex: "\\sqrt{4s_x^2}" },
          { type: 'math', latex: "2s_x" },
          { type: 'math', latex: "s_y'" },
          { type: 'math', latex: "s_y" },
        ],
      },
      {
        id: 'da09-03-correlation-intro', type: 'paragraph', derivationId: 'da09-03-calculation', parts: [
          { type: 'text', text: "このデータでは両方の標準偏差が正なので、相関係数の分母が0になりません。元の相関係数を " },
          { type: 'math', latex: "r" },
          { type: 'text', text: "、変換後の相関係数を " },
          { type: 'math', latex: "r^\\prime" },
          { type: 'text', text: " とします。" },
        ],
      },
      {
        id: 'da09-03-correlation', type: 'formula', derivationId: 'da09-03-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
          { left: [], relation: '=', right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "r'" },
          { type: 'math', latex: "\\frac{2s_{xy}}{(2s_x)s_y}" },
          { type: 'math', latex: "\\frac{s_{xy}}{s_xs_y}" },
          { type: 'math', latex: "r" },
        ],
      },
      {
        id: 'da09-03-result', type: 'paragraph', derivationId: 'da09-03-calculation', parts: [
          { type: 'text', text: "分子と分母に共通の2が消え、相関係数は同じです。" },
        ],
      },
      { id: 'linear-transform', type: 'figure', figureId: 'linear-transform' },
      { id: 'spreadsheet', type: 'heading', text: "同じ行を一組として扱う" },
      {
        id: 'spreadsheet-start', type: 'paragraph', parts: [
          { type: 'text', text: "表で一行が一つの観測を表します。元の行A・B・Cには、それぞれxとyが記録されています。" },
        ],
      },
      { id: 'rows-before', type: 'figure', figureId: 'rows-before' },
      {
        id: 'ask-da09-04', type: 'paragraph', parts: [
          { type: 'text', text: "表でxを大きさ順に並べ替えながら、もとの組を保つにはどうしますか？" },
          { type: 'choice', itemId: 'da09-04' },
        ],
      },
      {
        id: 'explain-da09-04', type: 'paragraph', parts: [
          { type: 'text', text: "行をまとめて並べ替えると、同じxとyの組が保たれます。その組に対して相関係数を使います。" },
        ],
      },
      { id: 'rows-sorted', type: 'figure', figureId: 'rows-sorted' },
      { id: 'spreadsheet-reference', type: 'heading', text: "表計算の参考" },
      {
        id: 'spreadsheet-columns', type: 'paragraph', parts: [
          { type: 'text', text: "xがB2:B4、yがC2:C4に入っているとします。xの平均は AVERAGE(B2:B4)、分散は VAR.P(B2:B4)、標準偏差は STDEV.P(B2:B4) で求めます。" },
        ],
      },
      {
        id: 'spreadsheet-correlation', type: 'paragraph', parts: [
          { type: 'text', text: "相関係数は CORREL(B2:B4,C2:C4) で求めます。xとyの範囲は、同じ観測が同じ行になるように指定します。" },
        ],
      },
    ],
    items: [
      {
        id: 'da09-01', label: "分散を表す式を選ぶ",
        prompt: "得点が2、4、aで、分散が8/3になる式はどれですか？", answer: "(2²＋4²＋a²)/3−((2＋4＋a)/3)²＝8/3", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: [
          "(2²＋4²＋a²)/3−((2＋4＋a)/3)²＝8/3",
          "(2²＋4²＋a²)/3＝8/3",
          "((2＋4＋a)/3)²＝8/3",
        ],
        wrongChoiceHints: {
          "(2²＋4²＋a²)/3＝8/3": "各得点を二乗した後、平均の二乗も使います。",
          "((2＋4＋a)/3)²＝8/3": "この式が表すのは得点の平均の二乗です。",
        },
        hints: ["得点の二乗の平均から、得点の平均の二乗を引きましょう。"],
      },
      {
        id: 'da09-r021-linear-term', label: "かっこ全体を引くときの一次の項を選ぶ",
        prompt: "後ろのかっこ全体を引くと、かっこの中の12aは何になりますか？", answer: '-12a', answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ['-12a', '+12a', '0'],
        wrongChoiceHints: {
          '+12a': "かっこの前の負号を、かっこの中の各項にかけます。",
          '0': "前の3(20+a²)にaの一次の項があるか確かめましょう。",
        },
        hints: ["前の式の各項と、後ろのかっこの各項を分けて見ましょう。"],
      },
      {
        id: 'da09-02', label: "候補をもとの条件で確かめる",
        prompt: "候補は0と6です。得点が4より大きいという条件を満たす候補はどれですか？", answer: "6", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'medium',
        choices: [
          "6",
          "0",
          "0と6の両方",
        ],
        wrongChoiceHints: {
          "0": "候補の0を条件に当てはめます。0は4より大きいですか？",
          "0と6の両方": "方程式を満たすことと、4より大きいことを分けて確かめましょう。",
        },
        hints: ["0と6を一つずつ4と比べましょう。"],
      },
      {
        id: 'da09-r042-transformed-x-deviation', label: "変更後の横の偏差を表す",
        prompt: "変更後の横の偏差を表す式はどれですか？", answer: "(2x+5)-9", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["(2x+5)-9", "(2x+5)-2", "9-(2x+5)"],
        wrongChoiceHints: {
          "(2x+5)-2": "2は元の横の平均です。変換した三つの平均を見ましょう。",
          "9-(2x+5)": "偏差は記録から平均を引きます。引く順番を確認しましょう。",
        },
        hints: ["変換した横の値と、その三つの平均を使います。"],
      },
      {
        id: 'da09-r042-correlation-scale-denominator', label: "変更後の標準偏差の積を表す",
        prompt: "新しい標準偏差の積を、元の横と縦の標準偏差で表すとどれですか？",
        answer: "(2s_x)s_y", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["(2s_x)s_y", "(4s_x)s_y", "s_xs_y"],
        wrongChoiceHints: {
          "(4s_x)s_y": "分散の4倍をそのまま使う前に、平方根を取ります。",
          "s_xs_y": "横の値には、2倍してから5を足しています。二つの操作のうち、平均との差の大きさを変えるのはどちらですか？",
        },
        hints: ["標準偏差は分散の平方根です。横と縦で変えた値を確かめましょう。"],
      },
      {
        id: 'da09-03', label: "変換後の分散・共分散・相関係数を比べる",
        prompt: "元の3組(1,1)、(2,3)、(3,2)のxを2x＋5に換えます。xの分散・共分散・相関係数はどう変わりますか？", answer: "xの分散は4倍、共分散は2倍、相関係数は同じ", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "xの分散は4倍、共分散は2倍、相関係数は同じ",
          "xの分散も共分散も2倍、相関係数は同じ",
          "xの分散は4倍、共分散も4倍、相関係数は同じ",
          "xの分散は4倍、共分散は2倍、相関係数も2倍",
        ],
        wrongChoiceHints: {
          "xの分散も共分散も2倍、相関係数は同じ": "xの分散では偏差を二乗します。",
          "xの分散は4倍、共分散も4倍、相関係数は同じ": "yの偏差には何倍を掛けていますか。",
          "xの分散は4倍、共分散は2倍、相関係数も2倍": "相関係数の分母にあるxの標準偏差も変わります。",
        },
        hints: ["xの偏差が2倍になることを、分散、共分散、係数の式に一つずつ入れましょう。"],
      },
      {
        id: 'da09-04', label: "組を保つ並べ替えを選ぶ",
        prompt: "表でxを大きさ順に並べ替えながら、もとの組を保つにはどうしますか？", answer: "行全体を選び、xを基準に行ごと並べ替える", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "行全体を選び、xを基準に行ごと並べ替える",
          "x列だけを並べ替える",
          "x列とy列をそれぞれ並べ替える",
          "並べ替えた後で相関係数を元の値に書き換える",
        ],
        wrongChoiceHints: {
          "x列だけを並べ替える": "xが別の行のyと組になる場合を考えましょう。",
          "x列とy列をそれぞれ並べ替える": "二列を別々に動かすと、同じ組はどうなるでしょうか。",
          "並べ替えた後で相関係数を元の値に書き換える": "計算結果より先に、生徒や観測ごとの対応を保つ必要があります。",
        },
        hints: ["一つの観測のxとyを同じ行のまま動かします。"],
      },
    ],
  }],
}

export const [mathDataAnalysisDa09Unit] = validateTextbookUnits([rawDa09Unit])
