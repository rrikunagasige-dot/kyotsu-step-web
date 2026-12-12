import { validateTextbookUnits, type TextbookReadingBlock } from '../../../../domain/textbookSchema'

type ParagraphPart = Extract<TextbookReadingBlock, { type: 'paragraph' }>['parts'][number]
type Formula = Extract<TextbookReadingBlock, { type: 'formula' }>

const exampleFrameId = 'da08-example-four-tosses'
const math = (latex: string): ParagraphPart => ({ type: 'math', latex })
const choice = (itemId: string): ParagraphPart => ({ type: 'choice', itemId })
const term = (text: string): ParagraphPart => ({ type: 'term', text })

function paragraph(id: string, ...parts: (string | ParagraphPart)[]): TextbookReadingBlock {
  return { id, type: 'paragraph', parts: parts.map(part => typeof part === 'string' ? { type: 'text', text: part } : part) }
}

function formula(id: string, ...parts: ParagraphPart[]): Formula {
  return { id, type: 'formula', parts }
}

function equation(id: string, number: number, left: string, relation: string, right: ParagraphPart): Formula {
  return {
    ...formula(id, math(left), right),
    equationNumber: number,
    axisRows: [{ left: [0], relation, right: [1] }],
  }
}

function figure(id: string): TextbookReadingBlock {
  return { id, figureId: id, type: 'figure' }
}

