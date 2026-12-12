import { applyPracticePartRevisions, both, createPracticeQuestion, decision, math, option, practiceTargets, withDerivation } from './quadraticAuthoring'
import type { Copy, Part, PracticeQuestion } from './quadraticAuthoring'
import { intersectionPartRevisions } from './quadraticRevision174216'

type Triad = readonly [correct: string, wrongA: string, wrongB: string]
type FunctionCoefficients = readonly [a: number, b: number, c: number]
type IntersectionFigure = { curves: readonly FunctionCoefficients[]; points: readonly (readonly [x: number,y: number])[]; labels?: readonly string[] }
const equalHint: Copy = ['同じ点では二つの式の $y$ が等しいので、右辺同士を等置します。', '同一点的两个 $y$ 值相等，因此令两个右侧表达式相等。']
const coordinateHint: Copy = ['求めた根は横座標です。縦座標は元の式に戻して確かめます。', '求得的根是横坐标，需要代回原式确定纵坐标。']
const axisHint: Copy = ['$x$ 軸上の点は縦座標が0です。$y=0$ として考えます。', '$x$ 轴上各点的纵坐标为0，因此令 $y=0$。']
const signHint: Copy = ['判別式が正なら異なる2点、0なら1点、負なら共有点なしです。', '判别式为正时有两个不同交点，为0时有一个交点，为负时没有交点。']
const rootHint: Copy = ['因数を一つずつ0として解くか、解の公式で両方の根を確かめます。', '分别令各因式为0，或使用求根公式检查两个根。']
const substituteHint: Copy = ['点の横座標と縦座標を元の式に代入して確認します。', '将点的横坐标与纵坐标代回原式验证。']
const coordinatePrompt: Copy = ['共有点の座標は？', '交点的坐标是什么？']
const equationPrompt: Copy = ['横座標を求める式は？', '求横坐标的方程是什么？']
const conditionPrompt: Copy = ['判別式の条件は？', '判别式需要满足什么条件？']
const countPrompt: Copy = ['共有点の個数は？', '交点有几个？']
const axisPrompt: Copy = ['$x$ 軸との共有点を求めよう。', '求与 $x$ 轴的交点。']
const checkPrompt: Copy = ['共有点の有無を調べ、あれば座標も求めよう。', '判断是否相交，若相交则求出交点坐标。']

function choose(id: string, prompt: Copy, options: Triad, explanation: Copy, hintA: Copy, hintB: Copy) {
  return decision(id,prompt,0,explanation,option(math(options[0])),option(math(options[1]),hintA),option(math(options[2]),hintB))
}
const part = (stem: Copy, ...decisions: Part['decisions']): Part => ({stem,decisions})
const make = (number: number,title: Copy,prompt: Copy,parts: Part[]): PracticeQuestion => ({number,title,prompt,parts})
const eq = (options: Triad, explain: Copy) => choose('equation',equationPrompt,options,explain,equalHint,axisHint)
const point = (options: Triad, explain: Copy) => choose('result',coordinatePrompt,options,explain,coordinateHint,rootHint)
const condition = (options: Triad, explain: Copy) => choose('condition',conditionPrompt,options,explain,signHint,signHint)
const answer = (options: Triad, explain: Copy, hint = substituteHint) =>
  choose('result',['求める式や値は？','所求的式子或数值是什么？'],options,explain,hint,substituteHint)

