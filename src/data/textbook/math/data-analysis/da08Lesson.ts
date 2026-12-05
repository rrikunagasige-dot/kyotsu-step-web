import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa08Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da08',
  revision: 2,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA08',
    orderInChapter: 8,
    sourcePages: [158, 159],
  },
  title: '仮説検定の考え方',
  source: {
    type: 'reference',
    label: '啓林館版 深進数学Ⅰ 第5章 第1節 仮説検定の考え方',
    rightsNote: '準拠ガイド p.183–184 を参照。事例、本文、設問、図表は新規制作。',
  },
  objectives: [
    '結果を見る前に、仮定と判定基準を決める',
    '観測した結果以上の結果が出る確率を数え、棄却と判断保留を使い分ける',
    '片側の割り付けを考え、達成割合の差を比べる',
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'four-tosses',
        src: '/assets/math/textbook/data-analysis/da08/four-tosses.svg',
        alt: "4回の樹形図と16通りの一覧。各回に表と裏の枝があり、4回とも表の1通りを強調。",
        overlays: [],
      },
      {
        id: 'coin-comparison',
        src: '/assets/math/textbook/data-analysis/da08/coin-comparison.svg',
        alt: "別々に計画した二つの実験。4回すべて表は1/16、6.25%で保留。5回すべて表は1/32、3.125%で棄却。",
        overlays: [],
      },
      {
        id: 'card-counts',
        src: '/assets/math/textbook/data-analysis/da08/card-counts.svg',
        alt: "達成人数はカードあり4人中4人、カードなし4人中0人。",
        overlays: [],
      },
      {
        id: 'card-rates',
        src: '/assets/math/textbook/data-analysis/da08/card-rates.svg',
        alt: "カードあり4人中4人で100%、カードなし4人中0人で0%。差は100パーセントポイント。",
        overlays: [],
      },
      {
        id: 'allocation-example',
        src: '/assets/math/textbook/data-analysis/da08/allocation-example.svg',
        alt: "8人から4人を順に選ぶ8×7×6×5通りを、同じ4人の並べ方4×3×2×1通りで割ると70通り。一例はカードありA・B・E・F、カードなしC・D・G・H。AからDは達成、EからHは未達。",
        overlays: [],
      },
      {
        id: 'allocation-result',
        src: '/assets/math/textbook/data-analysis/da08/allocation-result.svg',
        alt: "70通りのうち、達成したA・B・C・Dがすべてカードありに入る割り付けは1通り。1/70は約1.43%で、片側5%の基準なら棄却。",
        overlays: [],
      },
    ],
    readingFlow: [
      { id: 'coin-model', type: 'heading', text: "硬貨を投げる前に決める" },
      {
        id: 'coin-intro', type: 'paragraph', parts: [
          { type: 'text', text: "この硬貨は表が出やすいでしょうか。同じ硬貨を4回投げ、表が多く出る方向を調べます。まず比較の出発点になる仮定を選びましょう。" },
        ],
      },
      {
        id: 'ask-da08-01', type: 'paragraph', parts: [
          { type: 'text', text: "最初に置く仮定はどれですか？" },
          { type: 'choice', itemId: 'da08-01' },
        ],
      },
      {
        id: 'explain-da08-01', type: 'paragraph', parts: [
          { type: 'text', text: "まず公平な硬貨を仮定します。この検討する最初の仮定を" },
          { type: 'term', text: "帰無仮説" },
          { type: 'text', text: "といいます。" },
        ],
      },
      {
        id: 'ask-da08-02', type: 'paragraph', parts: [
          { type: 'text', text: "試す前に、どの時点で判断基準を決めますか？" },
          { type: 'choice', itemId: 'da08-02' },
        ],
      },
      {
        id: 'explain-da08-02', type: 'paragraph', parts: [
          { type: 'text', text: "ここでは『表が観測結果以上に多い確率が公平・独立のもとで5%以下』を事前の基準にします。" },
        ],
      },
      { id: 'coin-results', type: 'heading', text: "起きた結果を基準と比べる" },
      {
        id: 'da08-example-four-tosses-heading', type: 'heading', exampleFrameId: 'da08-example-four-tosses',
        text: "例題7　4回とも表になる確率",
      },
      {
        id: 'da08-example-four-tosses-prompt', type: 'paragraph', exampleFrameId: 'da08-example-four-tosses', parts: [
          { type: 'text', text: "硬貨を4回投げたところ、すべて表でした。表がこれ以上多い結果はないので、公平・独立なら4回とも表になる確率を求めます。" },
        ],
      },
      {
        id: 'da08-03-model', type: 'paragraph', derivationId: 'da08-03-calculation', parts: [
          { type: 'text', text: "公平と仮定するので、各回で表が出る確率は " },
          { type: 'math', latex: "\\frac12" },
          { type: 'text', text: " です。独立なので、それまでの結果がどうであっても、次の回で表が出る確率は同じです。4回とも表になる確率は、各回の表の確率を掛け合わせて求めます。" },
        ],
      },
      {
        id: 'da08-03-product', type: 'formula', derivationId: 'da08-03-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac12\\cdot\\frac12\\cdot\\frac12\\cdot\\frac12\\\\&=\\left(\\frac12\\right)^k\\end{aligned}" },
        ],
      },
      {
        id: 'da08-03-exponent-prompt', type: 'paragraph', derivationId: 'da08-03-calculation', parts: [
          { type: 'text', text: "同じ " },
          { type: 'math', latex: "\\frac12" },
          { type: 'text', text: " を何個掛け合わせたかを指数 " },
          { type: 'math', latex: "k" },
          { type: 'text', text: " で表します。指数はいくつですか？" },
        ],
      },
      {
        id: 'da08-03-exponent-hole', type: 'formula', derivationId: 'da08-03-calculation', parts: [
          { type: 'math', latex: "k=" },
          { type: 'choice', itemId: 'da08-r008-coin-exponent' },
        ],
      },
      {
        id: 'explain-da08-r008-coin-exponent', type: 'paragraph', derivationId: 'da08-03-calculation', parts: [
          { type: 'text', text: "2分の1を4個掛け合わせるので " },
          { type: 'math', latex: "\\left(\\frac12\\right)^4" },
          { type: 'text', text: " です。" },
        ],
      },
      {
        id: 'ask-da08-03', type: 'paragraph', derivationId: 'da08-03-calculation', parts: [
          { type: 'text', text: "公平・独立なら、4回とも表になる確率はいくらですか？" },
          { type: 'choice', itemId: 'da08-03' },
        ],
      },
      {
        id: 'explain-da08-03', type: 'paragraph', derivationId: 'da08-03-calculation', parts: [
          { type: 'text', text: "2分の1の4乗を計算し、百分率で表します。" },
        ],
      },
      {
        id: 'da08-03-four-probability', type: 'formula', derivationId: 'da08-03-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}\\left(\\frac12\\right)^4&=\\frac1{16}\\\\&=0.0625\\\\&=6.25\\%\\end{aligned}" },
        ],
      },
      {
        id: 'da08-03-result', type: 'paragraph', derivationId: 'da08-03-calculation', parts: [
          { type: 'text', text: "樹形図では、同じ確率の16通りのうち、すべて表になるのは1通りです。" },
        ],
      },
      { id: 'four-tosses', type: 'figure', figureId: 'four-tosses' },
      {
        id: 'ask-da08-04', type: 'paragraph', parts: [
          { type: 'text', text: "6.25%を5%の基準と比べて、どんな判断をしますか？" },
          { type: 'choice', itemId: 'da08-04' },
        ],
      },
      {
        id: 'da08-04-threshold', type: 'formula', derivationId: 'da08-04-calculation', parts: [
          { type: 'math', latex: "6.25\\%>5\\%" },
        ],
      },
      {
        id: 'explain-da08-04', type: 'paragraph', derivationId: 'da08-04-calculation', parts: [
          { type: 'text', text: "起こる確率が事前に決めた5%より大きいので、ここでは帰無仮説を棄却せず、判断を保留します。" },
        ],
      },
      {
        id: 'separate-coin-plan', type: 'paragraph', parts: [
          { type: 'text', text: "次は、はじめから5回投げると決めておいた別の実験です。片側とは、ここでは表が多い方向だけを見るという意味です。" },
        ],
      },
      {
        id: 'ask-da08-05', type: 'paragraph', parts: [
          { type: 'text', text: "別に計画して最初から5回投げ、すべて表でした。同じ片側5%基準ならどちらですか？" },
          { type: 'choice', itemId: 'da08-05' },
        ],
      },
      {
        id: 'explain-da08-05', type: 'paragraph', derivationId: 'da08-05-calculation', parts: [
          { type: 'text', text: "別に計画した実験では、各回の1/2を五回分掛けます。" },
        ],
      },
      {
        id: 'da08-05-probability', type: 'formula', derivationId: 'da08-05-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\left(\\frac12\\right)^5\\\\&=\\frac1{32}\\\\&=0.03125\\\\&=3.125\\%\\end{aligned}" },
        ],
      },
      {
        id: 'da08-05-threshold', type: 'formula', derivationId: 'da08-05-calculation', parts: [
          { type: 'math', latex: "3.125\\%\\leq5\\%" },
        ],
      },
      {
        id: 'da08-05-result', type: 'paragraph', derivationId: 'da08-05-calculation', parts: [
          { type: 'text', text: "事前の基準に従って帰無仮説を棄却します。公平・独立と仮定したときの起こりにくさを使う判断です。背理法で使う論理的な矛盾は、この例では起きていません。" },
        ],
      },
      { id: 'coin-comparison', type: 'figure', figureId: 'coin-comparison' },
      { id: 'card-plan', type: 'heading', text: "補助カードの効果を考える" },
      {
        id: 'card-intro', type: 'paragraph', parts: [
          { type: 'text', text: "8人をくじで4人ずつ二組に分け、一方に補助カードを配ります。同じ課題と時間で取り組み、決めた目標を達成したかどうかを記録する架空の実験です。" },
        ],
      },
      {
        id: 'card-rule', type: 'paragraph', parts: [
          { type: 'text', text: "カードの有無は各人の達成結果に影響しない、と仮定します。カードありの達成割合が大きい方向を見ると決めます。この仮定のもとで、観測結果以上の差が出る確率が5%以下なら棄却します。" },
        ],
      },
      { id: 'card-counts', type: 'figure', figureId: 'card-counts', hideAfterItemId: 'da08-06' },
      {
        id: 'ask-da08-06', type: 'paragraph', parts: [
          { type: 'text', text: "カードあり・なしの達成割合の差はどれですか？" },
          { type: 'choice', itemId: 'da08-06' },
        ],
      },
      {
        id: 'explain-da08-06', type: 'paragraph', derivationId: 'da08-06-calculation', parts: [
          { type: 'text', text: "達成人数はカードありが4人、なしが0人です。どちらも各組の4人で割って百分率に直します。" },
        ],
      },
      {
        id: 'da08-06-rates', type: 'formula', derivationId: 'da08-06-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}\\frac44\\times100&=100\\\\\\frac04\\times100&=0\\end{aligned}" },
        ],
      },
      {
        id: 'da08-06-rate-difference', type: 'formula', derivationId: 'da08-06-calculation', parts: [
          { type: 'math', latex: "100-0=100" },
        ],
      },
      {
        id: 'da08-06-result', type: 'paragraph', derivationId: 'da08-06-calculation', parts: [
          { type: 'text', text: "100%と0%の差は100パーセントポイントです。" },
        ],
      },
      { id: 'card-rates', type: 'figure', figureId: 'card-rates' },
      {
        id: 'fixed-outcomes', type: 'paragraph', derivationId: 'da08-07-preparation', parts: [
          { type: 'text', text: "仮定が成り立つなら、割り付けを変えても各人の達成・未達は同じです。8人から4人を順に選び、同じ4人を選ぶ順番の重複を除きます。" },
        ],
      },
      {
        id: 'da08-07-choose-four', type: 'formula', derivationId: 'da08-07-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{8\\cdot7\\cdot6\\cdot5}{4\\cdot3\\cdot2\\cdot1}\\\\&=\\frac{1680}{24}\\\\&=70\\end{aligned}" },
        ],
      },
      {
        id: 'da08-07-equally-likely', type: 'paragraph', derivationId: 'da08-07-preparation', parts: [
          { type: 'text', text: "くじでは、この70通りはすべて同様に確からしいと考えます。" },
        ],
      },
      { id: 'allocation-example', type: 'figure', figureId: 'allocation-example' },
      {
        id: 'ask-da08-07', type: 'paragraph', parts: [
          { type: 'text', text: "仮説が成り立つとすると、70通りの割り付けのうち、カードありに達成者4人が全員入るのは何通りですか？" },
          { type: 'choice', itemId: 'da08-07' },
        ],
      },
      {
        id: 'explain-da08-07', type: 'paragraph', derivationId: 'da08-07-calculation', parts: [
          { type: 'text', text: "同様に確からしい70通りの割り付けのうち、達成した4人全員がカードありの組に入るのは1通りです。" },
        ],
      },
      {
        id: 'da08-07-probability-intro', type: 'paragraph', derivationId: 'da08-07-calculation', parts: [
          { type: 'text', text: "帰無仮説の下で、カードあり側に観測された差と同じか、それ以上の差が出る確率を" },
          { type: 'math', latex: "p" },
          { type: 'text', text: "とします。" },
        ],
      },
      {
        id: 'da08-07-probability', type: 'formula', derivationId: 'da08-07-calculation', parts: [
          { type: 'math', latex: "p=\\dfrac{1}{70}\\approx1.43\\%" },
        ],
      },
      {
        id: 'da08-07-threshold', type: 'formula', derivationId: 'da08-07-calculation', parts: [
          { type: 'math', latex: "1.43\\%<5\\%" },
        ],
      },
      {
        id: 'da08-07-result', type: 'paragraph', derivationId: 'da08-07-calculation', parts: [
          { type: 'text', text: "確率は約1.43%です。事前に決めた片側5%以下の基準により、この架空の比較では帰無仮説を棄却します。" },
        ],
      },
      { id: 'allocation-result', type: 'figure', figureId: 'allocation-result' },
      {
        id: 'follow-up', type: 'paragraph', parts: [
          { type: 'text', text: "別の集団や課題でも同じような差が出るでしょうか。次の実験で、何をそろえて比べるか考えましょう。" },
        ],
      },
    ],
    items: [
      {
        id: 'da08-01', label: "最初の仮定を選ぶ",
        prompt: "最初に置く仮定はどれですか？", answer: "各回の表の確率は1/2で、互いに独立", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'strong',
        choices: [
          "各回の表の確率は1/2で、互いに独立",
          "表の確率は1",
        ],
        wrongChoiceHints: {
          "表の確率は1": "公平なら裏も出ると考えます。",
        },
        hints: ["表と裏が同じ確率か、各回の結果が次に影響するかを考えましょう。"],
      },
      {
        id: 'da08-02', label: "判断基準を決める時点を選ぶ",
        prompt: "試す前に、どの時点で判断基準を決めますか？", answer: "結果を知る前", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: [
          "結果を知る前",
          "結果を見てから",
        ],
        wrongChoiceHints: {
          "結果を見てから": "結果に合わせて基準を選ぶと、判断がどう変わるでしょうか。",
        },
        hints: ["条件を固定してから硬貨を投げる順序を考えましょう。"],
      },
      {
        id: 'da08-r008-coin-exponent', label: "指数を求める",
        prompt: "指数はいくつですか？", answer: "4", answerType: 'formula',
        purpose: 'representation-link', scaffoldLevel: 'medium',
        choices: ["4", "2", "8"],
        wrongChoiceHints: {
          "2": "表と裏の種類の数ではなく、式に並ぶ「2分の1」の個数を数えましょう。",
          "8": "硬貨を1回投げるごとに、この積に入る表の確率は一つです。積の中を数えましょう。",
        },
        hints: ["1回目から4回目まで、式の「2分の1」を一つずつ対応させましょう。"],
      },
      {
        id: 'da08-03', label: "4回すべて表になる確率を求める",
        prompt: "4回投げると全て表でした。公平・独立なら、この結果以上に表が多い確率はいくらですか？", answer: "1/16", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'medium',
        choices: [
          "1/16",
          "1/4",
          "2/16",
        ],
        wrongChoiceHints: {
          "1/4": "各回で表が出る確率を4回分掛けましょう。",
          "2/16": "今回は表が多い方を調べます。全て裏は含めますか。",
        },
        hints: ["表4回を上回る結果はないので、表4回だけを数えます。"],
      },
      {
        id: 'da08-04', label: "6.25%を基準と比べる",
        prompt: "6.25%を5%の基準と比べて、どんな判断をしますか？", answer: "この基準では棄却せず、判断を保留する", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: [
          "この基準では棄却せず、判断を保留する",
          "棄却する",
          "公平だと証明できた",
        ],
        wrongChoiceHints: {
          "棄却する": "6.25は5以下ですか。",
          "公平だと証明できた": "確率が基準より大きいことと、公平を証明することは同じですか。",
        },
        hints: ["基準を満たすかと、仮定が真だと示すことを区別しましょう。"],
      },
      {
        id: 'da08-05', label: "別の実験の結果を判断する",
        prompt: "別に計画して最初から5回投げ、すべて表でした。同じ片側5%基準ならどちらですか？", answer: "1/32なので棄却する", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "1/32なので棄却する",
          "1/16なので保留",
          "2/32なので保留",
          "硬貨が必ず表だと証明した",
        ],
        wrongChoiceHints: {
          "1/16なので保留": "今回は独立に5回です。",
          "2/32なので保留": "表が多い方向を先に決めています。",
          "硬貨が必ず表だと証明した": "公平な場合にもこの結果の確率は0ではありません。",
        },
        hints: ["(1/2)⁵と0.05を比べましょう。"],
      },
      {
        id: 'da08-06', label: "達成割合の差を求める",
        prompt: "カードあり・なしの達成割合の差はどれですか？", answer: "100パーセントポイント", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "100パーセントポイント",
          "50パーセントポイント",
          "4パーセントポイント",
          "0パーセントポイント",
        ],
        wrongChoiceHints: {
          "50パーセントポイント": "全体の8人ではなく、各組の4人で割ります。",
          "4パーセントポイント": "人数差と割合の差は別の量です。",
          "0パーセントポイント": "カードありとなしの達成人数を見ましょう。",
        },
        hints: ["4÷4と0÷4を百分率にして引きましょう。"],
      },
      {
        id: 'da08-07', label: "割り付けを数える",
        prompt: "仮説が成り立つとすると、70通りの割り付けのうち、カードありに達成者4人が全員入るのは何通りですか？", answer: "1通り", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "1通り",
          "2通り",
          "4通り",
          "70通り",
        ],
        wrongChoiceHints: {
          "2通り": "カードなし側に全員入る方向を含めるか、先に決めた方を確かめましょう。",
          "4通り": "達成者4人が全員入る組を一つとして数えます。",
          "70通り": "ほかの割り付けでは、達成者が二組に分かれる場合があります。",
        },
        hints: ["8人からカードを受け取る4人を選びます。条件を満たす4人組を探しましょう。"],
      },
    ],
  }],
}

export const [mathDataAnalysisDa08Unit] = validateTextbookUnits([rawDa08Unit])
