import { applyPracticePartRevisions, both, math, option, decision, withDerivation, createPracticeQuestion, practiceTargets, type Copy, type Part, type PracticeQuestion } from './quadraticAuthoring'
import { graphRevisions } from './quadraticRevision124173'

type Parabola = {
  stem: string; a: number; p: number; q: number; d: number; distanceText?: string
  pText: string; qText: string; yText: string; original?: string; completed?: string
}
const graphRows: Record<number, Parabola[]> = {
  129: [
    { stem: 'y=-3x^2', a: -3, p: 0, q: 0, d: 1, pText: '0', qText: '0', yText: '-3' },
    { stem: 'y=\\frac23x^2', a: 2/3, p: 0, q: 0, d: 1, pText: '0', qText: '0', yText: '\\frac23' },
    { stem: 'y=-\\frac13x^2', a: -1/3, p: 0, q: 0, d: 3, pText: '0', qText: '0', yText: '-3' },
  ],
  131: [
    { stem: 'y=x^2-3', a: 1, p: 0, q: -3, d: 2, pText: '0', qText: '-3', yText: '1' },
    { stem: 'y=2x^2+2', a: 2, p: 0, q: 2, d: 1, pText: '0', qText: '2', yText: '4' },
    { stem: 'y=-x^2+3', a: -1, p: 0, q: 3, d: 1, pText: '0', qText: '3', yText: '2' },
  ],
  132: [
    { stem: 'y=2(x-1)^2', a: 2, p: 1, q: 0, d: 1, pText: '1', qText: '0', yText: '2', original: 'y=2x^2' },
    { stem: 'y=-(x+1)^2', a: -1, p: -1, q: 0, d: 1, pText: '-1', qText: '0', yText: '-1', original: 'y=-x^2' },
  ],
  133: [
    { stem: 'y=2(x+1)^2+1', a: 2, p: -1, q: 1, d: 1, pText: '-1', qText: '1', yText: '3', original: 'y=2x^2' },
    { stem: 'y=-(x-2)^2-2', a: -1, p: 2, q: -2, d: 2, pText: '2', qText: '-2', yText: '-6', original: 'y=-x^2' },
  ],
  135: [
    { stem: 'y=x^2-2x+2', a: 1, p: 1, q: 1, d: 1, pText: '1', qText: '1', yText: '2', completed: '(x-1)^2+1' },
    { stem: 'y=-x^2+2x+3', a: -1, p: 1, q: 4, d: 1, pText: '1', qText: '4', yText: '3', completed: '-(x-1)^2+4' },
    { stem: 'y=-2x^2+6x+3', a: -2, p: 1.5, q: 7.5, d: 1, pText: '\\frac32', qText: '\\frac{15}2', yText: '\\frac{11}2', completed: '-2(x-\\frac32)^2+\\frac{15}2' },
    { stem: 'y=\\frac12x^2+2x', a: 0.5, p: -2, q: -2, d: 1, pText: '-2', qText: '-2', yText: '-\\frac32', completed: '\\frac12(x+2)^2-2' },
    { stem: 'y=(x+2)(x-1)', a: 1, p: -0.5, q: -2.25, d: 1.5, pText: '-\\frac12', qText: '-\\frac94', yText: '0', completed: '(x+\\frac12)^2-\\frac94' },
    { stem: 'y=(3x+2)(x-2)', a: 3, p: 2/3, q: -16/3, d: 4/3, distanceText: '\\frac43', pText: '\\frac23', qText: '-\\frac{16}3', yText: '0', completed: '3(x-\\frac23)^2-\\frac{16}3' },
  ],
}

export const quadraticGraphRows = graphRows

