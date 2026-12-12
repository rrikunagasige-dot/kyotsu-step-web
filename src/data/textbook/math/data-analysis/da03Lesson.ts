import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa03Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da03',
  revision: 5,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA03',
    orderInChapter: 3,
    sourcePages: [146, 147],
  },
  title: '散らばりと四分位数',
  source: {
    type: 'reference',
    label: '啓林館版 深進数学Ⅰ 第5章 第1節 データの散らばりと四分位数',
    rightsNote: '準拠ガイド p.176–177 の対応範囲を参照。本文・設問・図表は新規制作。',
  },
  objectives: [
    '範囲と四分位範囲を求め、表す幅を区別する',
    '四分位数と観測値を箱ひげ図に表す',
    '離れた値の候補を点で示し、比較できることを説明する',
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'observations',
        src: '/assets/math/textbook/data-analysis/da03/observations.svg',
        alt: "ある運動を8日間に行った回数を昇順に表示。2、3、4、4、5、5、6、14回。",
        overlays: [],
      },
      {
        id: 'halves', src: '/assets/math/textbook/data-analysis/da03/halves.svg',
        alt: '小さい方の四つは2、3、4、4回。大きい方の四つは5、5、6、14回。', overlays: [],
        answerLayers: { width: 408, height: 94, images: [
          { id: 'halves-lower-layer', src: '/assets/math/textbook/data-analysis/da03/halves-lower-layer.svg',
            alt: '下半分の2番目と3番目を強調。', afterItemIds: ['da03-r053-lower-middle-pair'] },
          { id: 'halves-upper-layer', src: '/assets/math/textbook/data-analysis/da03/halves-upper-layer.svg',
            alt: '上半分の2番目と3番目を強調。', afterItemIds: ['da03-r053-upper-middle-pair'] },
        ] },
      },
      {
        id: 'central-pair',
        src: '/assets/math/textbook/data-analysis/da03/central-pair.svg',
        alt: "小さい方の四つ、2、3、4、4のうち中央に並ぶ3と4を強調。大きい方の四つは5、5、6、14。",
        overlays: [],
      },
      {
        id: 'box-outline', src: '/assets/math/textbook/data-analysis/da03/box-outline.svg',
        alt: '箱の左端は3.5、右端は5.5です。', overlays: [],
        answerLayers: { width: 408, height: 139, images: [
          { id: 'box-median-whiskers-layer', src: '/assets/math/textbook/data-analysis/da03/box-median-whiskers-layer.svg',
            alt: '中央値の線は4.5。ひげの端は2と14です。', afterItemIds: ['da03-05'] },
        ] },
      },
      {
        id: 'full-box',
        src: '/assets/math/textbook/data-analysis/da03/full-box.svg',
        alt: "箱は3.5から5.5、箱内の中央値の線は4.5。ひげの左右の端は観測値の2と14。全体の最小値と最大値まで伸ばした図。",
        overlays: [],
      },
      {
        id: 'outlier-fences', src: '/assets/math/textbook/data-analysis/da03/outlier-fences-reveal-base.svg',
        alt: '数直線上に2、3、4、4、5、5、6、14回の観測値があります。第1四分位数3.5と第3四分位数5.5を印で示します。', overlays: [],
        answerLayers: { width: 408, height: 143, images: [
          { id: 'outlier-fences-reveal-layer', src: '/assets/math/textbook/data-analysis/da03/outlier-fences-reveal-layer.svg',
            alt: '境界は0.5と8.5です。', afterItemIds: ['da03-r062-fence-direction', 'da03-06'] },
          { id: 'outlier-point-layer', src: '/assets/math/textbook/data-analysis/da03/outlier-point-layer.svg',
            alt: '右の境界の外にある14の点を強調しています。', afterItemIds: ['da03-r062-fence-direction', 'da03-06', 'da03-07'] },
        ] },
      },
      {
        id: 'flagged-box', src: '/assets/math/textbook/data-analysis/da03/flagged-whiskers-base.svg',
        alt: '箱は3.5から5.5で、中央値は4.5です。14の位置に独立した点があります。', overlays: [],
        answerLayers: { width: 408, height: 139, images: [
          { id: 'flagged-whiskers-layer', src: '/assets/math/textbook/data-analysis/da03/flagged-whiskers-layer.svg',
            alt: 'ひげは観測値の2と6まで伸びています。', afterItemIds: ['da03-08'] },
        ] },
      },
      {
        id: 'compare-boxes',
        src: '/assets/math/textbook/data-analysis/da03/compare-boxes.svg',
        alt: "同じ数直線で2組を比較。どちらも左端のひげは2、箱は3.5から5.5、中央値4.5。変更前の右ひげは6で14の点があり、変更後の右ひげは8。",
        overlays: [],
      },
    ],
    readingFlow: [
      { id: 'range-and-quartiles', type: 'heading', text: "全体の幅と中央付近の幅" },
      {
        id: 'intro', type: 'paragraph', parts: [
          { type: 'text', text: "ある運動を8日間に行った回数を、小さい順に並べました。どのくらい散らばっているかを考えましょう。" },
        ],
      },
      { id: 'observations', type: 'figure', figureId: 'observations' },
      {
        id: "da03-r062-range-intro", type: "paragraph",
        parts: [
          { type: "text", text: "一番左は最小値、一番右は最大値です。全体の幅を " },
          { type: "math", latex: "R" },
          { type: "text", text: " 回とします。" },
        ],
      },
      {
        id: "da03-r062-range-setup", type: "formula", axisRows: [{"left":[0],"relation":"=","right":[1]}],
        parts: [
          { type: "math", latex: "R" },
          { type: "choice", itemId: "da03-r062-range-formula" },
        ],
      },
      {
        id: "ask-da03-01", type: "paragraph",
        parts: [
          { type: "math", latex: "R=14-2" },
          { type: "text", text: " なので、全体の幅は" },
          { type: "choice", itemId: "da03-01" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'da03-01-result', type: 'paragraph', derivationId: 'da03-01-calculation', parts: [
          { type: 'text', text: "差は12回です。最大値から最小値を引いた値を" },
          { type: 'term', text: "範囲" },
          { type: 'text', text: "といいます。" },
        ],
      },
      {
        id: 'split-the-data', type: 'paragraph', parts: [
          { type: 'text', text: "まず中央の位置で、記録を小さい方の四つと大きい方の四つに分けます。" },
        ],
      },
      { id: 'halves', type: 'figure', figureId: 'halves' },
      {
        id: "ask-da03-r053-lower-middle-pair", type: "paragraph",
        parts: [
          { type: "text", text: "下半分は2、3、4、4回です。この組の中央にある二つは" },
          { type: "choice", itemId: "da03-r053-lower-middle-pair" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'explain-da03-r053-lower-middle-pair', type: 'paragraph', parts: [
          { type: 'text', text: "この二つの値の平均を" },
          { type: 'math', latex: 'Q_1' },
          { type: 'text', text: "とします。" },
        ],
      },
      {
        id: 'da03-02-lower-quartile-setup', type: 'formula', parts: [
          { type: 'math', latex: "\\begin{aligned}Q_1&=\\frac{3+4}{2}\\\\&=\\frac{7}{2}\\end{aligned}" },
        ],
      },
      {
        id: "da03-02-quartile-definition", type: "paragraph", derivationId: "da03-02-calculation",
        parts: [
          { type: "text", text: "下半分の中央値を" },
          { type: "term", text: "第1四分位数" },
          { type: "text", text: " " },
          { type: "math", latex: "Q_1" },
          { type: "text", text: " といいます。" },
        ],
      },
      {
        id: "ask-da03-02", type: "paragraph",
        parts: [
          { type: "text", text: "第1四分位数は" },
          { type: "choice", itemId: "da03-02" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'da03-02-lower-quartile', type: 'formula', derivationId: 'da03-02-calculation', parts: [
          { type: 'math', latex: "Q_1=3.5" },
        ],
      },
      {
        id: 'upper-half-rule', type: 'paragraph', parts: [
          { type: 'text', text: "大きい方の半分の中央値を" },
          { type: 'term', text: "第3四分位数" },
          { type: 'text', text: "といい、Q₃と表します。" },
        ],
      },
      {
        id: "ask-da03-r053-upper-middle-pair", type: "paragraph",
        parts: [
          { type: "text", text: "上半分は5、5、6、14回です。この組の中央にある二つは" },
          { type: "choice", itemId: "da03-r053-upper-middle-pair" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'da03-03-upper-quartile-setup', type: 'formula', parts: [
          { type: 'math', latex: "\\begin{aligned}Q_3&=\\frac{5+6}{2}\\\\&=\\frac{11}{2}\\end{aligned}" },
        ],
      },
      {
        id: "ask-da03-03", type: "paragraph",
        parts: [
          { type: "text", text: "第3四分位数は" },
          { type: "choice", itemId: "da03-03" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'da03-03-upper-quartile', type: 'formula', derivationId: 'da03-03-calculation', parts: [
          { type: 'math', latex: "Q_3=5.5" },
        ],
      },
      {
        id: "da03-03-upper-result", type: "paragraph",
        parts: [
          { type: "text", text: "上半分の中央値5.5が第3四分位数です。8個なので、中央に残る位置は4番目と5番目です。全体の中央にある二つは" },
          { type: "choice", itemId: "da03-r062-whole-median" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'da03-03-whole-median', type: 'formula', derivationId: 'da03-03-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{4+5}{2}\\\\&=\\frac{9}{2}\\\\&=4.5\\end{aligned}" },
        ],
      },
      {
        id: 'da03-03-median-result', type: 'paragraph', derivationId: 'da03-03-calculation', parts: [
          { type: 'text', text: "全体の中央値4.5が第2四分位数です。" },
        ],
      },
      {
        id: "odd-count", type: "paragraph",
        parts: [
          { type: "text", text: "データが五つなら、中央の一つを左右の組から外します。1、2、3、4、5なら、左右は" },
          { type: "choice", itemId: "da03-r062-odd-halves" },
          { type: "text", text: "に分かれます。" },
        ],
      },
      {
        id: "da03-odd-center", type: "paragraph", derivationId: "da03-odd-quartiles",
        parts: [
          { type: "text", text: "中央の3を除くと、左右が2件ずつです。全体の中央値 " },
          { type: "math", latex: "Q_2" },
          { type: "text", text: " は3です。" },
        ],
      },
      {
        id: 'da03-odd-results', type: 'formula', derivationId: 'da03-odd-quartiles', parts: [
          { type: 'math', latex: "\\begin{aligned}Q_1=\\frac{1+2}{2}&=1.5\\\\Q_3=\\frac{4+5}{2}&=4.5\\end{aligned}" },
        ],
      },
      {
        id: "da03-r062-width-intro", type: "paragraph",
        parts: [
          { type: "text", text: "8日の記録に戻ります。第1四分位数は3.5回、第3四分位数は5.5回です。" },
          { type: "term", text: "四分位範囲" },
          { type: "text", text: " " },
          { type: "math", latex: "I" },
          { type: "text", text: " は、第1四分位数から第3四分位数までの幅です。" },
        ],
      },
      {
        id: "da03-04-iqr", type: "formula", axisRows: [{"left":[0],"relation":"=","right":[1]},{"left":[],"relation":"=","right":[2],"continuation":true}],
        parts: [
          { type: "math", latex: "I" },
          { type: "choice", itemId: "da03-r062-width-difference" },
          { type: "math", latex: "5.5-3.5" },
        ],
      },
      {
        id: "ask-da03-04", type: "paragraph",
        parts: [
          { type: "text", text: "第1四分位数から第3四分位数までは" },
          { type: "choice", itemId: "da03-04" },
          { type: "text", text: "離れています。" },
        ],
      },
      {
        id: "explain-da03-04", type: "paragraph", derivationId: "da03-04-calculation",
        parts: [
          { type: "text", text: "四分位範囲は2回です。データの中央付近の広がりを表します。" },
        ],
      },
      { id: 'build-a-box-plot', type: 'heading', text: "五つの数を図に移し、ひげの端を考える" },
      {
        id: 'five-number-summary', type: 'paragraph', parts: [
          { type: 'text', text: "最小値2、Q₁は3.5、Q₂は4.5、Q₃は5.5、最大値14。この五つで分布の特徴を短く表したものを" },
          { type: 'term', text: "五数要約" },
          { type: 'text', text: "といいます。" },
        ],
      },
      { id: 'box-outline', type: 'figure', figureId: 'box-outline' },
      {
        id: "ask-da03-05", type: "paragraph",
        parts: [
          { type: "text", text: "箱の中で、中央値を示す線は" },
          { type: "choice", itemId: "da03-05" },
          { type: "text", text: "の目盛りに引きます。" },
        ],
      },
      {
        id: "explain-da03-05", type: "paragraph", parts: [
          { type: "text", text: "箱の端は3.5と5.5で、箱の中の線は中央値の4.5です。" },
        ],
      },
      {
        id: "da03-05-whiskers", type: "paragraph", parts: [
          { type: "text", text: "両側のひげは2と14までです。箱とひげを使う図を" },
          { type: "term", text: "箱ひげ図" },
          { type: "text", text: "といいます。" },
        ],
      },
      {
        id: 'da03-example-outlier-fences-heading', type: 'heading', exampleFrameId: 'da03-example-outlier-fences',
        exampleLabel: "例題4", text: "外れ値の境界を求める",
      },
      {
        id: "da03-example-outlier-fences-prompt", type: "paragraph", exampleFrameId: "da03-example-outlier-fences", parts: [
          { type: "text", text: "8日分の記録を小さい順に並べました。2、3、4、4、5、5、6、14回です。" },
        ],
      },
      {
        id: "da03-outlier-box-ends", type: "paragraph", exampleFrameId: "da03-example-outlier-fences", parts: [
          { type: "text", text: "箱の左端は3.5、右端は5.5です。" },
        ],
      },
      { id: 'outlier-fences', type: 'figure', figureId: 'outlier-fences', exampleFrameId: 'da03-example-outlier-fences' },
      { id: 'da03-example-fence-solution', type: 'marker', kind: 'solution', text: '解法', exampleFrameId: 'da03-example-outlier-fences' },
      {
        id: 'fence-rule', type: 'paragraph', exampleFrameId: 'da03-example-outlier-fences', derivationId: 'da03-06-calculation', parts: [
          { type: 'text', text: "箱の幅は " },
          { type: 'math', latex: "5.5-3.5=2" },
          { type: 'text', text: " です。左にも右にも使う距離を " },
          { type: 'math', latex: "d" },
          { type: 'text', text: " として、この幅の1.5倍を求めます。" },
        ],
      },
      {
        id: 'da03-06-distance-rule', type: 'formula', exampleFrameId: 'da03-example-outlier-fences', derivationId: 'da03-06-calculation', parts: [
          { type: 'math', latex: "d=1.5(Q_3-Q_1)" },
        ],
      },
      {
        id: 'da03-06-distance', type: 'formula', exampleFrameId: 'da03-example-outlier-fences', derivationId: 'da03-06-calculation', parts: [
          { type: 'math', latex: "d=1.5\\times2=" },
          { type: 'choice', itemId: 'da03-r005-fence-distance' },
        ],
      },
      {
        id: "da03-06-offset", type: "paragraph", exampleFrameId: "da03-example-outlier-fences", derivationId: "da03-06-calculation",
        parts: [
          { type: "text", text: "左は " },
          { type: "math", latex: "Q_1" },
          { type: "text", text: "、右は " },
          { type: "math", latex: "Q_3" },
          { type: "text", text: " から外へ進みます。左の境界を " },
          { type: "math", latex: "L" },
          { type: "text", text: "、右の境界を " },
          { type: "math", latex: "U" },
          { type: "text", text: " とします。同じ距離を" },
          { type: "choice", itemId: "da03-r062-fence-direction" },
          { type: "text", text: "。" },
        ],
      },
      {
        id: 'da03-06-fence-inputs', type: 'formula', exampleFrameId: 'da03-example-outlier-fences', derivationId: 'da03-06-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}\\text{下側}\\quad&Q_1-d=3.5-3\\\\\\text{上側}\\quad&Q_3+d=5.5+3\\end{aligned}" },
        ],
      },
      {
        id: "ask-da03-06", type: "paragraph", exampleFrameId: "da03-example-outlier-fences", derivationId: "da03-06-calculation",
        parts: [
          { type: "text", text: "左、右の順で、境界は" },
          { type: "choice", itemId: "da03-06" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'da03-06-fences', type: 'formula', exampleFrameId: 'da03-example-outlier-fences', derivationId: 'da03-06-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}3.5-3&=0.5\\\\5.5+3&=8.5\\end{aligned}" },
        ],
      },
      {
        id: 'da03-06-result', type: 'paragraph', exampleFrameId: 'da03-example-outlier-fences', derivationId: 'da03-06-calculation', parts: [
          { type: 'text', text: "0.5以下、または8.5以上の値を、外れ値の候補として調べます。境界と等しい値も含めます。" },
        ],
      },
      {
        id: "ask-da03-07", type: "paragraph",
        parts: [
          { type: "text", text: "0.5以下、または8.5以上の記録は" },
          { type: "choice", itemId: "da03-07" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'explain-da03-07', type: 'paragraph', parts: [
          { type: 'text', text: "2から6までの記録は二つの境界の内側です。14は8.5以上なので、候補は14だけです。" },
        ],
      },
      { id: 'flagged-box', type: 'figure', figureId: 'flagged-box' },
      {
        id: "ask-da03-08", type: "paragraph",
        parts: [
          { type: "text", text: "前の数直線で、別の点にした14を除き、残った観測値の両端を読みます。最小値と最大値は、順に" },
          { type: "choice", itemId: "da03-08" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'explain-da03-08', type: 'paragraph', parts: [
          { type: 'text', text: "ひげの左端は2、右端は6。14は独立した点です。元の記録の最大値は14で、もとの範囲も12回です。" },
        ],
      },
      { id: 'apply-to-another-set', type: 'heading', text: "別のデータで使う" },
      {
        id: 'change-largest', type: 'paragraph', parts: [
          { type: 'text', text: "最後の記録14を8に替えます。小さい順の8個を、下半分と上半分に分けます。" },
        ],
      },
      {
        id: "da03-09-halves", type: "formula", derivationId: "da03-09-preparation",
        parts: [
          { type: "math", latex: "\\begin{aligned}\\text{変更前}&\\quad 2,3,4,4,5,5,6,14\\\\\\text{変更後}&\\quad 2,3,4,4,5,5,6,8\\end{aligned}" },
        ],
      },
      {
        id: "da03-09-range-intro", type: "paragraph", derivationId: "da03-09-preparation",
        parts: [
          { type: "text", text: "変更後の範囲を " },
          { type: "math", latex: "R'" },
          { type: "text", text: " 回とします。両端は最小値2と最大値8です。" },
        ],
      },
      {
        id: "da03-09-range-first", type: "formula", derivationId: "da03-09-preparation", axisRows: [{"left":[0],"relation":"=","right":[1]},{"left":[],"relation":"=","right":[2],"continuation":true}],
        parts: [
          { type: "math", latex: "R'" },
          { type: "math", latex: "8-2" },
          { type: "choice", itemId: "da03-r062-new-range" },
        ],
      },
      {
        id: "da03-09-previous-range", type: "paragraph", derivationId: "da03-09-preparation",
        parts: [
          { type: "text", text: "変更前の範囲は12回です。" },
        ],
      },
      {
        id: 'da03-09-upper-middle-prompt', type: 'paragraph', parts: [
          { type: 'text', text: "範囲には全体の最大値と最小値を使います。第3四分位数 " },
          { type: 'math', latex: "Q_3" },
          { type: 'text', text: " には上半分の中央値を使います。上半分の何番目と何番目を選びますか？" },
        ],
      },
      {
        id: "ask-da03-r042-upper-middle-positions", type: "paragraph",
        parts: [
          { type: "text", text: "第3四分位数には、上半分の" },
          { type: "choice", itemId: "da03-r042-upper-middle-positions" },
          { type: "text", text: "の値を使います。" },
        ],
      },
      {
        id: "da03-09-compare-positions", type: "paragraph", derivationId: "da03-09-preparation", parts: [
          { type: "text", text: "上半分で使うのは2番目の5と3番目の6です。" },
        ],
      },
      {
        id: "da03-09-comparison-inputs", type: "paragraph", derivationId: "da03-09-preparation", parts: [
          { type: "text", text: "変更前の上半分" },
          { type: "math", latex: "5,5,6,14" },
          { type: "text", text: "と同じ位置を比べます。下半分は" },
          { type: "math", latex: "2,3,4,4" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: "da03-09-quartiles", type: "formula", derivationId: "da03-09-preparation",
        parts: [
          { type: "math", latex: "\\begin{aligned}Q_1'&=\\frac{3+4}{2}=3.5\\\\Q_3'&=\\frac{5+6}{2}=5.5\\end{aligned}" },
        ],
      },
      {
        id: "da03-09-fixed-iqr", type: "formula", derivationId: "da03-09-preparation",
        parts: [
          { type: "math", latex: "I'=5.5-3.5=2" },
        ],
      },
      {
        id: "ask-da03-09", type: "paragraph",
        parts: [
          { type: "text", text: "最大値を変えた結果、" },
          { type: "choice", itemId: "da03-09" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'da03-09-result', type: 'paragraph', derivationId: 'da03-09-calculation', parts: [
          { type: 'text', text: "範囲は12回から6回へ小さくなり、四分位範囲は2回のままです。" },
        ],
      },
      { id: 'compare-boxes', type: 'figure', figureId: 'compare-boxes' },
      {
        id: "ask-da03-10", type: "paragraph",
        parts: [
          { type: "text", text: "外れ値の候補が見つかったら、まず" },
          { type: "choice", itemId: "da03-10" },
          { type: "text", text: "。" },
        ],
      },
      {
        id: "explain-da03-10", type: "paragraph", parts: [
          { type: "text", text: "外れ値の候補を見つけたら、転記や測定を確認します。理由が分かるまで14は記録に残します。" },
        ],
      },
      {
        id: "da03-10-box-width-limit", type: "paragraph", parts: [
          { type: "text", text: "箱の幅が同じでも、両端や離れた点は異なることがあります。" },
        ],
      },
      {
        id: 'summary', type: 'paragraph', parts: [
          { type: 'text', text: "範囲は全体の端と端の幅、四分位範囲は中央付近の幅です。次は、それぞれの値が平均からどれくらい離れているかを使って散らばりを比べます。" },
        ],
      },
    ],
    items: [
      {
        id: "da03-r062-range-formula", label: "全体の幅を表す式",
        prompt: "全体の幅を求める式は【　】です。", answer: "14-2", answerType: "formula",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["14-2","14+2","2-14"],
        wrongChoiceHints: {
          "14+2": "数直線で右端から左端を引きます。",
          "2-14": "数直線で右端から左端を引きます。",
        },
        hints: ["数直線で右端から左端を引きます。"],
      },
      {
        id: 'da03-01', label: "全体の端と端の差を求める",
        prompt: "いちばん小さい値からいちばん大きい値まで、どれくらい離れていますか？", answer: "12回", answerType: 'text',
        purpose: 'concept-formation', scaffoldLevel: 'strong',
        choices: ["12回", "14回"],
        wrongChoiceHints: {
          "14回": "最大値を答えるのか、最小値との距離を答えるのか考えましょう。",
        },
        hints: ["数直線で両端の2と14を見て、目盛りの差を求めましょう。"],
      },
      {
        id: 'da03-r053-lower-middle-pair', label: "下半分の中央の二つを選ぶ",
        prompt: "下半分は2、3、4、4回です。左端と右端を一つずつ除くと、中央に残る二つはどれですか？", answer: "3と4", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["3と4", "2と3", "4と4"],
        wrongChoiceHints: {
          "2と3": "左端の位置が、選んだ二つに含まれていないか確かめましょう。",
          "4と4": "右端の位置が、選んだ二つに含まれていないか確かめましょう。",
        },
        hints: ["両端から一つずつ除き、残る位置を確かめましょう。"],
      },
      {
        id: 'da03-02', label: "下半分の中央値を求める",
        prompt: "この平均は何回ですか？", answer: "3.5回", answerType: 'text',
        purpose: 'concept-formation', scaffoldLevel: 'strong',
        choices: ["3.5回", "4回"],
        wrongChoiceHints: {
          "4回": "4個なので、中央は一つの記録とは限りません。",
        },
        hints: ["2、3、4、4の真ん中に並ぶ二つを平均しましょう。"],
      },
      {
        id: 'da03-r053-upper-middle-pair', label: "上半分の中央の二つを選ぶ",
        prompt: "上半分は5、5、6、14回です。左端と右端を一つずつ除くと、中央に残る二つはどれですか？", answer: "5と6", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["5と6", "5と5", "6と14"],
        wrongChoiceHints: {
          "5と5": "左端の位置が、選んだ二つに含まれていないか確かめましょう。",
          "6と14": "右端の位置が、選んだ二つに含まれていないか確かめましょう。",
        },
        hints: ["両端から一つずつ除き、残る位置を確かめましょう。"],
      },
      {
        id: 'da03-03', label: "上半分の中央値を求める",
        prompt: "第3四分位数は何回ですか？", answer: "5.5回", answerType: 'text',
        purpose: 'concept-formation', scaffoldLevel: 'medium',
        choices: ["5.5回", "4.5回", "6回"],
        wrongChoiceHints: {
          "4.5回": "4.5は8個全体の中央です。大きい方の四つの中央を見ましょう。",
          "6回": "四つの中央に並ぶ左右の値を両方使いましょう。",
        },
        hints: ["5、5、6、14の真ん中に並ぶ二つを平均しましょう。"],
      },
      {
        id: "da03-r062-whole-median", label: "全体の中央の二つ",
        prompt: "8個全体の中央にある二つは【　】です。", answer: "4と5", answerType: "text",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["4と5","3と4","5と6"],
        wrongChoiceHints: {
          "3と4": "全体の4番目と5番目を見ます。",
          "5と6": "全体の4番目と5番目を見ます。",
        },
        hints: ["全体の4番目と5番目を見ます。"],
      },
      {
        id: "da03-r062-odd-halves", label: "奇数個の左右の組",
        prompt: "左右は【　】に分かれます。", answer: "(1,2)と(4,5)", answerType: "text",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["(1,2)と(4,5)","(1,2,3)と(3,4,5)"],
        wrongChoiceHints: {
          "(1,2,3)と(3,4,5)": "全体の中央の3を、左右の組のどちらにも入れません。",
        },
        hints: ["全体の中央の3を、左右の組のどちらにも入れません。"],
      },
      {
        id: "da03-r062-width-difference", label: "箱の幅に使う差",
        prompt: "箱の幅に使う差は【　】です。", answer: "Q_3-Q_1", answerType: "formula",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["Q_3-Q_1","Q_2-Q_1","最大値−最小値"],
        wrongChoiceHints: {
          "Q_2-Q_1": "箱の左端と右端を使います。",
          "最大値−最小値": "箱の左端と右端を使います。",
        },
        hints: ["箱の左端と右端を使います。"],
      },
      {
        id: 'da03-04', label: "箱の幅に当たる値を求める",
        prompt: "第1四分位数から第3四分位数までは、何回離れていますか？", answer: "2回", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["2回", "4.5回", "12回"],
        wrongChoiceHints: {
          "4.5回": "4.5は全体の中央の位置です。幅を考えましょう。",
          "12回": "全体の両端ではなく、Q₁とQ₃を使いましょう。",
        },
        hints: ["5.5から3.5を引きましょう。"],
      },
      {
        id: 'da03-05', label: "箱の中で中央値を表す",
        prompt: "箱を第1四分位数から第3四分位数まで描きます。箱の中で中央値を示す線は、どこに引きますか？", answer: "4.5", answerType: 'text',
        purpose: 'representation-link', scaffoldLevel: 'light',
        choices: ["4.5", "3.5", "5.5", "14"],
        wrongChoiceHints: {
          "3.5": "3.5は箱の左端です。箱の中で全体の中央値を示す位置を確認しましょう。",
          "5.5": "5.5は箱の右端です。箱の中の位置を考えましょう。",
          "14": "14は全体の最大値です。中央値を読み直しましょう。",
        },
        hints: ["五つの数から第2四分位数を一つ選びましょう。"],
      },
      {
        id: 'da03-r005-fence-distance', label: "箱の幅から境界までの距離を求める",
        prompt: "箱の幅2の1.5倍はいくつですか？", answer: "3", answerType: 'number',
        purpose: 'relation-selection', scaffoldLevel: 'light', choices: ["2", "3", "1.5", "4.5"],
        wrongChoiceHints: {
          "2": "2は箱の幅です。その1.5倍を求めましょう。",
          "1.5": "1.5は倍率です。箱の幅2に掛けましょう。",
          "4.5": "4.5は箱の中にある中央値です。いまは箱の幅2を1.5倍します。",
        },
        hints: ["箱の幅2と倍率1.5を見て、掛け算を確かめましょう。"],
      },
      {
        id: "da03-r062-fence-direction", label: "左右の境界の向きを選ぶ",
        prompt: "同じ距離を【　】。", answer: "左で引き、右で足す", answerType: "text",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["左で引き、右で足す","左で足し、右で引く","両方足す"],
        wrongChoiceHints: {
          "左で足し、右で引く": "箱の外へ進むには、左側では値が小さく、右側では大きくなります。",
          "両方足す": "箱の外へ進むには、左側では値が小さく、右側では大きくなります。",
        },
        hints: ["箱の外へ進むには、左側では値が小さく、右側では大きくなります。"],
      },
      {
        id: 'da03-06', label: "四分位範囲から境界を計算する",
        prompt: "四分位範囲の1.5倍を箱の端から外側に取ると、外れ値の候補を探す境界はどこですか？", answer: "0.5と8.5", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'light',
        choices: ["0.5と8.5", "2と14", "3.5と5.5", "1.5と7.5"],
        wrongChoiceHints: {
          "2と14": "それは観測した最小値と最大値です。境界は箱の端から計算します。",
          "3.5と5.5": "それは箱の端です。そこから外側へ距離を取ります。",
          "1.5と7.5": "箱の両端から出発しましょう。動かす距離は四分位範囲そのものですか。",
        },
        hints: ["1.5×2で動かす距離を求め、左は3.5から引き、右は5.5に足しましょう。"],
      },
      {
        id: 'da03-07', label: "境界と比べて候補を選ぶ",
        prompt: "元の記録で、0.5以下または8.5以上に当てはまる値はどれですか？", answer: "14だけ", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'light',
        choices: ["14だけ", "2と14", "8.5と14", "どの値も当てはまらない"],
        wrongChoiceHints: {
          "2と14": "2は0.5以下ですか？",
          "8.5と14": "8.5は計算した境界です。元の8個にありますか。",
          "どの値も当てはまらない": "8.5と14を比べましょう。",
        },
        hints: ["一番小さい2と一番大きい14を、近い側の境界と比べましょう。"],
      },
      {
        id: 'da03-08', label: "ひげの端となる観測値を選ぶ",
        prompt: "14を点で示します。左右のひげの端は、残る記録のどの値ですか？", answer: "2と6", answerType: 'text',
        purpose: 'representation-link', scaffoldLevel: 'light',
        choices: ["2と6", "0.5と8.5", "2と14", "3.5と5.5"],
        wrongChoiceHints: {
          "0.5と8.5": "境界の数と、観測した記録を区別しましょう。",
          "2と14": "14はすでに点で示します。右端に使う別の記録を探しましょう。",
          "3.5と5.5": "それは箱の端です。ひげの端は箱より外にある記録も見ます。",
        },
        hints: ["14を候補として別に示したとき、残った記録の最小値と最大値はいくつでしょうか。"],
      },
      {
        id: "da03-r062-new-range", label: "最大値を変えた後の範囲",
        prompt: "変更後の範囲は【　】回です。", answer: "6", answerType: "number",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["6","8","12"],
        wrongChoiceHints: {
          "8": "変更後の右端8から、左端2を引きます。",
          "12": "変更後の右端8から、左端2を引きます。",
        },
        hints: ["変更後の右端8から、左端2を引きます。"],
      },
      {
        id: 'da03-r042-upper-middle-positions', label: "上半分の中央にある二つの位置を選ぶ",
        prompt: "上半分の何番目と何番目を選びますか？", answer: "2番目と3番目", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["2番目と3番目", "1番目と2番目", "3番目と4番目"],
        wrongChoiceHints: {
          "1番目と2番目": "上半分の右端と左端を同じ数だけ除きます。左端は中央値の計算に使いますか？",
          "3番目と4番目": "右端の8は上半分の4番目です。左右の端を一つずつ除いて残る位置を見ましょう。",
        },
        hints: ["上半分の左右の端を一つずつ除くと、何番目が残りますか？"],
      },
      {
        id: 'da03-09', label: "最大値を変えたときの幅を比べる",
        prompt: "14を8に変えると、元の記録の範囲と四分位範囲はどう変わりますか？", answer: "範囲は小さくなり、四分位範囲は同じ", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: ["範囲は小さくなり、四分位範囲は同じ", "どちらも小さくなる", "どちらも同じ", "範囲は同じで、四分位範囲は小さくなる"],
        wrongChoiceHints: {
          "どちらも小さくなる": "Q₁とQ₃の計算に使った値は変わりましたか。",
          "どちらも同じ": "最大値が変わると、全体の両端の差はどうなりますか。",
          "範囲は同じで、四分位範囲は小さくなる": "全体の端と中央付近の端を別々に比べましょう。",
        },
        hints: ["14から8に変えて、最大値と、四分位数に使う中央の二値を確かめましょう。"],
      },
      {
        id: 'da03-10', label: "離れた値を見つけた後の判断",
        prompt: "14が外れ値の候補になったとき、次に何を確かめますか？", answer: "元の記録や測定した状況を確かめる", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: ["元の記録や測定した状況を確かめる", "14を必ず取り除く", "ひげの端が最大値になったと考える", "箱だけから各記録をすべて復元する"],
        wrongChoiceHints: {
          "14を必ず取り除く": "大きく離れた値が本当に観測されることはあるでしょうか。",
          "ひげの端が最大値になったと考える": "点で描いた記録は、元の記録からなくなったのでしょうか。",
          "箱だけから各記録をすべて復元する": "箱の幅が示すのはどの値の差でしたか。",
        },
        hints: ["図に出す印の意味と、記録を変更する判断を分けましょう。"],
      },
    ],
  }],
}

export const [mathDataAnalysisDa03Unit] = validateTextbookUnits([rawDa03Unit])
