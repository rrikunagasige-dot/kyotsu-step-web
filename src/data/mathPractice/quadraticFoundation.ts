import type { MathPracticeSourceBlank, MathPracticeSourceQuestion } from './source'

type Copy = [ja: string, zh: string]
type Choice = [label: Copy, hint?: Copy]
type Decision = { id: string; prompt: Copy; choices: Choice[]; answer: number; explanation: Copy }
type Part = { stem: Copy; decisions: Decision[] }

const both = (text: string): Copy => [text, text]
const math = (value: string): Copy => both('$' + value + '$')
const option = (label: Copy, hint?: Copy): Choice => [label, hint]
const decision = (id: string, prompt: Copy, answer: number, explanation: Copy, ...choices: Choice[]): Decision =>
  ({ id, prompt, answer, explanation, choices })

const quadrants: Copy[] = [['第1象限', '第一象限'], ['第2象限', '第二象限'], ['第3象限', '第三象限'], ['第4象限', '第四象限']]
const coordinates = ['(5,2)', '(-3,-5)', '(-4,6)', '(8,-3)']
const quadrantParts: Part[] = [0, 2, 1, 3].map((answer, index) => {
  const [x, y] = coordinates[index].slice(1, -1).split(',').map(Number)
  const explanation: Copy = [
    '横は' + (x > 0 ? '右' : '左') + '、縦は' + (y > 0 ? '上' : '下') + 'です。',
    '横向在' + (x > 0 ? '右侧' : '左侧') + '，纵向在' + (y > 0 ? '上方' : '下方') + '。',
  ]
  return {
    stem: math(coordinates[index]),
    decisions: [decision('quadrant', ['点がある象限は？', '点位于哪个象限？'], answer, explanation,
      ...quadrants.map((label, n) => {
        const left = n === 1 || n === 2
        const up = n < 2
        const hint: Copy = left !== (x < 0)
          ? ['第1座標の符号から、原点の左右を見直そう。', '根据第一坐标的符号，重新判断点在原点的左侧还是右侧。']
          : up !== (y > 0)
            ? ['第2座標の符号から、横軸の上下を見直そう。', '根据第二坐标的符号，重新判断点在横轴上方还是下方。']
            : explanation
        return option(label, hint)
      }))],
  }
})

const graphParts: Part[] = [{
  stem: math('y=2x-2'),
  decisions: [
    decision('y-intercept', ['縦軸と交わる点は？', '图像与纵轴交于哪一点？'], 1, both('$x=0\\Rightarrow y=-2$'),
      option(math('(-2,0)'), ['縦軸上では第1座標が0です。', '纵轴上的点第一坐标为0。']),
      option(math('(0,-2)')), option(math('(0,2)'), ['定数項の負号を残そう。', '保留常数项的负号。'])),
    decision('x-intercept', ['横軸と交わる点は？', '图像与横轴交于哪一点？'], 2,
      ['横軸上では $y=0$。2点を通る直線がグラフです。', '横轴上 $y=0$。图像是通过这两点的直线。'],
      option(math('(-1,0)'), ['定数項を右辺に移すと $2x=2$ です。', '移项后得到 $2x=2$。']),
      option(math('(0,1)'), ['横軸上では第2座標が0です。', '横轴上的点第二坐标为0。']), option(math('(1,0)'))),
  ],
}, {
  stem: math('y=-2x^2'),
  decisions: [
    decision('vertex', ['軸と頂点の組は？', '对称轴和顶点是什么？'], 0,
      ['原点からの移動はないので、軸は $x=0$ です。', '没有平移，对称轴为 $x=0$。'],
      option(math('x=0,\\ (0,0)')), option(math('y=0,\\ (0,0)'), ['左右に対称なので、軸は縦の直線です。', '图像左右对称，因此对称轴为竖直直线。']),
      option(math('x=0,\\ (0,-2)'), ['$x=0$ を代入して頂点の高さを確認しよう。', '代入 $x=0$ 检查顶点的纵坐标。'])),
    decision('symmetric-points', ['入力が $-1,1$ のときの2点は？', '输入为 $-1,1$ 时对应哪两点？'], 1,
      ['二乗が等しいので、2点の高さは等しくなります。', '平方相同，因此两点的纵坐标相同。'],
      option(math('(-1,2),\\ (1,-2)'), ['負数も括弧に入れて二乗しよう。', '先将负数置于括号中再平方。']),
      option(math('(-1,-2),\\ (1,-2)')), option(math('(-1,2),\\ (1,2)'), ['二乗した後で負の係数を掛けます。', '平方后还要乘以负系数。'])),
    decision('opening', ['放物線はどちらに開く？', '抛物线开口朝哪个方向？'], 2,
      ['二次の係数が負なので、頂点より下に開きます。', '二次项系数为负，抛物线向下开口。'],
      option(['上向き', '向上'], ['頂点以外の2点は頂点より下にあります。', '已确定的两点都在顶点下方。']),
      option(['右向き', '向右'], ['$x$ を左右に動かしても同じ高さになるので、縦軸に関して対称です。', '在 $x$ 轴上向左右等距移动时高度相同，图像关于纵轴对称。']),
      option(['下向き', '向下'])),
  ],
}]

