import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa06Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da06',
  revision: 5,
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
        alt: "同じ目盛りで二つの図を比較。xはいずれも1、2、3、4、5。右下がりの図のyは6、4、5、3、2。もう一方のyは2、4、6、3、5。",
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
      { id: 'paired-deviations', type: 'heading', exampleFrameId: 'da06-example-covariance', text: "二つの偏差を組にする" },
      {
        id: 'intro', type: 'paragraph', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'text', text: "三つの点をA(1,1)、B(2,3)、C(3,2)とします。横と縦で別々に平均を求め、それぞれの点が二つの平均からどちらに、いくつ離れているかを調べます。A、B、Cの順に、同じ軸の値を足して3で割ります。" },
        ],
      },
      {
        id: 'da06-coordinate-means', type: 'formula', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'math', latex: "\\begin{aligned}\\bar x&=\\frac{1+2+3}{3}\\\\&=\\frac63=2\\end{aligned}" },
        ],
      },
      {
        id: 'da06-y-mean', type: 'formula', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'math', latex: "\\begin{aligned}\\bar y&=\\frac{1+3+2}{3}\\\\&=\\frac63=2\\end{aligned}" },
        ],
      },
      { id: 'centered-original', type: 'figure', figureId: 'centered-original', exampleFrameId: 'da06-example-covariance' },
      {
        id: 'da06-center-lines', type: 'paragraph', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'text', text: "縦の線 x＝2 が横の平均、横の線 y＝2 が縦の平均です。点の座標から、同じ軸の平均を引いた差を" },
          { type: 'term', text: "偏差" },
          { type: 'text', text: "といいます。横の偏差が負なら平均より左、縦の偏差が負なら平均より下です。" },
        ],
      },
      {
        id: 'da06-a-deviation-labels', type: 'paragraph', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'math', latex: "d_{Ax}" }, { type: 'text', text: "はAの横の偏差、" },
          { type: 'math', latex: "d_{Ay}" }, { type: 'text', text: "はAの縦の偏差です。Aの横の座標を、式の最初の数に入れましょう。" },
        ],
      },
      {
        id: 'da06-a-x-coordinate', type: 'formula', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'math', latex: "d_{Ax}=x_A-\\bar x=" },
          { type: 'choice', itemId: 'da06-r025-a-x-coordinate' },
          { type: 'math', latex: "{}-2" },
        ],
      },
      {
        id: 'da06-a-x-deviation-prompt', type: 'paragraph', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'text', text: "Aの横の偏差は、符号を含めていくつですか？" },
        ],
      },
      {
        id: 'da06-a-x-deviation', type: 'formula', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'math', latex: "d_{Ax}=1-2=" },
          { type: 'choice', itemId: 'da06-r025-a-x-deviation' },
        ],
      },
      {
        id: 'da06-a-y-intro', type: 'paragraph', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'text', text: "Aの縦の座標は1、縦の平均は2です。" },
        ],
      },
      {
        id: 'da06-a-y-deviation', type: 'formula', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'math', latex: "d_{Ay}=y_A-\\bar y=1-2=-1" },
        ],
      },
      {
        id: 'da06-a-product-intro', type: 'paragraph', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'text', text: "Aは二本の平均線で分けた左下にあります。Aの横と縦の偏差を掛けた値を " },
          { type: 'math', latex: "p_A" }, { type: 'text', text: " とします。偏差の積はいくつですか？" },
        ],
      },
      {
        id: 'da06-01-product', type: 'formula', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'math', latex: "p_A=(-1)\\times(-1)=" },
          { type: 'choice', itemId: 'da06-01' },
        ],
      },
      {
        id: 'explain-da06-01', type: 'paragraph', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'text', text: "平均線で分けた左下と右上では偏差の積は正、左上と右下では負です。平均線上では、少なくとも一方の偏差が0なので積も0です。" },
        ],
      },
      {
        id: 'da06-b-y-intro', type: 'paragraph', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'text', text: "Bは(2,3)なので、横の偏差は " },
          { type: 'math', latex: "d_{Bx}=2-2=0" },
          { type: 'text', text: " です。Bの縦の座標を、縦の平均からの差の式に入れましょう。" },
        ],
      },
      {
        id: 'da06-b-y-coordinate', type: 'formula', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'math', latex: "d_{By}=y_B-\\bar y=" },
          { type: 'choice', itemId: 'da06-r025-b-y-coordinate' },
          { type: 'math', latex: "{}-2" },
        ],
      },
      {
        id: 'da06-b-calculation', type: 'formula', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'math', latex: "\\begin{aligned}d_{By}&=3-2=1\\\\p_B&=0\\times1=0\\end{aligned}" },
        ],
      },
      {
        id: 'da06-c-intro', type: 'paragraph', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'text', text: "Cは(3,2)です。横の座標3と横の平均2、縦の座標2と縦の平均2の差を取ります。" },
        ],
      },
      {
        id: 'da06-c-calculation', type: 'formula', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'math', latex: "\\begin{aligned}d_{Cx}&=3-2=1\\\\d_{Cy}&=2-2=0\\\\p_C&=1\\times0=0\\end{aligned}" },
        ],
      },
      {
        id: 'da06-b-c-result', type: 'paragraph', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'text', text: "図ではBが横の平均を示す縦線の上、Cが縦の平均を示す横線の上です。Bは横の偏差、Cは縦の偏差が0です。" },
        ],
      },
      { id: 'complete-products', type: 'figure', figureId: 'complete-products', exampleFrameId: 'da06-example-covariance' },
      {
        id: 'da06-pair-count-prompt', type: 'paragraph', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'text', text: "三つの積をまとめて一組あたりの値を求めます。その平均を " },
          { type: 'math', latex: "s_{xy}" },
          { type: 'text', text: " と書きます。この積の平均を求めるには、何組分で割りますか？" },
        ],
      },
      {
        id: 'da06-pair-count', type: 'formula', exampleFrameId: 'da06-example-covariance', denominatorChoiceId: 'da06-r025-pair-count', parts: [
          { type: 'math', latex: "p_A+p_B+p_C" },
          { type: 'choice', itemId: 'da06-r025-pair-count' },
        ],
      },
      {
        id: 'da06-pair-values', type: 'paragraph', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'text', text: "分母は、観測した組の個数です。分子には、表でA、B、Cの順に確かめた積1、0、0を入れます。" },
        ],
      },
      {
        id: 'da06-02-average', type: 'formula', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'math', latex: "s_{xy}=\\dfrac{1+0+0}{3}=" },
          { type: 'choice', itemId: 'da06-02' },
        ],
      },
      {
        id: 'da06-02-result', type: 'paragraph', exampleFrameId: 'da06-example-covariance', parts: [
          { type: 'text', text: "分子を足すと1です。偏差の積の平均を" },
          { type: 'term', text: "共分散" },
          { type: 'text', text: "といいます。この例の共分散が正なのは、Aの積が正で、BとCの積は0だからです。" },
        ],
      },
      { id: 'da06-r027-positive-heading', type: 'heading', text: "横の値を100倍するとき", exampleFrameId: 'da06-example-positive-rescale' },
      {
        id: 'da06-r027-positive-intro', type: 'paragraph', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "text", text: "横の値1、2、3の平均は2です。縦の値はそのままにして、横の値だけ100倍し、" },
          { type: "math", latex: "x'=100x" },
          { type: "text", text: " とします。変換後の値は100、200、300です。" },
        ],
      },
      {
        id: 'da06-r027-positive-mean-setup', type: 'formula', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "math", latex: "\\overline{x'}=\\frac{100+200+300}{3}" },
        ],
      },
      {
        id: 'da06-r027-positive-mean-prompt', type: 'paragraph', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "text", text: "100倍した後の横の値の平均はいくつですか？" },
        ],
      },
      {
        id: 'da06-r027-positive-mean', type: 'formula', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "math", latex: "\\frac{600}{3}=" },
          { type: "choice", itemId: "da06-r027-positive-mean" },
        ],
      },
      {
        id: 'da06-r027-positive-mean-result', type: 'formula', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "math", latex: "\\begin{aligned}\\overline{x'}&=\\frac{600}{3}=200\\\\&=100\\bar{x}\\end{aligned}" },
        ],
      },
      {
        id: 'da06-r027-positive-difference-intro', type: 'paragraph', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "text", text: "変換後の横の値から、変換後の横の平均を引きます。縦の偏差は同じです。" },
        ],
      },
      {
        id: 'da06-03-scale-deviation', type: 'formula', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "math", latex: "\\begin{aligned}&x'-\\overline{x'}\\\\&=100x-100\\bar{x}\\\\&=100(x-\\bar{x})\\end{aligned}" },
        ],
      },
      {
        id: 'da06-r027-positive-a', type: 'paragraph', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "text", text: "もとのAは、横も縦も偏差が−1です。変換後のAで、横と縦の偏差の積を求めます。" },
        ],
      },
      {
        id: 'da06-r027-positive-a-product', type: 'formula', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "math", latex: "\\begin{aligned}&(100-200)(1-2)\\\\&=(-100)(-1)=100\\end{aligned}" },
        ],
      },
      {
        id: 'da06-03-average', type: 'paragraph', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "text", text: "BとCは横か縦の偏差が0なので、積も0です。横の偏差が100倍されるので、どの組の積にも同じ係数100が掛かります。" },
        ],
      },
      {
        id: 'da06-r027-positive-before', type: 'formula', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "math", latex: "\\begin{aligned}s_{x'y}&=\\overline{100(x-\\bar{x})(y-\\bar{y})}\\end{aligned}" },
        ],
      },
      {
        id: 'ask-da06-03', type: 'paragraph', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "text", text: "xだけを100倍します。共分散の数値はどう変わりますか？" },
          { type: "choice", itemId: "da06-03" },
        ],
      },
      {
        id: 'explain-da06-03', type: 'paragraph', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "text", text: "三組の積に共通する100は、平均の外に出せます。" },
        ],
      },
      {
        id: 'da06-03-covariance', type: 'formula', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "math", latex: "s_{x'y}=100s_{xy}=\\frac{100}{3}" },
        ],
      },
      { id: 'positive-rescale', type: 'figure', figureId: 'positive-rescale', exampleFrameId: 'da06-example-positive-rescale' },
      {
        id: 'da06-03-result', type: 'paragraph', exampleFrameId: 'da06-example-positive-rescale', parts: [
          { type: "text", text: "図では横軸の数値が変わり、各点はもとの図と同じ観測の組を表します。横の標準偏差も100倍になり、縦の標準偏差は同じです。二つの標準偏差がどちらも正のとき、共分散を標準偏差どうしの積で割った値を相関係数といいます。" },
        ],
      },
      { id: 'calculate-r', type: 'heading', text: "相関係数を計算して意味を読む" },
      {
        id: 'notation', type: 'paragraph', parts: [
          { type: 'text', text: "共分散をsₓᵧ、xとyの標準偏差をsₓとsᵧ、相関係数をrと表します。" },
        ],
      },
      { id: 'r-definition', type: 'formula', parts: [{ type: 'math', latex: "r=\\frac{s_{xy}}{s_xs_y}" }] },
      {
        id: 'da06-r027-positive-r-intro', type: 'paragraph', parts: [
          { type: "text", text: "横だけを100倍した場合は、相関係数の分子と分母に共通する100を約分できます。" },
        ],
      },
      {
        id: 'da06-r027-positive-r', type: 'formula', parts: [
          { type: "math", latex: "\\begin{aligned}r'&=\\frac{100s_{xy}}{(100s_x)s_y}\\\\&=\\frac{s_{xy}}{s_xs_y}=r\\end{aligned}" },
        ],
      },
      {
        id: 'da06-example-correlation-heading', type: 'heading', exampleFrameId: 'da06-example-correlation',
        text: "例題6　標準偏差から相関係数を求める",
      },
      {
        id: 'da06-example-correlation-prompt', type: 'paragraph', exampleFrameId: 'da06-example-correlation', parts: [
          { type: 'text', text: "ここでは100倍していない、最初のA・B・Cを使います。共分散は導入例で求めた " },
          { type: 'math', latex: "\\frac13" },
          { type: 'text', text: " です。今度は、同じ三組の偏差を横と縦でそれぞれ二乗して平均します。" },
        ],
      },
      {
        id: 'da06-04-variance-inputs', type: 'paragraph', exampleFrameId: 'da06-example-correlation', parts: [
          { type: 'text', text: "A、B、Cの順に、横の偏差は−1、0、1、縦の偏差は−1、1、0です。" },
        ],
      },
      {
        id: 'da06-04-x-variance', type: 'formula', exampleFrameId: 'da06-example-correlation', parts: [
          { type: 'math', latex: "\\begin{aligned}s_x^2&=\\frac{(-1)^2+0^2+1^2}{3}\\\\&=\\frac{1+0+1}{3}\\\\&=\\frac23\\end{aligned}" },
        ],
      },
      {
        id: 'da06-04-y-variance', type: 'formula', exampleFrameId: 'da06-example-correlation', parts: [
          { type: 'math', latex: "\\begin{aligned}s_y^2&=\\frac{(-1)^2+1^2+0^2}{3}\\\\&=\\frac{1+1+0}{3}\\\\&=\\frac23\\end{aligned}" },
        ],
      },
      {
        id: 'da06-04-standard-deviation-intro', type: 'paragraph', exampleFrameId: 'da06-example-correlation', parts: [
          { type: 'text', text: "分散から標準偏差を求めるには、分散の非負の平方根を取ります。" },
        ],
      },
      {
        id: 'da06-04-standard-deviations', type: 'formula', exampleFrameId: 'da06-example-correlation', parts: [
          { type: 'math', latex: "s_x=s_y=\\sqrt{\\frac23}" },
        ],
      },
      {
        id: 'da06-04-denominator-prompt', type: 'paragraph', exampleFrameId: 'da06-example-correlation', parts: [
          { type: 'text', text: "相関係数の分母は、二つの標準偏差の積です。分母はいくつですか？" },
        ],
      },
      {
        id: 'da06-04-denominator', type: 'formula', exampleFrameId: 'da06-example-correlation', parts: [
          { type: 'math', latex: "s_xs_y=\\sqrt{\\frac23}\\cdot\\sqrt{\\frac23}" },
        ],
      },
      {
        id: 'da06-04-denominator-hole', type: 'formula', exampleFrameId: 'da06-example-correlation', parts: [
          { type: 'math', latex: "s_xs_y=" },
          { type: 'choice', itemId: 'da06-r007-denominator' },
        ],
      },
      {
        id: 'da06-04-positive-denominator', type: 'paragraph', exampleFrameId: 'da06-example-correlation', parts: [
          { type: 'text', text: "どちらの標準偏差も正なので、その積で割れます。相関係数は、共分散 " },
          { type: 'math', latex: "\\frac13" },
          { type: 'text', text: " を、今求めた標準偏差の積 " },
          { type: 'math', latex: "\\frac23" },
          { type: 'text', text: " で割って求めます。相関係数はいくつですか？" },
        ],
      },
      {
        id: 'ask-da06-04', type: 'formula', exampleFrameId: 'da06-example-correlation', parts: [
          { type: 'math', latex: "r=\\dfrac{\\frac13}{\\frac23}=" },
          { type: 'choice', itemId: 'da06-04' },
        ],
      },
      {
        id: 'explain-da06-04', type: 'paragraph', exampleFrameId: 'da06-example-correlation', parts: [
          { type: 'text', text: "分数で割るので、分母にある分数の逆数を掛けます。" },
        ],
      },
      {
        id: 'da06-04-ratio', type: 'formula', exampleFrameId: 'da06-example-correlation', parts: [
          { type: 'math', latex: "r=\\frac13\\cdot\\frac32=\\frac12" },
        ],
      },
      {
        id: 'da06-04-result', type: 'paragraph', exampleFrameId: 'da06-example-correlation', parts: [
          { type: 'text', text: "正の符号は、点が全体として右上がりに並ぶ傾向を表します。" },
        ],
      },
      { id: 'compare-strength', type: 'figure', figureId: 'compare-strength' },
      {
        id: 'ask-da06-05', type: 'paragraph', parts: [
          { type: 'text', text: "同じ尺度で比べるとき、−0.9と＋0.5では、どちらがより直線的な傾向を表しますか？" },
          { type: 'choice', itemId: 'da06-05' },
        ],
      },
      {
        id: 'da06-05-magnitudes', type: 'formula', derivationId: 'da06-05-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}|-0.9|&=0.9\\\\|0.5|&=0.5\\end{aligned}" },
        ],
      },
      {
        id: 'explain-da06-05', type: 'paragraph', derivationId: 'da06-05-calculation', parts: [
          { type: 'text', text: "0.9のほうが大きいので、−0.9のほうが強い直線的な傾向を表します。負の符号は右下がりの方向を表します。" },
        ],
      },
      { id: 'constant-x', type: 'figure', figureId: 'constant-x' },
      {
        id: 'ask-da06-06', type: 'paragraph', parts: [
          { type: 'text', text: "すべてのxが同じ値のとき、相関係数の分母はどうなりますか？" },
          { type: 'choice', itemId: 'da06-06' },
        ],
      },
      {
        id: 'explain-da06-06', type: 'paragraph', derivationId: 'da06-06-calculation', parts: [
          { type: 'text', text: "xがすべて同じ値なら、どの値から平均を引いても偏差は0です。偏差の二乗の平均も0なので、標準偏差は√0＝0です。" },
        ],
      },
      {
        id: 'da06-06-denominator', type: 'formula', derivationId: 'da06-06-calculation', parts: [
          { type: 'math', latex: "s_xs_y=0\\cdot s_y=0" },
        ],
      },
      {
        id: 'da06-06-result', type: 'paragraph', derivationId: 'da06-06-calculation', parts: [
          { type: 'text', text: "分母が0なので相関係数は定義できません。両方の標準偏差が正で分子の共分散が0なら、相関係数は0になります。" },
        ],
      },
      {
        id: 'zero-example', type: 'paragraph', parts: [
          { type: 'text', text: "前の単元で見た、中央が低く両端が高い図では、xとyはどちらも変化しています。左側と右側で偏差の積が打ち消し合うため、相関係数が0でも、図には曲がった傾向が見えます。" },
        ],
      },
      { id: 'properties', type: 'heading', text: "式から相関係数の性質を確かめる" },
      {
        id: 'ask-da06-07', type: 'paragraph', parts: [
          { type: 'text', text: "横軸と縦軸を入れ替えます。相関係数はどうなりますか？" },
          { type: 'choice', itemId: 'da06-07' },
        ],
      },
      {
        id: 'explain-da06-07', type: 'paragraph', derivationId: 'da06-07-calculation', parts: [
          { type: 'text', text: "同じ観測の組のまま、横と縦だけを交換します。偏差の積も標準偏差の積も、掛ける順が入れ替わります。" },
        ],
      },
      {
        id: 'da06-07-product', type: 'formula', derivationId: 'da06-07-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&(y-\\bar{y})(x-\\bar{x})\\\\&=(x-\\bar{x})(y-\\bar{y})\\end{aligned}" },
        ],
      },
      {
        id: 'da06-07-denominator', type: 'formula', derivationId: 'da06-07-calculation', parts: [
          { type: 'math', latex: "s_y s_x=s_x s_y" },
        ],
      },
      {
        id: 'da06-07-result', type: 'paragraph', derivationId: 'da06-07-calculation', parts: [
          { type: 'text', text: "両方の積の値が同じなので、相関係数は変わりません。" },
        ],
      },
      { id: 'axes-swapped', type: 'figure', figureId: 'axes-swapped' },
      { id: 'da06-r027-negative-heading', type: 'heading', text: "横の値を−2倍して5を足す", exampleFrameId: 'da06-example-negative-rescale' },
      {
        id: 'da06-r027-negative-intro', type: 'paragraph', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "text", text: "最初の三組に戻ります。縦の値はそのままにして、横の値だけ" },
          { type: "math", latex: "x'=-2x+5" },
          { type: "text", text: " と変換します。変換後の横の値は3、1、−1です。" },
        ],
      },
      {
        id: 'da06-r027-negative-mean', type: 'formula', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "math", latex: "\\begin{aligned}\\overline{x'}&=\\frac{3+1-1}{3}=1\\\\&=-2\\bar{x}+5\\end{aligned}" },
        ],
      },
      {
        id: 'da06-r027-negative-substitute', type: 'formula', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "math", latex: "\\begin{aligned}&x'-\\overline{x'}\\\\&=(-2x+5)\\\\&\\quad-(-2\\bar{x}+5)\\end{aligned}" },
        ],
      },
      {
        id: 'da06-r027-negative-sign-prompt', type: 'paragraph', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "text", text: "後ろのかっこを外すと、" },
          { type: "math", latex: "2\\bar{x}" },
          { type: "text", text: " の前の符号はどちらですか？" },
        ],
      },
      {
        id: 'da06-r027-negative-sign', type: 'formula', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "math", latex: "-2x+5" },
          { type: "choice", itemId: "da06-r027-negative-mean-sign" },
          { type: "math", latex: "2\\bar{x}-5" },
        ],
      },
      {
        id: 'da06-08-deviation', type: 'formula', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "math", latex: "\\begin{aligned}&x'-\\overline{x'}\\\\&=-2x+5+2\\bar{x}-5\\\\&=-2x+2\\bar{x}\\\\&=-2(x-\\bar{x})\\end{aligned}" },
        ],
      },
      {
        id: 'da06-r027-negative-a', type: 'paragraph', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "text", text: "Aの横の偏差は3−1＝2、縦の偏差は−1なので、積は−2です。もとの積1の−2倍です。BとCの積は0のままです。" },
        ],
      },
      {
        id: 'da06-r027-negative-covariance', type: 'formula', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "math", latex: "\\begin{aligned}s_{x'y}&=\\overline{-2(x-\\bar{x})(y-\\bar{y})}\\\\&=-2s_{xy}\\end{aligned}" },
        ],
      },
      {
        id: 'da06-r027-negative-variance-intro', type: 'paragraph', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "text", text: "分母に使う横の標準偏差を求めます。横の偏差を二乗して平均すると、変換後の横の分散になります。" },
        ],
      },
      {
        id: 'da06-r027-negative-variance', type: 'formula', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "math", latex: "\\begin{aligned}s_{x'}^2&=\\overline{\\{-2(x-\\bar{x})\\}^2}\\\\&=4s_x^2\\end{aligned}" },
        ],
      },
      {
        id: 'da06-r027-negative-sd-prompt', type: 'paragraph', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "text", text: "横の標準偏差は、もとの何倍ですか？" },
        ],
      },
      {
        id: 'da06-r027-negative-sd', type: 'formula', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "math", latex: "s_{x'}=\\sqrt{4s_x^2}=" },
          { type: "choice", itemId: "da06-r027-negative-sd-factor" },
          { type: "math", latex: "s_x" },
        ],
      },
      {
        id: 'da06-08-ratio-intro', type: 'paragraph', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "text", text: "横の標準偏差は2倍、縦の標準偏差は同じなので、分母は" },
          { type: "math", latex: "2s_xs_y" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'da06-r027-negative-r-setup', type: 'formula', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "math", latex: "r'=\\frac{-2s_{xy}}{2s_xs_y}" },
        ],
      },
      {
        id: 'ask-da06-08', type: 'paragraph', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "text", text: "xだけを−2倍して5を足します。相関係数1/2はどうなりますか？" },
          { type: "choice", itemId: "da06-08" },
        ],
      },
      {
        id: 'explain-da06-08', type: 'paragraph', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "text", text: "分子と分母に共通する2を約分すると、もとの相関係数にマイナスが付きます。" },
        ],
      },
      {
        id: 'da06-08-ratio', type: 'formula', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "math", latex: "\\begin{aligned}r'&=\\frac{-2s_{xy}}{2s_xs_y}\\\\&=-\\frac{s_{xy}}{s_xs_y}\\\\&=-r=-\\frac12\\end{aligned}" },
        ],
      },
      { id: 'negative-rescale', type: 'figure', figureId: 'negative-rescale', exampleFrameId: 'da06-example-negative-rescale' },
      {
        id: 'da06-08-result', type: 'paragraph', exampleFrameId: 'da06-example-negative-rescale', parts: [
          { type: "text", text: "もとの横と縦の標準偏差がどちらも正なら、片方を正の倍率で変換したとき、相関係数は同じです。負の倍率では絶対値が同じで、" },
          { type: "math", latex: "r'=-r" },
          { type: "text", text: " になります。もとの相関係数が0なら0のままです。倍率が0なら変換後の標準偏差が0なので、相関係数は定義できません。" },
        ],
      },
      {
        id: 'unit-scale', type: 'paragraph', derivationId: 'da06-09-preparation', parts: [
          { type: 'text', text: "xとyの標準偏差がどちらも正であるとします。各偏差をそれぞれの標準偏差で割ってuとvを作ります。長い横線は式全体の平均を表します。" },
        ],
      },
      {
        id: 'standardized-deviations', type: 'formula', derivationId: 'da06-09-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}u&=\\frac{x-\\bar{x}}{s_x}\\\\v&=\\frac{y-\\bar{y}}{s_y}\\end{aligned}" },
        ],
      },
      {
        id: 'standardized-explanation', type: 'paragraph', derivationId: 'da06-09-preparation', parts: [
          { type: 'text', text: "uの二乗の平均は、xの偏差の二乗の平均を分散で割った値です。vも同じように計算できます。" },
        ],
      },
      {
        id: 'da06-09-u-square', type: 'formula', derivationId: 'da06-09-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}\\overline{u^2}&=\\frac{\\overline{(x-\\bar{x})^2}}{s_x^2}\\\\&=\\frac{s_x^2}{s_x^2}\\\\&=1\\end{aligned}" },
        ],
      },
      {
        id: 'da06-09-uv-intro', type: 'paragraph', derivationId: 'da06-09-preparation', parts: [
          { type: 'text', text: "uvの平均では、偏差の積を平均した共分散が分子になります。" },
        ],
      },
      {
        id: 'da06-09-uv', type: 'formula', derivationId: 'da06-09-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}\\overline{uv}&=\\frac{\\overline{(x-\\bar x)(y-\\bar y)}}{s_xs_y}\\\\&=\\frac{s_{xy}}{s_xs_y}\\\\&=r\\end{aligned}" },
        ],
      },
      {
        id: 'standardized-moments', type: 'formula', derivationId: 'da06-09-preparation', parts: [
          { type: 'math', latex: "\\small \\overline{u^2}=1,\\quad\\overline{v^2}=1,\\quad\\overline{uv}=r" },
        ],
      },
      {
        id: 'da06-09-square-intro', type: 'paragraph', derivationId: 'da06-09-preparation', parts: [
          { type: 'text', text: "差の二乗を展開し、項ごとの平均に分けてから、この三つの値を代入します。" },
        ],
      },
      {
        id: 'square-difference-mean', type: 'formula', derivationId: 'da06-09-preparation', parts: [
          { type: 'math', latex: "\\small \\begin{aligned}&\\overline{(u-v)^2}\\\\&=\\overline{u^2-2uv+v^2}\\\\&=\\overline{u^2}-2\\,\\overline{uv}+\\overline{v^2}\\\\&=1-2r+1\\\\&=2-2r\\end{aligned}" },
        ],
      },
      {
        id: 'da06-r038-nonnegative-intro', type: 'paragraph', derivationId: 'da06-09-preparation', parts: [
          { type: 'text', text: "一組ごとに、" },
          { type: 'math', latex: 'u-v' },
          { type: 'text', text: " を二乗した値は0以上です。0以上の数を平均した値も0以上になります。" },
        ],
      },
      {
        id: 'ask-da06-r038-square-mean-comparison', type: 'paragraph', parts: [
          { type: 'text', text: "標準偏差がいずれも正のデータでは、どの場合も必ず成り立つ関係はどれですか？" },
          { type: 'choice', itemId: 'da06-r038-square-mean-comparison' },
        ],
      },
      {
        id: 'explain-da06-r038-square-mean-comparison', type: 'paragraph', derivationId: 'da06-09-upper-preparation', parts: [
          { type: 'math', latex: 'r' },
          { type: 'text', text: " を含む項を右側にまとめるため、両辺に " },
          { type: 'math', latex: '2r' },
          { type: 'text', text: " を加えます。同じ量を両辺に加えても、不等号の向きはそのままです。" },
        ],
      },
      {
        id: 'da06-r038-adding-to-both-sides', type: 'formula', derivationId: 'da06-09-upper-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}2-2r&\\geq0\\\\2-2r+2r&\\geq0+2r\\\\2&\\geq2r\\end{aligned}" },
        ],
      },
      {
        id: 'da06-r038-divide', type: 'paragraph', derivationId: 'da06-09-upper-preparation', parts: [
          { type: 'text', text: "両辺を正の2で割ります。このとき不等号の向きはそのままです。" },
        ],
      },
      {
        id: 'ask-da06-09', type: 'paragraph', parts: [
          { type: 'text', text: "両方の偏差をそれぞれの標準偏差で割った値を " },
          { type: 'math', latex: 'u,v' },
          { type: 'text', text: " とします。" },
          { type: 'math', latex: '\\mathord{(u-v)^2}' },
          { type: 'text', text: " の平均は " },
          { type: 'math', latex: '\\mathord{2-2r}' },
          { type: 'text', text: " です。この値から " },
          { type: 'math', latex: 'r' },
          { type: 'text', text: " について何が言えますか？" },
          { type: 'choice', itemId: 'da06-09' },
        ],
      },
      {
        id: 'explain-da06-09', type: 'paragraph', derivationId: 'da06-09-calculation', parts: [
          { type: 'math', latex: 'r' },
          { type: 'text', text: " が左に来るように書き直します。" },
        ],
      },
      {
        id: 'da06-09-upper', type: 'formula', derivationId: 'da06-09-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}2r&\\leq2\\\\r&\\leq1\\end{aligned}" },
        ],
      },
      {
        id: 'da06-09-lower-intro', type: 'paragraph', derivationId: 'da06-09-calculation', parts: [
          { type: 'text', text: "和の二乗の平均もゼロ以上です。中央の項の符号が正になるので、下限が求まります。" },
        ],
      },
      {
        id: 'da06-09-square-sum', type: 'formula', derivationId: 'da06-09-calculation', parts: [
          { type: 'math', latex: "\\small \\begin{aligned}&\\overline{(u+v)^2}\\\\&=\\overline{u^2}+2\\,\\overline{uv}+\\overline{v^2}\\\\&=1+2r+1\\\\&=2+2r\\end{aligned}" },
        ],
      },
      {
        id: 'da06-09-lower-operation', type: 'paragraph', derivationId: 'da06-09-calculation', parts: [
          { type: 'text', text: "両辺から2を引き、正の2で割って下限を求めます。" },
        ],
      },
      {
        id: 'da06-09-lower', type: 'formula', derivationId: 'da06-09-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}2+2r&\\geq0\\\\2r&\\geq-2\\\\r&\\geq-1\\end{aligned}" },
        ],
      },
      {
        id: 'da06-09-combine', type: 'paragraph', derivationId: 'da06-09-calculation', parts: [
          { type: 'text', text: "下限と上限を合わせます。" },
        ],
      },
      {
        id: 'square-sum-and-bound', type: 'formula', derivationId: 'da06-09-calculation', parts: [
          { type: 'math', latex: "-1\\leq r\\leq1" },
        ],
      },
      {
        id: 'da06-10-zero-mean', type: 'formula', derivationId: 'da06-10-preparation', parts: [
          { type: 'math', latex: "\\overline{(u-v)^2}=2-2\\cdot1=0" },
        ],
      },
      {
        id: 'ask-da06-10', type: 'paragraph', parts: [
          { type: 'math', latex: '\\mathord{r=1}' },
          { type: 'text', text: " のとき、" },
          { type: 'math', latex: '\\mathord{(u-v)^2}' },
          { type: 'text', text: " は各組でいくつですか？" },
          { type: 'choice', itemId: 'da06-10' },
        ],
      },
      {
        id: 'explain-da06-10', type: 'paragraph', derivationId: 'da06-10-calculation', parts: [
          { type: 'text', text: "どの項も0以上です。一つでも正なら平均は正になるので、平均が0なら差の二乗はどの組でも0です。よって全組でu＝vです。" },
        ],
      },
      {
        id: 'da06-10-negative-mean', type: 'formula', derivationId: 'da06-10-calculation', parts: [
          { type: 'math', latex: '\\overline{(u+v)^2}=2+2(-1)=0' },
        ],
      },
      {
        id: 'da06-10-negative-result', type: 'paragraph', derivationId: 'da06-10-calculation', parts: [
          { type: 'text', text: "相関係数が−1のときは和の二乗の平均が0です。同じ理由で全組でu＝−vです。" },
        ],
      },
      {
        id: 'da06-10-coordinates', type: 'paragraph', derivationId: 'da06-10-calculation', parts: [
          { type: 'text', text: "uとvを元の値の式に戻し、両辺にyの標準偏差を掛けます。複号の正はr＝1、負はr＝−1に対応します。" },
        ],
      },
      {
        id: 'da06-10-line', type: 'formula', derivationId: 'da06-10-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}\\frac{y-\\bar{y}}{s_y}&=\\pm\\frac{x-\\bar{x}}{s_x}\\\\y-\\bar{y}&=\\pm\\frac{s_y}{s_x}(x-\\bar{x})\\end{aligned}" },
        ],
      },
      {
        id: 'da06-10-result', type: 'paragraph', derivationId: 'da06-10-calculation', parts: [
          { type: 'text', text: "両方の標準偏差が正なので、正の符号のときは右上がり、負の符号のときは右下がりの直線になります。" },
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
        id: 'da06-r025-a-x-coordinate', label: "Aの横の座標を代入する",
        prompt: "Aの横の座標を、式の最初の数に入れましょう。", answer: "1", answerType: 'formula',
        purpose: 'representation-link', scaffoldLevel: 'strong',
        choices: ["1", "2"],
        wrongChoiceHints: { "2": "2は横の平均です。点Aの座標に戻りましょう。" },
        hints: ["A(1,1)の最初の数が横の座標です。"],
      },
      {
        id: 'da06-r025-a-x-deviation', label: "Aの横の偏差の符号と値を求める",
        prompt: "Aの横の偏差は、符号を含めていくつですか？", answer: "−1", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["−1", "1", "0"],
        wrongChoiceHints: { "1": "Aは平均の線より左です。", "0": "Aは横の平均を通る線の上にありますか？" },
        hints: ["1は2より1小さいので、差の符号を確かめましょう。"],
      },
      {
        id: 'da06-01', label: "一組の二つの偏差を掛ける",
        prompt: "Aの横と縦の偏差を掛けるといくつですか？", answer: "1", answerType: 'number',
        purpose: 'representation-link', scaffoldLevel: 'strong',
        choices: ["1", "−1"],
        wrongChoiceHints: {
          "−1": "二つの偏差の符号をそれぞれ見ましょう。",
        },
        hints: ["負の数どうしを掛けると、積の符号はどうなりますか？"],
      },
      {
        id: 'da06-r025-b-y-coordinate', label: "Bの縦の座標を代入する",
        prompt: "Bの縦の座標を、縦の偏差の式に入れましょう。", answer: "3", answerType: 'formula',
        purpose: 'representation-link', scaffoldLevel: 'medium',
        choices: ["3", "2", "1"],
        wrongChoiceHints: { "2": "Bの最初の数2は横の値です。", "1": "点Aと点Bのどちらを見ていますか？" },
        hints: ["B(2,3)の二番目の数が縦の座標です。"],
      },
      {
        id: 'da06-r025-pair-count', label: "積の平均の分母に観測の組数を入れる",
        prompt: "この積の平均を求めるには、何組分で割りますか？", answer: "3", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["3", "1", "2"],
        wrongChoiceHints: { "1": "積が0のBとCも、観測した組です。", "2": "横と縦は二つの変量です。いま数えるのは点の個数です。" },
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
          "＋0.5": "符号は向きです。0からの離れ方を比べましょう。",
          "同じ強さ": "0からそれぞれどれくらい離れていますか。",
          "符号が違うと強さを比べられない": "向きと直線への集まり方を別々に読みます。",
        },
        hints: ["二つの係数の絶対値を比べましょう。"],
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
          "−": "引き算の符号を、後ろのかっこの各項に掛けましょう。",
        },
        hints: ["−(−3)の符号を確かめてから、−(−2x̄)にも同じ規則を使いましょう。"],
      },
      {
        id: 'da06-r027-negative-sd-factor', label: "横の標準偏差の倍率を求める",
        prompt: "横の標準偏差は、もとの何倍ですか？", answer: "2", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["2","−2","4"],
        wrongChoiceHints: {
          "4": "4倍になるのは分散です。標準偏差にするには平方根を取ります。",
          "−2": "標準偏差は平方根の値です。負の値にはなりません。",
        },
        hints: ["平方根を取るとき、4は2になります。"],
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
        choices: ['2-2r\\geq0', '2-2r\\leq0', '2-2r=0'],
        wrongChoiceHints: {
          '2-2r\\leq0': "二乗した値は0か正の値になります。平均を0と比べましょう。",
          '2-2r=0': "0以上の平均には、0になる場合と正になる場合があります。",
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
