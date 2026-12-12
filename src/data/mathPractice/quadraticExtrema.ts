import { applyPracticePartRevisions, both, createPracticeQuestion, decision, math, option, practiceTargets, withDerivation } from './quadraticAuthoring'
import type { Copy, Part, PracticeQuestion } from './quadraticAuthoring'
import { extremaRevisions } from './quadraticRevision124173'

type Step = ReturnType<typeof decision>
const axisHint: Copy = ['平方完成した式の括弧が0になる入力を探します。', '找出配方后使括号为0的自变量。']
const endHint: Copy = ['定義域の不等号を読み、端の値が実際に取れるか確認します。', '查看定义域的不等号，确认端点值能否取到。']
const distanceHint: Copy = ['軸から候補点までの距離をそれぞれ比べます。', '分别比较各候选点到对称轴的距离。']
const substituteHint: Copy = ['候補の入力を元の式へ代入して、出力を求めます。', '把候选自变量代入原式求函数值。']

function choose(id: string, prompt: Copy, answer: Copy, wrongA: Copy, wrongB: Copy, explanation: Copy, hintA: Copy, hintB: Copy): Step {
  return decision(id, prompt, 0, explanation, option(answer), option(wrongA, hintA), option(wrongB, hintB))
}

function formula(id: string, prompt: Copy, answer: string, wrongA: string, wrongB: string, explanation: Copy, hintA = substituteHint, hintB = axisHint): Step {
  return choose(id, prompt, math(answer), math(wrongA), math(wrongB), explanation, hintA, hintB)
}

const part = (stem: Copy, ...decisions: Step[]): Part => ({ stem, decisions })
const question = (number: number, title: Copy, prompt: Copy, parts: Part[]): PracticeQuestion => ({ number, title, prompt, parts })
const extremaPrompt: Copy = ['最大値・最小値が存在するかを調べ、取るときの値と入力を求めよう。', '判断最大值与最小值是否存在，并求出对应的函数值及自变量。']
const axisPrompt: Copy = ['放物線の軸は？', '抛物线的对称轴是什么？']
const inputPrompt: Copy = ['値を計算するために先に確かめる入力は？', '计算函数值前，应该先确认哪些自变量？']
const resultPrompt: Copy = ['最大値・最小値と、それを取る入力の組は？', '最大值、最小值及对应自变量是哪一组？']
const format = (expr: string) => expr.split('/').length === 2 && /^-?\d+\/\d+$/.test(expr)
  ? expr.replace(/^(-?)(\d+)\/(\d+)$/, '$1\\frac{$2}{$3}') : expr
const showPair = (value: string, input: string) => '$' + format(value) + '\\;(x=' + input.split(',').map(format).join(',') + ')$'
type Extreme = readonly [value: string, input: string]
const none = ['', ''] as const
function result(max: Extreme, min: Extreme): Copy {
  const maxText = max[0] ? showPair(...max) : ''
  const minText = min[0] ? showPair(...min) : ''
  return [
    '最大値 ' + (maxText || 'なし') + '、最小値 ' + (minText || 'なし'),
    '最大值 ' + (maxText || '不存在') + '，最小值 ' + (minText || '不存在'),
  ]
}

const unbounded = [
  ['x^2-4x-4', '2', '-8', true, '(x-2)^2-8'],
  ['-x^2+2x-3', '1', '-2', false, '-(x-1)^2-2'],
  ['3x^2+12x-6', '-2', '-18', true, '3(x+2)^2-18'],
  ['2x^2-4x+5', '1', '3', true, '2(x-1)^2+3'],
  ['2(x-1)(x+4)', '-3/2', '-25/2', true, '2(x+3/2)^2-25/2'],
  ['-\\frac12 x^2+x', '1', '1/2', false, '-\\frac12(x-1)^2+\\frac12'],
] as const
const unboundedParts = unbounded.map(([expression, axis, height, up, completed]) => {
  const vertex = [height, axis] as const
  const firstExample = expression === 'x^2-4x-4'
  return part(math('y=' + expression),
    ...(firstExample ? [withDerivation(formula('square-constant', ['平方を作るために補う定数は？', '应补上哪个常数来构成完全平方？'], '4', '-4', '2',
      ['括弧の中に加えた $4$ を外側で引くので、元の式と等しいままです。', '括号内加了 $4$，再从括号外减去 $4$，所以值保持不变。'],
      ['足す数は、一次の係数の半分を二乗した値です。', '要加的是一次项系数的一半的平方。'],
      ['$-4$ の半分の $-2$ を二乗します。', '把 $-4$ 的一半 $-2$ 平方。']), {
      before: [['二乗が $0$ になるところで最小値を調べられるよう、平方を作ります。', '先配出平方，这样就能用平方项等于 $0$ 时的情况来判断最小值。']],
      expression: ['y=(x^2-4x+', ')-(-2)^2-4'],
      after: [both('$y=(x-2)^2-4-4$'), both('$y=(x-2)^2-8$')],
    })] : []),
    withDerivation(formula('axis', axisPrompt, 'x=' + format(axis), 'x=' + format(axis.startsWith('-') ? axis.slice(1) : '-' + axis), 'x=0',
      firstExample ? ['平方の中が $0$ になる入力が、対称軸の位置を決めます。', '使平方括号内等于 $0$ 的自变量，决定了对称轴的位置。']
        : both('$y=' + completed + '$'), axisHint, axisHint), firstExample ? { expression: ['(x-2)^2=0\\quad\\Longrightarrow', ''] } : {}),
    withDerivation(choose('result', resultPrompt, up ? result(none, vertex) : result(vertex, none),
      up ? result(vertex, none) : result(none, vertex), result(vertex, vertex),
      up ? ['上向きで頂点が最も低く、両側で値は際限なく大きくなります。', '开口向上，顶点最低，函数值向两侧可以无限增大。']
        : ['下向きで頂点が最も高く、両側で値は際限なく小さくなります。', '开口向下，顶点最高，函数值向两侧可以无限减小。'],
      ['二次の係数の符号を見て、頂点が高い側か低い側かを確かめます。', '根据二次项系数的符号判断顶点是最高点还是最低点。'],
      ['定義域は実数全体です。頂点と反対側に値の限界があるか考えます。', '定义域为全体实数，思考与顶点相反一侧的函数值是否有界。']), firstExample ? {
      before: [[
        '平方項は $0$ 以上です。対称軸から離れていくと、この項はどこまで大きくなりますか。',
        '平方项不小于 $0$。离对称轴越来越远时，这一项能增大到哪里？',
      ]],
    } : {}),
  )
})

