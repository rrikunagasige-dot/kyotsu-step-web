import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa05Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da05',
  revision: 2,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA05',
    orderInChapter: 5,
    sourcePages: [152],
  },
  title: 'データの相関と散布図',
  source: {
    type: 'reference',
    label: '啓林館版 深進数学Ⅰ 第5章 第1節 データの相関と散布図',
    rightsNote: '準拠ガイド p.179–180 の対応範囲を参照。本文・設問・図表は新規制作。',
  },
  objectives: [
    '同じ行の二つの測定値を一つの点にする',
    '散布図から向きと直線への集まり方を読む',
    '組を変えると図も変わることを説明する',
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'original-table',
        src: '/assets/math/textbook/data-analysis/da05/original-table.svg',
        alt: "貝殻の長さと幅の表。単位はミリメートルです。Aは長さ20、幅7。Bは長さ30、幅11。Cは長さ40、幅9。Dは長さ50、幅14。Eは長さ60、幅15です。",
        overlays: [],
      },
      {
        id: 'original-scatter',
        src: '/assets/math/textbook/data-analysis/da05/empty-scatter.svg',
        alt: "横軸は貝殻の長さ（mm）で0から60、縦軸は幅（mm）で0から20です。",
        answerLayers: {
          width: 408, height: 212,
          images: [
            { id: 'plot-point-b', src: '/assets/math/textbook/data-analysis/da05/plot-point-b.svg',
              alt: "貝殻Bの点は（30,11）です。", afterItemIds: ['da05-01'] },
            { id: 'plot-remaining-points', src: '/assets/math/textbook/data-analysis/da05/plot-remaining-points.svg',
              alt: "A（20,7）、C（40,9）、D（50,14）、E（60,15）の点です。", afterItemIds: ['da05-01', 'da05-02'] },
          ],
        },
        overlays: [],
      },
      {
        id: 'original-scatter-recap',
        src: '/assets/math/textbook/data-analysis/da05/original-scatter.svg',
        alt: "横軸は長さmm、縦軸は幅mm。5点は(20,7)、(30,11)、(40,9)、(50,14)、(60,15)。",
        overlays: [],
      },
      {
        id: 'reordered-table',
        src: '/assets/math/textbook/data-analysis/da05/reordered-table.svg',
        alt: "幅の列だけを大きい順にした表。長さは20、30、40、50、60mm、対応する列の幅は15、14、11、9、7mm。",
        overlays: [],
      },
      {
        id: 'reordered-reference-table',
        src: '/assets/math/textbook/data-analysis/da05/original-table.svg',
        alt: "元の貝殻の長さと幅の表。Aは長さ20、幅7。Bは長さ30、幅11。Cは長さ40、幅9。Dは長さ50、幅14。Eは長さ60、幅15。単位はミリメートル。",
        overlays: [],
      },
      {
        id: 'reordered-scatter',
        src: '/assets/math/textbook/data-analysis/da05/reordered-scatter.svg',
        alt: "幅の列だけを並べ替えた表から作成。横軸は長さmm、縦軸は幅mm。点は(20,15)、(30,14)、(40,11)、(50,9)、(60,7)。",
        overlays: [],
      },
      {
        id: 'strength-before',
        src: '/assets/math/textbook/data-analysis/da05/strength-before.svg',
        alt: "図Aと図Bは同じ目盛り。長さは両方とも20、30、40、50、60mm。幅は図Aが6、8、10、12、14mm、図Bが9、13、8、14、11mm。",
        answerLayers: {
          width: 408, height: 424,
          images: [{
            id: 'plot-strength-guide',
            src: '/assets/math/textbook/data-analysis/da05/plot-strength-guide.svg',
            alt: "図Aの5点は右上がりの補助線に沿い、図Bの点は補助線の周りに広く散らばる。",
            afterItemIds: ['da05-06'],
          }],
        },
        overlays: [],
      },
      {
        id: 'curved-before',
        src: '/assets/math/textbook/data-analysis/da05/curved-before.svg',
        alt: "長さ20、30、40、50、60mmに対し、幅は14、9、7、9、14mmの散布図。",
        answerLayers: {
          width: 408, height: 232,
          images: [{
            id: 'plot-curved-guide',
            src: '/assets/math/textbook/data-analysis/da05/plot-curved-guide.svg',
            alt: "補助線は長さ20から40mmまでは下がり、40から60mmまでは上がる。",
            afterItemIds: ['da05-07'],
          }],
        },
        overlays: [],
      },
    ],
    readingFlow: [
      { id: 'pair-rows', type: 'heading', text: "表の1行を散布図の1点にする" },
      {
        id: "intro", type: "paragraph", parts: [
          { type: "text", text: "5枚の貝殻A〜Eの長さと幅を測りました。単位はmmです。" },
        ],
      },
      { id: 'original-table', type: 'figure', figureId: 'original-table' },
      {
        id: "da05-pairs-and-axes", type: "paragraph", parts: [
          { type: "text", text: "同じ貝殻の長さと幅を一組にします。散布図の横軸は長さ、縦軸は幅です。" },
        ],
      },
      { id: 'original-scatter', type: 'figure', figureId: 'original-scatter' },
      {
        id: "ask-da05-01", type: "paragraph", parts: [
          { type: "text", text: "表のBの行を見ます。Bの点の座標は" },
          { type: "choice", itemId: "da05-01" },
          { type: "text", text: "です。" },
        ],
      },
      {
        id: 'explain-da05-01', type: 'paragraph', parts: [
          { type: 'text', text: "長さ30 mmを横に、幅11 mmを縦に取ります。" },
        ],
      },
      {
        id: 'ask-da05-02', type: 'paragraph', parts: [
          { type: 'text', text: "Dの行から、長さと幅を読み取ります。点を置く位置は" },
          { type: 'choice', itemId: 'da05-02' },
          { type: 'text', text: "です。" },
        ],
      },
      {
        id: 'explain-da05-02', type: 'paragraph', parts: [
          { type: 'text', text: "A・C・Eも、表の同じ行を一つの点にします。" },
        ],
      },
      {
        id: 'da05-scatter-definition', type: 'paragraph', parts: [
          { type: 'text', text: "組になった値を点で表した図を" },
          { type: 'term', text: "散布図" },
          { type: 'text', text: "といいます。" },
        ],
      },
      {
        id: 'ask-da05-03', type: 'paragraph', parts: [
          { type: 'text', text: "点を左から右へ見ます。点を一つずつ結ぶ必要はありません。全体として、" },
          { type: 'choice', itemId: 'da05-03' },
          { type: 'text', text: "。" },
        ],
      },
      {
        id: "explain-da05-03", type: "paragraph", parts: [
          { type: "text", text: "左寄りには幅7mmの点、右寄りには14mmと15mmの点があります。途中で下がるところもありますが、全体では右上がりです。" },
        ],
      },
      {
        id: "da05-positive-correlation-definition", type: "paragraph", parts: [
          { type: "text", text: "一方が大きいほど、もう一方も大きくなる傾向を" },
          { type: "term", text: "正の相関" },
          { type: "text", text: "といいます。" },
        ],
      },
      { id: 'keep-pairs', type: 'heading', text: "同じ貝殻の組を保つ" },
      {
        id: 'reordered-caption', type: 'paragraph', parts: [
          { type: 'text', text: "二つの表を比べます。最初は同じ貝殻の長さと幅を測った元の表です。" },
        ],
      },
      { id: 'reordered-reference-table', type: 'figure', figureId: 'reordered-reference-table' },
      {
        id: 'reordered-table-intro', type: 'paragraph', parts: [
          { type: 'text', text: "次は長さの列をそのままにして、幅の列だけを大きい順に並べ替えた表です。" },
        ],
      },
      { id: 'reordered-table', type: 'figure', figureId: 'reordered-table' },
      {
        id: 'ask-da05-04', type: 'paragraph', parts: [
          { type: 'text', text: "二つの表で、長さ20mmに対応する幅を比べます。元の貝殻の散布図には、この並べ替えを" },
          { type: 'choice', itemId: 'da05-04' },
          { type: 'text', text: "。" },
        ],
      },
      {
        id: 'explain-da05-04', type: 'paragraph', parts: [
          { type: 'text', text: "元の表では長さ20mmと幅7mmが同じ貝殻です。幅だけを並べ替えると、この二つの記録の組が変わります。" },
        ],
      },
      { id: 'reordered-scatter', type: 'figure', figureId: 'reordered-scatter' },
      {
        id: 'ask-da05-05', type: 'paragraph', parts: [
          { type: 'text', text: "並べ替えた表をそのまま点にしました。左端と右端の点の高さを見ます。点の並びは全体として" },
          { type: 'choice', itemId: 'da05-05' },
          { type: 'text', text: "です。" },
        ],
      },
      {
        id: "explain-da05-05", type: "paragraph", parts: [
          { type: "text", text: "並べ替えた図では、左端の幅が15mm、右端が7mmです。" },
        ],
      },
      {
        id: "da05-negative-correlation-definition", type: "paragraph", parts: [
          { type: "text", text: "一方が大きいほど、もう一方が小さくなる傾向を" },
          { type: "term", text: "負の相関" },
          { type: "text", text: "といいます。元の組を表した図では、右上がりでした。" },
        ],
      },
      { id: 'read-strength', type: 'heading', text: "点の集まり方を比べる" },
      {
        id: 'compare-caption', type: 'paragraph', parts: [
          { type: 'text', text: "目盛りをそろえた二つの図で、点がどちらの直線に近く集まっているかを比べます。" },
        ],
      },
      { id: 'strength-before', type: 'figure', figureId: 'strength-before' },
      {
        id: 'ask-da05-06', type: 'paragraph', parts: [
          { type: 'choice', itemId: 'da05-06' },
        ],
      },
      {
        id: 'explain-da05-06', type: 'paragraph', parts: [
          { type: 'text', text: "図Aの点は一つの右上がりの直線に沿っています。図Bでは中央付近にも直線から離れた点があります。" },
        ],
      },
      {
        id: 'curved-caption', type: 'paragraph', parts: [
          { type: 'text', text: "もう一つの例を見ます。次の図の各点を左からたどり、全体の傾向を考えましょう。" },
        ],
      },
      { id: 'curved-before', type: 'figure', figureId: 'curved-before' },
      {
        id: 'ask-da05-07', type: 'paragraph', parts: [
          { type: 'text', text: "左半分と右半分で、点の高さの変化を比べます。" },
          { type: 'choice', itemId: 'da05-07' },
        ],
      },
      {
        id: 'explain-da05-07', type: 'paragraph', parts: [
          { type: 'text', text: "左半分では幅が小さくなり、右半分では大きくなります。" },
        ],
      },
      {
        id: 'da05-curved-result', type: 'paragraph', parts: [
          { type: 'text', text: "全体を一本の直線で表すのは難しいですが、曲がった関係が見えます。" },
        ],
      },
      { id: 'original-scatter-recap', type: 'figure', figureId: 'original-scatter-recap' },
      {
        id: 'return-to-shells', type: 'paragraph', parts: [
          { type: 'text', text: "長さ20・30・40mmの貝殻を先に見ます。長さ50mmの別の貝殻の幅は、どんな傾向から考えられるでしょうか。" },
        ],
      },
      {
        id: 'ask-da05-08', type: 'paragraph', parts: [
          { type: 'choice', itemId: 'da05-08' },
        ],
      },
      {
        id: "explain-da05-08", type: "paragraph", parts: [
          { type: "text", text: "長さ20・30・40mmの3点は、全体として右上がりです。長さ50mmの貝殻は、幅も大きめと予想できます。" },
        ],
      },
      {
        id: "da05-08-measurement", type: "paragraph", parts: [
          { type: "text", text: "実測したDの幅は14mmです。別の貝殻の幅は、測って確かめます。" },
        ],
      },
      {
        id: 'da05-next-unit', type: 'paragraph', parts: [
          { type: 'text', text: "次の単元では、二つの値の偏差を使って傾向の強さを比べます。" },
        ],
      },
    ],
    items: [
      {
        id: 'da05-01', label: "同じ行の二つの値を点にする",
        prompt: "Bの貝殻に対応する点の座標はどれですか？", answer: "(30,11)", answerType: 'text',
        purpose: 'representation-link', scaffoldLevel: 'strong',
        choices: ["(30,11)", "(11,30)"],
        wrongChoiceHints: {
          "(11,30)": "座標で先に書くのは、どちらの軸の値ですか。",
        },
        hints: ["Bの行の長さを横軸に、幅を縦軸に対応させます。"],
      },
      {
        id: 'da05-02', label: "軸の目盛りから点を置く",
        prompt: "Dの貝殻に対応する点は、横軸と縦軸のどこをたどりますか？", answer: "横の50、縦の14", answerType: 'text',
        purpose: 'representation-link', scaffoldLevel: 'strong',
        choices: ["横の50、縦の14", "横の40、縦の14"],
        wrongChoiceHints: {
          "横の40、縦の14": "幅14のあるDの行で、長さの列を読みます。",
        },
        hints: ["表のDの行を、長さの欄と幅の欄まで横にたどりましょう。どちらの欄を横軸で読むかも確認しましょう。"],
      },
      {
        id: 'da05-03', label: "完成した散布図の向きを読む",
        prompt: "完成した図の点は、全体としてどう並んでいますか？", answer: "右上がりの傾向がある", answerType: 'text',
        purpose: 'graph-reading', scaffoldLevel: 'medium',
        choices: ["右上がりの傾向がある", "右下がりの傾向がある", "すべての点が横一列"],
        wrongChoiceHints: {
          "右下がりの傾向がある": "横軸の値が大きい側で、縦の値はどこに集まりますか。",
          "すべての点が横一列": "幅は同じ値になっていますか。",
        },
        hints: ["横軸の左側と右側で、縦の値の集まりを見比べましょう。"],
      },
      {
        id: 'da05-04', label: "対応する組が変わることを見抜く",
        prompt: "幅の列だけを大きい順に並べ替えました。この表を元の貝殻の散布図に使えますか？", answer: "使えない。同じ貝殻の組が変わる", answerType: 'text',
        purpose: 'concept-formation', scaffoldLevel: 'medium',
        choices: ["使えない。同じ貝殻の組が変わる", "使える。長さと幅の数字が全部残っている", "使える。長さの列を変えていない"],
        wrongChoiceHints: {
          "使える。長さと幅の数字が全部残っている": "元のAの幅と、並べ替えた後にAの長さと同じ行にある幅を見比べます。",
          "使える。長さの列を変えていない": "長さの列だけで点が決まるか、横軸と縦軸の量を見ます。",
        },
        hints: ["一つの点には、同じ貝殻の長さと幅を使います。"],
      },
      {
        id: 'da05-05', label: "並べ替えた点の向きを読む",
        prompt: "並べ替えた表をそのまま点にした図は、全体としてどちら向きですか？", answer: "右下がり", answerType: 'text',
        purpose: 'graph-reading', scaffoldLevel: 'light',
        choices: ["右下がり", "右上がり", "横一列", "縦一列"],
        wrongChoiceHints: {
          "右上がり": "横に進むと、点の高さはどう変わりますか。",
          "横一列": "左端と右端の幅を比べましょう。",
          "縦一列": "すべての貝殻の長さは同じでしたか。",
        },
        hints: ["横軸の20と60に当たる二つの点を比べましょう。"],
      },
      {
        id: 'da05-06', label: "同じ目盛りで直線への集まり方を比べる",
        prompt: "別の2枚の散布図を同じ目盛りで比べます。点が右上がりの直線により近いのはどちらですか？", answer: "図A", answerType: 'text',
        purpose: 'graph-reading', scaffoldLevel: 'light',
        choices: ["図A", "図B", "どちらも同じ", "点の個数が同じなので比べられない"],
        wrongChoiceHints: {
          "図B": "全体の向きに加え、各点が直線からどのくらい離れるか見ましょう。",
          "どちらも同じ": "右上がりでも、点の散らばり方は違います。",
          "点の個数が同じなので比べられない": "点の個数と直線への集まり方を区別しましょう。",
        },
        hints: ["両方の図で左端と右端を結ぶ直線をイメージし、その間にある点を見ましょう。"],
      },
      {
        id: 'da05-07', label: "曲がった関係と直線的な傾向を区別する",
        prompt: "点が下がってから上がる図です。全体の直線的な傾向について、どれが言えますか？", answer: "右上がり・右下がりの直線的な傾向は弱い", answerType: 'text',
        purpose: 'graph-reading', scaffoldLevel: 'light',
        choices: ["右上がり・右下がりの直線的な傾向は弱い", "右上がりが強い", "右下がりが強い", "二つの量には一切関係がない"],
        wrongChoiceHints: {
          "右上がりが強い": "右半分だけでなく左半分も見ましょう。",
          "右下がりが強い": "左半分だけでなく右半分も見ましょう。",
          "二つの量には一切関係がない": "両端が高く、中ほどが低い形は見えますか。",
        },
        hints: ["左半分と右半分を別々にたどった後、全体を見ましょう。"],
      },
      {
        id: 'da05-08', label: "点の全体の傾向と次の観測を区別する",
        prompt: "次に測る長さ50mmの貝殻の幅は、長さ20、30、40mmの3枚と比べてどうなると予想できますか？", answer: "大きめの幅が見込まれるが、一つの値には決められない", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: ["大きめの幅が見込まれるが、一つの値には決められない", "必ず14mm", "必ず同じ長さと幅になる", "長いほど必ず幅が狭い"],
        wrongChoiceHints: {
          "必ず14mm": "Dの一つの記録から、次の貝殻の幅も同じと決まりますか。",
          "必ず同じ長さと幅になる": "横軸と縦軸が同じ単位でも、数字が等しいとは限りません。",
          "長いほど必ず幅が狭い": "元の点の向きを確かめましょう。",
        },
        hints: ["点の全体の傾向と、新しい一つの測定値を分けましょう。"],
      },
    ],
  }],
}

export const [mathDataAnalysisDa05Unit] = validateTextbookUnits([rawDa05Unit])