const fourTosses: TextbookReadingBlock[] = [
  {
    id: 'da08-example-four-tosses-heading', type: 'heading', exampleLabel: '例題7',
    text: '硬貨を4回投げた記録から判断する',
  },
  paragraph('coin-intro', '同じ硬貨を4回投げ、表が出やすいかを調べます。'),
  { id: 'da08-redesign-four-solution', type: 'marker', kind: 'solution', text: '解法' },
  paragraph('da08-redesign-fair-coin', '比較の基準では表と裏が同じ確率です。どちらか一方が出るので、二つの確率を足すと1になります。'),
  paragraph('da08-redesign-one-head', '一回の表の確率は', choice('da08-redesign-fair-head'), 'です。'),
  paragraph('da08-redesign-independence', '裏の確率も同じです。それまでの出方が分かっても、次の表と裏の確率は変わらないとします。各回が独立だという条件です。'),
  paragraph('da08-redesign-conditioned-head', '1回目が表だったと分かったとき、2回目が表になる確率は', choice('da08-redesign-next-head'), 'です。'),
  paragraph('ask-da08-01', '次の計算で使う二つの条件を、一つにまとめます。式で使う仮定は', choice('da08-01'), 'です。'),
  paragraph('explain-da08-01', '表裏が等確率だという比較の出発点を、ここでは', term('帰無仮説'), 'といいます。'),
  paragraph('da08-r060-rule-timing-intro', '表が多い方向に注目します。帰無仮説のもとで、観測と同じか、それ以上の回数だけ表が出る確率を', math('p'), 'とします。'),
  paragraph('da08-rule-timing-reason', '結果を見て境目を動かすと、同じ記録でも判定が変わります。'),
  paragraph('ask-da08-02', '基準は', choice('da08-02'), 'に決めます。'),
  paragraph('da08-r060-rule-timing-reason', '今回は、確率が5%以下なら帰無仮説を退けます。'),
  {
    ...formula('da08-r060-decision-rule', math('p'), choice('da08-redesign-decision-relation'), math('5\\%')),
    equationNumber: 1,
    axisRows: [{ left: [0], relation: '\\;', right: [1, 2] }],
  },
  paragraph('da08-r060-reject-meaning', '棄却とは、先に決めた基準に従って、その仮定を退ける判断です。'),
  paragraph('da08-example-four-tosses-prompt', '4回とも表でした。帰無仮説のもとで、表が観測した回数と同じかそれ以上になる並びを調べます。'),
  figure('four-tosses'),
  paragraph('ask-da08-r060-four-tail', '樹形図から数える並びは', choice('da08-r060-four-tail'), 'です。'),
  paragraph('da08-03-model', '4回投げるので、表が4回になるのはすべて表の経路です。最初の二回からたどります。'),
  paragraph('da08-redesign-first-branch', '全体から先に取り出すのは', choice('da08-redesign-head-branch'), 'です。'),
  paragraph('da08-redesign-half-of-half', '全体の半分が1回目に表です。その半分が2回目も表です。最初の二回とも表になる確率を', math('q'), 'とします。'),
  {
    ...formula('da08-redesign-two-toss-operation', math('q'), math('\\frac12'), choice('da08-redesign-two-toss-product'), math('\\frac12'), math('\\frac14')),
    axisRows: [{ left: [0], relation: '=', right: [1, 2, 3] }, { left: [], relation: '=', right: [4], continuation: true }],
  },
  paragraph('da08-redesign-remaining-factors', '4回とも表になる確率を', math('p_4'), 'とします。3回目と4回目も、残った結果のうち表になる分を取ります。'),
  formula('da08-redesign-four-factor', math('p_4=\\frac14\\times'), choice('da08-redesign-remaining-two')),
  paragraph('da08-03-exponent-prompt', '最初の二回と残りの二回をまとめ、全四回の積を一つのべきで表します。'),
  { ...formula('da08-03-exponent-hole', math('p_4=\\left(\\frac12\\right)'), choice('da08-r008-coin-exponent')),
    exponentChoiceId: 'da08-r008-coin-exponent' },
  paragraph('explain-da08-r008-coin-exponent', '最初の二回をまとめた式と、四回すべてを同じ因子で表した式は等しくなります。'),
  formula('da08-four-equivalent-products', math('\\left(\\frac12\\right)^4=\\frac14\\left(\\frac12\\right)^2')),
  paragraph('da08-four-fraction-intro', '求める確率を分数に直します。'),
  {
    ...formula('da08-03-four-probability', math('p_4'), math('\\frac14\\times\\left(\\frac12\\right)^2'), math('\\frac14\\times\\frac14'), choice('da08-03'), math('1\\div16'), math('0.0625')),
    equationNumber: 2,
    axisRows: [{ left: [0], relation: '=', right: [1] }, { left: [], relation: '=', right: [2], continuation: true },
      { left: [], relation: '=', right: [3], continuation: true }, { left: [], relation: '=', right: [4], continuation: true },
      { left: [], relation: '=', right: [5], continuation: true }],
  },
  paragraph('da08-redesign-four-percent-intro', '基準の5%と比べるため、同じ単位にします。百分率は、100分のいくつかを表します。'),
  formula('da08-r060-four-percent', math('0.0625='), choice('da08-redesign-four-percent'), math('\\%')),
  formula('da08-redesign-four-percent-reason', math('0.0625=\\frac{6.25}{100}=6.25\\%')),
  paragraph('da08-r060-four-threshold-intro', '式(2)の確率を式(1)の', math('p'), 'に入れます。'),
  paragraph('da08-r060-four-threshold-unit', '百分率で値を比べます。'),
  formula('da08-04-threshold', math('6.25\\%\\;'), choice('da08-r060-four-threshold'), math('\\;5\\%')),
  paragraph('da08-redesign-four-check', '式(1)に照らすと、この確率は棄却の条件を', choice('da08-redesign-four-condition'), '。'),
  paragraph('ask-da08-04', 'この4回の記録では、公平という仮定について', choice('da08-04')),
  paragraph('da08-r060-four-conclusion', 'この4回の記録からは、表が出やすいとは判断できません。'),
]
const readingFlow: TextbookReadingBlock[] = [
  ...fourTosses.map(block => ({ ...block, exampleFrameId })),
  { id: 'coin-five', type: 'heading', text: '最初から5回と決めた別の実験' },
  paragraph('separate-coin-plan', '初めから5回と決めた別の実験でも、公平で各回は独立という仮定を使います。5回とも表でした。'),
  paragraph('da08-redesign-five-tail-condition', '観測と同じかそれ以上として数えるのは', choice('da08-redesign-five-tail'), 'です。'),
  paragraph('da08-redesign-five-tail-result', '5回とも表になる確率を', math('p_5'), 'とします。各回の表の確率を、投げた回数分だけ掛けます。'),
  { ...formula('da08-redesign-five-power', math('p_5=\\left(\\frac12\\right)'), choice('da08-redesign-five-exponent')),
    exponentChoiceId: 'da08-redesign-five-exponent' },
  paragraph('da08-redesign-five-outcomes-intro', '1回ごとに表と裏の2通りがあります。5回分の並びの総数を', math('N_5'), 'とします。'),
  formula('da08-r060-five-outcomes', math('N_5=2\\cdot2\\cdot2\\cdot2\\cdot2=32')),
  paragraph('da08-r060-five-probability-intro', 'すべての列は等確率です。求める列は、5回とも表の一列だけです。'),
  equation('da08-05-probability', 3, 'p_5', '=', choice('da08-r060-five-probability')),
  formula('da08-five-equivalent-products', math('\\left(\\frac12\\right)^5=\\frac1{32}')),
  formula('da08-r060-five-percent', math('\\begin{aligned}1\\div32&=0.03125\\\\&=\\frac{3.125}{100}=3.125\\%\\end{aligned}')),
  paragraph('da08-r060-five-threshold-intro', '式(3)で求めた確率を、別の実験にも使う式(1)の基準と比べます。'),
  formula('da08-05-threshold', math('3.125\\%\\;'), choice('da08-r060-five-threshold'), math('\\;5\\%')),
  paragraph('da08-redesign-five-check', '式(1)に照らすと、この確率は棄却の条件を', choice('da08-redesign-five-condition'), '。'),
  paragraph('da08-r060-five-conclusion-intro', '公平という仮定の判定に戻ります。'),
  paragraph('ask-da08-05', 'この5回の記録では', choice('da08-05')),
  figure('coin-comparison'),
  paragraph('da08-05-result', '事前に決めた基準に従い、この5回の記録では表が出やすいと判断します。公平な硬貨でも5回とも表になる可能性は残るので、棄却はこの基準のもとでの判断です。'),
  { id: 'coin-three-of-four', type: 'heading', text: '同じ回数と、それより多い回数' },
  paragraph("da08-r060-three-of-four-intro", "別の実験では、4回投げると表が3回でした。"),
  paragraph("da08-exactly-three", "表が3回の並びは、裏の位置が4通りです。"),
  paragraph("da08-exactly-four", "表が4回の並びは1通りです。"),
  paragraph("da08-three-or-more-count", "観測と同じか、それより多く表が出る並びの数を", math("M"), "とします。"),
  formula('da08-r060-three-of-four-expression', math('M='), choice('da08-r060-three-of-four-tail')),
  paragraph('da08-r060-three-of-four-result', '該当する並びは5通りです。4回の樹形図と同じように、1回ごとに表と裏の2通りがあります。全体の数を', math('N_4'), 'とします。'),
  formula('da08-three-of-four-outcomes', math('N_4=2^4=16')),
  paragraph('da08-three-of-four-probability-intro', 'すべての列は等確率です。該当する数', math('M'), 'を全体の数', math('N_4'), 'で割ります。'),
  formula('da08-r060-three-of-four-probability', math('\\frac{M}{N_4}=\\frac{5}{16}')),
  { id: 'card-plan', type: 'heading', text: '補助カードの効果を考える' },
  paragraph('card-intro', '前の単元では得点を比べました。今回は同じ課題で、あらかじめ決めた目標を達成したかを比べます。'),
  paragraph('da08-r060-card-design', '8人からカードを受け取る4人をくじで選び、残り4人には渡しません。課題と時間は両組で同じです。カードの有無で各人の達成・未達は変わらないと仮定します。'),
  paragraph('card-rule', 'カードありの達成割合が大きい向きを、結果を見る前に選びます。帰無仮説のもとで、観測と同じかそれ以上の割合の差が出る確率を求めます。'),
  paragraph('da08-r060-card-rule-action', '5%以下なら棄却します。'),
  figure('card-counts'),
  paragraph('da08-06-difference-setup', '達成割合は、その組で達成した人数をその組の全員の数で割った値です。カードありの割合からカードなしの割合を引いた観測差を', math('D_{\\rm obs}'), 'とします。'),
  formula('da08-06-difference-choice', math('D_{\\rm obs}='), choice('da08-r043-card-rate-difference-expression')),
  paragraph('da08-06-with-card-intro', '表の「カードあり」は4人中4人、「カードなし」は4人中0人が達成しました。カードありの達成割合を', math('R_{\\text{有}}'), '、カードなしを', math('R_{\\text{無}}'), 'とします。'),
  formula('da08-06-rates', math('R_{\\text{有}}=\\frac44=1=100\\%')),
  formula('da08-06-without-card-rate', math('R_{\\text{無}}=\\frac04=0=0\\%')),
  formula('da08-06-rate-difference', math('\\begin{aligned}D_{\\rm obs}&=R_{\\text{有}}-R_{\\text{無}}\\\\&=1-0\\\\&=1\\end{aligned}')),
  paragraph('da08-r060-point-meaning', '百分率で表した二つの値を引きます。'),
  paragraph('da08-r060-point-unit', '差の単位は', term('パーセントポイント'), 'です。'),
  paragraph('ask-da08-06', '100から0を引いた差は', choice('da08-06'), 'です。'),
  figure('card-rates'),
  paragraph("fixed-outcomes", "A〜Dが達成、E〜Hが未達です。この結果を固定し、カードを受け取る4人だけを変えます。"),
  paragraph("da08-count-observed-or-larger", "観測差と同じか、それ以上の差が出る確率を求めます。"),
  paragraph('da08-07-allocation-count-intro', 'A、B、C、Dの順とB、A、C、Dの順は、受け取る人が同じです。同じ4人組を順に並べた数を', math('B'), 'とします。'),
  formula('da08-r060-allocation-orders', math('B='), choice('da08-r060-one-group-orders')),
  paragraph("da08-r060-count-groups-intro", "順に4人を選ぶと、選ぶたびに残りは1人ずつ減ります。全体を順に選ぶ数は", math("8\\cdot7\\cdot6\\cdot5"), "です。"),
  paragraph("da08-same-group-orders", "同じ4人組でも、選ぶ順が違えば別に数えます。一つの組につき", math("4\\cdot3\\cdot2\\cdot1"), "通りです。"),
  paragraph("da08-counting-choice-setup", "全体を順に選ぶ数を、同じ組を数えた回数で割ります。カードありの4人組の総数を", math("N"), "とします。"),
  {
    ...formula('da08-07-choose-four', math('N'), math('\\frac{8\\cdot7\\cdot6\\cdot5}{4\\cdot3\\cdot2\\cdot1}'),
      math('\\frac{1680}{24}'), choice('da08-r047-allocation-count')),
    equationNumber: 4,
    axisRows: [
      { left: [0], relation: '=', right: [1] },
      { left: [], relation: '=', right: [2], continuation: true },
      { left: [], relation: '=', right: [3], continuation: true },
    ],
  },
  paragraph("explain-da08-r047-allocation-count", "残りから等確率で1人ずつ選びます。八分の一、七分の一、六分の一、五分の一を掛けるので、各順の確率は同じです。"),
  paragraph("da08-equal-group-probability", "各組が持つ順は24通りずつなので、順を区別しない組も等確率です。"),
  figure('allocation-example'),
  paragraph('da08-07-observed-difference', 'どの割り付けでも、カードありの達成者を', math('k'), '人とします。達成者は全体で4人なので、カードなしの達成者は', math('4-k'), '人です。'),
  paragraph('da08-r060-observed-criterion', 'カードありの達成割合からカードなしの達成割合を引いた差を', math('D'), 'とします。観測差以上になる条件は', math('D\\ge D_{\\rm obs}=1'), 'です。'),
  {
    ...formula('da08-r060-allocation-difference', math('D'), math('\\frac{k}{4}-\\frac{4-k}{4}'),
      math('\\frac{k-(4-k)}{4}'), math('\\frac{2k-4}{4}')),
    equationNumber: 5,
    axisRows: [
      { left: [0], relation: '=', right: [1] },
      { left: [], relation: '=', right: [2], continuation: true },
      { left: [], relation: '=', right: [3], continuation: true },
    ],
  },
  paragraph('da08-r060-allocation-difference-steps', '式(5)を条件', math('D\\ge1'), 'に代入します。'),
  formula('da08-r060-allocation-observed-inequality', math('\\frac{2k-4}{4}\\ge1')),
  paragraph('da08-r060-allocation-inequality-steps', '両辺に正の4を掛け、次に両辺に4を足します。'),
  formula('da08-r060-minimum-start', math('\\begin{aligned}2k-4&\\ge4\\\\2k&\\ge8\\end{aligned}')),
  paragraph('da08-r060-minimum-finish', '両辺を正の2で割ります。'),
  formula('da08-r060-minimum-successes', math('k\\ge'), choice('da08-r060-minimum-successes')),
  paragraph('da08-r060-minimum-conclusion', '一組は4人なので', math('k\\le4'), 'です。'),
  paragraph('da08-r060-minimum-match', '条件に合うのは', math('k=4'), 'だけです。'),
  paragraph('ask-da08-07', '達成者A・B・C・Dが全員カードありに入る割り付けは', choice('da08-07'), 'です。'),
  paragraph('da08-07-probability-intro', '該当するのはA・B・C・Dの組です。カードの有無で達成が変わらないと仮定したとき、観測と同じかそれ以上の差が出る確率を求めます。'),
  paragraph('da08-r060-card-probability-symbol', 'この確率を', math('p_C'), 'とします。分子は条件を満たす割り付けの組数です。'),
  equation('da08-07-probability', 6, 'p_C', '=', choice('da08-r060-card-probability')),
  formula('da08-r060-card-percent', math('\\begin{aligned}1\\div70&=0.014285\\ldots\\\\&\\approx0.0143=1.43\\%\\end{aligned}')),
  paragraph('da08-07-rule', '判定には正確な分数を使います。'),
  formula('da08-r060-card-threshold-fraction', math('5\\%=\\frac5{100}=\\frac1{20}')),
  paragraph('da08-r060-card-threshold-intro', '同じ全体を細かく分けるほど、一つ分は小さくなります。分子は同じ1なので、分母を比べます。'),
  formula('da08-07-threshold', math('\\dfrac{1}{70}\\;'), choice('da08-r060-card-threshold'), math('\\;\\dfrac{1}{20}')),
  paragraph('explain-da08-r035-test-decision', math('p_C<5\\%'), 'は式(1)の条件を満たします。'),
  paragraph('da08-r060-card-conclusion-intro', '最初に置いた仮定の判定に戻ります。'),
  paragraph('ask-da08-r035-test-decision', 'この実験では', choice('da08-r035-test-decision')),
  paragraph('da08-redesign-card-conclusion', 'この実験では、カードの有無で達成・未達が変わらないという仮定を、事前に決めた基準に従って退けました。'),
  figure('allocation-result'),
  paragraph('follow-up', '次の課題や別の集団でも同じ傾向が出るかは、別の実験で調べます。'),
]

