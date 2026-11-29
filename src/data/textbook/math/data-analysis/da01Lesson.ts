import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawDa01Unit = {
  schemaVersion: '1.1' as const,
  unitId: 'math-data-analysis-da01',
  revision: 1,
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
        id: 'table-a-empty',
        src: '/assets/math/textbook/data-analysis/da01/table-a-empty.svg',
        alt: "通学時間と度数の表。時間の階級は10分以上15分未満、15分以上20分未満、20分以上25分未満、25分以上30分未満。度数欄は空欄。",
        overlays: [],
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
        alt: "横軸は通学時間、縦軸は人数。10分以上15分未満の階級だけ、高さ2人の長方形が描かれている。",
        overlays: [],
      },
      {
        id: 'histogram-a-complete',
        src: '/assets/math/textbook/data-analysis/da01/histogram-a-complete.svg',
        alt: "最初のクラスのヒストグラム。10分以上15分未満は2人、15分以上20分未満は3人、20分以上25分未満は5人、25分以上30分未満は2人。",
        overlays: [],
      },
      {
        id: 'histogram-b',
        src: '/assets/math/textbook/data-analysis/da01/histogram-b.svg',
        alt: "別のクラスのヒストグラム。10分以上15分未満は2人、15分以上20分未満は3人、20分以上25分未満は4人、25分以上30分未満は1人。",
        overlays: [],
      },
      {
        id: 'histogram-b-highlighted',
        src: '/assets/math/textbook/data-analysis/da01/histogram-b-highlighted.svg',
        alt: "別のクラスのヒストグラム。15分以上20分未満の3人と20分以上25分未満の4人の棒を強調している。",
        overlays: [],
      },
      {
        id: 'table-a-cumulative',
        src: '/assets/math/textbook/data-analysis/da01/table-a-cumulative.svg',
        alt: "最初のクラスの累積度数表。上端15、20、25、30分まで順に、度数は2、3、5、2人、累積度数は2、5、10、12人、累積相対度数は12分の2、12分の5、12分の10、1。",
        overlays: [],
      },
    ],
    readingFlow: [
      { id: 'classify', type: 'heading', text: "何分台に集まっているか" },
      { id: 'opening-example', type: 'marker', kind: 'example', text: "導入例" },
      {
        id: 'opening', type: 'paragraph',
        parts: [
          { type: 'text', text: "あるクラスの12人に、学校まで何分かかったかを聞きました。通学時間は、分で表すと次のとおりです。どの時間帯に人数が集まっているか、確かめましょう。" },
        ],
      },
      {
        id: 'observations', type: 'paragraph', hideAfterItemId: 'da01-03',
        parts: [
          { type: 'text', text: "20、15、28、12、22、16、24、14、20、25、21、19（分）" },
        ],
      },
      {
        id: 'intervals', type: 'paragraph',
        parts: [
          { type: 'text', text: "5分ごとに区切って数えます。区切りは「10分以上15分未満」「15分以上20分未満」「20分以上25分未満」「25分以上30分未満」です。" },
        ],
      },
      { id: 'empty-table', type: 'figure', figureId: 'table-a-empty', hideAfterItemId: 'da01-02' },
      {
        id: 'ask-da01-01', type: 'paragraph', parts: [
          { type: 'text', text: "15分は" },
          { type: 'choice', itemId: 'da01-01' },
          { type: 'text', text: "に入ります。" },
        ],
      },
      {
        id: 'after-da01-01-1', type: 'paragraph',
        parts: [
          { type: 'text', text: "「未満」はその数を含まず、「以上」はその数を含みます。15分は2つ目の区間だけに入ります。このようにデータを分ける一つひとつの区間を" },
          { type: 'term', text: "階級" },
          { type: 'text', text: "といいます。" },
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
        id: 'counted-values', type: 'paragraph', hideAfterItemId: 'da01-03',
        parts: [
          { type: 'text', text: "20、22、24、20、21の5件です。20分の記録は二人分なので、どちらも数えます。" },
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
      { id: 'frequency-table', type: 'figure', figureId: 'table-a-frequency' },
      { id: 'draw-bars', type: 'heading', text: "表を図に移す" },
      {
        id: 'after-da01-02-2', type: 'paragraph',
        parts: [
          { type: 'text', text: "表にある人数を図に移すと、どこに集まっているかを見比べやすくなります。横軸には通学時間をとり、縦軸には人数をとります。" },
        ],
      },
      { id: 'partial-histogram', type: 'figure', figureId: 'histogram-a-start', hideAfterItemId: 'da01-03' },
      {
        id: 'ask-da01-03', type: 'paragraph', parts: [
          { type: 'text', text: "20分以上25分未満の階級を表す長方形は" },
          { type: 'choice', itemId: 'da01-03' },
          { type: 'text', text: "です。" },
        ],
      },
      {
        id: 'after-da01-03-1', type: 'paragraph',
        parts: [
          { type: 'text', text: "20分から25分までの幅を使い、度数の5人に合わせて長方形を描きました。ほかの階級も同じように描くと、隣り合う長方形がつながります。この図を" },
          { type: 'term', text: "ヒストグラム" },
          { type: 'text', text: "といいます。ここでは階級の幅がすべて同じ5分なので、棒の高さを比べると人数を比べられます。" },
        ],
      },
      { id: 'complete-histogram', type: 'figure', figureId: 'histogram-a-complete' },
      { id: 'read-the-plot', type: 'heading', text: "図から言える範囲を確かめる" },
      {
        id: 'ask-da01-04', type: 'paragraph', parts: [
          { type: 'text', text: "このヒストグラムについて、図だけから言えることは" },
          { type: 'choice', itemId: 'da01-04' },
          { type: 'text', text: "です。" },
        ],
      },
      {
        id: 'after-da01-04-1', type: 'paragraph',
        parts: [
          { type: 'text', text: "いちばん高い棒は20分以上25分未満の階級で、5人います。全体は12人なので、5人は半分より少ないことも分かります。一方、同じ棒に入った人がそれぞれ何分かかったかは、図からは分かりません。区間ごとの人数を比べやすくするために、個々の値はまとめられています。" },
        ],
      },
      { id: 'compare-groups', type: 'heading', text: "人数の違うクラスを割合で比べる" },
      {
        id: 'after-da01-04-2', type: 'paragraph',
        parts: [
          { type: 'text', text: "別のクラスでは、10人の記録を同じ幅の階級で整理しました。次の図から、15分以上25分未満の人は全体の何割か考えましょう。" },
        ],
      },
      { id: 'second-histogram', type: 'figure', figureId: 'histogram-b', hideAfterItemId: 'da01-05' },
      { id: 'transfer-check', type: 'marker', kind: 'check', text: "確認" },
      {
        id: 'ask-da01-05', type: 'paragraph', parts: [
          { type: 'text', text: "15分以上25分未満の人は全体の" },
          { type: 'choice', itemId: 'da01-05' },
          { type: 'text', text: "です。" },
        ],
      },
      {
        id: 'after-da01-05-1', type: 'paragraph', derivationId: 'da01-05-calculation', parts: [
          { type: 'text', text: "15分以上20分未満には3人、20分以上25分未満には4人います。" },
        ],
      },
      {
        id: 'da01-05-count', type: 'formula', derivationId: 'da01-05-calculation', parts: [
          { type: 'math', latex: "3+4=7" },
        ],
      },
      {
        id: 'da01-05-divisor', type: 'paragraph', derivationId: 'da01-05-calculation', parts: [
          { type: 'text', text: "該当する7人を、このクラス全体の10人で割ります。" },
        ],
      },
      {
        id: 'da01-05-rate', type: 'formula', derivationId: 'da01-05-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{7}{10}\\\\&=0.7\\\\&=70\\%\\end{aligned}" },
        ],
      },
      {
        id: 'da01-05-result', type: 'paragraph', derivationId: 'da01-05-calculation', parts: [
          { type: 'text', text: "したがって、15分以上25分未満の人は全体の7割です。" },
        ],
      },
      { id: 'highlighted-histogram', type: 'figure', figureId: 'histogram-b-highlighted' },
      {
        id: 'after-da01-05-2', type: 'paragraph',
        parts: [
          { type: 'text', text: "別のクラスでは、15分以上25分未満の人は7人でした。最初のクラスでは同じ範囲に8人いたのに、なぜ人数だけで比べると判断を誤るのでしょうか。" },
        ],
      },
      { id: 'frequency-table-compare', type: 'figure', figureId: 'table-a-frequency' },
      {
        id: 'ask-da01-06', type: 'paragraph', parts: [
          { type: 'text', text: "最初のクラスで、15分以上25分未満の人の割合を表す式は" },
          { type: 'choice', itemId: 'da01-06' },
          { type: 'text', text: "です。" },
        ],
      },
      {
        id: 'after-da01-06-1', type: 'paragraph', derivationId: 'da01-06-calculation', parts: [
          { type: 'text', text: "最初のクラスでは、二つの階級を合わせてから全体の人数で割ります。" },
        ],
      },
      {
        id: 'da01-06-count', type: 'formula', derivationId: 'da01-06-calculation', parts: [
          { type: 'math', latex: "3+5=8" },
        ],
      },
      {
        id: 'da01-06-first-rate', type: 'formula', derivationId: 'da01-06-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{8}{12}\\\\&=\\frac{2}{3}\\\\&\\approx 67\\%\\end{aligned}" },
        ],
      },
      {
        id: 'da01-06-second', type: 'paragraph', derivationId: 'da01-06-calculation', parts: [
          { type: 'text', text: "もう一方のクラスも、そのクラス全体の人数で割ります。" },
        ],
      },
      {
        id: 'da01-06-second-rate', type: 'formula', derivationId: 'da01-06-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{7}{10}\\\\&=\\frac{70}{100}\\\\&=70\\%\\end{aligned}" },
        ],
      },
      {
        id: 'da01-06-result', type: 'paragraph', derivationId: 'da01-06-calculation', parts: [
          { type: 'text', text: "この範囲に当てはまる人の割合は、別のクラスの方が大きいと分かります。階級一つの度数を全体の人数で割ったものを、その階級の" },
          { type: 'term', text: "相対度数" },
          { type: 'text', text: "といいます。" },
        ],
      },
      { id: 'add-the-frequencies', type: 'heading', text: "ある境界までに何人いるか" },
      {
        id: 'after-da01-06-2', type: 'paragraph',
        parts: [
          { type: 'text', text: "今度は、最初のクラスで25分未満の人が何人いるか考えます。度数分布表のどの行を足せばよいでしょうか。" },
        ],
      },
      { id: 'frequency-table-cumulative', type: 'figure', figureId: 'table-a-frequency' },
      {
        id: 'ask-da01-07', type: 'paragraph', parts: [
          { type: 'text', text: "25分未満の人数を表す式は" },
          { type: 'choice', itemId: 'da01-07' },
          { type: 'text', text: "です。" },
        ],
      },
      {
        id: 'after-da01-07-1', type: 'paragraph', derivationId: 'da01-07-calculation', parts: [
          { type: 'text', text: "25分未満に当てはまる三つの階級の度数を足します。" },
        ],
      },
      {
        id: 'da01-07-count', type: 'formula', derivationId: 'da01-07-calculation', parts: [
          { type: 'math', latex: "2+3+5=10" },
        ],
      },
      {
        id: 'da01-07-cumulative', type: 'paragraph', derivationId: 'da01-07-calculation', parts: [
          { type: 'text', text: "小さい階級からその階級までの度数を足した値を" },
          { type: 'term', text: "累積度数" },
          { type: 'text', text: "といいます。この例の累積度数は10人です。全体に占める割合も求めます。" },
        ],
      },
      {
        id: 'da01-07-rate', type: 'formula', derivationId: 'da01-07-calculation', parts: [
          { type: 'math', latex: "\\begin{aligned}&\\frac{10}{12}\\\\&=\\frac{5}{6}\\\\&\\approx 83\\%\\end{aligned}" },
        ],
      },
      {
        id: 'da01-07-result', type: 'paragraph', derivationId: 'da01-07-calculation', parts: [
          { type: 'text', text: "累積度数を全体の人数で割った割合を" },
          { type: 'term', text: "累積相対度数" },
          { type: 'text', text: "といいます。" },
        ],
      },
      { id: 'complete-cumulative-table', type: 'figure', figureId: 'table-a-cumulative' },
      { id: 'closing-summary', type: 'marker', kind: 'summary', text: "まとめ" },
      {
        id: 'after-da01-07-2', type: 'paragraph',
        parts: [
          { type: 'text', text: "分布をいくつかの階級にまとめると、全体の形は見やすくなります。次は、階級に入った各人の時間が分からないときに、どんな値で階級を代表させて平均を見積もるか考えます。" },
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
          "3割": "15分から25分までが、何本の棒にまたがるか見ましょう。",
          "4割": "20分より短い時間にも対象となる範囲があるか確かめましょう。",
          "8割": "25分を下端とする階級が、指定された範囲に含まれるか見直しましょう。",
        },
        hints: ["該当する棒の人数を足してから、全部の棒の人数の合計で割りましょう"],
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
          "5/12": "横軸で15分から25分までの範囲を見直しましょう。",
          "12/(3+5)": "求めるのが「全体に対する一部分」か確かめましょう。",
        },
        hints: ["分子には条件に当てはまる人数、分母にはそのクラスで調べた人数を入れます"],
      },
      {
        id: 'da01-07', label: "小さい階級から数を積み上げる",
        prompt: "25分未満の人数を表す式は【　】です。",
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
    ],
  }],
}

export const [mathDataAnalysisDa01Unit] = validateTextbookUnits([rawDa01Unit])