const signHint: Copy = ['二次の係数の符号を確認しよう。平方は0以上です。', '检查二次项系数的正负。平方是不小于0的。']
const zeroHint: Copy = ['平方の中を0にする入力を代入して確かめよう。', '代入使平方括号内为0的输入来检查。']
const pointHint: Copy = ['軸からの距離が同じ2点で高さを計算しよう。', '计算距对称轴相同距离的两点的纵坐标。']
const addHint: Copy = ['括弧の内側は横の移動、外の定数は縦の移動です。', '括号内对应水平平移，括号外的常数对应竖直平移。']
const constantHint: Copy = ['展開して、定数項が元の式と同じか確認しよう。', '展开式子，检查常数项是否与原式相同。']
const movedHint: Copy = ['横の移動はすべての x に代入し、縦の移動は関数値全体に加えます。', '水平平移要替换所有的 x，竖直平移则加到整个函数值上。']
const pair = (x: string | number, y: string | number) => '(' + x + ',' + y + ')'
const flip = (s: string) => s === '0' ? s : s.startsWith('-') ? s.slice(1) : '-' + s

function graphPart(row: Parabola, number: number): Part {
  const opensUp = row.a > 0
  const position = number === 129 ? [] : [
    decision('axis', ['対称軸は？', '对称轴是什么？'], 0, math('x=' + row.pText),
      option(math('x=' + row.pText)), option(math('y=' + row.pText), ['左右対称なので軸は縦の直線です。', '图像左右对称，对称轴是竖直直线。']),
      option(math('x=' + (row.p === 0 ? '1' : flip(row.pText))), zeroHint)),
    decision('vertex', ['頂点は？', '顶点是什么？'], 0,
      ['平方が0のときに残る値が頂点の高さです。', '平方为0时，剩下的值就是顶点的高度。'],
      option(math(pair(row.pText,row.qText))),
      option(math(pair(row.pText,row.q === 0 ? '1' : flip(row.qText))), addHint),
      option(math(pair(row.p === 0 ? '1' : flip(row.pText),row.qText)), zeroHint)),
  ]
  const opening = decision('opening', ['放物線の開く向きは？', '抛物线开口朝哪个方向？'], opensUp ? 0 : 1,
    opensUp ? ['下に凸で、上向きに開きます。', '开口向上。'] : ['上に凸で、下向きに開きます。', '开口向下。'],
    option(['上向き（下に凸）', '开口向上'], signHint), option(['下向き（上に凸）', '开口向下'], signHint),
    option(['横向き', '开口朝侧面'], ['入力が横軸、出力が縦軸です。', '输入在横轴，输出在纵轴。']))
  const points = decision('points', [
    '軸から左右に $' + (row.distanceText ?? row.d) + '$ 離れた点の高さは？',
    '距对称轴左右各 $' + (row.distanceText ?? row.d) + '$ 的两点高度是多少？',
  ], 0, ['左右の距離の平方が同じなので、両点の高さは同じです。', '左右距离的平方相同，因此两点高度相同。'],
  option(math(row.yText)), option(math(row.yText === row.qText ? '1' : row.qText), ['それは頂点の高さです。軸からの距離の平方も使おう。', '这是顶点高度。还要考虑距轴距离的平方。']),
  option(math(row.yText === '0' ? '-1' : flip(row.yText)), pointHint))
  const transform = row.original ? [decision('shift', ['元のグラフからの移動量（横・縦）は？', '相对原图像的平移量（横向，纵向）是什么？'], 0,
    ['頂点の横と縦の移動量が、そのままグラフの移動量です。', '顶点的横、纵移动量就是整条图像的平移量。'],
    option(math(pair(row.p,row.q))), option(math(pair(-row.p,row.q)), zeroHint),
    option(math(pair(row.p,row.q === 0 ? 1 : -row.q)), addHint))] : []
  const square = row.completed ? [decision('square', ['平方完成した形は？', '配方后的式子是什么？'], 0,
    ['展開すると元の二次式に戻ります。', '展开后可以还原原二次式。'],
    option(math(row.completed)), option(math(row.completed + '+1'), constantHint),
    option(math(row.completed + '-1'), constantHint))] : []
  const stem: Copy = row.original
    ? ['$' + row.stem + '$（元のグラフ $' + row.original + '$）', '$' + row.stem + '$（原图像 $' + row.original + '$）']
    : math(row.stem)
  const firstOpeningExample = number === 129 && row.a === -3
  return {
    stem,
    decisions: [...square, ...position, ...transform,
      firstOpeningExample ? withDerivation(opening, { before: [[
        '頂点は原点です。二次の係数が $-3<0$ であることから、頂点以外の高さの符号を考えます。',
        '顶点在原点。根据二次项系数 $-3<0$，判断顶点以外的纵坐标符号。',
      ]] }) : opening,
      firstOpeningExample ? withDerivation(points, {
        before: [both('$(-1)^2=1^2$')],
        expression: ['f(-1)=f(1)=', ''],
        after: [['原点と、軸の左右にある同じ高さの2点をグラフで確かめます。', '在图中核对原点及轴两侧等高的两点。']],
      }) : points,
    ],
  }
}