const xAxisRows = [
  ['2x^2-x-6','(2x+3)(x-2)=0','(2x-3)(x+2)=0','(2x+3)(x+2)=0','(2,0),(-3/2,0)','(0,2),(0,-3/2)','(2,0),(3/2,0)'],
  ['3x^2-7x-1','3x^2-7x-1=0','3x^2-7x+1=0','3x^2+7x-1=0','((7\\pm\\sqrt{61})/6,0)','(0,(7\\pm\\sqrt{61})/6)','((7\\pm\\sqrt{37})/6,0)'],
  ['-x^2+6x-9','(x-3)^2=0','(x+3)^2=0','(x-3)(x+3)=0','(3,0)','(-3,0)','(0,3)'],
  ['-(x+1)^2+4','(x+1)^2=4','(x-1)^2=4','(x+1)^2=-4','(1,0),(-3,0)','(3,0),(-1,0)','(1,0)'],
] as const
const counts = [
  ['x^2-3x+1','5','-5','13',2], ['x^2+6x+9','0','72','27',1], ['3x^2+4x+2','-8','8','40',0],
  ['-2x^2+x+1','9','-7','7',2], ['-x^2+4x-9','-20','20','52',0], ['-4x^2-12x-9','0','288','108',1],
] as const
const commonRows = [
  ['y=x^2,\\quad y=x+2','x^2-x-2=0','x^2+x+2=0','x^2-x+2=0','(-1,1),(2,4)','(-1,0),(2,0)','(-2,0),(1,3)'],
  ['y=-x^2+1,\\quad y=5-4x','(x-2)^2=0','(x+2)^2=0','x^2-4x-4=0','(2,-3)','(2,0)','(-2,-3)'],
  ['y=x^2-x+4,\\quad y=2x+2','(x-1)(x-2)=0','(x+1)(x+2)=0','x^2-x+2=0','(1,4),(2,6)','(1,0),(2,0)','(1,2),(2,4)'],
  ['y=4x^2-6x+1,\\quad y=2x-4','4x^2-8x+5=0','4x^2-8x-3=0','4x^2-4x+5=0',null,null,null],
  ['y=x^2-3x+2,\\quad y=-x^2+x+2','2x(x-2)=0','2(x-2)=0','2x(x+2)=0','(0,2),(2,0)','(0,0),(2,0)','(0,2)'],
  ['y=x^2-4x+5,\\quad y=-x^2+8x-13','2(x-3)^2=0','2(x+3)^2=0','2x^2-12x-18=0','(3,2)','(3,0)','(-3,2)'],
] as const
const commonParts = commonRows.map(([stem,right,badA,badB,points,wrongA,wrongB], index) => {
  const equation = eq([right,badA,badB],['二つの式を等置して、右辺を0に整理します。','令两式右侧相等，整理为右侧等于0。'])
  const result = points !== null && wrongA !== null && wrongB !== null
    ? point([points,wrongA,wrongB],['左の式と右の式のどちらに根を代入しても同じ高さになります。','将根代回任一原式，得到相同的纵坐标。'])
    : decision('result', ['共有点は？','有没有交点？'],0,
      ['$D=(-8)^2-4\\cdot4\\cdot5=-16$ なので実数の横座標がありません。','$D=(-8)^2-4\\cdot4\\cdot5=-16$，因此没有实数横坐标。'],
      option(['共有点なし','没有交点']),option(math('(1,-2)'),signHint),option(math('(0,-4),(2,0)'),equalHint))
  if (index !== 0) return part(math(stem), equation, result)
  return part(math(stem),
    withDerivation(equation, { before: [
      ['共有点では二つのグラフの高さが同じです。','交点处，两条图线的纵坐标相等。'],
      both('$x^2=x+2$'),
    ] }),
    withDerivation(result, { before: [
      both('$(x-2)(x+1)=0$'),
      both('$x=-1,\\ 2$'),
      ['求まった二つの横座標を $y=x+2$ に戻し、対応する縦座標を求めます。','把两个横坐标代回 $y=x+2$，求各自对应的纵坐标。'],
    ], after:[both('$y(-1)=-1+2=1$'),both('$y(2)=2+2=4$')] }),
  )
})

