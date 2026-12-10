import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa11Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da11',
  revision: 3,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA11',
    orderInChapter: 11,
    sourcePages: [166,167,168],
  },
  title: "章末の確認",
  source: {
    type: 'reference',
    label: "啓林館版 深進数学Ⅰ 第5章 章末問題 A2・A5・B7",
    rightsNote: "教科書p.166–168、準拠ガイドp.189–198を参照。事例、設問、数値、図表は新規制作。",
  },
  objectives: [
    "同じ範囲の箱ひげ図から中央の散らばりを比較する",
    "記録を訂正したときの散布図と計算結果を確認する",
    "累積のグラフから割合を読み取り、言える範囲を判断する",
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'box-comparison',
        src: '/assets/math/textbook/data-analysis/da11/box-comparison.svg',
        alt: "同じ0から9の軸。Aの箱は2.5から6.5で中央値4.5、Bの箱は3.5から5.5で中央値4.5。両方のひげの端は1と8。",
        overlays: [],
      },
      {
        id: 'quartile-summary',
        src: '/assets/math/textbook/data-analysis/da11/quartile-summary.svg',
        alt: "集団Aの第1・第3四分位数は2.5と6.5で四分位範囲4。集団Bは3.5と5.5で四分位範囲2。範囲はいずれも7。",
        overlays: [],
      },
      {
        id: 'scatter-before-answer',
        src: '/assets/math/textbook/data-analysis/da11/scatter-before-answer.svg',
        alt: "同じ目盛りの散布図二つ。xは両方とも1から5。訂正前のyは順に2、4、16、8、10。訂正後のyは順に2、4、6、8、10。",
        overlays: [],
      },
      {
        id: 'scatter-after-answer',
        src: '/assets/math/textbook/data-analysis/da11/scatter-after-answer.svg',
        alt: "xが3の点のyを16から6に訂正すると、すべての点がy＝2x上に並ぶ。相関係数は約0.577から1。yの平均・中央値は8から6。",
        overlays: [],
      },
      {
        id: 'cumulative-graph',
        src: '/assets/math/textbook/data-analysis/da11/cumulative-graph.svg',
        alt: "横軸は階級の境界、縦軸は境界未満の累積割合。境界10、20、30、40の順に、Aの実線は0、30、70、100%。Bの破線は0、20、70、100%。",
        overlays: [],
      },
      {
        id: 'cumulative-table',
        src: '/assets/math/textbook/data-analysis/da11/cumulative-table.svg',
        alt: "10以上20未満、20以上30未満、30以上40未満の順に、Aの割合は30、40、30%、累積割合は30、70、100%。Bの割合は20、50、30%、累積割合は20、70、100%。",
        overlays: [],
      },
    ],
    readingFlow: [
      { id: 'read-boxes', type: 'heading', text: "箱ひげ図で中央の散らばりを読む" },
      {
        id: 'box-intro', type: 'paragraph', parts: [
          { type: 'text', text: "二つの集団のデータを、同じ目盛りで箱ひげ図にしました。箱の左右の端と、ひげの両端を見比べます。" },
        ],
      },
      { id: 'box-comparison', type: 'figure', figureId: 'box-comparison' },
      {
        id: 'ask-da11-01', type: 'paragraph', parts: [
          { type: 'text', text: "二つの集団の最大値と最小値が同じとき、中央の半分がより広く散らばるのはどちらですか？" },
          { type: 'choice', itemId: 'da11-01' },
        ],
      },
      {
        id: 'explain-da11-01', type: 'paragraph', parts: [
          { type: 'text', text: "両方の範囲は8−1＝7です。Aの箱は2.5から6.5で四分位範囲4、Bは3.5から5.5で四分位範囲2です。中央の半分はAの方が広く散らばります。" },
        ],
      },
      { id: 'quartile-summary', type: 'figure', figureId: 'quartile-summary' },
      { id: 'correct-record', type: 'heading', text: "記録を訂正して図を比べる" },
      {
        id: 'record-intro', type: 'paragraph', parts: [
          { type: 'text', text: "五つの組のうち、xが3のときのyに入力違いが見つかりました。横と縦の目盛りをそろえ、訂正の前と後を比べます。" },
        ],
      },
      { id: 'scatter-before-answer', type: 'figure', figureId: 'scatter-before-answer' },
      {
        id: 'ask-da11-02', type: 'paragraph', parts: [
          { type: 'text', text: "記録の16を元の値6に訂正します。直線的な傾向がより強いのは、どの散布図ですか？" },
          { type: 'choice', itemId: 'da11-02' },
        ],
      },
      {
        id: 'da11-correction-example-heading', type: 'heading', exampleFrameId: 'da11-example-correction',
        text: "確認例　記録の訂正を相関係数で確かめる",
      },
      {
        id: 'explain-da11-02', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "横の記録を" },
          { type: 'math', latex: 'x' },
          { type: 'text', text: "、縦の記録を" },
          { type: 'math', latex: 'y' },
          { type: 'text', text: "とします。同じ組を保ったまま、平均から偏差を求め、分散と標準偏差を計算します。同じ組の偏差を使って共分散を求め、相関係数を確かめます。" },
        ],
      },
      {
        id: 'da11-02-mean-intro', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "平均は五件の合計を5で割ります。訂正前の縦の値を元の組の順に足します。" },
        ],
      },
      {
        id: 'da11-02-total-before', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: '\\begin{aligned}&2+4+16+8+10\\\\&=40\\end{aligned}' },
        ],
      },
      {
        id: 'da11-02-mean', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: '\\bar y_{\\text{前}}=\\frac{40}{5}=8' },
        ],
      },
      {
        id: 'da11-02-mean-after-intro', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "訂正後の縦の値も同じ順で足します。" },
        ],
      },
      {
        id: 'da11-02-total-after', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: '\\begin{aligned}&2+4+6+8+10\\\\&=30\\end{aligned}' },
        ],
      },
      {
        id: 'da11-02-mean-after', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: '\\bar y_{\\text{後}}=\\frac{30}{5}=6' },
        ],
      },
      {
        id: 'da11-02-x', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "横の値は訂正前も訂正後も同じです。" },
        ],
      },
      {
        id: 'da11-r028-x-mean', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}\\bar x&=\\frac{1+2+3+4+5}{5}\\\\&=\\frac{15}{5}\\\\&=3\\end{aligned}" },
        ],
      },
      {
        id: 'da11-r028-deviation-prompt', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "偏差は、記録の値から、その記録の平均を引いた値です。横の値が3の行を見ます。横の偏差は、横の記録3から横の平均3を引いて0です。訂正前の縦の記録16から、どの平均を引きますか？" },
        ],
      },
      {
        id: 'da11-r028-deviation-label', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "訂正前の縦の偏差" },
        ],
      },
      {
        id: 'da11-r028-deviation-hole', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: "16-" },
          { type: 'choice', itemId: 'da11-r028-previous-y-mean' },
        ],
      },
      {
        id: 'explain-da11-r028-previous-y-mean', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "訂正前の縦の平均は8、訂正後の縦の平均は6です。それぞれの記録から、対応する平均を引きます。" },
        ],
      },
      {
        id: 'da11-r028-deviation-before', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: "\\begin{gathered}\\text{訂正前の縦の偏差}\\\\16-8=8\\end{gathered}" },
        ],
      },
      {
        id: 'da11-r028-deviation-after', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: "\\begin{gathered}\\text{訂正後の縦の偏差}\\\\6-6=0\\end{gathered}" },
        ],
      },
      {
        id: 'da11-r028-read-deviations', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "表の横の値が3の行に、この三つの偏差を並べます。他の行も同じ方法で求めます。表の「前」と「後」は縦の偏差です。" },
        ],
      },
      {
        id: 'da11-02-deviations', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: '\\begin{array}{c|rrr}x&\\text{横}&\\text{前}&\\text{後}\\\\\\hline 1&-2&-6&-4\\\\2&-1&-4&-2\\\\3&0&8&0\\\\4&1&0&2\\\\5&2&2&4\\end{array}' },
        ],
      },
      {
        id: 'da11-02-x-variance-intro', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "表の各列の偏差を二乗して平均します。横の分散を" },
          { type: 'math', latex: "s_x^2" },
          { type: 'text', text: "とします。" },
        ],
      },
      {
        id: 'da11-02-x-variance', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}s_x^2&=\\frac{4+1+0+1+4}{5}\\\\&=\\frac{10}{5}\\\\&=2\\end{aligned}" },
        ],
      },
      {
        id: 'da11-02-y-before', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "訂正前の縦の分散を" },
          { type: 'math', latex: "s_{y,\\text{前}}^2" },
          { type: 'text', text: "とします。表の「前」の列を使います。横の値が3の行では、偏差の二乗は" },
          { type: 'math', latex: "8^2=64" },
          { type: 'text', text: "です。この64が分子の第3項に入ります。" },
        ],
      },
      {
        id: 'da11-02-y-variance-before', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}s_{y,\\text{前}}^2&=\\frac{\\begin{gathered}36+16+64\\\\{}+0+4\\end{gathered}}{5}\\\\&=\\frac{120}{5}\\\\&=24\\end{aligned}" },
        ],
      },
      {
        id: 'da11-02-y-after', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "訂正後の縦の分散を" },
          { type: 'math', latex: "s_{y,\\text{後}}^2" },
          { type: 'text', text: "とします。表の「後」の列を使います。同じ行では、偏差の二乗は" },
          { type: 'math', latex: "0^2=0" },
          { type: 'text', text: "なので、分子の第3項は0です。" },
        ],
      },
      {
        id: 'da11-02-y-variance-after', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}s_{y,\\text{後}}^2&=\\frac{\\begin{gathered}16+4+0\\\\{}+4+16\\end{gathered}}{5}\\\\&=\\frac{40}{5}\\\\&=8\\end{aligned}" },
        ],
      },
      {
        id: 'da11-02-standard-deviations', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "各分散の平方根を取ると、標準偏差になります。横は" },
          { type: 'math', latex: 's_x=\\sqrt{2}' },
          { type: 'text', text: "です。縦は、訂正前が" },
          { type: 'math', latex: '\\mathord{s_{y,\\text{前}}=\\sqrt{24}\\text{、}}' },
          { type: 'text', text: "訂正後が" },
          { type: 'math', latex: 's_{y,\\text{後}}=\\sqrt{8}' },
          { type: 'text', text: "です。" },
        ],
      },
      {
        id: 'da11-02-covariance-intro', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "同じ行の横と縦の偏差を掛けます。最初の行の積は、訂正前が" },
          { type: 'math', latex: '\\mathord{(-2)(-6)=12}' },
          { type: 'text', text: "、訂正後が" },
          { type: 'math', latex: '\\mathord{(-2)(-4)=8}' },
          { type: 'text', text: "です。横の値が3の行は横の偏差が0なので、積は前後とも0です。各行の積を足します。上が訂正前、下が訂正後です。" },
        ],
      },
      {
        id: 'da11-02-product-totals', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: '\\begin{aligned}12+4+0+0+4&=20\\\\8+2+0+2+8&=20\\end{aligned}' },
        ],
      },
      {
        id: 'da11-02-covariance', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: '\\mathord{s_{xy}=\\frac{20}{5}=4}' },
        ],
      },
      {
        id: 'da11-02-ratio', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "積の合計は前後とも20で、件数はともに5です。したがって共分散は前後とも4です。共分散を標準偏差どうしの積で割ると、相関係数になります。" },
        ],
      },
      {
        id: 'da11-02-correlation-definition', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: 'r=\\frac{s_{xy}}{s_xs_y}' },
        ],
      },
      {
        id: 'da11-02-correlation-y', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "相関係数の式の" },
          { type: 'math', latex: 's_y' },
          { type: 'text', text: "には、比べる時点の縦の標準偏差を入れます。" },
        ],
      },
      {
        id: 'ask-da11-r021-changed-factor', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "相関係数の式に入れる三つの量のうち、記録の訂正で変わるのはどれですか？" },
          { type: 'choice', itemId: 'da11-r021-changed-factor' },
        ],
      },
      {
        id: 'explain-da11-r021-changed-factor', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "変わるのは、縦の標準偏差だけです。訂正後は" },
          { type: 'math', latex: '\\sqrt{24}' },
          { type: 'text', text: "から" },
          { type: 'math', latex: '\\sqrt{8}' },
          { type: 'text', text: "に小さくなるので、相関係数の分母が小さくなります。訂正前と訂正後の値を代入します。" },
        ],
      },
      {
        id: 'da11-02-r-before', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}r_{\\text{前}}&=\\frac4{\\sqrt{2}\\sqrt{24}}\\\\&=\\frac4{\\sqrt{48}}\\\\&\\approx0.577\\end{aligned}" },
        ],
      },
      {
        id: 'da11-02-r-after', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}r_{\\text{後}}&=\\frac4{\\sqrt{2}\\sqrt{8}}\\\\&=\\frac4{\\sqrt{16}}\\\\&=1\\end{aligned}" },
        ],
      },
      {
        id: 'da11-02-result', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "訂正後の相関係数は1です。訂正後の5点は " },
          { type: 'math', latex: '\\mathord{y=2x}' },
          { type: 'text', text: " 上に並びます。" },
        ],
      },
      {
        id: 'da11-r038-median-intro', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "縦の値の中央の位置も比べます。中央値は、縦の値を小さい順に並べたときの中央です。" },
        ],
      },
      {
        id: 'da11-02-median', type: 'formula', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}\\text{訂正前}&\\quad 2,4,8,10,16\\\\\\text{訂正後}&\\quad 2,4,6,8,10\\end{aligned}" },
        ],
      },
      {
        id: 'da11-r038-median-result', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "今回は5件なので、小さい順に並べた3番目が中央値です。この例では、中央値も平均と同じ8から6に変わります。相関係数の計算では、先に求めた平均から各値の偏差を取りました。" },
        ],
      },
      {
        id: 'da11-r038-result-figure-intro', type: 'paragraph', exampleFrameId: 'da11-example-correction', derivationId: 'da11-02-calculation', parts: [
          { type: 'text', text: "次の散布図で、訂正後の5点が " },
          { type: 'math', latex: '\\mathord{y=2x}' },
          { type: 'text', text: " 上に並ぶことを、相関係数が1という計算結果と照らし合わせましょう。" },
        ],
      },
      { id: 'scatter-after-answer', type: 'figure', exampleFrameId: 'da11-example-correction', figureId: 'scatter-after-answer' },
      { id: 'read-cumulative', type: 'heading', text: "累積のグラフを読む" },
      {
        id: 'grouped-intro', type: 'paragraph', parts: [
          { type: 'text', text: "別々の100人の集団AとBを調べました。階級は10以上20未満、20以上30未満、30以上40未満です。各境界より小さい値の割合をグラフに表します。" },
        ],
      },
      { id: 'cumulative-graph', type: 'figure', figureId: 'cumulative-graph' },
      {
        id: 'ask-da11-03', type: 'paragraph', parts: [
          { type: 'text', text: "二つの累積のグラフで、30未満の割合はそれぞれ何%ですか？" },
          { type: 'choice', itemId: 'da11-03' },
        ],
      },
      {
        id: 'explain-da11-03', type: 'paragraph', parts: [
          { type: 'text', text: "30未満の割合はAで30%＋40%、Bで20%＋50%です。どちらも70%になります。" },
        ],
      },
      { id: 'cumulative-table', type: 'figure', figureId: 'cumulative-table' },
      {
        id: 'ask-da11-04', type: 'paragraph', parts: [
          { type: 'text', text: "二つの線が30の位置で同じ高さになることから、どこまで判断できますか？" },
          { type: 'choice', itemId: 'da11-04' },
        ],
      },
      {
        id: 'explain-da11-04', type: 'paragraph', parts: [
          { type: 'text', text: "同じ高さが示すのは、その境界までに含まれる割合です。一人ひとりの変化を調べるには、同じ人の二つの値を組にした記録を集めます。" },
        ],
      },
    ],
    items: [
      {
        id: 'da11-01', label: "箱の長さを比べる",
        prompt: "二つの集団の最大値と最小値が同じとき、中央の半分がより広く散らばるのはどちらですか？", answer: "集団A", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'strong',
        choices: [
          "集団A",
          "集団B",
        ],
        wrongChoiceHints: {
          "集団B": "中央の半分を含む箱の左右の端を見比べましょう。",
        },
        hints: ["端から端の長さではなく、第1四分位数から第3四分位数までの長さを読みます。"],
      },
      {
        id: 'da11-02', label: "訂正前後の傾向を比べる",
        prompt: "記録の16を元の値6に訂正します。直線的な傾向がより強いのは、どの散布図ですか？", answer: "訂正した後", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'medium',
        choices: [
          "訂正した後",
          "訂正する前",
          "どちらも同じ",
        ],
        wrongChoiceHints: {
          "訂正する前": "真ん中の点が、ほかの点を通る直線にどれくらい近いか見ましょう。",
          "どちらも同じ": "訂正で真ん中の点の縦の値だけが変わります。",
        },
        hints: ["真ん中の点とほかの四点が、一つの直線上に並ぶか見比べましょう。"],
      },
      {
        id: 'da11-r028-previous-y-mean', label: "訂正前の縦の偏差に使う平均を選ぶ",
        prompt: "訂正前の縦の記録16から、どの平均を引きますか？", answer: "8", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["8", "6", "3"],
        wrongChoiceHints: {
          "6": "6は訂正後の縦の平均です。16は訂正する前の記録です。",
          "3": "3は横の平均です。16は縦の記録です。",
        },
        hints: ["横と縦、訂正前と訂正後のうち、16がどこにあるか確かめましょう。"],
      },
      {
        id: 'da11-r021-changed-factor', label: "訂正で変わる量を選ぶ",
        prompt: "相関係数の式に入れる三つの量のうち、記録の訂正で変わるのはどれですか？", answer: "縦の標準偏差だけ", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["縦の標準偏差だけ", "横の標準偏差だけ", "共分散だけ"],
        wrongChoiceHints: {
          "横の標準偏差だけ": "横の記録は訂正前後でそのままです。横の標準偏差も変わりません。",
          "共分散だけ": "偏差の積の合計と件数は前後で同じです。共分散は変わりません。",
        },
        hints: ["分子に使う値と、分母の二つの値を、前と後で順に比べましょう。"],
      },
      {
        id: 'da11-03', label: "30未満の割合を読む",
        prompt: "二つの累積のグラフで、30未満の割合はそれぞれ何%ですか？", answer: "AもBも70%", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'medium',
        choices: [
          "AもBも70%",
          "AもBも40%",
          "Aは30%、Bは20%",
        ],
        wrongChoiceHints: {
          "AもBも40%": "30未満には、10以上20未満の階級も入ります。",
          "Aは30%、Bは20%": "10以上20未満の値に、次の階級を加えましょう。",
        },
        hints: ["横軸の30に対応する二つの線をたどり、縦の値を読みます。"],
      },
      {
        id: 'da11-04', label: "グラフから言える範囲を選ぶ",
        prompt: "二つの線が30の位置で同じ高さになることから、どこまで判断できますか？", answer: "30未満の割合は等しい。個人ごとの変化には、同じ人を対応させた記録が必要", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "30未満の割合は等しい。個人ごとの変化には、同じ人を対応させた記録が必要",
          "一人ひとりの値は変わっていない",
          "すべての階級で割合が等しい",
          "平均と中央値の両方が等しい",
        ],
        wrongChoiceHints: {
          "一人ひとりの値は変わっていない": "この二集団で個人を対応させた記録はありますか。",
          "すべての階級で割合が等しい": "横軸の20では、二つの線の高さは同じですか。",
          "平均と中央値の両方が等しい": "30未満の割合一つで、すべての値の並び方が決まりますか。",
        },
        hints: ["線が重なる一つの位置で分かることと、個人を追って分かることを分けましょう。"],
      },
    ],
  }],
}

export const [mathDataAnalysisDa11Unit] = validateTextbookUnits([rawDa11Unit])