const translatedPoints = [[3,5],[-1,2],[-3,-4],[1,-1]]
const translationParts: Part[] = translatedPoints.map(([x,y]) => ({
  stem: math(pair(x,y)),
  decisions: [
    decision('image', ['右に2、下に3移した点は？', '向右移2、向下移3后得到哪一点？'], 0,
      ['横に2を足し、縦から3を引きます。', '横坐标加2，纵坐标减3。'],
      option(math(pair(x+2,y-3))), option(math(pair(x-2,y+3)), ['これは逆向きに戻す移動です。', '这是反向移动。']),
      option(math(pair(x-3,y+2)), ['横の量と縦の量を交換していないか確認しよう。', '检查是否交换了横向和纵向的移动量。'])),
    decision('preimage', ['同じ移動によって与点に移る元の点は？', '经过同样的平移后到达已知点的原坐标是什么？'], 0,
      ['与点から逆方向へ戻した点を、右に2・下に3移すと与点に着きます。', '从已知点逆向求原坐标，再向右2、向下3可回到已知点。'],
      option(math(pair(x-2,y+3))), option(math(pair(x+2,y-3)), ['今度は移動先から移動元へ戻します。', '这次要从终点回到起点。']),
      option(math(pair(x+3,y-2)), ['逆に戻す前に、横と縦の移動量を確認しよう。', '反向移动前先确认横向和纵向的移动量。'])),
  ],
}))

const squareRows = [
  ['x^2-4x+7','-2', '4', '(x-2)^2+3'],
  ['-2x^2-4x-6','1','1','-2(x+1)^2-4'],
  ['2x^2-3x+1','-\\frac34','\\frac9{16}','2(x-\\frac34)^2-\\frac18'],
  ['\\frac13x^2-\\frac43x+\\frac73','-2','4','\\frac13(x-2)^2+1'],
  ['(x+1)(x-3)','-1','1','(x-1)^2-4'],
  ['(2x+1)(3-x)','-\\frac54','\\frac{25}{16}','-2(x-\\frac54)^2+\\frac{49}8'],
]
const squareParts: Part[] = squareRows.map(([stem, half, square, finished], i) => {
  const expansions = [['x^2-2x-3','x^2+2x-3','x^2-2x+3'],['-2x^2+5x+3','-2x^2+7x+3','2x^2+5x+3']]
  const expansion = expansions[i - 4]
  return {
    stem: math(stem),
    decisions: [
      ...(expansion ? [decision('expand', ['まず積を展開すると？', '先展开乘积得到什么？'], 0,
        ['二次項・一次項・定数項をそれぞれまとめます。', '分别合并二次项、一次项和常数项。'],
        option(math(expansion[0])), option(math(expansion[1]), ['一次の項になる積を2つとも計算しよう。', '计算产生一次项的两个乘积。']),
        option(math(expansion[2]), ['符号がある項どうしの積を確認しよう。', '检查带符号项相乘的结果。']))] : []),
      withDerivation(decision('half', ['二次係数をくくった後、一次の係数の半分は？', '提取二次项系数后，一次项系数的一半是多少？'], 0,
        ['平方の括弧内には、くくった後の一次係数の半分を入れます。', '平方括号内使用提取后二分之一的一次项系数。'],
        option(math(half)), option(math(flip(half)), ['くくった後の一次係数の符号を保持しよう。', '保留提取后一次项系数的符号。']),
        option(math('2\\cdot(' + half + ')'), ['ここでは一次係数の半分を選びます。', '这里应取一次项系数的一半。'])), i === 0 ? {
        before: [['二次の係数は $1$ です。一次の係数を半分にして、平方に使う値を決めます。', '二次项系数是 $1$。把一次项系数减半，确定平方中要用的数。']],
        expression: ['\\frac{-4}{2}=', ''],
      } : {}),
      withDerivation(decision('adjust', ['括弧の中に補う平方の定数項は？', '括号内需要补上哪个平方常数？'], 0,
        ['選んだ半分の値を二乗し、同じ量を引いて等式を保ちます。', '平方刚求出的一半，再减去相同的量以保持等式。'],
        option(math(square)), option(math(flip(square)), ['実数の平方は負になりません。', '实数的平方不会为负。']),
        option(math(square + '+1'), ['半分の値をそのまま二乗しよう。', '直接平方刚得到的一半。'])), i === 0 ? {
        before: [['括弧の中で一次の係数の半分を二乗した数を加え、括弧の外で同じ数を引きます。', '把一次项系数的一半平方后加在括号内，再在括号外减去同一个数。']],
        expression: ['(x^2-4x+', ')-(-2)^2+7'],
        after: [both('$x^2-4x+4=(x-2)^2$'), both('$-4+7=3$')],
      } : {}),
      withDerivation(decision('complete', ['調整まで終えた式は？', '调整后的平方形式是什么？'], 0,
        ['平方部分を展開し、一次項と定数項も元の式に戻ることを確認できます。', '展开平方部分，可以检查一次项和常数项是否还原。'],
        option(math(finished)), option(math(finished + '+1'), constantHint), option(math(finished + '-1'), constantHint)), i === 0
        ? { expression: ['x^2-4x+7=', ''] } : {}),
    ],
  }
})

