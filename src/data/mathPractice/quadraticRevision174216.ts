import { decision, math, option, revisePracticePart, withDerivation } from './quadraticAuthoring'
import type { Copy, Part, PracticePartRevisions } from './quadraticAuthoring'

type Lines = Array<string | Copy>
type PartRevision = (part: Part) => Part
type Decision = Part['decisions'][number]

const lines = (items: Lines) => items.map(item => typeof item === 'string' ? math(item) : item)
const positiveDivisor: Copy = ['正の数で両辺を割ると、不等号の向きはそのままです。','两边同时除以正数，不等号方向不变。']
const negativeDivisor: Copy = ['負の数で両辺を割ると、不等号の向きを逆にします。','两边同时除以负数时，不等号方向反转。']
const strictBoundary: Copy = ['零点で左辺は0です。厳密不等号のとき、零点を解の範囲に含めません。','零点处左侧为0。严格不等式的解集不包含零点。']
const closedBoundary: Copy = ['零点では等号が成り立つので、等号を含む条件なら零点も含めます。','零点处等号成立，条件含等号时要包含零点。']
const rootPair: Copy = ['積が0になるには、少なくとも一方の因数が0です。二つの一次方程式を別々に解きます。','乘积为0时，至少有一个因式为0。分别解两个一次方程。']
const squareSigns: Copy = ['同じ正の数を平方にする入力には、正と負の二つがあります。','平方等于同一个正数的输入有正、负两个。']
const coordinates: Copy = ['解は横座標です。対応する縦座標を元のグラフの式で確かめます。','方程的解是横坐标。把它代回原图像的式子来确定对应的纵坐标。']
const coincidentRoots: Copy = ['判別式が0なら二つの根は重なります。異なる値としては一つです。','判别式为0时两根重合，只算一个不同的值。']
const noRealSqrt: Copy = ['判別式が負のとき、解の公式に現れる平方根が実数になりません。','判别式为负时，求根公式中的平方根不是实数。']
const includeIntersection: Copy = ['上下の条件を同時に満たす部分を取り、両方が許す端点だけを含めます。','取同时满足上下条件的部分，只包含两个条件都允许的端点。']
const outsidePositive: Copy = ['上に開く放物線は、異なる二つの零点の外側で正です。','开口向上的抛物线在两个不同零点外侧为正。']
const insideNegative: Copy = ['上に開く放物線は、異なる二つの零点の間で負です。','开口向上的抛物线在两个不同零点之间为负。']
const squareNonnegative: Copy = ['実数を二乗した値は0以上です。0になる入力も確認します。','实数的平方总是非负。也要检查何时等于0。']

type Stage = { before?: Lines; after?: Lines; hint?: Copy; explanation?: Copy }

function stage(item: Decision, update: Stage): Decision {
  const lessonHint = update.hint
  const choices = lessonHint
    ? item.choices.map(([label, hint], index): Decision['choices'][number] => {
      if (index === item.answer) return [label, hint]
      return [label, hint ? [
        lessonHint[0] === hint[0] ? hint[0] : lessonHint[0] + ' ' + hint[0],
        lessonHint[1] === hint[1] ? hint[1] : lessonHint[1] + ' ' + hint[1],
      ] : lessonHint]
    })
    : item.choices
  return withDerivation({
    ...item, choices,
    ...(update.explanation && { explanation: update.explanation }),
  }, {
    ...item.derivation,
    ...(update.before && { before: lines(update.before) }),
    ...(update.after && { after: lines(update.after) }),
  })
}

function flow(before: Lines, middle: Lines, after: Lines = [], hint?: Copy): PartRevision {
  return part => ({
    ...part,
    decisions: part.decisions.map((item, index) => {
      if (index === 0 && part.decisions.length === 1) return stage(item, { before: [...before, ...middle], after, hint })
      if (index === 0) return stage(item, { before })
      if (index === part.decisions.length - 1) return stage(item, { before: middle, after, hint })
      return item
    }),
  })
}

function on(part: Part, target: string, change: (item: Decision) => Decision): Part {
  if (!part.decisions.some(item => item.id === target)) throw new Error('Unknown practice decision: ' + target)
  return { ...part, decisions: part.decisions.map(item => item.id === target ? change(item) : item) }
}

type Slot = {
  id?: string
  prompt: Copy
  alternatives: [string, string, string]
  expression: [string, string?]
  explanation: Copy
  hints: [Copy, Copy]
  before?: Lines
  after?: Lines
}

function embed(item: Decision, slot: Slot): Decision {
  if (item.answer !== 0 || item.choices.length !== 3) throw new Error('Unexpected option order for ' + item.id)
  return withDerivation({
    ...item, id: slot.id ?? item.id, prompt: slot.prompt, explanation: slot.explanation,
    choices: [[math(slot.alternatives[0])], [math(slot.alternatives[1]), slot.hints[0]], [math(slot.alternatives[2]), slot.hints[1]]],
  }, {
    ...item.derivation,
    expression: slot.expression,
    ...(slot.before && { before: lines(slot.before) }),
    ...(slot.after && { after: lines(slot.after) }),
  })
}