export const quadraticRangeRows = [
  { m: 2, b: 3, left: -1, right: 1, openLeft: false, openRight: false },
  { m: -2, b: 3, left: -1, right: 2, openLeft: false, openRight: false },
  { m: 3, b: 1, left: -2, right: 1, openLeft: false, openRight: true },
  { m: -3, b: -2, left: -3, right: -1, openLeft: true, openRight: false },
  { m: -1, b: 4, left: -1, right: null, openLeft: true, openRight: true },
  { m: 0.5, b: -1, left: null, right: 4, openLeft: true, openRight: false },
] as const

const rangeStems = [
  'y=2x+3\\quad(-1\\le x\\le1)', 'y=-2x+3\\quad(-1\\le x\\le2)',
  'y=3x+1\\quad(-2\\le x<1)', 'y=-3x-2\\quad(-3<x\\le-1)',
  'y=-x+4\\quad(x>-1)', 'y=\\tfrac12x-1\\quad(x\\le4)',
]
const intervals = [
  ['1\\le y\\le5','1<y<5','y\\le5'],
  ['-1\\le y\\le5','-1\\le y<5','y\\ge-1'],
  ['-5\\le y<4','-5\\le y\\le4','-5<y\\le4'],
  ['1\\le y<7','1<y\\le7','1\\le y\\le7'],
  ['y<5','y\\le5','y>5'],
  ['y\\le1','y<1','y\\ge1'],
]
const maximum: (number | null)[] = [5,5,null,null,null,1]
const minimum: (number | null)[] = [1,-1,-5,1,null,null]
const rangeParts: Part[] = quadraticRangeRows.map((row, index) => {
  const endpoints = [row.left, row.right].filter((x) => x !== null)
  const values = endpoints.map((x) => row.m * x + row.b)
  const endpointsPrompt: Copy = [
    endpoints.length === 2 ? '左端・右端の境界の高さを順に求めよう。' : '有限な端の境界の高さを求めよう。',
    endpoints.length === 2 ? '依次求左、右边界处的纵坐标。' : '求有限边界处的纵坐标。',
  ]
  const endOptions = endpoints.length === 2
    ? [values.join(',\\ '), [...values].reverse().join(',\\ '), [values[0], values[1] + 1].join(',\\ ')]
    : [String(values[0]), String(-values[0]), String(values[0] + 1)]
  const labels = (max: number | null, min: number | null): Copy => [
    '最大' + (max ?? 'なし') + '、最小' + (min ?? 'なし'),
    '最大值：' + (max ?? '不存在') + '，最小值：' + (min ?? '不存在'),
  ]
  const extreme = [
    labels(maximum[index], minimum[index]),
    labels(maximum[index] === null ? Math.max(...values) : null, minimum[index]),
    labels(maximum[index], minimum[index] === null ? Math.min(...values) : null),
  ]
  const direction = row.m > 0 ? 0 : 1
  return {
    stem: math(rangeStems[index]),
    decisions: [
      decision('direction', ['この範囲で直線はどう変化する？', '直线在指定范围内如何变化？'], direction,
        ['傾きの符号から、左右の高さの関係を判断できます。', '斜率的符号决定左右两侧纵坐标的大小关系。'],
        option(['増加する', '递增'], ['傾きが負なら右に進むほど下がります。', '斜率为负时，向右移动纵坐标变小。']),
        option(['減少する', '递减'], ['傾きが正なら右に進むほど上がります。', '斜率为正时，向右移动纵坐标变大。']),
        option(['一定', '恒定'], ['傾きは0ですか。', '斜率是0吗？'])),
      decision('boundary-values', endpointsPrompt, 0,
        ['端を含まない場合も、境界の高さを計算できます。', '即使不包含端点，也可以算出边界的纵坐标。'],
        option(math(endOptions[0])),
        option(math(endOptions[1]), ['左と右を区別し、有限な端だけなら代入時の符号を確認しよう。', '区分左右；只有一个有限端点时，检查代入的符号。']),
        option(math(endOptions[2]), ['代入後に傾きとの積と定数項を確認しよう。', '代入后检查斜率与横坐标的乘积以及常数项。'])),
      decision('range', ['値域は？', '值域是什么？'], 0,
        ['境界の高さは、対応する端の入力を含むときだけ値域に含まれます。', '只有定义域包含相应端点时，边界的纵坐标才属于值域。'],
        option(math(intervals[index][0])),
        option(math(intervals[index][1]), ['元の定義域の不等号に等号があるか見直そう。', '检查原定义域的端点是否带等号。']),
        option(math(intervals[index][2]), ['傾きと端の開閉から、値が伸びる向きと境界を見直そう。', '根据斜率及端点的开闭，检查延伸方向和边界。'])),
      decision('extrema', ['最大値と最小値は？', '最大值与最小值是什么？'], 0,
        ['範囲に含まれる上端が最大値、範囲に含まれる下端が最小値です。', '值域中实际取得的上端是最大值，实际取得的下端是最小值。'],
        option(extreme[0]), option(extreme[1], ['上側に端があるか、実際に取れるかを確認しよう。', '检查值域是否有上端，以及上端能否取到。']),
        option(extreme[2], ['下側に端があるか、実際に取れるかを確認しよう。', '检查值域是否有下端，以及下端能否取到。'])),
    ],
  }
})