const reflections: Part[] = [[3,5],[-2,3]].map(([x,y]) => ({
  stem: math(pair(x,y)),
  decisions: [
    decision('reflect-x', ['$x$ 軸に関して対称な点は？', '关于 $x$ 轴对称的点是什么？'], 0,
      ['横座標はそのまま、縦座標の符号を変えます。', '横坐标不变，纵坐标变号。'],
      option(math(pair(x,-y))), option(math(pair(-x,y)), ['軸に平行な横座標は変わりません。', '与轴平行的横坐标不变。']),
      option(math(pair(-x,-y)), ['両方の符号を変えるのは原点対称です。', '两坐标均变号是关于原点对称。'])),
    decision('reflect-y', ['$y$ 軸に関して対称な点は？', '关于 $y$ 轴对称的点是什么？'], 0,
      ['与えられた点に戻り、横座標だけ符号を変えます。', '从已知点出发，只改变横坐标的符号。'],
      option(math(pair(-x,y))), option(math(pair(x,-y)), ['縦座標を変えるのは横軸に関する対称です。', '纵坐标变号对应关于横轴对称。']),
      option(math(pair(-x,-y)), ['前の小問の移動を続けず、与点から考えよう。', '不要延续上一问的移动，应从已知点出发。'])),
    decision('reflect-origin', ['原点に関して対称な点は？', '关于原点对称的点是什么？'], 0,
      ['2点の中点が原点になるよう、両方の符号を変えます。', '两点中点为原点，因此两个坐标均变号。'],
      option(math(pair(-x,-y))), option(math(pair(x,-y)), ['横座標どうしの和も0にしよう。', '两个横坐标的和也应为0。']),
      option(math(pair(-x,y)), ['縦座標どうしの和も0にしよう。', '两个纵坐标的和也应为0。'])),
  ],
}))

const transformationChoice = (id: string, prompt: Copy, good: string, first: string, second: string, explanation: Copy, hints: [Copy, Copy] = [movedHint, constantHint]) =>
  decision(id, prompt, 0, explanation, option(math(good)), option(math(first), hints[0]), option(math(second), hints[1]))
const solveShift = (id: string, good: string, first: string, second: string, explanation: Copy) =>
  transformationChoice(id, ['変換した式は？', '变换后的式子是什么？'], good, first, second, explanation)

