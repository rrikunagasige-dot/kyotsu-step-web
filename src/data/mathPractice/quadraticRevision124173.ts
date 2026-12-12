import {
  decision, math, option, revisePracticePart, withDerivation,
  type Copy, type Part, type PracticePartRevisions,
} from './quadraticAuthoring'

type PartRevision = Parameters<typeof revisePracticePart>[1]
type HintRevisions = Record<string, Record<number, Copy>>

function amend(
  steps: NonNullable<PartRevision['steps']>,
  insertBefore?: PartRevision['insertBefore'],
  hints?: HintRevisions,
  additionalDistractors?: Record<string, ReturnType<typeof option>>,
) {
  return (part: Part): Part => {
    const revised = revisePracticePart(part, { steps, insertBefore })
    if (!hints && !additionalDistractors) return revised
    return {
      ...revised,
      decisions: revised.decisions.map(item => {
        const updated = hints?.[item.id]
        const added = additionalDistractors?.[item.id]
        if (!updated && !added) return item
        const choices = item.choices.map<ReturnType<typeof option>>((choice, index) =>
          updated?.[index] ? [choice[0], updated[index]] : choice,
        )
        if (added) choices.push(added)
        return { ...item, choices }
      }),
    }
  }
}

const before = (...lines: Copy[]) => ({ before: lines })
const after = (...lines: Copy[]) => ({ after: lines })
const line = (prefix: string, suffix = ''): [string, string] => [prefix, suffix]
const mathRows = (...latex: string[]) => latex.map(math)
const strictEndpoint: Copy = ['等号を含まない端の高さは、近づく値であって実際に取る値ではありません。', '不带等号的端点只给出趋近值，不能实际取到。']
const vertexRule: Copy = ['平方が0になる入力と、そのときに残る高さから頂点を求めます。', '找出使平方项为0的自变量，再读出剩下的高度。']
const boundaryRule: Copy = ['増加・減少の向きと、どちらの端を含むかを先に確かめます。', '先确认函数的增减方向以及哪个端点包含在内。']

function quadrantMove(x: number, y: number, ja: string, zh: string) {
  return amend({ quadrant: before(math('x=' + x + (x < 0 ? '<0' : '>0') + ',\\quad y=' + y + (y < 0 ? '<0' : '>0')), [ja, zh]) })
}

function lineRange(first: string, second: string | null, info: Copy, compare?: Copy, upperSign = false) {
  const insertUpper = upperSign ? [withDerivation(decision('range-upper', [
    '値域の上端にはどの不等号が入る？', '值域上界处应填哪个不等号？',
  ], 0, [
    '高さ7の境界に対応する入力は定義域に入らないので、等号は含めません。',
    '高度7对应的边界横坐标不在定义域内，因此不带等号。',
  ], option(math('<')), option(math('\\le'), strictEndpoint), option(math('>'), [
    '右へ進むほど下がる直線です。左端の境界の高さより上には行きません。',
    '直线向右下降，因此不会超过左边界对应的高度。',
  ])), { before: [info], expression: line('1\\le y', '7') })] : undefined
  return amend({
    'boundary-values': before(...mathRows(first, ...(second ? [second] : []))),
    range: before(upperSign ? [
      '直前に確かめた上端と、含まれる下端を一つの値域にまとめます。',
      '把上一步确认的上界与包含在内的下端合并为一个值域。',
    ] : info),
    extrema: before(compare ?? [
      '値域の上下の端のうち、等号が付く端だけが実際に取れる候補です。',
      '在值域上下两端中，只有带等号的端点才能实际取到。',
    ]),
  }, insertUpper ? { range: insertUpper } : undefined)
}