const equationParts: Part[] = [
  {
    stem: ['直線 $y=ax+b$ で、$x=-2$ のとき $y=5$、$x=1$ のとき $y=2$。', '直线 $y=ax+b$ 在 $x=-2$ 时 $y=5$，在 $x=1$ 时 $y=2$。'],
    decisions: [
      decision('substitute', ['2組を代入した式は？', '代入两组坐标后得到什么方程？'], 1,
        ['各組の $x,y$ を一緒に代入します。', '将每一组的 $x,y$ 一起代入。'],
        option(math('-2a+b=2,\\ a+b=5'), ['対応する出力を入れ替えないようにしよう。', '不要交换两组对应的输出。']),
        option(math('-2a+b=5,\\ a+b=2')), option(math('2a+b=5,\\ a+b=2'), ['最初の入力は $-2$ です。', '第一个输入是 $-2$。'])),
      decision('solve', ['$(a,b)$ は？', '$(a,b)$ 是什么？'], 0,
        ['後の式から前の式を引くと $3a=-3$。$a=-1$ を戻すと $b=3$ です。', '后式减前式得 $3a=-3$。代回 $a=-1$ 得 $b=3$。'],
        option(math('(-1,3)')), option(math('(1,1)'), ['2つの式の差を、両辺で同じ順に取ろう。', '两边相减时保持相同的顺序。']),
        option(math('(-1,1)'), ['決まった傾きを式に戻して切片を求めよう。', '将斜率代回方程求截距。'])),
    ],
  }, {
    stem: ['直線 $y=ax+b$ が $(-1,-1)$ と $(3,1)$ を通る。', '直线 $y=ax+b$ 通过 $(-1,-1)$ 和 $(3,1)$。'],
    decisions: [
      decision('substitute', ['2点を代入した式は？', '代入两点后得到什么方程？'], 2,
        ['座標は $(x,y)$ の順です。', '坐标按 $(x,y)$ 的顺序代入。'],
        option(math('a+b=-1,\\ 3a+b=1'), ['最初の点の横座標は $-1$ です。', '第一点的横坐标为 $-1$。']),
        option(math('-a+b=-1,\\ a+b=3'), ['2番目の点の横座標と縦座標を確認しよう。', '检查第二点的横、纵坐标。']),
        option(math('-a+b=-1,\\ 3a+b=1'))),
      decision('solve', ['$(a,b)$ は？', '$(a,b)$ 是什么？'], 1,
        ['式の差より $4a=2$。$a=1/2$ を代入すると $b=-1/2$ です。', '两式相减得 $4a=2$。代入 $a=1/2$ 得 $b=-1/2$。'],
        option(math('(1,-2)'), ['横の差は $3-(-1)=4$ です。', '横坐标之差是 $3-(-1)=4$。']),
        option(math('(1/2,-1/2)')), option(math('(1/2,-1)'), ['与えられた点の高さと切片を区別しよう。', '区分已知点的纵坐标和截距。'])),
    ],
  },
]

