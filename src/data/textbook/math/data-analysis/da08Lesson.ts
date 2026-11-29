import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa08Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da08',
  revision: 1,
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
        id: 'ask-da08-03', type: 'paragraph', parts: [
          { type: 'text', text: "4回投げると全て表でした。公平・独立なら、この結果以上に表が多い確率はいくらですか？" },
          { type: 'choice', itemId: 'da08-03' },
        ],
      },
      {
        id: 'explain-da08-03', type: 'paragraph', parts: [
          { type: 'text', text: "確率は(1/2)⁴＝1/16、6.25%です。4回の同様に確からしい16通りのうち1通りです。" },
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
        id: 'explain-da08-04', type: 'paragraph', parts: [
          { type: 'text', text: "6.25%は5%より大きいので棄却しません。公平という仮定と両立する結果です。" },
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
        id: 'explain-da08-05', type: 'paragraph', parts: [
          { type: 'text', text: "1/32＝3.125%なので棄却します。公平・独立の仮定のもとで起きにくい結果を使う判断で、論理的な矛盾を示す背理法とは手順が異なります。" },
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
        id: 'explain-da08-06', type: 'paragraph', parts: [
          { type: 'text', text: "100%−0%の差は100パーセントポイントです。" },
        ],
      },
      { id: 'card-rates', type: 'figure', figureId: 'card-rates' },
      {
        id: 'fixed-outcomes', type: 'paragraph', parts: [
          { type: 'text', text: "仮定が成り立つなら、割り付けを変えても各人の達成・未達は同じです。8人からカードありの4人を選ぶ70通りは、くじではすべて同様に確からしいと考えます。" },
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
        id: 'explain-da08-07', type: 'paragraph', parts: [
          { type: 'text', text: "達成した4人だけを引き当てる割り付け1通りです。確率は1/70で約1.43%。事前の5%以下の基準なら棄却します。これはこの架空の比較での判断です。" },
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
