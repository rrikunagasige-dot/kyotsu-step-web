import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa07Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da07',
  revision: 2,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA07',
    orderInChapter: 7,
    sourcePages: [157],
  },
  title: '相関と因果関係',
  source: {
    type: 'reference',
    label: '啓林館版 深進数学Ⅰ 第5章 第1節 相関関係と因果関係',
    rightsNote: '準拠ガイド p.182–183 を参照。事例、本文、設問、図表は新規制作。',
  },
  objectives: [
    '散布図で観測した相関と、因果関係の説明を区別する',
    '共通要因と、影響の向きが異なる説明を検討する',
    '比べたい条件を一つ決め、それ以外の条件をそろえる計画を選ぶ',
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'sales-table',
        src: '/assets/math/textbook/data-analysis/da07/sales-table.svg',
        alt: "5日間の冷たい飲み物と日よけ帽子の販売数。1日目から順に18本と3個、24本と5個、31本と4個、36本と8個、45本と10個。",
        overlays: [],
      },
      {
        id: 'sales-scatter',
        src: '/assets/math/textbook/data-analysis/da07/sales-scatter.svg',
        alt: "横軸は冷たい飲み物の販売本数、縦軸は日よけ帽子の販売個数。点は(18,3)、(24,5)、(31,4)、(36,8)、(45,10)。",
        overlays: [],
      },
      {
        id: 'temperature-table',
        src: '/assets/math/textbook/data-analysis/da07/temperature-table.svg',
        alt: "5日分の記録に気温を加えた表。気温、飲み物、帽子の順に、(18,18,3)、(21,24,5)、(24,31,4)、(27,36,8)、(30,45,10)。気温は℃。",
        overlays: [],
      },
      {
        id: 'common-factor',
        src: '/assets/math/textbook/data-analysis/da07/common-factor.svg',
        alt: "説明の候補。気温から冷たい飲み物の販売数と日よけ帽子の販売数へ、それぞれ矢印を引く。",
        overlays: [],
      },
      {
        id: 'multiple-factors',
        src: '/assets/math/textbook/data-analysis/da07/multiple-factors.svg',
        alt: "記録して比べる要因の候補は、気温、曜日、来店者数。近い条件の日の販売数を比較する。",
        overlays: [],
      },
      {
        id: 'reverse-arrows',
        src: '/assets/math/textbook/data-analysis/da07/reverse-arrows.svg',
        alt: "二つの説明の候補。練習から得点へ、得点からその後の練習へ。",
        overlays: [],
      },
      {
        id: 'randomized-plan',
        src: '/assets/math/textbook/data-analysis/da07/randomized-plan.svg',
        alt: "補助カードの比較計画。くじでカードありとカードなしに分け、同じ課題と時間で取り組み、得点を比べる。",
        overlays: [],
      },
    ],
    readingFlow: [
      { id: 'read-sales', type: 'heading', text: "二つの販売数を比べる" },
      {
        id: 'sales-intro', type: 'paragraph', parts: [
          { type: 'text', text: "冷たい飲み物と日よけ帽子の5日分の記録です。一日の二つの販売数を一つの点にしました。横は飲み物の本数、縦は帽子の個数です。" },
        ],
      },
      { id: 'sales-table', type: 'figure', figureId: 'sales-table' },
      { id: 'sales-scatter', type: 'figure', figureId: 'sales-scatter' },
      {
        id: 'ask-da07-01', type: 'paragraph', parts: [
          { type: 'text', text: "図の左と右で点の高さを見比べます。全体として見られるのは、" },
          { type: 'choice', itemId: 'da07-01' },
          { type: 'text', text: "です。" },
        ],
      },
      {
        id: "explain-da07-01", type: "paragraph", parts: [
          { type: "text", text: "飲み物が18本の日は帽子3個、45本の日は10個です。" },
        ],
      },
      {
        id: 'ask-da07-02', type: 'paragraph', parts: [
          { type: 'text', text: "飲み物の販売が、帽子の販売を増やしたと言えますか？" },
          { type: 'choice', itemId: 'da07-02' },
        ],
      },
      {
        id: "explain-da07-02", type: "paragraph", parts: [
          { type: "text", text: "図にあるのは二つの販売数です。" },
        ],
      },
      {
        id: "da07-causation-definition", type: "paragraph", parts: [
          { type: "text", text: "暑さが、飲み物と帽子の両方の販売に影響した可能性があります。" },
        ],
      },
      {
        id: 'da07-causation-term', type: 'paragraph', parts: [
          { type: 'text', text: "原因が結果を生む関係を" },
          { type: "term", text: "因果関係" },
          { type: "text", text: "といいます。" },
        ],
      },
      { id: 'consider-factors', type: 'heading', text: "共通する要因を考える" },
      { id: 'temperature-table', type: 'figure', figureId: 'temperature-table' },
      {
        id: "da07-temperature-explanation", type: "paragraph", parts: [
          { type: "text", text: "同じ日の気温の列を見ます。暑さが両方に影響したと考えます。" },
        ],
      },
      {
        id: "ask-da07-03", type: "paragraph", parts: [
          { type: "text", text: "矢印は原因から結果に向けます。この説明を表す矢印は" },
          { type: "choice", itemId: "da07-03" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: "explain-da07-03", type: "paragraph", parts: [
          { type: "text", text: "気温から二つの販売数に矢印を引きます。気温は二つの販売数に共通する要因の候補です。" },
        ],
      },
      {
        id: "da07-temperature-evidence-limit", type: "paragraph", parts: [
          { type: "text", text: "この表だけでは気温の効果を確かめきれません。" },
        ],
      },
      { id: 'common-factor', type: 'figure', figureId: 'common-factor' },
      {
        id: 'prepare-da07-04', type: 'paragraph', parts: [
          { type: 'text', text: "比べたいのは気温の違いです。曜日と来店者数も売れ方に関わるかもしれません。" },
        ],
      },
      {
        id: 'ask-da07-04', type: 'paragraph', parts: [
          { type: 'text', text: "気温の影響を調べます。どの日どうしを比べますか？" },
          { type: 'choice', itemId: 'da07-04' },
        ],
      },
      {
        id: "explain-da07-04", type: "paragraph", parts: [
          { type: "text", text: "今の表にない曜日と来店者数を、次の調査で記録します。" },
        ],
      },
      {
        id: "da07-04-comparison", type: "paragraph", parts: [
          { type: "text", text: "曜日が同じで、来店者数が近い日を選びます。" },
        ],
      },
      {
        id: 'da07-04-temperature-comparison', type: 'paragraph', parts: [
          { type: 'text', text: "その中で気温の高い日と低い日の販売数を、商品ごとに比べます。" },
        ],
      },
      { id: 'multiple-factors', type: 'figure', figureId: 'multiple-factors' },
      { id: 'consider-direction', type: 'heading', text: "影響する向きを考える" },
      {
        id: 'da07-05-positive-correlation', type: 'paragraph', parts: [
          { type: 'text', text: "練習時間とテスト得点には正の相関がありました。" },
        ],
      },
      {
        id: 'ask-da07-05', type: 'paragraph', parts: [
          { type: 'text', text: "得点を見たあとで練習時間が変わる場面を選びます。" },
          { type: 'choice', itemId: 'da07-05' },
        ],
      },
      {
        id: "explain-da07-05", type: "paragraph", parts: [
          { type: "text", text: "この場面では、得点が先で、練習時間が変わるのはその後です。" },
        ],
      },
      { id: 'reverse-arrows', type: 'figure', figureId: 'reverse-arrows' },
      {
        id: "da07-05-direction-limit", type: "paragraph", parts: [
          { type: "text", text: "練習で得点が上がる説明とは逆向きです。相関からは向きを決められません。" },
        ],
      },
      { id: 'plan-comparison', type: 'heading', text: "条件をそろえて比較する" },
      {
        id: "da07-card-experiment-purpose", type: "paragraph", parts: [
          { type: "text", text: "補助カードで得点が上がるかを調べます。課題や時間も変えると、何が得点に影響したか分かりにくくなります。" },
        ],
      },
      {
        id: "ask-da07-06", type: "paragraph", parts: [
          { type: "text", text: "もとの成績が一方の組に偏りにくい計画は" },
          { type: "choice", itemId: "da07-06" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: "explain-da07-06", type: "paragraph", parts: [
          { type: "text", text: "課題と時間をそろえ、カードを受け取る人はくじで決めます。" },
        ],
      },
      {
        id: "da07-randomization-purpose", type: "paragraph", parts: [
          { type: "text", text: "くじなら、もとの成績で組を選び分けずに済みます。" },
        ],
      },
      { id: 'randomized-plan', type: 'figure', figureId: 'randomized-plan' },
      {
        id: 'da07-next-experiment', type: 'paragraph', parts: [
          { type: 'text', text: '次の単元では、実験で出た差が偶然でも起こるかを調べます。' },
        ],
      },
    ],
    items: [
      {
        id: 'da07-01', label: "販売数の傾向を読む",
        prompt: "この5日間の二つの販売数に、どんな傾向が見えますか？", answer: "飲み物が多く売れた日ほど、帽子も多く売れる傾向", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'strong',
        choices: [
          "飲み物が多く売れた日ほど、帽子も多く売れる傾向",
          "飲み物が多い日ほど帽子は少ない傾向",
        ],
        wrongChoiceHints: {
          "飲み物が多い日ほど帽子は少ない傾向": "左端と右端の点の高さを比べます。",
        },
        hints: ["飲み物が少ない日と多い日で、帽子の個数を表す点の高さを比べます。"],
      },
      {
        id: 'da07-02', label: "観測と原因を区別する",
        prompt: "この図だけで、飲み物が多く売れたことを帽子が多く売れた原因と判断できますか？", answer: "原因を判断するには、ほかの情報が必要", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: [
          "原因を判断するには、ほかの情報が必要",
          "図が右上がりなら原因と判断できる",
        ],
        wrongChoiceHints: {
          "図が右上がりなら原因と判断できる": "二つの売れ行きが共に変わる理由は、ほかにも考えられますか。",
        },
        hints: ["この図にあるのは二つの販売数です。何が先に起きたかや、ほかの条件が載っているかを確かめます。"],
      },
      {
        id: 'da07-03', label: "共通要因の候補を図にする",
        prompt: "気温が上がると両方が売れやすいという説明を、矢印でどう表しますか？", answer: "気温→飲み物、気温→帽子", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: [
          "気温→飲み物、気温→帽子",
          "飲み物→気温→帽子",
          "帽子→飲み物",
        ],
        wrongChoiceHints: {
          "飲み物→気温→帽子": "この説明では、飲み物が売れると気温が上がると述べていますか。",
          "帽子→飲み物": "もう一つの量である気温は、どこに入りますか。",
        },
        hints: ["暑さと二種類の売れ行きのうち、説明の出発点を探します。"],
      },
      {
        id: 'da07-04', label: "近い条件で比較する",
        prompt: "気温と販売数の関係を調べるには、どんな日どうしを比べますか？", answer: "来店者数や曜日も記録し、近い条件の日を見比べる", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'medium',
        choices: [
          "来店者数や曜日も記録し、近い条件の日を見比べる",
          "販売数だけで最も売れた1日を選ぶ",
          "気温が高かった日の記録をすべて除く",
        ],
        wrongChoiceHints: {
          "販売数だけで最も売れた1日を選ぶ": "一番多い日だけでは他の条件を揃えられますか。",
          "気温が高かった日の記録をすべて除く": "調べたい気温の違いは残るでしょうか。",
        },
        hints: ["条件をそろえるものと、差を残して比べるものを分けます。"],
      },
      {
        id: 'da07-05', label: "影響の方向を確認する",
        prompt: "練習時間とテスト得点に正の相関がありました。得点が練習時間に影響する向きは、どの状況ですか？", answer: "高い得点を見て、自信がつき、その後の練習が増えた", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "高い得点を見て、自信がつき、その後の練習が増えた",
          "練習した分だけテストで得点しやすくなった",
          "先生の指導が両方に影響した",
          "二つを同じ日に測った",
        ],
        wrongChoiceHints: {
          "練習した分だけテストで得点しやすくなった": "これは矢印がどちらからどちらへの例ですか。",
          "先生の指導が両方に影響した": "第三の量が両方に影響する説明です。",
          "二つを同じ日に測った": "測った日だけで影響の方向は決まりますか。",
        },
        hints: ["得点を見た時点と、練習を増やした時点を順に並べます。"],
      },
      {
        id: 'da07-06', label: "比較の計画を選ぶ",
        prompt: "学習の補助カードで得点が上がるかを新たに調べます。比較の計画としてどれが適切ですか？", answer: "同じ課題と時間を使い、カードを配る組をくじで決める", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "同じ課題と時間を使い、カードを配る組をくじで決める",
          "成績が高い人だけに配る",
          "片方の組だけ余分に時間を与える",
          "前の相関係数だけで決める",
        ],
        wrongChoiceHints: {
          "成績が高い人だけに配る": "元の学力の違いが結果に入りそうです。",
          "片方の組だけ余分に時間を与える": "カード以外に、時間も違う計画になっています。",
          "前の相関係数だけで決める": "カードの使用を変えた観測が含まれますか。",
        },
        hints: ["そろえる条件、変える条件、くじで決めることを一つずつ確かめます。"],
      },
    ],
  }],
}

export const [mathDataAnalysisDa07Unit] = validateTextbookUnits([rawDa07Unit])
