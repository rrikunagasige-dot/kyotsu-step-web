import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa04Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da04',
  revision: 3,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA04',
    orderInChapter: 4,
    sourcePages: [148, 149, 150, 151],
  },
  title: '分散と標準偏差',
  source: {
    type: 'reference',
    label: '啓林館版 深進数学Ⅰ 第5章 第1節 分散と標準偏差',
    rightsNote: '準拠ガイド p.177–179 の対応範囲を参照。本文・設問・図表は新規制作。',
  },
  objectives: [
    '偏差から分散と標準偏差を求め、その単位を区別する',
    '偏差の二乗を展開して分散の別式を導く',
    '同じ一次変換を各値に行うときの平均と散らばりを比べる',
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'baseline-number-line',
        src: '/assets/math/textbook/data-analysis/da04/baseline-number-line.svg',
        alt: "数直線に三日分の2、4、6ページを示す。平均は中央の4ページ。",
        overlays: [],
      },
      {
        id: 'deviations-table',
        src: '/assets/math/textbook/data-analysis/da04/deviations-table.svg',
        alt: "記録2、4、6ページと、平均との差−2、0、＋2ページ。",
        overlays: [],
      },
      {
        id: 'squared-deviations-table',
        src: '/assets/math/textbook/data-analysis/da04/squared-deviations-table.svg',
        alt: "記録2、4、6ページ。偏差は−2、0、＋2、二乗は4、0、4。",
        overlays: [],
      },
      {
        id: 'variance-table',
        src: '/assets/math/textbook/data-analysis/da04/variance-table.svg',
        alt: "偏差の二乗4、0、4を足し、3日で割ると分散は8/3。",
        overlays: [],
      },
      {
        id: 'variance-identity-comparison',
        src: '/assets/math/textbook/data-analysis/da04/variance-identity-comparison.svg',
        alt: "記録1、2、6の分散。偏差の二乗を平均すると(4＋1＋9)÷3。二乗の平均から平均の二乗を引くと41/3−9。どちらも14/3。",
        overlays: [],
      },
      {
        id: 'translated-number-line',
        src: '/assets/math/textbook/data-analysis/da04/translated-number-line.svg',
        alt: "同じ数直線に、元の2、4、6ページと、すべてに1を足した3、5、7ページを表示。",
        overlays: [],
      },
      {
        id: 'scaled-number-line',
        src: '/assets/math/textbook/data-analysis/da04/scaled-number-line.svg',
        alt: "同じ数直線に、元の2、4、6ページと、すべてを2倍して1を足した5、9、13ページを表示。",
        overlays: [],
      },
      {
        id: 'negative-scale',
        src: '/assets/math/textbook/data-analysis/da04/negative-scale.svg',
        alt: "元の2、4、6ページは、−2倍して13を足すと順に9、5、1ページ。平均は4から5へ動き、偏差の大きさは2倍。",
        overlays: [],
      },
    ],
    readingFlow: [
      { id: 'deviations', type: 'heading', text: "離れ方を一つの値にまとめる" },
      {
        id: 'intro', type: 'paragraph', derivationId: 'da04-01-mean', parts: [
          { type: 'text', text: "三日間に読んだページ数は2、4、6ページでした。まず、平均を求めます。" },
        ],
      },
      {
        id: 'da04-01-mean', type: 'formula', derivationId: 'da04-01-mean', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{2+4+6}{3}\\\\&=\\frac{12}{3}\\\\&=4\\end{aligned}" },
        ],
      },
      {
        id: 'da04-01-setup', type: 'paragraph', derivationId: 'da04-01-mean', parts: [
          { type: 'text', text: "平均は4ページです。各日の記録は、平均からどれくらい離れているでしょうか。" },
        ],
      },
      { id: 'baseline-number-line', type: 'figure', figureId: 'baseline-number-line' },
      {
        id: 'ask-da04-01', type: 'paragraph', parts: [
          { type: 'text', text: "2ページの日は、平均からいくつずれていますか。左を負、右を正として答えましょう。" },
          { type: 'choice', itemId: 'da04-01' },
        ],
      },
      {
        id: 'da04-01-deviation', type: 'formula', derivationId: 'da04-01-calculation', parts: [
          { type: 'math', latex: "2-4=-2" },
        ],
      },
      {
        id: 'explain-da04-01', type: 'paragraph', derivationId: 'da04-01-calculation', parts: [
          { type: 'text', text: "2ページの日は平均より2ページ少ないことが分かります。各値から平均を引いた値を" },
          { type: 'term', text: "偏差" },
          { type: 'text', text: "といいます。" },
        ],
      },
      { id: 'deviations-table', type: 'figure', figureId: 'deviations-table', hideAfterItemId: 'da04-02' },
      {
        id: 'da04-02-deviations-intro', type: 'paragraph', derivationId: 'da04-02-preparation', parts: [
          { type: 'text', text: "各日の記録から4を引き、三つの偏差を求めます。" },
        ],
      },
      {
        id: 'da04-02-deviations', type: 'formula', derivationId: 'da04-02-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}2-4&=-2\\\\4-4&=0\\\\6-4&=2\\end{aligned}" },
        ],
      },
      {
        id: 'ask-da04-02', type: 'paragraph', parts: [
          { type: 'text', text: "三つの偏差 −2、0、＋2 を足すと、いくつですか？" },
          { type: 'choice', itemId: 'da04-02' },
        ],
      },
      {
        id: 'da04-02-example', type: 'formula', derivationId: 'da04-02-calculation', parts: [
          { type: 'math', latex: "(-2)+0+2=0" },
        ],
      },
      {
        id: 'explain-da04-02', type: 'paragraph', derivationId: 'da04-02-calculation', parts: [
          { type: 'text', text: "正と負の偏差が打ち消し合います。一般にも、記録がn個で平均がmなら、元の合計はn×mです。各値からmを引いた偏差の和は、次のようになります。" },
        ],
      },
      {
        id: 'da04-02-rule', type: 'formula', derivationId: 'da04-02-calculation', parts: [
          { type: 'math', latex: "\\small \\begin{aligned}&(x_1-m)+\\cdots+(x_n-m)\\\\&=(x_1+\\cdots+x_n)-nm\\\\&=nm-nm\\\\&=0\\end{aligned}" },
        ],
      },
      {
        id: 'square-reason', type: 'paragraph', parts: [
          { type: 'text', text: "違いがあっても、符号つきの偏差は平均すると0になります。離れた大きさを一つの値にするため、ここでは偏差をそれぞれ二乗します。" },
        ],
      },
      { id: 'squared-deviations-table', type: 'figure', figureId: 'squared-deviations-table', hideAfterItemId: 'da04-03' },
      {
        id: 'ask-da04-03', type: 'paragraph', parts: [
          { type: 'text', text: "すべての偏差を二乗しました。二乗した離れ方の平均を表す式はどれですか？" },
          { type: 'choice', itemId: 'da04-03' },
        ],
      },
      {
        id: 'da04-03-squares', type: 'formula', derivationId: 'da04-03-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}(-2)^2&=4\\\\0^2&=0\\\\2^2&=4\\end{aligned}" },
        ],
      },
      {
        id: 'da04-03-average', type: 'paragraph', derivationId: 'da04-03-calculation', parts: [
          { type: 'text', text: "二乗した値を足し、三日分なので3で割ります。" },
        ],
      },
      {
        id: 'da04-03-variance', type: 'formula', derivationId: 'da04-03-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{4+0+4}{3}\\\\&=\\frac{8}{3}\\end{aligned}" },
        ],
      },
      {
        id: 'explain-da04-03', type: 'paragraph', derivationId: 'da04-03-calculation', parts: [
          { type: 'text', text: "偏差の二乗の平均を" },
          { type: 'term', text: "分散" },
          { type: 'text', text: "といいます。二乗した値はゼロ以上です。すべての値が平均と同じとき、すべての偏差が0になるので分散も0になります。分散が0なら、ゼロ以上の二乗を足した結果が0なので、どの偏差も0です。" },
        ],
      },
      { id: 'variance-table', type: 'figure', figureId: 'variance-table' },
      {
        id: 'absolute-difference', type: 'paragraph', parts: [
          { type: 'text', text: "平均からの距離をまとめるには、偏差の絶対値を平均する方法もあります。ここでは二乗を使う分散を学び、絶対偏差は探究で比べます。" },
        ],
      },
      {
        id: 'da04-04-squared-unit', type: 'paragraph', derivationId: 'da04-04-preparation', parts: [
          { type: 'text', text: "偏差の単位はページです。二乗して平均した分散の単位はページの二乗になります。" },
        ],
      },
      {
        id: 'ask-da04-04', type: 'paragraph', parts: [
          { type: 'text', text: "ページと同じ単位で散らばりを表すには、分散にどんな操作をしますか？" },
          { type: 'choice', itemId: 'da04-04' },
        ],
      },
      {
        id: 'da04-04-square-root', type: 'formula', derivationId: 'da04-04-calculation', parts: [
          { type: 'math', latex: "\\sqrt{\\frac{8}{3}}" },
        ],
      },
      {
        id: 'explain-da04-04', type: 'paragraph', derivationId: 'da04-04-calculation', parts: [
          { type: 'text', text: "分散の平方根を" },
          { type: 'term', text: "標準偏差" },
          { type: 'text', text: "といいます。この例の標準偏差の単位は、元の記録と同じページです。" },
        ],
      },
      {
        id: 'unit-and-definition', type: 'paragraph', parts: [
          { type: 'text', text: "標準偏差は「二乗した偏差の平均」の平方根です。求めるときは二乗してから平均し、最後に平方根をとります。" },
        ],
      },
      { id: 'variance-identity', type: 'heading', text: "分散の別式がなぜ成り立つか" },
      {
        id: 'constant-mean', type: 'paragraph', parts: [
          { type: 'text', text: "記録を " },
          { type: 'math', latex: 'x_1,\\dots,x_n' },
          { type: 'text', text: "、平均を " },
          { type: 'math', latex: 'm' },
          { type: 'text', text: " とします。まず、一つの記録 " },
          { type: 'math', latex: 'x_i' },
          { type: 'text', text: " の偏差の二乗を展開します。" },
        ],
      },
      {
        id: 'expand-deviation', type: 'formula', derivationId: 'da04-variance-expand', parts: [
          { type: 'math', latex: '\\begin{aligned}&(x_i-m)^2\\\\&=x_i^2-2mx_i+m^2\\end{aligned}' },
        ],
      },
      {
        id: 'variance-middle-term', type: 'paragraph', derivationId: 'da04-variance-expand', parts: [
          { type: 'text', text: "どの記録でも " },
          { type: 'math', latex: 'm' },
          { type: 'text', text: " は等しく、記録の平均は " },
          { type: 'math', latex: 'm' },
          { type: 'text', text: " です。中央の項の平均を求めます。" },
        ],
      },
      {
        id: 'ask-da04-05', type: 'formula', derivationId: 'da04-variance-expand', parts: [
          { type: 'math', latex: '\\small -2m\\cdot\\dfrac{x_1+\\cdots+x_n}{n}=' },
          { type: 'choice', itemId: 'da04-05' },
        ],
      },
      {
        id: 'variance-middle-substitution', type: 'formula', derivationId: 'da04-variance-expand', parts: [
          { type: 'math', latex: '-2m\\cdot m=-2m^2' },
        ],
      },
      {
        id: 'explain-da04-05', type: 'paragraph', derivationId: 'da04-variance-expand', parts: [
          { type: 'text', text: "分散を " },
          { type: 'math', latex: 's^2' },
          { type: 'text', text: " とします。展開した三つの項を、それぞれ平均します。" },
        ],
      },
      {
        id: 'variance-identity-line', type: 'formula', derivationId: 'da04-variance-expand', parts: [
          {
            type: 'math',
            latex: [
              '\\scriptsize\\begin{aligned}',
              's^2&=\\dfrac{(x_1-m)^2+\\cdots+(x_n-m)^2}{n}\\\\',
              '&=\\dfrac{x_1^2+\\cdots+x_n^2}{n}-2m\\cdot m+m^2\\\\',
              '&=\\dfrac{x_1^2+\\cdots+x_n^2}{n}-2m^2+m^2\\\\',
              '&=\\dfrac{x_1^2+\\cdots+x_n^2}{n}-m^2',
              '\\end{aligned}',
            ].join(''),
          },
        ],
      },
      {
        id: 'variance-identity-result', type: 'paragraph', parts: [
          { type: 'text', text: "このように、分散はデータの" },
          { type: 'term', text: "二乗の平均−平均の二乗" },
          { type: 'text', text: "で求められます。" },
        ],
      },
      {
        id: 'da04-06-new-records', type: 'paragraph', derivationId: 'da04-06-preparation', parts: [
          { type: 'text', text: "新しい記録は1、2、6です。値の平均を" },
          { type: 'math', latex: "m" },
          { type: 'text', text: "、二乗した値の平均を" },
          { type: 'math', latex: "\\overline{x^2}" },
          { type: 'text', text: "とします。" },
        ],
      },
      {
        id: 'da04-06-mean', type: 'formula', derivationId: 'da04-06-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}m&=\\frac{1+2+6}{3}\\\\&=\\frac{9}{3}\\\\&=3\\end{aligned}" },
        ],
      },
      {
        id: 'da04-06-mean-square', type: 'formula', derivationId: 'da04-06-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}\\overline{x^2}&=\\frac{1^2+2^2+6^2}{3}\\\\&=\\frac{1+4+36}{3}\\\\&=\\frac{41}{3}\\end{aligned}" },
        ],
      },
      {
        id: 'ask-da04-06', type: 'paragraph', parts: [
          { type: 'text', text: "二つの平均を使います。分散を求める式はどれですか？" },
          { type: 'choice', itemId: 'da04-06' },
        ],
      },
      {
        id: 'explain-da04-06', type: 'paragraph', derivationId: 'da04-06-calculation', parts: [
          { type: 'text', text: "二乗した値の平均から、記録の平均の二乗を引きます。" },
        ],
      },
      {
        id: 'da04-06-alternative', type: 'formula', derivationId: 'da04-06-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}s^2&=\\overline{x^2}-m^2\\\\&=\\frac{41}{3}-3^2\\\\&=\\frac{41}{3}-9\\\\&=\\frac{41}{3}-\\frac{27}{3}\\\\&=\\frac{14}{3}\\end{aligned}" },
        ],
      },
      {
        id: 'da04-06-direct', type: 'paragraph', derivationId: 'da04-06-calculation', parts: [
          { type: 'text', text: "平均との差は、1−3、2−3、6−3なので、順に−2、−1、3です。定義に戻って、偏差の二乗の平均を求めます。" },
        ],
      },
      {
        id: 'da04-06-verify', type: 'formula', derivationId: 'da04-06-calculation', parts: [
          { type: 'math', latex: "\\small \\begin{aligned}s^2&=\\frac{(-2)^2+(-1)^2+3^2}{3}\\\\&=\\frac{4+1+9}{3}\\\\&=\\frac{14}{3}\\end{aligned}" },
        ],
      },
      {
        id: 'da04-06-result', type: 'paragraph', derivationId: 'da04-06-calculation', parts: [
          { type: 'text', text: "どちらの方法でも、分散は" },
          { type: 'math', latex: "\\frac{14}{3}" },
          { type: 'text', text: "です。" },
        ],
      },
      { id: 'variance-identity-comparison', type: 'figure', figureId: 'variance-identity-comparison' },
      { id: 'transformations', type: 'heading', text: "全員の値に同じ計算をするとき" },
      { id: 'translated-number-line', type: 'figure', figureId: 'translated-number-line' },
      {
        id: 'da04-07-mean-setup', type: 'paragraph', derivationId: 'da04-07-preparation', parts: [
          { type: 'text', text: "元の平均を " },
          { type: 'math', latex: "m" },
          { type: 'text', text: "、1を足した後の平均を " },
          { type: 'math', latex: "m'" },
          { type: 'text', text: " とします。元の平均は " },
          { type: 'math', latex: "m=4" },
          { type: 'text', text: " です。新しい平均の式は " },
          { type: 'math', latex: "m'=\\dfrac{3+5+7}{3}" },
          { type: 'text', text: " です。最初の記録は2から3に変わります。新しい記録3の偏差を " },
          { type: 'math', latex: "d'" },
          { type: 'text', text: " とします。" },
          { type: 'math', latex: "d'" },
          { type: 'text', text: " を表す式はどれですか？" },
        ],
      },
      {
        id: 'da04-07-deviation-choice', type: 'formula', derivationId: 'da04-07-preparation',
        axisRows: [{ left: [0], relation: '=', right: [1] }], parts: [
          { type: 'math', latex: "d'" },
          { type: 'choice', itemId: 'da04-r042-shifted-deviation' },
        ],
      },
      {
        id: 'da04-07-spread-preparation', type: 'paragraph', derivationId: 'da04-07-preparation', parts: [
          { type: 'text', text: "残りも変更後の平均からの差を取ります。分散を比べるときは、その差を二乗して平均します。" },
        ],
      },
      {
        id: 'ask-da04-07', type: 'paragraph', parts: [
          { type: 'text', text: "すべてに1を足して 3、5、7 にすると、平均と分散はどうなりますか？" },
          { type: 'choice', itemId: 'da04-07' },
        ],
      },
      {
        id: 'explain-da04-07', type: 'paragraph', derivationId: 'da04-07-calculation', parts: [
          { type: 'text', text: "三つの記録に1ずつ足したので、合計は3増えます。三つで割るので、平均は1増えます。" },
        ],
      },
      {
        id: 'da04-07-mean', type: 'formula', derivationId: 'da04-07-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
          { left: [], relation: '=', right: [3], continuation: true },
          { left: [], relation: '=', right: [4], continuation: true },
        ], parts: [
          { type: 'math', latex: "m'" },
          { type: 'math', latex: "\\frac{(2+1)+(4+1)+(6+1)}{3}" },
          { type: 'math', latex: "\\frac{2+4+6}{3}+\\frac{3}{3}" },
          { type: 'math', latex: "4+1" },
          { type: 'math', latex: "5" },
        ],
      },
      {
        id: 'da04-07-deviation-intro', type: 'paragraph', derivationId: 'da04-07-calculation', parts: [
          { type: 'text', text: "記録と平均の両方に足した1が、差を取ると消えます。" },
        ],
      },
      {
        id: 'da04-07-deviations', type: 'formula', derivationId: 'da04-07-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}d'&=(2+1)-(4+1)\\\\&=2-4=-2\\\\5-5&=0\\\\7-5&=2\\end{aligned}" },
        ],
      },
      {
        id: 'da04-07-variance-intro', type: 'paragraph', derivationId: 'da04-07-calculation', parts: [
          { type: 'text', text: "二乗する値が元の偏差と同じです。" },
        ],
      },
      {
        id: 'da04-07-variance', type: 'formula', derivationId: 'da04-07-calculation', parts: [
          { type: 'math', latex: "\\frac{(-2)^2+0^2+2^2}{3}=\\frac{8}{3}" },
        ],
      },
      {
        id: 'da04-07-result', type: 'paragraph', derivationId: 'da04-07-calculation', parts: [
          { type: 'text', text: "平均は4から5に増え、分散は元と同じ " },
          { type: 'math', latex: "\\dfrac83" },
          { type: 'text', text: " です。" },
        ],
      },
      { id: 'scaled-number-line', type: 'figure', figureId: 'scaled-number-line' },
      {
        id: 'da04-08-mean-intro', type: 'paragraph', derivationId: 'da04-08-preparation', parts: [
          { type: 'text', text: "記録を5、9、13に換えたときの平均を先に求めます。" },
        ],
      },
      {
        id: 'da04-08-mean', type: 'formula', derivationId: 'da04-08-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{5+9+13}{3}\\\\&=\\frac{27}{3}\\\\&=9\\end{aligned}" },
        ],
      },
      {
        id: 'ask-da04-08', type: 'paragraph', parts: [
          { type: 'text', text: "すべてを2倍して1を足すと 5、9、13 です。新しい偏差を並べるとどうなりますか？" },
          { type: 'choice', itemId: 'da04-08' },
        ],
      },
      {
        id: 'explain-da04-08', type: 'paragraph', derivationId: 'da04-08-calculation', parts: [
          { type: 'text', text: "各値から新しい平均9を引きます。" },
        ],
      },
      {
        id: 'da04-08-deviations', type: 'formula', derivationId: 'da04-08-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}5-9&=-4\\\\9-9&=0\\\\13-9&=4\\end{aligned}" },
        ],
      },
      {
        id: 'da04-08-variance-intro', type: 'paragraph', derivationId: 'da04-08-calculation', parts: [
          { type: 'text', text: "元の偏差の2倍になっています。新たな偏差を二乗して、平均を取ります。" },
        ],
      },
      {
        id: 'da04-08-variance', type: 'formula', derivationId: 'da04-08-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{16+0+16}{3}\\\\&=\\frac{32}{3}\\\\&=4\\left(\\frac{8}{3}\\right)\\end{aligned}" },
        ],
      },
      {
        id: 'da04-08-standard-deviation', type: 'formula', derivationId: 'da04-08-calculation', parts: [
          { type: 'math', latex: "\\sqrt{4(8/3)}=2\\sqrt{8/3}" },
        ],
      },
      {
        id: 'da04-08-result', type: 'paragraph', derivationId: 'da04-08-calculation', parts: [
          { type: 'text', text: "分散は元の4倍、標準偏差は元の2倍です。" },
        ],
      },
      {
        id: 'da04-example-affine-deviation-heading', type: 'heading', exampleFrameId: 'da04-example-affine-deviation',
        exampleLabel: "例題5", text: "変換後の偏差を求める",
      },
      {
        id: 'da04-example-affine-deviation-prompt', type: 'paragraph', exampleFrameId: 'da04-example-affine-deviation', parts: [
          { type: 'text', text: "前の例では、2、4、6を2倍して1を足すと、5、9、13になりました。元の平均は4、新しい平均は9です。最初の値5から平均9を引くと、偏差は−4です。変換の式を使って、この差を作り直しましょう。" },
        ],
      },
      {
        id: 'da04-09-numeric-intro', type: 'paragraph', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-preparation', parts: [
          { type: 'text', text: "値5も平均9も、元の数を2倍して同じ1を足した結果です。" },
        ],
      },
      {
        id: 'da04-09-numeric-deviation', type: 'formula', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}5-9&=(2\\cdot2+1)\\\\&\\quad{}-(2\\cdot4+1)\\\\&=2\\cdot2-2\\cdot4\\\\&\\quad{}+1-1\\\\&=-4\\end{aligned}" },
        ],
      },
      {
        id: 'transform-mean', type: 'paragraph', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-preparation', parts: [
          { type: 'text', text: "元の " },
          { type: 'math', latex: "n" },
          { type: 'text', text: " 個の値を " },
          { type: 'math', latex: "x_1,\\ldots,x_n" },
          { type: 'text', text: "、その平均を " },
          { type: 'math', latex: "m" },
          { type: 'text', text: " とします。各値を " },
          { type: 'math', latex: "a" },
          { type: 'text', text: " 倍して " },
          { type: 'math', latex: "b" },
          { type: 'text', text: " を足すと、合計には " },
          { type: 'math', latex: "b" },
          { type: 'text', text: " が " },
          { type: 'math', latex: "n" },
          { type: 'text', text: " 回加わります。ここでは値は1個以上あり、aとbは実数とします。" },
        ],
      },
      {
        id: 'da04-09-new-mean', type: 'formula', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-preparation', parts: [
          { type: 'math', latex: "\\small \\begin{aligned}&\\frac{a(x_1+\\cdots+x_n)+nb}{n}\\\\&=a\\frac{x_1+\\cdots+x_n}{n}+b\\\\&=am+b\\end{aligned}" },
        ],
      },
      {
        id: 'da04-09-shift-prompt', type: 'paragraph', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-preparation', parts: [
          { type: 'text', text: "変換後の値から変換後の平均を引きます。後ろの括弧を外すと、最後の " },
          { type: 'math', latex: "b" },
          { type: 'text', text: " の前はどちらの符号ですか？" },
        ],
      },
      {
        id: 'da04-09-parentheses', type: 'formula', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-preparation', parts: [
          { type: 'math', latex: "(ax_i+b)-(am+b)" },
        ],
      },
      {
        id: 'da04-09-shift-sign', type: 'formula', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-preparation', parts: [
          { type: 'math', latex: "ax_i+b-am" },
          { type: 'choice', itemId: 'da04-r006-shift-sign' },
          { type: 'math', latex: "b" },
        ],
      },
      {
        id: 'da04-09-cancel-shift', type: 'paragraph', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-preparation', parts: [
          { type: 'text', text: "値と平均の両方に " },
          { type: 'math', latex: "b" },
          { type: 'text', text: " が足されているので、差では " },
          { type: 'math', latex: "b-b=0" },
          { type: 'text', text: " です。" },
        ],
      },
      {
        id: 'da04-09-after-shift', type: 'formula', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}&ax_i+b-am-b\\\\&=ax_i-am\\end{aligned}" },
        ],
      },
      {
        id: 'da04-09-multiplier-intro', type: 'paragraph', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-preparation', parts: [
          { type: 'text', text: "変換前の偏差は、元の値から元の平均を引いた " },
          { type: 'math', latex: "x_i-m" },
          { type: 'text', text: " です。変換後の偏差が " },
          { type: 'math', latex: "c(x_i-m)" },
          { type: 'text', text: " の形になれば、倍率は " },
          { type: 'math', latex: "c" },
          { type: 'text', text: " です。" },
        ],
      },
      {
        id: 'da04-09-coefficient-model', type: 'formula', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}c(x_i-m)&=cx_i-cm\\end{aligned}" },
        ],
      },
      {
        id: 'da04-09-coefficient-compare', type: 'paragraph', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-preparation', parts: [
          { type: 'text', text: "残った二項と、" },
          { type: 'math', latex: "c" },
          { type: 'text', text: " を括弧の中に掛けた二項を見比べましょう。" },
        ],
      },
      {
        id: 'ask-da04-09', type: 'paragraph', exampleFrameId: 'da04-example-affine-deviation', parts: [
          { type: 'text', text: "一般に y＝ax＋b とすると、yの偏差はxの偏差の何倍になりますか？" },
          { type: 'choice', itemId: 'da04-09' },
        ],
      },
      {
        id: 'explain-da04-09', type: 'paragraph', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-calculation', parts: [
          { type: 'text', text: "残った二つの項から共通の " },
          { type: 'math', latex: "a" },
          { type: 'text', text: " をくくり出します。" },
        ],
      },
      {
        id: 'transformed-deviation', type: 'formula', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-calculation', parts: [
          { type: 'math', latex: "ax_i-am=a(x_i-m)" },
        ],
      },
      {
        id: 'da04-09-zero-deviation', type: 'paragraph', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-calculation', parts: [
          { type: 'text', text: "この式の形は、元の偏差が0のときも、偏差どうしを割らずに比べられます。" },
        ],
      },
      {
        id: 'da04-09-variance-intro', type: 'paragraph', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-calculation', parts: [
          { type: 'text', text: "変換前と変換後の標準偏差をそれぞれ " },
          { type: 'math', latex: "s_x,s_y" },
          { type: 'text', text: " とします。変換後の偏差を一つずつ二乗して、その平均を求めます。" },
        ],
      },
      {
        id: 'transformed-spread', type: 'formula', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}s_y^2&=\\frac{1}{n}\\sum_{i=1}^{n}[a(x_i-m)]^2\\\\&=\\frac{a^2}{n}\\sum_{i=1}^{n}(x_i-m)^2\\\\&=a^2s_x^2\\end{aligned}" },
        ],
      },
      {
        id: 'da04-09-root-intro', type: 'paragraph', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-calculation', parts: [
          { type: 'text', text: "標準偏差は分散の非負の平方根です。元の標準偏差もゼロ以上です。" },
        ],
      },
      {
        id: 'da04-09-standard-deviation', type: 'formula', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}s_y&=\\sqrt{a^2s_x^2}\\\\&=\\sqrt{a^2}\\,s_x\\\\&=|a|s_x\\end{aligned}" },
        ],
      },
      {
        id: 'da04-09-result', type: 'paragraph', exampleFrameId: 'da04-example-affine-deviation', derivationId: 'da04-09-calculation', parts: [
          { type: 'text', text: "分散はaの二乗倍、標準偏差はaの絶対値倍です。aが負なら、0でない偏差の符号は逆になります。元の偏差が0なら、変換後の偏差も0です。aが0ならすべての値がbになり、分散も標準偏差も0になります。" },
        ],
      },
      {
        id: 'ask-da04-10', type: 'paragraph', parts: [
          { type: 'text', text: "y＝−2x＋13に換えます。標準偏差は元の何倍ですか？" },
          { type: 'choice', itemId: 'da04-10' },
        ],
      },
      {
        id: 'explain-da04-10', type: 'paragraph', derivationId: 'da04-10-calculation', parts: [
          { type: 'text', text: "元の値2、4、6を変換すると9、5、1です。新しい平均を求めます。" },
        ],
      },
      {
        id: 'da04-10-mean', type: 'formula', derivationId: 'da04-10-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{9+5+1}{3}\\\\&=\\frac{15}{3}\\\\&=5\\end{aligned}" },
        ],
      },
      {
        id: 'da04-10-deviations', type: 'formula', derivationId: 'da04-10-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}9-5&=4\\\\5-5&=0\\\\1-5&=-4\\end{aligned}" },
        ],
      },
      {
        id: 'da04-10-result', type: 'paragraph', derivationId: 'da04-10-calculation', parts: [
          { type: 'text', text: "新しい偏差は元の−2、0、2を−2倍した値です。標準偏差の倍率は−2の絶対値なので2倍です。" },
        ],
      },
      { id: 'negative-scale', type: 'figure', figureId: 'negative-scale' },
      {
        id: 'ask-da04-11', type: 'paragraph', parts: [
          { type: 'text', text: "華氏50、59、68度を摂氏に換えます。C＝(5/9)(F−32)を使うと、標準偏差は何倍ですか？" },
          { type: 'choice', itemId: 'da04-11' },
        ],
      },
      {
        id: 'explain-da04-11', type: 'paragraph', derivationId: 'da04-11-calculation', parts: [
          { type: 'text', text: "換算式を展開して、華氏の温度に掛かる倍率を見つけます。" },
        ],
      },
      {
        id: 'da04-11-conversion', type: 'formula', derivationId: 'da04-11-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}C&=\\frac{5}{9}(F-32)\\\\&=\\frac{5}{9}F-\\frac{160}{9}\\end{aligned}" },
        ],
      },
      {
        id: 'da04-11-deviations-intro', type: 'paragraph', derivationId: 'da04-11-calculation', parts: [
          { type: 'text', text: "華氏50、59、68度を換算すると摂氏10、15、20度です。各平均の59度、15度からの差を記録順に並べます。" },
        ],
      },
      {
        id: 'da04-11-deviations', type: 'formula', derivationId: 'da04-11-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}50-59&=-9\\\\59-59&=0\\\\68-59&=9\\\\10-15&=-5\\\\15-15&=0\\\\20-15&=5\\end{aligned}" },
        ],
      },
      {
        id: 'da04-11-result', type: 'paragraph', derivationId: 'da04-11-calculation', parts: [
          { type: 'text', text: "摂氏の偏差は対応する華氏の偏差の5/9倍です。一次変換後の標準偏差も5/9倍です。" },
        ],
      },
      {
        id: 'summary', type: 'paragraph', parts: [
          { type: 'text', text: "一つの値の散らばりを測りました。次は二つの測定値を組にすると、どんな関係が見えるでしょうか。" },
        ],
      },
    ],
    items: [
      {
        id: 'da04-01', label: "平均との差の符号を決める",
        prompt: "2ページの日は、平均からいくつずれていますか。左を負、右を正として答えましょう。", answer: "−2ページ", answerType: 'text',
        purpose: 'concept-formation', scaffoldLevel: 'strong',
        choices: ["−2ページ", "＋2ページ"],
        wrongChoiceHints: {
          "＋2ページ": "2は4より数直線のどちら側ですか。",
        },
        hints: ["その日の値から平均を引きましょう。"],
      },
      {
        id: 'da04-02', label: "偏差を足して打ち消しを確かめる",
        prompt: "三つの偏差 −2、0、＋2 を足すと、いくつですか？", answer: "0", answerType: 'number',
        purpose: 'concept-formation', scaffoldLevel: 'strong',
        choices: ["0", "4"],
        wrongChoiceHints: {
          "4": "負の偏差も符号を保って足しましょう。",
        },
        hints: ["−2と＋2を先に足すとどうなりますか。"],
      },
      {
        id: 'da04-03', label: "偏差の二乗を平均する",
        prompt: "すべての偏差を二乗しました。二乗した離れ方の平均を表す式はどれですか？", answer: "(4＋0＋4)÷3", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["(4＋0＋4)÷3", "(4＋0＋4)÷2", "(−2＋0＋2)÷3"],
        wrongChoiceHints: {
          "(4＋0＋4)÷2": "0も4ページだった日の偏差の二乗です。記録は何日分ありますか。",
          "(−2＋0＋2)÷3": "二乗した列を使いましょう。",
        },
        hints: ["三つの二乗を足し、記録の日数で割りましょう。"],
      },
      {
        id: 'da04-04', label: "元の単位に戻す演算を選ぶ",
        prompt: "ページと同じ単位で散らばりを表すには、分散にどんな操作をしますか？", answer: "平方根をとる", answerType: 'text',
        purpose: 'concept-formation', scaffoldLevel: 'medium',
        choices: ["平方根をとる", "二乗する", "日数でさらに割る"],
        wrongChoiceHints: {
          "二乗する": "ページの二乗からページの単位へ戻す操作を考えましょう。",
          "日数でさらに割る": "日数で割る操作は分散を求めるときに済ませました。",
        },
        hints: ["ある量を二乗する前の大きさは、どう求められますか。"],
      },
      {
        id: 'da04-05', label: "展開した交差項の平均を求める",
        prompt: "展開した中央の項 −2mx の平均を求めると、どうなりますか？", answer: "−2m²", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'light',
        choices: ["−2m²", "−2m", "0", "＋2m²"],
        wrongChoiceHints: {
          "−2m": "平均を表す分数をmに置き換えます。係数−2mはそのままです。",
          "0": "ここで平均する項は、符号のある偏差そのものではありません。",
          "＋2m²": "中央の項の符号を確認しましょう。",
        },
        hints: ["−2mをまとめて外に出し、xの平均を代入しましょう。"],
      },
      {
        id: 'da04-06', label: "新しい例に分散の別式を用いる",
        prompt: "二つの平均を使います。分散を求める式はどれですか？", answer: "41/3−9＝14/3", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: ["41/3−9＝14/3", "41/3", "41/3−3", "9−41/3"],
        wrongChoiceHints: {
          "41/3": "各値を二乗した平均だけでは、平均からの離れ方を測れません。",
          "41/3−3": "引くのは平均そのものか、平均を二乗した数かを確かめましょう。",
          "9−41/3": "どちらの項から引くか、導いた式をたどりましょう。",
        },
        hints: ["平均3を二乗してから、二乗の平均より引きましょう。"],
      },
      {
        id: 'da04-r042-shifted-deviation', label: "変更後の最初の記録の偏差を表す",
        prompt: "新しい記録3の偏差を表す式はどれですか？", answer: "3-m'", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["3-m'", "3-m", "m'-3"],
        wrongChoiceHints: {
          "3-m": "3は変更後の記録です。平均も変更後の記録から求めます。",
          "m'-3": "偏差の式では最初に記録の値を書きます。",
        },
        hints: ["記録と平均が、どちらも変更後のものか確かめましょう。"],
      },
      {
        id: 'da04-07', label: "平行移動の前後を比べる",
        prompt: "すべてに1を足して 3、5、7 にすると、平均と分散はどうなりますか？", answer: "平均は1増え、分散は同じ", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: ["平均は1増え、分散は同じ", "平均と分散がどちらも1増える", "平均も分散も同じ", "平均は同じで分散が1増える"],
        wrongChoiceHints: {
          "平均と分散がどちらも1増える": "値と平均が同じだけ動くと、差も変わるでしょうか。",
          "平均も分散も同じ": "列全体を数直線の右へ動かしたとき、平均はどこに動きますか。",
          "平均は同じで分散が1増える": "平均の位置と、平均からの差を一つずつ比べましょう。",
        },
        hints: ["3、5、7の平均5を先に求め、差を元の−2、0、＋2と比べましょう。"],
      },
      {
        id: 'da04-08', label: "倍率で偏差が変わる理由を確かめる",
        prompt: "すべてを2倍して1を足すと 5、9、13 です。新しい偏差を並べるとどうなりますか？", answer: "−4、0、＋4", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'light',
        choices: ["−4、0、＋4", "−3、1、5", "−2、0、＋2", "−4、0、＋8"],
        wrongChoiceHints: {
          "−3、1、5": "1を足したとき、平均も同じだけ動くことを使いましょう。",
          "−2、0、＋2": "2倍すると、平均との距離はどうなりますか。",
          "−4、0、＋8": "左と右の値をそれぞれ新しい平均9から見ましょう。",
        },
        hints: ["5−9、9−9、13−9を一つずつ求めましょう。"],
      },
      {
        id: 'da04-r006-shift-sign', label: "平均を引くときの符号を選ぶ",
        prompt: "後ろの括弧を外すと、最後のbの前はどちらの符号ですか？", answer: "−", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'strong',
        choices: ["−", "＋"],
        wrongChoiceHints: { "＋": "後ろの括弧全体を引いています。中の am と b の両方に −1 を掛けます。" },
        hints: ["値から平均を引くので、平均の括弧全体にマイナスを分配しましょう。"],
      },
      {
        id: 'da04-09', label: "一次変換後の偏差を導く",
        prompt: "一般に y＝ax＋b とすると、yの偏差はxの偏差の何倍になりますか？", answer: "a倍", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'light',
        choices: ["a倍", "b倍", "a²倍", "常に同じ"],
        wrongChoiceHints: {
          "b倍": "bは値と平均の両方に加わります。",
          "a²倍": "二乗するのは、偏差を出した次の段階です。",
          "常に同じ": "残った二項と、仮の係数を掛けて展開した二項を見比べましょう。",
        },
        hints: ["yの平均はam＋bです。ax＋bからam＋bを引いてまとめましょう。"],
      },
      {
        id: 'da04-10', label: "負の倍率と標準偏差を区別する",
        prompt: "y＝−2x＋13に換えます。標準偏差は元の何倍ですか？", answer: "2倍", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: ["2倍", "−2倍", "4倍", "13倍"],
        wrongChoiceHints: {
          "−2倍": "標準偏差は0以上の平方根です。倍率の符号を確かめましょう。",
          "4倍": "4倍になるのは分散です。",
          "13倍": "13は全体に加える量です。偏差を取るとどうなるでしょうか。",
        },
        hints: ["分散の倍率4の平方根をとりましょう。"],
      },
      {
        id: 'da04-11', label: "温度換算で標準偏差の倍率を読む",
        prompt: "華氏50、59、68度を摂氏に換えます。C＝(5/9)(F−32)を使うと、標準偏差は何倍ですか？", answer: "5/9倍", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: ["5/9倍", "9/5倍", "25/81倍", "32倍"],
        wrongChoiceHints: {
          "9/5倍": "華氏から摂氏にするときに掛ける数を式で読みましょう。",
          "25/81倍": "その倍率は分散に対応します。",
          "32倍": "−32は全体を移す操作です。単位の刻みを変える倍率を探しましょう。",
        },
        hints: ["Cの式でFに掛かっている係数を見ましょう。"],
      },
    ],
  }],
}

export const [mathDataAnalysisDa04Unit] = validateTextbookUnits([rawDa04Unit])
