import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa06Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da06',
  revision: 7,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA06',
    orderInChapter: 6,
    sourcePages: [153, 154, 155, 156],
  },
  title: '共分散と相関係数',
  source: {
    type: 'reference',
    label: '啓林館版 深進数学Ⅰ 第5章 第1節 相関係数',
    rightsNote: '準拠ガイド p.180–182 の範囲を参照。本文・図表・係数の範囲の導出は新規制作。',
  },
  objectives: [
    '偏差の積を平均して共分散を求める',
    '相関係数の符号、強さ、計算できる条件を読み分ける',
    '軸の交換と単位の変更の影響、係数の範囲を式から説明する',
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'centered-original',
        src: '/assets/math/textbook/data-analysis/da06/centered-original.svg',
        alt: "A(1,1)、B(2,3)、C(3,2)。縦の補助線は横の平均x=2、横の補助線は縦の平均y=2。",
        overlays: [],
      },
      {
        id: 'complete-products',
        src: '/assets/math/textbook/data-analysis/da06/complete-products.svg',
        alt: "A(1,1)は横と縦の偏差が−1、−1で積は1。B(2,3)は0、1で積は0。C(3,2)は1、0で積は0。",
        overlays: [],
      },
      {
        id: 'positive-rescale',
        src: '/assets/math/textbook/data-analysis/da06/positive-rescale.svg',
        alt: "点(1,1)、(2,3)、(3,2)を、xだけ100倍して点(100,1)、(200,3)、(300,2)に換えた図。",
        overlays: [],
      },
      {
        id: 'compare-strength',
        src: '/assets/math/textbook/data-analysis/da06/compare-strength.svg',
        alt: "同じ目盛りの図Aと図B。横の値はどちらも1、2、3、4、5。図Aの縦の値は順に6、4、5、3、2。図Bの縦の値は順に2、4、6、3、5。",
        overlays: [],
      },
      {
        id: 'constant-x',
        src: '/assets/math/textbook/data-analysis/da06/constant-x.svg',
        alt: "点(2,1)、(2,2)、(2,3)は横の値が2で、縦一列に並ぶ。",
        overlays: [],
      },
      {
        id: 'axes-swapped',
        src: '/assets/math/textbook/data-analysis/da06/axes-swapped.svg',
        alt: "元の図は(1,1)、(2,3)、(3,2)。軸を交換した図は(1,1)、(3,2)、(2,3)。各組を保ったままxとyを交換。",
        overlays: [],
      },
      {
        id: 'negative-rescale',
        src: '/assets/math/textbook/data-analysis/da06/negative-rescale.svg',
        alt: "元の点(1,1)、(2,3)、(3,2)が、xだけを−2倍して5を足すと(3,1)、(1,3)、(−1,2)に変わる。",
        overlays: [],
      },
      {
        id: 'perfect-lines',
        src: '/assets/math/textbook/data-analysis/da06/perfect-lines.svg',
        alt: "右上がりの同一直線に(1,1)、(2,2)、(3,3)があり、上の図は相関係数1。右下がりの同一直線に(1,3)、(2,2)、(3,1)があり、下の図は相関係数−1。",
        overlays: [],
      },
    ],
    readingFlow: [
      { id: 'paired-deviations', type: 'heading', text: "同じ点の二つの偏差を掛ける", exampleFrameId: "da06-example-covariance", exampleLabel: "例題" },
      {
        id: 'intro', type: 'paragraph', exampleFrameId: "da06-example-covariance", parts: [
          { type: 'text', text: "点A(1,1)、B(2,3)、C(3,2)があります。Aの横の偏差と縦の偏差の積を求めましょう。" },
        ],
      },
      { id: 'da06-r039-covariance-solution', type: 'marker', kind: 'solution', text: '解法', exampleFrameId: "da06-example-covariance" },
      {
        id: "da06-r039-coordinate-mean-intro", type: "paragraph", exampleFrameId: "da06-example-covariance", derivationId: "da06-01-calculation", parts: [
          { type: "text", text: "各点の最初の数が横、二番目が縦の値です。各軸の三つの値を足し、点の数3で割ります。" },
        ],
      },
      {
        id: 'da06-coordinate-means', type: 'formula', exampleFrameId: "da06-example-covariance", derivationId: "da06-01-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
          { left: [4], relation: "=", right: [5] },
          { left: [], relation: "=", right: [6], continuation: true },
          { left: [], relation: "=", right: [7], continuation: true },
        ], parts: [
          { type: 'math', latex: "\\bar x" },
          { type: 'math', latex: "\\frac{1+2+3}{3}" },
          { type: 'math', latex: "\\frac{6}{3}" },
          { type: 'math', latex: "2" },
          { type: 'math', latex: "\\bar y" },
          { type: 'math', latex: "\\frac{1+3+2}{3}" },
          { type: 'math', latex: "\\frac{6}{3}" },
          { type: 'math', latex: "2" },
        ],
      },
      { id: 'centered-original', type: 'figure', figureId: 'centered-original', exampleFrameId: "da06-example-covariance" },
      {
        id: "da06-center-lines", type: "paragraph", exampleFrameId: "da06-example-covariance", derivationId: "da06-01-calculation", parts: [
          { type: "text", text: "縦の破線は横の平均" },
          { type: "math", latex: "x=2" },
          { type: "text", text: "、横の破線は縦の平均" },
          { type: "math", latex: "y=2" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: "da06-first-deviation-definition", type: "paragraph", exampleFrameId: "da06-example-covariance", derivationId: "da06-01-calculation", parts: [
          { type: "text", text: "偏差は、座標から同じ軸の平均を引いた差です。Aの横の偏差は、次の式で表します。" },
        ],
      },
      {
        id: 'da06-a-x-deviation', type: 'formula', exampleFrameId: "da06-example-covariance", derivationId: "da06-01-calculation", axisRows: [
          { left: [0], relation: "=", right: [1, 2] },
          { left: [], relation: "=", right: [3], continuation: true },
          { left: [], relation: "=", right: [4], continuation: true },
        ], parts: [
          { type: 'math', latex: "d_{Ax}" },
          { type: 'math', latex: "x_A-" },
          { type: 'choice', itemId: "da06-r039-a-x-mean" },
          { type: 'math', latex: "1-2" },
          { type: 'math', latex: "-1" },
        ],
      },
      {
        id: 'da06-a-y-intro', type: 'paragraph', exampleFrameId: "da06-example-covariance", derivationId: "da06-01-calculation", parts: [
          { type: 'text', text: "負の1は縦の破線より左へ1を表します。Aの縦の値は二番目の1です。横の破線の高さを読み、縦の偏差の引き算に入れます。" },
        ],
      },
      {
        id: 'da06-a-y-deviation', type: 'formula', exampleFrameId: "da06-example-covariance", derivationId: "da06-01-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2, 3], continuation: true },
          { left: [], relation: "=", right: [4], continuation: true },
        ], parts: [
          { type: 'math', latex: "d_{Ay}" },
          { type: 'math', latex: "y_A-\\bar y" },
          { type: 'math', latex: "1-" },
          { type: 'choice', itemId: "da06-redesign-a-y-mean" },
          { type: 'math', latex: "-1" },
        ],
      },
      {
        id: 'da06-r039-a-y-direction', type: 'paragraph', exampleFrameId: "da06-example-covariance", derivationId: "da06-01-calculation", parts: [
          { type: 'text', text: "こちらの負の1は、横の破線より下へ1を表します。" },
        ],
      },
      {
        id: 'da06-a-product-intro', type: 'paragraph', exampleFrameId: "da06-example-covariance", derivationId: "da06-01-calculation", parts: [
          { type: 'text', text: "Aの偏差の積を " },
          { type: 'math', latex: "p_A" },
          { type: 'text', text: " とします。Aの横の偏差に、同じ点のもう一方の偏差を掛けます。" },
        ],
      },
      {
        id: 'da06-01-product', type: 'formula', exampleFrameId: "da06-example-covariance", derivationId: "da06-01-calculation", axisRows: [
          // Reserve room for the substituted product while its row is still hidden.
          { left: [0], relation: "=", right: [1, 2, 3] },
          { left: [], relation: "=", right: [4], continuation: true },
          { left: [], relation: "=", right: [5], continuation: true },
        ], parts: [
          { type: 'math', latex: "p_A" },
          { type: 'math', latex: "d_{Ax}\\times" },
          { type: 'choice', itemId: "da06-r039-a-product-factor" },
          { type: 'math', latex: "\\quad" },
          { type: 'math', latex: "(-1)\\times(-1)" },
          { type: 'choice', itemId: "da06-01" },
        ],
      },
      {
        id: 'explain-da06-01', type: 'paragraph', exampleFrameId: "da06-example-covariance", derivationId: "da06-01-calculation", parts: [
          { type: 'text', text: "Aの偏差の積は1です。Aは二本の平均線より左下なので、どちらの偏差も負で、掛けると正になります。" },
        ],
      },
      {
        id: 'ask-da06-r039-zero-axes', type: 'paragraph', exampleFrameId: "da06-example-covariance", derivationId: "da06-02-calculation", parts: [
          { type: 'text', text: "Bは縦の破線に、Cは横の破線に乗っています。偏差が0になる軸の組み合わせは" },
          { type: 'choice', itemId: "da06-r039-zero-axes" },
          { type: 'text', text: "です。" },
        ],
      },
      {
        id: 'da06-b-y-intro', type: 'paragraph', exampleFrameId: "da06-example-covariance", derivationId: "da06-02-calculation", parts: [
          { type: 'text', text: "B(2,3)は横の値が横の平均と同じです。C(3,2)は縦の値が縦の平均と同じです。" },
        ],
      },
      {
        id: 'da06-b-calculation', type: 'formula', exampleFrameId: "da06-example-covariance", derivationId: "da06-02-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [2], relation: "=", right: [3] },
          { left: [4], relation: "=", right: [5] },
        ], parts: [
          { type: 'math', latex: "d_{Bx}" },
          { type: 'math', latex: "2-2=0" },
          { type: 'math', latex: "d_{By}" },
          { type: 'math', latex: "3-2=1" },
          { type: 'math', latex: "p_B" },
          { type: 'math', latex: "0\\times1=0" },
        ],
      },
      {
        id: 'da06-c-calculation', type: 'formula', exampleFrameId: "da06-example-covariance", derivationId: "da06-02-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [2], relation: "=", right: [3] },
          { left: [4], relation: "=", right: [5] },
        ], parts: [
          { type: 'math', latex: "d_{Cx}" },
          { type: 'math', latex: "3-2=1" },
          { type: 'math', latex: "d_{Cy}" },
          { type: 'math', latex: "2-2=0" },
          { type: 'math', latex: "p_C" },
          { type: 'math', latex: "1\\times0=0" },
        ],
      },
      { id: 'complete-products', type: 'figure', figureId: 'complete-products', exampleFrameId: "da06-example-covariance" },
      {
        id: 'da06-pair-count-prompt', type: 'paragraph', exampleFrameId: "da06-example-covariance", derivationId: "da06-02-calculation", parts: [
          { type: 'text', text: "積の平均には、A・B・Cから一つずつ取った積を使います。合計を何組分で割りますか？" },
        ],
      },
      {
        id: 'da06-pair-count', type: 'formula', exampleFrameId: 'da06-example-covariance', derivationId: 'da06-02-calculation',
        denominatorChoiceId: 'da06-r025-pair-count', denominatorLeftLatex: 's_{xy}', parts: [
          { type: 'math', latex: 'p_A+p_B+p_C' },
          { type: 'choice', itemId: 'da06-r025-pair-count' },
        ],
      },
      {
        id: 'da06-pair-values', type: 'paragraph', exampleFrameId: "da06-example-covariance", derivationId: "da06-02-calculation", parts: [
          { type: 'text', text: "表のA・B・Cの順に、積の1・0・0を入れます。" },
        ],
      },
      {
        id: 'da06-02-average', type: 'formula', exampleFrameId: "da06-example-covariance", derivationId: "da06-02-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: "s_{xy}" },
          { type: 'math', latex: "\\frac{1+0+0}{3}" },
          { type: 'choice', itemId: "da06-02" },
        ],
      },
      {
        id: 'da06-02-result', type: 'paragraph', exampleFrameId: "da06-example-covariance", derivationId: "da06-02-calculation", parts: [
          { type: 'text', text: "三つの積を一組あたりにすると " },
          { type: 'math', latex: "\\frac{1}{3}" },
          { type: 'text', text: " です。この平均を共分散といいます。" },
        ],
      },
      {
        id: 'da06-r039-sxy-definition', type: 'formula', exampleFrameId: "da06-example-covariance", derivationId: "da06-02-calculation", equationNumber: 3, axisRows: [{ left: [0], relation: "=", right: [1] }], parts: [
          { type: 'math', latex: "s_{xy}" },
          { type: 'math', latex: "\\overline{(x-\\bar x)(y-\\bar y)}" },
        ],
      },
      {
        id: 'da06-r039-sxy-overline', type: 'paragraph', exampleFrameId: "da06-example-covariance", derivationId: "da06-02-calculation", parts: [
          { type: 'text', text: "横線は、各組で作った積の平均を表します。" },
        ],
      },
      { id: 'da06-r027-positive-heading', type: 'heading', text: "横の値だけを100倍する", exampleFrameId: "da06-example-positive-rescale", exampleLabel: "例題" },
      {
        id: "da06-r027-positive-intro", type: "paragraph", exampleFrameId: "da06-example-positive-rescale", parts: [
          { type: "text", text: "横の値だけを100倍し、その値を" },
          { type: "math", latex: "x'" },
          { type: "text", text: "とします。" },
        ],
      },
      {
        id: "da06-positive-axis-values", type: "paragraph", exampleFrameId: "da06-example-positive-rescale", parts: [
          { type: "text", text: "横の値1、2、3は100、200、300になります。縦の値はそのままです。" },
        ],
      },
      { id: 'da06-r039-positive-solution', type: 'marker', kind: 'solution', text: '解法', exampleFrameId: "da06-example-positive-rescale" },
      {
        id: 'da06-r027-positive-mean', type: 'formula', exampleFrameId: "da06-example-positive-rescale", derivationId: "da06-03-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "\\overline{x'}" },
          { type: 'math', latex: "\\frac{100+200+300}{3}" },
          { type: 'math', latex: "\\frac{600}{3}" },
          { type: 'choice', itemId: "da06-r027-positive-mean" },
        ],
      },
      {
        id: 'da06-r027-positive-mean-result', type: 'formula', exampleFrameId: "da06-example-positive-rescale", derivationId: "da06-03-calculation", axisRows: [{ left: [0], relation: "=", right: [1] }], parts: [
          { type: 'math', latex: "\\overline{x'}" },
          { type: 'math', latex: "200=100\\bar x" },
        ],
      },
      {
        id: "da06-r027-positive-difference-intro", type: "paragraph", exampleFrameId: "da06-example-positive-rescale", derivationId: "da06-03-calculation", parts: [
          { type: "text", text: "変換後の横の値から、新しい平均を引きます。" },
        ],
      },
      {
        id: 'da06-03-scale-deviation', type: 'formula', exampleFrameId: "da06-example-positive-rescale", derivationId: "da06-03-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2, 3], continuation: true },
        ], parts: [
          { type: 'math', latex: "x'-\\overline{x'}" },
          { type: 'math', latex: "100x-100\\bar x" },
          { type: 'choice', itemId: "da06-r039-positive-factor" },
          { type: 'math', latex: "(x-\\bar x)" },
        ],
      },
      {
        id: 'da06-r027-positive-a', type: 'paragraph', exampleFrameId: "da06-example-positive-rescale", derivationId: "da06-03-calculation", parts: [
          { type: 'text', text: "縦の偏差は変わらないので、各組の積では横の偏差にだけ100が掛かります。" },
        ],
      },
      {
        id: 'da06-03-average', type: 'paragraph', exampleFrameId: "da06-example-positive-rescale", derivationId: "da06-03-calculation", parts: [
          { type: 'text', text: "式(3)で、A・B・Cの偏差の積を" },
          { type: 'math', latex: "p_A,p_B,p_C" },
          { type: 'text', text: "とします。どの積にも共通の倍率が掛かるので、和の外にくくり出せます。" },
        ],
      },
      {
        id: 'da06-r027-positive-before', type: 'formula', exampleFrameId: "da06-example-positive-rescale", derivationId: "da06-03-calculation", axisRows: [{ left: [0], relation: "=", right: [1] }], parts: [
          { type: 'math', latex: "s_{x'y}" },
          { type: 'math', latex: "\\overline{100(x-\\bar x)(y-\\bar y)}" },
        ],
      },
      {
        id: 'ask-da06-03', type: 'paragraph', exampleFrameId: "da06-example-positive-rescale", derivationId: "da06-03-calculation", parts: [
          { type: 'text', text: "どの組にも共通する倍率を平均の外に出すと、共分散は" },
          { type: 'choice', itemId: "da06-03" },
          { type: 'text', text: "。" },
        ],
      },
      {
        id: 'da06-positive-average-check', type: 'formula', exampleFrameId: "da06-example-positive-rescale", derivationId: "da06-03-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: "s_{x'y}" },
          { type: 'math', latex: "\\frac{100p_A+100p_B+100p_C}{3}" },
          { type: 'math', latex: "100\\frac{p_A+p_B+p_C}{3}" },
        ],
      },
      {
        id: 'da06-03-covariance', type: 'formula', exampleFrameId: "da06-example-positive-rescale", derivationId: "da06-03-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "s_{x'y}" },
          { type: 'math', latex: "100\\overline{(x-\\bar x)(y-\\bar y)}" },
          { type: 'math', latex: "100s_{xy}" },
          { type: 'math', latex: "\\frac{100}{3}" },
        ],
      },
      {
        id: 'explain-da06-03', type: 'paragraph', exampleFrameId: "da06-example-positive-rescale", derivationId: "da06-03-calculation", parts: [
          { type: 'text', text: "共分散は100倍です。観測点の個数は変わらず、各組の積だけが100倍になりました。" },
        ],
      },
      { id: 'positive-rescale', type: 'figure', figureId: 'positive-rescale', exampleFrameId: "da06-example-positive-rescale" },
      { id: 'calculate-r', type: 'heading', text: "相関係数を計算して意味を読む" },
      { id: 'da06-example-correlation-heading', type: 'heading', text: "標準偏差から相関係数を求める", exampleFrameId: "da06-example-correlation", exampleLabel: "例題6" },
      {
        id: 'da06-example-correlation-prompt', type: 'paragraph', exampleFrameId: "da06-example-correlation", parts: [
          { type: 'text', text: "変換前の3点の相関係数を求めます。" },
        ],
      },
      { id: 'da06-r039-correlation-solution', type: 'marker', kind: 'solution', text: '解法', exampleFrameId: "da06-example-correlation" },
      {
        id: "notation", type: "paragraph", exampleFrameId: "da06-example-correlation", derivationId: "da06-04-calculation", parts: [
          { type: "text", text: "共分散を" },
          { type: "math", latex: "s_{xy}" },
          { type: "text", text: "、標準偏差を横は" },
          { type: "math", latex: "s_x" },
          { type: "text", text: "、縦は" },
          { type: "math", latex: "s_y" },
          { type: "text", text: "とします。" },
        ],
      },
      {
        id: "da06-correlation-condition", type: "paragraph", exampleFrameId: "da06-example-correlation", derivationId: "da06-04-calculation", parts: [
          { type: "math", latex: "s_x,s_y" },
          { type: "text", text: "がともに正なら、相関係数" },
          { type: "math", latex: "r" },
          { type: "text", text: "は次の式で求めます。" },
        ],
      },
      {
        id: 'r-definition', type: 'formula', exampleFrameId: "da06-example-correlation", derivationId: "da06-04-calculation",
        equationNumber: 4, axisRows: [{ left: [0], relation: "=", right: [1] }], parts: [
          { type: 'math', latex: "r" },
          { type: 'math', latex: "\\frac{s_{xy}}{s_xs_y}" },
        ],
      },
      {
        id: 'da06-04-variance-inputs', type: 'paragraph', exampleFrameId: "da06-example-correlation", derivationId: "da06-04-calculation", parts: [
          { type: 'text', text: "分子の共分散は " },
          { type: 'math', latex: "\\frac{1}{3}" },
          { type: 'text', text: " です。次は分母に使う標準偏差を求めます。" },
        ],
      },
      {
        id: 'da06-04-variance-operation', type: 'paragraph', exampleFrameId: "da06-example-correlation", derivationId: "da06-04-calculation", parts: [
          { type: 'text', text: "A・B・Cの順に、横と縦それぞれの偏差を二乗して平均します。" },
        ],
      },
      {
        id: 'da06-04-x-variance', type: 'formula', exampleFrameId: "da06-example-correlation", derivationId: "da06-04-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "s_x^2" },
          { type: 'math', latex: "\\frac{(-1)^2+0^2+1^2}{3}" },
          { type: 'math', latex: "\\frac{1+0+1}{3}" },
          { type: 'math', latex: "\\frac{2}{3}" },
        ],
      },
      {
        id: 'da06-04-y-variance', type: 'formula', exampleFrameId: "da06-example-correlation", derivationId: "da06-04-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "s_y^2" },
          { type: 'math', latex: "\\frac{(-1)^2+1^2+0^2}{3}" },
          { type: 'math', latex: "\\frac{1+1+0}{3}" },
          { type: 'math', latex: "\\frac{2}{3}" },
        ],
      },
      {
        id: 'da06-04-standard-deviation-intro', type: 'paragraph', exampleFrameId: "da06-example-correlation", derivationId: "da06-04-calculation", parts: [
          { type: 'text', text: "分散の非負の平方根が標準偏差です。" },
        ],
      },
      {
        id: 'da06-04-standard-deviations', type: 'formula', exampleFrameId: "da06-example-correlation", derivationId: "da06-04-calculation", axisRows: [{ left: [0], relation: "=", right: [1] }], parts: [
          { type: 'math', latex: "s_x" },
          { type: 'math', latex: "s_y=\\sqrt{\\frac{2}{3}}" },
        ],
      },
      {
        id: 'da06-04-denominator-prompt', type: 'paragraph', exampleFrameId: "da06-example-correlation", derivationId: "da06-04-calculation", parts: [
          { type: 'text', text: "式(4)の分母は、横と縦の標準偏差の積です。" },
        ],
      },
      {
        id: 'da06-04-denominator', type: 'formula', exampleFrameId: "da06-example-correlation", derivationId: "da06-04-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: "s_xs_y" },
          { type: 'math', latex: "\\sqrt{\\frac{2}{3}}\\times\\sqrt{\\frac{2}{3}}" },
          { type: 'choice', itemId: "da06-r007-denominator" },
        ],
      },
      {
        id: 'da06-04-positive-denominator', type: 'paragraph', exampleFrameId: "da06-example-correlation", derivationId: "da06-04-calculation", parts: [
          { type: 'text', text: "式(4)に共分散と標準偏差の積を入れます。分数で割るときは、割る数の逆数を掛けます。" },
        ],
      },
      {
        id: 'da06-r039-reciprocal', type: 'formula', exampleFrameId: "da06-example-correlation", derivationId: "da06-04-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3, 4], continuation: true },
          { left: [], relation: "=", right: [5], continuation: true },
          { left: [], relation: "=", right: [6], continuation: true },
          { left: [], relation: "=", right: [7], continuation: true },
        ], parts: [
          { type: 'math', latex: "r" },
          { type: 'math', latex: "\\frac{\\frac{1}{3}}{\\frac{2}{3}}" },
          { type: 'math', latex: "\\frac{1}{3}\\div\\frac{2}{3}" },
          { type: 'math', latex: "\\frac{1}{3}\\times" },
          { type: 'choice', itemId: "da06-r039-reciprocal" },
          { type: 'math', latex: "\\frac{1\\times3}{3\\times2}" },
          { type: 'math', latex: "\\frac{3}{6}" },
          { type: 'choice', itemId: "da06-04" },
        ],
      },
      {
        id: 'explain-da06-04', type: 'paragraph', exampleFrameId: "da06-example-correlation", derivationId: "da06-04-calculation", parts: [
          { type: 'text', text: "相関係数は " },
          { type: 'math', latex: "\\frac{1}{2}" },
          { type: 'text', text: " です。正の符号は、点が全体として右上がりに並ぶ傾向を表します。" },
        ],
      },
      {
        id: "da06-r027-positive-r-intro", type: "paragraph", derivationId: "da06-04-calculation", parts: [
          { type: "text", text: "横の標準偏差の倍率を求めます。まず横の偏差を二乗します。" },
        ],
      },
      {
        id: "da06-positive-deviation-symbols", type: "paragraph", derivationId: "da06-04-calculation", parts: [
          { type: "text", text: "元の横の偏差を" },
          { type: "math", latex: "d_x" },
          { type: "text", text: "、変換後を" },
          { type: "math", latex: "d_x'" },
          { type: "text", text: "とします。" },
        ],
      },
      {
        id: 'da06-positive-deviation-and-variance', type: 'formula', derivationId: "da06-04-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [2], relation: "=", right: [3] },
          { left: [], relation: "=", right: [4], continuation: true },
        ], parts: [
          { type: 'math', latex: "d_x'" },
          { type: 'math', latex: "100d_x" },
          { type: 'math', latex: "s_{x'}^2" },
          { type: 'math', latex: "\\overline{(100d_x)^2}" },
          { type: 'math', latex: "100^2s_x^2" },
        ],
      },
      {
        id: 'da06-positive-standard-deviation', type: 'formula', derivationId: "da06-04-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: "s_{x'}" },
          { type: 'math', latex: "\\sqrt{100^2s_x^2}" },
          { type: 'math', latex: "100s_x" },
        ],
      },
      {
        id: 'da06-positive-r-substitution', type: 'paragraph', derivationId: "da06-04-calculation", parts: [
          { type: 'text', text: "縦の標準偏差は変わりません。先ほど求めた共分散と、横・縦の標準偏差を式(4)に入れます。" },
        ],
      },
      {
        id: 'da06-r027-positive-r', type: 'formula', derivationId: "da06-04-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "r'" },
          { type: 'math', latex: "\\frac{100s_{xy}}{(100s_x)s_y}" },
          { type: 'math', latex: "\\frac{s_{xy}}{s_xs_y}" },
          { type: 'math', latex: "r" },
        ],
      },
      { id: 'compare-strength', type: 'figure', figureId: 'compare-strength' },
      {
        id: "da06-05-axis-scale", type: "paragraph", derivationId: "da06-05-calculation", parts: [
          { type: "text", text: "図Aと図Bは同じ目盛りです。" },
        ],
      },
      {
        id: "da06-05-coefficient-values", type: "paragraph", derivationId: "da06-05-calculation", parts: [
          { type: "text", text: "図Aの相関係数は" },
          { type: "math", latex: "-0.9" },
          { type: "text", text: "、図Bは" },
          { type: "math", latex: "+0.5" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: "ask-da06-05", type: "paragraph", derivationId: "da06-05-calculation", parts: [
          { type: "text", text: "符号で向き、絶対値で直線的な傾向の強さを読みます。より直線的な傾向を表すのは" },
          { type: "choice", itemId: "da06-05" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'da06-05-magnitudes', type: 'formula', derivationId: "da06-05-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [2], relation: "=", right: [3] },
          { left: [4], relation: ">", right: [5] },
        ], parts: [
          { type: 'math', latex: "|-0.9|" },
          { type: 'math', latex: "0.9" },
          { type: 'math', latex: "|+0.5|" },
          { type: 'math', latex: "0.5" },
          { type: 'math', latex: "0.9" },
          { type: 'math', latex: "0.5" },
        ],
      },
      {
        id: 'explain-da06-05', type: 'paragraph', derivationId: "da06-05-calculation", parts: [
          { type: 'text', text: "図Aの相関係数の絶対値は0.9、図Bは0.5です。絶対値の大きい図Aの方が、直線に沿う傾向が強いと分かります。" },
        ],
      },
      { id: 'constant-x', type: 'figure', figureId: 'constant-x' },
      {
        id: "da06-06-intro", type: "paragraph", derivationId: "da06-06-calculation", parts: [
          { type: "text", text: "横の値がすべて" },
          { type: "math", latex: "a" },
          { type: "text", text: "なら、横の平均も" },
          { type: "math", latex: "a" },
          { type: "text", text: "です。各点の偏差は" },
          { type: "math", latex: "a-a=0" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: "da06-constant-standard-deviation", type: "paragraph", derivationId: "da06-06-calculation", parts: [
          { type: "text", text: "横の標準偏差は、偏差の二乗の平均の平方根です。" },
        ],
      },
      {
        id: 'da06-r039-constant-x-sd', type: 'formula', derivationId: "da06-06-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
          { left: [], relation: "=", right: [4], continuation: true },
        ], parts: [
          { type: 'math', latex: "s_x" },
          { type: 'math', latex: "\\sqrt{\\overline{(x-\\bar x)^2}}" },
          { type: 'math', latex: "\\sqrt{\\overline{0^2}}" },
          { type: 'math', latex: "\\sqrt{0}" },
          { type: 'choice', itemId: "da06-r039-constant-x-sd" },
        ],
      },
      {
        id: 'da06-06-substitute-denominator', type: 'paragraph', derivationId: "da06-06-calculation", parts: [
          { type: 'text', text: "式(4)の分母 " },
          { type: 'math', latex: "s_xs_y" },
          { type: 'text', text: " に、横の標準偏差を入れます。" },
        ],
      },
      {
        id: 'da06-06-judgment-intro', type: 'paragraph', derivationId: "da06-06-calculation", parts: [
          { type: 'text', text: "分母と相関係数を確かめます。" },
        ],
      },
      {
        id: 'ask-da06-06', type: 'paragraph', derivationId: "da06-06-calculation", parts: [
          { type: 'choice', itemId: "da06-06" },
        ],
      },
      {
        id: 'da06-06-denominator', type: 'formula', derivationId: "da06-06-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: "s_xs_y" },
          { type: 'math', latex: "0\\cdot s_y" },
          { type: 'math', latex: "0" },
        ],
      },
      {
        id: 'explain-da06-06', type: 'paragraph', derivationId: "da06-06-calculation", parts: [
          { type: 'text', text: "分母が0になり、相関係数は定義できません。" },
        ],
      },
      {
        id: 'da06-06-constant-axis-reminder', type: 'paragraph', parts: [
          { type: 'text', text: "図では、横の値がすべて同じでした。" },
        ],
      },
      {
        id: "zero-example", type: "paragraph", parts: [
          { type: "text", text: "前の単元で見た、中央が低い散布図を思い出します。" },
        ],
      },
      {
        id: 'da06-zero-pair-positions', type: 'paragraph', parts: [
          { type: 'text', text: "横の平均は40です。20と60、30と50の点は、組ごとに同じ高さです。" },
        ],
      },
      {
        id: 'da06-zero-pair-deviations', type: 'paragraph', parts: [
          { type: 'text', text: "組の中では、横の偏差は大きさが同じで符号が逆です。縦の偏差は同じです。" },
        ],
      },
      {
        id: "da06-zero-pair-cancellation", type: "paragraph", parts: [
          { type: "text", text: "組ごとに偏差の積が打ち消し合います。中央の点は横の偏差が0です。" },
        ],
      },
      {
        id: "da06-zero-correlation-result", type: "paragraph", parts: [
          { type: "text", text: "積の平均、つまり共分散は0です。両方の値にばらつきがあるので、標準偏差はどちらも正です。" },
        ],
      },
      {
        id: 'da06-zero-curved-reminder', type: 'paragraph', parts: [
          { type: 'text', text: "相関係数は0です。この散布図には曲がった傾向が見えます。" },
        ],
      },
      { id: 'properties', type: 'heading', text: "軸を入れ替えたり、値を変換したりする" },
      {
        id: 'da06-07-product-intro', type: 'paragraph', derivationId: "da06-07-calculation", parts: [
          { type: 'text', text: "横と縦を入れ替えると、元の縦が横になります。" },
        ],
      },
      {
        id: 'da06-07-product-order', type: 'paragraph', derivationId: 'da06-07-calculation', parts: [
          { type: 'text', text: "この順で、式(3)の偏差の積を書きます。" },
        ],
      },
      {
        id: 'da06-r039-swapped-factor', type: 'formula', derivationId: 'da06-07-calculation', parts: [
          { type: 'math', latex: '(y-\\bar y)\\times(' },
          { type: 'choice', itemId: 'da06-r039-swapped-factor' },
          { type: 'math', latex: ')' },
        ],
      },
      {
        id: 'da06-07-product', type: 'formula', derivationId: "da06-07-calculation", axisRows: [{ left: [0], relation: "=", right: [1] }], parts: [
          { type: 'math', latex: "(y-\\bar y)(x-\\bar x)" },
          { type: 'math', latex: "(x-\\bar x)(y-\\bar y)" },
        ],
      },
      {
        id: 'da06-r038-swapped-denominator', type: 'paragraph', derivationId: "da06-07-calculation", parts: [
          { type: 'text', text: "各組の積が同じだから、その平均も同じです。" },
        ],
      },
      {
        id: 'da06-07-swapped-standard-deviations', type: 'paragraph', derivationId: "da06-07-calculation", parts: [
          { type: 'text', text: "二つの標準偏差はともに正です。交換後の式(4)の分母は " },
          { type: 'math', latex: "s_y s_x" },
          { type: 'text', text: " です。" },
        ],
      },
      {
        id: 'ask-da06-07', type: 'paragraph', derivationId: "da06-07-calculation", parts: [
          { type: 'text', text: "交換前後の相関係数を比べます。" },
          { type: 'choice', itemId: "da06-07" },
        ],
      },
      {
        id: 'da06-07-product-invariance', type: 'paragraph', derivationId: 'da06-07-calculation', parts: [
          { type: 'text', text: "積は、掛ける順を替えても同じです。" },
        ],
      },
      {
        id: 'da06-07-denominator', type: 'formula', derivationId: "da06-07-calculation", axisRows: [{ left: [0], relation: "=", right: [1] }], parts: [
          { type: 'math', latex: "s_ys_x" },
          { type: 'math', latex: "s_xs_y" },
        ],
      },
      {
        id: 'explain-da06-07', type: 'paragraph', derivationId: "da06-07-calculation", parts: [
          { type: 'text', text: "共分散も分母も同じなので、相関係数は同じ値です。" },
        ],
      },
      { id: 'axes-swapped', type: 'figure', figureId: 'axes-swapped' },
      {
        id: 'da06-07-result', type: 'paragraph', derivationId: "da06-07-calculation", parts: [
          { type: 'text', text: "点ごとに座標を交換しても、同じ観測点の組です。" },
        ],
      },
      { id: 'da06-r027-negative-heading', type: 'heading', text: "横の値を−2倍して5を足す", exampleFrameId: "da06-example-negative-rescale", exampleLabel: "例題" },
      {
        id: 'da06-r027-negative-intro', type: 'paragraph', exampleFrameId: "da06-example-negative-rescale", parts: [
          { type: 'text', text: "元の横の値を " },
          { type: 'math', latex: "x'=-2x+5" },
          { type: 'text', text: " とし、縦の値は変えません。相関係数はどう変わるでしょうか。" },
        ],
      },
      { id: 'da06-r039-negative-solution', type: 'marker', kind: 'solution', text: '解法', exampleFrameId: "da06-example-negative-rescale" },
      {
        id: 'da06-negative-values-intro', type: 'paragraph', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", parts: [
          { type: 'math', latex: "x'=-2x+5" },
          { type: 'text', text: "に" },
          { type: 'math', latex: "x=1,2,3" },
          { type: 'text', text: "を順に入れます。" },
        ],
      },
      {
        id: 'da06-negative-values', type: 'formula', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [2], relation: "=", right: [3] },
          { left: [4], relation: "=", right: [5] },
        ], parts: [
          { type: 'math', latex: "-2\\cdot1+5" },
          { type: 'math', latex: "3" },
          { type: 'math', latex: "-2\\cdot2+5" },
          { type: 'math', latex: "1" },
          { type: 'math', latex: "-2\\cdot3+5" },
          { type: 'math', latex: "-1" },
        ],
      },
      {
        id: 'da06-r027-negative-mean', type: 'formula', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: "\\overline{x'}" },
          { type: 'math', latex: "\\frac{3+1-1}{3}" },
          { type: 'math', latex: "1" },
        ],
      },
      {
        id: 'da06-negative-mean-general-intro', type: 'paragraph', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", parts: [
          { type: 'text', text: "平均でも、三つに共通する定数と倍率を外に出せます。" },
        ],
      },
      {
        id: 'da06-r039-negative-mean-general', type: 'formula', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "\\overline{x'}" },
          { type: 'math', latex: "-2\\bar x+5" },
          { type: 'math', latex: "-2\\cdot2+5" },
          { type: 'math', latex: "1" },
        ],
      },
      {
        id: 'da06-r027-negative-sign-prompt', type: 'paragraph', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", parts: [
          { type: 'text', text: "変換後の横の値から、変換後の横の平均を引きます。" },
        ],
      },
      {
        id: 'da06-r027-negative-sign', type: 'formula', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2, 3, 4], continuation: true },
          { left: [], relation: "=", right: [5], continuation: true },
          { left: [], relation: "=", right: [6], continuation: true },
        ], parts: [
          { type: 'math', latex: "x'-\\overline{x'}" },
          { type: 'math', latex: "(-2x+5)-(-2\\bar x+5)" },
          { type: 'math', latex: "-2x+5\\ " },
          { type: 'choice', itemId: "da06-r027-negative-mean-sign" },
          { type: 'math', latex: "\\ 2\\bar x-5" },
          { type: 'math', latex: "-2x+2\\bar x" },
          { type: 'math', latex: "-2(x-\\bar x)" },
        ],
      },
      {
        id: 'da06-r027-negative-a', type: 'paragraph', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", parts: [
          { type: 'text', text: "足した5は偏差で消え、横の偏差だけが−2倍になります。（3）を使います。" },
        ],
      },
      {
        id: 'da06-r027-negative-covariance', type: 'formula', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "s_{x'y}" },
          { type: 'math', latex: "\\overline{-2(x-\\bar x)(y-\\bar y)}" },
          { type: 'math', latex: "-2\\overline{(x-\\bar x)(y-\\bar y)}" },
          { type: 'math', latex: "-2s_{xy}" },
        ],
      },
      {
        id: 'da06-r039-negative-variance-intro', type: 'paragraph', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", parts: [
          { type: 'text', text: "分散では横の偏差を二乗して平均します。" },
        ],
      },
      {
        id: 'da06-r027-negative-variance', type: 'formula', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "s_{x'}^2" },
          { type: 'math', latex: "\\overline{[-2(x-\\bar x)]^2}" },
          { type: 'math', latex: "\\overline{4(x-\\bar x)^2}" },
          { type: 'math', latex: "4s_x^2" },
        ],
      },
      {
        id: 'da06-r027-negative-sd-prompt', type: 'paragraph', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", parts: [
          { type: 'text', text: "分散を標準偏差に戻すには、非負の平方根を取ります。横の標準偏差は元の何倍ですか？" },
        ],
      },
      {
        id: 'da06-r027-negative-sd', type: 'formula', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3, 4], continuation: true },
        ], parts: [
          { type: 'math', latex: "s_{x'}" },
          { type: 'math', latex: "\\sqrt{4s_x^2}" },
          { type: 'math', latex: "\\sqrt{4}\\,s_x" },
          { type: 'choice', itemId: "da06-r027-negative-sd-factor" },
          { type: 'math', latex: "\\ s_x" },
        ],
      },
      {
        id: 'da06-08-ratio-intro', type: 'paragraph', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", parts: [
          { type: 'text', text: "（4）で、分子は共分散の−2倍、分母は横の標準偏差の2倍を使います。" },
        ],
      },
      {
        id: 'da06-r027-negative-r-setup', type: 'formula', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: "r'" },
          { type: 'math', latex: "\\frac{-2s_{xy}}{(2s_x)s_y}" },
          { type: 'math', latex: "\\left(\\frac{-2}{2}\\right)\\frac{s_{xy}}{s_xs_y}" },
        ],
      },
      {
        id: 'ask-da06-08', type: 'paragraph', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", parts: [
          { type: 'text', text: "変換前に求めた相関係数は" },
          { type: 'math', latex: "\\frac{1}{2}" },
          { type: 'text', text: "です。最後の分数に代入します。" },
        ],
      },
      {
        id: 'da06-negative-r-answer', type: 'formula', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: "r'" },
          { type: 'math', latex: "\\left(\\frac{-2}{2}\\right)\\times\\frac{1}{2}" },
          { type: 'choice', itemId: "da06-08" },
        ],
      },
      {
        id: 'da06-08-ratio', type: 'formula', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "r'" },
          { type: 'math', latex: "-\\frac{s_{xy}}{s_xs_y}" },
          { type: 'math', latex: "-r" },
          { type: 'math', latex: "-\\frac{1}{2}" },
        ],
      },
      {
        id: 'explain-da06-08', type: 'paragraph', exampleFrameId: "da06-example-negative-rescale", derivationId: "da06-08-calculation", parts: [
          { type: 'text', text: "向きは逆になり、強さは変わりません。" },
        ],
      },
      { id: 'negative-rescale', type: 'figure', figureId: 'negative-rescale', exampleFrameId: "da06-example-negative-rescale" },
      { id: 'unit-scale', type: 'heading', text: "二乗平均から係数の範囲を求める" },
      {
        id: "standardized-intro", type: "paragraph", derivationId: "da06-09-preparation", parts: [
          { type: "text", text: "相関係数" },
          { type: "math", latex: "r" },
          { type: "text", text: "の範囲を調べます。横と縦の標準偏差は正とします。" },
        ],
      },
      {
        id: 'standardized-deviations', type: 'formula', derivationId: "da06-09-preparation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [2], relation: "=", right: [3] },
        ], parts: [
          { type: 'math', latex: "u" },
          { type: 'math', latex: "\\frac{x-\\bar x}{s_x}" },
          { type: 'math', latex: "v" },
          { type: 'math', latex: "\\frac{y-\\bar y}{s_y}" },
        ],
      },
      {
        id: "standardized-explanation", type: "paragraph", derivationId: "da06-09-preparation", parts: [
          { type: "math", latex: "u,v" },
          { type: "text", text: "は偏差を各軸の標準偏差で割った値です。式の上の横線は平均を表します。" },
        ],
      },
      {
        id: "da06-standardized-square-purpose", type: "paragraph", derivationId: "da06-09-preparation", parts: [
          { type: "text", text: "それぞれを二乗して平均します。" },
        ],
      },
      {
        id: 'da06-09-u-square', type: 'formula', derivationId: "da06-09-preparation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "\\overline{u^2}" },
          { type: 'math', latex: "\\frac{\\overline{(x-\\bar x)^2}}{s_x^2}" },
          { type: 'math', latex: "\\frac{s_x^2}{s_x^2}" },
          { type: 'math', latex: "1" },
        ],
      },
      {
        id: 'da06-r039-v-square', type: 'formula', derivationId: "da06-09-preparation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "\\overline{v^2}" },
          { type: 'math', latex: "\\frac{\\overline{(y-\\bar y)^2}}{s_y^2}" },
          { type: 'math', latex: "\\frac{s_y^2}{s_y^2}" },
          { type: 'math', latex: "1" },
        ],
      },
      {
        id: "da06-09-uv-intro", type: "paragraph", derivationId: "da06-09-preparation", parts: [
          { type: "text", text: "同じ点の" },
          { type: "math", latex: "u,v" },
          { type: "text", text: "を掛けて平均します。" },
        ],
      },
      {
        id: "da06-standardized-uv-connection", type: "paragraph", derivationId: "da06-09-preparation", parts: [
          { type: "text", text: "分子は式(3)の共分散なので、式(4)で" },
          { type: "math", latex: "r" },
          { type: "text", text: "に結び付きます。" },
        ],
      },
      {
        id: 'da06-09-uv', type: 'formula', derivationId: "da06-09-preparation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "\\overline{uv}" },
          { type: 'math', latex: "\\frac{\\overline{(x-\\bar x)(y-\\bar y)}}{s_xs_y}" },
          { type: 'math', latex: "\\frac{s_{xy}}{s_xs_y}" },
          { type: 'math', latex: "r" },
        ],
      },
      {
        id: 'da06-09-square-intro', type: 'paragraph', derivationId: "da06-09-calculation", parts: [
          { type: 'text', text: "二乗は0以上なので、差を二乗すれば" },
          { type: 'math', latex: "r" },
          { type: 'text', text: "を含む不等式を作れます。差の二乗を展開し、項ごとに平均を取ります。" },
        ],
      },
      {
        id: 'square-difference-mean', type: 'formula', derivationId: "da06-09-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "\\overline{(u-v)^2}" },
          { type: 'math', latex: "\\overline{u^2}-2\\overline{uv}+\\overline{v^2}" },
          { type: 'math', latex: "1-2r+1" },
          { type: 'math', latex: "2-2r" },
        ],
      },
      {
        id: 'ask-da06-r038-square-mean-comparison', type: 'paragraph', derivationId: "da06-09-calculation", parts: [
          { type: 'text', text: "一組ずつ二乗した値の平均です。標準偏差がどちらも正なら、0との間にどの関係が必ず成り立ちますか？" },
          { type: 'choice', itemId: "da06-r038-square-mean-comparison" },
        ],
      },
      {
        id: 'explain-da06-r038-square-mean-comparison', type: 'paragraph', derivationId: "da06-09-calculation", parts: [
          { type: 'text', text: "両辺に " },
          { type: 'math', latex: "2r" },
          { type: 'text', text: " を足します。" },
        ],
      },
      {
        id: 'da06-r038-adding-to-both-sides', type: 'formula', derivationId: "da06-09-calculation", axisRows: [
          { left: [0], relation: "\\geq", right: [1] },
          { left: [2], relation: "\\geq", right: [3] },
        ], parts: [
          { type: 'math', latex: "2-2r+2r" },
          { type: 'math', latex: "0+2r" },
          { type: 'math', latex: "2" },
          { type: 'math', latex: "2r" },
        ],
      },
      {
        id: 'da06-r038-divide', type: 'paragraph', derivationId: "da06-09-calculation", parts: [
          { type: 'text', text: "次に、向きを保ったまま両辺を正の2で割ります。" },
        ],
      },
      {
        id: 'da06-redesign-upper-divided', type: 'formula', derivationId: "da06-09-calculation", axisRows: [
          { left: [0], relation: "\\geq", right: [1] },
          { left: [2], relation: "\\geq", right: [3] },
        ], parts: [
          { type: 'math', latex: "\\frac{2}{2}" },
          { type: 'math', latex: "\\frac{2r}{2}" },
          { type: 'math', latex: "1" },
          { type: 'math', latex: "r" },
        ],
      },
      {
        id: 'ask-da06-09', type: 'paragraph', derivationId: "da06-09-calculation", parts: [
          { type: 'text', text: "相関係数を左に書き直したときの上限を選びます。" },
          { type: 'choice', itemId: "da06-09" },
        ],
      },
      {
        id: 'da06-09-upper', type: 'formula', derivationId: "da06-09-calculation", axisRows: [
          { left: [0], relation: "\\leq", right: [1] },
        ], parts: [
          { type: 'math', latex: "r" },
          { type: 'math', latex: "1" },
        ],
      },
      {
        id: 'explain-da06-09', type: 'paragraph', derivationId: "da06-09-calculation", parts: [
          { type: 'text', text: "相関係数は1以下です。" },
        ],
      },
      {
        id: 'da06-09-lower-intro', type: 'paragraph', derivationId: "da06-09-calculation", parts: [
          { type: 'text', text: "和の二乗も非負です。二乗して平均した式から、今度は下限を求めます。" },
        ],
      },
      {
        id: 'da06-09-square-sum', type: 'formula', derivationId: "da06-09-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
          { left: [], relation: "=", right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "\\overline{(u+v)^2}" },
          { type: 'math', latex: "\\overline{u^2}+2\\overline{uv}+\\overline{v^2}" },
          { type: 'math', latex: "1+2r+1" },
          { type: 'math', latex: "2+2r" },
        ],
      },
      {
        id: 'da06-lower-bound-operations', type: 'paragraph', derivationId: "da06-09-calculation", parts: [
          { type: 'math', latex: "2+2r\\ge0" },
          { type: 'text', text: "の両辺から2を引きます。次に、正の2で両辺を割ります。不等号の向きは変わりません。" },
        ],
      },
      {
        id: 'da06-09-lower', type: 'formula', derivationId: "da06-09-calculation", axisRows: [
          { left: [0], relation: "\\geq", right: [1] },
          { left: [2], relation: "\\geq", right: [3] },
          { left: [4], relation: "\\geq", right: [5] },
        ], parts: [
          { type: 'math', latex: "2+2r" },
          { type: 'math', latex: "0" },
          { type: 'math', latex: "2r" },
          { type: 'math', latex: "-2" },
          { type: 'math', latex: "r" },
          { type: 'math', latex: "-1" },
        ],
      },
      {
        id: 'da06-09-combine', type: 'paragraph', derivationId: "da06-09-calculation", parts: [
          { type: 'text', text: "上下の条件を合わせます。" },
        ],
      },
      {
        id: 'square-sum-and-bound', type: 'formula', derivationId: "da06-09-calculation", axisRows: [{ left: [0], relation: "\\leq", right: [1] }], parts: [
          { type: 'math', latex: "-1" },
          { type: 'math', latex: "r\\leq1" },
        ],
      },
      {
        id: 'da06-r039-positive-sum-intro', type: 'paragraph', derivationId: "da06-10-preparation", parts: [
          { type: 'math', latex: "r=1" },
          { type: 'text', text: " を、前の問いで求めた差の二乗平均の式に代入します。" },
        ],
      },
      {
        id: 'da06-10-zero-mean', type: 'formula', derivationId: "da06-10-preparation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: "\\overline{(u-v)^2}" },
          { type: 'math', latex: "2-2\\cdot1" },
          { type: 'math', latex: "0" },
        ],
      },
      {
        id: 'ask-da06-r039-positive-sum', type: 'paragraph', derivationId: "da06-10-preparation", parts: [
          { type: 'text', text: "どの組の二乗も0以上です。仮に一組でも二乗が正なら、全部足した値は" },
          { type: 'choice', itemId: "da06-r039-positive-sum" },
          { type: 'text', text: "。" },
        ],
      },
      {
        id: 'da06-r039-positive-sum-result', type: 'paragraph', derivationId: "da06-10-preparation", parts: [
          { type: 'text', text: "合計が正なら、全体の組数で割っても平均は正です。ここでは平均が0です。" },
        ],
      },
      {
        id: 'ask-da06-10', type: 'paragraph', derivationId: "da06-10-preparation", parts: [
          { type: 'text', text: "各組で " },
          { type: 'math', latex: "\\left(u-v\\right)^2" },
          { type: 'text', text: " は、実際にはどうなるかを選びます。" },
          { type: 'choice', itemId: "da06-10" },
        ],
      },
      {
        id: 'da06-r039-positive-equality', type: 'formula', derivationId: "da06-10-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [2], relation: "=", right: [3] },
          { left: [4], relation: "=", right: [5] },
        ], parts: [
          { type: 'math', latex: "(u-v)^2" },
          { type: 'math', latex: "0" },
          { type: 'math', latex: "u-v" },
          { type: 'math', latex: "0" },
          { type: 'math', latex: "v" },
          { type: 'math', latex: "u" },
        ],
      },
      {
        id: 'explain-da06-10', type: 'paragraph', derivationId: "da06-10-calculation", parts: [
          { type: 'text', text: "すべての組で差の二乗は0です。" },
        ],
      },
      {
        id: 'da06-r039-negative-sum-intro', type: 'paragraph', derivationId: "da06-10-calculation", parts: [
          { type: 'math', latex: "r=-1" },
          { type: 'text', text: " のときは和の二乗平均を使います。" },
        ],
      },
      {
        id: 'da06-10-negative-mean', type: 'formula', derivationId: "da06-10-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: "\\overline{(u+v)^2}" },
          { type: 'math', latex: "2+2\\cdot(-1)" },
          { type: 'math', latex: "0" },
        ],
      },
      {
        id: 'da06-r039-negative-sum-result', type: 'paragraph', derivationId: "da06-10-calculation", parts: [
          { type: 'text', text: "和の二乗も一組ずつ0以上で、その平均が0なので、各組の和の二乗が0です。" },
        ],
      },
      {
        id: 'da06-r039-negative-equality', type: 'formula', derivationId: "da06-10-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [2], relation: "=", right: [3] },
          { left: [4], relation: "=", right: [5] },
        ], parts: [
          { type: 'math', latex: "(u+v)^2" },
          { type: 'math', latex: "0" },
          { type: 'math', latex: "u+v" },
          { type: 'math', latex: "0" },
          { type: 'math', latex: "v" },
          { type: 'math', latex: "-u" },
        ],
      },
      {
        id: 'da06-10-coordinates', type: 'paragraph', derivationId: "da06-10-calculation", parts: [
          { type: 'math', latex: "r=1" },
          { type: 'text', text: " では " },
          { type: 'math', latex: "v=u" },
          { type: 'text', text: " に、uとvの定義を戻します。両辺に " },
          { type: 'math', latex: "s_y" },
          { type: 'text', text: " を掛けます。" },
        ],
      },
      {
        id: 'da06-10-line', type: 'formula', derivationId: "da06-10-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [2], relation: "=", right: [3] },
        ], parts: [
          { type: 'math', latex: "\\frac{y-\\bar y}{s_y}" },
          { type: 'math', latex: "\\frac{x-\\bar x}{s_x}" },
          { type: 'math', latex: "y-\\bar y" },
          { type: 'math', latex: "\\frac{s_y}{s_x}(x-\\bar x)" },
        ],
      },
      {
        id: 'da06-r039-negative-line-intro', type: 'paragraph', derivationId: "da06-10-calculation", parts: [
          { type: 'math', latex: "r=-1" },
          { type: 'text', text: " では " },
          { type: 'math', latex: "v=-u" },
          { type: 'text', text: " に、uとvの定義を戻して同じ形にします。" },
        ],
      },
      {
        id: 'da06-r039-negative-line', type: 'formula', derivationId: "da06-10-calculation", axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [2], relation: "=", right: [3] },
        ], parts: [
          { type: 'math', latex: "\\frac{y-\\bar y}{s_y}" },
          { type: 'math', latex: "-\\frac{x-\\bar x}{s_x}" },
          { type: 'math', latex: "y-\\bar y" },
          { type: 'math', latex: "-\\frac{s_y}{s_x}(x-\\bar x)" },
        ],
      },
      {
        id: 'da06-10-result', type: 'paragraph', derivationId: "da06-10-calculation", parts: [
          { type: 'math', latex: "\\frac{s_y}{s_x}" },
          { type: 'text', text: " は正なので、前者は右上がり、後者は右下がりの直線です。" },
        ],
      },
      { id: 'perfect-lines', type: 'figure', figureId: 'perfect-lines' },
      {
        id: 'summary', type: 'paragraph', parts: [
          { type: 'text', text: "相関係数は組になった二つの値で、直線への近さと向きを表します。二つの量が同じように動くとき、次はその理由について何が言えるかを考えます。" },
        ],
      },
    ],
    items: [
      {
        id: 'da06-r039-a-x-mean', label: "横の偏差に使う平均を選ぶ",
        prompt: "Aの横の値から引く量を表す記号はどれですか？", answer: "\\bar x", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'strong',
        choices: ["\\bar x", "\\bar y", "x_B"],
        wrongChoiceHints: {"\\bar y": "Aの横の位置を比べる破線を見ましょう。", "x_B": "別の点の座標を引くのか、Aと平均を比べるのか確かめましょう。"},
        hints: ["同じ軸の平均と比べます。"],
      },
      {
        id: 'da06-redesign-a-y-mean', label: "Aの縦の偏差に入れる平均",
        prompt: "Aの縦の値から引く平均はいくつですか？", answer: "2", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["2", "1", "3"],
        wrongChoiceHints: {"1": "1は今調べている点Aの縦の値です。", "3": "3は点Bの縦の値です。"},
        hints: ["横の破線の高さを読みます。"],
      },
      {
        id: 'da06-r039-a-product-factor', label: "同じ点の偏差を組にする",
        prompt: "Aの横の偏差に掛けるのはどれですか？", answer: "d_{Ay}", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["d_{Ay}", "y_A", "d_{By}"],
        wrongChoiceHints: {"y_A": "元の座標と、平均との差を区別しましょう。", "d_{By}": "二つの偏差が同じ点に対応しているか確かめましょう。"},
        hints: ["同じ点Aの横と縦の偏差を掛けます。"],
      },
      {
        id: 'da06-01', label: "一組の二つの偏差を掛ける",
        prompt: "Aの横と縦の偏差を掛けるといくつですか？", answer: "1", answerType: 'number',
        purpose: 'representation-link', scaffoldLevel: 'strong',
        choices: ["1", "−1"],
        wrongChoiceHints: {
          "−1": "Aは左下にあります。横と縦の偏差の符号は同じですか？",
        },
        hints: ["負の数どうしを掛けると、積の符号はどうなりますか？"],
      },
      {
        id: 'da06-r039-zero-axes', label: "平均の線から0になる偏差を選ぶ",
        prompt: "0になる偏差は、BとCでそれぞれどちらですか？", answer: "Bは横、Cは縦", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["Bは横、Cは縦", "Bは縦、Cは横", "BもCも横"],
        wrongChoiceHints: {"Bは縦、Cは横": "縦の破線はどの座標が平均と一致する線ですか。次にCも同じように見ましょう。", "BもCも横": "縦の破線はどの座標が平均と一致する線ですか。次にCも同じように見ましょう。"},
        hints: ["縦の破線はどの座標が平均と一致する線ですか。次にCも同じように見ましょう。"],
      },
      {
        id: 'da06-r025-pair-count', label: "積の平均の分母に観測の組数を入れる",
        prompt: "この積の平均を求めるには、何組分で割りますか？", answer: "3", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["3", "1", "2"],
        wrongChoiceHints: { "1": "積が0の点も一組として数えましょう。", "2": "変量の数ではなく、観測した点の数を数えましょう。" },
        hints: ["A、B、Cのそれぞれから積を一つずつ取ります。"],
      },
      {
        id: 'da06-02', label: "三組の偏差の積を平均する",
        prompt: "三つの偏差の積の平均はいくつですか？", answer: "1/3", answerType: 'text',
        purpose: 'concept-formation', scaffoldLevel: 'strong',
        choices: ["1/3", "1"],
        wrongChoiceHints: {
          "1": "1は積の合計です。平均では組数で割ります。",
        },
        hints: ["分子は1＋0＋0、分母は3です。"],
      },
      {
        id: 'da06-r027-positive-mean', label: "100倍後の横の平均を求める",
        prompt: "100倍した後の横の値の平均はいくつですか？", answer: "200", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["200","2","600"],
        wrongChoiceHints: {
          "2": "2は変換する前の平均です。100、200、300を使いましょう。",
          "600": "600は三つの値の合計です。平均にするには件数で割りましょう。",
        },
        hints: ["合計600を、横の値の個数3で割ります。"],
      },
      {
        id: 'da06-r039-positive-factor', label: "二つの項に共通する倍率をくくる",
        prompt: "かっこの中を元の横の偏差のままにすると、かっこの外から掛ける数はいくつですか？", answer: "100", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["100", "1", "10,000"],
        wrongChoiceHints: {"1": "引き算の前に、二つの項に共通して掛かっている数を見ましょう。", "10,000": "くくり出した数をかっこの中の二つの項に掛け戻して、くくる前と同じ式になるか確かめましょう。"},
        hints: ["引く前の二つの項に掛かっている数を見ましょう。"],
      },
      {
        id: 'da06-03', label: "一方の単位の変更で共分散を比べる",
        prompt: "xだけを100倍します。共分散の数値はどう変わりますか？", answer: "100倍になる", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["100倍になる", "変わらない", "10,000倍になる"],
        wrongChoiceHints: {
          "変わらない": "xの目盛りの変更で、横方向の偏差がどう変わるか見ましょう。",
          "10,000倍になる": "積の二つの要素のうち、倍率がかかるのはどちらですか。",
        },
        hints: ["各項はxの偏差とyの偏差を一つずつ掛けています。"],
      },
      {
        id: 'da06-r007-denominator', label: "二つの標準偏差を掛けて分母を求める",
        prompt: "相関係数の分母は、二つの標準偏差の積です。分母はいくつですか？", answer: "2/3", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["2/3", "4/9", "√(2/3)"],
        wrongChoiceHints: {
          "4/9": "掛けるのは分散そのものではありません。それぞれの分散の平方根を取りましょう。",
          "√(2/3)": "これは一方の標準偏差です。横と縦の標準偏差を一つずつ掛けましょう。",
        },
        hints: ["同じ正の数の平方根どうしを掛けます。根号の中の数と積を比べましょう。"],
      },
      {
        id: 'da06-r039-reciprocal', label: "割る数の逆数を選ぶ",
        prompt: "掛ける分数を選びましょう。", answer: "\\frac{3}{2}", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["\\frac{3}{2}", "\\frac{2}{3}", "3"],
        wrongChoiceHints: {"\\frac{2}{3}": "割る数の分子と分母を入れ替えましょう。", "3": "逆数を取るのは、分子にある1/3ですか、割る数ですか？"},
        hints: ["最初の分数は変えず、割る数の逆数を掛けます。"],
      },
      {
        id: 'da06-04', label: "共分散を標準偏差の積で割る",
        prompt: "共分散1/3を標準偏差の積2/3で割ると、相関係数はいくつですか？", answer: "1/2", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["1/2", "1/3", "3/4"],
        wrongChoiceHints: {
          "1/3": "1/3は求めた共分散です。ここでは分母で割ります。",
          "3/4": "下の分数の逆数を掛けます。",
        },
        hints: ["分子は共分散1/3、分母は二つの標準偏差を掛けた2/3です。"],
      },
      {
        id: 'da06-05', label: "係数の符号と強さを区別する",
        prompt: "同じ尺度で比べるとき、−0.9と＋0.5では、どちらがより直線的な傾向を表しますか？", answer: "−0.9", answerType: 'text',
        purpose: 'graph-reading', scaffoldLevel: 'light',
        choices: ["−0.9", "＋0.5", "同じ強さ", "符号が違うと強さを比べられない"],
        wrongChoiceHints: {
          "＋0.5": "数値の大小と、0からの距離の大小を区別します。",
          "同じ強さ": "−0.9と＋0.5は、0から同じ距離にありますか。",
          "符号が違うと強さを比べられない": "符号で表すのは、傾向の向きと強さのどちらですか。",
        },
        hints: ["二つの絶対値を求めて比べます。"],
      },
      {
        id: 'da06-r039-constant-x-sd', label: "横のずれがないときの標準偏差を求める",
        prompt: "横の標準偏差はいくつですか？", answer: "0", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["0", "1", "2"],
        wrongChoiceHints: {"1": "求めているのは横のずれです。どの点も同じ縦線上にあることを確かめましょう。", "2": "求めているのは横のずれです。どの点も同じ縦線上にあることを確かめましょう。"},
        hints: ["求めているのは横のずれです。どの点も同じ縦線上にあることを確かめましょう。"],
      },
      {
        id: 'da06-06', label: "分母が0になる条件を調べる",
        prompt: "すべてのxが同じ値のとき、相関係数の分母はどうなりますか？", answer: "0になり、相関係数を定義できない", answerType: 'text',
        purpose: 'concept-formation', scaffoldLevel: 'light',
        choices: ["0になり、相関係数を定義できない", "0なので相関係数も0", "yの標準偏差だけが残る", "両方の平均との差が大きくなる"],
        wrongChoiceHints: {
          "0なので相関係数も0": "0で割る計算ができるか確かめましょう。",
          "yの標準偏差だけが残る": "掛け算の一方が0のとき積はいくつですか。",
          "両方の平均との差が大きくなる": "同じxの値を平均したものとの差を考えましょう。",
        },
        hints: ["xの偏差は全部0なので、xの標準偏差を求めましょう。"],
      },
      {
        id: 'da06-r039-swapped-factor', label: "交換後のもう一方の偏差を選ぶ",
        prompt: "交換後の横の偏差に掛けるのはどれですか？", answer: "x-\\bar x", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["x-\\bar x", "x", "y-\\bar y"],
        wrongChoiceHints: {"x": "掛けるのは元の値と偏差のどちらですか？", "y-\\bar y": "一つ目と同じ軸を二度使うか、横と縦を一つずつ使うか確かめましょう。"},
        hints: ["掛けるもう一方は、交換した後の縦の偏差です。元の図のどちらの軸が、交換後の縦軸になりましたか。"],
      },
      {
        id: 'da06-07', label: "横軸と縦軸の交換を考える",
        prompt: "横軸と縦軸を入れ替えます。相関係数はどうなりますか？", answer: "同じ値", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: ["同じ値", "符号が反対になる", "必ず1になる", "組の個数で割り直す"],
        wrongChoiceHints: {
          "符号が反対になる": "二つの偏差を掛ける順番を替えて、符号がどうなるか確かめましょう。",
          "必ず1になる": "軸の交換で、点の間の並び方は直線に変わるでしょうか。",
          "組の個数で割り直す": "各組の個数は軸を入れ替えても同じです。",
        },
        hints: ["分子の『偏差×偏差』と、分母の『標準偏差×標準偏差』を別々に見ます。"],
      },
      {
        id: 'da06-r027-negative-mean-sign', label: "かっこの外の減号を分配する",
        prompt: "後ろのかっこを外すと、2x̄の前の符号はどちらですか？", answer: "+", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'strong',
        choices: ["+","−"],
        wrongChoiceHints: {
          "−": "後ろの括弧全体に−1を掛けます。もとの−2の項の符号を見ましょう。",
        },
        hints: ["−(−3)の符号を確かめてから、−(−2x̄)にも同じ規則を使いましょう。"],
      },
      {
        id: 'da06-r027-negative-sd-factor', label: "横の標準偏差の倍率を求める",
        prompt: "横の標準偏差は、もとの何倍ですか？", answer: "2", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["2","−2","4"],
        wrongChoiceHints: {
          "4": "いま求めるのは標準偏差の倍率です。分散の倍率との違いを、根号のある行で確かめましょう。",
          "−2": "標準偏差は非負です。平方根を取ったあとの符号を確かめましょう。",
        },
        hints: ["選んだ倍率の符号と、その倍率を二乗するといくつになるかを、根号のある行と照らしましょう。"],
      },
      {
        id: 'da06-08', label: "負の倍率で係数の符号を比べる",
        prompt: "xだけを−2倍して5を足します。相関係数1/2はどうなりますか？", answer: "−1/2", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: ["−1/2", "1/2", "−1", "＋2"],
        wrongChoiceHints: {
          "1/2": "xの偏差とxの標準偏差の倍率は、同じ符号でしょうか。",
          "−1": "分母のxの標準偏差も変わります。",
          "＋2": "変わる二つの量の比を計算しましょう。",
        },
        hints: ["分子は−2倍、分母は2倍になります。倍率の比を求めましょう。"],
      },
      {
        id: 'da06-r038-square-mean-comparison', label: "二乗の平均を0と比べる",
        prompt: "標準偏差がいずれも正のデータでは、どの場合も必ず成り立つ関係はどれですか？",
        answer: '2-2r\\geq0', answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ['2-2r\\geq0', '2-2r>0', '2-2r<0'],
        wrongChoiceHints: {
          '2-2r>0': "各組でu=vのとき、差の二乗と、その平均はいくつになるか確かめましょう。",
          '2-2r<0': "差が負の組でも、差を二乗した値が負になるか確かめましょう。",
        },
        hints: ["展開した式は、一組ずつ差を二乗した値の平均でした。"],
      },
      {
        id: 'da06-09', label: "平方の非負性から範囲を導く",
        prompt: "両方の偏差をそれぞれの標準偏差で割った値をu、vとします。(u−v)²の平均は2−2rです。この値からrについて何が言えますか？", answer: "rは1以下", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'light',
        choices: ["rは1以下", "rは1以上", "rは必ず0", "rは−1以下"],
        wrongChoiceHints: {
          "rは1以上": "二乗の平均は0以上です。2−2rが0以上になる範囲を考えましょう。",
          "rは必ず0": "二乗の平均は常に0ではありません。",
          "rは−1以下": "不等式を整理するときの符号に気を付けましょう。",
        },
        hints: ["2−2r≧0を、rだけになるように整理しましょう。"],
      },
      {
        id: 'da06-r039-positive-sum', label: "二乗が一つでも正のときの合計を判断する",
        prompt: "仮に一組でも正なら、全部足した値はどうなりますか？", answer: "正になる", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["正になる", "負になる", "0になる"],
        wrongChoiceHints: {"負になる": "残りの組も0以上です。一つの正の値を打ち消す負の値があり得ますか？", "0になる": "残りの組も0以上です。一つの正の値を打ち消す負の値があり得ますか？"},
        hints: ["残りの組も0以上です。一つの正の値を打ち消す負の値があり得ますか？"],
      },
      {
        id: 'da06-10', label: "等号で各点の位置を考える",
        prompt: "r＝1のとき、(u−v)²は各組でいくつですか？", answer: "すべて0", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: ["すべて0", "平均は0だが、一部は正にも負にもなる", "すべて2", "一つだけ分かればよい"],
        wrongChoiceHints: {
          "平均は0だが、一部は正にも負にもなる": "各組で二乗した値が負になるか考えましょう。",
          "すべて2": "r＝1を2−2rに代入しましょう。",
          "一つだけ分かればよい": "平均が0で、どの項も0以上なら一つでも正の項があり得ますか。",
        },
        hints: ["2−2×1＝0です。0以上の数の平均が0になるときに戻りましょう。"],
      },
    ],
  }],
}

export const [mathDataAnalysisDa06Unit] = validateTextbookUnits([rawDa06Unit])