const signPrompt: Copy = ['二つの式の間に入る不等号は？','两个式子之间应填哪个不等号？']
const zeroComparison: Copy = ['判別式と0の関係を表す記号は？','描述判别式与0的关系应使用哪个符号？']
const signComparison: Copy = ['零点を解に含めるか、もとの条件の等号を見て確かめます。','查看原条件的等号，确认零点是否属于解集。']
const lossOfSign: Copy = ['係数の負号も括弧の中に入れて、そのまま代入します。','将系数的负号也放入括号，完整地代入。']
const wrongSquareRoot: Copy = ['分子・分母に平方根を取り、分母の平方根も計算します。','分别对分子和分母开平方，也要计算分母的平方根。']
const equationChange: Copy = ['等式は、左右の両辺に同じ操作をして保ちます。','对等式两边做同一个运算，以保持等式成立。']
const quadraticFormula: Copy = ['解の公式では分子に −b と平方根、分母に 2a を置きます。','求根公式中，分子为 −b 与平方根，分母为 2a。']

function rootSign(target: string, suffix: string, precedingEquation: string): PartRevision {
  return part => on(part, target, item => embed(item, {
    prompt: ['平方根を取ると、根号の前にどの符号が入りますか。','开平方时，根号前应填哪个符号？'],
    alternatives: ['\\pm','+','-'], expression: ['x=',suffix], explanation: squareSigns,
    hints: [squareSigns,squareSigns], before: [precedingEquation,wrongSquareRoot],
  }))
}

function formulaWork(substitution: string, rootLine: string, after: Lines = []): PartRevision {
  return flow([['二次・一次・定数の係数を順に判別式へ入れます。','按二次项、一次项、常数项的顺序代入判别式。']], [substitution,quadraticFormula,rootLine], after, lossOfSign)
}

function discriminantWork(substitution: string, signDescription: Copy): PartRevision {
  return flow([['係数の符号を保って判別式に代入します。','保留系数的符号，代入判别式。']], [substitution], [signDescription], signDescription)
}

function positiveDiscriminant(part: Part, evaluated: string): Part {
  const sign = withDerivation(decision('discriminant-positive',zeroComparison,0,
    ['判別式が正なら、平方根を正負の両方で取れます。','判别式为正时，平方根可以取正、负两个值。'],
    option(math('>')),option(math('='),coincidentRoots),option(math('<'),lossOfSign)),
    { before:[math(evaluated)],expression:['D','0'] })
  return revisePracticePart(part,{ insertBefore:{ result:[sign] } })
}

