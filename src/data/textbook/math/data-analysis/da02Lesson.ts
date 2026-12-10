import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa02Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da02',
  revision: 7,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA02',
    orderInChapter: 2,
    sourcePages: [144, 145],
  },
  title: 'データの代表値',
  source: {
    type: 'reference',
    label: '啓林館版 深進数学Ⅰ 第5章 第1節 データの代表値',
    rightsNote: '準拠ガイド p.175 の対応範囲を参照。本文・設問・図表は新規制作。',
  },
  objectives: [
    '平均値、中央値、最頻値が表す特徴を区別する',
    '大きな値が平均値と中央値に与える影響を比べる',
    '階級値と度数で平均を見積もり、元の値を使った計算と比べる',
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'median-before',
        src: '/assets/math/textbook/data-analysis/da02/median-before.svg',
        alt: "1、2、2、3、17を小さい順に、1番から5番まで置いた列。",
        overlays: [],
      },
      {
        id: 'median-after',
        src: '/assets/math/textbook/data-analysis/da02/median-after.svg',
        alt: "小さい順の1、2、2、3、17のうち、3番の2を強調。前にも後ろにも二つずつある。",
        overlays: [],
      },
      {
        id: 'extreme-comparison',
        src: '/assets/math/textbook/data-analysis/da02/extreme-comparison.svg',
        alt: "最後の値を17から37に変える前後を比較。平均値は5から9に増え、中央値は2のまま。",
        overlays: [],
      },
      {
        id: 'class-values-empty',
        src: '/assets/math/textbook/data-analysis/da02/class-values-empty.svg',
        alt: "通学時間の度数表。10以上15未満は2人、15以上20未満は3人、20以上25未満は5人、25以上30未満は2人。",
        overlays: [],
        answerLayers: {
          width: 408,
          height: 232,
          images: [{
            id: 'class-values-reveal',
            src: '/assets/math/textbook/data-analysis/da02/class-values-filled.svg',
            alt: '階級値は上から12.5分、17.5分、22.5分、27.5分。',
            afterItemIds: ['da02-06'],
          }],
        },
      },
      {
        id: 'class-values-filled',
        src: '/assets/math/textbook/data-analysis/da02/class-values-filled.svg',
        alt: "通学時間の度数表。順に2人と12.5分、3人と17.5分、5人と22.5分、2人と27.5分。合計12人。",
        overlays: [],
      },
      {
        id: 'mean-comparison',
        src: '/assets/math/textbook/data-analysis/da02/mean-comparison.svg',
        alt: "元の記録の平均は236分を12人で割った約19.67分。階級値を使った見積りは245分を12人で割った約20.42分。",
        overlays: [],
      },
    ],
    readingFlow: [
      { id: 'mean-and-median', type: 'heading', exampleLabel: '導入例', text: '五人の記録を等しく分ける', exampleFrameId: 'da02-example-five-records' },
      {
        id: 'intro', type: 'paragraph', exampleFrameId: 'da02-example-five-records', parts: [
          { type: 'text', text: "五人の記録は、小さい順に" },
          { type: 'math', latex: '1,\\,2,\\,2,\\,3,\\,17' },
          { type: 'text', text: 'です。合計を変えず、五人に同じ量ずつ分け直すと、一人分はいくつですか？' },
        ],
      },
      { id: 'da02-r041-mean-solution', type: 'marker', kind: 'solution', text: '解法', exampleFrameId: 'da02-example-five-records' },
      {
        id: 'da02-mean-sum-intro', type: 'paragraph', exampleFrameId: 'da02-example-five-records', derivationId: 'da02-mean-calculation', parts: [
          { type: 'text', text: '五人それぞれの記録を使います。五人分の合計を' },
          { type: 'math', latex: 'S' },
          { type: 'text', text: 'とすると、合計を表す式はどれですか？' },
        ],
      },
      {
        id: 'ask-da02-five-records', type: 'formula', exampleFrameId: 'da02-example-five-records', derivationId: 'da02-mean-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: 'S' },
          { type: 'choice', itemId: 'da02-r020-five-records' },
          { type: 'math', latex: '25' },
        ],
      },
      {
        id: 'explain-da02-five-records', type: 'paragraph', exampleFrameId: 'da02-example-five-records', derivationId: 'da02-mean-calculation', parts: [
          { type: 'text', text: "値が同じでも、記録した人が違えばそれぞれ一人分です。" },
        ],
      },
      {
        id: 'mean-share', type: 'paragraph', exampleFrameId: 'da02-example-five-records', derivationId: 'da02-mean-calculation', parts: [
          { type: 'text', text: '分け直した後は、どの人も同じ量を受け取ります。一人分を' },
          { type: 'math', latex: '\\bar{x}' },
          { type: 'text', text: 'とします。五人分を合わせると、分け直す前の合計' },
          { type: 'math', latex: 'S' },
          { type: 'text', text: 'に戻ります。五人分を表す式はどれですか？' },
        ],
      },
      {
        id: 'da02-mean-share-total', type: 'formula', exampleFrameId: 'da02-example-five-records', derivationId: 'da02-mean-calculation',
        axisRows: [{ left: [0], relation: '=', right: [1] }], parts: [
          { type: 'math', latex: 'S' },
          { type: 'choice', itemId: 'da02-r041-equal-share-total' },
        ],
      },
      {
        id: 'ask-da02-r041-undo-five', type: 'paragraph', exampleFrameId: 'da02-example-five-records', derivationId: 'da02-mean-calculation', parts: [
          { type: 'text', text: 'ここまでで一人分の5倍が合計' },
          { type: 'math', latex: 'S' },
          { type: 'text', text: 'に等しいと分かりました。等しさを保ったまま、' },
          { type: 'math', latex: '\\bar x' },
          { type: 'text', text: 'だけを取り出すにはどうしますか？' },
          { type: 'choice', itemId: 'da02-r041-undo-five' },
        ],
      },
      {
        id: 'da02-mean-undo-result', type: 'formula', exampleFrameId: 'da02-example-five-records', derivationId: 'da02-mean-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: '\\frac{S}{5}' },
          { type: 'math', latex: '\\frac{5\\bar x}{5}' },
          { type: 'math', latex: '\\bar x' },
        ],
      },
      {
        id: 'da02-mean-substitute', type: 'paragraph', exampleFrameId: 'da02-example-five-records', derivationId: 'da02-mean-calculation', parts: [
          { type: 'text', text: '右辺の5が約分され、一人分だけが残ります。合計' },
          { type: 'math', latex: 'S' },
          { type: 'text', text: 'に、先に求めた25を入れます。では、一人分はいくつですか？' },
        ],
      },
      {
        id: 'ask-da02-01', type: 'formula', exampleFrameId: 'da02-example-five-records', derivationId: 'da02-mean-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
          { left: [], relation: '=', right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: '\\bar x' },
          { type: 'math', latex: '\\frac{S}{5}' },
          { type: 'math', latex: '\\frac{25}{5}' },
          { type: 'choice', itemId: 'da02-01' },
        ],
      },
      {
        id: 'explain-da02-01', type: 'paragraph', exampleFrameId: 'da02-example-five-records', derivationId: 'da02-mean-calculation', parts: [
          { type: 'text', text: '一人分は5です。' },
          { type: 'math', latex: '5\\times5=25' },
          { type: 'text', text: 'なので、五人分を合わせると元の合計に戻ります。合計を記録の個数で割った値を' },
          { type: 'term', text: "平均値" },
          { type: 'text', text: "といいます。" },
        ],
      },
      { id: 'median-position', type: 'figure', figureId: 'median-before', hideAfterItemId: 'da02-02' },
      {
        id: 'ask-da02-02', type: 'paragraph', parts: [
          { type: 'text', text: "小さい順の五つの記録で、前にも後ろにも二つずつある記録はどれですか？" },
          { type: 'choice', itemId: 'da02-02' },
        ],
      },
      {
        id: 'explain-da02-02', type: 'paragraph', parts: [
          { type: 'text', text: "真ん中は3番目の2です。小さい順に並べたときの中央の値を" },
          { type: 'term', text: "中央値" },
          { type: 'text', text: "といいます。" },
        ],
      },
      { id: 'median-highlight', type: 'figure', figureId: 'median-after' },
      {
        id: 'even-median-positions', type: 'paragraph', parts: [
          { type: 'text', text: '四つの記録を小さい順に並べます。左右の端を一つずつ除くと、二番目と三番目が残ります。' },
        ],
      },
      {
        id: 'da02-even-median-center', type: 'formula', parts: [
          { type: 'math', latex: '1,\\,\\underbrace{2,\\,3}_{\\text{中央の二つ}},\\,17' },
        ],
      },
      {
        id: 'ask-da02-03', type: 'paragraph', parts: [
          { type: 'text', text: '中央に残った二つの値から、中央値をどう求めますか？' },
          { type: 'choice', itemId: 'da02-03' },
        ],
      },
      {
        id: 'explain-da02-03', type: 'paragraph', derivationId: 'da02-even-median-calculation', parts: [
          { type: 'text', text: '中央の2と3から同じ距離にある値を使います。' },
        ],
      },
      {
        id: 'even-median-calculation', type: 'formula', derivationId: 'da02-even-median-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
          { left: [], relation: '=', right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: '\\text{中央値}' },
          { type: 'math', latex: '\\frac{2+3}{2}' },
          { type: 'math', latex: '\\frac{5}{2}' },
          { type: 'math', latex: '2.5' },
        ],
      },
      {
        id: 'even-median-result', type: 'paragraph', parts: [
          { type: 'text', text: "したがって、中央値は2.5です。" },
        ],
      },
      {
        id: 'median-even-rule', type: 'paragraph', parts: [
          { type: 'text', text: '記録が偶数個のときは、中央に並ぶ二つの値の中間を中央値とします。' },
        ],
      },
      { id: 'mode-and-purpose', type: 'heading', text: "多く現れる値と、目的に応じた比較" },
      {
        id: 'ask-da02-04', type: 'paragraph', parts: [
          { type: 'text', text: "一番よく出る値を" },
          { type: 'term', text: "最頻値" },
          { type: 'text', text: "といいます。 " },
          { type: 'math', latex: "4,4,4,8,12" },
          { type: 'text', text: " の最頻値はいくつですか？" },
          { type: 'choice', itemId: 'da02-04' },
        ],
      },
      {
        id: 'explain-da02-04', type: 'paragraph', parts: [
          { type: 'text', text: "4が3回出ているので、最頻値は4です。同じ最多回数の値が複数なら、それぞれが最頻値になります。" },
        ],
      },
      { id: 'da02-05-heading', type: 'heading', exampleLabel: '比較例', text: '最大の値を変える', exampleFrameId: 'da02-example-change' },
      {
        id: 'compare-lists', type: 'paragraph', exampleFrameId: 'da02-example-change', parts: [
          { type: 'text', text: '五人の記録は、小さい順に1、2、2、3、17です。最大の値だけを37に変え、平均値と中央値の変化を比べます。' },
        ],
      },
      { id: 'da02-05-solution', type: 'marker', kind: 'solution', text: '解法', exampleFrameId: 'da02-example-change' },
      {
        id: 'da02-05-change-prompt', type: 'paragraph', exampleFrameId: 'da02-example-change', derivationId: 'da02-05-calculation', parts: [
          { type: 'text', text: '変更前の5人分の合計を' },
          { type: 'math', latex: 'S' },
          { type: 'text', text: 'とすると、' },
          { type: 'math', latex: 'S=25' },
          { type: 'text', text: 'です。17を除き、37を加えたときの増加分を' },
          { type: 'math', latex: '\\Delta S' },
          { type: 'text', text: 'とします。' },
        ],
      },
      {
        id: 'da02-05-change', type: 'formula', exampleFrameId: 'da02-example-change', derivationId: 'da02-05-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: '\\Delta S' },
          { type: 'choice', itemId: 'da02-r041-sum-change' },
          { type: 'math', latex: '20' },
        ],
      },
      {
        id: 'explain-da02-05', type: 'paragraph', exampleFrameId: 'da02-example-change', derivationId: 'da02-05-calculation', parts: [
          { type: 'text', text: '変更後の5人分の合計を' },
          { type: 'math', latex: "S'" },
          { type: 'text', text: 'とします。' },
        ],
      },
      {
        id: 'da02-05-new-sum', type: 'formula', exampleFrameId: 'da02-example-change', derivationId: 'da02-05-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}S'&=S+\\Delta S\\\\&=25+20=45\\end{aligned}" },
        ],
      },
      {
        id: 'da02-05-old-mean-caption', type: 'paragraph', exampleFrameId: 'da02-example-change', derivationId: 'da02-05-calculation', parts: [
          { type: 'text', text: '前後とも5人なので、各合計を5で割ります。' },
        ],
      },
      {
        id: 'da02-05-old-mean', type: 'formula', exampleFrameId: 'da02-example-change', derivationId: 'da02-05-calculation', parts: [
          { type: 'math', latex: '\\bar x=\\frac{25}{5}=5' },
        ],
      },
      {
        id: 'da02-05-new-mean-prompt', type: 'paragraph', exampleFrameId: 'da02-example-change', derivationId: 'da02-05-calculation', parts: [
          { type: 'text', text: '変更後の平均値を' },
          { type: 'math', latex: "\\bar x'" },
          { type: 'text', text: 'とします。' },
        ],
      },
      {
        id: 'da02-05-means', type: 'formula', exampleFrameId: 'da02-example-change', derivationId: 'da02-05-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
          { left: [], relation: '=', right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: "\\bar x'" },
          { type: 'choice', itemId: 'da02-r044-new-mean' },
          { type: 'math', latex: '\\frac{45}{5}' },
          { type: 'math', latex: '9' },
        ],
      },
      {
        id: 'da02-05-middle-intro', type: 'paragraph', exampleFrameId: 'da02-example-change', parts: [
          { type: 'text', text: '5個の記録では、左にも右にも2個ある3番目が真ん中です。' },
        ],
      },
      {
        id: 'da02-05-records', type: 'formula', exampleFrameId: 'da02-example-change', parts: [
          { type: 'math', latex: '\\begin{aligned}\\text{変更前}\\quad&1,\\,2,\\,2,\\,3,\\,17\\\\\\text{変更後}\\quad&1,\\,2,\\,2,\\,3,\\,37\\end{aligned}' },
        ],
      },
      {
        id: 'da02-05-middle-labels', type: 'paragraph', exampleFrameId: 'da02-example-change', parts: [
          { type: 'text', text: '変更前の中央値を' },
          { type: 'math', latex: 'm' },
          { type: 'text', text: '、変更後の中央値を' },
          { type: 'math', latex: 'm^{\\prime}' },
          { type: 'text', text: 'とします。' },
        ],
      },
      {
        id: 'da02-05-middle-values', type: 'formula', exampleFrameId: 'da02-example-change', axisRows: [
          { left: [0], relation: '=', right: [1] },
        ], parts: [
          { type: 'math', latex: '(m,m^{\\prime})' },
          { type: 'choice', itemId: 'da02-r045-middle-values' },
        ],
      },
      {
        id: 'ask-da02-05', type: 'paragraph', exampleFrameId: 'da02-example-change', parts: [
          { type: 'text', text: '平均値の5と9、中央値の2と2をそれぞれ比べます。この比較から、' },
          { type: 'choice', itemId: 'da02-05' },
          { type: 'text', text: 'と分かります。' },
        ],
      },
      { id: 'extreme-comparison', type: 'figure', figureId: 'extreme-comparison', exampleFrameId: 'da02-example-change' },
      { id: 'class-value-estimate', type: 'heading', exampleLabel: '導入例', text: '平均の見積もりに使う階級値', exampleFrameId: 'da02-example-class-value' },
      {
        id: 'class-values-context', type: 'paragraph', exampleFrameId: 'da02-example-class-value', parts: [
          { type: 'text', text: '平均通学時間を見積もるため、階級ごとに一人分の時間を決めます。' },
        ],
      },
      { id: 'class-values-pending', type: 'figure', figureId: 'class-values-empty', exampleFrameId: 'da02-example-class-value' },
      { id: 'da02-06-solution', type: 'marker', kind: 'solution', text: '解法', exampleFrameId: 'da02-example-class-value' },
      {
        id: 'da02-06-representative', type: 'paragraph', exampleFrameId: 'da02-example-class-value', parts: [
          { type: 'text', text: '20分以上25分未満の行には5人います。一人ずつの時間は分からないので、二つの境界の真ん中を5人それぞれの代表にします。その位置を' },
          { type: 'math', latex: 'c' },
          { type: 'text', text: '分とします。' },
        ],
      },
      {
        id: 'explain-da02-06', type: 'paragraph', exampleFrameId: 'da02-example-class-value', derivationId: 'da02-06-calculation', parts: [
          { type: 'text', text: '両端までの距離が等しいので、' },
          { type: 'math', latex: '\\mathord{c-20=25-c}' },
          { type: 'text', text: 'です。両辺に' },
          { type: 'math', latex: '\\mathord{c+20}' },
          { type: 'text', text: 'を足すと、' },
          { type: 'math', latex: '\\mathord{2c=20+25}' },
          { type: 'text', text: 'になります。' },
        ],
      },
      {
        id: 'da02-06-midpoint', type: 'formula', exampleFrameId: 'da02-example-class-value', derivationId: 'da02-06-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: 'c' },
          { type: 'choice', itemId: 'da02-r041-midpoint-expression' },
          { type: 'math', latex: '\\frac{45}{2}' },
        ],
      },
      {
        id: 'ask-da02-06', type: 'paragraph', exampleFrameId: 'da02-example-class-value', derivationId: 'da02-06-calculation', parts: [
          { type: 'text', text: '階級の真ん中の値を' },
          { type: 'term', text: '階級値' },
          { type: 'text', text: 'といいます。20\u2060分以上25\u2060分未満の階級値は' },
          { type: 'choice', itemId: 'da02-06' },
          { type: 'text', text: 'です。' },
        ],
      },
      {
        id: 'da02-example-class-mean-heading', type: 'heading', exampleFrameId: 'da02-example-class-mean',
        exampleLabel: '例題3', text: '階級値から平均通学時間を見積もる',
      },
      {
        id: 'da02-example-class-mean-prompt', type: 'paragraph', exampleFrameId: 'da02-example-class-mean', parts: [
          { type: 'text', text: '階級値を一人分として、クラス全員分の通学時間を見積もります。' },
        ],
      },
      { id: 'class-values-complete', type: 'figure', figureId: 'class-values-filled', exampleFrameId: 'da02-example-class-mean' },
      { id: 'da02-07-solution', type: 'marker', kind: 'solution', text: '解法', exampleFrameId: 'da02-example-class-mean' },
      {
        id: 'da02-07-first-frequency-intro', type: 'paragraph', exampleFrameId: 'da02-example-class-mean', derivationId: 'da02-07-calculation', parts: [
          { type: 'text', text: '階級値に同じ行の度数を掛けると、その階級の通学時間の合計を見積もれます。各行の見積もりを上から' },
          { type: 'math', latex: 'T_1,T_2,T_3,T_4' },
          { type: 'text', text: '分とします。最初の行の階級値は12.5分です。' },
        ],
      },
      {
        id: 'da02-07-first-frequency', type: 'formula', exampleFrameId: 'da02-example-class-mean', derivationId: 'da02-07-calculation', axisRows: [
          { left: [0], relation: '=', right: [1, 2] },
          { left: [], relation: '=', right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: 'T_1' },
          { type: 'math', latex: '12.5\\times' },
          { type: 'choice', itemId: 'da02-r005-first-frequency' },
          { type: 'math', latex: '25' },
        ],
      },
      {
        id: 'ask-da02-r037-subtotal-meaning', type: 'paragraph', exampleFrameId: 'da02-example-class-mean', derivationId: 'da02-07-calculation', parts: [
          { type: 'text', text: '20分以上25分未満の行で、' },
          { type: 'math', latex: '22.5\\times5' },
          { type: 'text', text: 'は、' },
          { type: 'choice', itemId: 'da02-r037-subtotal-meaning' },
          { type: 'text', text: 'です。' },
        ],
      },
      {
        id: 'da02-07-class-totals', type: 'formula', exampleFrameId: 'da02-example-class-mean', derivationId: 'da02-07-calculation', parts: [
          { type: 'math', latex: '\\begin{aligned}T_2&=17.5\\times3=52.5\\\\T_3&=22.5\\times5=112.5\\\\T_4&=27.5\\times2=55\\end{aligned}' },
        ],
      },
      {
        id: 'da02-07-subtotals', type: 'paragraph', exampleFrameId: 'da02-example-class-mean', derivationId: 'da02-07-calculation', parts: [
          { type: 'text', text: 'クラス全員分の見積もりを' },
          { type: 'math', latex: 'T' },
          { type: 'text', text: '分とします。' },
        ],
      },
      {
        id: 'da02-07-combined-total', type: 'formula', exampleFrameId: 'da02-example-class-mean', derivationId: 'da02-07-calculation', parts: [
          { type: 'math', latex: '\\begin{aligned}T&=T_1+T_2+T_3+T_4\\\\&=25+52.5\\\\&\\quad+112.5+55\\\\&=245\\end{aligned}' },
        ],
      },
      {
        id: 'da02-07-estimate', type: 'paragraph', exampleFrameId: 'da02-example-class-mean', derivationId: 'da02-07-calculation', parts: [
          { type: 'text', text: '表の合計欄で全体の人数が分かります。全員分の見積もりから、一人あたりの見積もり' },
          { type: 'math', latex: 'M' },
          { type: 'text', text: '分を求めます。' },
        ],
      },
      {
        id: 'da02-07-mean', type: 'formula', exampleFrameId: 'da02-example-class-mean', derivationId: 'da02-07-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
          { left: [], relation: '\\approx', right: [3], continuation: true },
        ], parts: [
          { type: 'math', latex: 'M' },
          { type: 'choice', itemId: 'da02-07' },
          { type: 'math', latex: '\\frac{245}{12}' },
          { type: 'math', latex: '20.42' },
        ],
      },
      {
        id: 'da02-07-result', type: 'paragraph', exampleFrameId: 'da02-example-class-mean', derivationId: 'da02-07-calculation', parts: [
          { type: 'text', text: 'このクラスの平均通学時間は約\u206020.42\u2060分と見\u2060積\u2060も\u2060れ\u2060ま\u2060す。' },
        ],
      },
      {
        id: 'ask-da02-08', type: 'paragraph', parts: [
          { type: 'text', text: "最初のクラスの度数分布表で、一番多い階級の階級値は何分ですか？" },
          { type: 'choice', itemId: 'da02-08' },
        ],
      },
      {
        id: 'explain-da02-08', type: 'paragraph', derivationId: 'da02-08-interpretation', parts: [
          { type: 'text', text: "度数が最大の5になるのは20分以上25分未満の階級です。ここでは、この階級の値を前に求めた階級値22.5分で代表させます。この求め方で得る最頻値は、最も人数の多い階級を代表する値です。" },
        ],
      },
      {
        id: 'original-records', type: 'paragraph', parts: [
          { type: 'text', text: "最初のクラスの元の記録を戻します。20、15、28、12、22、16、24、14、20、25、21、19（分）。" },
        ],
      },
      {
        id: 'da02-09-record-intro', type: 'paragraph', derivationId: 'da02-09-calculation', parts: [
          { type: 'text', text: '実際の通学時間の合計を' },
          { type: 'math', latex: 'U' },
          { type: 'text', text: '分とします。前の六つと後ろの六つを、それぞれ三つずつに分けて足します。' },
        ],
      },
      {
        id: 'da02-09-record-totals', type: 'formula', derivationId: 'da02-09-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [2], relation: '=', right: [3] },
          { left: [4], relation: '=', right: [5] },
        ], parts: [
          { type: 'math', latex: '\\text{前半}\\quad 20+15+28' },
          { type: 'math', latex: '63' },
          { type: 'math', latex: '12+22+16' },
          { type: 'math', latex: '50' },
          { type: 'math', latex: '63+50' },
          { type: 'math', latex: '113' },
        ],
      },
      {
        id: 'da02-09-record-total-after', type: 'formula', derivationId: 'da02-09-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [2], relation: '=', right: [3] },
          { left: [4], relation: '=', right: [5] },
        ], parts: [
          { type: 'math', latex: '\\text{後半}\\quad 24+14+20' },
          { type: 'math', latex: '58' },
          { type: 'math', latex: '25+21+19' },
          { type: 'math', latex: '65' },
          { type: 'math', latex: '58+65' },
          { type: 'math', latex: '123' },
        ],
      },
      {
        id: 'da02-09-record-sum', type: 'formula', derivationId: 'da02-09-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
        ], parts: [
          { type: 'math', latex: 'U' },
          { type: 'math', latex: '113+123' },
          { type: 'math', latex: '236' },
        ],
      },
      {
        id: 'ask-da02-09', type: 'paragraph', derivationId: 'da02-09-calculation', parts: [
          { type: 'text', text: '直前の度数分布表での見積もりは' },
          { type: 'math', latex: 'T=245' },
          { type: 'text', text: '分でした。どちらも同じ12人の記録です。二つの合計に差が出た理由はどれですか？' },
          { type: 'choice', itemId: 'da02-09' },
        ],
      },
      {
        id: 'explain-da02-09', type: 'paragraph', derivationId: 'da02-09-calculation', parts: [
          { type: 'text', text: '度数分布表から求めるときは、一人ずつの実際の通学時間の代わりに、その人が入る階級の真ん中を使いました。' },
        ],
      },
      {
        id: 'da02-09-comparison', type: 'paragraph', derivationId: 'da02-09-calculation', parts: [
          { type: 'text', text: '実測と見積もりの平均は、それぞれの合計を全12人で割って求めます。' },
        ],
      },
      {
        id: 'da02-09-means', type: 'formula', derivationId: 'da02-09-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '\\approx', right: [2], continuation: true },
          { left: [3], relation: '=', right: [4] },
          { left: [], relation: '\\approx', right: [5], continuation: true },
        ], parts: [
          { type: 'math', latex: '\\text{実測}\\quad\\frac{U}{12}' },
          { type: 'math', latex: '\\frac{236}{12}' },
          { type: 'math', latex: '19.67\\,\\text{分}' },
          { type: 'math', latex: '\\text{見積もり}\\quad\\frac{T}{12}' },
          { type: 'math', latex: '\\frac{245}{12}' },
          { type: 'math', latex: '20.42\\,\\text{分}' },
        ],
      },
      {
        id: 'da02-09-result', type: 'paragraph', derivationId: 'da02-09-calculation', parts: [
          { type: 'text', text: '元の記録なら20分が2回出たと分かります。度数分布表で分かるのは、20分以上25分未満に5人いることです。' },
        ],
      },
      { id: 'mean-comparison', type: 'figure', figureId: 'mean-comparison' },
      { id: 'summary-marker', type: 'marker', kind: 'summary', text: 'まとめ' },
      {
        id: 'summary', type: 'paragraph', parts: [
          { type: 'text', text: "合計を等しく分けた値、順に並べた中央、一番よく現れる値は、データの別の特徴を伝えます。階級値を使うと、区間にまとめたデータから平均を見積もれます。中心が同じでも、どのくらい広がっているかは同じでしょうか。" },
        ],
      },
    ],
    items: [
      {
        id: 'da02-r020-five-records', label: "五人の記録の合計を表す式を選ぶ",
        prompt: "五人の記録の合計を表す式はどれですか？",
        answer: '1+2+2+3+17', answerType: 'formula',
        purpose: 'representation-link', scaffoldLevel: 'strong',
        choices: ['1+2+2+3+17', '1+2+3+17'],
        wrongChoiceHints: {
          '1+2+3+17': "値が2の記録は何人分あるか、五人の並びに戻って確かめましょう。",
        },
        hints: ["一人につき一項を足します。選んだ式には何項ありますか？"],
      },
      {
        id: 'da02-r041-equal-share-total', label: '一人分から五人分の合計を表す',
        prompt: '五人分を表す式はどれですか？', answer: '5\\bar x', answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ['5\\bar x', '\\bar x+5', '\\frac{\\bar x}{5}'],
        wrongChoiceHints: {
          '\\bar x+5': '同じ一人分が五つあります。人数5を一人分に足すと、五人分になりますか？',
          '\\frac{\\bar x}{5}': 'いまは一人分から、五人分の合計を作るところです。',
        },
        hints: ['x̄ が一つで一人分です。五人なら、同じ量がいくつありますか？'],
      },
      {
        id: 'da02-r041-undo-five', label: '等しさを保って一人分を求める操作を選ぶ',
        prompt: '等しさを保ったまま、一人分だけを取り出すにはどうしますか？',
        answer: '両辺を5で割る', answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ['両辺を5で割る', '両辺に5を掛ける', '両辺から5を引く'],
        wrongChoiceHints: {
          '両辺に5を掛ける': '5倍した量を一人分に戻す操作を考えましょう。',
          '両辺から5を引く': '5x̄ の5は掛けている数です。掛け算を元に戻す操作を考えましょう。',
        },
        hints: ['x̄ にした操作を元へ戻し、両辺に同じ操作をします。'],
      },
      {
        id: 'da02-01', label: "合計を五人で等しく分ける",
        prompt: "合計が同じになるように五人に等しく分けると、一人分はいくつですか？",
        answer: "5", answerType: 'number',
        purpose: 'concept-formation', scaffoldLevel: 'strong',
        choices: [
          "5",
          "2",
        ],
        wrongChoiceHints: {
          "2": "合計25を、記録の個数5で割ります。",
        },
        hints: ["まず五つを足し、次に何人分かを考えましょう。"],
      },
      {
        id: 'da02-02', label: "並べた記録の中央を見つける",
        prompt: "小さい順の五つの記録で、前にも後ろにも二つずつある記録はどれですか？",
        answer: "左から3番目の2", answerType: 'text',
        purpose: 'concept-formation', scaffoldLevel: 'strong',
        choices: [
          "左から3番目の2",
          "左から2番目の2",
        ],
        wrongChoiceHints: {
          "左から2番目の2": "二つの2は並びの位置が違います。前後の個数を数えましょう。",
        },
        hints: ["値が同じ記録も、一人ずつに対応します。一つずつ位置を数えましょう。"],
      },
      {
        id: 'da02-03', label: "偶数個の中央値を求める",
        prompt: "四つの記録 1,2,3,17 の中央値を、中央にある二つの値からどう求めますか？",
        answer: "2と3の平均をとる", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: [
          "2と3の平均をとる",
          "2だけを選ぶ",
          "四人全員の平均をとる",
        ],
        wrongChoiceHints: {
          "2だけを選ぶ": "中央は二つあります。左と右の値を確かめましょう。",
          "四人全員の平均をとる": "ここで見るのは、並べた列の中央にある記録です。",
        },
        hints: ["二番目と三番目の、ちょうど中間はいくつでしょうか。"],
      },
      {
        id: 'da02-04', label: "値と出現回数を区別する",
        prompt: "一番よく出る値を最頻値といいます。 4,4,4,8,12 の最頻値はいくつですか？",
        answer: "4", answerType: 'number',
        purpose: 'concept-formation', scaffoldLevel: 'medium',
        choices: [
          "4",
          "3",
          "12",
        ],
        wrongChoiceHints: {
          "3": "3は何回出たかを表します。何の値が繰り返されていますか。",
          "12": "値の大小と、出た回数を区別しましょう。",
        },
        hints: ["同じ数を一組にして、いちばん回数の多い組に書かれた数を読みましょう。"],
      },
      {
        id: 'da02-r041-sum-change', label: '記録の変更で合計が増えた分を表す',
        prompt: '増えた分を表す式はどれですか？', answer: '37-17', answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ['37-17', '37+17', '17-37'],
        wrongChoiceHints: {
          '37+17': '合計に入っていた17を残したままでよいか確かめましょう。',
          '17-37': '最初の文で、置き換える前の値と、置き換えた後の値を確かめましょう。',
        },
        hints: ['取り除いた量と加えた量を区別しましょう。'],
      },
      {
        id: 'da02-r044-new-mean', label: '変更後の合計から平均値を求める',
        prompt: '変更後の平均値を求める式はどれですか？',
        answer: "\\frac{S'}{5}", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ['\\frac{\\Delta S}{5}', "\\frac{S'}{5}", '\\frac{37}{5}'],
        wrongChoiceHints: {
          '\\frac{\\Delta S}{5}': '増えた分と、変更後の5人分の合計を区別しましょう。',
          '\\frac{37}{5}': '37は一人分の記録です。変更後の全員分は、どこで求めましたか。',
        },
        hints: ['変更後の平均値に使う合計を、直前の式に戻って確かめましょう。'],
      },
      {
        id: 'da02-r045-middle-values', label: '変更前と変更後の中央値をそれぞれ読む',
        prompt: '変更前と変更後の中央値の組を選ぶ', answer: '(2,2)', answerType: 'formula',
        purpose: 'graph-reading', scaffoldLevel: 'light',
        choices: ['(2,2)', '(3,3)', '(17,37)'],
        wrongChoiceHints: {
          '(3,3)': '3は位置です。その位置に書かれた値を前後とも読みましょう。',
          '(17,37)': '選んだ値の右にも左にも2個ずつありますか。',
        },
        hints: ['二つの列を、いずれも左から3番目まで数えましょう。'],
      },
      {
        id: 'da02-05', label: "大きな一つの値の影響を比べる",
        prompt: "1,2,2,3,17 の17だけを37に変えます。平均値と中央値はどうなりますか？",
        answer: "平均値は大きくなり、中央値は同じ", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "平均値は大きくなり、中央値は同じ",
          "どちらも大きくなる",
          "どちらも同じ",
          "平均値は同じで、中央値は大きくなる",
        ],
        wrongChoiceHints: {
          "どちらも大きくなる": "中央値に使った二つの値を見比べましょう。",
          "どちらも同じ": "変更前と変更後の平均値を見比べましょう。",
          "平均値は同じで、中央値は大きくなる": "平均値の式と、中央値に使った組を別々に見ましょう。",
        },
        hints: ["平均値どうしと中央値どうしを混ぜずに比べましょう。"],
      },
      {
        id: 'da02-r041-midpoint-expression', label: '階級の真ん中の位置を表す式を選ぶ',
        prompt: '真ん中の位置 c を求める式はどれですか？',
        answer: '\\frac{20+25}{2}', answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ['\\frac{20+25}{2}', '\\frac{25-20}{2}', '20+25'],
        wrongChoiceHints: {
          '\\frac{25-20}{2}': '区間の幅の半分は距離です。いま求めるのは、横軸上のcの位置です。',
          '20+25': 'いま求めた左辺は2cです。cだけを取り出すには両辺にどんな操作をしますか。',
        },
        hints: ['直前の2c＝20＋25に戻り、等しさを保つ操作を考えましょう。'],
      },
      {
        id: 'da02-06', label: "階級の真ん中を求める",
        prompt: "20分以上25分未満の階級の真ん中は何分ですか？",
        answer: "22.5分", answerType: 'text',
        purpose: 'concept-formation', scaffoldLevel: 'light',
        choices: [
          "22.5分",
          "20分",
          "25分",
          "5分",
        ],
        wrongChoiceHints: {
          "20分": "選んだ値から左右の境界までの距離を比べましょう。",
          "25分": "選んだ値から左右の境界までの距離を比べましょう。",
          "5分": "二つの境界の差と、横軸上の真ん中の位置を区別しましょう。",
        },
        hints: ["直前の分数で、分子を分母で割りましょう。"],
      },
      {
        id: 'da02-r005-first-frequency', label: "最初の階級の度数を表から読む",
        prompt: "12.5分を何人分として掛けますか？", answer: "2", answerType: 'number',
        purpose: 'graph-reading', scaffoldLevel: 'light', choices: ["2", "3", "4", "12"],
        wrongChoiceHints: {
          "3": "12.5分と同じ行か確かめましょう。",
          "4": "4は階級の数です。この行の人数はどの欄ですか。",
          "12": "12は全員分です。最初の行の人数を読みます。",
        },
        hints: ["同じ行で階級値の欄と度数の欄を横に見比べましょう。"],
      },
      {
        id: 'da02-r037-subtotal-meaning', label: "階級ごとの積が表す意味を選ぶ",
        prompt: "表の20分以上25分未満の行で、22.5×5は何を表しますか？",
        answer: "その階級の5人分の通学時間の合計の見積もり", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: [
          "その階級の5人分の通学時間の合計の見積もり",
          "その階級の1人分の通学時間の見積もり",
          "その階級の5人分の実際の通学時間の合計",
        ],
        wrongChoiceHints: {
          "その階級の1人分の通学時間の見積もり": "22.5分を何人分にした式かを見ましょう。",
          "その階級の5人分の実際の通学時間の合計": "この表から、一人ずつの実際の時間が分かりますか。",
        },
        hints: ["22.5と5がそれぞれ表す量を同じ行から読みましょう。"],
      },
      {
        id: 'da02-07', label: "人数を反映して平均を見積もる",
        prompt: "一人あたりの見積もりMを表す式を選ぶ",
        answer: "(12.5×2＋17.5×3＋22.5×5＋27.5×2)÷12", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'light',
        choices: [
          "(12.5×2＋17.5×3＋22.5×5＋27.5×2)÷12",
          "(12.5＋17.5＋22.5＋27.5)÷4",
          "(12.5×2＋17.5×3＋22.5×5＋27.5×2)÷4",
          "(12.5×2＋17.5×3＋22.5×5＋27.5×2)÷5",
        ],
        wrongChoiceHints: {
          "(12.5＋17.5＋22.5＋27.5)÷4": "その合計に各行の度数は反映されていますか。",
          "(12.5×2＋17.5×3＋22.5×5＋27.5×2)÷4": "4は行の数です。求めたいのは一行あたりですか、一人あたりですか。",
          "(12.5×2＋17.5×3＋22.5×5＋27.5×2)÷5": "5人は一つの階級の人数です。Tはどこまでの見積もりですか。",
        },
        hints: ["分子が何人分の見積もりかを、表の合計の行と照らしましょう。"],
      },
      {
        id: 'da02-08', label: "度数が最大の階級を読む",
        prompt: "最初のクラスの度数分布表で、一番多い階級の階級値は何分ですか？",
        answer: "22.5分", answerType: 'text',
        purpose: 'graph-reading', scaffoldLevel: 'light',
        choices: [
          "22.5分",
          "5分",
          "20分",
          "27.5分",
        ],
        wrongChoiceHints: {
          "5分": "5は人数です。その行の時間を読みましょう。",
          "20分": "20はその階級の下端です。",
          "27.5分": "いちばん大きい時間の階級と、度数がいちばん大きい階級を区別しましょう。",
        },
        hints: ["度数が最大の行を選び、その行の区間の真ん中を求めましょう。"],
      },
      {
        id: 'da02-09', label: "元データと集計値の違いを説明する",
        prompt: "元の記録を使うと合計は236分、階級値を使うと245分でした。差が出た理由はどれですか？",
        answer: "各人の記録を階級の真ん中に置き換えたため", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "各人の記録を階級の真ん中に置き換えたため",
          "調べた人数が増えたため",
          "平均ではなく中央値を求めたため",
          "同じ値の人を一人にまとめたため",
        ],
        wrongChoiceHints: {
          "調べた人数が増えたため": "どちらも同じ12人を数えています。",
          "平均ではなく中央値を求めたため": "どちらも合計を全体の人数で割っています。",
          "同じ値の人を一人にまとめたため": "度数を掛ける計算で、同じ時間の人も人数分数えています。",
        },
        hints: ["人数はそろっています。合計を作るときに使った一人ずつの値を比べましょう。"],
      },
    ],
  }],
}

export const [mathDataAnalysisDa02Unit] = validateTextbookUnits([rawDa02Unit])