export type ExtremaInterval = { a: number; b: number; c: number; left: number; right: number; leftClosed: boolean; rightClosed: boolean }
type Fixed = ExtremaInterval & { stem: string; axis: string; max: Extreme; min: Extreme; other: Extreme; explanation: Copy }
const fixedRows: Record<number, Fixed[]> = {
  145: [
    { stem: '-x^2\\quad(-2\\le x\\le3)', a: -1, b: 0, c: 0, left: -2, right: 3, leftClosed: true, rightClosed: true, axis: '0', max: ['0','0'], min: ['-9','3'], other: ['-4','-2'],
      explanation: ['頂点は区間内。軸から遠い右端の値は−9、左端は−4です。', '顶点位于区间内。离轴更远的右端函数值为−9，左端为−4。'] },
    { stem: 'x^2+4x\\quad(-1\\le x\\le1)', a: 1, b: 4, c: 0, left: -1, right: 1, leftClosed: true, rightClosed: true, axis: '-2', max: ['5','1'], min: ['-3','-1'], other: ['-4','-2'],
      explanation: ['頂点は定義域の左外。区間全体で増加するので、左右の端でそれぞれ最小・最大です。', '顶点位于区间左侧。函数在整个区间递增，左右端分别取得最小值和最大值。'] },
    { stem: 'x^2+2x-3\\quad(-3\\le x\\le1)', a: 1, b: 2, c: -3, left: -3, right: 1, leftClosed: true, rightClosed: true, axis: '-1', max: ['0','-3,1'], min: ['-4','-1'], other: ['0','1'],
      explanation: ['両端は軸から2ずつ離れ、どちらも高さ0です。頂点の高さは−4です。', '两端到轴的距离均为2，函数值均为0。顶点的函数值是−4。'] },
    { stem: '-\\frac12 x^2+2x-1\\quad(-2\\le x\\le5)', a: -0.5, b: 2, c: -1, left: -2, right: 5, leftClosed: true, rightClosed: true, axis: '2', max: ['1','2'], min: ['-7','-2'], other: ['-7/2','5'],
      explanation: ['下向きなので、頂点で最大、軸から遠い左端で最小です。', '抛物线开口向下，在顶点取得最大值，在离轴更远的左端取得最小值。'] },
  ],
  146: [
    { stem: '-2x^2-4x+1\\quad(-2\\le x<1)', a: -2, b: -4, c: 1, left: -2, right: 1, leftClosed: true, rightClosed: false, axis: '-1', max: ['3','-1'], min: none, other: ['-5','1'],
      explanation: ['頂点の高さは3。右端の−5には近づきますが、右端は範囲外なので最小値はありません。', '顶点的函数值为3。函数值趋近右端的−5，但右端不在定义域内，因此没有最小值。'] },
    { stem: 'x^2+3x+3\\quad(0<x\\le2)', a: 1, b: 3, c: 3, left: 0, right: 2, leftClosed: false, rightClosed: true, axis: '-3/2', max: ['13','2'], min: none, other: ['3','0'],
      explanation: ['この区間で増加します。左端の高さ3は取れず、右端では13を取ります。', '函数在这一区间递增，不能取到左端的3，但可以取到右端的13。'] },
    { stem: '3(x+1)(x-2)\\quad(0<x\\le3)', a: 3, b: -3, c: -6, left: 0, right: 3, leftClosed: false, rightClosed: true, axis: '1/2', max: ['12','3'], min: ['-27/4','1/2'], other: ['-6','0'],
      explanation: ['開端の高さ−6より頂点は低く、右端の高さ12は区間内で取れます。両方の極値が存在します。', '顶点比开端的−6低，右端的12可以取到，因此两个极值都存在。'] },
    { stem: '2x^2-x-2\\quad(-1<x<2)', a: 2, b: -1, c: -2, left: -1, right: 2, leftClosed: false, rightClosed: false, axis: '1/4', max: none, min: ['-17/8','1/4'], other: ['4','2'],
      explanation: ['頂点の高さは−17/8。高い側の端の値は4ですが、その端は含まれないため最大値はありません。', '顶点的函数值为−17/8。较高一端的函数值为4，但该端点不包含在定义域内，所以没有最大值。'] },
  ],
}
export const extremaIntervals: Record<number, ExtremaInterval[]> = fixedRows
const fixedParts = (number: number) => fixedRows[number].map((row, index) => {
  const left = row.leftClosed ? '\\le ' : '<'
  const right = row.rightClosed ? '\\le ' : '<'
  const otherResult = number === 146 && !row.max[0] ? result(row.other, row.min)
    : number === 146 && !row.min[0] ? result(row.max, row.other)
      : number === 145 && row.max[1].includes(',') ? result(row.other, row.min)
        : number === 145 && row.axis === '-2' ? result(row.max, row.other) : result(row.other, row.min)
  return part(math('y=' + row.stem),
    formula('domain', ['描く範囲と端点の開閉は？', '定义域及端点的开闭情况是什么？'],
      row.left + left + 'x' + right + row.right,
      row.left + (row.leftClosed ? '<' : '\\le ') + 'x' + right + row.right,
      row.left + left + 'x' + (row.rightClosed ? '<' : '\\le ') + row.right,
      ['等号のある端は黒丸、等号のない端は白丸で表します。', '不等式带等号的端点画实心圆，不带等号的端点画空心圆。'], endHint, endHint),
    withDerivation(formula('axis', axisPrompt, 'x=' + format(row.axis),
      'x=' + (row.axis === '0' ? '1' : format(row.axis.startsWith('-') ? row.axis.slice(1) : '-' + row.axis)), 'x=' + (row.axis === '0' ? '-1' : '0'),
      ['軸が区間に入るかを確かめ、そのうえで端と頂点の値を比べます。', '先检查对称轴是否落在区间内，再比较端点与顶点的函数值。'], axisHint, axisHint),
      number === 146 && index === 0 ? {
        before: [
          both('$y=-2(x^2+2x)+1$'),
          both('$y=-2((x+1)^2-1)+1$'),
          both('$y=-2(x+1)^2+3$'),
        ],
        expression: ['(x+1)^2=0\\quad\\Longrightarrow', ''],
      } : {}),
    withDerivation(choose('result', resultPrompt, result(row.max, row.min), otherResult, result(row.min, row.max),
      row.explanation, number === 146 ? endHint : distanceHint, substituteHint), number === 146 && index === 0 ? {
      before: [
        both('$-2(-2+1)^2+3=1$'), both('$-2(1+1)^2+3=-5$'),
        ['左端の高さ $1$ は取れます。右端の高さ $-5$ は $x$ が $1$ に近づいたときの値で、右端そのものは取りません。', '可以取到左端的纵坐标 $1$。右端的 $-5$ 是 $x$ 趋近 $1$ 时的值，但定义域不包含右端点。'],
        ['区間内では $-1\\le x+1<2$ なので、$(x+1)^2<4$ です。', '区间内有 $-1\\le x+1<2$，故 $(x+1)^2<4$。'],
      ],
    } : {}),
  )
})

