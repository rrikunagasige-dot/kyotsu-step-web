import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa12Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da12',
  revision: 3,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA12',
    orderInChapter: 12,
    sourcePages: [196,197],
  },
  title: "散らばりの指標を選ぶ",
  source: {
    type: 'reference',
    label: "啓林館版 深進数学Ⅰ 探究12 散らばりの指標",
    rightsNote: "教科書p.196–197、準拠ガイドp.231–234を参照。事例、設問と図表は新規制作。",
  },
  objectives: [
    "同じデータについて基準からの距離の平均を比べる",
    "距離を二乗すると基準の比較が変わることを確かめる",
    "中央付近を説明する目的に合う指標を選ぶ",
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'points-and-center',
        src: '/assets/math/textbook/data-analysis/da12/points-and-center.svg',
        alt: "0から8までの数直線。1に点が二つ、7に点が一つ。平均の3に縦の破線。",
        overlays: [],
      },
      {
        id: 'distance-from-three',
        src: '/assets/math/textbook/data-analysis/da12/distance-from-three.svg',
        alt: "平均3から、1にある各点までは2、7にある点までは4。距離は2、2、4で、平均は8/3。",
        overlays: [],
      },
      {
        id: 'distance-from-one',
        src: '/assets/math/textbook/data-analysis/da12/distance-from-one.svg',
        alt: "基準1から、1にある各点までは0、7にある点までは6。距離は0、0、6で、平均は2。基準3での平均8/3より小さい。",
        overlays: [],
      },
      {
        id: 'mean-comparison',
        src: '/assets/math/textbook/data-analysis/da12/mean-comparison.svg',
        alt: "基準3と1を比較した表。距離の平均は8/3と2。距離を二乗した値は基準3で4、4、16、基準1で0、0、36。その平均は8と12。",
        overlays: [],
      },
    ],
    readingFlow: [
      { id: 'measuring-distance', type: 'heading', text: "例題9　距離を平均する", exampleFrameId: 'da12-example-mean-distance' },
      {
        id: 'data-intro', type: 'paragraph', exampleFrameId: 'da12-example-mean-distance', parts: [
          { type: 'text', text: "三つの値は1、1、7です。数直線では、1の位置に点が二つあります。" },
        ],
      },
      {
        id: 'points-and-center', type: 'figure', figureId: 'points-and-center', hideAfterItemId: 'da12-01',
        exampleFrameId: 'da12-example-mean-distance',
      },
      {
        id: 'da12-01-mean', type: 'formula', exampleFrameId: 'da12-example-mean-distance', derivationId: 'da12-01-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{1+1+7}{3}\\\\&=\\frac93\\\\&=3\\end{aligned}" },
        ],
      },
      {
        id: 'da12-01-distance-rule', type: 'paragraph', exampleFrameId: 'da12-example-mean-distance', derivationId: 'da12-01-calculation', parts: [
          { type: 'text', text: "平均の3を基準にします。3からの距離は、3との差の絶対値で表します。" },
        ],
      },
      {
        id: 'da12-01-first-distance', type: 'formula', exampleFrameId: 'da12-example-mean-distance', derivationId: 'da12-01-calculation', parts: [
          { type: 'math', latex: "\\lvert1-3\\rvert=" },
          { type: 'choice', itemId: 'da12-r012-distance-from-one' },
        ],
      },
      {
        id: 'explain-da12-r012-distance-from-one', type: 'paragraph', exampleFrameId: 'da12-example-mean-distance', derivationId: 'da12-01-calculation', parts: [
          { type: 'text', text: "点1は二つあるので、距離2を二回使います。点7までの距離も求めます。" },
        ],
      },
      {
        id: 'da12-01-distance-from-seven', type: 'formula', exampleFrameId: 'da12-example-mean-distance', derivationId: 'da12-01-calculation', parts: [
          { type: 'math', latex: "\\lvert7-3\\rvert=4" },
        ],
      },
      {
        id: 'da12-01-average-setup', type: 'formula', exampleFrameId: 'da12-example-mean-distance', derivationId: 'da12-01-calculation', parts: [
          { type: 'math', latex: "\\dfrac{2+2+4}{3}" },
        ],
      },
      {
        id: 'ask-da12-01', type: 'paragraph', exampleFrameId: 'da12-example-mean-distance', derivationId: 'da12-01-calculation', parts: [
          { type: 'text', text: "1、1、7の平均は3です。3からの距離の平均はいくつですか？" },
          { type: 'choice', itemId: 'da12-01' },
        ],
      },
      {
        id: 'explain-da12-01', type: 'paragraph', exampleFrameId: 'da12-example-mean-distance', derivationId: 'da12-01-calculation', parts: [
          { type: 'text', text: "基準3との差の絶対値を取ります。" },
        ],
      },
      {
        id: 'da12-01-distances', type: 'formula', exampleFrameId: 'da12-example-mean-distance', derivationId: 'da12-01-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}|1-3|&=2\\\\|1-3|&=2\\\\|7-3|&=4\\end{aligned}" },
        ],
      },
      {
        id: 'da12-01-average', type: 'formula', exampleFrameId: 'da12-example-mean-distance', derivationId: 'da12-01-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{2+2+4}{3}\\\\&=\\frac83\\end{aligned}" },
        ],
      },
      {
        id: 'da12-01-result', type: 'paragraph', exampleFrameId: 'da12-example-mean-distance', derivationId: 'da12-01-calculation', parts: [
          { type: 'text', text: "平均からの距離を三つの値で平均したので、これは絶対偏差の平均です。" },
        ],
      },
      { id: 'distance-from-three', type: 'figure', exampleFrameId: 'da12-example-mean-distance', figureId: 'distance-from-three' },
      {
        id: 'da12-02-distance-intro', type: 'paragraph', derivationId: 'da12-02-calculation', parts: [
          { type: 'text', text: "基準を1に替えます。三つの記録は1、1、7です。各値から基準1を引き、絶対値を取ります。値1の記録は二件なので、その距離も二件分を数えます。" },
        ],
      },
      {
        id: 'da12-02-distance-mean', type: 'paragraph', derivationId: 'da12-02-calculation', parts: [
          { type: 'text', text: "基準1からの距離の平均を" },
          { type: 'math', latex: "D_1" },
          { type: 'text', text: "とします。3件の距離を足して3で割ります。" },
        ],
      },
      {
        id: 'da12-02-distance-setup', type: 'formula', derivationId: 'da12-02-calculation', parts: [
          { type: 'math', latex: "D_1=\\frac{|1-1|+|1-1|+|7-1|}{3}" },
        ],
      },
      {
        id: 'ask-da12-02', type: 'paragraph', parts: [
          { type: 'text', text: "基準を1に移すと、1からの距離の平均はいくつですか？" },
          { type: 'choice', itemId: 'da12-02' },
        ],
      },
      {
        id: 'explain-da12-02', type: 'paragraph', derivationId: 'da12-02-calculation', parts: [
          { type: 'text', text: "値1の二件はいずれも基準と同じで、値7は基準より6大きいので、距離は0、0、6です。" },
        ],
      },
      {
        id: 'da12-02-distances', type: 'formula', derivationId: 'da12-02-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}|1-1|&=0\\\\|7-1|&=6\\end{aligned}" },
        ],
      },
      {
        id: 'da12-02-average', type: 'formula', derivationId: 'da12-02-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}D_1&=\\frac{0+0+6}{3}\\\\&=\\frac63\\\\&=2\\end{aligned}" },
        ],
      },
      {
        id: 'da12-02-compare', type: 'formula', derivationId: 'da12-02-calculation', parts: [
          { type: 'math', latex: "2<\\frac83" },
        ],
      },
      {
        id: 'da12-02-result', type: 'paragraph', derivationId: 'da12-02-calculation', parts: [
          { type: 'text', text: "この例では、絶対値で測った距離の平均は基準1のほうが小さくなります。" },
        ],
      },
      { id: 'distance-from-one', type: 'figure', figureId: 'distance-from-one' },
      { id: 'squared-distance', type: 'heading', text: "例題10　距離を二乗する", exampleFrameId: 'da12-example-squared-distance' },
      {
        id: 'da12-03-distance-three', type: 'paragraph', exampleFrameId: 'da12-example-squared-distance', parts: [
          { type: 'text', text: "基準3からの距離は2、2、4。" },
        ],
      },
      {
        id: 'da12-03-distance-one', type: 'paragraph', exampleFrameId: 'da12-example-squared-distance', parts: [
          { type: 'text', text: "基準1からの距離は0、0、6。" },
        ],
      },
      {
        id: 'da12-03-square-rule', type: 'paragraph', exampleFrameId: 'da12-example-squared-distance', parts: [
          { type: 'text', text: "基準1から値7までの距離は6です。この距離を二乗するといくつですか？" },
        ],
      },
      {
        id: 'da12-03-first-square', type: 'formula', exampleFrameId: 'da12-example-squared-distance', derivationId: 'da12-03-calculation', parts: [
          { type: 'math', latex: "6^2=" },
          { type: 'choice', itemId: 'da12-r012-six-squared' },
        ],
      },
      {
        id: 'explain-da12-r012-six-squared', type: 'paragraph', exampleFrameId: 'da12-example-squared-distance', derivationId: 'da12-03-calculation', parts: [
          { type: 'text', text: "基準3からの各距離を二乗した値の平均を" },
          { type: 'math', latex: "M_3" },
          { type: 'text', text: "、基準1からの各距離を二乗した値の平均を" },
          { type: 'math', latex: "M_1" },
          { type: 'text', text: "とします。" },
        ],
      },
      {
        id: 'ask-da12-r035-squared-sum', type: 'paragraph', exampleFrameId: 'da12-example-squared-distance', derivationId: 'da12-03-calculation', parts: [
          { type: 'text', text: "基準3からの距離を一つずつ二乗してから足すと、分子はどの式になりますか？" },
          { type: 'choice', itemId: 'da12-r035-squared-sum' },
        ],
      },
      {
        id: 'explain-da12-r035-squared-sum', type: 'paragraph', exampleFrameId: 'da12-example-squared-distance', derivationId: 'da12-03-calculation', parts: [
          { type: 'text', text: "基準3では、二乗した距離の和を記録の件数3で割ります。" },
        ],
      },
      {
        id: 'da12-03-base-three-setup', type: 'formula', exampleFrameId: 'da12-example-squared-distance', derivationId: 'da12-03-calculation', parts: [
          { type: 'math', latex: "M_3=\\dfrac{2^2+2^2+4^2}{3}" },
        ],
      },
      {
        id: 'da12-03-base-one-setup-intro', type: 'paragraph', exampleFrameId: 'da12-example-squared-distance', derivationId: 'da12-03-calculation', parts: [
          { type: 'text', text: "基準1でも同じ三つの記録を使うので、分母は3です。" },
        ],
      },
      {
        id: 'da12-03-base-one-setup', type: 'formula', exampleFrameId: 'da12-example-squared-distance', derivationId: 'da12-03-calculation', parts: [
          { type: 'math', latex: "M_1=\\dfrac{0^2+0^2+6^2}{3}" },
        ],
      },
      {
        id: 'ask-da12-03', type: 'paragraph', exampleFrameId: 'da12-example-squared-distance', derivationId: 'da12-03-calculation', parts: [
          { type: 'text', text: "基準からの距離を二乗して平均すると、基準3と基準1ではどちらが小さいですか？" },
          { type: 'choice', itemId: 'da12-03' },
        ],
      },
      {
        id: 'explain-da12-03', type: 'paragraph', exampleFrameId: 'da12-example-squared-distance', derivationId: 'da12-03-calculation', parts: [
          { type: 'text', text: "基準3の場合は、距離2、2、4を先に二乗してから平均します。" },
        ],
      },
      {
        id: 'da12-03-base-three', type: 'formula', exampleFrameId: 'da12-example-squared-distance', derivationId: 'da12-03-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}M_3&=\\frac{2^2+2^2+4^2}{3}\\\\&=\\frac{4+4+16}{3}\\\\&=8\\end{aligned}" },
        ],
      },
      {
        id: 'da12-03-base-one-intro', type: 'paragraph', exampleFrameId: 'da12-example-squared-distance', derivationId: 'da12-03-calculation', parts: [
          { type: 'text', text: "基準1の場合の距離0、0、6も、同じ手順で計算します。" },
        ],
      },
      {
        id: 'da12-03-base-one', type: 'formula', exampleFrameId: 'da12-example-squared-distance', derivationId: 'da12-03-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}M_1&=\\frac{0^2+0^2+6^2}{3}\\\\&=\\frac{0+0+36}{3}\\\\&=12\\end{aligned}" },
        ],
      },
      {
        id: 'da12-03-compare', type: 'formula', exampleFrameId: 'da12-example-squared-distance', derivationId: 'da12-03-calculation', parts: [
          { type: 'math', latex: "M_3<M_1" },
        ],
      },
      {
        id: 'da12-03-result', type: 'paragraph', exampleFrameId: 'da12-example-squared-distance', derivationId: 'da12-03-calculation', parts: [
          { type: 'text', text: "二乗した距離の平均は基準3のほうが小さく、絶対値で測った距離の平均は基準1のほうが小さくなりました。距離の測り方に応じて、適した基準が変わります。" },
        ],
      },
      { id: 'mean-comparison', type: 'figure', exampleFrameId: 'da12-example-squared-distance', figureId: 'mean-comparison' },
      { id: 'choose-measure', type: 'heading', text: "知りたいことに合わせて指標を選ぶ" },
      {
        id: 'ask-da12-04', type: 'paragraph', parts: [
          { type: 'text', text: "少数の大きな値があるデータで、中央付近の位置と広がりを伝えるには、どの組が適切ですか？" },
          { type: 'choice', itemId: 'da12-04' },
        ],
      },
      {
        id: 'explain-da12-04', type: 'paragraph', parts: [
          { type: 'text', text: "中央値は真ん中の位置を、四分位範囲は中央の半分の広がりを表します。全件の値を使って平均からの散らばりを比較する問いなら、平均と標準偏差を使います。" },
        ],
      },
    ],
    items: [
      {
        id: 'da12-r012-distance-from-one', label: "数直線で基準3までの距離を読む",
        prompt: "点1から基準3までの距離はいくつですか？", answer: "2", answerType: 'number',
        purpose: 'representation-link', scaffoldLevel: 'medium',
        choices: ["2", "−2", "3"],
        wrongChoiceHints: {
          "−2": "差は−2です。数直線で1から3まで何目盛りあるか見ましょう。",
          "3": "3は基準の位置です。点1と基準3の間を数えましょう。",
        },
        hints: ["1から3まで、目盛りの間を一つずつ数えましょう。"],
      },
      {
        id: 'da12-01', label: "平均からの距離を平均する",
        prompt: "1、1、7の平均は3です。3からの距離の平均はいくつですか？", answer: "8/3", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'strong',
        choices: [
          "8/3",
          "0",
        ],
        wrongChoiceHints: {
          "0": "3より左にある点も、3から離れた距離を持ちます。",
        },
        hints: ["数直線で、基準3から各点までの長さを一つずつ読みます。"],
      },
      {
        id: 'da12-02', label: "基準を換えた距離を比べる",
        prompt: "基準を1に移すと、1からの距離の平均はいくつですか？", answer: "2", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'medium',
        choices: [
          "2",
          "6",
          "0",
        ],
        wrongChoiceHints: {
          "6": "6は三つの距離を足した値です。データはいくつありますか。",
          "0": "7は1からどれだけ離れているでしょうか。",
        },
        hints: ["1から1、1、7までの距離を足し、3で割りましょう。"],
      },
      {
        id: 'da12-r012-six-squared', label: "距離を二乗する",
        prompt: "基準1から値7までの距離は6です。この距離を二乗するといくつですか？", answer: "36", answerType: 'number',
        purpose: 'representation-link', scaffoldLevel: 'medium',
        choices: ["36", "6", "12"],
        wrongChoiceHints: {
          "6": "6は二乗する前の距離です。同じ6を二つ掛けましょう。",
          "12": "二乗は同じ数を二つ掛けます。6に掛ける数を確認しましょう。",
        },
        hints: ["6の二乗を、6と6の積で考えましょう。"],
      },
      {
        id: 'da12-r035-squared-sum', label: "二乗した距離の和を選ぶ",
        prompt: "基準3からの距離を一つずつ二乗してから足すと、分子はどの式になりますか？", answer: "2^2+2^2+4^2", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["2^2+2^2+4^2", "(2+2+4)^2", "2+2+4"],
        wrongChoiceHints: {
          "(2+2+4)^2": "足し算の前に、距離を一つずつ二乗します。",
          "2+2+4": "これは距離の和です。二乗した距離の和を作りましょう。",
        },
        hints: ["三つの距離に、それぞれ同じ操作をします。"],
      },
      {
        id: 'da12-03', label: "距離の二乗の平均を比べる",
        prompt: "基準からの距離を二乗して平均すると、基準3と基準1ではどちらが小さいですか？", answer: "基準3の方が小さい", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "基準3の方が小さい",
          "基準1の方が小さい",
          "二つとも同じ",
          "どちらも計算できない",
        ],
        wrongChoiceHints: {
          "基準1の方が小さい": "今回は、足す前に距離を一つずつ二乗します。",
          "二つとも同じ": "それぞれ三つの距離を二乗して足し、その合計を比べましょう。どちらも3で割ります。",
          "どちらも計算できない": "どちらの基準からも、三つの距離が分かります。",
        },
        hints: ["3からの距離2、2、4と、1からの距離0、0、6をそれぞれ二乗して平均しましょう。"],
      },
      {
        id: 'da12-04', label: "中央付近を表す指標を選ぶ",
        prompt: "少数の大きな値があるデータで、中央付近の位置と広がりを伝えるには、どの組が適切ですか？", answer: "中央値と四分位範囲", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "中央値と四分位範囲",
          "最小値と最大値",
          "平均と標準偏差",
          "平均と最大値",
        ],
        wrongChoiceHints: {
          "最小値と最大値": "両端の値は中央付近の広がりを表しますか。",
          "平均と標準偏差": "大きな値が少数加わると、平均との差とその二乗はどう変わりますか。",
          "平均と最大値": "最大値は中央の位置と広がりのどちらを表しますか。",
        },
        hints: ["並べたときの真ん中と、真ん中付近の半分を含む範囲を考えましょう。"],
      },
    ],
  }],
}

export const [mathDataAnalysisDa12Unit] = validateTextbookUnits([rawDa12Unit])
