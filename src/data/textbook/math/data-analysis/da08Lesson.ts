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
  paragraph('coin-intro', '同じ硬貨を4回投げ、表が出やすいと判断できるかを調べます。実験では、それまでの出方を知っても次の表・裏の確率は変わらないとします。比べる基準として、一回では表と裏が同じ確率と考えます。表か裏のどちらかが出るので、二つの確率を足すと1です。これを、式で使う条件としてまとめます。'),
  paragraph('ask-da08-01', '式で使う仮定は', choice('da08-01'), 'です。'),
  paragraph('explain-da08-01', 'この仮定を', term('帰無仮説'), 'といいます。'),
  paragraph('da08-r060-rule-timing-intro', '観測と同じか、それより多く表が出る確率を、公平・独立と仮定して求めます。この確率を', math('p'), 'とします。'),
  paragraph('ask-da08-02', '基準は', choice('da08-02'), 'に決めます。'),
  paragraph('da08-r060-rule-timing-reason', '同じ記録なら同じ基準で判定できます。'),
  paragraph('explain-da08-02', math('p'), 'が5%以下なら棄却します。'),
  equation('da08-r060-decision-rule', 1, 'p', '\\le', math('5\\%')),
  paragraph('da08-r060-reject-meaning', '棄却とは、先に決めた基準に従って、その仮定を退ける判断です。'),
  paragraph('da08-example-four-tosses-prompt', '4回とも表でした。表が多い方向を調べるため、表が観測した4回以上になる並びを数えます。'),
  figure('four-tosses'),
  paragraph('ask-da08-r060-four-tail', '並びは', choice('da08-r060-four-tail'), 'です。'),
  paragraph('da08-03-model', '4回の実験で表は多くても4回です。樹形図では開始から4回目までの一経路が一つの並びです。各回に表と裏の2通りがあるので、全部の並びの数', math('N_4'), 'は次のとおりです。'),
  formula('da08-r060-four-outcomes', math('N_4=2\\cdot2\\cdot2\\cdot2=16')),
  paragraph('da08-03-exponent-prompt', '独立と仮定したので、どの経路も各回の', math('\\frac12'), 'を掛け合わせます。掛ける個数を指数', math('k'), 'で表します。'),
  formula('da08-03-product', math('\\begin{aligned}&\\frac12\\cdot\\frac12\\cdot\\frac12\\cdot\\frac12\\\\&=\\left(\\frac12\\right)^k\\end{aligned}')),
  formula('da08-03-exponent-hole', math('k='), choice('da08-r008-coin-exponent')),
  paragraph('explain-da08-r008-coin-exponent', 'どの経路も同じ因子を4個掛けるので等確率です。表が観測以上になる確率', math('p_4'), 'の分子に条件を満たす並びの数、分母に等確率な全結果の数を入れます。'),
  equation('da08-03-four-probability', 2, 'p_4', '=', choice('da08-03')),
  formula('da08-r060-four-percent', math('\\begin{aligned}1\\div16&=0.0625\\\\&=\\frac{6.25}{100}=6.25\\%\\end{aligned}')),
  paragraph('da08-r060-four-threshold-intro', '式(2)の確率を式(1)の', math('p'), 'に入れます。'),
  paragraph('da08-r060-four-threshold-unit', '百分率で値を比べます。'),
  formula('da08-04-threshold', math('6.25\\%\\;'), choice('da08-r060-four-threshold'), math('\\;5\\%')),
  paragraph('explain-da08-04', '6.25%は5%より大きいので、式(1)の「5%以下」には入りません。'),
  paragraph('ask-da08-04', 'この4回の記録では、公平という仮定について', choice('da08-04')),
  paragraph('da08-r060-four-conclusion', '公平かどうかは未確定です。'),
]
const readingFlow: TextbookReadingBlock[] = [
  ...fourTosses.map(block => ({ ...block, exampleFrameId })),
  { id: 'coin-five', type: 'heading', text: '最初から5回と決めた別の実験' },
  paragraph('separate-coin-plan', '公平・独立という仮定と式(1)を使います。別の実験で、最初から5回投げると決めました。5回とも表でした。表5回以上になるのは1通りです。各位置に表と裏があるので、等確率な並びの総数は次のとおりです。'),
  formula('da08-r060-five-outcomes', math('N_5=2^5=32')),
  paragraph('da08-r060-five-probability-intro', '求める確率を', math('p_5'), 'とします。'),
  equation('da08-05-probability', 3, 'p_5', '=', choice('da08-r060-five-probability')),
  formula('da08-r060-five-percent', math('\\begin{aligned}1\\div32&=0.03125\\\\&=\\frac{3.125}{100}=3.125\\%\\end{aligned}')),
  paragraph('da08-r060-five-threshold-intro', '式(3)で求めた確率を、別の実験にも使う式(1)の基準と比べます。'),
  formula('da08-05-threshold', math('3.125\\%\\;'), choice('da08-r060-five-threshold'), math('\\;5\\%')),
  paragraph('explain-da08-05', '式(1)の「5%以下」に入ります。'),
  paragraph('da08-r060-five-conclusion-intro', '公平という仮定の判定に戻ります。'),
  paragraph('ask-da08-05', 'この5回の記録では', choice('da08-05')),
  figure('coin-comparison'),
  paragraph('da08-05-result', 'どちらも全回が表でも、先に定めた回数によって、仮定のもとで同じ結果が出る確率が変わります。'),
  { id: 'coin-three-of-four', type: 'heading', text: '同じ回数と、それより多い回数' },
  paragraph('da08-r060-three-of-four-intro', '別の4回の記録では表が3回でした。表がちょうど3回になる並びは、裏の位置を4箇所から選ぶので4通りです。表4回の並びは1通りです。観測と同じか、それより多く表が出る並びの個数を', math('M'), 'とします。'),
  formula('da08-r060-three-of-four-expression', math('M='), choice('da08-r060-three-of-four-tail')),
  paragraph('da08-r060-three-of-four-result', '該当する並びは5通りです。全16通りは等確率なので、該当する数', math('M'), 'を全体の数', math('N_4'), 'で割ります。'),
  formula('da08-r060-three-of-four-probability', math('\\frac{M}{N_4}=\\frac{5}{16}')),
  { id: 'card-plan', type: 'heading', text: '補助カードの効果を考える' },
  paragraph('card-intro', '得点に続き、達成の有無を比べます。'),
  paragraph('da08-r060-card-design', '8人からカードを受け取る4人を無作為に選び、残りの4人には渡しません。まず、カードの有無で各人の達成・未達は変わらないと仮定します。'),
  paragraph('card-rule', 'カードありの達成割合が大きくなる向きで、観測と同じかそれ以上の差が出る確率を求めます。'),
  paragraph('da08-r060-card-rule-action', '5%以下なら棄却します。'),
  figure('card-counts'),
  paragraph('da08-06-difference-setup', '達成割合は、その組で達成した人数をその組の全員の数で割った値です。カードありの割合からカードなしの割合を引いた差を', math('D'), 'とします。'),
  formula('da08-06-difference-choice', math('D='), choice('da08-r043-card-rate-difference-expression')),
  paragraph('da08-06-with-card-intro', '表の「カードあり」は4人中4人、「カードなし」は4人中0人が達成しました。各組の達成割合を百分率で表します。'),
  formula('da08-06-rates', math('\\frac44=1=100\\%')),
  formula('da08-06-without-card-rate', math('\\frac04=0=0\\%')),
  formula('da08-06-rate-difference', math('D=1-0=1')),
  paragraph('da08-r060-point-meaning', '百分率で表した二つの値を引きます。'),
  paragraph('da08-r060-point-unit', '差の単位は', term('パーセントポイント'), 'です。'),
  paragraph('ask-da08-06', '差は', choice('da08-06'), 'です。'),
  figure('card-rates'),
  paragraph('fixed-outcomes', '図が示すのは観測した割合の差です。次に求めるのは、この差と同じかそれ以上の差が出る確率です。仮定のもとでは誰が達成するかを固定し、カードを受け取る4人の組だけを変えて考えます。'),
  paragraph('da08-07-allocation-count-intro', 'A、B、C、Dの順とB、A、C、Dの順は、受け取る人が同じです。同じ4人組を順に並べた数を', math('B'), 'とします。'),
  formula('da08-r060-allocation-orders', math('B='), choice('da08-r060-one-group-orders')),
  paragraph('da08-r060-count-groups-intro', '同じ4人の並べ方は', math('B=24'), '通りです。8人から一人選ぶごとに残りは一人ずつ減るので、候補の人数は順に8、7、6、5です。順に選ぶ数には、同じ組が24回ずつ入ります。カードありの4人組の総数を', math('N'), 'とします。'),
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
  paragraph('explain-da08-r047-allocation-count', '毎回、残りの人から等確率で一人を選ぶと、八分の一、七分の一、六分の一、五分の一を掛けるので、どの順番も同じ確率です。各組にはその順番が24通りずつあるので、順を区別しない組もすべて等確率です。'),
  figure('allocation-example'),
  paragraph('da08-07-observed-difference', 'カードありの達成者を', math('k'), '人とすると、達成者は全体で4人なので、カードなしは', math('4-k'), '人です。図の例では各組2人が達成し、割合の差は0です。'),
  paragraph('da08-r060-observed-criterion', '観測差は1です。条件は', math('D\\ge1'), 'です。'),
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
  paragraph('da08-07-probability-intro', 'この仮定のもとで、観測と同じかそれ以上の差が出る確率を求めます。'),
  paragraph('da08-r060-card-probability-symbol', 'この確率を', math('p_C'), 'とします。'),
  equation('da08-07-probability', 6, 'p_C', '=', choice('da08-r060-card-probability')),
  formula('da08-r060-card-percent', math('\\begin{aligned}1\\div70&=0.014285\\ldots\\\\&\\approx0.0143=1.43\\%\\end{aligned}')),
  paragraph('da08-07-rule', '判定には正確な分数を使います。'),
  formula('da08-r060-card-threshold-fraction', math('5\\%=\\frac5{100}=\\frac1{20}')),
  paragraph('da08-r060-card-threshold-intro', '分子は同じ1です。分母を比べます。'),
  formula('da08-07-threshold', math('\\dfrac{1}{70}\\;'), choice('da08-r060-card-threshold'), math('\\;\\dfrac{1}{20}')),
  paragraph('explain-da08-r035-test-decision', math('p_C<5\\%'), 'は式(1)の条件を満たします。'),
  paragraph('da08-r060-card-conclusion-intro', '最初に置いた仮定の判定に戻ります。'),
  paragraph('ask-da08-r035-test-decision', 'この実験では', choice('da08-r035-test-decision')),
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
  item('da08-01', '式で使う仮定', '各回の表の確率は1/2で、互いに独立', {
    '各回の表の確率は1/2で、直前の面が次にも出る': '前の面を知っても、次の回の確率が変わるかを確かめます。',
    '各回の表の確率は1/4で、互いに独立': '表と裏は同じ確率で、二つを足すと1になります。',
  }, '一回分の確率と、直前の結果が次に影響するかを別々に見ます。', { scaffoldLevel: 'strong' }),
  item('da08-02', '判断基準を固定する時点', '結果を知る前', {
    '結果を見てから': '結果に合わせて境目を変えると、同じ実験結果でも結論が変わることを考えます。',
  }, '固定するものは判定の条件、あとで得るものは記録です。二つの手順を並べます。'),
  item('da08-r060-four-tail', '観測と同じかそれ以上の並び', '表・表・表・表だけ', {
    '全て表と全て裏': '全て裏の並びで表は何回か、観測した回数と比べます。',
    '表が3回または4回の並び': '観測した回数を下限にします。',
  }, '四つの位置で表を数え、4回以上の条件に当てはめます。'),
  item('da08-r008-coin-exponent', '積の因子の個数', '4', {
    '2': '一回の結果の種類と、投げた回数を分けます。',
    '8': '積の因子を、1回目から順に対応づけます。',
  }, '四つの位置と因子が一対一に対応するかを見直します。', { answerType: 'formula', purpose: 'representation-link' }),
  item('da08-03', '4回の実験で観測と同じかそれ以上になる確率', '1/16', {
    '1/4': '分母の4は投げた回数です。投げた順で区別した全結果の数を見直します。',
    '2/16': '分子は表が4回以上の並びの個数です。',
  }, '全結果のまとまりと、その中で条件に入る並びを区別します。', { purpose: 'transfer' }),
  item('da08-r060-four-threshold', '6.25%と5%の大小', '>', {
    '<': '両方の整数部分を比べます。',
    '=': '6.25と5を数直線上で照らします。',
  }, '6.25%は6%より大きい値です。6%を5%と比べます。', { answerType: 'formula' }),
  item('da08-04', '4回の記録からの判定', 'この基準では棄却せず、判断を保留する', {
    '棄却する': '条件を満たすときに行う操作を、式(1)で見直します。',
    '公平だと証明できた': 'この基準は仮定を退けるかを決めるものです。',
  }, '観測した記録から言える範囲までを結論にします。'),
  item('da08-r060-five-probability', '5回の実験で観測と同じかそれ以上になる確率', '\\dfrac{1}{32}', {
    '\\dfrac{1}{16}': '16通りは何回投げたときかを確認します。',
    '\\dfrac{5}{32}': '分子で数えるのは投げた回数か、条件を満たす並びの個数かを確認します。',
  }, '全結果の数と、表5回以上の並びの数を分けて、式に入れます。', { answerType: 'formula' }),
  item('da08-r060-five-threshold', '3.125%と5%の大小', '<', {
    '>': '両方の整数部分を比べます。',
    '=': '3.125と5を数直線上で照らします。',
  }, '3.125%は4%より小さい値です。4%を5%と比べます。', { answerType: 'formula' }),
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
  revision: 6,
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
        alt: "硬貨を4回投げる樹形図。各回に表と裏の枝があり、右端に出た順と表の回数を示す。",
        answerLayers: {
          width: 408,
          height: 485,
          images: [{
            id: 'all-heads',
            src: '/assets/math/textbook/data-analysis/da08/four-tosses.svg',
            alt: "4回とも表になる1通りの経路を強調。",
            afterItemIds: ['da08-r060-four-tail', 'da08-r008-coin-exponent', 'da08-03'],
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