const boundaryPrompt: Copy = ['候補が切り替わる境目は？', '候选点切换的临界值是什么？']
const compareResult: Copy = ['場合分けした値は？', '分情况得到的函数值是什么？']
const maxLabel: Copy = ['最大値を求めよう。', '求最大值。']
const minLabel: Copy = ['最小値を求めよう。', '求最小值。']
const piece = (...rows: string[]) => '\\begin{cases}' + rows.join('\\\\') + '\\end{cases}'
type CaseDerivation = { boundary?: Parameters<typeof withDerivation>[1]; result?: Parameters<typeof withDerivation>[1] }
const cases = (st: Copy, boundary: string, wrongA: string, wrongB: string, rows: [string, string, string], why: Copy, explanation: Copy, derive?: CaseDerivation) =>
  part(st, withDerivation(formula('boundary', boundaryPrompt, boundary, wrongA, wrongB, why, distanceHint, axisHint), derive?.boundary ?? {}),
    withDerivation(formula('result', compareResult, rows[0], rows[1], rows[2], explanation, distanceHint, substituteHint), derive?.result ?? {}))
const graphPrompt: Copy = ['グラフの切替点とその高さは？', '图像的分界点及其高度是什么？']
const rangePrompt: Copy = ['変数の範囲は？', '变量的取值范围是什么？']
const expressionPrompt: Copy = ['比べる量を式にすると？', '如何用式子表示要比较的量？']
const finalPrompt: Copy = ['求める値は？', '所求的值是什么？']
const conditionHint: Copy = ['求めた値が、最初に与えられた条件を満たすか確かめます。', '检查求得的值是否满足题目最初给出的条件。']

