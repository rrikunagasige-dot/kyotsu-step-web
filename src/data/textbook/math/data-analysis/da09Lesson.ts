import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa09Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da09',
  revision: 1,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA09',
    orderInChapter: 9,
    sourcePages: [161, 162],
  },
  title: '第1節の活用と表計算',
  source: {
    type: 'reference',
    label: '啓林館版 深進数学Ⅰ 第5章 第1節の活用・表計算',
    rightsNote: '準拠ガイド p.185–188 を参照。事例、本文、設問、図表は新規制作。',
  },
  objectives: [
    '分散の式から求めた候補を、もとの条件と分散で確かめる',
    '一方の変量を換えたときの分散、共分散、相関係数を区別する',
    '表の二つの値を一組として扱い、並べ替えても対応を保つ',
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'variance-check',
        src: '/assets/math/textbook/data-analysis/da09/variance-check.svg',
        alt: "得点2、4、6。平均4からの偏差は−2、0、2、二乗は4、0、4。二乗の平均は8/3。",
        overlays: [],
      },
      {
        id: 'linear-transform',
        src: '/assets/math/textbook/data-analysis/da09/linear-transform.svg',
        alt: "(1,1)、(2,3)、(3,2)は、xを2x＋5にすると(7,1)、(9,3)、(11,2)。xの分散は2/3から8/3、共分散は1/3から2/3、相関係数はどちらも1/2。",
        overlays: [],
      },
      {
        id: 'rows-before',
        src: '/assets/math/textbook/data-analysis/da09/rows-before.svg',
        alt: "もとの表は行Aが(3,8)、行Bが(1,4)、行Cが(2,6)。",
        overlays: [],
      },
      {
        id: 'rows-sorted',
        src: '/assets/math/textbook/data-analysis/da09/rows-sorted.svg',
        alt: "xが小さい順に行全体を並べるとB(1,4)、C(2,6)、A(3,8)。x列だけを並べるとA(1,8)、B(2,4)、C(3,6)になり、組が変わる。",
        overlays: [],
      },
    ],
    readingFlow: [
      { id: 'recover-score', type: 'heading', text: "分散から一つの得点を求める" },
      {
        id: 'score-start', type: 'paragraph', parts: [
          { type: 'text', text: "3人の得点は2、4、aです。a＞4で、得点の分散は8/3です。分散から未知の得点を探します。" },
        ],
      },
      {
        id: 'ask-da09-01', type: 'paragraph', parts: [
          { type: 'text', text: "得点が2、4、aで、分散が8/3になる式はどれですか？" },
          { type: 'choice', itemId: 'da09-01' },
        ],
      },
      {
        id: 'explain-da09-01', type: 'paragraph', parts: [
          { type: 'text', text: "分散は『二乗の平均−平均の二乗』です。両辺を9倍すると3(20＋a²)−(6＋a)²＝24。整理すると2a(a−6)＝0です。" },
        ],
      },
      { id: 'equation-steps', type: 'formula', parts: [{ type: 'math', latex: "\\begin{aligned}3(20+a^2)-(6+a)^2&=24\\\\2a^2-12a&=0\\\\2a(a-6)&=0\\end{aligned}" }] },
      {
        id: 'ask-da09-02', type: 'paragraph', parts: [
          { type: 'text', text: "式を満たす候補は0と6です。最初の条件も満たす得点はどれですか？" },
          { type: 'choice', itemId: 'da09-02' },
        ],
      },
      {
        id: 'explain-da09-02', type: 'paragraph', parts: [
          { type: 'text', text: "6を使うと平均は4、偏差は−2、0、2です。偏差の二乗を平均すると(4＋0＋4)/3＝8/3になります。" },
        ],
      },
      { id: 'variance-check', type: 'figure', figureId: 'variance-check' },
      { id: 'transform', type: 'heading', text: "片方の変量を換える" },
      {
        id: 'transform-start', type: 'paragraph', parts: [
          { type: 'text', text: "横の値xを2倍して5を足します。同じ行にあるyはそのまま使います。" },
        ],
      },
      {
        id: 'ask-da09-03', type: 'paragraph', parts: [
          { type: 'text', text: "元の3組(1,1)、(2,3)、(3,2)のxを2x＋5に換えます。xの分散・共分散・相関係数はどう変わりますか？" },
          { type: 'choice', itemId: 'da09-03' },
        ],
      },
      {
        id: 'explain-da09-03', type: 'paragraph', parts: [
          { type: 'text', text: "xの偏差が2倍なので二乗は4倍。yの偏差は同じなので、偏差の積は2倍です。xの標準偏差も2倍になり、相関係数の分子と分母が同じ倍率で変わります。" },
        ],
      },
      { id: 'linear-transform', type: 'figure', figureId: 'linear-transform' },
      { id: 'spreadsheet', type: 'heading', text: "同じ行を一組として扱う" },
      {
        id: 'spreadsheet-start', type: 'paragraph', parts: [
          { type: 'text', text: "表で一行が一つの観測を表します。元の行A・B・Cには、それぞれxとyが記録されています。" },
        ],
      },
      { id: 'rows-before', type: 'figure', figureId: 'rows-before' },
      {
        id: 'ask-da09-04', type: 'paragraph', parts: [
          { type: 'text', text: "表でxを大きさ順に並べ替えながら、もとの組を保つにはどうしますか？" },
          { type: 'choice', itemId: 'da09-04' },
        ],
      },
      {
        id: 'explain-da09-04', type: 'paragraph', parts: [
          { type: 'text', text: "行をまとめて並べ替えると、同じxとyの組が保たれます。その組に対して相関係数を使います。" },
        ],
      },
      { id: 'rows-sorted', type: 'figure', figureId: 'rows-sorted' },
      { id: 'spreadsheet-reference', type: 'heading', text: "表計算の参考" },
      {
        id: 'spreadsheet-columns', type: 'paragraph', parts: [
          { type: 'text', text: "xがB2:B4、yがC2:C4に入っているとします。xの平均は AVERAGE(B2:B4)、分散は VAR.P(B2:B4)、標準偏差は STDEV.P(B2:B4) で求めます。" },
        ],
      },
      {
        id: 'spreadsheet-correlation', type: 'paragraph', parts: [
          { type: 'text', text: "相関係数は CORREL(B2:B4,C2:C4) で求めます。xとyの範囲は、同じ観測が同じ行になるように指定します。" },
        ],
      },
    ],
    items: [
      {
        id: 'da09-01', label: "分散を表す式を選ぶ",
        prompt: "得点が2、4、aで、分散が8/3になる式はどれですか？", answer: "(2²＋4²＋a²)/3−((2＋4＋a)/3)²＝8/3", answerType: 'text',
        purpose: 'relation-selection', scaffoldLevel: 'medium',
        choices: [
          "(2²＋4²＋a²)/3−((2＋4＋a)/3)²＝8/3",
          "(2²＋4²＋a²)/3＝8/3",
          "((2＋4＋a)/3)²＝8/3",
        ],
        wrongChoiceHints: {
          "(2²＋4²＋a²)/3＝8/3": "各得点を二乗した後、平均の二乗も使います。",
          "((2＋4＋a)/3)²＝8/3": "この式が表すのは得点の平均の二乗です。",
        },
        hints: ["得点の二乗の平均から、得点の平均の二乗を引きましょう。"],
      },
      {
        id: 'da09-02', label: "候補をもとの条件で確かめる",
        prompt: "式を満たす候補は0と6です。最初の条件も満たす得点はどれですか？", answer: "6", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'medium',
        choices: [
          "6",
          "0",
          "0と6の両方",
        ],
        wrongChoiceHints: {
          "0": "最初のa＞4に代入してみましょう。",
          "0と6の両方": "式と最初の条件を別々に確かめましょう。",
        },
        hints: ["方程式を満たす候補から、4より大きいものを選びます。"],
      },
      {
        id: 'da09-03', label: "変換後の分散・共分散・相関係数を比べる",
        prompt: "元の3組(1,1)、(2,3)、(3,2)のxを2x＋5に換えます。xの分散・共分散・相関係数はどう変わりますか？", answer: "xの分散は4倍、共分散は2倍、相関係数は同じ", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "xの分散は4倍、共分散は2倍、相関係数は同じ",
          "xの分散も共分散も2倍、相関係数は同じ",
          "xの分散は4倍、共分散も4倍、相関係数は同じ",
          "xの分散は4倍、共分散は2倍、相関係数も2倍",
        ],
        wrongChoiceHints: {
          "xの分散も共分散も2倍、相関係数は同じ": "xの分散では偏差を二乗します。",
          "xの分散は4倍、共分散も4倍、相関係数は同じ": "yの偏差には何倍を掛けていますか。",
          "xの分散は4倍、共分散は2倍、相関係数も2倍": "相関係数の分母にあるxの標準偏差も変わります。",
        },
        hints: ["xの偏差が2倍になることを、分散、共分散、係数の式に一つずつ入れましょう。"],
      },
      {
        id: 'da09-04', label: "組を保つ並べ替えを選ぶ",
        prompt: "表でxを大きさ順に並べ替えながら、もとの組を保つにはどうしますか？", answer: "行全体を選び、xを基準に行ごと並べ替える", answerType: 'text',
        purpose: 'transfer', scaffoldLevel: 'light',
        choices: [
          "行全体を選び、xを基準に行ごと並べ替える",
          "x列だけを並べ替える",
          "x列とy列をそれぞれ並べ替える",
          "並べ替えた後で相関係数を元の値に書き換える",
        ],
        wrongChoiceHints: {
          "x列だけを並べ替える": "xが別の行のyと組になる場合を考えましょう。",
          "x列とy列をそれぞれ並べ替える": "二列を別々に動かすと、同じ組はどうなるでしょうか。",
          "並べ替えた後で相関係数を元の値に書き換える": "計算結果より先に、生徒や観測ごとの対応を保つ必要があります。",
        },
        hints: ["一つの観測のxとyを同じ行のまま動かします。"],
      },
    ],
  }],
}

export const [mathDataAnalysisDa09Unit] = validateTextbookUnits([rawDa09Unit])
