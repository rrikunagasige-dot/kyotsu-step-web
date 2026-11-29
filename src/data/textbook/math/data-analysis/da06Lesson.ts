import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa06Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da06',
  revision: 1,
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
        alt: "点(1,1)、(2,3)、(3,2)と、xの平均2、yの平均2を通る補助線。",
        overlays: [],
      },
      {
        id: 'partial-products',
        src: '/assets/math/textbook/data-analysis/da06/partial-products.svg',
        alt: "点(1,1)、(2,3)、(3,2)の表。xの偏差は−1、0、1、yの偏差は−1、1、0。積の列は空欄。",
        overlays: [],
      },
      {
        id: 'complete-products',
        src: '/assets/math/textbook/data-analysis/da06/complete-products.svg',
        alt: "xとyの偏差を組ごとに掛けた結果は1、0、0。",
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
      { id: 'paired-deviations', type: 'heading', text: "二つの偏差を組にする" },
      {
        id: 'intro', type: 'paragraph', parts: [
          { type: 'text', text: "三つの組(1,1)、(2,3)、(3,2)を考えます。xとyの平均はどちらも2です。横と縦の平均を通る線から、各点の偏差を読みます。" },
        ],
      },
      { id: 'centered-original', type: 'figure', figureId: 'centered-original' },
      { id: 'partial-products', type: 'figure', figureId: 'partial-products', hideAfterItemId: 'da06-01' },
      {
        id: 'ask-da06-01', type: 'paragraph', parts: [
          { type: 'text', text: "点(1,1)で、xとyの偏差の積はいくつですか？" },
          { type: 'choice', itemId: 'da06-01' },
        ],
      },
      {
        id: 'explain-da06-01', type: 'paragraph', parts: [
          { type: 'text', text: "両方とも−1なので積は1です。平均との差の符号が同じなら積は正、異なれば負、どちらかが0なら積も0です。" },
        ],
      },
      { id: 'complete-products', type: 'figure', figureId: 'complete-products' },
      {
        id: 'ask-da06-02', type: 'paragraph', parts: [
          { type: 'text', text: "三つの点の偏差の積は1、0、0です。その平均はどれですか？" },
          { type: 'choice', itemId: 'da06-02' },
        ],
      },
      {
        id: 'explain-da06-02', type: 'paragraph', parts: [
          { type: 'text', text: "積を三組で平均して1/3です。偏差の積の平均を" },
          { type: 'term', text: "共分散" },
          { type: 'text', text: "といいます。" },
        ],
      },
      {
        id: 'ask-da06-03', type: 'paragraph', parts: [
          { type: 'text', text: "xだけを100倍します。共分散の数値はどう変わりますか？" },
          { type: 'choice', itemId: 'da06-03' },
        ],
      },
      {
        id: 'explain-da06-03', type: 'paragraph', parts: [
          { type: 'text', text: "xの偏差が100倍になるので、共分散も100倍です。xの標準偏差も100倍になります。そこで共分散を両方の標準偏差の積で割ります。この値を" },
          { type: 'term', text: "相関係数" },
          { type: 'text', text: "といいます。" },
        ],
      },
      { id: 'positive-rescale', type: 'figure', figureId: 'positive-rescale' },
      { id: 'calculate-r', type: 'heading', text: "相関係数を計算して意味を読む" },
      {
        id: 'notation', type: 'paragraph', parts: [
          { type: 'text', text: "共分散をsₓᵧ、xとyの標準偏差をsₓとsᵧ、相関係数をrと表します。" },
        ],
      },
      { id: 'r-definition', type: 'formula', parts: [{ type: 'math', latex: "r=\\frac{s_{xy}}{s_xs_y}" }] },
      {
        id: 'ask-da06-04', type: 'paragraph', parts: [
          { type: 'text', text: "共分散が1/3、xとyの分散がそれぞれ2/3です。相関係数はいくつですか？" },
          { type: 'choice', itemId: 'da06-04' },
        ],
      },
      {
        id: 'explain-da06-04', type: 'paragraph', parts: [
          { type: 'text', text: "分母は2/3なので、(1/3)÷(2/3)で1/2です。正の符号は右上がりの方向を表します。" },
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
        id: 'explain-da06-05', type: 'paragraph', parts: [
          { type: 'text', text: "0.9の方が0.5よりも1に近いので、−0.9の方が強い直線的な傾向を表します。負の符号から右下がりだと分かります。" },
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
        id: 'explain-da06-06', type: 'paragraph', parts: [
          { type: 'text', text: "xの標準偏差は0で、分母は0になります。相関係数が0となる例と、相関係数を計算できない例を分けて扱います。" },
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
        id: 'explain-da06-07', type: 'paragraph', parts: [
          { type: 'text', text: "分子も分母も掛ける順序が逆になるだけです。同じ組を使うので相関係数は変わりません。" },
        ],
      },
      { id: 'axes-swapped', type: 'figure', figureId: 'axes-swapped' },
      {
        id: 'ask-da06-08', type: 'paragraph', parts: [
          { type: 'text', text: "xだけを−2倍して5を足します。相関係数1/2はどうなりますか？" },
          { type: 'choice', itemId: 'da06-08' },
        ],
      },
      {
        id: 'explain-da06-08', type: 'paragraph', parts: [
          { type: 'text', text: "負の倍率は偏差の符号を反転させ、標準偏差の倍率は絶対値です。片方だけを負の倍率で変えると、相関係数の符号が逆になります。平行移動と正の倍率では同じ値です。" },
        ],
      },
      { id: 'negative-rescale', type: 'figure', figureId: 'negative-rescale' },
      {
        id: 'unit-scale', type: 'paragraph', parts: [
          { type: 'text', text: "xとyの標準偏差がどちらも正のとき、それぞれの偏差を標準偏差で割ってuとvを作ります。上の横線は平均を表します。" },
        ],
      },
      { id: 'standardized-deviations', type: 'formula', parts: [{ type: 'math', latex: "u=\\frac{x-\\bar{x}}{s_x},\\quad v=\\frac{y-\\bar{y}}{s_y}" }] },
      {
        id: 'standardized-explanation', type: 'paragraph', parts: [
          { type: 'text', text: "u²の平均は、元のxの分散をsₓ²で割るので1です。vも同じです。uvの平均は、偏差の積の平均をsₓsᵧで割るのでrです。" },
        ],
      },
      { id: 'standardized-moments', type: 'formula', parts: [{ type: 'math', latex: "\\overline{u^2}=1,\\quad\\overline{v^2}=1,\\quad\\overline{uv}=r" }] },
      { id: 'square-difference-mean', type: 'formula', parts: [{ type: 'math', latex: "\\overline{(u-v)^2}=1-2r+1=2-2r" }] },
      {
        id: 'ask-da06-09', type: 'paragraph', parts: [
          { type: 'text', text: "両方の偏差をそれぞれの標準偏差で割った値をu、vとします。(u−v)²の平均は2−2rです。この値からrについて何が言えますか？" },
          { type: 'choice', itemId: 'da06-09' },
        ],
      },
      {
        id: 'explain-da06-09', type: 'paragraph', parts: [
          { type: 'text', text: "r≦1です。また(u＋v)²の平均は2＋2rで0以上なので、r≧−1です。したがって−1≦r≦1です。" },
        ],
      },
      { id: 'square-sum-and-bound', type: 'formula', parts: [{ type: 'math', latex: "\\overline{(u+v)^2}=2+2r\\geq 0,\\quad -1\\leq r\\leq 1" }] },
      {
        id: 'ask-da06-10', type: 'paragraph', parts: [
          { type: 'text', text: "r＝1のとき、(u−v)²は各組でいくつですか？" },
          { type: 'choice', itemId: 'da06-10' },
        ],
      },
      {
        id: 'explain-da06-10', type: 'paragraph', parts: [
          { type: 'text', text: "全組でu＝vです。標準偏差が両方とも正なら、元の点は右上がりの直線上にあります。r＝−1ではu＝−vで右下がりの直線上です。" },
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
        id: 'da06-01', label: "一組の二つの偏差を掛ける",
        prompt: "点(1,1)で、xとyの偏差の積はいくつですか？", answer: "1", answerType: 'number',
        purpose: 'representation-link', scaffoldLevel: 'strong',
        choices: ["1", "−1"],
        wrongChoiceHints: {
          "−1": "二つの偏差の符号をそれぞれ見ましょう。",
        },
        hints: ["(1−2)と(1−2)を掛けましょう。"],
      },
      {
        id: 'da06-02', label: "三組の偏差の積を平均する",
        prompt: "三つの点の偏差の積は1、0、0です。その平均はどれですか？", answer: "1/3", answerType: 'text',
        purpose: 'concept-formation', scaffoldLevel: 'strong',
        choices: ["1/3", "1"],
        wrongChoiceHints: {
          "1": "0の積も一組分として数えましょう。",
        },
        hints: ["合計1を、元のデータの組の個数で割りましょう。"],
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
        id: 'da06-04', label: "共分散を標準偏差の積で割る",
        prompt: "共分散が1/3、xとyの分散がそれぞれ2/3です。相関係数はいくつですか？", answer: "1/2", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: ["1/2", "1/3", "3/4"],
        wrongChoiceHints: {
          "1/3": "共分散を両方の標準偏差の積で割りましょう。",
          "3/4": "分母で掛けるのは分散ではなく、分散の平方根です。",
        },
        hints: ["√(2/3)×√(2/3)を先に整理しましょう。"],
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