const originalQuestions: PracticeQuestion[] = [
  question(144, ['実数全体での最大と最小', '全体实数上的最大值与最小值'], extremaPrompt, unboundedParts),
  question(145, ['閉区間で候補を比べる', '比较闭区间的候选点'], extremaPrompt, fixedParts(145)),
  question(146, ['開いた端と取れる値', '开端点与可取得的函数值'], extremaPrompt, fixedParts(146)),
  question(147, ['最小値から定数を決める', '由最小值确定常数'],
    ['最小値が−2となる定数を求め、そのときの最大値を求めよう。', '求使最小值为−2的常数，再求此时的最大值。'], [
      part(math('y=-x^2+6x+c\\quad(1\\le x\\le4)'),
        formula('input', inputPrompt, 'x=1', 'x=3', 'x=4', ['下向きで、軸 $x=3$ から遠い左端で最小になります。', '开口向下，在离对称轴 $x=3$ 更远的左端取得最小值。'], distanceHint, distanceHint),
        formula('constant', ['$c$ は？', '$c$ 等于多少？'], 'c=-7', 'c=3', 'c=-2', both('$y(1)=c+5=-2\\Rightarrow c=-7$')),
        formula('result', maxLabel, '2\\;(x=3)', '-2\\;(x=1)', '1\\;(x=4)', both('$y=-(x-3)^2+2$'))),
    ]),
  question(148, ['右端が動く区間', '右端移动的区间'], both('$y=x^2-2x-1\\quad(0\\le x\\le a,\\ a>0)$'), [
    cases(minLabel, 'a=1', 'a=2', 'a=0', [piece('a^2-2a-1&(0<a<1)', '-2&(a\\ge1)'), piece('-2&(0<a<1)', 'a^2-2a-1&(a\\ge1)'), piece('a^2-2a-1&(0<a<2)', '-2&(a\\ge2)')],
      ['右端が軸 $x=1$ に届くと、右端から頂点へ切り替わります。', '右端移到对称轴 $x=1$ 时，候选点从右端切换到顶点。'],
      ['軸に届く前は $x=a$、届いてからは $x=1$ で最小です。', '到达对称轴之前在 $x=a$ 处取最小值，之后在 $x=1$ 处取得。']),
    cases(maxLabel, 'a=2', 'a=1', 'a=3', [piece('-1&(0<a\\le2)', 'a^2-2a-1&(a>2)'), piece('a^2-2a-1&(0<a\\le2)', '-1&(a>2)'), piece('-1&(0<a\\le1)', 'a^2-2a-1&(a>1)')],
      ['両端と軸 $x=1$ の距離が等しくなる正の $a$ は2です。', '两个端点到对称轴 $x=1$ 等距的正数 $a$ 为2。'],
      ['$a<2$ では $x=0$、$a>2$ では $x=a$。$a=2$ では両端で−1です。', '$a<2$ 时取 $x=0$，$a>2$ 时取 $x=a$。$a=2$ 时两端均为−1。']),
  ]),
  question(149, ['固定区間で軸を動かす', '固定区间中移动对称轴'], both('$y=3x^2-6ax+2\\quad(0\\le x\\le2)$'), [
    cases(minLabel, 'a=0,2', 'a=1', 'a=-2,0', [piece('2&(a<0)', '-3a^2+2&(0\\le a\\le2)', '14-12a&(a>2)'), piece('14-12a&(a<0)', '-3a^2+2&(0\\le a\\le2)', '2&(a>2)'), piece('2&(a\\le1)', '14-12a&(a>1)')],
      ['軸 $x=a$ が区間の左右の端を通る位置で分けます。', '以对称轴 $x=a$ 经过区间左右端的位置作为分界。'],
      ['軸にいちばん近い点は、順に左端 $0$、頂点の入力 $a$、右端 $2$ です。', '离对称轴最近的点依次为左端 $0$、顶点横坐标 $a$、右端 $2$。'], {
        boundary: { before: [both('$y=3(x^2-2ax)+2$'), both('$y=3(x-a)^2-3a^2+2$'), [
          '放物線は上に開き、対称軸は $x=a$ です。区間 $0\\le x\\le2$ の左右端に軸が重なる条件を考えます。',
          '抛物线开口向上，对称轴为 $x=a$。考虑对称轴与区间 $0\\le x\\le2$ 的两个端点重合的条件。',
        ]] },
        result: { before: [[
          '軸が区間より左にあれば左端が近く、右にあれば右端が近くなります。軸が区間内にあれば平方項を $0$ にできます。',
          '对称轴在区间左侧时左端最近，在区间右侧时右端最近。对称轴在区间内时，平方项可以取到 $0$。',
        ], both('$f(0)=2$'), both('$f(a)=2-3a^2$'), both('$f(2)=14-12a$')] },
      }),
    cases(maxLabel, 'a=1', 'a=0,2', 'a=2', [piece('14-12a&(a<1)', '2&(a\\ge1)'), piece('2&(a<1)', '14-12a&(a\\ge1)'), piece('-3a^2+2&(0\\le a\\le2)', '2&\\text{otherwise}')],
      ['両端が軸から等距離になるのは、軸が区間の中央を通るときです。', '对称轴经过区间中点时，两端与轴等距。'],
      ['遠い側は $a<1$ で右端、$a>1$ で左端。$a=1$ では両端で2です。', '$a<1$ 时右端更远，$a>1$ 时左端更远。$a=1$ 时两端均为2。']),
  ]),
  question(150, ['下向きの放物線と動く軸', '开口向下的抛物线与移动的轴'], both('$y=-x^2+4ax-a\\quad(0\\le x\\le2)$'), [
    cases(maxLabel, 'a=0,1', 'a=0,2', 'a=1/2', [piece('-a&(a<0)', '4a^2-a&(0\\le a\\le1)', '7a-4&(a>1)'), piece('7a-4&(a<0)', '4a^2-a&(0\\le a\\le1)', '-a&(a>1)'), piece('-a&(a<1/2)', '7a-4&(a\\ge1/2)')],
      ['軸が左端と重なるのは $2a=0$、右端と重なるのは $2a=2$ のときです。', '对称轴与左端重合时 $2a=0$，与右端重合时 $2a=2$。'],
      ['最大となる入力は区間内で軸に最も近い点です。左から $0,2a,2$ です。', '最大值在区间内离轴最近处取得，自左向右依次是 $0,2a,2$。'], {
        boundary: { before: [both('$y=-(x^2-4ax)-a$'), both('$y=-(x-2a)^2+4a^2-a$'), [
          '放物線は下に開き、対称軸は $x=2a$ です。軸が左右の端に重なる $a$ を調べます。',
          '抛物线开口向下，对称轴为 $x=2a$。求轴与两个端点重合时的 $a$。',
        ], both('$2a=0\\quad\\text{or}\\quad 2a=2$')] },
        result: { before: [[
          '軸が左にあれば左端、区間内にあれば頂点、右にあれば右端が、区間内で軸に最も近い点です。',
          '对称轴在区间左侧、区间内或区间右侧时，区间内最近的点分别是左端、顶点、右端。',
        ], both('$f(0)=-a$'), both('$f(2a)=4a^2-a$'), both('$f(2)=7a-4$')] },
      }),
    cases(minLabel, 'a=1/2', 'a=1', 'a=0,1', [piece('7a-4&(a<1/2)', '-a&(a\\ge1/2)'), piece('-a&(a<1/2)', '7a-4&(a\\ge1/2)'), piece('4a^2-a&(0\\le a\\le1)', '-a&\\text{otherwise}')],
      ['両端の高さが等しくなるところで、最小値を取る端が切り替わります。', '两端等高处，就是取得最小值的端点发生切换的位置。'],
      ['軸から遠い端が最小です。$a=1/2$ では両端で $-1/2$ です。', '距离对称轴较远的端点取最小值。$a=1/2$ 时两端均为 $-1/2$。'], {
        boundary: { before: [[
          '下に開くので、最小値の候補は左右の端です。どちらが低いか、右端の値から左端の値を引いて比べます。',
          '因为抛物线开口向下，最小值只可能在两个端点。用右端值减左端值来比较高低。',
        ], both('$f(0)=-a\\qquad f(2)=7a-4$'), both('$f(2)-f(0)=(7a-4)-(-a)=8a-4$')],
          expression: ['8a-4=0\\quad\\Longrightarrow', ''] },
        result: { before: [[
          '$a<1/2$ なら差は負なので右端が低く、$a>1/2$ なら差は正なので左端が低くなります。',
          '$a<1/2$ 时差为负，所以右端较低；$a>1/2$ 时差为正，所以左端较低。',
        ]] },
      }),
  ]),
  question(151, ['M(a) の式とグラフ', 'M(a) 的表达式与图像'], both('$y=-x^2+2ax\\quad(0\\le x\\le1)$'), [
    cases(['最大値 $M(a)$ を求めよう。', '求最大值 $M(a)$。'], 'a=0,1', 'a=1/2', 'a=-1,0',
      [piece('0&(a<0)', 'a^2&(0\\le a\\le1)', '2a-1&(a>1)'), piece('2a-1&(a<0)', 'a^2&(0\\le a\\le1)', '0&(a>1)'), piece('0&(a<1/2)', '2a-1&(a\\ge1/2)')],
      ['軸 $x=a$ が端 $0,1$ と重なると、最大を取る点が切り替わります。', '当轴 $x=a$ 与端点 $0,1$ 重合时，取最大值的点发生切换。'],
      ['入力 $0,a,1$ を式に入れると、それぞれ $0,a^2,2a-1$ です。', '分别代入 $0,a,1$，得到 $0,a^2,2a-1$。']),
    part(['$b=M(a)$ のグラフを描こう。', '绘制 $b=M(a)$ 的图像。'],
      formula('axis', ['結果の図の横軸と縦軸は？', '结果图的横轴和纵轴是什么？'], '(a,b)', '(x,y)', '(b,a)', ['前の小問で得た最大値を、入力 $a$ に対する出力 $b$ として描きます。', '将上一小题求得的最大值作为输入 $a$ 对应的输出 $b$ 来绘图。']),
      formula('result', ['枝がつながる2点は？', '各段在哪两个点连接？'], '(0,0),(1,1)', '(0,1),(1,0)', '(0,0),(1,2)', ['境界で両側の式に同じ $a$ を代入すると、同じ高さになります。', '将同一个边界值代入两侧的公式，得到同一高度。'])),
  ]),
  question(152, ['負の条件から軸の位置を決める', '由负数条件确定对称轴位置'],
    ['最小値が−11となる $a$ を求めよう。', '求使最小值为−11的 $a$。'], [
      part(math('y=-x^2+2ax+3a\\quad(0\\le x\\le1,\\ a<0)'),
        formula('input', inputPrompt, 'x=1', 'x=a', 'x=0', ['軸 $x=a$ は左外にあり、下向きなので右端が最小です。', '轴 $x=a$ 在区间左边，图像开口向下，右端取得最小值。'], distanceHint, distanceHint),
        formula('result', finalPrompt, 'a=-2', 'a=2', 'a=-11/3', both('$y(1)=5a-1=-11\\Rightarrow a=-2<0$'), conditionHint, substituteHint)),
    ]),
  question(153, ['場合分けの範囲に戻して確認する', '将解代回对应的分类范围'],
    ['最小値が−2となる $a$ を求めよう。', '求使最小值为−2的 $a$。'], [
      part(math('y=x^2-2ax-a\\quad(0\\le x\\le2)'),
        formula('boundary', boundaryPrompt, 'a=0,2', 'a=1', 'a=-2,0', ['軸 $x=a$ が区間に入る位置と出る位置を境目にします。', '以轴 $x=a$ 进入和离开区间的位置为边界。'], distanceHint, axisHint),
        formula('minimum', compareResult, piece('-a&(a<0)', '-a^2-a&(0\\le a\\le2)', '4-5a&(a>2)'),
          piece('4-5a&(a<0)', '-a^2-a&(0\\le a\\le2)', '-a&(a>2)'), piece('-a&(a<1)', '4-5a&(a\\ge1)'),
          ['軸に近い候補は順に左端、頂点、右端です。それぞれの値を−2とおきます。', '离轴最近的候选点依次为左端、顶点、右端。分别令对应函数值等于−2。'], distanceHint, substituteHint),
        formula('result', finalPrompt, 'a=1', 'a=-2,1,2,6/5', 'a=6/5',
          ['$a<0$ の式からは2、中央の式からは−2と1、$a>2$ の式からは $6/5$。各範囲に残るのは1だけです。', '$a<0$ 对应的方程得2，中间区间得−2和1，$a>2$ 对应的方程得 $6/5$。只有1满足所用公式的区间。'], conditionHint, conditionHint)),
    ]),
  question(154, ['最大値と最小値から係数を決める', '用最大值与最小值确定系数'],
    ['最大値6、最小値3となる係数を求めよう。', '确定使最大值为6、最小值为3的系数。'], [
      part(math('y=ax^2+2ax+b\\quad(-2\\le x\\le1,\\ a>0)'),
        withDerivation(formula('input', ['最大、最小を取る入力を順に選ぼう。', '依次选择取得最大值与最小值的自变量。'], '1,-1', '-2,-1', '-1,1',
          ['軸 $x=-1$ の頂点が最小、軸から2離れた右端が最大です。', '对称轴 $x=-1$ 上的顶点取最小值，距轴2个单位的右端取最大值。'], distanceHint, distanceHint), {
          before: [both('$y=a(x+1)^2+b-a$'), both('$|-2-(-1)|=1\\qquad |1-(-1)|=2$'), [
            '$a>0$ なので、対称軸から遠いほど値は大きく、近いほど小さくなります。',
            '由于 $a>0$，离对称轴越远，函数值越大；离得越近，函数值越小。',
          ]],
        }),
        formula('equations', ['条件を表す連立方程式は？', '哪组方程表示题目条件？'], '3a+b=6,\\;-a+b=3', 'b=6,\\;-a+b=3', '3a+b=3,\\;-a+b=6', ['それぞれ $x=1,-1$ を代入します。', '依次代入 $x=1,-1$。']),
        withDerivation(formula('result', ['最大値が $6$、最小値が $3$ となる係数は？', '最大值为 $6$、最小值为 $3$ 时的系数是什么？'], '(a,b)=(3/4,15/4)', '(3/4,9/4)', '(-3/4,9/4)', both('$4a=3,\\ b=3+a=15/4$'), substituteHint, conditionHint), {
          before: [both('$(3a+b)-(-a+b)=6-3$'), both('$4a=3$')],
          after: [['得られた $a=3/4$ は $a>0$ を満たします。', '得到的 $a=3/4$ 满足 $a>0$。']],
        })),
    ]),
  question(155, ['最小値を別の変数の関数として読む', '将最小值视为另一个变量的函数'], both('$y=x^2+2kx+k$'), [
    part(['$x$ を動かし、最小値 $m$ を $k$ の式で表そう。', '改变 $x$，把最小值 $m$ 表示为 $k$ 的式子。'],
      formula('axis', axisPrompt, 'x=-k', 'x=k', 'x=-2k', both('$y=(x+k)^2-k^2+k$')),
      formula('result', finalPrompt, 'm=-k^2+k', 'm=k^2+k', 'm=-k^2', ['最初の最小値は $x=-k$ を取るときの値です。', '第一步的最小值在 $x=-k$ 时取得。'])),
    part(['今度は $k$ を動かし、$m$ の最大値とそのときの $k$ を求めよう。', '现在改变 $k$，求 $m$ 的最大值及此时的 $k$。'],
      formula('square', ['前の小問の $m$ を平方完成すると？', '上一小题得到的 $m$ 配方后是什么？'], '-(k-1/2)^2+1/4', '-(k+1/2)^2+1/4', '(k-1/2)^2-1/4', both('$m=-k^2+k$')),
      formula('result', finalPrompt, '1/4\\;(k=1/2)', '-1/4\\;(k=1/2)', '1/4\\;(k=-1/2)', ['$k$ の放物線は下向きなので、頂点で最大です。', '$k$ 对应的抛物线开口向下，因此顶点取得最大值。'])),
  ]),
  question(156, ['区間の各値が負になる条件', '区间内函数值都为负的条件'],
    ['区間全体で常に負となるように、定数 $m$ の範囲を求めよう。', '求使整个区间内函数值始终为负的 $m$ 的范围。'], [
      part(math('y=x^2-2x+m\\quad(0\\le x\\le3)'),
        formula('maximum', ['区間内の最大値は？', '区间内的最大值是什么？'], 'm+3', 'm', 'm-1', ['上向きで軸は $x=1$。遠い右端 $x=3$ の値が最大です。', '开口向上且轴为 $x=1$，离轴较远的右端 $x=3$ 取得最大值。'], distanceHint, distanceHint),
        formula('result', rangePrompt, 'm<-3', 'm\\le-3', 'm<1', ['最大値も0未満である必要があります。$m=-3$ では右端で0を取ります。', '最大值也必须小于0。$m=-3$ 时在右端取到0。'], conditionHint, distanceHint)),
    ]),
  question(157, ['幅が一定の区間を動かす', '移动宽度固定的区间'], both('$y=x^2-2x+1\\quad(a\\le x\\le a+1)$'), [
    cases(minLabel, 'a=0,1', 'a=1/2', 'a=1,2',
      [piece('a^2&(a<0)', '0&(0\\le a\\le1)', '(a-1)^2&(a>1)'), piece('(a-1)^2&(a<0)', '0&(0\\le a\\le1)', 'a^2&(a>1)'), piece('0&(a\\le1/2)', 'a^2&(a>1/2)')],
      ['固定した軸 $x=1$ に、右端 $a+1$ と左端 $a$ が達する位置で分けます。', '以右端 $a+1$ 与左端 $a$ 分别到达固定对称轴 $x=1$ 为界。'],
      ['最小を取る入力は順に $a+1,1,a$ です。', '取得最小值的输入依次是 $a+1,1,a$。']),
    cases(maxLabel, 'a=1/2', 'a=1', 'a=0,1',
      [piece('(a-1)^2&(a<1/2)', 'a^2&(a\\ge1/2)'), piece('a^2&(a<1/2)', '(a-1)^2&(a\\ge1/2)'), piece('0&(0\\le a\\le1)', 'a^2&\\text{otherwise}')],
      ['区間の中央 $a+1/2$ と軸 $x=1$ が一致すると、両端が等距離になります。', '区间中点 $a+1/2$ 与轴 $x=1$ 重合时，两端到轴等距。'],
      ['$a=1/2$ では両端 $x=1/2,3/2$ で同じ最大値 $1/4$ を取ります。', '$a=1/2$ 时，两端 $x=1/2,3/2$ 都取得最大值 $1/4$。']),
  ]),
  question(158, ['M(a) と m(a) を描き分ける', '分别绘制 M(a) 与 m(a)'], both('$f(x)=-x^2+2x+2\\quad(a\\le x\\le a+1)$'), [
    part(['最大値 $M(a)$ を求め、$b=M(a)$ の図を描こう。', '求最大值 $M(a)$ 并绘制 $b=M(a)$。'],
      withDerivation(formula('boundary', ['頂点が区間のどちらかの端に重なるのはどの $a$？', '顶点在哪些 $a$ 的取值下与区间端点重合？'], 'a=0,1', 'a=1/2', 'a=1,2', ['下向きなので、最大側は軸 $x=1$ に近い点です。', '开口向下，最大值在离轴 $x=1$ 较近的一侧取得。'], distanceHint, axisHint), {
        before: [both('$f(x)=-(x-1)^2+3$'), [
          '頂点の横座標 $1$ が区間に含まれる条件は $a\\le1\\le a+1$ です。',
          '顶点的横坐标 $1$ 位于区间内的条件是 $a\\le1\\le a+1$。',
        ]],
      }),
      formula('formula', compareResult, piece('-a^2+3&(a<0)', '3&(0\\le a\\le1)', '-a^2+2a+2&(a>1)'),
        piece('-a^2+2a+2&(a<0)', '3&(0\\le a\\le1)', '-a^2+3&(a>1)'), piece('3&(a<1/2)', '-a^2+3&(a\\ge1/2)'),
        ['元の式に、場合ごとに軸に最も近い候補 $a+1,1,a$ を代入します。', '按分类将离轴最近的候选输入 $a+1,1,a$ 代回原式。']),
      withDerivation(formula('result', graphPrompt, '(0,3),(1,3)', '(0,2),(1,2)', '(0,3),(1,2)', ['結果の横軸は $a$、縦軸は $b$。両端で一定の枝と曲線がつながります。', '结果图横轴为 $a$，纵轴为 $b$。水平段与曲线在两个端点相连。']), {
        before: [[
          'ここからは入力 $x$ のグラフではなく、区間の位置 $a$ と、その区間で取る最大値 $b=M(a)$ のグラフを描きます。',
          '接下来画的是区间位置 $a$ 与该区间上的最大值 $b=M(a)$ 的关系图。',
        ]],
      })),
    part(['最小値 $m(a)$ を求め、$b=m(a)$ の図を描こう。', '求最小值 $m(a)$ 并绘制 $b=m(a)$。'],
      formula('boundary', boundaryPrompt, 'a=1/2', 'a=0,1', 'a=1', ['区間中央 $a+1/2$ が軸 $x=1$ に重なると両端が同じ高さです。', '当区间中点 $a+1/2$ 与轴 $x=1$ 重合，两端的函数值相等。'], distanceHint, axisHint),
      formula('formula', compareResult, piece('-a^2+2a+2&(a<1/2)', '-a^2+3&(a\\ge1/2)'),
        piece('-a^2+3&(a<1/2)', '-a^2+2a+2&(a\\ge1/2)'), piece('3&(a<1/2)', '-a^2+3&(a\\ge1/2)'),
        ['軸から遠い左端 $a$ から、右端 $a+1$ に切り替わります。', '距离对称轴最远的点由左端 $a$ 切换为右端 $a+1$。'], distanceHint, substituteHint),
      formula('result', graphPrompt, '(1/2,11/4)', '(1/2,3)', '(1,2)', ['境界では両側から高さ $11/4$ に達し、そこで2本の枝がつながります。', '两侧在分界处均达到高度 $11/4$，两段曲线在这里相连。'])),
  ]),
  question(159, ['長方形と対角線からできる正方形', '长方形与以对角线为边的正方形'],
    ['周囲が24 cmの長方形について考えよう。', '考虑周长为24厘米的长方形。'], [
      part(['長方形の面積の最大値と、そのときの形は？', '长方形面积的最大值以及此时的形状是什么？'],
        formula('range', rangePrompt, '0<x<12', '0\\le x\\le12', '0<x<24', ['隣り合う辺は $x,12-x$。どちらの長さも正です。', '相邻边为 $x,12-x$，两边长度均为正。'], endHint, conditionHint),
        formula('model', expressionPrompt, 'x(12-x)', '2x(12-x)', 'x^2+(12-x)^2', ['長方形の面積は隣り合う辺の積です。', '长方形的面积是相邻两边的乘积。']),
        formula('result', finalPrompt, '36\\,\\mathrm{cm}^2\\;(6\\times6)', '72\\,\\mathrm{cm}^2\\;(6\\times6)', '36\\,\\mathrm{cm}^2\\;(4\\times9)',
          ['面積は $36-(x-6)^2$。$x=6$ で両辺が6 cmの正方形になります。', '面积为 $36-(x-6)^2$。$x=6$ 时两条边均为6厘米，得到正方形。'])),
      part(['対角線を1辺とする正方形の面積の最小値は？', '以长方形对角线为边的正方形面积的最小值是什么？'],
        formula('model', expressionPrompt, 'x^2+(12-x)^2', 'x(12-x)', '\\sqrt{x^2+(12-x)^2}', ['対角線の長さの二乗が、作った正方形の面積です。', '对角线长度的平方就是所作正方形的面积。']),
        formula('result', finalPrompt, '72\\,\\mathrm{cm}^2', '36\\,\\mathrm{cm}^2', '144\\,\\mathrm{cm}^2', ['$x^2+(12-x)^2=2(x-6)^2+72$。$x=6$ で最小になります。', '$x^2+(12-x)^2=2(x-6)^2+72$。$x=6$ 时取最小值。'])),
    ]),
  question(160, ['放物線と直線の間の三角形', '抛物线与直线之间的三角形'],
    ['放物線上で $A(-1,1)$ と $B(4,16)$ の間を動く $P(t,t^2)$ について、三角形 $APB$ の面積の最大値を求めよう。', '点 $P(t,t^2)$ 在抛物线上位于 $A(-1,1)$ 与 $B(4,16)$ 之间，求三角形 $APB$ 面积的最大值。'], [
      part(math('y=x^2\\quad(-1<t<4)'),
        formula('line', ['直線 $AB$ の式は？', '直线 $AB$ 的方程是什么？'], 'y=3x+4', 'y=3x-4', 'y=5x+6', ['傾きは $(16-1)/(4-(-1))=3$。点 $A$ を代入して切片4を得ます。', '斜率为 $(16-1)/(4-(-1))=3$。代入点 $A$ 得截距4。']),
        formula('area', expressionPrompt, '5(3t+4-t^2)/2', '5t^2/2', '5(3t+4-t^2)', ['$P$ から $AB$ までの縦の差は $3t+4-t^2$。2つの三角形の水平幅の和は5です。', '从 $P$ 到 $AB$ 的竖直距离是 $3t+4-t^2$，两个三角形的水平宽度之和为5。']),
        formula('result', finalPrompt, '125/8\\;(t=3/2)', '25/2\\;(t=1)', '125/4\\;(t=3/2)', ['平方完成した面積は $125/8-5(t-3/2)^2/2$。頂点は移動範囲に入ります。', '面积配方后为 $125/8-5(t-3/2)^2/2$，顶点在移动范围内。'])),
    ]),
  question(161, ['同時に動く2点の最短距離', '同时移动的两点之间的最短距离'],
    ['$\\angle C=90^\\circ$、$AB=6\\sqrt3$、$CA=9$。$P$ は $C$ から $A$ へ毎秒3、$Q$ は同時に $B$ から $C$ へ毎秒 $\\sqrt3$ で進む。距離 $PQ$ の最小値を求めよう。', '$\\angle C=90^\\circ$，$AB=6\\sqrt3$，$CA=9$。$P$ 从 $C$ 以每秒3的速度到 $A$，$Q$ 同时从 $B$ 以每秒 $\\sqrt3$ 的速度到 $C$。求 $PQ$ 的最小值。'], [
      part(['出発後の時間を $t$ 秒とする。', '设出发后的时间为 $t$ 秒。'],
        formula('range', rangePrompt, '0\\le t\\le3', '0<t<3', '0\\le t\\le9', ['$BC=\\sqrt{(6\\sqrt3)^2-9^2}=3\\sqrt3$。どちらも到着まで3秒です。', '$BC=\\sqrt{(6\\sqrt3)^2-9^2}=3\\sqrt3$。两点均在3秒后到达。'], endHint, substituteHint),
        formula('distance', ['$PQ^2$ は？', '$PQ^2$ 等于什么？'], '9t^2+3(3-t)^2', '12t^2', '9(3-t)^2+3t^2',
          ['$CP=3t$、$CQ=(3-t)\\sqrt3$。両辺は直交するので二乗和を取ります。', '$CP=3t$，$CQ=(3-t)\\sqrt3$。两条边垂直，因此求平方和。']),
        formula('result', finalPrompt, '9/2\\;(t=3/4)', '81/4\\;(t=3/4)', '9/2\\;(t=3/2)',
          ['$PQ^2=12(t-3/4)^2+81/4$。二乗の最小値 $81/4$ から正の平方根を取ります。', '$PQ^2=12(t-3/4)^2+81/4$。对平方的最小值 $81/4$ 取正平方根。'],
          ['答えるのは距離です。距離の二乗から平方根に戻します。', '所求的是距离，需要对距离的平方开平方。'], axisHint)),
    ]),
  question(162, ['条件式で一方の変数を消去する', '利用约束式消去一个变量'],
    ['条件に沿って、極値とそれを取る $(x,y)$ を求めよう。', '根据条件，求极值及此时的 $(x,y)$。'], [
      part(['$2x+y=1$ のとき、$x^2+y^2$ の最小値は？', '$2x+y=1$ 时，$x^2+y^2$ 的最小值是什么？'],
        formula('model', expressionPrompt, '5x^2-4x+1', '5x^2+4x+1', '3x^2-2x+1', ['まず $y=1-2x$ とします。二乗和は $x^2+(1-2x)^2=5x^2-4x+1$ です。', '先取 $y=1-2x$，平方和为 $x^2+(1-2x)^2=5x^2-4x+1$。']),
        formula('result', finalPrompt, '1/5\\;((x,y)=(2/5,1/5))', '1/5\\;((x,y)=(1/5,2/5))', '0\\;((x,y)=(0,0))',
          ['軸は $x=2/5$。元の条件式で $y=1/5$ に戻し、二乗和は $1/5$ です。', '轴为 $x=2/5$。代回条件得 $y=1/5$，平方和为 $1/5$。'], conditionHint, conditionHint)),
      part(['$x+2y+3=0$ のとき、$xy$ の最大値は？', '$x+2y+3=0$ 时，$xy$ 的最大值是什么？'],
        formula('model', expressionPrompt, '-(x^2+3x)/2', '(x^2+3x)/2', '-(x^2+3)/2', both('$y=-(x+3)/2,\\quad xy=-(x^2+3x)/2$')),
        formula('result', finalPrompt, '9/8\\;((x,y)=(-3/2,-3/4))', '9/8\\;((x,y)=(-3/4,-3/2))', '-9/8\\;((x,y)=(-3/2,3/4))',
          ['下向きで軸は $x=-3/2$。元の条件式で $y=-3/4$、積は $9/8$ です。', '开口向下且轴是 $x=-3/2$。代回条件得 $y=-3/4$，乘积为 $9/8$。'], conditionHint, substituteHint)),
    ]),
  question(163, ['非負条件を定義域に残す', '将非负条件保留在定义域中'],
    ['$x$ の範囲と、$x^2+2y^2$ の最大値・最小値を求めよう。', '求 $x$ 的范围及 $x^2+2y^2$ 的最大值与最小值。'], [
      part(math('x\\ge0,\\quad y\\ge0,\\quad x+y=4'),
        withDerivation(formula('range', rangePrompt, '0\\le x\\le4', '0<x<4', 'x\\ge0', ['残った条件 $4-x\\ge0$ と $x\\ge0$ を同時に満たします。', '须同时满足剩下的条件 $4-x\\ge0$ 与 $x\\ge0$。'], endHint, conditionHint), {
          before: [both('$y=4-x\\ge0$')],
        }),
        withDerivation(formula('model', expressionPrompt, '3x^2-16x+32', '3x^2-8x+32', '2x^2-8x+16',
          ['展開した式を平方完成して、頂点の高さと端の高さを比較します。', '把展开式配方，再比较顶点和端点的纵坐标。']), {
          expression: ['x^2+2(4-x)^2=', ''],
          after: [both('$3x^2-16x+32=3(x-8/3)^2+32/3$')],
        }),
        withDerivation(formula('result', ['両端と頂点を比べると、最大値と最小値は？', '比较两个端点和顶点后，最大值和最小值是什么？'], '32,\\;32/3', '16,\\;32/3', '32,\\;0',
          ['軸は $x=8/3$。$(0,4)$ で最大32、$(8/3,4/3)$ で最小 $32/3$ です。', '对称轴为 $x=8/3$。在 $(0,4)$ 处取最大值32，在 $(8/3,4/3)$ 处取最小值 $32/3$。'], distanceHint, conditionHint), {
          before: [both('$f(0)=32\\qquad f(4)=16$'), ['頂点の入力 $8/3$ は区間内です。', '顶点的自变量 $8/3$ 在区间内。']],
        })),
    ]),
  question(164, ['置換した変数の範囲と元の入力', '换元后的取值范围与原来的自变量'], extremaPrompt, [
    part(math('y=-2x^4+4x^2+3'),
      formula('range', ['$t=x^2$ とおいたとき、$t$ の範囲は？', '令 $t=x^2$ 后，$t$ 的范围是什么？'], 't\\ge0', 't>0', 't\\in\\mathbb{R}', ['実数の二乗は0以上で、$x=0$ で0も取ります。', '实数的平方非负，$x=0$ 时可以取到0。'], endHint, conditionHint),
      withDerivation(formula('input', ['$t$ で考えると最大を取る入力は？', '用 $t$ 表示时，在哪个自变量取得最大值？'], 't=1', 't=-1', 't=0',
        ['平方の部分が $0$ になる $t$ は、$t\\ge0$ の範囲に入っています。', '使平方项为 $0$ 的 $t$ 在 $t\\ge0$ 的范围内。']), {
        before: [both('$y=-2t^2+4t+3$'), both('$y=-2(t-1)^2+5$')],
        expression: ['(t-1)^2=0\\quad\\Longrightarrow', ''],
      }),
      withDerivation(choose('result', resultPrompt, result(['5','\\pm1'], none), result(['5','1'], none), result(none, ['5','\\pm1']),
        ['$t=1$ から $x=\\pm1$。$t$ を大きくすると $y$ は際限なく小さくなります。', '由 $t=1$ 得 $x=\\pm1$。随着 $t$ 增大，$y$ 可以无限减小。'], conditionHint, distanceHint), {
        before: [both('$t=x^2=1$'), ['元の入力 $x$ に戻し、同じ平方になる負の値も残します。', '换回原来的自变量 $x$，同时保留平方等于 $1$ 的负值。']],
      })),
    part(math('y=(x^2-2x)^2+4(x^2-2x)-1'),
      formula('range', ['$t=x^2-2x$ とおいたとき、$t$ の範囲は？', '令 $t=x^2-2x$ 后，$t$ 的范围是什么？'], 't\\ge-1', 't\\ge0', 't\\in\\mathbb{R}', both('$t=(x-1)^2-1\\ge-1$')),
      formula('input', ['$t$ で考えると最小を取る入力は？', '用 $t$ 表示时，在哪个自变量取得最小值？'], 't=-1', 't=-2', 't=0', ['$y=(t+2)^2-5$ の軸 $t=-2$ は範囲外。最も近い範囲の端は $t=-1$ です。', '$y=(t+2)^2-5$ 的轴 $t=-2$ 在范围外，最近的范围端点是 $t=-1$。'], conditionHint, distanceHint),
      choose('result', resultPrompt, result(none, ['-4','1']), result(none, ['-5','1']), result(['-4','1'], none),
        ['$t=-1$ に対応するのは $x=1$。出力は−4で、上へは限りなく大きくなります。', '$t=-1$ 对应 $x=1$。函数值为−4，并且函数值向上无界。'], conditionHint, distanceHint)),
  ]),
]

const questions = applyPracticePartRevisions(originalQuestions, extremaRevisions)
const section = { id: 'quadratic-extrema', title: ['2次関数の最大と最小', '二次函数的最大值与最小值'] } satisfies Parameters<typeof createPracticeQuestion>[2]
export const quadraticExtremaTargets = practiceTargets(questions)
export const quadraticExtremaSource = questions.map((entry) => createPracticeQuestion(entry, 0, section))
export const quadraticExtremaSourceZh = questions.map((entry) => createPracticeQuestion(entry, 1, section))