const horizontal = (id: string, row: readonly [string,string,string,string,string]): Part => ({
  stem: math(row[0]),
  decisions: [
    transformationChoice('substitute', ['横に1、縦に−2移した式を関数 $f$ で表そう。', '用函数 $f$ 表示右移1、下移2后的式子。'],
      'f(x-1)-2', 'f(x+1)-2', 'f(x-1)+2',
      ['右へ動かした点の高さを元の式で調べるため、入力を1戻します。', '为了从原函数求右移后的点的高度，输入先减1。'],
      [zeroHint, addHint]),
    solveShift(id, row[1], row[2], row[3], [
      '元の式の全ての $x$ を $x-1$ に替えてから2を引くと、$' + row[4] + '$ です。',
      '将原式中所有的 $x$ 换成 $x-1$ 后减2，得 $' + row[4] + '$。',
    ]),
  ],
})

const reflectRows = [
  ['-x+1','x-1','x+1','-x-1'],
  ['2x^2+x','-2x^2-x','2x^2-x','-2x^2+x'],
  ['-x^2-x-6','x^2+x+6','-x^2+x-6','x^2-x+6'],
] as const
const reflectedFunctions: Part[] = reflectRows.map(([stem,a,b,c], index) => ({
  stem: math('y='+stem),
  decisions: [
    ...(index === 0 ? [withDerivation(decision('reflect-action', [
      '横軸・縦軸・原点に関する対称移動で、符号を変える座標は順にどれ？',
      '关于横轴、纵轴和原点对称时，依次改变哪些坐标的符号？',
    ], 0, ['横軸からの距離を保って反対側へ移すと、縦座標だけが反対符号になります。', '关于横轴对称到另一侧时，到横轴的距离不变，只有纵坐标变号。'],
      option(['縦座標、横座標、両方', '纵坐标、横坐标、两者']),
      option(['横座標、縦座標、両方', '横坐标、纵坐标、两者'], ['横軸について反転しても、点は横に動きません。', '关于横轴翻折时，点不会横向移动。']),
      option(['両方、横座標、縦座標', '两者、横坐标、纵坐标'], ['原点をはさんで反対側へ移すと、横と縦が両方とも反対符号になります。', '移动到原点的正对面，横、纵坐标都变号。'])), {
      before: [['元の式を $f(x)=-x+1$ とおき、点の動きから新しい式を作ります。', '令原函数为 $f(x)=-x+1$，从点的变化写出新方程。']],
    })] : []),
    withDerivation(transformationChoice('reflect-x', ['$x$ 軸について対称な式は？', '关于 $x$ 轴对称后的式子是什么？'], a,b,c,
      ['同じ入力で出力全体の符号を変えます。', '输入不变，将整个输出变号。'], [signHint, signHint]), index === 0
      ? { before: [both('$-f(x)=-(-x+1)$')], expression: ['y=', ''] } : {}),
    withDerivation(transformationChoice('reflect-y', ['$y$ 軸について対称な式は？', '关于 $y$ 轴对称后的式子是什么？'], b,a,c,
      ['出力の符号を変えず、入力を $-x$ にします。', '不改变输出的符号，将输入换成 $-x$。'], [signHint, movedHint]), index === 0
      ? { before: [both('$f(-x)=-(-x)+1$')], expression: ['y=', ''] } : {}),
    withDerivation(transformationChoice('reflect-origin', ['原点について対称な式は？', '关于原点对称后的式子是什么？'], c,a,b,
      ['元の式の入力を $-x$ に置き換え、それから出力全体の符号を変えます。', '先把原式的输入换成 $-x$，再将整个输出变号。'], [movedHint, signHint]), index === 0
      ? { before: [both('$-f(-x)=-(x+1)$')], expression: ['y=', ''] } : {}),
  ],
}))

