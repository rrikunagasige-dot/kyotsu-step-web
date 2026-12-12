import { validateTextbookUnits } from '../../../../domain/textbookSchema'
import { choice as c, decision as d, figure, heading as h, orderLessonItems, paragraph as p } from './redesignFlow'


const newDecisions = [
  d('da13-redesign-temperature-column', '横軸に使う気温', '日最高気温の月平均（℃）', ['月で最も高かった気温（℃）', '年間の平均気温（℃）'], '毎日の最高気温を集め、ひと月分を平均します。'),
  d('da13-redesign-spending-column', '縦軸に使う支出', '1世帯当たりの月間支出（円）', ['都市の全店舗の売上（円）', '購入世帯だけの年間支出（円）'], '資料の見出しで、世帯と月を単位とする値を確かめます。'),
  d('da13-redesign-direction', '右上がりの傾向が見える都市', '両都市', ['札幌市だけ', '名古屋市だけ'], '横軸の右の方にある点の高さを、それぞれの図で見ます。'),
]
const readingFlow = [
  h('choose-pairs', '同じ月の気温と支出を組にする'),
  p("intro", "札幌市と名古屋市の2024年1月〜12月を比べます。"),
  p("da13-monthly-question", "気温が高い月ほど、アイスクリーム・シャーベットへの支出も多いでしょうか。"),
  p('matching', '一つの点を作るときは、', c('da13-01'), '方法を使います。'),
  figure('sapporo-two-months'),
  p('weather-source', '気象庁の月別観測値では、毎日の最高気温を、月ごとに平均します。'),
  p('x-column', '散布図の横軸は', c('da13-redesign-temperature-column'), 'です。'),
  p("spending-source", "総務省統計局の家計調査は、二人以上の世帯の1世帯当たりの月間支出を示します。"),
  p("da13-spending-mean-scope", "購入しなかった世帯も平均に入ります。"),
  p('y-column', '縦軸は', c('da13-redesign-spending-column'), 'です。'),
  p('pair-in-sheet', '表計算でも、一つの月の気温と支出を同じ行に並べます。'),
  p('source-pair', '同じ都市・同じ月の一点にする二つの量は、', c('da13-02'), 'です。'),
  h('place-december', '表の一行を一点にする'),
  figure('monthly-data'),
  figure('city-plots'),
  p('december-point', '札幌市の12月の行を見ます。この月の点を横の気温、縦の支出の順に書くと、', c('da13-03'), 'です。'),
  h('compare-cities', '同じ目盛りで二都市を比べる'),
  p('compare-intro', '各都市の12か月を点にしました。横軸は0〜40℃、縦軸は0〜1,800円です。'),
  p('read-direction', '気温が高い月ほど支出も多い方向へ点が並ぶ傾向は、', c('da13-redesign-direction'), 'にあります。'),
  p('compare-plots', '同じ目盛りの散布図を比べると、', c('da13-04'), 'と読めます。'),
  p("sheet-purpose", "二都市の直線的な傾向を、相関係数で比べます。"),
  p("da13-sheet-pairing", "同じ月の気温と支出を、同じ行にそろえます。"),
  p('sheet', '2〜13行目は1月から12月です。B列は札幌の気温、C列は支出です。D列は名古屋の気温、E列は支出です。'),
  p('sapporo-correlation', '札幌市は =CORREL(B2:B13,C2:C13) で、相関係数は約0.706です。'),
  p('nagoya-correlation', '名古屋市は =CORREL(D2:D13,E2:E13) で、相関係数は約0.831です。'),
  p("correlation-comparison", "どちらも正の相関です。0.831の方が1に近く、この年は名古屋市の方が直線に沿う傾向が強く見えます。"),
  figure('city-correlations'),
  h('next-inquiry', '次に比べる条件を決める'),
  p('next-comparison', 'この資料では気温と季節の変化が重なります。気温との関係をさらに調べるために、', c('da13-05'), '方法を使います。'),
  p('next-conclusion', '年を増やして同じ月を比べると、季節が近い記録を増やせます。価格や世帯構成が近い条件で比べます。'),
]