export const equationPartRevisions: PracticePartRevisions = {
  174: {
    2: flow([['和が−3、積が2になる二数を探します。','找出和为−3、积为2的两个数。']], [rootPair,'x-1=0\\quad\\text{or}\\quad x-2=0'], [], ['例えば $x-1=0$ の解は $x=1$ です。因数の定数項と解の符号を区別します。','例如，$x-1=0$ 的解为 $x=1$。区分因式常数项的符号与解的符号。']),
    3: flow([['和が4、積が−5になる二数を探します。','找出和为4、积为−5的两个数。']], [rootPair,'x+5=0\\quad\\text{or}\\quad x-1=0'], [], ['二つの定数項を掛けると −5 になる必要があります。','两个常数项相乘应为 −5。']),
    4: flow([['一次の項を $6x+2x$ に分けると、共通因数でくくれます。','把一次项拆为 $6x+2x$，再提取公因式。']], [rootPair,'2x=-1\\quad\\text{or}\\quad 2x=-3'], [], ['$2x$ の値を求めたあと、両辺を2で割って $x$ の値に戻します。','求出 $2x$ 的值后，两边除以2，求得 $x$。']),
    5: flow(['(2x)^2-7^2=0'], [rootPair,'2x=7\\quad\\text{or}\\quad 2x=-7'], [], ['一方の因数だけでなく、両方の因数をそれぞれ0にします。','不要只检查一个因式，要分别令两个因式为0。']),
    6: flow([['一次係数 −30 は $-2\\cdot3\\cdot5$ です。','一次项系数 −30 来自 $-2\\cdot3\\cdot5$。']], ['3x-5=0','3x=5'], [], coincidentRoots),
  },
  175: {
    1: rootSign('roots','\\frac43','x^2=\\frac{16}{9}'),
    2: part => rootSign('roots','\\frac{\\sqrt7}{5}','x^2=\\frac7{25}')(on(part,'prepare',item=>stage(item,{before:['25x^2=7']}))),
    3: flow(['(x+1)^2=3',squareSigns], [['$x+1$ が分かったので、両辺から1を引きます。','求出 $x+1$ 后，等式两边同时减去1。']], [], equationChange),
  },
  176: {
    1: formulaWork('D=5^2-4\\cdot1\\cdot2=17','x=\\frac{-5\\pm\\sqrt{17}}{2\\cdot1}'),
    2: part => on(on(part,'discriminant',item=>embed(item,{
      prompt:['負の係数も括弧に入れ、判別式を計算しましょう。','把负系数放入括号，计算判别式。'],
      alternatives:['37','13','-13'],expression:['D=(-5)^2-4\\cdot3\\cdot(-1)=',''],
      explanation:['$c=-1$ なので、負の積を引いて判別式を求めます。','$c=-1$，所以应减去一个负数的乘积。'],
      hints:[lossOfSign,['$(-5)^2$ は正の25です。','$(-5)^2$ 等于正的25。']],
    })), 'roots', item=>stage(item,{before:[quadraticFormula,'2a=2\\cdot3=6'],hint:quadraticFormula})),
    3: formulaWork('D=11^2-4(-2)(-5)=81','x=\\frac{-11\\pm9}{-4}'),
    4: formulaWork('D=14^2-4(1)(-3)=208','\\sqrt{208}=\\sqrt{16\\cdot13}=4\\sqrt{13}',['x=\\frac{-14\\pm4\\sqrt{13}}2=-7\\pm2\\sqrt{13}']),
    5: formulaWork('D=(-12)^2-4\\cdot4\\cdot9=0','x=\\frac{12\\pm0}{8}',[coincidentRoots]),
    6: formulaWork('D=(-15\\sqrt3)^2-4\\cdot3\\cdot54=27','\\sqrt{27}=3\\sqrt3',['\\frac{15\\sqrt3+3\\sqrt3}{6}=3\\sqrt3','\\frac{15\\sqrt3-3\\sqrt3}{6}=2\\sqrt3']),
  },
  177: {
    2: flow(['x^2+5x+6=2','x^2+5x+4=0'], [rootPair,'x+1=0\\quad\\text{or}\\quad x+4=0'], [], ['右辺の2を左辺へ移すと、定数は $6-2$ です。','把右侧的2移到左侧，常数项变为 $6-2$。']),
    3: flow([['全項を10倍すると、小数を含まない式になります。','各项同时乘以10，可消去小数。']], ['(2x+3)(x-4)=0','2x=-3\\quad\\text{or}\\quad x=4'], [], equationChange),
    4: flow(['2x^2+4x+2=x^2+x'], ['(x+1)(x+2)=0',rootPair], [], ['右辺の定数は $-2+2=0$ です。右辺全体を左へ移します。','右侧的常数项为 $-2+2=0$，再把整个右侧移到左侧。']),
    5: flow([['分母6と4の公倍数12を、すべての項に掛けます。','把分母6与4的公倍数12乘到每一项。']], ['(x+3)(2x-3)=0','x=-3\\quad\\text{or}\\quad 2x=3'], [], equationChange),
    6: flow([['すべての項を6倍して分母を払います。','各项同时乘以6，消去分母。']], ['D=(-15)^2-4\\cdot2\\cdot6=177',quadraticFormula], [], quadraticFormula),
  },
  178: {
    1: flow(['2\\cdot2^2-(m+1)\\cdot2+m=0','8-2(m+1)+m=0'], ['2x^2-7x+6=(x-2)(2x-3)',rootPair], [], ['すでに指定されている根は2です。別の因数に対応する根を求めます。','题目已给出的根是2，要找另一个因式对应的根。']),
    2: flow(['(-3)^2-m(-3)-m^2-9=0','3m-m^2=0'], ['m=0:\\quad (x+3)(x-3)=0','m=3:\\quad (x+3)(x-6)=0'], [], ['同じ $x=-3$ を両方の候補が満たします。残る因数は $m$ の値ごとに違います。','两个候选式都有根 $x=-3$，另一个因式随 $m$ 的取值而变。']),
  },
  179: {
    1: discriminantWork('D=5^2-4\\cdot1\\cdot1=21',['判別式が正なので、正負の平方根から異なる二つの解が出ます。','判别式为正，因此正、负平方根给出两个不同实数解。']),
    2: discriminantWork('D=(-4)^2-4\\cdot4\\cdot1=0',coincidentRoots),
    3: discriminantWork('D=(-5)^2-4\\cdot3\\cdot3=-11',noRealSqrt),
    4: discriminantWork('D=12^2-4\\cdot9\\cdot4=0',coincidentRoots),
    5: part => positiveDiscriminant(on(part,'discriminant',item=>stage(item,{before:[
      ['一次の項は $1x$ なので $b=1$ です。','一次项为 $1x$，故 $b=1$。'],'D=1^2-4\\cdot3\\cdot(-1)',
    ]})), 'D=13'),
    6: discriminantWork('D=5^2-4(-1)(-7)=-3',noRealSqrt),
  },
  180: {
    2: part => on(on(part,'condition',item=>embed(item,{
      prompt:zeroComparison,alternatives:['<','\\le','>'],expression:['D','0'],
      before:['D=(-4)^2-4\\cdot1\\cdot(-m)=16+4m'],explanation:noRealSqrt,hints:[coincidentRoots,signComparison],
    })), 'result',item=>stage(item,{before:['16+4m<0','4m<-16',positiveDivisor],hint:coincidentRoots})),
    3: part => on(on(part,'condition',item=>embed(item,{
      prompt:zeroComparison,alternatives:['\\ge','>','<'],expression:['D','0'],
      before:['D=6^2-4\\cdot3\\cdot(2m-1)=48-24m'],explanation:['重解も実数解に含まれます。','重根也属于实数解。'],hints:[coincidentRoots,noRealSqrt],
    })), 'result',item=>stage(item,{before:['48-24m\\ge0','-24m\\ge-48',negativeDivisor],hint:negativeDivisor})),
  },
  181: {
    2: flow(['D=(m-1)^2-4\\cdot4\\cdot1'], ['m-1=\\pm4','x=-\\frac{m-1}{8}'], ['m=-3:\\ x=\\frac12','m=5:\\ x=-\\frac12'], quadraticFormula),
    3: part => {
      const first=on(part,'degree',item=>embed(item,{
        prompt:['二次方程式であるため、二次の係数は0とどの関係ですか。','要成为二次方程，二次项系数与0应是什么关系？'],
        alternatives:['\\ne','=','>'],expression:['m','0'],
        before:[['$m=0$ を代入すると、式は $4=0$ になります。','代入 $m=0$ 时，方程成为 $4=0$。']],
        explanation:['残る場合は二次方程式なので、判別式を使えます。','其余情况为二次方程，可以使用判别式。'],hints:[coincidentRoots,['負の二次係数でも二次方程式になります。','二次项系数为负时也仍是二次方程。']],
      }))
      return revisePracticePart(first,{steps:{
        condition:{before:lines(['D=(-4m)^2-4m(2m+4)','D=16m^2-8m^2-16m','D=8m^2-16m'])},
        result:{before:lines(['m=0\\quad\\text{or}\\quad m=2',['$m=0$ は最初の条件で除きます。残る場合の重解を求めます。','根据最初的条件排除 $m=0$，再求剩余情况下的重根。']]),after:lines(['x=-\\frac{-8}{2\\cdot2}=2'])},
      }})
    },
  },
  182: {
    1: flow(['a^2x-ax=a-1'], ['a=0:\\quad 0=-1','a=1:\\quad 0=0',['残りの場合にだけ $a(a-1)$ で割ります。','只在其余情况下除以 $a(a-1)$。']], [], ['0で割ることはできません。まず $a=0,1$ を代入して調べます。','不能除以0。先代入 $a=0,1$ 分别检查。']),
    2: flow(['ax^2+a^2x-x-a=0','ax(x+a)-(x+a)=0'], ['a=0:\\quad -x=0','a\\ne0:\\quad x+a=0\\quad\\text{or}\\quad ax-1=0'], [], ['$a=0$ の場合は一次方程式です。$a$ で割るのは $a\\ne0$ の場合だけです。','$a=0$ 时是一次方程，只在 $a\\ne0$ 时除以 $a$。']),
  },
}