function item(
  id: string, label: string, answer: string, wrongChoiceHints: Record<string, string>, retryHint: string,
  options: { answerType?: 'text' | 'formula' | 'number'; scaffoldLevel?: 'medium' | 'strong' | 'light'; purpose?: 'relation-selection' | 'transfer' | 'representation-link' } = {},
) {
  return {
    id, label, prompt: label, answer, answerType: options.answerType ?? 'text',
    scaffoldLevel: options.scaffoldLevel ?? 'medium', purpose: options.purpose ?? 'relation-selection',
    choices: [answer, ...Object.keys(wrongChoiceHints)], wrongChoiceHints, hints: [retryHint],
  }
}

const items = [
  item('da08-redesign-fair-head', '一回の表の確率', '\\frac12', {
    '\\frac14': '1を分けるのは投げる回数ではなく、一回の二つの面です。',
    '1': '表の確率を1とすると、裏と等しくなりますか。',
  }, '同じ数を二つ足して1にします。', { answerType: 'formula' }),
  item('da08-redesign-next-head', '1回目が表と分かったときの2回目の確率', '\\frac12', {
    '\\frac14': '尋ねているのは二回とも表になる確率ですか、それとも次の一回ですか。',
    '1': '前が表だったために次の面が決まる、という前提でしたか。',
  }, '分かっている結果と、新しく調べる一回を分けます。', { answerType: 'formula' }),
  item('da08-01', '式で使う仮定', '各回の表の確率は1/2で、互いに独立', {
    '各回の表の確率は1/2で、直前の面が次にも出る': '前の面を知っても、次の回の確率が変わるかを確かめます。',
    '各回の表の確率は1/4で、互いに独立': '表と裏は同じ確率で、二つを足すと1になります。',
  }, '一回分の確率と、直前の結果が次に影響するかを別々に見ます。', { scaffoldLevel: 'strong' }),
  item('da08-02', '判断基準を固定する時点', '結果を知る前', {
    '結果を見てから': '結果に合わせて境目を変えると、同じ実験結果でも結論が変わることを考えます。',
  }, '固定するものは判定の条件、あとで得るものは記録です。二つの手順を並べます。'),
  item('da08-redesign-decision-relation', '確率と5%の判定条件', '\\le', {
    '<': '「以下」では、ちょうど5%を含めます。',
    '\\ge': '起こりにくい側は、5%より大きい側ですか。',
  }, '5%ちょうどを含むか、どちらの側を含むかを一つずつ見ます。', { answerType: 'formula' }),
  item('da08-r060-four-tail', '観測と同じかそれ以上の並び', '表・表・表・表だけ', {
    '全て表と全て裏': '全て裏の並びで表は何回か、観測した回数と比べます。',
    '表が3回または4回の並び': '観測した回数を下限にします。',
  }, '四つの位置で表を数え、4回以上の条件に当てはめます。'),
  item('da08-redesign-head-branch', '樹形図で先に取り出す結果', '1回目が表の結果', {
    '1回目が裏の結果': '求めるのは、最初の面も表の列です。',
    '全ての結果': '全部の列を残すと、最初が裏の列も残りますか。',
  }, '樹形図で最初の分岐の表側をたどります。'),
  item('da08-redesign-two-toss-product', '全体の半分のうち、さらに半分を取る式', '\\times', {
    '+': '今回は別々の二つの場合を合わせているのではありません。',
    '\\div': '全体の半分の、さらに半分を取っています。',
  }, '2分の1のうちの2分の1を式にします。', { answerType: 'formula' }),
  item('da08-redesign-remaining-two', '残り二回も表になる部分に掛ける因子', '\\left(\\frac12\\right)^2', {
    '\\frac12': '残っている位置は一つだけですか。',
    '\\left(\\frac12\\right)^4': '最初の二回はすでに4分の1に含まれています。',
  }, '残る二つの位置と2分の1の因子を一つずつ対応させます。', { answerType: 'formula' }),
  item('da08-r008-coin-exponent', '積の因子の個数', '4', {
    '2': '一回の結果の種類と、投げた回数を分けます。',
    '8': '積の因子を、1回目から順に対応づけます。',
  }, '四つの位置と因子が一対一に対応するかを見直します。', { answerType: 'formula', purpose: 'representation-link' }),
  item('da08-03', '4回の実験で観測と同じかそれ以上になる確率', '1/16', {
    '1/4': '分母の4は投げた回数です。投げた順で区別した全結果の数を見直します。',
    '2/16': '分子は表が4回以上の並びの個数です。',
  }, '全結果のまとまりと、その中で条件に入る並びを区別します。', { purpose: 'transfer' }),
  item('da08-redesign-four-percent', '0.0625を百分率で表す数', '6.25', {
    '0.625': '百分率は100分の幾つですか。小数点の移動を確かめます。',
    '62.5': '百分率の数を100で割って、元の小数に戻るか確かめます。',
  }, '0.0625を100倍した値をパーセント記号の前に置きます。', { answerType: 'number' }),
  item('da08-r060-four-threshold', '6.25%と5%の大小', '>', {
    '<': '両方の整数部分を比べます。',
    '=': '6.25と5を数直線上で照らします。',
  }, '6.25%は6%より大きい値です。6%を5%と比べます。', { answerType: 'formula' }),
  item('da08-redesign-four-condition', '4回の確率と棄却条件', '満たしません', {
    '満たします': '式(1)の「以下」と、今得た記号を比べます。',
  }, '条件に入るのは5%より大きい側か、小さい側かを見ます。'),
  item('da08-04', '4回の記録からの判定', 'この基準では棄却せず、判断を保留する', {
    '棄却する': '条件を満たすときに行う操作を、式(1)で見直します。',
    '公平だと証明できた': 'この基準は仮定を退けるかを決めるものです。',
  }, '観測した記録から言える範囲までを結論にします。'),
  item('da08-redesign-five-tail', '5回の実験で数える並び', '5回とも表の列', {
    '表が4回または5回の列': '観測された表は4回でしたか。',
    '全て表と全て裏の列': '前と同じく、表が多い向きを調べます。',
  }, '観測回数と、調べる向きを二つとも見ます。'),
  item('da08-redesign-five-exponent', '5回の実験の積の指数', '5', {
    '4': '4は前の実験の回数です。',
    '2': '2は一回の面の種類です。',
  }, '一回投げるごとに2分の1が一つ入ります。', { answerType: 'formula' }),
  item('da08-r060-five-probability', '5回の実験で観測と同じかそれ以上になる確率', '\\dfrac{1}{32}', {
    '\\dfrac{1}{16}': '16通りは何回投げたときかを確認します。',
    '\\dfrac{5}{32}': '分子で数えるのは投げた回数か、条件を満たす並びの個数かを確認します。',
  }, '全結果の数と、表5回以上の並びの数を分けて、式に入れます。', { answerType: 'formula' }),
  item('da08-r060-five-threshold', '3.125%と5%の大小', '<', {
    '>': '両方の整数部分を比べます。',
    '=': '3.125と5を数直線上で照らします。',
  }, '3.125%は4%より小さい値です。4%を5%と比べます。', { answerType: 'formula' }),
  item('da08-redesign-five-condition', '5回の確率と棄却条件', '満たします', {
    '満たしません': '今選んだ向きが、式(1)の「以下」に含まれるかを確かめます。',
  }, 'この確率をpの場所に入れて、式(1)を読みます。'),
  item('da08-05', '5回の記録からの判定', '棄却します', {
    '棄却せず、判断を保留します': '式(1)では、条件が成立したときに行う判断を定めています。',
    '表が必ず出ると結論づけます': '公平と仮定しても、全表になる確率は0ではありません。',
  }, 'この判定が何を退けるかを、最初の仮定と照らします。', { purpose: 'transfer' }),
  item('da08-r060-three-of-four-tail', '観測と同じかそれ以上になる並びの数', '4+1', {
    '4': '同じ3回と、より多い4回のどちらを数えたか、条件に照らします。',
    '1': '同じ3回と、より多い4回のどちらを数えたか、条件に照らします。',
  }, '全16通りのうち、観測と同じ回数の並びと、それより多い回数の並びを足します。', { answerType: 'formula' }),
  item('da08-r043-card-rate-difference-expression', '二つの組の達成割合の差', '\\dfrac{4}{4}-\\dfrac{0}{4}', {
    '\\dfrac{4}{8}-\\dfrac{0}{8}': '表で、二組合わせた人数と一組の人数を区別します。',
    '\\dfrac{0}{4}-\\dfrac{4}{4}': '先に定めた向きでは、カードありの割合を先に置きます。',
  }, 'それぞれの分子、分母、引く順を、表の列と照合します。', { answerType: 'formula' }),
  item('da08-06', '達成割合の差を表す単位と値', '100パーセントポイント', {
    '50パーセントポイント': 'それぞれの割合を出すとき、その組の4人で割ります。',
    '4パーセントポイント': 'ここで引くのは百分率で表した数値です。',
    '0パーセントポイント': 'カードありとなしの百分率を読み直します。',
  }, '各式の末尾に出た割合を、同じ単位のまま比べます。', { scaffoldLevel: 'light', purpose: 'transfer' }),
  item('da08-r060-one-group-orders', '同じ4人組の並べ方の数', '4\\cdot3\\cdot2\\cdot1', {
    '8\\cdot7\\cdot6\\cdot5': '今は、すでに決まった4人を並べ替えています。',
    '4\\cdot4\\cdot4\\cdot4': '一人を先に置いた後、次の場所に置ける人が何人残るかを考えます。',
  }, '同じ4人だけを、重複なしで四つの場所に置きます。', { answerType: 'formula' }),
  item('da08-r047-allocation-count', 'カードありの割り付けの総数', '70', {
    '1680': '同じ4人組を何回ずつ数えたか、前の式で確かめます。',
    '24': '24は一組について数えた回数です。',
  }, '順を付けた全体の数を、同じ組の並べ方の数で割ります。', { answerType: 'number' }),
  item('da08-r060-minimum-successes', '観測差以上になるカードありの達成者の下限', '4', {
    '2': '両辺に4を足した後、2kの係数で割ります。',
    '8': '8は2kと比べる数です。kに直す操作が残っています。',
  }, '正の2で両辺を割ります。', { answerType: 'formula' }),
  item('da08-07', '達成者4人全員がカードありに入る割り付けの数', '1通り', {
    '2通り': 'カードなしに集まる組は、事前に決めた差の向きに入るかを確かめます。',
    '4通り': '4は達成した人の数です。一組として選ぶ人を並べます。',
    '70通り': '全組のうち、達成者4人を全員含む組を確かめます。',
  }, 'カードを受け取る四つの枠を、達成者の名前で埋めます。', { scaffoldLevel: 'light', purpose: 'transfer' }),
  item('da08-r060-card-probability', '観測と同じかそれ以上の差が出る確率', '\\dfrac{1}{70}', {
    '\\dfrac{4}{70}': '分子が数えるのは達成者の人数か、条件に合う組の個数かを考えます。',
    '\\dfrac{1}{8}': '一回の結果は一人を引くことか、カードを受け取る4人が決まることかを見ます。',
  }, '同じ確率の全組を分母、条件に合う組を分子に置きます。', { answerType: 'formula' }),
  item('da08-r060-card-threshold', '70分の1と20分の1の大小', '<', {
    '>': '同じ1を多くの部分に分けたとき、一つ分はどのように変わるかを考えます。',
    '=': '単位を1として、分ける数が同じかを見ます。',
  }, '70分の1と20分の1を同じ大きさの全体から取り分けます。', { answerType: 'formula' }),
  item('da08-r035-test-decision', 'カードの実験からの判定', '帰無仮説を棄却する', {
    '棄却せずに判断を保留する': '事前の条件は5%以下です。求めた確率がこの範囲に入るかを確かめます。',
    'カードの効果が確実だと結論づける': '一つの実験から、他の課題や集団でどうなるかも決まるかを考えます。',
  }, '根拠とするのは仮定のもとでの確率です。その条件で言える結論を選びます。'),
]