export const foundationRevisions: PracticePartRevisions = {
  124: {
    2: quadrantMove(-3, -5, '横座標が負なので左へ、縦座標が負なので下へ進みます。', '横坐标是负数，向左；纵坐标是负数，向下。'),
    3: quadrantMove(-4, 6, '横座標が負なので左へ、縦座標が正なので上へ進みます。', '横坐标是负数，向左；纵坐标是正数，向上。'),
    4: quadrantMove(8, -3, '横座標が正なので右へ、縦座標が負なので下へ進みます。', '横坐标是正数，向右；纵坐标是负数，向下。'),
  },
  125: {
    1: amend({
      'y-intercept': before(['縦軸上では横座標が0なので、式の x に0を入れます。', '纵轴上的横坐标为0，代入式中的 x。'], math('y=2\\cdot0-2')),
      'x-intercept': before(['横軸上では高さが0です。今度は y に0を入れます。', '横轴上的高度是0，这次给 y 代入0。'], ...mathRows('0=2x-2', '2x=2')),
    }),
    2: amend({
      vertex: before(['平方が0になる入力から、頂点と対称軸を求めます。', '找到使平方为0的自变量，确定顶点和对称轴。']),
      'symmetric-points': before(...mathRows('f(x)=-2x^2', '(-1)^2=1^2', 'f(-1)=-2\\cdot(-1)^2,\\quad f(1)=-2\\cdot1^2')),
      opening: before(['二次係数が負のとき、頂点以外の高さは頂点の高さより低くなります。', '二次项系数为负时，顶点以外的高度都比顶点低。']),
    }),
  },
  126: {
    1: lineRange('f(-1)=2(-1)+3', 'f(1)=2\\cdot1+3', ['傾きが正で両端を含むため、左端が低く右端が高くなります。', '斜率为正，且包含两端，所以左端较低，右端较高。']),
    2: lineRange('f(-1)=-2(-1)+3', 'f(2)=-2\\cdot2+3', ['傾きが負なので、代入結果を高さ順に並べると右端、左端の順です。', '斜率为负，按高度从低到高排列时，顺序为右端、左端。']),
    4: lineRange('f(-3)=-3(-3)-2', 'f(-1)=-3(-1)-2', ['直線は減少します。左端 x=−3 は境界、右端 x=−1 は定義域に入ります。', '直线递减。左端 x=−3 是边界，右端 x=−1 在定义域内。'], undefined, true),
    5: lineRange('f(-1)=-(-1)+4', null, ['傾きは−1です。左端は含まれず、右へ進める範囲に終わりはありません。', '斜率为−1。左端不包含在内，向右延伸没有终点。']),
    6: lineRange('f(4)=\\tfrac12\\cdot4-1', null, ['傾きは正です。左へいくらでも進め、右端 x=4 は含まれます。', '斜率为正。可以一直向左，右端 x=4 包含在内。']),
  },
  127: {
    1: amend({
      substitute: before(['式 y=ax+b に、それぞれ一組ずつ x と y を代入します。', '把每组的 x 与 y 分别代入 y=ax+b。']),
      solve: before(...mathRows('(a+b)-(-2a+b)=2-5', '3a=-3'), ['傾きを求めたら第2式に戻して切片を求めます。', '求出斜率后，代回第二式求截距。']),
    }),
    2: amend({
      substitute: before(['点の横座標は右辺の x、縦座標は左辺の y へ入れます。', '点的横坐标代入右边的 x，纵坐标代入左边的 y。']),
      solve: before(...mathRows('(3a+b)-(-a+b)=1-(-1)', '4a=2', 'b=-1+a')),
    }),
  },
  128: {
    1: amend({
      matching: before(boundaryRule, ['この小問の a は傾きではなく定義域の左端です。傾きは3です。', '本题的 a 表示定义域左端，而不是斜率；斜率为3。']),
      solve: before(...mathRows('3\\cdot4+b=19', 'b=7', '3a+7=1')),
    }),
    2: amend({
      matching: before(boundaryRule),
      solve: before(...mathRows('a+b=1', '3a+b=0', '2a=-1')),
    }),
    4: amend({
      matching: before(boundaryRule, ['両端が閉じていて、傾きの符号自体は指定されていません。', '两端都包含在内，题目没有规定斜率的符号。']),
      solve: before(['最初の行は増加、次の行は減少の場合です。', '第一行是递增情形，第二行是递减情形。'], ...mathRows('b=-2,\\quad 2a+b=4', 'b=4,\\quad 2a+b=-2')),
    }),
  },
}

const openingAndPoints = (coefficient: string, distance: string, positive: boolean) => amend({
  opening: before(math(coefficient + (positive ? '>0' : '<0')), ['頂点は原点です。係数の符号から、頂点を離れたときの高さを考えます。', '顶点在原点。根据系数的符号，判断远离顶点时高度的变化。']),
  points: { before: mathRows('(-' + distance + ')^2=' + distance + '^2'), expression: line('f(-' + distance + ')=f(' + distance + ')=') },
})

const pointMotion = (x: number, y: number) => amend({
  image: before(math('(' + x + '+2,' + y + '-3)'), ['与えられた点を右へ2、下へ3だけ動かします。', '将给定点向右移动2、向下移动3。']),
  preimage: before(math('(' + x + '-2,' + y + '+3)'), ['今度は与えられた点に到着する前の点です。横・縦をそれぞれ逆向きに戻します。', '现在求到达给定点前的位置，两个方向都逆向移回。']),
})

function graphFromVertex(form: string, p: string, q: string, a: string, distance: string, expand?: string) {
  const squareTerm = p === '0' ? 'x' : p.startsWith('-') ? 'x+' + p.slice(1) : 'x-' + p
  const source: NonNullable<PartRevision['steps']> = expand === undefined
    ? {}
    : { square: { before: mathRows(expand), expression: line('y=') } }
  return amend({
    ...source,
    axis: before(math('y=' + form), math('(' + squareTerm + ')^2=0')),
    vertex: before(vertexRule),
    shift: before(['元の頂点 (0,0) からの横・縦の変化を読みます。', '从原顶点 (0,0) 读出横向、纵向的变化。']),
    opening: before(['平行移動や定数の加減で二次係数の符号は変わりません。', '平移或加减常数不改变二次项系数的符号。']),
    points: {
      before: [['軸から同じ距離だけ離れた2点は、平方項が等しくなります。', '两个点到对称轴的距离相等，所以平方项相等。'], math(a + '\\cdot(' + distance + ')^2+(' + q + ')')],
      expression: line('f(' + p + '-' + distance + ')=f(' + p + '+' + distance + ')='),
    },
  })
}

function completeSquare(source: string, innerCoefficient: string, bracket: string, adjust: string | string[], expansion?: string) {
  const [start, end] = bracket.split('@')
  return amend({
    ...(expansion === undefined ? {} : { expand: { before: [['積から二次・一次・定数の項を別々に集めます。', '把乘积展开，再分别整理二次项、一次项与常数项。'] as Copy], expression: line(expansion + '=') } }),
    half: { before: mathRows(source), expression: line('\\dfrac{' + innerCoefficient + '}{2}=') },
    adjust: {
      before: [['括弧の中で足した平方の値は、外の係数を掛けてから差し引きます。', '括号内加上的平方值，要先乘外部系数再减去。']],
      expression: line(start, end),
      after: mathRows(...(Array.isArray(adjust) ? adjust : [adjust])),
    },
    complete: { expression: line((expansion ?? source).split('=')[0] + '=') },
  })
}

