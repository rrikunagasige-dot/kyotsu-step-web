import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa10Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da10',
  revision: 3,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA10',
    orderInChapter: 10,
    sourcePages: [163,164,165],
  },
  title: "統計的探究",
  source: {
    type: 'reference',
    label: "啓林館版 深進数学Ⅰ 第5章 第2節 統計的探究",
    rightsNote: "教科書p.163–165を参照。事例・本文・図表は新規制作。人口値は総務省統計局『令和2年国勢調査 人口等基本集計 結果の要約』表Ⅰ−2−1。",
  },
  objectives: [
    "同じ期間と単位のデータを集める計画を立てる",
    "二地域の減少人数と、もとの人口に対する割合を比べる",
    "結論をまとめ、次に調べる資料を選ぶ",
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'census-population',
        src: '/assets/math/textbook/data-analysis/da10/census-population.svg',
        alt: "総務省統計局の国勢調査、各年10月1日現在の人口。北海道は2015年5,381,733人、2020年5,224,614人。秋田県は2015年1,023,119人、2020年959,502人。",
        overlays: [],
      },
      {
        id: 'population-loss',
        src: '/assets/math/textbook/data-analysis/da10/population-loss.svg',
        alt: "2015年から2020年の減少人数。0人から始まる共通軸で、北海道157,119人、秋田県63,617人。",
        overlays: [],
      },
      {
        id: 'population-loss-rate',
        src: '/assets/math/textbook/data-analysis/da10/population-loss-rate.svg',
        alt: "2015年の人口に対する2015年から2020年の減少割合。0%から始まる共通軸で、北海道約2.9%、秋田県約6.2%。",
        overlays: [],
      },
      {
        id: 'inquiry-summary',
        src: '/assets/math/textbook/data-analysis/da10/inquiry-summary.svg',
        alt: "減少人数が多いのは北海道、2015年人口に対する減少割合が大きいのは秋田県。次の資料は同じ期間の出生・死亡、転入・転出。",
        overlays: [],
      },
    ],
    readingFlow: [
      { id: 'pose-question', type: 'heading', text: "問いを決める" },
      {
        id: 'intro', type: 'paragraph', parts: [
          { type: 'text', text: "北海道と秋田県では、人口の規模が異なります。二つの地域の人口の減り方を比べてみましょう。" },
        ],
      },
      {
        id: 'ask-da10-01', type: 'paragraph', parts: [
          { type: 'text', text: "人口規模が異なる二地域の減り方を調べるには、何を比べる問いにしますか？" },
          { type: 'choice', itemId: 'da10-01' },
        ],
      },
      {
        id: 'explain-da10-01', type: 'paragraph', parts: [
          { type: 'text', text: "減少人数と減少割合を比べます。この二つは、人数を比べる問いと、人口規模をそろえて考える問いに対応します。" },
        ],
      },
      { id: 'plan', type: 'heading', text: "比較する資料を選ぶ" },
      {
        id: 'ask-da10-02', type: 'paragraph', parts: [
          { type: 'text', text: "二つの地域を同じ条件で比べるために、どのデータを集めますか？" },
          { type: 'choice', itemId: 'da10-02' },
        ],
      },
      {
        id: 'explain-da10-02', type: 'paragraph', parts: [
          { type: 'text', text: "同じ国勢調査・期間・単位を使います。これで二つの時点の人口から、同じ5年間の変化を比べられます。" },
        ],
      },
      {
        id: 'compare-counts', type: 'heading', exampleFrameId: 'da10-example-population-loss',
        exampleLabel: "例題8", text: "減少人数を比べる",
      },
      {
        id: 'da10-counts-example-prompt', type: 'paragraph', exampleFrameId: 'da10-example-population-loss', parts: [
          { type: 'text', text: "同じ地域の2015年の人口から、2020年の人口を引きます。" },
        ],
      },
      { id: 'census-population', type: 'figure', figureId: 'census-population', exampleFrameId: 'da10-example-population-loss' },
      {
        id: 'da10-counts-read-source', type: 'paragraph', exampleFrameId: 'da10-example-population-loss', derivationId: 'da10-03-calculation', parts: [
          { type: 'text', text: "減少人数は、2015年の人口から2020年の人口を引いて求めます。北海道の行では、2015年の人口は5,381,733人です。同じ行の2020年の列を見て、引く数を選びましょう。" },
        ],
      },
      {
        id: 'da10-03-hokkaido-hole', type: 'formula', exampleFrameId: 'da10-example-population-loss', derivationId: 'da10-03-calculation', parts: [
          { type: 'math', latex: "5{,}381{,}733-" },
          { type: 'choice', itemId: 'da10-r011-hokkaido-2020' },
        ],
      },
      {
        id: 'explain-da10-r011-hokkaido-2020', type: 'paragraph', exampleFrameId: 'da10-example-population-loss', derivationId: 'da10-03-calculation', parts: [
          { type: 'text', text: "北海道の減少人数を" },
          { type: 'math', latex: "D_H" },
          { type: 'text', text: "とします。北海道の行の2015年の人口から、同じ行の2020年の人口を引きます。" },
        ],
      },
      {
        id: 'da10-03-hokkaido', type: 'formula', exampleFrameId: 'da10-example-population-loss', derivationId: 'da10-03-calculation', parts: [
          { type: 'math', latex: "\\small \\begin{aligned}D_H&=5{,}381{,}733\\\\&\\quad-5{,}224{,}614\\\\&=157{,}119\\end{aligned}" },
        ],
      },
      {
        id: 'da10-03-akita-intro', type: 'paragraph', exampleFrameId: 'da10-example-population-loss', derivationId: 'da10-03-calculation', parts: [
          { type: 'text', text: "秋田県の減少人数を" },
          { type: 'math', latex: "D_A" },
          { type: 'text', text: "とします。秋田県の行で、2015年の1,023,119人から2020年の959,502人を引きます。減少人数は何人ですか？" },
        ],
      },
      {
        id: 'da10-03-akita', type: 'formula', exampleFrameId: 'da10-example-population-loss', derivationId: 'da10-03-calculation',
        axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], right: [2], continuation: true },
          { left: [], relation: '=', right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "D_A" },
          { type: 'math', latex: "1{,}023{,}119" },
          { type: 'math', latex: "-959{,}502" },
          { type: 'choice', itemId: 'da10-r053-akita-loss' },
        ],
      },
      {
        id: 'ask-da10-03', type: 'paragraph', exampleFrameId: 'da10-example-population-loss', parts: [
          { type: 'text', text: "2015年から2020年までに、減少した人数が多いのはどちらですか？" },
          { type: 'choice', itemId: 'da10-03' },
        ],
      },
      {
        id: 'explain-da10-03', type: 'paragraph', exampleFrameId: 'da10-example-population-loss', derivationId: 'da10-03-calculation', parts: [
          { type: 'text', text: "北海道は157,119人、秋田県は63,617人減っています。減少人数が多いのは北海道です。" },
        ],
      },
      { id: 'population-loss', type: 'figure', exampleFrameId: 'da10-example-population-loss', figureId: 'population-loss' },
      { id: 'compare-rates', type: 'heading', text: "もとの人口に対する割合を比べる" },
      {
        id: 'ask-da10-04', type: 'paragraph', parts: [
          { type: 'text', text: "減少割合を求めるには、減少人数を何で割りますか？" },
          { type: 'choice', itemId: 'da10-04' },
        ],
      },
      {
        id: 'explain-da10-04', type: 'paragraph', derivationId: 'da10-04-calculation', parts: [
          { type: 'text', text: "各地域の減少人数を、その地域の2015年の人口で割ります。北海道の減少割合を" },
          { type: 'math', latex: "r_H" },
          { type: 'text', text: "、秋田県の減少割合を" },
          { type: 'math', latex: "r_A" },
          { type: 'text', text: "とします。" },
        ],
      },
      {
        id: 'da10-04-hokkaido-intro', type: 'paragraph', derivationId: 'da10-04-calculation', parts: [
          { type: 'text', text: "北海道の減少人数157,119人を、北海道の2015年の人口5,381,733人で割ります。" },
        ],
      },
      {
        id: 'da10-04-hokkaido-rate', type: 'formula', derivationId: 'da10-04-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}r_H&=\\frac{157{,}119}{5{,}381{,}733}\\\\&\\approx0.0292\\\\&=2.92\\%\\\\&\\approx2.9\\%\\end{aligned}" },
        ],
      },
      {
        id: 'da10-04-rounded-rate', type: 'paragraph', derivationId: 'da10-04-calculation', parts: [
          { type: 'text', text: "0.0292と2.92%は同じ割合の表し方です。どちらも分数で表した値を丸めたものです。" },
        ],
      },
      {
        id: 'da10-04-akita-intro', type: 'paragraph', derivationId: 'da10-04-calculation', parts: [
          { type: 'text', text: "秋田県の減少人数63,617人を、秋田県の2015年の人口1,023,119人で割ります。" },
        ],
      },
      {
        id: 'da10-04-akita-rate', type: 'formula', derivationId: 'da10-04-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}r_A&=\\frac{63{,}617}{1{,}023{,}119}\\\\&\\approx0.0622\\\\&=6.22\\%\\\\&\\approx6.2\\%\\end{aligned}" },
        ],
      },
      {
        id: 'da10-04-result', type: 'paragraph', derivationId: 'da10-04-calculation', parts: [
          { type: 'text', text: "減少人数では北海道のほうが多く、2015年の人口に占める減少割合では秋田県のほうが大きくなります。" },
        ],
      },
      { id: 'population-loss-rate', type: 'figure', figureId: 'population-loss-rate' },
      { id: 'conclusion', type: 'heading', text: "結論と次の問い" },
      {
        id: 'ask-da10-05', type: 'paragraph', parts: [
          { type: 'text', text: "減り方の違いをさらに調べるなら、どの資料を集めますか？" },
          { type: 'choice', itemId: 'da10-05' },
        ],
      },
      {
        id: 'explain-da10-05', type: 'paragraph', parts: [
          { type: 'text', text: "減少人数は北海道、もとの人口に対する減少割合は秋田県が大きいと分かりました。差が生じた背景を調べるため、出生・死亡と転入・転出を次の資料として確認します。" },
        ],
      },
      { id: 'inquiry-summary', type: 'figure', figureId: 'inquiry-summary' },
    ],
    items: [
      {
        id: 'da10-01', label: "比べる問いを立てる",
        prompt: "人口規模が異なる二地域の減り方を調べるには、何を比べる問いにしますか？", answer: "同じ期間の減少人数と、もとの人口に対する減少割合", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'strong',
        choices: [
          "同じ期間の減少人数と、もとの人口に対する減少割合",
          "終わりの年の人口だけ",
        ],
        wrongChoiceHints: {
          "終わりの年の人口だけ": "変化を知るには、いくつの時点の値を使いますか。",
        },
        hints: ["もとの人口が大きく違う二地域で、同じ人数が減った場合を考えましょう。減った人数だけで、減り方も同じと言えますか。"],
      },
      {
        id: 'da10-02', label: "調査・期間・単位をそろえる",
        prompt: "二つの地域を同じ条件で比べるために、どのデータを集めますか？", answer: "両方とも国勢調査の2015年と2020年の人口（人）", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: [
          "両方とも国勢調査の2015年と2020年の人口（人）",
          "一方は2010年と2020年、もう一方は2015年と2020年",
          "一方は人口、もう一方は世帯数",
        ],
        wrongChoiceHints: {
          "一方は2010年と2020年、もう一方は2015年と2020年": "二つの地域で何年間の変化を比べますか。",
          "一方は人口、もう一方は世帯数": "一つの世帯には複数人がいることがあります。",
        },
        hints: ["調査の種類、始めと終わりの年、数える単位をそろえましょう。"],
      },
      {
        id: 'da10-r011-hokkaido-2020', label: "北海道の2020年の人口を読む",
        prompt: "北海道の引き算で、差し引く2020年の人口は何人ですか？",
        answer: "5,224,614", answerType: 'number', purpose: 'representation-link', scaffoldLevel: 'medium',
        choices: ["5,224,614", "5,381,733", "959,502"],
        wrongChoiceHints: {
          "5,381,733": "北海道の行で、右の2020年の列を見ましょう。",
          "959,502": "2020年の列で、北海道の行を見ましょう。",
        },
        hints: ["北海道の行と2020年の列が交わるところを見ましょう。"],
      },
      {
        id: 'da10-r053-akita-loss', label: "秋田県の減少人数を求める",
        prompt: "秋田県の減少人数は何人ですか？", answer: "63,617人", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["63,617人", "73,617人", "−63,617人"],
        wrongChoiceHints: {
          "73,617人": "千の位で繰り下げたあと、上の数の万の位はいくつになりますか？",
          "−63,617人": "減少人数は、表のどちらの年の人口からどちらの年の人口を引きますか？",
        },
        hints: ["先に引く順を確かめ、一の位から順に引きましょう。"],
      },
      {
        id: 'da10-03', label: "減少した人数を比べる",
        prompt: "2015年から2020年までに、減少した人数が多いのはどちらですか？", answer: "北海道", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'medium',
        choices: [
          "北海道",
          "秋田県",
          "同じ",
        ],
        wrongChoiceHints: {
          "秋田県": "各地域で2015年の人口から2020年の人口を引いて、減った人数どうしを比べましょう。",
          "同じ": "二つの差を別々に計算して確かめましょう。",
        },
        hints: ["二地域それぞれで、2015年の人口−2020年の人口を計算します。"],
      },
      {
        id: 'da10-04', label: "減少割合の分母を選ぶ",
        prompt: "減少割合を求めるには、減少人数を何で割りますか？", answer: "その地域の2015年の人口", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "その地域の2015年の人口",
          "その地域の2020年の人口",
          "二地域の2015年の人口の合計",
          "二地域の減少人数の合計",
        ],
        wrongChoiceHints: {
          "その地域の2020年の人口": "何人のうち何人分減ったかを考えます。『何人のうち』はどの時点ですか。",
          "二地域の2015年の人口の合計": "知りたいのは、二地域まとめての割合でしょうか。",
          "二地域の減少人数の合計": "割る数は、減少が起きる前の人数から選びます。",
        },
        hints: ["変化の前、その地域に何人いたかを表の行から読みましょう。"],
      },
      {
        id: 'da10-05', label: "さらに調べる資料を選ぶ",
        prompt: "減り方の違いをさらに調べるなら、どの資料を集めますか？", answer: "同じ期間の出生・死亡と、転入・転出の人数", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "同じ期間の出生・死亡と、転入・転出の人数",
          "2020年の人口だけ",
          "二地域の面積だけ",
          "2015年の人口順位だけ",
        ],
        wrongChoiceHints: {
          "2020年の人口だけ": "人数が変わるどの動きが分かりますか。",
          "二地域の面積だけ": "面積から、この5年の出生や転出が読み取れますか。",
          "2015年の人口順位だけ": "順位は変化の内訳を示すでしょうか。",
        },
        hints: ["人口を増やす動きと減らす動きを、同じ期間について探しましょう。"],
      },
    ],
  }],
}

export const [mathDataAnalysisDa10Unit] = validateTextbookUnits([rawDa10Unit])
