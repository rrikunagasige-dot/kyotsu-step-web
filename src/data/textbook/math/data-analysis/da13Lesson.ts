import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa13Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da13',
  revision: 1,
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
  objectives: [
    "同じ都市・年・月の気温と支出を一組にする",
    "同じ目盛りの散布図で二都市の傾向を比べる",
    "気温の影響を調べるための次の比較条件を考える",
  ],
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
        src: '/assets/math/textbook/data-analysis/da13/city-plots.svg',
        alt: "二都市とも横軸は0〜40℃、縦軸は0〜1,800円です。札幌市。1月は1.1℃、846円。2月は1.5℃、669円。3月は4.2℃、707円。4月は15.7℃、811円。5月は19.1℃、1,024円。6月は23.9℃、1,207円。7月は28℃、1,480円。8月は28.4℃、1,673円。9月は24.5℃、1,088円。10月は18.3℃、842円。11月は9.6℃、1,052円。12月は0.7℃、1,127円。名古屋市。1月は10.7℃、601円。2月は13℃、561円。3月は14℃、714円。4月は22.6℃、770円。5月は24.9℃、1,046円。6月は28.8℃、1,339円。7月は34.3℃、1,679円。8月は35.8℃、1,671円。9月は33.2℃、858円。10月は26.2℃、775円。11月は18.9℃、528円。12月は11.7℃、514円。札幌市の12月を別の印で示しています。",
        overlays: [],
      },
      {
        id: 'city-correlations',
        src: '/assets/math/textbook/data-analysis/da13/city-correlations.svg',
        alt: "同じ24点と共通の目盛り。相関係数は札幌市で約0.706、名古屋市で約0.831。",
        overlays: [],
      },
    ],
    readingFlow: [
      { id: 'choose-pairs', type: 'heading', text: "同じ月の気温と支出を組にする" },
      {
        id: 'inquiry-intro', type: 'paragraph', parts: [
          { type: 'text', text: "気温が高い月には、アイスクリーム・シャーベットへの支出が多いでしょうか。札幌市と名古屋市で、同じ2024年の1月から12月までを調べます。" },
        ],
      },
      {
        id: 'ask-da13-01', type: 'paragraph', parts: [
          { type: 'text', text: "一つの点にする気温と支出は、どう対応させますか？" },
          { type: 'choice', itemId: 'da13-01' },
        ],
      },
      {
        id: 'explain-da13-01', type: 'paragraph', parts: [
          { type: 'text', text: "それぞれの都市で、同じ年・月の気温と支出を一組にします。これは一つの月の記録です。" },
        ],
      },
      {
        id: 'source-details', type: 'paragraph', parts: [
          { type: 'text', text: "気象庁の月別観測値では、毎日の最高気温を、その月ごとに平均します。単位は℃です。" },
        ],
      },
      {
        id: 'source-details-households', type: 'paragraph', parts: [
          { type: 'text', text: "総務省統計局『家計調査』第4-1表では、二人以上の調査世帯について、都市・月ごとに、アイスクリーム・シャーベットへの1世帯当たりの平均支出額を円で示します。買わなかった世帯も平均に含みます。" },
        ],
      },
      {
        id: 'ask-da13-02', type: 'paragraph', parts: [
          { type: 'text', text: "この二つの資料から、同じ都市の同じ月を散布図の1点にするとき、何と何を組にしますか？" },
          { type: 'choice', itemId: 'da13-02' },
        ],
      },
      {
        id: 'explain-da13-02', type: 'paragraph', parts: [
          { type: 'text', text: "散布図の横軸には、その月の日最高気温の平均（℃）をとります。縦軸には、同じ都市・同じ月の1世帯当たりの支出（円）をとります。" },
        ],
      },
      { id: 'sapporo-two-months', type: 'figure', figureId: 'sapporo-two-months' },
      { id: 'place-december', type: 'heading', text: "表の1行を散布図の1点にする" },
      {
        id: 'ask-da13-03', type: 'paragraph', parts: [
          { type: 'text', text: "札幌市の12月の行を見ます。横軸に気温、縦軸に支出を取ると、どの点になりますか？" },
          { type: 'choice', itemId: 'da13-03' },
        ],
      },
      {
        id: 'explain-da13-03', type: 'paragraph', parts: [
          { type: 'text', text: "札幌市の12月は、表の気温0.7℃を横軸、支出1,127円を縦軸に取ります。ほかの月も、同じ都市・同じ月の値を一組にして点にします。" },
        ],
      },
      { id: 'monthly-data', type: 'figure', figureId: 'monthly-data' },
      { id: 'city-plots', type: 'figure', figureId: 'city-plots', hideAfterItemId: 'da13-04' },
      { id: 'compare-cities', type: 'heading', text: "同じ目盛りで二都市を比べる" },
      {
        id: 'ask-da13-04', type: 'paragraph', parts: [
          { type: 'text', text: "札幌市と名古屋市の散布図（各12点）と一致する説明はどれですか？" },
          { type: 'choice', itemId: 'da13-04' },
        ],
      },
      {
        id: 'da13-04-spreadsheet-rows', type: 'paragraph', parts: [
          { type: 'text', text: "1行目を見出し、A列を月とし、1月から12月までを2行目から13行目に並べます。" },
        ],
      },
      {
        id: 'da13-04-sapporo-columns', type: 'paragraph', parts: [
          { type: 'text', text: "札幌市はB列に気温、C列に支出を置きます。" },
        ],
      },
      {
        id: 'da13-04-sapporo-correl', type: 'paragraph', parts: [
          { type: 'text', text: "=CORREL(B2:B13,C2:C13)" },
        ],
      },
      {
        id: 'da13-04-nagoya-columns', type: 'paragraph', parts: [
          { type: 'text', text: "名古屋市はD列に気温、E列に支出を置きます。" },
        ],
      },
      {
        id: 'da13-04-nagoya-correl', type: 'paragraph', parts: [
          { type: 'text', text: "=CORREL(D2:D13,E2:E13)" },
        ],
      },
      {
        id: 'explain-da13-04', type: 'paragraph', parts: [
          { type: 'text', text: "2024年の各都市の12組で、相関係数は札幌市が約0.706、名古屋市が約0.831です。" },
        ],
      },
      { id: 'city-correlations', type: 'figure', figureId: 'city-correlations' },
      {
        id: 'da13-04-compare-correlations', type: 'paragraph', parts: [
          { type: 'text', text: "どちらにも正の相関があり、名古屋市の方が直線的な傾向が強く見えます。" },
        ],
      },
      { id: 'next-inquiry', type: 'heading', text: "気温の影響を調べる次の問い" },
      {
        id: 'ask-da13-05', type: 'paragraph', parts: [
          { type: 'text', text: "気温の影響をさらに調べるには、次に何を比べますか？" },
          { type: 'choice', itemId: 'da13-05' },
        ],
      },
      {
        id: 'explain-da13-05', type: 'paragraph', parts: [
          { type: 'text', text: "月別の集計から分かるのは各都市での傾向です。気温と季節は重なるので、次は別年の同じ月も比べ、価格や世帯構成などを確かめます。" },
        ],
      },
    ],
    items: [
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
    ],
  }],
}

export const [mathDataAnalysisDa13Unit] = validateTextbookUnits([rawDa13Unit])