const rawDa13Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da13',
  revision: 2,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA13',
    orderInChapter: 13,
    sourcePages: [198,199],
  },
  title: "都市を変えて同じ問いを調べる",
  source: {
    type: 'reference',
    label: "啓林館版 深進数学Ⅰ 探究13 PPDACサイクル",
    rightsNote: "教科書p.198–199、準拠ガイドp.234–236を参照。2024年の数値は気象庁の月別観測値と総務省統計局「家計調査」第4-1表。本文・設問と図表は新規制作。",
  },
  objectives: ["月をそろえて二都市の気温と支出を組にする。散布図と相関係数から次の調査を考える。"],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'sapporo-two-months',
        src: '/assets/math/textbook/data-analysis/da13/sapporo-two-months.svg',
        alt: "札幌市2024年の8月は日最高気温の月平均28.4℃、1世帯当たりの月間支出1,673円。12月は0.7℃、1,127円。",
        overlays: [],
      },
      {
        id: 'monthly-data',
        src: '/assets/math/textbook/data-analysis/da13/monthly-data.svg',
        alt: "2024年の気温と支出の月別表です。札幌市。1月は1.1℃、846円。2月は1.5℃、669円。3月は4.2℃、707円。4月は15.7℃、811円。5月は19.1℃、1,024円。6月は23.9℃、1,207円。7月は28℃、1,480円。8月は28.4℃、1,673円。9月は24.5℃、1,088円。10月は18.3℃、842円。11月は9.6℃、1,052円。12月は0.7℃、1,127円。名古屋市。1月は10.7℃、601円。2月は13℃、561円。3月は14℃、714円。4月は22.6℃、770円。5月は24.9℃、1,046円。6月は28.8℃、1,339円。7月は34.3℃、1,679円。8月は35.8℃、1,671円。9月は33.2℃、858円。10月は26.2℃、775円。11月は18.9℃、528円。12月は11.7℃、514円。",
        overlays: [],
      },
      {
        id: 'city-plots',
        src: '/assets/math/textbook/data-analysis/da13/city-plots-axes.svg',
        alt: '札幌市と名古屋市の座標軸。両方とも横は気温0〜40℃、縦は支出0〜1,800円です。',
        answerLayers: {
          width: 408, height: 523,
          images: [{
            id: 'da13-city-points',
            src: '/assets/math/textbook/data-analysis/da13/city-plots-points.svg',
            alt: '表の各月を同じ軸に打った点。札幌市の12月は横0.7℃、縦1,127円に置き、輪で示します。',
            afterItemIds: ['da13-03'],
          }],
        },
        overlays: [],
      },
      {
        id: 'city-correlations',
        src: '/assets/math/textbook/data-analysis/da13/city-correlations.svg',
        alt: "同じ24点と共通の目盛り。相関係数は札幌市で約0.706、名古屋市で約0.831。",
        overlays: [],
      },
    ],
    readingFlow,
    items: orderLessonItems(readingFlow, [
      ...newDecisions,
      {
        id: 'da13-01', label: "同じ月の値を組にする",
        prompt: "一つの点にする気温と支出は、どう対応させますか？", answer: "同じ都市・年・月の値を組にする", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'strong',
        choices: [
          "同じ都市・年・月の値を組にする",
          "気温の1月と支出の8月を組にする",
        ],
        wrongChoiceHints: {
          "気温の1月と支出の8月を組にする": "別の季節の値を一緒にすると、何月の点になるでしょうか。",
        },
        hints: ["一つの点が、ある都市の一つの月の記録になるようにそろえます。"],
      },
      {
        id: 'da13-02', label: "二つの値と単位を選ぶ",
        prompt: "この二つの資料から、同じ都市の同じ月を散布図の1点にするとき、何と何を組にしますか？", answer: "日最高気温の月平均（℃）と、二人以上の世帯の1世帯当たり月間支出（円）", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: [
          "日最高気温の月平均（℃）と、二人以上の世帯の1世帯当たり月間支出（円）",
          "年間で最も高い気温（℃）と1人当たり年間支出（円）",
          "日最高気温の月平均（℃）と店の月間売上（円）",
        ],
        wrongChoiceHints: {
          "年間で最も高い気温（℃）と1人当たり年間支出（円）": "1月から12月まで、一つずつ点を作れる資料でしょうか。",
          "日最高気温の月平均（℃）と店の月間売上（円）": "家計調査の表は、店の販売額と世帯の支出のどちらを集計していますか？",
        },
        hints: ["資料ごとに、どの期間の値か、誰の何を数えているかを確かめましょう。"],
      },
      {
        id: 'da13-03', label: "札幌市の12月を点にする",
        prompt: "札幌市の12月の行を見ます。横軸に気温、縦軸に支出を取ると、どの点になりますか？", answer: "(0.7, 1,127)", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'medium',
        choices: [
          "(0.7, 1,127)",
          "(1,127, 0.7)",
          "(28.4, 1,673)",
        ],
        wrongChoiceHints: {
          "(1,127, 0.7)": "横軸に置くのは気温と支出のどちらですか。",
          "(28.4, 1,673)": "どの月の行の値かを表で見直しましょう。",
        },
        hints: ["札幌市の12月の行から気温を先に、支出を後に読みます。"],
      },
      {
        id: 'da13-04', label: "二都市の散布図を比べる",
        prompt: "札幌市と名古屋市の散布図（各12点）と一致する説明はどれですか？", answer: "両都市とも正の相関が見え、名古屋市の方が直線的な傾向が強い", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "両都市とも正の相関が見え、名古屋市の方が直線的な傾向が強い",
          "札幌市では負の相関、名古屋市では正の相関が見える",
          "両都市とも負の相関で、強さも同じ",
          "両都市のアイス支出は、気温だけで決まる",
        ],
        wrongChoiceHints: {
          "札幌市では負の相関、名古屋市では正の相関が見える": "札幌市の図の左右で、点の高さの傾向を比べましょう。",
          "両都市とも負の相関で、強さも同じ": "二つの図で、右へ進んだときの点の高さを比べましょう。",
          "両都市のアイス支出は、気温だけで決まる": "散布図から分かる傾向と、原因を判断するための資料を分けましょう。",
        },
        hints: ["二都市とも傾向の向きを読み、その後で点の並びの直線らしさを見比べます。"],
      },
      {
        id: 'da13-05', label: "次に比べる条件を選ぶ",
        prompt: "気温の影響をさらに調べるには、次に何を比べますか？", answer: "別年の同じ月も集め、価格や世帯構成が近い条件で比較する", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "別年の同じ月も集め、価格や世帯構成が近い条件で比較する",
          "2024年の二つの相関係数だけで決める",
          "最も暑い月だけを取り出して決める",
          "一人ひとりの購入量を月別支出から求める",
        ],
        wrongChoiceHints: {
          "2024年の二つの相関係数だけで決める": "同じ年の二つの係数は、価格や世帯構成の違いを示しますか。",
          "最も暑い月だけを取り出して決める": "一つの月だけで、さまざまな気温の違いを比べられますか。",
          "一人ひとりの購入量を月別支出から求める": "資料に個々の人の購入記録は入っていますか。",
        },
        hints: ["気温以外に支出と関係しそうな条件を調べて、近い条件で比べます。"],
      },
    ]),
  }],
}

export const [mathDataAnalysisDa13Unit] = validateTextbookUnits([rawDa13Unit])
