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
          { type: 'text', text: "3人の得点は2、4、aです。a＞4で、得点の分散は" },
          { type: 'math', latex: "\\frac{8}{3}" },
          { type: 'text', text: "です。分散から未知の得点を探します。" },
        ],
      },
      {
        id: 'ask-da09-01', type: 'paragraph', parts: [
          { type: 'text', text: "得点が2、4、aで、分散が" },
          { type: 'math', latex: "\\frac{8}{3}" },
          { type: 'text', text: "になる式はどれですか？" },
          { type: 'choice', itemId: 'da09-01' },
        ],
      },
      {
        id: 'explain-da09-01', type: 'paragraph', derivationId: 'da09-01-calculation', parts: [
          { type: 'text', text: "分散は、二乗の平均から平均の二乗を引いた値です。先に定数部分をまとめ、平均の二乗の分母を9にします。" },
        ],
      },
      {
        id: 'equation-steps', type: 'formula', derivationId: 'da09-01-calculation', parts: [
          { type: 'math', latex: "\\small \\frac{20+a^2}{3}-\\frac{(6+a)^2}{9}=\\frac83" },
        ],
      },
      {
        id: 'da09-01-clear-denominators', type: 'paragraph', derivationId: 'da09-01-calculation', parts: [
          { type: 'text', text: "両辺を9倍して、分母を払います。" },
        ],
      },
      {
        id: 'da09-01-cleared', type: 'formula', derivationId: 'da09-01-calculation', parts: [
          { type: 'math', latex: "3(20+a^2)-(6+a)^2=24" },
        ],
      },
      {
        id: 'da09-01-expand', type: 'paragraph', derivationId: 'da09-01-calculation', parts: [
          { type: 'text', text: "かっこを展開します。右のかっこの前にあるマイナスも残します。" },
        ],
      },
      {
        id: 'da09-01-expanded', type: 'formula', derivationId: 'da09-01-calculation', parts: [
          { type: 'math', latex: "\\small \\begin{aligned}&(60+3a^2)\\\\&\\quad -(36+12a+a^2)=24\\end{aligned}" },
        ],
      },
      {
        id: 'da09-01-collect', type: 'paragraph', derivationId: 'da09-01-calculation', parts: [
          { type: 'text', text: "同類項をまとめ、両辺から24を引いてから因数分解します。" },
        ],
      },
      {
        id: 'da09-01-factored', type: 'formula', derivationId: 'da09-01-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}2a^2-12a+24&=24\\\\2a^2-12a&=0\\\\2a(a-6)&=0\\end{aligned}" },
        ],
      },
      {
        id: 'da09-01-roots', type: 'paragraph', derivationId: 'da09-01-calculation', parts: [
          { type: 'text', text: "積が0になるには、2aかa−6のどちらかが0です。方程式の候補は0と6になります。" },
        ],
      },
      {
        id: 'ask-da09-02', type: 'paragraph', parts: [
          { type: 'text', text: "式を満たす候補は0と6です。最初の条件も満たす得点はどれですか？" },
          { type: 'choice', itemId: 'da09-02' },
        ],
      },
      {
        id: 'explain-da09-02', type: 'paragraph', derivationId: 'da09-02-calculation', parts: [
          { type: 'text', text: "6は4より大きいので、候補のうち6を使って元の条件を確かめます。三人の得点2、4、6の平均を求めます。" },
        ],
      },
      {
        id: 'da09-02-mean', type: 'formula', derivationId: 'da09-02-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{2+4+6}{3}\\\\&=\\frac{12}{3}\\\\&=4\\end{aligned}" },
        ],
      },
      {
        id: 'da09-02-variance-intro', type: 'paragraph', derivationId: 'da09-02-calculation', parts: [
          { type: 'text', text: "平均4を各得点から引くと偏差は−2、0、2。二乗して足し、3で割ります。" },
        ],
      },
      {
        id: 'da09-02-variance', type: 'formula', derivationId: 'da09-02-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{(-2)^2+0^2+2^2}{3}\\\\&=\\frac{4+0+4}{3}\\\\&=\\frac83\\end{aligned}" },
        ],
      },
      {
        id: 'da09-02-result', type: 'paragraph', derivationId: 'da09-02-calculation', parts: [
          { type: 'text', text: "元の分散" },
          { type: 'math', latex: "\\frac{8}{3}" },
          { type: 'text', text: "と一致するので、求める得点は6です。" },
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
        id: 'explain-da09-03', type: 'paragraph', derivationId: 'da09-03-calculation', parts: [
          { type: 'text', text: "xの平均は2です。2倍して5を足した後の平均を求め、その平均を新しいxから引きます。" },
        ],
      },
      {
        id: 'da09-03-mean', type: 'formula', derivationId: 'da09-03-calculation', parts: [
          { type: 'math', latex: "2\\cdot2+5=9" },
        ],
      },
      {
        id: 'da09-03-deviation', type: 'formula', derivationId: 'da09-03-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&(2x+5)-9\\\\&=2x-4\\\\&=2(x-2)\\end{aligned}" },
        ],
      },
      {
        id: 'da09-03-dispersion', type: 'paragraph', derivationId: 'da09-03-calculation', parts: [
          { type: 'text', text: "新しい偏差は元の2倍です。二乗は4倍、yの偏差を掛けた値は2倍です。したがってxの分散は4倍、共分散は2倍、xの標準偏差は2倍です。" },
        ],
      },
      {
        id: 'da09-03-correlation', type: 'formula', derivationId: 'da09-03-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{2s_{xy}}{(2s_x)s_y}\\\\&=\\frac{s_{xy}}{s_xs_y}\\end{aligned}" },
        ],
      },
      {
        id: 'da09-03-result', type: 'paragraph', derivationId: 'da09-03-calculation', parts: [
          { type: 'text', text: "相関係数では分子と分母にある2を約分できるので、元と同じ値です。" },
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