const reflectPoint = (x: number, y: number) => amend({
  'reflect-x': before(['元の点の横座標を保ち、縦だけ逆符号にします。', '保留原点的横坐标，只改变纵坐标的符号。'], math('(x,y)\\longmapsto(x,-y)')),
  'reflect-y': before(['前の移動先ではなく、もう一度与えられた点から始めます。', '不从上一步的结果出发，而是重新使用给定点。'], math('(' + x + ',' + y + ')\\longmapsto(-(' + x + '),' + y + ')')),
  'reflect-origin': before(math('(x,y)\\longmapsto(-x,-y)')),
})

function translateFormula(substitution: string) {
  return amend({
    substitute: before(['新しい位置から、移動前の入力を逆向きにたどります。', '从新位置逆向找出平移前的输入。']),
    result: { before: mathRows(substitution), expression: line('y=') },
  })
}

function reflectFormula(vertical: string, horizontal: string, origin: string) {
  return amend({
    'reflect-x': { before: mathRows(vertical), expression: line('y=') },
    'reflect-y': { before: mathRows(horizontal), expression: line('y=') },
    'reflect-origin': { before: mathRows(origin), expression: line('y=') },
  })
}

export const graphRevisions: PracticePartRevisions = {
  129: { 2: openingAndPoints('\\tfrac23', '1', true), 3: openingAndPoints('-\\tfrac13', '3', false) },
  130: { 1: pointMotion(3, 5), 2: pointMotion(-1, 2), 3: pointMotion(-3, -4), 4: pointMotion(1, -1) },
  131: {
    1: graphFromVertex('x^2-3', '0', '-3', '1', '2'),
    2: graphFromVertex('2x^2+2', '0', '2', '2', '1'),
    3: graphFromVertex('-x^2+3', '0', '3', '-1', '1'),
  },
  132: {
    1: graphFromVertex('2(x-1)^2', '1', '0', '2', '1'),
    2: graphFromVertex('-(x+1)^2', '-1', '0', '-1', '1'),
  },
  133: {
    1: graphFromVertex('2(x+1)^2+1', '-1', '1', '2', '1'),
    2: graphFromVertex('-(x-2)^2-2', '2', '-2', '-1', '2'),
  },
  134: {
    2: completeSquare('-2x^2-4x-6=-2(x^2+2x)-6', '2', '-2(x^2+2x+@)+2(1)^2-6', '2-6=-4'),
    3: completeSquare('2x^2-3x+1=2(x^2-\\tfrac32x)+1', '-\\tfrac32', '2(x^2-\\tfrac32x+@)-2(-\\tfrac34)^2+1', '-\\tfrac{18}{16}+1=-\\tfrac18'),
    4: completeSquare('\\tfrac13x^2-\\tfrac43x+\\tfrac73=\\tfrac13(x^2-4x)+\\tfrac73', '-4', '\\tfrac13(x^2-4x+@)-\\tfrac13(-2)^2+\\tfrac73', '-\\tfrac43+\\tfrac73=1'),
    5: completeSquare('x^2-2x-3', '-2', '(x^2-2x+@)-(-1)^2-3', '-1-3=-4', '(x+1)(x-3)'),
    6: completeSquare('-2x^2+5x+3=-2(x^2-\\tfrac52x)+3', '-\\tfrac52', '-2(x^2-\\tfrac52x+@)+\\tfrac{25}{8}+3', ['2(-\\tfrac54)^2=\\tfrac{25}{8}', '\\tfrac{25}{8}+3=\\tfrac{49}{8}'], '(2x+1)(3-x)'),
  },
  135: {
    1: graphFromVertex('(x-1)^2+1', '1', '1', '1', '1', 'y=(x^2-2x+1)-1+2'),
    2: graphFromVertex('-(x-1)^2+4', '1', '4', '-1', '1', 'y=-(x^2-2x+1)+1+3'),
    3: graphFromVertex('-2(x-\\tfrac32)^2+\\tfrac{15}2', '\\tfrac32', '\\tfrac{15}2', '-2', '1', 'y=-2(x^2-3x+\\tfrac94)+\\tfrac92+3'),
    4: graphFromVertex('\\tfrac12(x+2)^2-2', '-2', '-2', '\\tfrac12', '1', 'y=\\tfrac12(x^2+4x+4)-2'),
    5: graphFromVertex('(x+\\tfrac12)^2-\\tfrac94', '-\\tfrac12', '-\\tfrac94', '1', '\\tfrac32', 'y=x^2+x-2=(x^2+x+\\tfrac14)-\\tfrac14-2'),
    6: graphFromVertex('3(x-\\tfrac23)^2-\\tfrac{16}3', '\\tfrac23', '-\\tfrac{16}3', '3', '\\tfrac43', 'y=3x^2-4x-4=3(x^2-\\tfrac43x+\\tfrac49)-\\tfrac43-4'),
  },
  136: { 1: reflectPoint(3, 5), 2: reflectPoint(-2, 3) },
  138: {
    1: translateFormula('f(x-1)-2=-(x-1)^2-2'),
    2: translateFormula('f(x-1)-2=2(x-1)^2+4(x-1)-2'),
    3: translateFormula('f(x-1)-2=3(x-1)^2+(x-1)-4-2'),
  },
  139: {
    1: amend({
      intercept: before(math('f(0)=0^2-4\\cdot0+3')),
      result: { before: mathRows('f(x)-f(0)=x^2-4x+3-3'), expression: line('y='), after: [['元の縦切片の高さを打ち消すので、移動後の切片は0です。', '平移量抵消原来的纵截距，所以新截距为0。']] },
    }),
    2: amend({
      roots: before(math('f(x)=(x-1)(x-3)')),
      result: before(['二つの零点のどちらを原点へ動かすかで、二通りあります。', '两个零点都可以移到原点，因此有两种情形。'], ...mathRows('f(x+1)=x(x-2)', 'f(x+3)=x(x+2)')),
    }),
  },
  140: {
    2: reflectFormula('-f(x)=-(2x^2+x)', 'f(-x)=2(-x)^2+(-x)', '-f(-x)=-(2(-x)^2+(-x))'),
    3: reflectFormula('-f(x)=-(-x^2-x-6)', 'f(-x)=-(-x)^2-(-x)-6', '-f(-x)=-(-(-x)^2-(-x)-6)'),
  },
  141: { 1: amend({
    'reverse-order': before(['最後に行った操作から逆順に戻します。', '按相反的顺序，从最后做的操作开始还原。']),
    'undo-reflection': { expression: line('y=') },
    result: { before: [
      ['対称を戻した式を上へ3動かした結果を s(x) とおき、最後に右へ1動かします。', '把撤销对称后再向上移3得到的函数记为 s(x)，最后向右移1。'],
      ...mathRows('s(x)=-(x^2-2x+2)+3', 's(x-1)=-(x-1)^2+2(x-1)+1'),
    ], expression: line('y=') },
  }) },
  142: { 1: amend({
    heights: before(['同じ x の位置で、高さ −2 が元と移動先の高さの中点になります。', '在相同的 x 处，−2 是原高度与反射后高度的中点。'], math('\\dfrac{f(x)+g(x)}2=-2')),
    result: { before: mathRows('g(x)=-4-f(x)'), expression: line('g(x)=') },
  }) },
  143: {
    2: amend({ 'piece-2': after(math('0+1=1'), ['x=0 で高さ1を取るのは右の枝です。左の枝は同じ高さを境界にしますが、その点は含みません。', 'x=0 时只有右段包含高度为1的点。左段以同一高度为边界，但不包含该点。']) }),
    3: amend({
      'piece-2': after(math('0^2=0'), ['x=0 は中央の枝で含めます。左の枝の境界の高さも0です。', 'x=0 由中间一段包含，左段边界的高度也为0。']),
      'piece-3': after(math('-(1)^2+2\\cdot1=1'), ['x=1 は右の枝で含めます。中央の枝はその高さに近づきますが、その点は含みません。', 'x=1 由右段包含，中段趋近同一高度却不包含该点。']),
    }),
  },
}