const xAxis: Copy = ['横軸上の点では縦座標が0です。式の $y$ に0を入れます。','横轴上各点的纵坐标为0。把0代入式中的 $y$。']
const touching: Copy = ['判別式が0のとき、放物線は横軸にちょうど一つの点で接します。','判别式为0时，抛物线恰在一点与横轴相切。']
const distinctCrossing: Copy = ['判別式が正なら、横座標が異なる二つの共有点があります。','判别式为正时，有横坐标不同的两个交点。']
const sharedHeight: Copy = ['共有点で二つの式の値は等しいので、同じ入力について右辺を等置します。','在交点处两式的值相等，因此令同一输入下的两个右侧表达式相等。']

function crossings(discriminant: string, reason: Copy, after: Lines = []): PartRevision {
  return flow([xAxis], [discriminant], [reason, ...after], reason)
}

function axisParameter(substitution: string, sign: string, reduction: string, solution: string, explanation: Copy): PartRevision {
  return part => on(on(part, 'condition', item => embed(item,{
    prompt:zeroComparison,alternatives:[sign,sign==='\\ge'?'>':sign==='>'?'\\ge':'\\le',sign==='<'?'>':'<'],
    expression:['D','0'],before:[xAxis,substitution],explanation,hints:[touching,noRealSqrt],
  })), 'result', item => stage(item,{before:[reduction],after:[solution],hint:explanation}))
}