export const piecewiseRows = [
  [{ expr: '-x+2', condition: 'x<2', left: null, right: 2, closedLeft: false, closedRight: false, a: 0, b: -1, c: 2 },
   { expr: 'x-2', condition: 'x\\ge2', left: 2, right: null, closedLeft: true, closedRight: false, a: 0, b: 1, c: -2 }],
  [{ expr: '1', condition: 'x<0', left: null, right: 0, closedLeft: false, closedRight: false, a: 0, b: 0, c: 1 },
   { expr: 'x+1', condition: 'x\\ge0', left: 0, right: null, closedLeft: true, closedRight: false, a: 0, b: 1, c: 1 }],
  [{ expr: 'x^2', condition: 'x<0', left: null, right: 0, closedLeft: false, closedRight: false, a: 1, b: 0, c: 0 },
   { expr: 'x', condition: '0\\le x<1', left: 0, right: 1, closedLeft: true, closedRight: false, a: 0, b: 1, c: 0 },
   { expr: '-x^2+2x', condition: 'x\\ge1', left: 1, right: null, closedLeft: true, closedRight: false, a: -1, b: 2, c: 0 }],
] as const
const closingHint: Copy = ['等号がある側だけが、その端点を含みます。', '只有带等号的一侧才包含对应端点。']
const piecewiseParts: Part[] = piecewiseRows.map((rows, index) => ({
  stem: math('y=\\begin{cases}' + rows.map((r) => r.expr + '&(' + r.condition + ')').join('\\\\') + '\\end{cases}'),
  decisions: [
    ...rows.map((row, i) => {
      const opposite = row.left === null ? row.condition.replace('<','\\ge')
        : row.right === null ? row.condition.replace('\\ge','<') : 'x\\in\\mathbb R'
      const swapped = row.condition === '0\\le x<1' ? '0<x\\le1'
        : row.condition.includes('\\ge') ? row.condition.replace('\\ge','>')
          : row.condition.replace('<','\\le')
      const piece = transformationChoice('piece-' + (i+1), [
        '$y=' + row.expr + '$ の枝を描く範囲は？', '在哪个范围内绘制 $y=' + row.expr + '$ 这一段？',
      ], row.condition, swapped, opposite, closingHint, [closingHint, ['式が指定された範囲の外へは延長しません。', '不要把这一段延伸到指定范围之外。']])
      return index === 0 && i === 1 ? withDerivation(piece, {
        before: [both('$-2+2=0$'), both('$2-2=0$')],
        after: [[
          'どちらの式でも境界の高さは $0$ ですが、$x=2$ を含むのは右側の枝です。したがって図には点 $(2,0)$ が一つ現れます。',
          '两式在边界的纵坐标都是 $0$，但只有右侧这段包含 $x=2$，所以图上只有一个点 $(2,0)$。',
        ]],
      }) : piece
    }),
  ],
}))