const inverseStems = [
  'y=3x+b\\quad(a\\le x\\le4),\\quad1\\le y\\le19',
  'y=ax+b\\quad(1\\le x\\le3),\\quad0\\le y\\le1,\\quad a<0',
  'y=ax+b\\quad(1<x\\le3),\\quad1\\le y<5',
  'y=ax+b\\quad(0\\le x\\le2),\\quad-2\\le y\\le4',
]
const inverseMatches = [
  ['a\\mapsto1,\\ 4\\mapsto19','a\\mapsto19,\\ 4\\mapsto1','a\\mapsto1,\\ 4\\mapsto1'],
  ['1\\mapsto1,\\ 3\\mapsto0','1\\mapsto0,\\ 3\\mapsto1','1\\mapsto1,\\ 3\\mapsto1'],
  ['1\\mapsto5,\\ 3\\mapsto1','1\\mapsto1,\\ 3\\mapsto5','1\\mapsto5,\\ 3\\mapsto5'],
]
const inverseResults = [
  ['(-2,7)','(2,7)','(-2,-7)'],
  ['(-1/2,3/2)','(1/2,-1/2)','(-1/2,1/2)'],
  ['(-2,7)','(2,-1)','(-2,5)'],
  ['(3,-2),\\ (-3,4)','(3,-2)','(-3,4)'],
]
const inverseExplanations: Copy[] = [
  ['$3\\cdot4+b=19$ から $b=7$。$3a+7=1$ から $a=-2$。この $a$ は左端です。', '由 $3\\cdot4+b=19$ 得 $b=7$，由 $3a+7=1$ 得 $a=-2$。这里的 $a$ 是左端点。'],
  ['$a+b=1,\\ 3a+b=0$ を解くと $(a,b)=(-1/2,3/2)$ です。', '解 $a+b=1,\\ 3a+b=0$ 得 $(a,b)=(-1/2,3/2)$。'],
  ['$a+b=5,\\ 3a+b=1$ を解くと $(a,b)=(-2,7)$。$x=1$ は境界で範囲外です。', '解 $a+b=5,\\ 3a+b=1$ 得 $(a,b)=(-2,7)$。边界 $x=1$ 不属于定义域。'],
  ['増加なら $b=-2,\\ 2a+b=4$。減少なら $b=4,\\ 2a+b=-2$。どちらも元の値域になります。', '若递增，$b=-2,\\ 2a+b=4$；若递减，$b=4,\\ 2a+b=-2$。两组都满足原值域条件。'],
]
const inverseParts: Part[] = inverseStems.map((stem, index) => ({
  stem: math(stem),
  decisions: [
    index === 3
      ? decision('matching', ['傾きについて考える必要があるのは？', '斜率应考虑哪些情形？'], 2,
        ['定義域・値域とも両端を含むため、どちらの増減も候補です。', '定义域和值域都包含两端，因此递增和递减均须考虑。'],
        option(['増加だけ', '只有递增'], ['傾きが負でも両端を逆に対応させられます。', '斜率为负时可反向对应两端。']),
        option(['減少だけ', '只有递减'], ['傾きが正でも両端を対応させられます。', '斜率为正时也能对应两端。']),
        option(['増加と減少の両方', '递增和递减两种情形']))
      : decision('matching', ['定義域と値域の端の対応は？', '定义域和值域的端点如何对应？'], 0,
        index === 2 ? ['含まれない境界どうしが対応するため、減少します。', '两个不包含的边界相互对应，因此函数递减。']
          : ['傾きの符号で、左端と右端の高さを対応させます。', '根据斜率的符号对应左右端点的纵坐标。'],
        option(math(inverseMatches[index][0])),
        option(math(inverseMatches[index][1]), ['増減の向きと、どちら側の端を含むかを確かめよう。', '确认增减方向及哪一端属于相应范围。']),
        option(math(inverseMatches[index][2]), ['異なる2つの端の高さが同じなら、値域は一点になります。', '若两个端点高度相同，值域只有一个值。'])),
    decision('solve', ['条件を満たす $(a,b)$ を求めよう。', '求满足条件的 $(a,b)$。'], 0, inverseExplanations[index],
      option(math(inverseResults[index][0])),
      option(math(inverseResults[index][1]), index === 3
        ? ['増加の場合に加えて減少の場合も求めよう。', '除了递增，还要检查递减情形。']
        : ['端の対応を使って、元の条件へ代入しよう。', '使用端点的对应关系，代入原条件检查。']),
      option(math(inverseResults[index][2]), index === 3
        ? ['減少の場合に加えて増加の場合も求めよう。', '除了递减，还要检查递增情形。']
        : ['求めた定数で端の高さが両方合うか確認しよう。', '用得到的常数检查两端的纵坐标。'])),
  ],
}))