export const intersectionPartRevisions: PracticePartRevisions = {
  184: {
    2: flow([xAxis], ['D=(-7)^2-4\\cdot3\\cdot(-1)=61','x=\\frac{7\\pm\\sqrt{61}}6',coordinates], [], coordinates),
    3: flow([xAxis,'0=-(x^2-6x+9)'], ['x-3=0',xAxis], [], touching),
    4: flow([xAxis,'0=-(x+1)^2+4'], ['x+1=\\pm2',coordinates], [], squareSigns),
  },
  185: {
    1: crossings('D=(-3)^2-4\\cdot1\\cdot1=5',distinctCrossing),
    2: crossings('D=6^2-4\\cdot1\\cdot9=0',touching,['x^2+6x+9=(x+3)^2']),
    3: crossings('D=4^2-4\\cdot3\\cdot2=-8',noRealSqrt),
    4: part => positiveDiscriminant(on(on(part,'discriminant',item=>stage(item,{before:[xAxis,'D=1^2-4(-2)(1)']})), 'result', item=>stage(item,{after:[distinctCrossing],hint:['開く向きだけでは交点数は決まりません。判別式の符号を使います。','交点个数不能仅由开口方向决定。要看判别式的符号。']})), 'D=9'),
    5: crossings('D=4^2-4(-1)(-9)=-20',noRealSqrt),
    6: crossings('D=(-12)^2-4(-4)(-9)=0',touching,['-4x^2-12x-9=-(2x+3)^2']),
  },
  186: {
    1: axisParameter('D=5^2-4\\cdot1\\cdot m=25-4m','>','-4m>-25','m<\\frac{25}4',
      ['負の数で割るため向きを逆にし、接する値は除きます。','除以负数时不等号反向，排除相切的值。']),
    2: axisParameter('D=(-4)^2-4\\cdot1\\cdot m=16-4m','<','-4m<-16','m>4',
      ['等号が成立する値では横軸と1点で接します。','等号成立时图像与横轴相切，有一个交点。']),
    3: axisParameter('D=3^2-4\\cdot2\\cdot(-2m+1)=16m+1','\\ge','16m\\ge-1','m\\ge-\\frac1{16}',
      ['1点で接する場合にも共有点があるため、等号を含めます。','相切时也有一个交点，所以包含等号。']),
  },
  187: {
    2: flow([xAxis,'D=5-4(m^2+2m)'], ['(2m-1)(2m+5)=0','x=-\\frac{-\\sqrt5}{2}'], [], ['重解の式では一次係数はどちらの $m$ でも同じです。両方の $m$ を残します。','两个 $m$ 对应的一次项系数相同，所以两个 $m$ 都要保留。']),
  },
  188: {
    1: flow([xAxis], ['x=-2,\\ 4',['数直線で右の横座標から左の横座標を引きます。','在数轴上用右端横坐标减去左端横坐标。']], ['4-(-2)=6'],
      ['左端は −2 です。$4-(-2)$ のように負の値全体を引きます。','左端是 −2，计算 $4-(-2)$ 时要减去整个负数。']),
    2: flow([xAxis,'x^2+6x+7=(x+3)^2-2'], ['x=-3\\pm\\sqrt2',['大きい根は $-3+\\sqrt2$、小さい根は $-3-\\sqrt2$ です。','较大的根为 $-3+\\sqrt2$，较小的根为 $-3-\\sqrt2$。']], ['(-3+\\sqrt2)-(-3-\\sqrt2)=2\\sqrt2'], coordinates),
  },
  189: {
    1: flow([xAxis,'D=(-4)^2-4\\cdot1\\cdot2m'], ['D=8(2-m)','m=2:\\ D=0',['$m$ が2より小さい側と大きい側で $2-m$ の符号を比べます。','在 $m<2$ 和 $m>2$ 两侧比较 $2-m$ 的符号。']], [], touching),
  },
  190: {
    2: flow([['接点の横座標2は重解なので、因数 $x-2$ を二つ持ちます。','切点横坐标2是重根，因式 $x-2$ 出现两次。']], ['12=a(-2-2)^2','12=16a'], ['a=\\frac34'], lossOfSign),
  },
  191: {
    1: flow([['開く向きと、縦軸を横切る点の高さを読みます。','先根据图像读开口方向与纵轴交点的高度。']], [
      ['対称軸は原点より右なので $-b/(2a)>0$。','对称轴在原点右侧，因此 $-b/(2a)>0$。'],
      ['横軸との交点数は判別式の符号、$x=1$ の高さは $a+b+c$ の符号に対応します。','横轴交点数对应判别式符号，$x=1$ 处的高度对应 $a+b+c$ 的符号。'],
    ], [], ['$a<0$ を使うと、軸の不等式を整理する際に向きが逆になります。','利用 $a<0$，整理对称轴的不等式时，不等号方向会反转。']),
    2: flow([['$c$ は式全体に同じ数を足す項です。','改变 $c$ 会给式子的值整体加上同一个数。']], ['x=-\\frac b{2a}'], [],
      ['式を見ると、軸の位置には $c$ が入っていません。','观察轴的式子，其中没有 $c$。']),
  },
  192: {
    1: flow([['両点は原点の右にあります。数直線で、原点から左の点、左の点から右の点の距離を読みます。','两点都位于原点右侧。沿数轴读出原点到左点、左点到右点的距离。']], [
      '\\alpha\\beta=\\frac ca','\\beta-\\alpha=\\frac{2\\sqrt{b^2-4ac}}{2a}',
      ['$a>0$ なので、大きい根から小さい根を引いた値がそのまま長さです。','$a>0$，较大的根减较小的根就是距离。'],
    ], [], quadraticFormula),
  },
  193: {
    2: flow([sharedHeight,'-x^2+1=5-4x'], ['x-2=0','y=5-4\\cdot2'], [], coordinates),
    3: flow([sharedHeight,'x^2-x+4=2x+2'], ['x=1,\\ 2',['二つの入力を、それぞれ $y=2x+2$ に代入します。','分别把两个输入代入 $y=2x+2$。']], ['x=1:\\ y=4','x=2:\\ y=6'], coordinates),
    4: flow([sharedHeight,'4x^2-6x+1=2x-4'], ['D=(-8)^2-4\\cdot4\\cdot5=64-80'], [noRealSqrt], noRealSqrt),
  },
  194: {
    1: flow([sharedHeight,'x^2-3x+2=-x^2+x+2'], ['x=0,\\ 2',['$x$ で割らず、二つの因数を別々に0にします。','不要直接除以 $x$，而要分别令两个因式为0。']], ['x=0:\\ y=2','x=2:\\ y=0'], coordinates),
    2: flow([sharedHeight,'x^2-4x+5=-x^2+8x-13'], ['x-3=0','y=3^2-4\\cdot3+5'], [touching], coordinates),
  },
  195: {
    1: flow([sharedHeight,'x^2=-2x+k'], ['D=2^2-4(1)(-k)=4(k+1)','k=-1:\\ D=0'], [touching], touching),
  },
}

function linearSign(before: string, boundary: string, alternatives: [string,string,string], explanation: Copy): PartRevision {
  return part => on(part,'result',item=>embed(item,{
    prompt:signPrompt, alternatives,expression:['x',boundary],before:[before,explanation],explanation,
    hints:[explanation,signComparison],
  }))
}