function unbounded(form: string, open: 'up' | 'down') {
  return amend({
    axis: before(...mathRows(form)),
    result: before(open === 'up'
      ? ['平方項が0の位置より高い側に上限はあるでしょうか。定義域は実数全体です。', '定义域为全体实数。平方项为0的位置以上，函数值有上界吗？']
      : ['平方項が0の位置より低い側に下限はあるでしょうか。定義域は実数全体です。', '定义域为全体实数。平方项为0的位置以下，函数值有下界吗？']),
  })
}

function intervalCandidates(completed: string, candidates: string[], note: Copy) {
  return amend({
    axis: before(...mathRows(completed)),
    result: before(note, ...mathRows(...candidates)),
  })
}

function boundaries(equation: string, setup: Copy, substitution: string[]) {
  return amend({
    boundary: before(math(equation), setup),
    result: before(...mathRows(...substitution)),
  })
}

const farEndpoint: Copy = ['上に開くので、軸からより遠い端の高さが大きくなります。', '抛物线开口向上，离对称轴更远的端点具有较大的函数值。']
const nearAxis: Copy = ['頂点が範囲に入るかを調べ、範囲外なら軸に近い端を使います。', '先判断顶点是否在范围内；若在范围外，取离轴最近的端点。']

export const extremaRevisions: PracticePartRevisions = {
  144: {
    2: unbounded('y=-(x^2-2x+1)+1-3=-(x-1)^2-2', 'down'),
    3: unbounded('y=3(x^2+4x+4)-12-6=3(x+2)^2-18', 'up'),
    4: unbounded('y=2(x^2-2x+1)-2+5=2(x-1)^2+3', 'up'),
    5: amend({
      axis: before(math('y=2(x+\\tfrac32)^2-\\tfrac{25}2')),
      result: before(['実数全体では平方項がどこまで大きくなるかを確認します。', '在全体实数范围内，判断平方项可以增大到哪里。']),
    }, { axis: [withDerivation(decision('square-constant', [
      '一次係数の半分を二乗した値は？', '一次项系数的一半的平方是多少？',
    ], 0, ['加えた量に外の係数2を掛け、括弧の外で差し引きます。', '加上的量乘以括号外系数2，再在括号外减去。'], option(math('\\tfrac94')),
    option(math('\\tfrac32'), ['それは半分の値です。もう一度二乗します。', '这是半数，还要平方。']),
    option(math('-\\tfrac94'), ['実数の二乗は負になりません。', '实数的平方不可能为负。'])), {
      before: mathRows('2(x-1)(x+4)=2(x^2+3x-4)', '3\\div2=\\tfrac32'),
      expression: line('(\\tfrac32)^2='),
      after: mathRows('y=2(x^2+3x+\\tfrac94)-2\\cdot\\tfrac94-8'),
    })] }),
    6: unbounded('y=-\\tfrac12(x^2-2x+1)+\\tfrac12=-\\tfrac12(x-1)^2+\\tfrac12', 'down'),
  },
  145: {
    1: intervalCandidates('y=-x^2', ['f(0)=0', 'f(-2)=-4', 'f(3)=-9'], ['頂点は区間内です。頂点と閉じた両端の高さを比べます。', '顶点在区间内，比较顶点与两个闭端点的高度。']),
    2: intervalCandidates('y=(x+2)^2-4', ['f(-1)=-3', 'f(1)=5'], ['軸 x=−2 は左の範囲外なので、区間内では右へ進むほど高さが上がります。', '对称轴 x=−2 在区间左侧，区间内向右时高度增大。']),
    3: intervalCandidates('y=(x+1)^2-4', ['f(-1)=-4', 'f(-3)=0', 'f(1)=0'], ['両端は軸から同じ距離だけ離れています。', '两个端点到对称轴的距离相同。']),
    4: intervalCandidates('y=-\\tfrac12(x-2)^2+1', ['f(2)=1', 'f(-2)=-7', 'f(5)=-\\tfrac72'], ['頂点は区間内です。左端と右端それぞれについて軸からの距離を比べます。', '顶点在区间内。比较左右端点到对称轴的距离。']),
  },
  146: {
    2: intervalCandidates('y=(x+\\tfrac32)^2+\\tfrac34', ['x\\to0^+\\quad\\Longrightarrow\\quad y\\to3', 'f(2)=13'], ['軸は左の範囲外です。左端は含まず、右端は含みます。', '对称轴位于区间的左侧之外。左端不包含在内，右端包含在内。']),
    3: intervalCandidates('y=3(x-\\tfrac12)^2-\\tfrac{27}4', ['x\\to0^+\\quad\\Longrightarrow\\quad y\\to-6', 'f(\\tfrac12)=-\\tfrac{27}4', 'f(3)=12'], ['開いた端が一つあっても、極値は頂点や別の端で取れることがあります。', '即使有一个开端点，最值仍可在顶点或另一个端点取到。']),
    4: intervalCandidates('y=2(x-\\tfrac14)^2-\\tfrac{17}8', ['x\\to-1^+\\quad\\Longrightarrow\\quad y\\to1', 'x\\to2^-\\quad\\Longrightarrow\\quad y\\to4', 'f(\\tfrac14)=-\\tfrac{17}8'], ['頂点は区間に入りますが、左右の端はどちらも除かれています。', '顶点在区间内，但左右端点都不包含在内。']),
  },
  147: { 1: amend({
    input: before(...mathRows('y=-(x-3)^2+9+c', '|1-3|=2', '|4-3|=1')),
    constant: before(...mathRows('f(1)=5+c', '5+c=-2')),
    result: before(math('f(3)=9+c'), ['確定した c を、軸 x=3 の位置での高さに入れます。', '把已求得的 c 代入对称轴 x=3 处的高度。']),
  }) },
  148: {
    1: boundaries('y=(x-1)^2-2', ['区間の右端が軸に着く a で、最小を取る場所が切り替わります。', '右端到达对称轴时，取得最小值的位置切换。'], ['f(a)=(a-1)^2-2', 'f(1)=-2']),
    2: amend({
      boundary: { before: [math('f(a)-f(0)=a(a-2)'), ['a>0 なので、差の符号は a−2 で決まります。', '由于 a>0，差的符号由 a−2 决定。']], expression: line('a(a-2)=0\\quad\\Longrightarrow') },
      result: before(farEndpoint, math('f(0)=-1,\\qquad f(a)=a^2-2a-1')),
    }, undefined, { boundary: {
      1: ['軸が右端と重なる位置と、両端が同じ高さになる位置は異なります。', '对称轴与右端重合的位置，不是两端等高的位置。'],
      2: ['候補を差 a(a−2) に入れて、0になるか確認します。', '把候选值代入差 a(a−2)，检查是否等于0。'],
    } }, { boundary: option(math('a=0'), ['a=0 では区間の長さが0になり、a>0 の条件に反します。', 'a=0 时区间长度为0，不满足 a>0。']) }),
  },
  149: { 2: amend({
    boundary: { before: mathRows('f(0)=2', 'f(2)=14-12a', 'f(2)-f(0)=12-12a'), expression: line('12-12a=0\\quad\\Longrightarrow') },
    result: before(farEndpoint, ['差が正なら右端、負なら左端、0なら両端の高さが同じです。', '差为正取右端，为负取左端，为0则两端等高。']),
  }, undefined, { boundary: {
    1: ['0 と2は軸が端に着く場合です。ここでは両端の高さの差を0にします。', '0 与2对应对称轴经过端点。这一步要使两端的高度差等于0。'],
    2: ['右端の高さと左端の高さの差を0と置き直します。', '重新令左右两端的高度差为0。'],
  } }) },
  151: {
    1: boundaries('y=-(x-a)^2+a^2', ['軸が区間の左右の端に達する位置を確認し、区間内で軸に最も近い入力を使います。', '确定对称轴到达区间两端的位置，然后取区间内最接近对称轴的自变量。'], ['f(0)=0', 'f(a)=a^2', 'f(1)=2a-1']),
    2: amend({
      axis: before(['ここでは元の入力 x ではなく、区間の位置を決める定数 a を横に取ります。', '这一小题的横坐标是决定区间位置的 a，不是原来的自变量 x。']),
      result: before(...mathRows('M(0)=0^2=0', 'M(1)=1^2=2\\cdot1-1'), ['隣り合う枝が同じ高さになる二つの境目を座標にします。', '把相邻各段相接的两个边界写成坐标。']),
    }),
  },
  152: { 1: amend({
    input: before(math('y=-(x-a)^2+a^2+3a'), ['a<0 なので軸は閉区間の左にあります。', '由于 a<0，对称轴位于闭区间左侧。']),
    result: { before: mathRows('f(1)=-1+5a', '-1+5a=-11'), after: [['得た a は負という初めの条件を満たします。', '求得的 a 满足最初的负数条件。']] },
  }) },
  153: { 1: amend({
    boundary: before(math('y=(x-a)^2-a^2-a'), nearAxis),
    minimum: before(...mathRows('f(0)=-a', 'f(a)=-a^2-a', 'f(2)=4-5a')),
    result: before(['各枝の最小値を−2と置き、得た値をその枝の a の範囲へ戻します。', '令各段的最小值为−2，再检查求得的 a 是否属于对应分段。'], ...mathRows('-a=-2\\quad\\Longrightarrow\\quad a=2', '-a^2-a=-2\\quad\\Longrightarrow\\quad (a+2)(a-1)=0', '4-5a=-2\\quad\\Longrightarrow\\quad a=\\tfrac65')),
  }) },
  155: {
    1: amend({
      axis: before(math('y=(x+k)^2-k^2+k'), ['k は固定して、平方項が0になる入力 x を考えます。', '先固定 k，找出使平方项为0的 x。']),
      result: before(['前の行で求めた x を入れると、平方項の外側が m になります。', '代入上一步求出的 x，平方项外的部分就等于 m。']),
    }),
    2: amend({
      square: { before: [math('m=-k^2+k'), ['今度は m の値を決める入力として k を動かします。', '这一次改变决定 m 的输入变量 k。']], expression: line('m=') },
      result: before(['二次係数が負なので、平方項が0になるときが最大です。', '二次项系数为负，平方项为0时取得最大值。']),
    }),
  },
  156: { 1: amend({
    maximum: before(math('y=(x-1)^2+m-1'), math('f(0)=m,\\qquad f(3)=m+3'), farEndpoint),
    result: before(['最大値を負にする不等式を m について解きます。', '把最大值小于0的不等式解成 m 的范围。']),
  }, { result: [withDerivation(decision('maximum-sign', [
    '区間全体で常に負にするには、最大値と0をどう比べる？', '若整个区间内恒为负，最大值与0的关系是什么？',
  ], 0, ['最大値も0より小さければ、区間のどの高さも負です。', '最大值小于0时，区间上所有函数值都为负。'], option(math('<')),
  option(math('\\le'), ['等号を含めると、x=3 で高さが0になる場合が残ります。', '若包括等号，就会把 x=3 处高度等于0的情形也计入。']),
  option(math('>'), ['「常に負」なので最も高い場所でも高さは負である必要があります。', '题目要求恒为负，所以即使最高点的高度也必须为负。'])), {
    expression: line('m+3', '0'),
  })] }) },
  157: {
    1: boundaries('y=(x-1)^2', ['区間に頂点を含む条件を a≤1≤a+1 と書きます。', '将区间包含顶点的条件写成 a≤1≤a+1。'], ['f(a+1)=a^2', 'f(1)=0', 'f(a)=(a-1)^2']),
    2: boundaries('f(a+1)-f(a)=a^2-(a-1)^2=2a-1', ['最大を取る端が切り替わるのは、差が0になるときです。', '两端的差等于0时，取得最大值的端点发生切换。'], ['f(a)=(a-1)^2', 'f(a+1)=a^2']),
  },
  158: { 2: amend({
    boundary: {
      before: mathRows('f(a)=-a^2+2a+2', 'f(a+1)=-a^2+3', 'f(a+1)-f(a)=1-2a'),
      expression: line('1-2a=0\\quad\\Longrightarrow'),
    },
    formula: before(['下に開くので、最小値は低い方の端の高さです。差が正なら左端、負なら右端を使います。', '抛物线开口向下，较低的端点取得最小值。差为正取左端，为负取右端。']),
    result: before(['横軸を a、縦軸を b=m(a) とします。切替点で左右の式が同じ高さになることを確かめます。', '横轴取 a，纵轴取 b=m(a)。确认分界点两侧得到相同高度。'], math('f(\\tfrac12)=f(\\tfrac32)=\\tfrac{11}4')),
  }, undefined, { boundary: {
    1: ['0 と1は軸が区間端と重なる境目です。最小値では両端の高さの差を0にします。', '0 与1是对称轴与端点重合时的分界。求最小值时令两端的高度差为0。'],
    2: ['a=1 を両端の高さの差 1−2a に代入して、0になるか確かめます。', '将 a=1 代入两端的高度差 1−2a，判断是否等于0。'],
  } }) },
  159: {
    1: amend({
      range: before(...mathRows('2(x+y)=24', 'y=12-x'), ['長方形の二辺の長さはどちらも正です。', '长方形的两条边长必须都为正。']),
      model: before(['面積は二つの辺の長さの積です。', '面积等于两条边长之积。']),
      result: before(math('x(12-x)=-(x-6)^2+36'), ['平方項が0になったときの二つの辺の長さを求めます。', '求出平方项为0时的两条边长。']),
    }),
    2: amend({
      model: before(['正方形の一辺は対角線の長さ d です。面積は d の二乗なので、平方根を取らずに三平方の定理を使えます。', '正方形的边长是对角线 d。面积是 d 的平方，所以直接用勾股定理，无需求平方根。']),
      result: before(math('d^2=x^2+(12-x)^2=2(x-6)^2+72'), ['x=6 が確定済みの範囲 0<x<12 に入ることを確かめます。', '检查 x=6 确实在已确定的范围 0<x<12 内。']),
    }),
  },
  160: { 1: amend({
    line: before(...mathRows('\\dfrac{16-1}{4-(-1)}=3', '1=3(-1)+b')),
    area: before(math('PH=(3t+4)-t^2=(t+1)(4-t)')),
    result: before(math('S=\\tfrac52\\{\\tfrac{25}4-(t-\\tfrac32)^2\\}'), ['頂点の入力が −1<t<4 の範囲に入ることを確かめます。', '确认取顶点时的自变量在 −1<t<4 内。']),
  }, { area: [withDerivation(decision('height-sum', [
    'PH を共通の底辺にすると、A・B の横方向の距離の合計は？', '以 PH 为公共底边，A、B 到它的横向距离之和是多少？',
  ], 0, ['切り分けた二つの三角形に、底辺 PH と各横方向の距離を使います。', '分别用公共底边 PH 和横向距离求两个三角形的面积。'],
  option(math('5')), option(math('3'), ['3 は直線の傾きです。ここでは左右の横座標の差を比べます。', '3 是直线的斜率。这里比较的是横坐标的距离。']),
  option(math('t'), ['片側だけでなく、左の t+1 と右の 4−t を足します。', '加上左边的 t+1 和右边的 4−t，而不是只取一侧。'])), {
    before: [
      ['H を P と同じ横座標をもつ直線 AB 上の点とします。2つの三角形は PH を共通の底辺に取れます。', '令 H 为直线 AB 上横坐标与 P 相同的点。把 PH 作为两个三角形的共同底边。'],
      math('H=(t,3t+4)'),
    ],
    expression: line('(t+1)+(4-t)='),
  })] }) },
  161: { 1: amend({
    range: before(...mathRows('BC=\\sqrt{(6\\sqrt3)^2-9^2}=3\\sqrt3', '\\dfrac{9}{3}=\\dfrac{3\\sqrt3}{\\sqrt3}=3')),
    distance: before(math('CP=3t,\\qquad CQ=3\\sqrt3-\\sqrt3t'), ['CQ は B から進んだ距離ではなく、C までに残る距離です。', 'CQ 是到 C 的剩余距离，不是从 B 已经走过的距离。']),
    result: before(math('PQ^2=12(t-\\tfrac34)^2+\\tfrac{81}4'), ['距離 PQ は非負なので、平方の最小値の正の平方根を取ります。', '距离 PQ 非负，所以取距离平方最小值的非负平方根。']),
  }) },
  162: {
    1: amend({
      model: before(...mathRows('y=1-2x', 'x^2+y^2=x^2+(1-2x)^2')),
      result: before(math('5(x-\\tfrac25)^2+\\tfrac15'), ['平方項を0にしたら、得た x を y=1−2x に戻します。', '令平方项为0，再把得到的 x 代回 y=1−2x。']),
    }),
    2: amend({
      model: before(...mathRows('y=-\\tfrac{x+3}{2}', 'xy=-\\tfrac{x(x+3)}2')),
      result: before(math('-\\tfrac12(x+\\tfrac32)^2+\\tfrac98'), ['平方項を0にしたら、得た x を条件式に戻して y も確かめます。', '令平方项为0，再把求得的 x 代回条件式求 y。']),
    }),
  },
  164: { 2: amend({
    range: before(math('t=x^2-2x=(x-1)^2-1')),
    input: before(math('y=t^2+4t-1=(t+2)^2-5'), ['軸 t=−2 は許される範囲の左にあります。', '对称轴 t=−2 位于允许范围的左侧。']),
    result: before(math('t=-1\\quad\\Longrightarrow\\quad (x-1)^2=0'), ['t の境界での高さと、それを取る元の x を結びます。', '把 t 的边界处的高度与原来的 x 联系起来。']),
  }) },
}

