import { validateTextbookUnits } from '../../../../domain/textbookSchema'
import { choice as c, decision as d, figure, formula as f, fractionHole, frame, heading as h, math as m, orderLessonItems, paragraph as p } from './redesignFlow'


const newDecisions = [
  d('da10-redesign-akita-2020', '秋田県の2020年の人口', '959,502', ['1,023,119', '5,224,614'], '秋田県の行と2020年の列が交わる欄を読みます。', 'number'),
  d('da10-redesign-hokkaido-base', '北海道の減少割合の分母', '5,381,733', ['5,224,614', '1,023,119'], '同じ地域の減る前の人口を選びます。', 'number'),
  d('da10-redesign-akita-base', '秋田県の減少割合の分母', '1,023,119', ['959,502', '5,381,733'], '同じ地域の減る前の人口を選びます。', 'number'),
  d('da10-redesign-larger-rate', '減少割合が大きい地域', '秋田県', ['北海道', '同じ'], '引き算した人数とは区別して、今求めた百分率を比べます。'),
]
const readingFlow = [
  h('pose-question', '比べる問いと資料を決める'),
  p('intro', '北海道と秋田県では、人口の規模が異なります。2015年から2020年の人口の減り方を比べます。'),
  p('choose-question', '人口の減り方を比べるために使う量は、', c('da10-01'), 'です。'),
  p('choose-data', '調査、年、数え方をそろえるため、資料は', c('da10-02'), 'を使います。'),
  ...frame('da10-example-population-loss',
    h('compare-counts', '人口表から減った人数を求める', '例題8'),
    p("difference", "同じ地域で、2015年の人口から2020年の人口を引きます。"),
    figure('census-population'),
    p("hokkaido-row", "北海道の減少人数を", m("D_H"), "とします。表の北海道の行で、2015年の人口から2020年の人口を引きます。"),
    f('hokkaido-subtraction', m('D_H=5{,}381{,}733-'), c('da10-r011-hokkaido-2020')),
    f('hokkaido-result', m('D_H=157{,}119\\text{人}')),
    p("akita-row", "秋田県の減少人数を", m("D_A"), "とします。表の秋田県の行でも、2015年の人口から2020年の人口を引きます。"),
    f('akita-subtraction', m('D_A=1{,}023{,}119-'), c('da10-redesign-akita-2020')),
    p('akita-result', 'この引き算で求めた秋田県の減少人数は', c('da10-r053-akita-loss'), 'です。'),
    p('compare-loss', '157,119人と63,617人を比べると、減少人数が多い地域は', c('da10-03'), 'です。'),
    figure('population-loss'),
  ),
  h('compare-rates', '減少割合を比べる'),
  p('rate-meaning', '減少割合は、もとの人口のうち減った人数の割合です。各地域の減少人数を', c('da10-04'), 'で割ります。'),
  p('percent-purpose', '二地域を同じ単位で比べます。割合の小数に100を掛けて、百分率に直します。'),
  p('rate-names', '北海道の減少割合を', m('r_H'), 'とします。北海道の減少人数を、北海道の2015年の人口で割ります。'),
  fractionHole('hokkaido-rate', 'r_H', '157{,}119', 'da10-redesign-hokkaido-base'),
  f('hokkaido-percent', m('\\begin{aligned}r_H&\\approx0.0292\\\\0.0292\\times100&=2.92\\\\r_H&\\approx2.92\\%\\approx2.9\\%\\end{aligned}')),
  p('akita-rate-name', '秋田県の減少割合を', m('r_A'), 'とします。秋田県の減少人数を、秋田県の2015年の人口で割ります。'),
  fractionHole('akita-rate', 'r_A', '63{,}617', 'da10-redesign-akita-base'),
  f('akita-percent', m('\\begin{aligned}r_A&\\approx0.0622\\\\0.0622\\times100&=6.22\\\\r_A&\\approx6.22\\%\\approx6.2\\%\\end{aligned}')),
  p('rate-result', '小数第1位までの百分率を比べると、減少割合が大きい地域は', c('da10-redesign-larger-rate'), 'です。'),
  figure('population-loss-rate'),
  p('result', '減少人数は北海道の方が多く、2015年の人口に対する減少割合は秋田県の方が大きいと分かります。'),
  h('conclusion', '人数が変わった背景を調べる'),
  p('further-data', '人口は出生・死亡や、転入・転出で変わります。どの変化がどの程度あったかを調べる資料は、', c('da10-05'), 'です。'),
  p('causes', '出生と死亡の差、転入と転出の差をそれぞれ比べます。二つの年の人口だけでは、それぞれの差までは分かりません。'),
  figure('inquiry-summary'),
]

const rawDa10Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da10',
  revision: 4,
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
  objectives: ["同じ条件の人口資料を集める。人数と割合を比べ、次に調べたいことを決める。"],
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
    readingFlow,
    items: orderLessonItems(readingFlow, [
      ...newDecisions,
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
    ]),
  }],
}

export const [mathDataAnalysisDa10Unit] = validateTextbookUnits([rawDa10Unit])