const rawDa08Unit = {
  schemaVersion: '1.1',
  unitId: 'math-data-analysis-da08',
  revision: 7,
  status: 'review',
  subject: 'math-1a',
  chapter: {
    chapterId: 'math-ch05-data-analysis',
    chapterNumber: '5',
    chapterTitle: 'データの分析',
    unitCode: '5DA08',
    orderInChapter: 8,
    sourcePages: [158, 159],
  },
  title: '仮説検定の考え方',
  source: {
    type: 'reference',
    label: '啓林館版 深進数学Ⅰ 第5章 第1節 仮説検定の考え方',
    rightsNote: '準拠ガイド p.183–184 を参照。事例、本文、設問、図表は新規制作。',
  },
  objectives: [
    '仮定と判定基準の役割を確かめる',
    '観測した結果以上の結果が出る確率を数え、棄却と判断保留を使い分ける',
    '片側の割り付けを考え、達成割合の差を比べる',
  ],
  sections: [{
    id: 'lesson',
    number: '01',
    title: '本文',
    role: 'concept',
    figures: [
      {
        id: 'four-tosses',
        src: '/assets/math/textbook/data-analysis/da08/four-tosses-unmarked.svg',
        alt: "硬貨を4回投げる樹形図。各回に表と裏の枝があります。列ごとの表の回数です。表表表表では4回。表表表裏・表表裏表・表裏表表・裏表表表では各3回。表表裏裏・表裏表裏・表裏裏表・裏表表裏・裏表裏表・裏裏表表では各2回。表裏裏裏・裏表裏裏・裏裏表裏・裏裏裏表では各1回。裏裏裏裏では0回です。",
        answerLayers: {
          width: 408,
          height: 485,
          images: [{
            id: 'four-heads-row',
            src: '/assets/math/textbook/data-analysis/da08/four-tosses-tail-layer.svg',
            alt: "表が4回の列に印が付きました。",
            afterItemIds: ['da08-r060-four-tail'],
          }, {
            id: 'first-head',
            src: '/assets/math/textbook/data-analysis/da08/four-tosses-first-layer.svg',
            alt: "1回目に表が出る枝に印が付きました。",
            afterItemIds: ['da08-redesign-head-branch'],
          }, {
            id: 'second-head',
            src: '/assets/math/textbook/data-analysis/da08/four-tosses-second-layer.svg',
            alt: "最初の二回がどちらも表になるところまで、枝に印が付きました。",
            afterItemIds: ['da08-redesign-two-toss-product'],
          }, {
            id: 'all-heads',
            src: '/assets/math/textbook/data-analysis/da08/four-tosses.svg',
            alt: "4回とも表になる1通りの経路を強調。",
            afterItemIds: ['da08-redesign-remaining-two'],
          }],
        },
        overlays: [],
      },
      {
        id: 'coin-comparison',
        src: '/assets/math/textbook/data-analysis/da08/coin-comparison.svg',
        alt: "別々に計画した二つの実験。4回すべて表は1/16、6.25%で保留。5回すべて表は1/32、3.125%で棄却。",
        overlays: [],
      },
      {
        id: 'card-counts',
        src: '/assets/math/textbook/data-analysis/da08/card-counts.svg',
        alt: "達成人数はカードあり4人中4人、カードなし4人中0人。",
        overlays: [],
      },
      {
        id: 'card-rates',
        src: '/assets/math/textbook/data-analysis/da08/card-rates.svg',
        alt: "カードあり4人中4人で100%、カードなし4人中0人で0%。差は100パーセントポイント。",
        overlays: [],
      },
      {
        id: 'allocation-example',
        src: '/assets/math/textbook/data-analysis/da08/allocation-example.svg',
        alt: "8人から4人を順に選ぶ8×7×6×5通りを、同じ4人の並べ方4×3×2×1通りで割ると70通り。一例はカードありA・B・E・F、カードなしC・D・G・H。AからDは達成、EからHは未達。",
        overlays: [],
      },
      {
        id: 'allocation-result',
        src: '/assets/math/textbook/data-analysis/da08/allocation-result.svg',
        alt: "70通りのうち、達成したA・B・C・Dがすべてカードありに入る割り付けは1通り。1/70は約1.43%で、片側5%の基準なら棄却。",
        overlays: [],
      },
    ],
    readingFlow,
    items,
  }],
}

export const [mathDataAnalysisDa08Unit] = validateTextbookUnits([rawDa08Unit])