const questions = [
  make(184,['横軸との共有点の座標','与横轴的交点坐标'],axisPrompt,xAxisRows.map(([stem,a,b,c,d,e,f], index) => {
    const equation = eq([a,b,c],axisHint)
    const result = point([d,e,f],['方程式の解を横座標とし、縦座標を0にします。','将方程的根作为横坐标，纵坐标为0。'])
    return index === 0 ? part(math('y='+stem),
      withDerivation(equation, { before:[axisHint,both('$2x^2-x-6=0$')] }),
      withDerivation(result, { before:[both('$2x+3=0\\quad\\text{or}\\quad x-2=0$'),both('$x=-\\frac32,\\ 2$')] }),
    ) : part(math('y='+stem),equation,result)
  })),
  make(185,['判別式で共有点を数える','用判别式判断交点个数'],['$x$ 軸との共有点の個数を求めよう。','求与 $x$ 轴的交点个数。'],counts.map(([stem,d,b,c,count]) =>
    part(math('y='+stem),
      choose('discriminant',['判別式 $D$ は？','判别式 $D$ 是多少？'],[d,b,c],['$y=0$ とした式の $b^2-4ac$ を計算します。','令 $y=0$，计算对应方程的 $b^2-4ac$。'],axisHint,rootHint),
      choose('result',countPrompt,[String(count),String((count+1)%3),String((count+2)%3)],signHint,signHint,signHint)))),
  make(186,['交わり方から定数の範囲へ','由相交情况求常数范围'],['条件を満たす $m$ の範囲を求めよう。','求满足条件的 $m$ 的范围。'],[
    part(['$y=x^2+5x+m$ が横軸と異なる2点で交わる。','$y=x^2+5x+m$ 与横轴交于两个不同的点。'],
      condition(['25-4m>0','25-4m\\ge0','25+4m>0'],signHint),answer(['m<25/4','m\\le25/4','m>25/4'],['重解なら接点になるので等号を含めません。','重根只产生切点，因此不包含等号。'],signHint)),
    part(['$y=x^2-4x+m$ が横軸と共有点をもたない。','$y=x^2-4x+m$ 与横轴没有交点。'],
      condition(['16-4m<0','16-4m\\le0','16+4m<0'],signHint),answer(['m>4','m\\ge4','m<4'],['$m=4$ では1点で接するので除きます。','$m=4$ 时相切，有一个交点，因此排除。'],signHint)),
    part(['$y=2x^2+3x-2m+1$ が横軸と共有点をもつ。','$y=2x^2+3x-2m+1$ 与横轴有交点。'],
      condition(['16m+1\\ge0','16m+1>0','1-16m\\ge0'],signHint),answer(['m\\ge-1/16','m>-1/16','m\\ge1/16'],['接して1点をもつ場合も含めます。','相切时也有一个交点。'],signHint)),
  ]),
  make(187,['接する係数と接点','相切时的系数与切点'],['横軸に接するときの $m$ と接点を求めよう。','求与横轴相切时的 $m$ 与切点。'],[
    part(math('y=x^2+2mx+m+2'),
      withDerivation(condition(['4(m+1)(m-2)=0','4(m-1)(m+2)=0','4(m+1)(m-2)>0'],
        ['接するので判別式が0になります。','相切时判别式为0。']),
        { before:[axisHint,both('$D=(2m)^2-4(m+2)$'),both('$D=4(m^2-m-2)$')] }),
      withDerivation(choose('result',['$m$ の値と接点の対応は？','$m$ 与切点如何对应？'],
        ['m=-1:(1,0),\\quad m=2:(-2,0)','m=-1:(-1,0),\\quad m=2:(2,0)','m=2:(-2,0)'],
        ['横軸との接点なので縦座標は0です。','切点位于横轴上，因此纵坐标为0。'],
        ['重解の横座標は $m$ そのものではなく、$-m$ です。','重根的横坐标是 $-m$，不是 $m$。'],
        ['積が0になるもう一つの $m$ も確かめます。','还要找出使乘积为0的另一个 $m$。']),
        { before:[both('$m=-1,\\ 2$'),both('$x=-\\frac{2m}{2}=-m$')] })),
    part(math('y=x^2-\\sqrt5 x+m^2+2m'),
      condition(['4m^2+8m-5=0','4m^2-8m-5=0','4m^2+8m+5=0'],both('$D=5-4(m^2+2m)=0$')),
      answer(['m=1/2,-5/2:\\ (\\sqrt5/2,0)','m=1/2,-5/2:\\ (-\\sqrt5/2,0)','m=1/2:\\ (\\sqrt5/2,0)'],
        ['どちらの $m$ でも、重解の式 $-b/(2a)$ に入る係数は同じなので接点も同じです。','两个 $m$ 对应的 $-b/(2a)$ 相同，因此切点相同。'],coordinateHint)),
  ]),
  make(188,['横軸から切り取る長さ','横轴上截出的线段长'],['二つの交点の間の長さを求めよう。','求两个交点之间的距离。'],[
    part(math('y=x^2-2x-8'),eq(['(x-4)(x+2)=0','(x+4)(x-2)=0','(x-4)(x-2)=0'],axisHint),
      answer(['6','2','-6'],['左の端は−2、右の端は4。距離は $4-(-2)=6$ です。','左端为−2，右端为4，距离为 $4-(-2)=6$。'],coordinateHint)),
    part(math('y=x^2+6x+7'),eq(['(x+3)^2=2','(x+3)^2=-2','(x-3)^2=2'],both('$x^2+6x+7=(x+3)^2-2$')),
      answer(['2\\sqrt2','-6','\\sqrt2'],['横座標は $-3\\pm\\sqrt2$。大きい根から小さい根を引きます。','横坐标为 $-3\\pm\\sqrt2$，较大的根减较小的根。'],coordinateHint)),
  ]),
  make(189,['共有点が切り替わる値','交点个数发生变化的值'],['$m$ の値ごとに横軸との共有点の個数を答えよう。','按 $m$ 的取值判断与横轴的交点个数。'],[
    part(math('y=x^2-4x+2m'),
      condition(['D=16-8m','D=16+8m','D=16-4m'],axisHint),
      answer(['2\\ (m<2),\\ 1\\ (m=2),\\ 0\\ (m>2)','0\\ (m<2),\\ 1\\ (m=2),\\ 2\\ (m>2)','2\\ (m\\le2),\\ 0\\ (m>2)'],signHint,signHint)),
  ]),
  make(190,['零点を因数として使う','把零点写为因式'],['条件を満たす放物線の式を求めよう。','求满足条件的抛物线方程。'],[
    part(['$(-4,0),(-2,0),(0,-4)$ を通る。','经过 $(-4,0),(-2,0),(0,-4)$。'],
      withDerivation(eq(['y=a(x+4)(x+2)','y=a(x-4)(x-2)','y=a(x+4)^2'],['横軸との2交点が二つの零点を与えます。','与横轴的两交点给出两个零点。']),
        { before:[['零点 $r$ に対応する因数は $x-r$ です。ここでは $r=-4$ と $r=-2$ を使います。','零点 $r$ 对应因式 $x-r$。这里使用 $r=-4$ 和 $r=-2$。']] }),
      withDerivation(choose('result',['$(0,-4)$ を通る放物線の式は？','经过 $(0,-4)$ 的抛物线方程是什么？'],
        ['y=-(x+4)(x+2)/2','y=(x+4)(x+2)/2','y=-(x+4)(x+2)'],both('$a=-\\frac12$'),substituteHint,substituteHint),
        { before:[both('$-4=a(0+4)(0+2)$'),both('$-4=8a$')] })),
    part(['$(2,0)$ で横軸に接し、$(-2,12)$ を通る。','在 $(2,0)$ 与横轴相切，且经过 $(-2,12)$。'],
      eq(['y=a(x-2)^2','y=a(x+2)^2','y=a(x-2)(x+2)'],['接点の横座標2は重解です。','切点的横坐标2是重根。']),
      answer(['y=3(x-2)^2/4','y=3(x+2)^2/4','y=3(x-2)^2'],both('$12=16a\\Rightarrow a=3/4$'))),
  ]),
  make(191,['放物線から係数の符号を読む','从抛物线图像判断系数的符号'],['図は $y=ax^2+bx+c$ のグラフ。図の位置関係から判断しよう。','图为 $y=ax^2+bx+c$。根据图上的位置关系判断。'],[
    part(['図から $a,b,c,D,a+b+c$ の符号を選ぼう。','根据图像选择 $a,b,c,D,a+b+c$ 的符号。'],
      choose('opens',['開く向きと縦軸との交点から？','开口方向与纵轴交点说明什么？'],['a<0,\\ c<0','a>0,\\ c<0','a<0,\\ c>0'],
        ['下向きで、縦軸との交点は原点より下です。','开口向下，与纵轴的交点在原点下方。'],axisHint,coordinateHint),
      answer(['a<0,\\ b>0,\\ c<0,\\ D>0,\\ a+b+c>0','a<0,\\ b<0,\\ c<0,\\ D>0,\\ a+b+c>0','a<0,\\ b>0,\\ c<0,\\ D<0,\\ a+b+c<0'],
        ['軸 $-b/(2a)$ は正で $a<0$ だから $b>0$。横軸と2点で交わり、$x=1$ で図は横軸より上です。','轴 $-b/(2a)$ 为正且 $a<0$，所以 $b>0$。与横轴有两交点，且 $x=1$ 时在横轴上方。'],signHint)),
    part(['$a,b$ を固定して $c$ だけを変えたとき、変わらないものを選ぼう。','固定 $a,b$，只改变 $c$，选择保持不变的量。'],
      decision('result',['どれが変わらない？','哪一项保持不变？'],0,
        ['頂点の横座標は $-b/(2a)$。$c$ を変えるとグラフは上下に移動します。','顶点横坐标为 $-b/(2a)$。改变 $c$ 只使图像上下移动。'],
        option(['頂点の横座標の符号','顶点横坐标的符号']),option(['横軸との共有点の個数','与横轴的交点个数'],signHint),option(['頂点の縦座標の符号','顶点纵坐标的符号'],coordinateHint))),
  ]),
  make(192,['二つの根と線分の長さ','两个根与线段长度'],['上向きの放物線は横軸と $P(\\alpha,0),Q(\\beta,0)$ で交わる。図の通り $0<\\alpha<\\beta$ とする。','开口向上的抛物线与横轴交于 $P(\\alpha,0),Q(\\beta,0)$。如图有 $0<\\alpha<\\beta$。'],[
    part(['$OP\\cdot OQ$ と $PQ$ を $a,b,c$ で表そう。','用 $a,b,c$ 表示 $OP\\cdot OQ$ 和 $PQ$。'],
      choose('lengths',['図から、それぞれの長さは？','由图可知各线段的长度是什么？'],['OP=\\alpha,\\ OQ=\\beta,\\ PQ=\\beta-\\alpha','OP=\\beta,\\ OQ=\\alpha,\\ PQ=\\alpha-\\beta','OP=\\alpha,\\ OQ=\\beta,\\ PQ=\\alpha+\\beta'],
        ['原点より右に $P,Q$ がこの順に並びます。','原点右侧依次是 $P,Q$。'],coordinateHint,coordinateHint),
      answer(['OP\\cdot OQ=c/a,\\ PQ=\\sqrt{b^2-4ac}/a','OP\\cdot OQ=-b/a,\\ PQ=\\sqrt{b^2-4ac}/a','OP\\cdot OQ=c/a,\\ PQ=\\sqrt{b^2-4ac}/(2a)'],
        ['積は解と係数の関係で $c/a$。2根の差を取ると分子で根号が2倍となり、分母の $2a$ と約分できます。','根的乘积为 $c/a$。两根相减时分子中的根号项变为两倍，与分母 $2a$ 约去。'],rootHint)),
  ]),
  make(193,['放物線と直線の共有点','抛物线与直线的交点'],['発展・STEP B。'+checkPrompt[0],'拓展・STEP B。'+checkPrompt[1]],commonParts.slice(0,4)),
  make(194,['二つの放物線の共有点','两条抛物线的交点'],['発展・STEP B。'+checkPrompt[0],'拓展・STEP B。'+checkPrompt[1]],commonParts.slice(4)),
  make(195,['直線が動くときの共有点の個数','直线移动时的交点个数'],['発展問題。定数 $k$ ごとに共有点の個数を求めよう。','拓展题。按 $k$ 的取值求交点个数。'],[
    part(math('y=x^2,\\quad y=-2x+k'),
      eq(['x^2+2x-k=0','x^2-2x-k=0','x^2+2x+k=0'],equalHint),
      answer(['2\\ (k>-1),\\ 1\\ (k=-1),\\ 0\\ (k<-1)','0\\ (k>-1),\\ 1\\ (k=-1),\\ 2\\ (k<-1)','2\\ (k>1),\\ 1\\ (k=1),\\ 0\\ (k<1)'],
        ['$D=4(k+1)$。$k=-1$ の境目で接します。','$D=4(k+1)$。临界值 $k=-1$ 时相切。'],signHint)),
  ]),
  make(196,['放物線と直線が接する条件','抛物线与直线相切的条件'],['発展問題。接する $k$ と、そのときの接点を求めよう。','拓展题。求使两者相切的 $k$ 与切点。'],[
    part(math('y=x^2-4x+2,\\quad y=2x+k'),
      eq(['x^2-6x+2-k=0','x^2-2x+2-k=0','x^2-6x+2+k=0'],equalHint),
      withDerivation(condition(['28+4k=0','28-4k=0','28+4k>0'],['接するので、等置した方程式が重解をもちます。','相切时，令两式相等得到的方程有重根。']),
        { before:[both('$D=(-6)^2-4(2-k)$'),both('$D=28+4k$')] }),
      withDerivation(choose('result',['$k$ と接点の座標の組は？','$k$ 和切点坐标如何配对？'],
        ['k=-7,\\ (3,-1)','k=-7,\\ (3,0)','k=7,\\ (3,13)'],
        ['直線でも放物線でも、$x=3$ での高さは $-1$ です。','在直线和抛物线上，$x=3$ 时的纵坐标都是 $-1$。'],
        ['この接点は $x$ 軸上とは限りません。直線に横座標3を代入して縦座標を確かめます。','切点不一定在 $x$ 轴上。把横坐标3代入直线，求出纵坐标。'],
        ['接するときの係数は、$28+4k=0$ を解いて確かめます。','解 $28+4k=0$ 来确认相切时的系数。']),
        { before:[both('$4k=-28$'),both('$x=-\\frac{-6}{2}=3$'),['この横座標を直線 $y=2x+k$ に戻します。','把这个横坐标代回直线 $y=2x+k$。']],
          after:[both('$y=2\\cdot3-7=-1$')] })),
  ]),
]