const questions: { number: number; title: Copy; prompt: Copy; parts: Part[] }[] = [
  { number: 124, title: ['座標と象限', '坐标与象限'], prompt: ['各点がどの象限にあるかを答えよう。', '判断各点所在的象限。'], parts: quadrantParts },
  { number: 125, title: ['直線と放物線を描く', '绘制直线与抛物线'], prompt: ['それぞれの関数のグラフを描こう。', '绘制各函数的图像。'], parts: graphParts },
  { number: 126, title: ['グラフ・値域・最大と最小', '图像、值域与最值'], prompt: ['指定範囲でグラフを描き、値域と、存在する最大値・最小値を求めよう。', '在指定范围绘图，求值域及存在的最大值、最小值。'], parts: rangeParts },
  { number: 127, title: ['通る点から直線を決める', '根据点确定直线'], prompt: ['$a,b$ を求めよう。', '求 $a,b$。'], parts: equationParts },
  { number: 128, title: ['値域から定数を求める', '根据值域求常数'], prompt: ['定義域と値域をもとに $a,b$ を求めよう。', '根据定义域和值域求 $a,b$。'], parts: inverseParts },
]

export const quadraticPracticeTargets = Object.fromEntries(questions.map(({ number, parts }) => [
  'math-practice-' + number,
  parts.map((part, i) => ({
    id: 'p' + (i + 1),
    kicker: { ja: '小問 ' + (i + 1), zh: '小题 ' + (i + 1) },
    label: { ja: part.stem[0], zh: part.stem[1] },
    blankIds: part.decisions.map((entry) => 'p' + (i + 1) + '-' + entry.id),
  })),
]))

function createQuestion(entry: typeof questions[number], locale: 0 | 1): MathPracticeSourceQuestion {
  const problem: MathPracticeSourceQuestion['problem'] = [
    { type: 'text', text: entry.prompt[locale] },
    ...entry.parts.map((part, index) => ({ type: 'text' as const, text: '(' + (index + 1) + ') ' + part.stem[locale] })),
  ]
  const guide: MathPracticeSourceQuestion['guide'] = []
  const blanks: MathPracticeSourceBlank[] = []
  const simulation: MathPracticeSourceQuestion['simulation'] = []
  entry.parts.forEach((part, index) => {
    const prefix = 'p' + (index + 1) + '-'
    part.decisions.forEach((item, step) => {
      const id = prefix + item.id
      const offset = (entry.number + index + step) % item.choices.length
      const choices = item.choices.map(([label, hint], i) => ({
        id: 'c' + (i + 1), label: label[locale], correct: i === item.answer,
        ...(i !== item.answer && hint ? { wrongReason: hint[locale] } : {}),
      }))
      const ordered = [...choices.slice(offset), ...choices.slice(0, offset)]
      blanks.push({ id, prompt: item.prompt[locale], choices: ordered, explanation: item.explanation[locale],
        skillTag: 'condition-reading', knowledgeTags: ['quadratic-foundation'] })
      guide.push({ type: 'blank', blankId: id })
      guide.push({ type: 'content', blocks: [{ type: 'text', text: item.explanation[locale] }] })
      if (step === part.decisions.length - 1) {
        simulation.push({ id, label: '(' + (index + 1) + ')', prompt: item.prompt[locale],
          answerType: 'single-choice', choices: ordered, score: 1, estimatedSeconds: 45,
          knowledgeTags: ['quadratic-foundation'], skillTags: ['condition-reading'] })
      }
    })
  })
  return {
    problemNo: entry.number, section: 'quadratic-foundation', sectionTitle: locale === 0 ? '関数とグラフ' : '函数与图像',
    title: entry.title[locale], estimatedSeconds: entry.parts.length * 90,
    knowledgeTags: ['quadratic-foundation'], skillTags: ['condition-reading'],
    problem, guide, blanks, simulation,
    fullExplanation: entry.parts.map((part, index) =>
      '(' + (index + 1) + ') ' + part.decisions.map((item) =>
        item.choices[item.answer][0][locale] + '。' + item.explanation[locale]).join(' ')).join('\n'),
  }
}

export const quadraticPracticeSource = questions.map((entry) => createQuestion(entry, 0))
export const quadraticPracticeSourceZh = questions.map((entry) => createQuestion(entry, 1))
