import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa03Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da03',
  revision: 4,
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
        id: 'halves',
        src: '/assets/math/textbook/data-analysis/da03/halves.svg',
        alt: "小さい方の四つは2、3、4、4回。大きい方の四つは5、5、6、14回。",
        overlays: [],
      },
      {
        id: 'central-pair',
        src: '/assets/math/textbook/data-analysis/da03/central-pair.svg',
        alt: "小さい方の四つ、2、3、4、4のうち中央に並ぶ3と4を強調。大きい方の四つは5、5、6、14。",
        overlays: [],
      },
      {
        id: 'box-outline',
        src: '/assets/math/textbook/data-analysis/da03/box-outline.svg',
        alt: "数直線の上に3.5から5.5の箱を置いた図。中央値を示す線とひげはまだ描かれていない。",
        overlays: [],
      },
      {
        id: 'full-box',
        src: '/assets/math/textbook/data-analysis/da03/full-box.svg',
        alt: "箱は3.5から5.5、箱内の中央値の線は4.5。ひげの左右の端は観測値の2と14。全体の最小値と最大値まで伸ばした図。",
        overlays: [],
      },
      {
        id: 'outlier-fences',
        src: '/assets/math/textbook/data-analysis/da03/outlier-fences.svg',
        alt: "数直線上の2、3、4、4、5、5、6、14の観測値と、境界0.5および8.5の位置。重複は同じ位置に積んで表示。",
        overlays: [],
      },
      {
        id: 'flagged-box',
        src: '/assets/math/textbook/data-analysis/da03/flagged-box.svg',
        alt: "箱は3.5から5.5、中央値4.5。ひげの端は観測値の2と6。14を独立した点で示す。",
        overlays: [],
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
        id: 'ask-da03-01', type: 'paragraph', parts: [
          { type: 'text', text: "いちばん小さい値からいちばん大きい値まで、どれくらい離れていますか？" },
          { type: 'choice', itemId: 'da03-01' },
        ],
      },
      {
        id: 'explain-da03-01', type: 'paragraph', derivationId: 'da03-01-calculation', parts: [
          { type: 'text', text: "数直線で右端の14と左端の2を確認し、差を取ります。" },
        ],
      },
      {
        id: 'da03-01-range', type: 'formula', derivationId: 'da03-01-calculation', parts: [
          { type: 'math', latex: "14-2=12" },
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
      { id: 'halves', type: 'figure', figureId: 'halves', hideAfterItemId: 'da03-02' },
      {
        id: 'ask-da03-r053-lower-middle-pair', type: 'paragraph', parts: [
          { type: 'text', text: "下半分は2、3、4、4回です。左端と右端を一つずつ除くと、中央に残る二つはどれですか？" },
          { type: 'choice', itemId: 'da03-r053-lower-middle-pair' },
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
        id: 'ask-da03-02', type: 'paragraph', parts: [
          { type: 'text', text: "この平均は何回ですか？" },
          { type: 'choice', itemId: 'da03-02' },
        ],
      },
      {
        id: 'da03-02-lower-quartile', type: 'formula', derivationId: 'da03-02-calculation', parts: [
          { type: 'math', latex: "Q_1=3.5" },
        ],
      },
      {
        id: 'da03-02-result', type: 'paragraph', derivationId: 'da03-02-calculation', parts: [
          { type: 'text', text: "下半分の中央値3.5を" },
          { type: 'term', text: "第1四分位数" },
          { type: 'text', text: "といい、Q₁と表します。" },
        ],
      },
      { id: 'central-pair', type: 'figure', figureId: 'central-pair' },
      {
        id: 'upper-half-rule', type: 'paragraph', parts: [
          { type: 'text', text: "大きい方の半分の中央値を" },
          { type: 'term', text: "第3四分位数" },
          { type: 'text', text: "といい、Q₃と表します。" },
        ],
      },
      {
        id: 'ask-da03-r053-upper-middle-pair', type: 'paragraph', parts: [
          { type: 'text', text: "上半分は5、5、6、14回です。左端と右端を一つずつ除くと、中央に残る二つはどれですか？" },
          { type: 'choice', itemId: 'da03-r053-upper-middle-pair' },
        ],
      },
      {
        id: 'da03-03-upper-quartile-setup', type: 'formula', parts: [
          { type: 'math', latex: "\\begin{aligned}Q_3&=\\frac{5+6}{2}\\\\&=\\frac{11}{2}\\end{aligned}" },
        ],
      },
      {
        id: 'ask-da03-03', type: 'paragraph', parts: [
          { type: 'text', text: "第3四分位数は何回ですか？" },
          { type: 'choice', itemId: 'da03-03' },
        ],
      },
      {
        id: 'da03-03-upper-quartile', type: 'formula', derivationId: 'da03-03-calculation', parts: [
          { type: 'math', latex: "Q_3=5.5" },
        ],
      },
      {
        id: 'da03-03-upper-result', type: 'paragraph', derivationId: 'da03-03-calculation', parts: [
          { type: 'text', text: "上半分の中央値5.5が第3四分位数です。8個全体の中央には4と5が並びます。" },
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
        id: 'odd-count', type: 'paragraph', derivationId: 'da03-odd-quartiles', parts: [
          { type: 'text', text: "五つの例を考えます。1、2、3、4、5なら、中央の3を左右の組に含めず、小さい側は1と2、大きい側は4と5です。それぞれの中央値を取ります。" },
        ],
      },
      {
        id: 'da03-odd-results', type: 'formula', derivationId: 'da03-odd-quartiles', parts: [
          { type: 'math', latex: "\\begin{aligned}Q_1=\\frac{1+2}{2}&=1.5\\\\Q_3=\\frac{4+5}{2}&=4.5\\end{aligned}" },
        ],
      },
      {
        id: 'ask-da03-04', type: 'paragraph', parts: [
          { type: 'text', text: "第1四分位数から第3四分位数までは、何回離れていますか？" },
          { type: 'choice', itemId: 'da03-04' },
        ],
      },
      {
        id: 'da03-04-iqr', type: 'formula', derivationId: 'da03-04-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&Q_3-Q_1\\\\&=5.5-3.5\\\\&=2\\end{aligned}" },
        ],
      },
      {
        id: 'explain-da03-04', type: 'paragraph', derivationId: 'da03-04-calculation', parts: [
          { type: 'text', text: "中央付近の散らばりを表すこの幅を" },
          { type: 'term', text: "四分位範囲" },
          { type: 'text', text: "といいます。この例では2回です。" },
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
      { id: 'box-outline', type: 'figure', figureId: 'box-outline', hideAfterItemId: 'da03-05' },
      {
        id: 'ask-da03-05', type: 'paragraph', parts: [
          { type: 'text', text: "箱を第1四分位数から第3四分位数まで描きます。箱の中で中央値を示す線は、どこに引きますか？" },
          { type: 'choice', itemId: 'da03-05' },
        ],
      },
      {
        id: 'explain-da03-05', type: 'paragraph', parts: [
          { type: 'text', text: "箱は3.5から5.5までで、中の線は中央値の4.5です。この図では全体の端である2と14まで線を伸ばします。箱と両側のひげを使う図を" },
          { type: 'term', text: "箱ひげ図" },
          { type: 'text', text: "といいます。" },
        ],
      },
      {
        id: 'da03-example-outlier-fences-heading', type: 'heading', exampleFrameId: 'da03-example-outlier-fences',
        exampleLabel: "例題4", text: "外れ値の境界を求める",
      },
      {
        id: 'da03-example-outlier-fences-prompt', type: 'paragraph', exampleFrameId: 'da03-example-outlier-fences', parts: [
          { type: 'text', text: "ある運動を8日間に行った回数は、小さい順に2、3、4、4、5、5、6、14回です。箱の左端は3.5、右端は5.5です。箱の両端から四分位範囲の1.5倍だけ外側に進んだ位置を、外れ値の候補を調べる境界にします。" },
        ],
      },
      { id: 'full-box', type: 'figure', figureId: 'full-box', exampleFrameId: 'da03-example-outlier-fences' },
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
        id: 'da03-06-offset', type: 'paragraph', exampleFrameId: 'da03-example-outlier-fences', derivationId: 'da03-06-calculation', parts: [
          { type: 'text', text: "左へ進むと数は小さくなるので3.5から3を引き、右へ進むと数は大きくなるので5.5に3を足します。" },
        ],
      },
      {
        id: 'da03-06-fence-inputs', type: 'formula', exampleFrameId: 'da03-example-outlier-fences', derivationId: 'da03-06-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}\\text{下側}\\quad&Q_1-d=3.5-3\\\\\\text{上側}\\quad&Q_3+d=5.5+3\\end{aligned}" },
        ],
      },
      {
        id: 'ask-da03-06', type: 'paragraph', exampleFrameId: 'da03-example-outlier-fences', derivationId: 'da03-06-calculation', parts: [
          { type: 'text', text: "四分位範囲の1.5倍を箱の端から外側に取ると、外れ値の候補を探す境界はどこですか？" },
          { type: 'choice', itemId: 'da03-06' },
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
      { id: 'outlier-fences', type: 'figure', exampleFrameId: 'da03-example-outlier-fences', figureId: 'outlier-fences' },
      {
        id: 'ask-da03-07', type: 'paragraph', parts: [
          { type: 'text', text: "元の記録で、0.5以下または8.5以上に当てはまる値はどれですか？" },
          { type: 'choice', itemId: 'da03-07' },
        ],
      },
      {
        id: 'explain-da03-07', type: 'paragraph', parts: [
          { type: 'text', text: "2から6までの記録は二つの境界の内側です。14は8.5以上なので、候補は14だけです。" },
        ],
      },
      {
        id: 'ask-da03-08', type: 'paragraph', parts: [
          { type: 'text', text: "14を点で示します。左右のひげの端は、残る記録のどの値ですか？" },
          { type: 'choice', itemId: 'da03-08' },
        ],
      },
      {
        id: 'explain-da03-08', type: 'paragraph', parts: [
          { type: 'text', text: "ひげの左端は2、右端は6。14は独立した点です。元の記録の最大値は14で、もとの範囲も12回です。" },
        ],
      },
      { id: 'flagged-box', type: 'figure', figureId: 'flagged-box' },
      { id: 'apply-to-another-set', type: 'heading', text: "別のデータで使う" },
      {
        id: 'change-largest', type: 'paragraph', parts: [
          { type: 'text', text: "最後の記録14を8に替えます。小さい順の8個を、下半分と上半分に分けます。" },
        ],
      },
      {
        id: 'da03-09-halves', type: 'formula', derivationId: 'da03-09-preparation', parts: [
          { type: 'math', latex: "\\begin{aligned}\\text{下半分}&\\quad 2,3,4,4\\\\\\text{上半分}&\\quad 5,5,6,8\\end{aligned}" },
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
        id: 'ask-da03-r042-upper-middle-positions', type: 'paragraph', parts: [
          { type: 'choice', itemId: 'da03-r042-upper-middle-positions' },
        ],
      },
      {
        id: 'da03-09-compare-positions', type: 'paragraph', derivationId: 'da03-09-preparation', parts: [
          { type: 'text', text: "上半分の2番目は5、3番目は6です。以前の上半分 " },
          { type: 'math', latex: "5,5,6,14" },
          { type: 'text', text: " と並べ、同じ位置を比べます。下半分は " },
          { type: 'math', latex: "2,3,4,4" },
          { type: 'text', text: " です。次に、変更前と変更後それぞれについて、記録全体の範囲と、二つの四分位数の差を考えます。" },
        ],
      },
      {
        id: 'ask-da03-09', type: 'paragraph', parts: [
          { type: 'text', text: "14を8に変えると、元の記録の範囲と四分位範囲はどう変わりますか？" },
          { type: 'choice', itemId: 'da03-09' },
        ],
      },
      {
        id: 'explain-da03-09', type: 'paragraph', derivationId: 'da03-09-calculation', parts: [
          { type: 'text', text: "両方の最小値は2です。全体の最大値は14から8に変わりました。" },
        ],
      },
      {
        id: 'da03-09-ranges', type: 'formula', derivationId: 'da03-09-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}\\text{変更前}\\quad 14-2&=12\\\\\\text{変更後}\\quad 8-2&=6\\end{aligned}" },
        ],
      },
      {
        id: 'da03-09-fixed-quartiles', type: 'paragraph', derivationId: 'da03-09-calculation', parts: [
          { type: 'text', text: "下半分の中央は3と4、上半分の中央は5と6です。前後で同じ位置に同じ値があります。" },
        ],
      },
      {
        id: 'da03-09-quartiles', type: 'formula', derivationId: 'da03-09-calculation', axisRows: [
          { left: [0], relation: '=', right: [1] },
          { left: [], relation: '=', right: [2], continuation: true },
          { left: [3], relation: '=', right: [4] },
          { left: [], relation: '=', right: [5], continuation: true },
        ], parts: [
          { type: 'math', latex: "Q_1" },
          { type: 'math', latex: "\\frac{3+4}{2}" },
          { type: 'math', latex: "3.5" },
          { type: 'math', latex: "Q_3" },
          { type: 'math', latex: "\\frac{5+6}{2}" },
          { type: 'math', latex: "5.5" },
        ],
      },
      {
        id: 'da03-09-fixed-iqr', type: 'formula', derivationId: 'da03-09-calculation', parts: [
          { type: 'math', latex: "Q_3-Q_1=5.5-3.5=2" },
        ],
      },
      {
        id: 'da03-09-result', type: 'paragraph', derivationId: 'da03-09-calculation', parts: [
          { type: 'text', text: "範囲は12回から6回へ小さくなり、四分位範囲は2回のままです。" },
        ],
      },
      { id: 'compare-boxes', type: 'figure', figureId: 'compare-boxes' },
      {
        id: 'ask-da03-10', type: 'paragraph', parts: [
          { type: 'text', text: "14が外れ値の候補になったとき、次に何を確かめますか？" },
          { type: 'choice', itemId: 'da03-10' },
        ],
      },
      {
        id: 'explain-da03-10', type: 'paragraph', parts: [
          { type: 'text', text: "候補として印を付けたら、転記や測定の状況を確かめます。理由が分かるまでは元の14も記録に残します。同じ箱の幅でも、両端や離れた点は異なります。" },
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
