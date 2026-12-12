import { validateTextbookUnits } from '../../../../domain/textbookSchema'
import { choice as c, decision as d, figure, formula as f, fractionHole, frame, heading as h, math as m, orderLessonItems, paragraph as p } from './redesignFlow'


const newDecisions = [
  d('da12-redesign-second-distance', '二人目の距離', '2', ['0', '-2'], '二人目も記録は1です。同じ基準までの距離を使います。', 'number'),
  d('da12-redesign-distance-count', '距離を平均する分母', '3', ['2', '1'], '基準までの距離が0の記録も一件です。', 'number'),
]
const readingFlow = [
  p('intro', '同じ記録について、基準までの距離と、その距離を二乗した値を比べます。'),
  ...frame('da12-example-mean-distance',
    h('measuring-distance', '距離を平均する', '例題9'),
    p('three-records', '記録の平均を基準にして、各記録までの距離を調べます。記録は1、1、7です。平均は', m('\\frac{1+1+7}{3}=3'), 'です。数直線では1の位置に点が二つあります。'),
    figure('points-and-center'),
    p('distance-meaning', '差が負でも距離は0以上です。基準3からの距離を、差の絶対値で表します。'),
    f('distance-one', m('|1-3|='), c('da12-r012-distance-from-one')),
    f('distance-seven', m('|7-3|=4')),
    p('mean-distance-intro', '距離の平均を', m('D_3'), 'とします。1の記録は二件あります。二人目の距離は', c('da12-redesign-second-distance'), 'です。'),
    p('mean-distance-divisor', '三つの距離を足し、記録の数3で割ります。'),
    f('mean-distance', m('D_3=\\frac{2+2+4}{3}='), c('da12-01')),
    figure('distance-from-three'),
    p('mean-distance-result', '平均からの距離を平均した値なので、絶対偏差の平均です。'),
  ),
  h('move-basis', '基準を1に変える'),
  p('distances-from-one', '基準を1に変えます。平均3を基準にしたときより、距離の平均が小さくなるかを調べます。1にある二点までの距離はどちらも0です。7までの距離は', m('|7-1|=6'), 'です。距離の平均を', m('D_1'), 'とします。'),
  fractionHole('one-denominator', 'D_1', '0+0+6', 'da12-redesign-distance-count'),
  f('one-distance', m('D_1=\\frac63='), c('da12-02')),
  p('one-comparison-intro', '分母を3にそろえて、距離の平均を比べます。'),
  f('one-comparison', m('D_1=2=\\frac63<\\frac83=D_3')),
  figure('distance-from-one'),
  ...frame('da12-example-squared-distance',
    h('squared-distance', '距離を二乗してから平均する', '例題10'),
    p('squared-distance-intro', '距離を二乗してから平均した場合も、基準1の方が小さいかを調べます。基準3からの距離は2、2、4です。基準1からの距離は0、0、6です。二乗した距離の平均をそれぞれ', m('M_3'), 'と', m('M_1'), 'とします。'),
    p('three-square-setup', '基準3からの距離を一つずつ二乗し、分子で足します。'),
    {
      ...f('three-square-numerator', m('3'), c('da12-r035-squared-sum')),
      numeratorChoiceId: 'da12-r035-squared-sum', denominatorLeftLatex: 'M_3',
    },
    p('one-square-setup', '基準1でも距離を一つずつ二乗します。記録7までの距離は6です。'),
    f('one-largest-square', m('6^2='), c('da12-r012-six-squared')),
    f('three-square-average', m('M_3=\\frac{4+4+16}{3}=8')),
    f('one-square-average', m('M_1=\\frac{0+0+36}{3}=12')),
    p('square-compare', '二乗した距離の平均を比べると、', c('da12-03'), 'と分かります。'),
    figure('mean-comparison'),
    p('square-result', '基準1と3を比べると、距離の平均は基準1の方が小さくなります。二乗した距離の平均は基準3の方が小さくなります。'),
  ),
  h('choose-measure', '伝えたいことに合わせて指標を選ぶ'),
  p('measure-choice', '少数の大きな値があるとき、中央付近の位置と中央の半分の広がりを伝えるために使う指標は、', c('da12-04'), 'です。'),
  p('measure-result', '中央値は中央の位置を表し、四分位範囲は第3四分位数と第1四分位数の差です。全件を使い、平均の周りの散らばりを調べるときは標準偏差を使います。'),
]

const rawDa12Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da12',
  revision: 4,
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
  objectives: ["基準と距離の扱いを変え、散らばりの比べ方がどう変わるかを確かめる。"],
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
    readingFlow,
    items: orderLessonItems(readingFlow, [
      ...newDecisions,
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
        prompt: "求めた二つの値を比べると、二乗した距離の平均が小さいのはどちらですか？", answer: "基準3の方が小さい", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "基準3の方が小さい",
          "基準1の方が小さい",
          "二つとも同じ",
          "どちらも計算できない",
        ],
        wrongChoiceHints: {
          "基準1の方が小さい": "絶対値で測った距離の平均と、二乗した距離の平均を区別しましょう。ここでは二乗した二つの式を使います。",
          "二つとも同じ": "分母はどちらも3です。二つの式の分子で、二乗した値の合計を比べましょう。",
          "どちらも計算できない": "それぞれの式の最後の行までたどり、計算結果があるか確かめましょう。",
        },
        hints: ["基準3と基準1の式の最後の数を比べましょう。"],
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
    ]),
  }],
}

export const [mathDataAnalysisDa12Unit] = validateTextbookUnits([rawDa12Unit])