function vertexPoint(coordinates: string, inserted: string, solved: string) {
  return amend({
    form: before(['頂点の横座標を括弧、縦座標を平方項の外の定数に対応させます。', '把顶点的横坐标放入括号，纵坐标对应平方项外的常数。'], math(coordinates)),
    result: before(...mathRows(inserted, solved)),
  })
}

export const determinationRevisions: PracticePartRevisions = {
  165: { 2: amend({
    substitute: before(['点 (2,0) の横座標を x² と bx の両方の x に代入し、縦座標を左辺に入れます。', '将点 (2,0) 的横坐标代入 x²、bx 中的两个 x，纵坐标代入左边。']),
    result: { before: mathRows('0=4+2b+2', '2b=-6'), expression: line('-6\\div2=b\\quad\\Longrightarrow') },
  }) },
  166: {
    1: vertexPoint('(p,q)=(1,-2)', '-3=a(2-1)^2-2', 'a=-3+2'),
    2: vertexPoint('(p,q)=(-1,3)', '11=a(1-(-1))^2+3', '4a=8'),
  },
  167: {
    1: amend({
      form: before(['軸だけでは頂点の高さが分からないので q とおきます。', '仅由对称轴不能确定顶点高度，所以把高度记为 q。']),
      substitute: before(...mathRows('a(0+2)^2+q=3', 'a(-1+2)^2+q=0')),
      result: before(...mathRows('(4a+q)-(a+q)=3-0', '3a=3', 'q=0-a')),
    }),
    2: amend({
      form: before(['縦軸との交点は通過点です。軸 x=1 の上の点ではないので、頂点の高さは q とおきます。', '纵截距给出一个经过点，但该点不在对称轴 x=1 上，因此把顶点高度记为 q。']),
      substitute: before(...mathRows('a(3-1)^2+q=-1', 'a(0-1)^2+q=2')),
      result: before(...mathRows('(4a+q)-(a+q)=-1-2', '3a=-3', 'q=2-a')),
    }),
  },
  168: { 2: amend({
    form: before(['最大値を取る点が頂点で、放物線は下に開きます。', '取得最大值的点是顶点，抛物线开口向下。']),
    result: before(['求めた a を頂点形式に戻し、頂点と通過点の両方を確かめます。', '把求得的 a 代回顶点式，核对顶点与经过点。']),
  }, { result: [withDerivation(decision('coefficient-from-point', [
    '点 (1,2) を通る二次係数 a は？', '通过点 (1,2) 时的二次项系数 a 是多少？',
  ], 0, ['二次係数が負で、頂点で最大値を取る条件にも合います。', '二次项系数为负，符合在顶点取得最大值的条件。'],
  option(math('-2')), option(math('2'), ['右辺の4を移すと 2−4 になります。', '把右边的4移项后是2−4。']),
  option(math('-6'), ['両辺から4だけを引きます。', '等式两边只减去4。'])), {
    before: mathRows('2=a(1-2)^2+4', '2=a+4'), expression: line('a='),
  })] }) },
  169: {
    1: amend({
      eliminate: before(['第2式と第3式からそれぞれ第1式を引くと、c が消えます。', '分别用第二式和第三式减去第一式，消去 c。']),
      result: before(...mathRows('(8a+2b)-2(3a+b)=14-2\\cdot5', '2a=4', 'b=5-3a', 'c=5-a-b')),
    }),
    2: amend({
      eliminate: before(['第2式は第1式の2倍を引き、第3式は第1式の3倍を足します。', '第二式减去第一式的2倍，第三式加上第一式的3倍。']),
      result: before(...mathRows('(8a+7b)-4(2a-5b)=22-4(-8)', '27b=54', '2a=-8+5b', 'c=6-a-b')),
    }),
    3: amend({
      eliminate: before(['第2式から第1式の2倍、第3式から第1式を引きます。', '第二式减去第一式的2倍，第三式减去第一式。']),
      result: before(...mathRows('y=3z-7', '-8(3z-7)-5z=-2', '-29z=-58', '2x=5-3y-4z')),
    }),
  },
  170: { 2: amend({
    substitute: before(['二次関数の一般形に3組の座標を一つずつ代入します。負の入力は括弧付きで二乗します。', '把三组坐标依次代入二次函数的一般式。对负的自变量加括号后再平方。']),
    result: before(...mathRows('8a+2b=20', 'b=a-5', '8a+2(a-5)=20', 'a+b+c=1')),
  }, { result: [withDerivation(decision('eliminate-constant', [
    '第1式から第2式を引いた右辺はいくつ？', '第一式减去第二式，右边等于多少？',
  ], 0, ['第1式から第2式を引いたので、右辺は16から1を引いた値です。', '用第一式减去第二式，右边是16减去1。'], option(math('15')),
  option(math('17'), ['右辺も足し算ではなく引き算です。', '右边也是相减，不是相加。']),
  option(math('-15'), ['引く順は第1式の右辺から第2式の右辺です。', '用第一式的右边减去第二式的右边。'])), {
    before: mathRows('(4a-2b+c)-(a+b+c)=16-1'),
    expression: line('3a-3b='),
  })] }) },
  171: {
    1: amend({
      coefficient: before(['平行移動は開く向きと広がりを変えません。', '平移不会改变抛物线的开口方向与宽窄。']),
      result: before(...mathRows('y=a(x-p)^2+q', '(p,q)=(-2,3)')),
    }),
    2: amend({
      form: before(['元の二次係数1を保ちます。横に平行移動すると一次係数も変わり得ます。', '二次项系数仍为1，水平平移时一次项系数可能改变。']),
      substitute: before(...mathRows('1=2^2+2b+c', '5=4^2+4b+c')),
      result: before(...mathRows('(4b+c)-(2b+c)=-11-(-3)', '2b=-8', 'c=-3-2b')),
    }),
  },
  172: { 1: amend({
    vertex: before(math('y=x^2-3x+\\tfrac94-\\tfrac94')),
    form: before(['第2の放物線も頂点は同じです。第2式の二次係数 1/2 を残します。', '第二条抛物线的顶点相同，但要保留第二个式子的二次项系数 1/2。']),
    result: before(...mathRows('\\tfrac12(x-\\tfrac32)^2-\\tfrac94=\\tfrac12x^2-\\tfrac32x+\\tfrac98-\\tfrac94')),
  }) },
  173: { 2: amend({
    form: before(['頂点の横座標が p なら、指定の曲線上の高さは p²+4 です。平行移動後も二次係数は−2です。', '横坐标为 p 时，指定曲线上的高度为 p²+4。平移后的二次项系数仍为−2。']),
    vertex: before(...mathRows('-3=-2(1-p)^2+p^2+4', 'p^2-4p-5=0', '(p+1)(p-5)=0')),
    result: before(...mathRows('(-1)^2+4=5', '5^2+4=29'), ['二つの頂点に対応する式をどちらも残します。', '保留对应两个顶点的两个方程。']),
  }) },
}