function factored(form: string, interval: Copy, boundary: Copy, evidence: Lines = []): PartRevision {
  return flow([form], [...evidence, interval], [boundary], boundary)
}

function decideCommon(first: Lines, second: Lines, after: Lines = []): PartRevision {
  return part => {
    const firstStep = on(part,'first',item=>stage(item,{before:first}))
    const secondStep = on(firstStep,'second',item=>stage(item,{before:second}))
    return on(secondStep,'result',item=>stage(item,{before:[includeIntersection],after,hint:includeIntersection}))
  }
}

function parameterSign(
  formula: string, computed: string, alternatives: [string,string,string],
  reason: Copy, next: Lines, after: Lines = [], prompt: Copy = zeroComparison,
): PartRevision {
  return part => on(on(part,'condition',item=>embed(item,{
    prompt,alternatives,expression:[formula,'0'],before:[computed],
    explanation:reason,hints:[coincidentRoots,reason],
  })), 'result', item=>stage(item,{before:next,after,hint:reason}))
}

const twoSolutions: Copy = ['二つの異なる実数解をもつのは、判別式が正のときです。','判别式为正时，才有两个不同的实数解。']
const leastOneSolution: Copy = ['判別式が0の場合も、実数解を一つもちます。','判别式为0时也有一个实数解。']
const noSolution: Copy = ['実数解が一つもない場合は、判別式は0未満です。','没有实数解时，判别式小于0。']