export const intersectionFigures: Record<number,IntersectionFigure[]> = {
  184: [
    {curves:[[2,-1,-6]],points:[[-1.5,0],[2,0]]},
    {curves:[[3,-7,-1]],points:[[(7-Math.sqrt(61))/6,0],[(7+Math.sqrt(61))/6,0]],labels:['((7−√61)/6, 0)','((7+√61)/6, 0)']},
    {curves:[[-1,6,-9]],points:[[3,0]]},
    {curves:[[-1,-2,3]],points:[[-3,0],[1,0]]},
  ],
  191: [{curves:[[-1,4,-2.5]],points:[]}],
  192: [{curves:[[1,-4,3]],points:[[1,0],[3,0]],labels:['P(α, 0)','Q(β, 0)']}],
  193: [
    {curves:[[1,0,0],[0,1,2]],points:[[-1,1],[2,4]]},
    {curves:[[-1,0,1],[0,-4,5]],points:[[2,-3]]},
    {curves:[[1,-1,4],[0,2,2]],points:[[1,4],[2,6]]},
    {curves:[[4,-6,1],[0,2,-4]],points:[]},
  ],
  194: [
    {curves:[[1,-3,2],[-1,1,2]],points:[[0,2],[2,0]]},
    {curves:[[1,-4,5],[-1,8,-13]],points:[[3,2]]},
  ],
  196: [{curves:[[1,-4,2],[0,2,-7]],points:[[3,-1]]}],
}

const section = {id:'quadratic-intersections',title:['グラフと共有点','图像与交点']} satisfies Parameters<typeof createPracticeQuestion>[2]
const revisedQuestions = applyPracticePartRevisions(questions, intersectionPartRevisions)
export const quadraticIntersectionTargets = practiceTargets(revisedQuestions)
export const quadraticIntersectionSource = revisedQuestions.map(entry=>createPracticeQuestion(entry,0,section))
export const quadraticIntersectionSourceZh = revisedQuestions.map(entry=>createPracticeQuestion(entry,1,section))
