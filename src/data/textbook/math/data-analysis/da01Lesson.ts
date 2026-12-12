import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa01Unit = {
  schemaVersion: '1.1' as const,
  unitId: 'math-data-analysis-da01',
  revision: 4,
  status: 'review' as const,
  subject: 'math-1a' as const,
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA01',
    orderInChapter: 1,
    sourcePages: [144, 145],
  },
  title: '度数分布表とヒストグラム',
  source: {
    type: 'reference' as const,
    label: '啓林館版 深進数学Ⅰ 第5章 第1節 度数分布表とヒストグラム',
    rightsNote: 'ガイド p.175 の対応範囲を参照。通学時間のデータ、本文、図表は新規制作。',
  },
  objectives: [
    '階級ごとに数えて度数分布表を作る',
    '表をヒストグラムに表し、図から分布を読む',
    '人数の違う集団を割合で比べ、指定した範囲まで度数を積み上げる',
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept' as const,
    figures: [
      {
        id: 'class-a-observations', src: '/assets/math/textbook/data-analysis/da01/class-a-observations.svg',
        alt: '12人の通学時間。20、15、28、12、22、16、24、14、20、25、21、19分です。', overlays: [],
        answerLayers: { width: 304, height: 76, images: [{
          id: 'class-a-selected-observations', src: '/assets/math/textbook/data-analysis/da01/class-a-selected-observations-layer.svg',
          alt: '20分以上25分未満の記録、20、22、24、20、21分を強調しています。', afterItemIds: ['da01-r062-count-boundary', 'da01-02'],
        }] },
      },
      {
        id: 'table-a-empty',
        src: '/assets/math/textbook/data-analysis/da01/table-a-empty.svg',
        alt: "通学時間と度数の表。時間の階級は10分以上15分未満、15分以上20分未満、20分以上25分未満、25分以上30分未満。最後は合計の行です。",
        overlays: [],
        answerLayers: {
          width: 408,
          height: 220,
          images: [{
            id: 'da01-table-a-frequency',
            src: '/assets/math/textbook/data-analysis/da01/table-a-frequency-layer.svg',
            alt: "度数は10分以上15分未満が2人、15分以上20分未満が3人、20分以上25分未満が5人、25分以上30分未満が2人。合計12人です。",
            afterItemIds: ['da01-r062-count-boundary', 'da01-02'],
          }, {
            id: 'da01-table-boundary-row',
            src: '/assets/math/textbook/data-analysis/da01/table-a-boundary-layer.svg',
            alt: '15分以上20分未満の行を強調しています。',
            afterItemIds: ['da01-01'],
          }],
        },
      },
      {
        id: 'table-a-frequency',
        src: '/assets/math/textbook/data-analysis/da01/table-a-frequency.svg',
        alt: "最初のクラスの度数分布表。10分以上15分未満は2人、15分以上20分未満は3人、20分以上25分未満は5人、25分以上30分未満は2人、合計12人。",
        overlays: [],
      },
      {
        id: 'histogram-a-start',
        src: '/assets/math/textbook/data-analysis/da01/histogram-a-start.svg',
        alt: "横軸は通学時間、縦軸は人数。10分以上15分未満の階級の棒は高さ2人です。",
        overlays: [],
        answerLayers: {
          width: 408,
          height: 258,
          images: [{
            id: 'da01-histogram-a-bars',
            src: '/assets/math/textbook/data-analysis/da01/histogram-a-bars-layer.svg',
            alt: "残りの棒の高さは、15分以上20分未満が3人、20分以上25分未満が5人、25分以上30分未満が2人です。",
            afterItemIds: ['da01-03'],
          }, {
            id: 'da01-histogram-a-tallest',
            src: '/assets/math/textbook/data-analysis/da01/histogram-a-tallest-layer.svg',
            alt: '20分以上25分未満の棒を強調しています。',
            afterItemIds: ['da01-04'],
          }],
        },
      },
      {
        id: 'histogram-b',
        src: '/assets/math/textbook/data-analysis/da01/histogram-b.svg',
        alt: "別のクラスのヒストグラム。10分以上15分未満は2人、15分以上20分未満は3人、20分以上25分未満は4人、25分以上30分未満は1人。",
        overlays: [],

        answerLayers: {
          width: 408,
          height: 258,
          images: [{
            id: 'da01-histogram-b-first',
            src: '/assets/math/textbook/data-analysis/da01/histogram-b-first-layer.svg',
            alt: '15分以上20分未満の棒を強調しています。',
            afterItemIds: ['da01-r004-b-first'],
          }, {
            id: 'da01-histogram-b-second',
            src: '/assets/math/textbook/data-analysis/da01/histogram-b-second-layer.svg',
            alt: '20分以上25分未満の棒を強調しています。',
            afterItemIds: ['da01-r004-b-second'],
          }],
        },
      },
      {
        id: 'table-a-cumulative',
        src: '/assets/math/textbook/data-analysis/da01/table-a-cumulative-empty.svg',
        alt: 'クラスAの度数。10以上15未満が2人、15以上20未満が3人、20以上25未満が5人、25以上30未満が2人。右側は累積度数と累積相対度数です。',
        overlays: [],
        answerLayers: {
          width: 304,
          height: 264,
          images: [{
            id: 'da01-cumulative-count',
            src: '/assets/math/textbook/data-analysis/da01/table-a-cumulative-count-layer.svg',
            alt: '25分未満の累積度数は10人です。',
            afterItemIds: ['da01-r062-cumulative-start', 'da01-07'],
          }, {
            id: 'da01-cumulative-result',
            src: '/assets/math/textbook/data-analysis/da01/table-a-cumulative-result-layer.svg',
            alt: '上端15、20、25、30分未満の累積度数は順に2、5、10、12人。累積相対度数は順に12分の2、12分の5、12分の10、12分の12です。',
            afterItemIds: ['da01-r062-cumulative-start', 'da01-07', 'da01-r016-cumulative-total', 'da01-r016-cumulative-meaning'],
          }],
        },
      },
    ],
    readingFlow: [
      { id: 'classify', type: 'heading', text: "何分台に集まっているか" },
      { id: 'opening-example', type: 'marker', kind: 'example', text: "導入例" },
      {
        id: 'opening', type: 'paragraph',
        parts: [
          { type: 'text', text: "クラスAの12人の通学時間を、長さの近い記録ごとにまとめます。" },
        ],
      },
      { id: 'observations', type: 'figure', figureId: 'class-a-observations' },
      {
        id: 'intervals', type: 'paragraph',
        parts: [
          { type: 'text', text: "通学時間を5分刻みの階級に分けます。「以上」はその値を含み、「未満」はその値を含みません。" },
        ],
      },
      { id: 'empty-table', type: 'figure', figureId: 'table-a-empty' },
      {
        id: 'ask-da01-01', type: 'paragraph', parts: [
          { type: 'text', text: "15分ちょうどの記録は" },
          { type: 'choice', itemId: 'da01-01' },
          { type: 'text', text: "に入ります。" },
        ],
      },
      {
        id: 'after-da01-01-1', type: 'paragraph',
        parts: [
          { type: 'text', text: "15分は「15分以上」を満たし、「15分未満」は満たしません。一つの記録は一つの階級に入ります。このような区間を" },
          { type: 'term', text: "階級" },
          { type: 'text', text: "といいます。" },
        ],
      },
      {
        id: "da01-r062-count-boundary-prompt", type: "paragraph",
        parts: [
          { type: "text", text: "20分以上25分未満には、20分ちょうども入ります。条件に合わない境界は" },
          { type: "choice", itemId: "da01-r062-count-boundary" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: "da01-count-records-as-people", type: "paragraph",
        parts: [
          { type: "text", text: "一つの記録が一人分です。同じ時間の記録も一人ずつ数えます。" },
        ],
      },
      {
        id: 'ask-da01-02', type: 'paragraph', parts: [
          { type: 'text', text: "20分以上25分未満の階級には" },
          { type: 'choice', itemId: 'da01-02' },
          { type: 'text', text: "人います。" },
        ],
      },
      {
        id: 'counted-values', type: 'paragraph',
        parts: [
          { type: 'term', text: "20、22、24、20、21分" },
          { type: 'text', text: "の5人です。同じ20分でも、一人ずつ数えます。" },
        ],
      },
      {
        id: 'meaning-of-frequency', type: 'paragraph',
        parts: [
          { type: 'text', text: "階級に入るデータの個数を" },
          { type: 'term', text: "度数" },
          { type: 'text', text: "といいます。各階級の度数を並べたものが" },
          { type: 'term', text: "度数分布表" },
          { type: 'text', text: "です。度数の合計は、調べた人数の12人になります。" },
        ],
      },
      { id: 'draw-bars', type: 'heading', text: "表を図に移す" },
      {
        id: 'after-da01-02-2', type: 'paragraph',
        parts: [
          { type: 'text', text: "横軸は通学時間（分）、縦軸は度数（人）です。棒の幅は階級の両端で、高さは同じ行の度数で決めます。" },
        ],
      },
      { id: 'partial-histogram', type: 'figure', figureId: 'histogram-a-start' },
      {
        id: 'ask-da01-03', type: 'paragraph', parts: [
          { type: 'text', text: "20分以上25分未満の階級を表す長方形は" },
          { type: 'choice', itemId: 'da01-03' },
          { type: 'text', text: "です。" },
        ],
      },
      {
        id: "after-da01-03-1", type: "paragraph", parts: [
          { type: "text", text: "20分から25分までを横幅とし、度数5人に合わせて長方形を描きました。" },
        ],
      },
      {
        id: "da01-histogram-definition", type: "paragraph", parts: [
          { type: "text", text: "各階級の長方形をつないだ図を" },
          { type: "term", text: "ヒストグラム" },
          { type: "text", text: "といいます。" },
        ],
      },
      {
        id: "da01-histogram-equal-width", type: "paragraph", parts: [
          { type: "text", text: "階級の幅はどれも5分です。棒の高さで人数を比べられます。" },
        ],
      },
      { id: 'read-the-plot', type: 'heading', text: "図から言える範囲を確かめる" },
      {
        id: 'ask-da01-04', type: 'paragraph', parts: [
          { type: 'text', text: "このヒストグラムについて、図だけから言えることは" },
          { type: 'choice', itemId: 'da01-04' },
          { type: 'text', text: "です。" },
        ],
      },
      {
        id: "after-da01-04-1", type: "paragraph", parts: [
          { type: "text", text: "最も高い棒は20分以上25分未満で、5人です。" },
        ],
      },
      {
        id: "da01-04-reading-limit", type: "paragraph", parts: [
          { type: "text", text: "全体12人の半分は6人です。各人の通学時間まではこの図から分かりません。" },
        ],
      },
      {
        id: 'compare-groups', type: 'heading', exampleFrameId: 'da01-example-b',
        exampleLabel: "例題1", text: "クラスBの割合を求める",
      },
      {
        id: "after-da01-04-2", type: "paragraph", exampleFrameId: "da01-example-b",
        parts: [
          { type: "text", text: "クラスBは10人です。通学時間が15分以上25分未満の人は、クラス全体の何割ですか？" },
        ],
      },
      { id: 'second-histogram', type: 'figure', figureId: 'histogram-b', exampleFrameId: 'da01-example-b' },
      { id: "da01-b-solution", type: "marker", kind: "solution", text: "解法", exampleFrameId: "da01-example-b" },
      {
        id: "da01-b-first", type: "paragraph", exampleFrameId: "da01-example-b", derivationId: "da01-05-calculation",
        parts: [
          { type: "text", text: "15分以上25分未満は二つの階級です。15分以上20分未満は" },
          { type: "choice", itemId: "da01-r004-b-first" },
          { type: "text", text: "人です。" },
        ],
      },
      {
        id: "da01-b-second", type: "paragraph", exampleFrameId: "da01-example-b", derivationId: "da01-05-calculation",
        parts: [
          { type: "text", text: "20分以上25分未満は" },
          { type: "choice", itemId: "da01-r004-b-second" },
          { type: "text", text: "人です。" },
        ],
      },
      {
        id: "da01-b-sum-intro", type: "paragraph", exampleFrameId: "da01-example-b", derivationId: "da01-05-calculation",
        parts: [
          { type: "text", text: "二つの階級は重なりません。この二つの階級の人数を合わせた値を " },
          { type: "math", latex: "n_B" },
          { type: "text", text: " 人とします。" },
        ],
      },
      {
        id: 'da01-05-count', type: 'formula', exampleFrameId: 'da01-example-b', derivationId: 'da01-05-calculation', parts: [
          { type: 'math', latex: "n_B=3+4=" },
          { type: 'choice', itemId: 'da01-r004-b-sum' },
        ],
      },
      {
        id: "da01-05-divisor", type: "paragraph", exampleFrameId: "da01-example-b", derivationId: "da01-05-calculation",
        parts: [
          { type: "text", text: "割合 " },
          { type: "math", latex: "r_B" },
          { type: "text", text: " は、該当する人数をクラスB全体の人数で割った値です。" },
        ],
      },
      {
        id: 'da01-b-rate-fraction', type: 'formula', exampleFrameId: 'da01-example-b', derivationId: 'da01-05-calculation',
        denominatorChoiceId: 'da01-r004-b-total', denominatorLeftLatex: 'r_B',
        hideAfterItemId: 'da01-r004-b-total', parts: [
          { type: 'math', latex: "7" },
          { type: 'choice', itemId: 'da01-r004-b-total' },
        ],
      },
      {
        id: "da01-b-rate-decimal-reason", type: "paragraph", exampleFrameId: "da01-example-b", derivationId: "da01-05-calculation",
        parts: [
          { type: "math", latex: "\\frac1{10}=0.1" },
          { type: "text", text: " なので、10分の7は0.1の7倍です。" },
        ],
      },
      {
        id: "da01-b-rate-decimal", type: "formula", exampleFrameId: "da01-example-b", derivationId: "da01-05-calculation",
        parts: [
          { type: "math", latex: "r_B=\\frac{7}{10}=0.7" },
        ],
      },
      {
        id: "ask-da01-05", type: "paragraph", exampleFrameId: "da01-example-b", derivationId: "da01-05-calculation",
        parts: [
          { type: "text", text: "1割は0.1です。0.7は" },
          { type: "choice", itemId: "da01-05" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: "da01-05-result", type: "paragraph", exampleFrameId: "da01-example-b", derivationId: "da01-05-calculation",
        parts: [
          { type: "text", text: "答え　クラスBの15分以上25分未満の人は全体の7割です。" },
        ],
      },
      {
        id: 'da01-a-example-heading', type: 'heading', exampleFrameId: 'da01-example-a',
        exampleLabel: "例題2", text: "クラスAとクラスBを比べる",
      },
      {
        id: "da01-a-example-problem", type: "paragraph", exampleFrameId: "da01-example-a",
        parts: [
          { type: "text", text: "クラスAでも15分以上25分未満の割合を求め、クラスBの7割と比べます。" },
        ],
      },
      { id: 'frequency-table-compare', type: 'figure', figureId: 'table-a-frequency', exampleFrameId: 'da01-example-a' },
      { id: "da01-a-solution", type: "marker", kind: "solution", text: "解法", exampleFrameId: "da01-example-a" },
      {
        id: "da01-a-first", type: "paragraph", exampleFrameId: "da01-example-a", derivationId: "da01-06-calculation",
        parts: [
          { type: "text", text: "15分以上20分未満は" },
          { type: "choice", itemId: "da01-r004-a-first" },
          { type: "text", text: "人です。" },
        ],
      },
      {
        id: "da01-a-second", type: "paragraph", exampleFrameId: "da01-example-a", derivationId: "da01-06-calculation",
        parts: [
          { type: "text", text: "20分以上25分未満は" },
          { type: "choice", itemId: "da01-r004-a-second" },
          { type: "text", text: "人です。" },
        ],
      },
      {
        id: "da01-a-sum-intro", type: "paragraph", exampleFrameId: "da01-example-a", derivationId: "da01-06-calculation",
        parts: [
          { type: "text", text: "3人と5人は別の階級です。足して、Aの該当人数 " },
          { type: "math", latex: "n_A" },
          { type: "text", text: " を求めます。" },
        ],
      },
      {
        id: 'da01-06-count', type: 'formula', exampleFrameId: 'da01-example-a', derivationId: 'da01-06-calculation', parts: [
          { type: 'math', latex: "n_A=3+5=" },
          { type: 'choice', itemId: 'da01-r004-a-sum' },
        ],
      },
      {
        id: "da01-a-total-reference", type: "paragraph", exampleFrameId: "da01-example-a", derivationId: "da01-06-calculation",
        parts: [
          { type: "text", text: "クラスA全体は12人です。Aの割合を " },
          { type: "math", latex: "r_A" },
          { type: "text", text: " とします。" },
        ],
      },
      { id: "ask-da01-06", type: "formula", exampleFrameId: "da01-example-a", derivationId: "da01-06-calculation", parts: [{ type: "math", latex: "r_A=" }, { type: "choice", itemId: "da01-06" }] },
      {
        id: "da01-06-comparison-intro", type: "paragraph", exampleFrameId: "da01-example-a", derivationId: "da01-06-calculation",
        parts: [
          { type: "text", text: "Aの割合 " },
          { type: "math", latex: "\\frac8{12}" },
          { type: "text", text: " は、分子と分母を4で割ると " },
          { type: "math", latex: "\\frac23" },
          { type: "text", text: " です。AとBを比べるため、分母を30にそろえます。" },
        ],
      },
      {
        id: "da01-06-first-rate", type: "formula", exampleFrameId: "da01-example-a", derivationId: "da01-06-calculation",
        parts: [
          { type: "math", latex: "\\frac23=\\frac{20}{30}" },
        ],
      },
      {
        id: "da01-06-second", type: "formula", exampleFrameId: "da01-example-a", derivationId: "da01-06-calculation",
        parts: [
          { type: "math", latex: "\\frac7{10}=\\frac{21}{30}" },
        ],
      },
      {
        id: "da01-a-compare-numerators", type: "paragraph", exampleFrameId: "da01-example-a", derivationId: "da01-06-calculation",
        parts: [
          { type: "text", text: "分母が同じなので分子を比べます。" },
        ],
      },
      {
        id: "da01-a-compare-check", type: "paragraph", exampleFrameId: "da01-example-a", derivationId: "da01-06-calculation",
        parts: [
          { type: "text", text: "割合の比較結果は" },
          { type: "choice", itemId: "da01-r062-compare-class" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: "da01-06-result", type: "paragraph", exampleFrameId: "da01-example-a", derivationId: "da01-06-calculation", parts: [
          { type: "text", text: "答え　Bの割合の方が大きくなりました。" },
        ],
      },
      {
        id: "da01-relative-frequency-definition", type: "paragraph", exampleFrameId: "da01-example-a", derivationId: "da01-06-calculation", parts: [
          { type: "text", text: "一つの階級の度数を全体の人数で割った値を" },
          { type: "term", text: "相対度数" },
          { type: "text", text: "といいます。同じクラスでは分母が同じなので、階級を合わせるときは足せます。" },
        ],
      },
      {
        id: 'add-the-frequencies', type: 'heading', exampleFrameId: 'da01-example-cumulative',
        exampleLabel: "導入例", text: "25分未満まで人数を積み上げる",
      },
      {
        id: "after-da01-06-2", type: "paragraph", exampleFrameId: "da01-example-cumulative",
        parts: [
          { type: "text", text: "クラスAの度数表から、25分未満の人数とクラス全体に対する割合を求めます。" },
        ],
      },
      { id: 'frequency-table-cumulative', type: 'figure', figureId: 'table-a-cumulative', exampleFrameId: 'da01-example-cumulative' },
      { id: "da01-cumulative-solution", type: "marker", kind: "solution", text: "解法", exampleFrameId: "da01-example-cumulative" },
      {
        id: "da01-07-start", type: "paragraph", exampleFrameId: "da01-example-cumulative", derivationId: "da01-07-calculation",
        parts: [
          { type: "text", text: "25分以上の行は入りません。表では" },
          { type: "choice", itemId: "da01-r062-cumulative-start" },
          { type: "text", text: "の階級から数え始めます。" },
        ],
      },
      {
        id: "da01-07-count-intro", type: "paragraph", exampleFrameId: "da01-example-cumulative", derivationId: "da01-07-calculation",
        parts: [
          { type: "text", text: "25分未満の人数を " },
          { type: "math", latex: "C" },
          { type: "text", text: " 人とします。" },
        ],
      },
      {
        id: "ask-da01-07", type: "formula", exampleFrameId: "da01-example-cumulative", derivationId: "da01-07-calculation",
        axisRows: [
          { left: [0], relation: "=", right: [1] },
          { left: [], relation: "=", right: [2], continuation: true },
        ],
        parts: [
          { type: "math", latex: "C" },
          { type: "choice", itemId: "da01-07" },
          { type: "math", latex: "10" },
        ],
      },
      {
        id: 'da01-07-cumulative', type: 'paragraph', exampleFrameId: 'da01-example-cumulative', derivationId: 'da01-07-calculation', parts: [
          { type: 'text', text: "小さい階級からここまでの度数を足した値を" },
          { type: 'term', text: "累積度数" },
          { type: 'text', text: "といいます。クラスAでは25分未満の累積度数は10人です。" },
        ],
      },
      {
        id: "da01-07-total-intro", type: "paragraph", exampleFrameId: "da01-example-cumulative", derivationId: "da01-07-calculation",
        parts: [
          { type: "text", text: "割合 " },
          { type: "math", latex: "R" },
          { type: "text", text: " では、10人をクラス全体の人数で割ります。" },
        ],
      },
      {
        id: 'da01-07-rate-fraction', type: 'formula', exampleFrameId: 'da01-example-cumulative',
        derivationId: 'da01-07-calculation', denominatorChoiceId: 'da01-r016-cumulative-total', denominatorLeftLatex: 'R',
        hideAfterItemId: 'da01-r016-cumulative-total', parts: [
          { type: 'math', latex: "10" },
          { type: 'choice', itemId: 'da01-r016-cumulative-total' },
        ],
      },
      {
        id: 'da01-07-rate-explanation', type: 'paragraph', exampleFrameId: 'da01-example-cumulative',
        derivationId: 'da01-07-calculation', parts: [
          { type: 'text', text: "分子の10と分母の12を2で割って約分します。小数を100倍すると、パーセント記号の前の数が求まります。" },
        ],
      },
      {
        id: 'da01-07-rate', type: 'formula', exampleFrameId: 'da01-example-cumulative', derivationId: 'da01-07-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}R&=\\frac{10}{12}\\\\&=\\frac56\\\\&=0.833\\ldots\\\\&=83.333\\ldots\\%\\\\&\\approx83\\%\\end{aligned}" },
        ],
      },
      {
        id: "da01-07-meaning", type: "paragraph", exampleFrameId: "da01-example-cumulative", derivationId: "da01-07-calculation",
        parts: [
          { type: "text", text: "約83%は、" },
          { type: "choice", itemId: "da01-r016-cumulative-meaning" },
          { type: "text", text: "の割合です。" },
        ],
      },
      {
        id: "da01-07-result", type: "paragraph", exampleFrameId: "da01-example-cumulative", derivationId: "da01-07-calculation", parts: [
          { type: "text", text: "答え　25分未満は10人で、全体の約83%です。" },
        ],
      },
      {
        id: "da01-cumulative-rate-definition", type: "paragraph", exampleFrameId: "da01-example-cumulative", derivationId: "da01-07-calculation", parts: [
          { type: "text", text: "累積度数を全体の人数で割った値を" },
          { type: "term", text: "累積相対度数" },
          { type: "text", text: "といいます。" },
        ],
      },
      {
        id: "da01-cumulative-table-reading", type: "paragraph", exampleFrameId: "da01-example-cumulative", derivationId: "da01-07-calculation", parts: [
          { type: "text", text: "累積は各階級の上端未満までです。度数と累積度数の単位は人です。" },
        ],
      },
      { id: 'closing-summary', type: 'marker', kind: 'summary', text: "まとめ" },
      {
        id: 'after-da01-07-2', type: 'paragraph',
        parts: [
          { type: 'text', text: "表やヒストグラムで分布を比べられます。次は、各人の値が分からず階級だけが分かるとき、平均をどう見積もるか考えます。" },
        ],
      },
    ],
    items: [
      {
        id: 'da01-01', label: "15分を入れる区間",
        prompt: "15分は【　】に入ります。",
        answer: "15分以上20分未満", answerType: 'text',
        purpose: 'concept-formation', scaffoldLevel: 'light',
        choices: [
          "10分以上15分未満",
          "15分以上20分未満",
          "両方の区間",
          "どちらの区間にも入らない",
        ],
        wrongChoiceHints: {
          "10分以上15分未満": "「未満」は、端の値を含むでしょうか。",
          "両方の区間": "15を二重に数えないために、それぞれの端の言葉を見比べましょう。",
          "どちらの区間にも入らない": "15が下端にある区間にも注目しましょう。",
        },
        hints: ["ちょうど下端なら『以上』の条件を、ちょうど上端なら『未満』の条件を、一つずつ確かめましょう"],
      },
      {
        id: "da01-r062-count-boundary", label: "条件に合わない境界",
        prompt: "条件に合わない境界は【　】です。", answer: "25分", answerType: "text",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["20分","25分"],
        wrongChoiceHints: {
          "20分": "上端に付くのは「以上」と「未満」のどちらですか？",
        },
        hints: ["上端に付くのは「以上」と「未満」のどちらですか？"],
      },
      {
        id: 'da01-02', label: "同じ時間の人も含めて数える",
        prompt: "20分以上25分未満の階級には【　】人います。",
        answer: "5", answerType: 'number',
        purpose: 'concept-formation', scaffoldLevel: 'light',
        choices: [
          "4",
          "5",
          "6",
          "3",
        ],
        wrongChoiceHints: {
          "4": "同じ時間が2回出てきたとき、何人分の記録か考えましょう。",
          "6": "上端に等しい値を含めて数えていないか見直しましょう。",
          "3": "下端に等しい値も条件に当てはまるか確かめましょう。",
        },
        hints: ["一覧を左から順に見て、20以上か、25未満かを別々に確かめましょう"],
      },
      {
        id: 'da01-03', label: "表の一行を長方形へ移す",
        prompt: "20分以上25分未満の階級を表す長方形は【　】です。",
        answer: "20分から25分までを覆い、高さは5人", answerType: 'text',
        purpose: 'representation-link', scaffoldLevel: 'light',
        choices: [
          "20分から25分までを覆い、高さは5人",
          "20分から25分までを覆い、高さは3人",
          "15分から20分までを覆い、高さは5人",
          "22分から23分までを覆い、高さは5人",
        ],
        wrongChoiceHints: {
          "20分から25分までを覆い、高さは3人": "階級と同じ行の度数を読みましょう。",
          "15分から20分までを覆い、高さは5人": "横軸で20分と25分の目盛りを探しましょう。",
          "22分から23分までを覆い、高さは5人": "横の長さは、代表する一点の近くだけを使うのでしょうか。",
        },
        hints: ["すでに描いた1本で、横の両端と縦の高さが表のどこに対応するかをたどりましょう"],
      },
      {
        id: 'da01-04', label: "棒の高さと個々の記録を区別する",
        prompt: "このヒストグラムについて、図だけから言えることは【　】です。",
        answer: "20分以上25分未満の階級が最も多い", answerType: 'text',
        purpose: 'graph-reading', scaffoldLevel: 'light',
        choices: [
          "20分以上25分未満の階級が最も多い",
          "20分ちょうどの人が5人いる",
          "20分以上25分未満の人が全員の半分以上いる",
          "25分ちょうどの人はいない",
        ],
        wrongChoiceHints: {
          "20分ちょうどの人が5人いる": "一つの棒が表す横の範囲を見ましょう。",
          "20分以上25分未満の人が全員の半分以上いる": "高さと、全体に対する割合を区別しましょう。",
          "25分ちょうどの人はいない": "端の値と同じ階級に入る他の値は、図で見分けられるでしょうか。",
        },
        hints: ["各棒は区間全体です。割合を判断するときは、全体の人数を棒の高さの合計で確かめましょう"],
      },
      {
        id: 'da01-r004-b-first', label: "別のクラスで最初の棒の度数を読む",
        prompt: "クラスBの15分以上20分未満は、【　】人です。",
        answer: "3", answerType: 'number',
        purpose: 'graph-reading', scaffoldLevel: 'light',
        choices: ["2", "3", "4", "1"],
        wrongChoiceHints: {
          "2": "その棒の左端は何分ですか。15分から始まる棒に戻りましょう。",
          "4": "その棒の左端を見て、20分から始まる棒と区別しましょう。",
          "1": "横軸で15分と20分を探し、その間の棒に注目しましょう。",
        },
        hints: ["横軸で15分と20分を探し、その間の棒の上端を縦軸の目盛りで読もう。"],
      },
      {
        id: 'da01-r004-b-second', label: "別のクラスで隣の棒の度数を読む",
        prompt: "クラスBの20分以上25分未満は、【　】人です。",
        answer: "4", answerType: 'number',
        purpose: 'graph-reading', scaffoldLevel: 'light',
        choices: ["2", "3", "4", "1"],
        wrongChoiceHints: {
          "2": "横軸で20分と25分を探し、その間の棒に注目しましょう。",
          "3": "先ほど読んだ棒の右隣で、20分から始まる棒を見ましょう。",
          "1": "25分は範囲に入りません。左端が20分の棒に戻りましょう。",
        },
        hints: ["20分から25分までの棒を見よう。"],
      },
      {
        id: 'da01-r004-b-sum', label: "別のクラスの該当人数を求める",
        prompt: "二つの階級の人数を足します。3＋4＝【　】",
        answer: "7", answerType: 'number',
        purpose: 'representation-link', scaffoldLevel: 'light',
        choices: ["3", "4", "7", "8"],
        wrongChoiceHints: {
          "3": "それは一つ目の人数です。二つ目の人数を加えましょう。",
          "4": "それは二つ目の人数です。一つ目の人数も加えましょう。",
          "8": "25分以上の棒を足さず、式の二つの人数を足しましょう。",
        },
        hints: ["二本の棒から読んだ人数を足そう。25分以上の棒は含めない。"],
      },
      {
        id: 'da01-r004-b-total', label: "別のクラス全体の人数を選ぶ",
        prompt: "別のクラスで調べた全体の人数を分母に入れましょう。",
        answer: "10", answerType: 'number',
        purpose: 'relation-selection', scaffoldLevel: 'light',
        choices: ["7", "10", "12", "4"],
        wrongChoiceHints: {
          "7": "それは条件に当てはまる人数です。分母には、調べた全員の人数を入れます。",
          "12": "どちらのクラスか、枠の問題文を見直しましょう。",
          "4": "それは一つの階級の人数です。ここでは別のクラスの全員を数えます。",
        },
        hints: ["問題文の「別のクラスの何人を調べたか」を確かめよう。"],
      },
      {
        id: 'da01-05', label: "複数の階級を合わせて割合を読む",
        prompt: "15分以上25分未満の人は全体の【　】です。",
        answer: "7割", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "3割",
          "4割",
          "7割",
          "8割",
        ],
        wrongChoiceHints: {
          "3割": "二つの階級を合わせて求めた小数を、もう一度見ましょう。",
          "4割": "直前の0.7は二つの階級を合わせた割合です。1割が0.1であることを使いましょう。",
          "8割": "直前の0.7の小数第一位と、選んだ割の数を見比べましょう。",
        },
        hints: ["1割は0.1。0.7には0.1がいくつあるか考えよう。"],
      },
      {
        id: 'da01-r004-a-first', label: "最初のクラスで表の一つ目の度数を読む",
        prompt: "クラスAの度数分布表で、15分以上20分未満は【　】人です。",
        answer: "3", answerType: 'number',
        purpose: 'representation-link', scaffoldLevel: 'light',
        choices: ["2", "3", "5", "12"],
        wrongChoiceHints: {
          "2": "度数欄から左へ戻り、その行の階級が15分から始まるか確かめましょう。",
          "5": "15分から始まる行と、20分から始まる行を区別しましょう。",
          "12": "合計の行ではなく、15分から始まる階級の行を見ましょう。",
        },
        hints: ["階級の名前が一致する行を、右の度数欄までたどろう。"],
      },
      {
        id: 'da01-r004-a-second', label: "最初のクラスで表の二つ目の度数を読む",
        prompt: "クラスAの20分以上25分未満は【　】人です。",
        answer: "5", answerType: 'number',
        purpose: 'representation-link', scaffoldLevel: 'light',
        choices: ["2", "3", "5", "12"],
        wrongChoiceHints: {
          "2": "20分から始まる階級に注目し、その行の度数を読みましょう。",
          "3": "先ほどの行の一つ下に移りましょう。",
          "12": "合計の行ではなく、20分から始まる階級の行を見ましょう。",
        },
        hints: ["20分から始まる階級の行を探そう。"],
      },
      {
        id: 'da01-r004-a-sum', label: "最初のクラスの該当人数を求める",
        prompt: "表から読んだ二つの人数を足します。3＋5＝【　】",
        answer: "8", answerType: 'number',
        purpose: 'representation-link', scaffoldLevel: 'light',
        choices: ["3", "5", "8", "10"],
        wrongChoiceHints: {
          "3": "それは一つ目の行の人数です。もう一つの行も含めましょう。",
          "5": "それは二つ目の行の人数です。一つ目の行も含めましょう。",
          "10": "15分未満の行は対象外です。選んだ二つの行だけを足しましょう。",
        },
        hints: ["15分未満の行は含めず、選んだ二つの行だけを足そう。"],
      },
      {
        id: 'da01-06', label: "比べる相手に合わせて分母を選ぶ",
        prompt: "最初のクラスで、15分以上25分未満の人の割合を表す式は【　】です。",
        answer: "(3+5)/12", answerType: 'formula',
        purpose: 'relation-selection', scaffoldLevel: 'light',
        choices: [
          "(3+5)/10",
          "(3+5)/12",
          "5/12",
          "12/(3+5)",
        ],
        wrongChoiceHints: {
          "(3+5)/10": "比べたいのはどちらのクラスの割合ですか。",
          "5/12": "度数分布表で、15分以上25分未満に入る二つの行を確かめましょう。",
          "12/(3+5)": "求めるのが「全体に対する一部分」か確かめましょう。",
        },
        hints: ["分子には条件に当てはまる人数、分母にはそのクラスで調べた人数を入れます"],
      },
      {
        id: "da01-r062-compare-class", label: "クラス間で割合を比べる",
        prompt: "割合が大きいのは【　】です。", answer: "Bの方が大きい", answerType: "text",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["Aの方が大きい","Bの方が大きい","AとBで等しい"],
        wrongChoiceHints: {
          "Aの方が大きい": "分母が同じ30になったら、分子を比べます。",
          "AとBで等しい": "分母が同じ30になったら、分子を比べます。",
        },
        hints: ["分母が同じ30になったら、分子を比べます。"],
      },
      {
        id: "da01-r062-cumulative-start", label: "累積を始める階級",
        prompt: "表では【　】の階級から数え始めます。", answer: "10分以上", answerType: "text",
        purpose: "relation-selection", scaffoldLevel: "light",
        choices: ["10分以上","15分以上","20分以上"],
        wrongChoiceHints: {
          "15分以上": "25分未満には15分より短い時間も入ります。",
          "20分以上": "25分未満には15分より短い時間も入ります。",
        },
        hints: ["25分未満には15分より短い時間も入ります。"],
      },
      {
        id: 'da01-07', label: "小さい階級から数を積み上げる",
        prompt: "クラスAで25分未満の人数を表す式は【　】です。",
        answer: "2+3+5", answerType: 'formula',
        purpose: 'representation-link', scaffoldLevel: 'light',
        choices: [
          "3+5",
          "2+3",
          "2+3+5",
          "2+3+5+2",
        ],
        wrongChoiceHints: {
          "3+5": "15分より短い人も条件に入るか考えましょう。",
          "2+3": "20分以上25分未満の人も条件に入るか考えましょう。",
          "2+3+5+2": "25分を下端とする階級の人も入るか確かめましょう。",
        },
        hints: ["最も短い時間の階級から順に、上端が25分の階級までたどりましょう"],
      },
      {
        id: 'da01-r016-cumulative-total', label: "累積相対度数の分母を選ぶ",
        prompt: "クラスAで25分未満の10人は、調べた何人に対する人数ですか。",
        answer: "12", answerType: 'number', purpose: 'relation-selection', scaffoldLevel: 'light',
        choices: ["10", "12", "5", "7"],
        wrongChoiceHints: {
          "10": "10人は25分未満の人数です。分母にはクラスAの全員を入れます。",
          "5": "5人は一つの階級の人数です。クラスAの表の合計を見ましょう。",
          "7": "7人は別のクラスBで前に求めた人数です。クラスAの全体を見ましょう。",
        },
        hints: ["クラスAの度数分布表の合計を読み、分母に入れましょう。"],
      },
      {
        id: 'da01-r016-cumulative-meaning', label: "累積相対度数の意味を読む",
        prompt: "約83%は何の割合ですか。",
        answer: "クラスA全体のうち25分未満の人", answerType: 'text', purpose: 'representation-link', scaffoldLevel: 'light',
        choices: [
          "クラスA全体のうち25分未満の人",
          "クラスA全体のうち20分以上25分未満の人",
          "クラスA全体のうち25分以上の人",
          "クラスB全体のうち15分以上25分未満の人",
        ],
        wrongChoiceHints: {
          "クラスA全体のうち20分以上25分未満の人": "分子の10人を求めるとき、一つの階級だけを足したでしょうか。",
          "クラスA全体のうち25分以上の人": "分子を作るときに、25分以上の階級を入れたか確かめましょう。",
          "クラスB全体のうち15分以上25分未満の人": "分母の12人はどちらのクラスですか。足した範囲の下端も確かめましょう。",
        },
        hints: ["足した階級はどこからどこまでですか。分母に使った人数は、どちらのクラスの合計でしたか。"],
      },
    ],
  }],
}

export const [mathDataAnalysisDa01Unit] = validateTextbookUnits([rawDa01Unit])