const question = (number: number,title: Copy,prompt: Copy,parts: Part[]): PracticeQuestion => ({number,title,prompt,parts})
const draw: Copy = ['グラフを描き、軸と頂点を求めよう。', '绘制图像并确定对称轴和顶点。']
const shiftDraw: Copy = ['グラフを描き、軸・頂点と、元のグラフからの移動を答えよう。', '绘制图像，指出对称轴、顶点和与原图像相比的平移量。']
const originalQuestions = [
  question(129,['放物線の開く向き','抛物线的开口方向'],['それぞれのグラフを描き、上に凸か下に凸かを答えよう。','绘制各图像，并判断抛物线的开口方向。'],graphRows[129].map((r)=>graphPart(r,129))),
  question(130,['点の平行移動','点的平移'],['右へ2、下へ3の移動で、各点の移動先と、各点に移る移動元を求めよう。','在右移2、下移3的变换中，求每个已知点的对应终点，以及移动至该已知点的起点。'],translationParts),
  question(131,['上下に動く放物線','放物线的竖直平移'],draw,graphRows[131].map((r)=>graphPart(r,131))),
  question(132,['左右に動く放物線','放物线的水平平移'],shiftDraw,graphRows[132].map((r)=>graphPart(r,132))),
  question(133,['縦横に動く放物線','放物线的水平与竖直平移'],shiftDraw,graphRows[133].map((r)=>graphPart(r,133))),
  question(134,['平方完成','配方'],['それぞれの二次式を平方完成しよう。','对各二次式进行配方。'],squareParts),
  question(135,['平方完成から作図する','配方与绘图'],draw,graphRows[135].map((r)=>graphPart(r,135))),
  question(136,['点の対称移動','点的对称变换'],['各点を横軸、縦軸、原点に関して順に対称移動しよう。','分别求各点关于横轴、纵轴、原点的对称点。'],reflections),
  question(137,['頂点で比べる平行移動','用顶点比较平移'],['1本目の放物線から2本目への平行移動を求めよう。','求从第一条抛物线到第二条抛物线的平移。'],[{
    stem: math('y=x^2-4x+4\\quad\\to\\quad y=x^2+2x-1'),
    decisions: [
      withDerivation(transformationChoice('start-square',['元の式を平方完成すると？','原式配方后是什么？'],'(x-2)^2','(x+2)^2','(x-2)^2+4',['元の頂点は $(2,0)$ です。','原顶点是 $(2,0)$。']), {
        before: [['移動前と移動先で、平方が $0$ になるときの座標を比べます。', '比较平移前后平方项为 $0$ 时的坐标。']],
        expression: ['x^2-4x+4=', ''],
      }),
      withDerivation(transformationChoice('end-square',['移動後の式を平方完成すると？','平移后的式子配方后是什么？'],'(x+1)^2-2','(x-1)^2-2','(x+1)^2-1',['移動先の頂点は $(-1,-2)$ です。','新顶点是 $(-1,-2)$。']), {
        before: [both('$x^2+2x-1=(x^2+2x+1)-1-1$')],
        expression: ['x^2+2x-1=', ''],
      }),
      withDerivation(transformationChoice('shift',['移動量（横・縦）は？','平移量（横向，纵向）是什么？'],'(-3,-2)','(3,2)','(-1,-2)',['移動先から移動元の座標を引きます。','用新顶点坐标减原顶点坐标。'],[movedHint,zeroHint]), {
        expression: ['(-1-2,-2-0)=', ''],
        after: [['横が $-3$、縦が $-2$ なので、左へ $3$、下へ $2$ の平行移動です。', '横向是 $-3$，纵向是 $-2$，所以向左平移 $3$、向下平移 $2$。']],
      }),
    ],
  }]),
  question(138,['平行移動後の式','平移后的方程'],['それぞれ横に1、縦に−2移した式を求めよう。','求各图像右移1、下移2后的方程。'],[
    horizontal('result',['y=-x^2','-x^2+2x-3','-x^2-2x-3','-x^2+2x+1','-(x-1)^2-2']),
    horizontal('result',['y=2x^2+4x','2x^2-4','2x^2+8x+4','2x^2-2','2(x-1)^2+4(x-1)-2']),
    horizontal('result',['y=3x^2+x-4','3x^2-5x-4','3x^2-5x-3','3x^2+7x-2','3(x-1)^2+(x-1)-6']),
  ]),
  question(139,['原点を通るように移す','平移至通过原点'],['放物線 $y=x^2-4x+3$ を指定方向へ移し、原点を通る放物線の式をすべて求めよう。','沿指定方向平移抛物线 $y=x^2-4x+3$，求所有经过原点的方程。'],[
    {stem:['縦方向の移動','竖直方向的平移'],decisions:[
      transformationChoice('intercept',['元の縦軸との交点は？','原图像与纵轴的交点是什么？'],'(0,3)','(3,0)','(0,-3)',['$x=0$ の出力は3です。','$x=0$ 时输出为3。'],[zeroHint,signHint]),
      solveShift('result','x^2-4x','x^2-4x+6','x^2-7x+3',['縦に−3移動すると、切片が0になります。','下移3后，截距变为0。']),
    ]},
    {stem:['横方向の移動','水平方向的平移'],decisions:[
      transformationChoice('roots',['元の横軸との交点の横座標は？','原图像与横轴交点的横坐标是什么？'],'1,3','-1,-3','0,3',['$(x-1)(x-3)=0$ の解は1と3です。','$(x-1)(x-3)=0$ 的解为1和3。'],[signHint,zeroHint]),
      transformationChoice('result',['原点を通る式をすべて選ぼう。','选出经过原点的所有方程。'],'y=x^2-2x,\\;y=x^2+2x','y=x^2-2x','y=x^2+2x',[
        '元の2つの零点のうち、どちらを原点へ移すかで2通りになります。',
        '原来的两个零点都可以移动到原点，因此有两种方程。',
      ],[['零点1を移した式です。零点3を原点へ移す場合も考えよう。','这对应移动零点1。还要考虑把零点3移到原点。'],
        ['零点3を移した式です。零点1を原点へ移す場合も考えよう。','这对应移动零点3。还要考虑把零点1移到原点。']]),
    ]},
  ]),
  question(140,['グラフの対称移動','图像的对称变换'],['横軸、縦軸、原点について対称移動した式をそれぞれ求めよう。','分别求关于横轴、纵轴和原点对称的方程。'],reflectedFunctions),
  question(141,['移動を逆にたどる','逆推图像变换'],['左へ1、下へ3平行移動し、さらに横軸について対称移動した結果から、元の放物線の式を求めよう。','图像先左移1、下移3，再关于横轴对称。根据结果求原抛物线方程。'],[{
    stem: math('y=x^2-2x+2'),
    decisions: [
      decision('reverse-order',['最初にどの操作を戻す？','应先撤销哪一步？'],0,['最後に行った対称移動を先に戻します。','先撤销最后一步对称变换。'],
        option(['横軸に関する対称','关于横轴对称']),option(['左への平行移動','向左平移'],['平行移動は対称移動の前に行いました。','平移发生在对称变换之前。']),
        option(['下への平行移動','向下平移'],['先に対称を戻してから平行移動を戻そう。','先撤销对称，再撤销平移。'])),
      transformationChoice('undo-reflection',['対称移動だけを戻した式は？','只撤销对称变换后的式子是什么？'],'-x^2+2x-2','x^2+2x+2','-x^2-2x-2',
        ['高さ全体の符号を変えます。','将整个高度变号。'],[signHint,signHint]),
      solveShift('result','-x^2+4x-2','-x^2-2','-x^2+4x-8',['次に右へ1・上へ3動かし、元の順に戻すと与式と一致します。','再右移1、上移3；按原顺序变换可还原已知式。']),
    ],
  }]),
  question(142,['水平な直線に関する対称','关于水平直线对称'],['直線 $y=-2$ に関する対称移動を考えよう。','求关于直线 $y=-2$ 对称的图像。'],[{
    stem: math('y=2x^2-4x+1'),
    decisions: [
      transformationChoice('heights',['同じ横座標の元の高さ $f(x)$ と移動後 $g(x)$ の関係は？','同一横坐标处，原高度 $f(x)$ 与新高度 $g(x)$ 的关系是什么？'],
        'f(x)+g(x)=-4','f(x)+g(x)=0','f(x)+g(x)=-2',
        ['中点の高さは $-2$ なので、和は $2\\cdot(-2)$ です。','中点高度为 $-2$，因此两高度之和为 $2\\cdot(-2)$。'],
        [['横軸ではなく $y=-2$ が対称の基準です。','对称轴是 $y=-2$，不是横轴。'],
         ['和を2で割った値が中点の高さになります。','两高度之和除以2才是中点高度。']]),
      solveShift('result','-2x^2+4x-5','-2x^2+4x-1','2x^2-4x-3',['$g(x)=-4-f(x)$ を整理します。','化简 $g(x)=-4-f(x)$。']),
    ],
  }]),
  question(143,['区間ごとのグラフ','分段函数图像'],['式ごとに指定範囲だけを描き、境界点の開閉も確かめよう。','只在各式的指定区间绘图，并核对端点是否包含。'],piecewiseParts),
]
const questions = applyPracticePartRevisions(originalQuestions, graphRevisions)
const section = { id: 'quadratic-graphs', title: ['2次関数のグラフ', '二次函数的图像'] } satisfies Parameters<typeof createPracticeQuestion>[2]
export const quadraticGraphTargets = practiceTargets(questions)
export const quadraticGraphSource = questions.map((entry) => createPracticeQuestion(entry, 0, section))
export const quadraticGraphSourceZh = questions.map((entry) => createPracticeQuestion(entry, 1, section))