export const inequalityPartRevisions: PracticePartRevisions = {
  197: {
    2: linearSign('5x<4','\\frac45',['<','>','\\le'],positiveDivisor),
    3: linearSign('-\\frac x2\\le1','-2',['\\ge','\\le','>'],negativeDivisor),
    4: flow(['2x+3=0'], ['2x\\ge-3',positiveDivisor], ['x\\ge-\\frac32'], positiveDivisor),
  },
  198: {
    1: factored('(x-2)(x+1)<0',insideNegative,strictBoundary,['x=0:\\quad (-2)(1)=-2']),
    2: part => {
      const first=on(part,'roots',item=>stage(item,{before:[['二つの因数をそれぞれ0と置きます。','分别令两个因式为0。']]}))
      const withBoundary=revisePracticePart(first,{insertBefore:{ result:[embed({
        id:'boundary-inclusion',prompt:signPrompt,answer:0,choices:[[math('\\ge')],[math('>')],[math('<')]],
        explanation:closedBoundary,
      },{
        prompt:['もとの条件の不等号を、零点で等号が成り立つことと照らします。0を含む記号は？','根据原条件判断是否包含等于0的零点。哪一个符号包含0？'],
        alternatives:['\\ge','>','<'],expression:['(x+4)(x+1)','0'],before:[outsidePositive,'x=-4,\\ -1:\\quad (x+4)(x+1)=0'],
        explanation:closedBoundary,hints:[closedBoundary,outsidePositive],
      })]}})
      return on(withBoundary,'result',item=>stage(item,{before:[outsidePositive],hint:closedBoundary}))
    },
    3: factored('x(x+3)\\ge0',outsidePositive,closedBoundary,['-3<x<0:\\quad x<0,\\ x+3>0']),
  },
  199: {
    1: factored('x^2-7x+10=(x-2)(x-5)',outsidePositive,strictBoundary),
    2: factored('x^2-2x-8=(x+2)(x-4)',insideNegative,strictBoundary,['x=0:\\quad f(0)=-8']),
    3: factored('x^2+5x=x(x+5)',insideNegative,closedBoundary,['-5<x<0:\\quad x<0,\\ x+5>0']),
  },
  200: {
    1: factored('3x^2-7x+2=(3x-1)(x-2)',insideNegative,strictBoundary,['3x-1=0\\quad\\Longrightarrow\\quad x=\\frac13']),
    2: factored('2x^2-7x-4=(2x+1)(x-4)',insideNegative,closedBoundary),
    3: factored('6x^2-7x-3=(3x+1)(2x-3)',outsidePositive,strictBoundary),
    4: factored('x^2-4x+2=(x-2)^2-2',outsidePositive,strictBoundary,['(x-2)^2>2']),
    5: factored('D=5^2-4\\cdot1\\cdot1=21',insideNegative,strictBoundary,[quadraticFormula]),
    6: factored('D=5^2-4\\cdot2\\cdot(-1)=33',outsidePositive,closedBoundary,[quadraticFormula]),
    7: factored('x^2-4=(x-2)(x+2)',insideNegative,strictBoundary,[squareSigns]),
    8: factored('\\sqrt{18}=\\sqrt{9\\cdot2}=3\\sqrt2',outsidePositive,strictBoundary,['x^2>18\\quad\\Longleftrightarrow\\quad |x|>3\\sqrt2']),
    9: factored('2x^2-9=0\\quad\\Longleftrightarrow\\quad x^2=\\frac92',outsidePositive,closedBoundary,['\\sqrt{\\frac92}=\\frac3{\\sqrt2}=\\frac{3\\sqrt2}2']),
  },
  201: {
    2: factored('3x-x^2=x(3-x)',['二つの零点の間では $x$ と $3-x$ のどちらも正です。','在两零点之间，$x$ 与 $3-x$ 都为正。'],closedBoundary),
    3: factored('-3x^2+6x-2=1-3(x-1)^2',['頂点の高さが1で下に開くため、横軸以上の部分は二つの零点の間にあります。','顶点高度为1且开口向下，横轴及其上方的部分位于两零点之间。'],closedBoundary,['(x-1)^2=\\frac13']),
  },
  202: {
    1: part => on(on(part,'prepare',item=>embed(item,{
      id:'square-equality',prompt:['平方が0以下であるため、実際に成り立つ関係は？','平方不大于0时，实际成立的关系是什么？'],
      alternatives:['=','<','>'],expression:['(x-1)^2','0'], before:[squareNonnegative],explanation:squareNonnegative,hints:[squareNonnegative,strictBoundary],
    })), 'result', item=>stage(item,{before:['x-1=0'],hint:squareNonnegative})),
    2: part => on(on(part,'prepare',item=>embed(item,{
      id:'square-minimum',prompt:['平方の最小値は？','这个平方的最小值是多少？'],
      alternatives:['0','-4','4'],expression:['\\min (x+4)^2=',''],before:['x=-4:\\quad x+4=0'],explanation:squareNonnegative,hints:[squareNonnegative,squareNonnegative],
    })), 'result', item=>stage(item,{before:[squareNonnegative],hint:['$x=-4$ は等号が成立する入力です。正になる入力も元の不等式を満たします。','$x=-4$ 是等号成立的输入。平方为正的输入也满足原不等式。']})),
    3: flow(['x^2+4x+4=(x+2)^2'], [squareNonnegative], [], strictBoundary),
    4: flow(['x^2-10x+25=(x-5)^2'], [squareNonnegative], ['x=5:\\quad (x-5)^2=0'], closedBoundary),
    5: flow(['4x^2-12x+9=(2x-3)^2'], ['2x-3=0\\quad\\Longleftrightarrow\\quad x=\\frac32'], [], strictBoundary),
    6: part => on(on(part,'prepare',item=>embed(item,{
      prompt:signPrompt,alternatives:['<','>','='],expression:['(x+4)^2','0'],
      before:['-(x+4)^2>0',negativeDivisor],explanation:squareNonnegative,hints:[negativeDivisor,strictBoundary],
    })), 'result', item=>stage(item,{before:[squareNonnegative],hint:squareNonnegative})),
    7: flow(['x^2+2\\sqrt2x+2\\le0'], [squareNonnegative,'x+\\sqrt2=0'], [], closedBoundary),
    8: flow(['3(x-1)^2-12=3x^2-6x-9','6x^2-(x+3)^2=5x^2-6x-9'], [squareNonnegative], [], squareNonnegative),
  },
  203: {
    1: flow(['D=(-2)^2-4\\cdot1\\cdot3'], ['x^2-2x+3=(x-1)^2+2'], [], ['平方に2を足すため、左辺は常に正です。','平方加2，左侧始终为正。']),
    2: flow(['D=5^2-4\\cdot2\\cdot4'], ['f(0)=4>0',['零点がないので、グラフは横軸より上にあり続けます。','因为没有零点，图像始终位于横轴上方。']], [], closedBoundary),
    3: flow(['D=3^2-4(-1)(-5)'], ['f(0)=-5<0',['零点がないので、グラフは横軸より下にあり続けます。','因为没有零点，图像始终位于横轴下方。']], [], strictBoundary),
    4: flow(['3x^2+2x+1\\le0','D=2^2-4\\cdot3\\cdot1'], ['f(0)=1>0',['左辺は上に開き、横軸との交点はありません。','左侧图像开口向上，且不与横轴相交。']], [], noSolution),
  },
  204: {
    1: decideCommon(['(x-2)(x+1)<0',insideNegative], ['x(x-1)>0',outsidePositive]),
    2: decideCommon(['x^2\\le4\\quad\\Longleftrightarrow\\quad |x|\\le2'], ['(x-4)(x+3)<0',insideNegative], [['$-2,2$ は下の範囲にもそれぞれ入るので、残る端は閉じています。','下方范围也包含 $-2,2$，所以保留闭端点。']]),
    3: decideCommon(['(2x-1)(x+3)<0',insideNegative], ['(3x-1)(x+4)<0',insideNegative], [['左端のうち大きいのは −3、右端のうち小さいのは 1/3 です。','左端中较大的是 −3，右端中较小的是 1/3。']]),
    4: decideCommon(['(2x+9)(2x-1)\\le0',insideNegative,closedBoundary], ['(x+3)(x-1)>0',outsidePositive], [['右の枝 $x>1$ は上の条件の上限 $1/2$ より大きいため、共通部分がありません。','右支 $x>1$ 大于上方范围的上界 $1/2$，所以没有公共部分。']]),
    5: decideCommon(['(x+2)(x-1)<0',insideNegative], ['D=1^2-4(1)(-1)=5',quadraticFormula,outsidePositive], [['−2と1は上の条件の開端です。下の条件の零点は、等号が成り立つので残ります。','−2与1是上方条件的开端点；下方条件的零点满足等号，因此保留。']]),
    6: decideCommon(['(x-5)^2<5'], ['(x-3)^2<6'], ['2<\\sqrt5<\\sqrt6<3',['この大小から、左端は $5-\\sqrt5$、右端は $3+\\sqrt6$ の方が内側です。','由此比较，较内侧的左端是 $5-\\sqrt5$，较内侧的右端是 $3+\\sqrt6$。']]),
  },
  205: {
    2: flow([['左の不等式と、右の不等式を別々に解きます。','分别解左边与右边的两个不等式。']], ['(x-3)(x+1)>0','x<-1\\quad\\text{or}\\quad x>3','-\\sqrt5<x<\\sqrt5','\\sqrt5<3'], [strictBoundary], includeIntersection),
  },
  206: {
    1: flow([['三角形の一辺は6なので、図の横と縦を足した長さは6です。','三角形该边长为6，由图可知长方形的横边与竖边之和为6。'],'0<x<6'], [
      'S\\ge5:\\quad (x-1)(x-5)\\le0','1\\le x\\le5',
      'S\\le8:\\quad (x-2)(x-4)\\ge0','x\\le2\\quad\\text{or}\\quad x\\ge4',
    ], [closedBoundary], includeIntersection),
  },
  207: {
    1: parameterSign('D/4','D/4=m^2-3',['\\ge','>','<'],leastOneSolution,['m^2\\ge3','|m|\\ge\\sqrt3'],[],
      ['方程式が実数解を一つ以上もつとき、判別式の条件は？','方程有至少一个实数解时，判别式应满足什么条件？']),
    2: parameterSign('D','D=m^2-4m=m(m-4)',['\\ge','>','<'],leastOneSolution,['m=0,\\ 4:\\quad D=0',outsidePositive]),
  },
  208: {
    1: parameterSign('D/4','D/4=m^2+4m=m(m+4)',['>','\\ge','<'],twoSolutions,[outsidePositive]),
    2: parameterSign('D/4','D/4=m^2+4m=m(m+4)',['<','\\le','>'],noSolution,[insideNegative]),
  },
  209: {
    1: flow([xAxis,'D/4=m^2-(2m+3)'], ['D/4=(m+1)(m-3)',leastOneSolution,outsidePositive], [closedBoundary], touching),
    2: flow([xAxis,'D/4=m^2-(-m+2)'], ['D/4=(m+2)(m-1)',insideNegative], [touching], noSolution),
  },
  211: {
    1: parameterSign('D','D=(-m)^2-4\\cdot1\\cdot1=m^2-4',['<','\\le','>'],['上に開く放物線が常に正なら、横軸には接触しません。','开口向上的抛物线始终为正时，不能与横轴相切。'],['m^2<4'],[strictBoundary]),
    2: parameterSign('D','D=m^2-4(-1)(2m)=m(m+8)',['\\le','<','>'],['下に開く放物線の頂点が横軸以下になります。接触の場合も許されます。','开口向下的抛物线顶点应位于横轴上或下方，允许相切。'],['m(m+8)\\le0'],[closedBoundary]),
  },
  212: {
    1: flow(['D=m^2-4\\cdot1\\cdot1'], ['m^2<4',['横軸に接すると、頂点の高さが0になるため、常に正という条件から外れます。','若图像与横轴相切，顶点高度为0，不满足始终为正的条件。']], [], touching),
    2: parameterSign('D/4','D/4=m^2-3m+2=(m-1)(m-2)',['\\le','<','>'],['負の高さが一つもない場合は、頂点が横軸以上で、接触を含みます。','没有任何负的函数值时，顶点位于横轴上或上方，也允许相切。'],[insideNegative,closedBoundary]),
    3: part=>revisePracticePart(part,{steps:{
      degree:{before:lines(['m=0:\\quad y=4x-3',['$m>0$ の場合は上に開くので、遠くへ行くと正になります。','$m>0$ 时图像开口向上，离轴足够远时函数值为正。']])},
      condition:{before:lines(['D/4=2^2-m(m-3)=4-m(m-3)','D/4=-(m-4)(m+1)'])},
      result:{before:lines(['m<-1\\quad\\text{or}\\quad m>4','m<0',includeIntersection])},
    }}),
  },
  213: {
    1: flow(['y=\\left(x-\\frac m2\\right)^2-\\frac{m^2}4+m+3',
      ['第1象限にあるため、頂点の横座標と縦座標の両方が正でなければなりません。','顶点在第一象限要求横坐标和纵坐标都为正。']], [
      '\\frac m2>0\\quad\\Longrightarrow\\quad m>0',
      '-\\frac{m^2}4+m+3>0\\quad\\Longleftrightarrow\\quad (m-6)(m+2)<0',
      '-2<m<6',
    ], [strictBoundary], includeIntersection),
  },
  215: {
    1: flow([['和が20なので、もう一方は $20-x$ です。','两数和为20，因此另一个数为 $20-x$。']], [
      '(x-8)(x-12)\\le0','8\\le x\\le12',
      ['整数だけを取り、組は小さい数から並べます。','只选整数，并让较小的数排在每一组前面。'],
    ], [closedBoundary], ['組の順序を入れ替えても同じ二つの数です。一度だけ数えます。','交换顺序仍是同一对数，只计一次。']),
  },
  216: {
    2: flow(['(x+1)^2>2','(x-3)(x+2)\\le0',
      ['左側の枝は $x<-1-\\sqrt2<-2$ なので、$-2\\le x\\le3$ と重なりません。','左侧分支满足 $x<-1-\\sqrt2<-2$，与 $-2\\le x\\le3$ 没有交集。']], [
      '0<-1+\\sqrt2<1',
      ['共通範囲では3を含みます。整数だけを左から並べます。','公共范围包含3。仅列出其中的整数。'],
    ], [], closedBoundary),
  },
}
