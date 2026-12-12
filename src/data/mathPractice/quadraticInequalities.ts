import { applyPracticePartRevisions, both, createPracticeQuestion, decision, math, option, practiceTargets, withDerivation } from './quadraticAuthoring'
import type { Copy, Part, PracticeQuestion } from './quadraticAuthoring'
import { inequalityPartRevisions } from './quadraticRevision174216'

type Triad = readonly [correct: string, wrongA: string, wrongB: string]
type Root = readonly [label: string, value: number]
type RangeFigure = { roots: readonly Root[]; region: 'inside'|'outside'|'left'|'right'; closed: boolean }
type RootRow = readonly [stem: string, roots: readonly [Root,Root], region: 'inside'|'outside', closed: boolean]

const rootsPrompt: Copy = ['境目となる零点は？', '作为分界点的零点是什么？']
const rangePrompt: Copy = ['不等式を満たす範囲は？', '满足不等式的范围是什么？']
const signHint: Copy = ['根の間と外側で、左辺の符号を一つずつ確かめます。', '分别检查两根之间和两根外侧的左侧符号。']
const inclusionHint: Copy = ['零点では左辺は0です。不等号に等号がつくか確かめます。', '在零点左侧等于0，检查不等号是否包含等号。']
const equationHint: Copy = ['境目では左右が等しくなります。等式にして根を求めます。', '在分界点左右两侧相等，先解相应的方程。']
const commonHint: Copy = ['各条件の範囲を別に求め、両方に含まれる部分だけを取ります。', '分别求出各条件的范围，只保留同时属于两者的部分。']
const discrHint: Copy = ['実数解をもつには判別式が0以上。重解を含むかも確認します。', '有实数解要求判别式非负，同时确认是否包含重根。']
const shapeHint: Copy = ['二次係数の符号で開く向きが決まります。係数が0なら一次式として確認します。', '二次项系数的符号决定开口方向，系数为0时应检查一次式。']

function choose(id: string,prompt: Copy, choices: Triad,why: Copy,hintA: Copy,hintB: Copy) {
  return decision(id,prompt,0,why,option(math(choices[0])),option(math(choices[1]),hintA),option(math(choices[2]),hintB))
}
const part = (stem: Copy,...decisions: Part['decisions']): Part => ({stem,decisions})
const question = (number: number,title: Copy,prompt: Copy,parts: Part[]): PracticeQuestion=>({number,title,prompt,parts})
const solve: Copy=['不等式をグラフの位置と照らして解こう。','根据图像的位置解不等式。']
const coefficientPrompt: Copy=['条件を満たす $m$ の範囲を求めよう。','求满足条件的 $m$ 的范围。']
const number = (x: number): Root => [String(x),x]
const fraction = (n: number,d: number): Root => [n+'/'+d,n/d]
const radical = (label: string,value: number): Root => [label,value]
const set = (...rows: string[])=>'\\begin{cases}'+rows.join('\\\\')+'\\end{cases}'
const all = 'x\\in\\mathbb R'
const empty = '\\varnothing'

function range(roots: readonly [Root,Root], region: 'inside'|'outside', closed: boolean, variable = 'x') {
  const [a,b]=roots.map(root=>root[0])
  const less=closed?'\\le ':'<'
  return region==='inside' ? a+less+variable+less+b : variable+less+a+',\\quad '+b+less+variable
}

function orderedRoots(roots: readonly [Root,Root]) {
  return choose('roots',rootsPrompt,
    ['x='+roots[0][0]+',\\ '+roots[1][0], 'x='+roots[0][0], 'x='+roots[1][0]],
    ['零点を小さい順に並べ、左右と間で符号を調べます。','将两个零点按从小到大排列，分别检查两侧及中间的符号。'],equationHint,equationHint)
}

const rootRows: Record<number,RootRow[]> = {
  198: [
    ['(x-2)(x+1)<0',[number(-1),number(2)],'inside',false],
    ['(x+4)(x+1)\\ge0',[number(-4),number(-1)],'outside',true],
    ['x(x+3)\\ge0',[number(-3),number(0)],'outside',true],
  ],
  199: [
    ['x^2-7x+10>0',[number(2),number(5)],'outside',false],
    ['x^2-2x-8<0',[number(-2),number(4)],'inside',false],
    ['x^2+5x\\le0',[number(-5),number(0)],'inside',true],
  ],
  200: [
    ['3x^2-7x+2<0',[fraction(1,3),number(2)],'inside',false],
    ['2x^2-7x-4\\le0',[fraction(-1,2),number(4)],'inside',true],
    ['6x^2-7x-3>0',[fraction(-1,3),fraction(3,2)],'outside',false],
    ['x^2-4x+2>0',[radical('2-\\sqrt2',2-Math.SQRT2),radical('2+\\sqrt2',2+Math.SQRT2)],'outside',false],
    ['x^2+5x+1<0',[radical('(-5-\\sqrt{21})/2',(-5-Math.sqrt(21))/2),radical('(-5+\\sqrt{21})/2',(-5+Math.sqrt(21))/2)],'inside',false],
    ['2x^2+5x-1\\ge0',[radical('(-5-\\sqrt{33})/4',(-5-Math.sqrt(33))/4),radical('(-5+\\sqrt{33})/4',(-5+Math.sqrt(33))/4)],'outside',true],
    ['x^2<4',[number(-2),number(2)],'inside',false],
    ['x^2-18>0',[radical('-3\\sqrt2',-3*Math.SQRT2),radical('3\\sqrt2',3*Math.SQRT2)],'outside',false],
    ['2x^2-9\\ge0',[radical('-3\\sqrt2/2',-3*Math.SQRT2/2),radical('3\\sqrt2/2',3*Math.SQRT2/2)],'outside',true],
  ],
  201: [
    ['-x^2+3x+10<0',[number(-2),number(5)],'outside',false],
    ['3x-x^2\\ge0',[number(0),number(3)],'inside',true],
    ['-3x^2+6x-2\\ge0',[radical('(3-\\sqrt3)/3',1-Math.sqrt(3)/3),radical('(3+\\sqrt3)/3',1+Math.sqrt(3)/3)],'inside',true],
  ],
}
const twoRootParts = (p: number) => rootRows[p].map(([stem,roots,region,closed], index) => {
  const rootDecision = orderedRoots(roots)
  const regionDecision = choose('result',rangePrompt,[range(roots,region,closed),range(roots,region==='inside'?'outside':'inside',closed),range(roots,region,!closed)],
      p===201
        ? ['下向きでは零点の間で正、外側で負です。等号のあるときだけ零点を含めます。','开口向下时，两零点之间为正，外侧为负。只有不等式包含等号时才包含零点。']
        : ['上向きでは零点の間で負、外側で正です。等号のあるときだけ零点を含めます。','开口向上时，两零点之间为负，外侧为正。只有不等式包含等号时才包含零点。'],
      signHint,inclusionHint)
  if (p !== 201 || index !== 0) return part(math(stem),rootDecision,regionDecision)
  return part(math(stem),
    withDerivation(rootDecision, { before:[both('$-x^2+3x+10=-(x+2)(x-5)$')] }),
    withDerivation(regionDecision, { before:[
      ['放物線は下に開きます。零点の間と外側を比べて、左辺が厳密に負の範囲を選びます。','抛物线开口向下。比较零点之间和外侧，选出左侧严格为负的区域。'],
      both('$f(0)=10>0$'),
    ] }),
  )
})

const lineRows = [
  ['-4x+1>0',fraction(1,4),'left',false], ['5x-4<0',fraction(4,5),'left',false],
  ['-x/2-1\\le0',number(-2),'right',true], ['2x+3\\ge0',fraction(-3,2),'right',true],
] as const
function half(root: Root, region:'left'|'right', closed:boolean) {
  return region==='left' ? 'x'+(closed?'\\le ':'<')+root[0] : root[0]+(closed?'\\le ':'<')+'x'
}
export const inequalityRanges: Record<number,RangeFigure[]> = Object.fromEntries([
  [197,lineRows.map(([,root,region,closed])=>({roots:[root],region,closed}))],
  ...Object.entries(rootRows).map(([p,rows])=>[p,rows.map(([,roots,region,closed])=>({roots,region,closed}))]),
])

// The sign restriction in each row applies after moving all terms to one side.
const repeatedRows = [
  ['(x-1)^2\\le0','(x-1)^2\\le0','(x+1)^2\\le0','x=1',all,empty],
  ['(x+4)^2\\ge0','(x+4)^2\\ge0','(x-4)^2<0',all,'x=-4',empty],
  ['x^2+4x+4<0','(x+2)^2<0','(x-2)^2>0',empty,'x=-2',all],
  ['x^2-10x+25\\ge0','(x-5)^2\\ge0','(x+5)^2<0',all,'x=5',empty],
  ['4x^2-12x+9>0','(2x-3)^2>0','(2x+3)^2>0','x\\ne3/2',all,'x=3/2'],
  ['-x^2-8x-16>0','(x+4)^2<0','(x-4)^2>0',empty,'x=-4',all],
  ['-2\\sqrt2 x\\ge x^2+2','(x+\\sqrt2)^2\\le0','(x-\\sqrt2)^2\\le0','x=-\\sqrt2','x=\\sqrt2',all],
  ['3(x-1)^2-12\\le6x^2-(x+3)^2','2x^2\\ge0','2x^2<0',all,'x=0',empty],
] as const

const fixedSignRows = [
  ['x^2-2x+3<0','D=-8','D=8',empty,all,'x<1'],
  ['2x^2+5x+4\\ge0','D=-7','D=7',all,empty,'x\\ge0'],
  ['-x^2+3x-5<0','D=-11','D=11',all,empty,'x<0'],
  ['-2x\\ge3x^2+1','D=-8','D=8',empty,all,'x\\le0'],
] as const

const commonRows = [
  [set('x^2-x-2<0','x^2-x>0'),'-1<x<2','x<0,\\ 1<x','(-1,0)\\cup(1,2)','(-1,2)','(0,1)'],
  [set('x^2\\le4','x^2-x-12<0'),'-2\\le x\\le2','-3<x<4','[-2,2]','(-3,4)','(-2,2)'],
  [set('2x^2+5x<3','3x^2+11x<4'),'-3<x<1/2','-4<x<1/3','(-3,1/3)','(-4,1/2)','[-3,1/3]'],
  [set('4x^2+16x\\le9','x^2+2x>3'),'-9/2\\le x\\le1/2','x<-3,\\ 1<x','[-9/2,-3)','[-9/2,1/2]','(-9/2,-3]'],
  [set('x^2+x-2<0','x^2+x-1\\ge0'),'-2<x<1','x\\le(-1-\\sqrt5)/2,\\ (-1+\\sqrt5)/2\\le x','(-2,(-1-\\sqrt5)/2]\\cup[(-1+\\sqrt5)/2,1)','(-2,1)','((-1-\\sqrt5)/2,(-1+\\sqrt5)/2)'],
  [set('x^2-10x+20<0','-x^2+6x-3>0'),'5-\\sqrt5<x<5+\\sqrt5','3-\\sqrt6<x<3+\\sqrt6','(5-\\sqrt5,3+\\sqrt6)','(3-\\sqrt6,5+\\sqrt5)','(5-\\sqrt5,5+\\sqrt5)'],
] as const

type Segment = readonly [left: number | null, right: number | null, leftClosed?: boolean, rightClosed?: boolean]
type CommonFigure = readonly [upper: readonly Segment[], lower: readonly Segment[], both: readonly Segment[]]
export const commonInequalityFigures: Record<number, CommonFigure[]> = {
  204: [
    [[[-1,2]], [[null,0],[1,null]], [[-1,0],[1,2]]],
    [[[-2,2,true,true]], [[-3,4]], [[-2,2,true,true]]],
    [[[-3,0.5]], [[-4,1/3]], [[-3,1/3]]],
    [[[-4.5,0.5,true,true]], [[null,-3],[1,null]], [[-4.5,-3,true,false]]],
    [[[-2,1]], [[null,(-1-Math.sqrt(5))/2,false,true],[(-1+Math.sqrt(5))/2,null,true,false]],
      [[-2,(-1-Math.sqrt(5))/2,false,true],[(-1+Math.sqrt(5))/2,1,true,false]]],
    [[[5-Math.sqrt(5),5+Math.sqrt(5)]], [[3-Math.sqrt(6),3+Math.sqrt(6)]], [[5-Math.sqrt(5),3+Math.sqrt(6)]]],
  ],
  205: [
    [[[null,-5],[1,null]], [[-7,3,true,true]], [[-7,-5,true,false],[1,3,false,true]]],
    [[[null,-1],[3,null]], [[-Math.sqrt(5),Math.sqrt(5)]], [[-Math.sqrt(5),-1]]],
  ],
}

const commonParts = commonRows.map(([stem,r1,r2,ans,wrongA,wrongB])=>part(math(stem),
  choose('first',['上の条件だけの解は？','只考虑上方条件，解是什么？'],[r1,r2,empty],
    ['まず上の条件について、0になる点と不等号を見ます。','先检查上方条件的零点与不等号。'],commonHint,equationHint),
  choose('second',['下の条件だけの解は？','只考虑下方条件，解是什么？'],[r2,r1,empty],
    ['次に下の条件について、同じ順で調べます。','再按同样顺序检查下方条件。'],commonHint,equationHint),
  choose('result',rangePrompt,[ans,wrongA,wrongB],commonHint,commonHint,inclusionHint),
))

const conditionPrompt: Copy = ['使う条件は？','应该使用哪一个条件？']
const coefficient = (stem: Copy, formula: Triad, result: Triad, why: Copy) => part(stem,
  choose('condition',conditionPrompt,formula,why,discrHint,shapeHint),
  choose('result',rangePrompt,result,['境目に対応する等号を調べてから、符号の合う区間を取ります。','先检查分界值处是否包含等号，再取符号符合条件的区间。'],inclusionHint,signHint))

const questions = [
  question(197,['直線の上下と1次不等式','直线的上下位置与一次不等式'],solve,lineRows.map(([stem,root,region,closed], index) => {
    const rootDecision = choose('roots',rootsPrompt,['x='+root[0],'x=-('+root[0]+')','x=0'],
      ['左辺が0となる入力を求めます。','求使左侧等于0的自变量。'],equationHint,equationHint)
    if (index === 0) return part(math(stem),
      withDerivation(rootDecision,{ before:[both('$-4x+1=0$'),both('$-4x=-1$')] }),
      withDerivation(choose('result',['負の数で割ったあとの不等号は？','除以负数后，不等号应是什么？'],['<','>','\\le'],
        ['負の数で割るので不等号を逆にします。零点で左辺は0なので、等号は含めません。','除以负数后，不等号反向。零点处左侧为0，因此不含等号。'],
        ['両辺を $-4$ で割るので、不等号の向きを逆にします。','两边除以 $-4$，不等号方向要反转。'],
        ['境界では左辺が0です。もとの不等号は $>$ なので等号を含めません。','边界处左侧为0。原不等号为 $>$，所以不包含等号。']),
        { before:[both('$-4x>-1$')],expression:['x','\\frac14'] }),
    )
    return part(math(stem),rootDecision,
      choose('result',rangePrompt,[half(root,region,closed),half(root,region==='left'?'right':'left',closed),half(root,region,!closed)],
        ['零点の左と右で左辺の符号が逆になります。傾きと等号を確かめます。','零点左右两侧符号相反，应检查斜率与等号。'],signHint,inclusionHint))
  })),
  question(198,['因数から符号の範囲を読む','由因式判断符号范围'],solve,twoRootParts(198)),
  question(199,['因数分解して不等式を解く','先因式分解再解不等式'],solve,twoRootParts(199)),
  question(200,['解法を選んで零点を求める','选用适合的方法求零点'],solve,twoRootParts(200)),
  question(201,['下向きの放物線で符号を読む','根据开口向下的抛物线判断符号'],solve,twoRootParts(201)),
  question(202,['重解の点と等号','重根与等号'],solve,repeatedRows.map(([stem,form,wrongForm,ans,a,b])=>part(math(stem),
    choose('prepare',['平方にまとめた同値な条件は？','化成平方后的等价条件是什么？'],[form,wrongForm,'x^2=0'],
      ['すべての項を片側に集め、平方の符号を先に確かめます。','将所有项移到一侧，先检查平方的符号。'],equationHint,signHint),
    choose('result',rangePrompt,[ans,a,b],
      ['平方は常に0以上。0になる入力だけが、等号の有無によって扱いが変わります。','平方总是非负，只有平方等于0的自变量会因是否包含等号而改变。'],inclusionHint,signHint)))),
  question(203,['零点がないときの符号','没有零点时的符号'],solve,fixedSignRows.map(([stem,d,wrongD,ans,a,b])=>part(math(stem),
    choose('prepare',['零点を調べる判別式は？','用于判断零点的判别式是什么？'],[d,wrongD,'D=0'],
      ['すべての項を片側に整理して判別式を計算します。','把所有项移到一侧后计算判别式。'],discrHint,equationHint),
    choose('result',rangePrompt,[ans,a,b],['零点がなく、符号は二次係数で決まります。','没有零点，符号由二次项系数决定。'],shapeHint,signHint)))),
  question(204,['連立不等式の共通範囲','联立不等式的公共范围'],solve,commonParts),
  question(205,['連鎖不等式を二つに分ける','把连锁不等式拆成两个条件'],solve,[
    part(math('5<x^2+4x\\le21'),
      choose('first',['下限と上限を別々の不等式にすると？','分别写出下限和上限的不等式是什么？'],
        ['x^2+4x>5,\\quad x^2+4x\\le21','x^2+4x<5,\\quad x^2+4x\\le21','x^2+4x>21'],
        ['両方を満たさなければなりません。','这两个条件必须同时满足。'],signHint,commonHint),
      withDerivation(choose('result',rangePrompt,['[-7,-5)\\cup(1,3]','[-7,3]','[-5,1]'],
        ['−7 と3は含み、−5 と1は下限が厳密なので除きます。','包含 −7 和3；下限是严格不等式，因此排除 −5 和1。'],
        ['上限だけでなく、−5 と1の間で下限も満たすかを確かめます。','除了上限，还要检查 −5 与1之间是否满足下限。'],
        ['−5 と1の間で $(x+5)(x-1)$ は負になります。必要なのは正の範囲です。','在 −5 与1之间，$(x+5)(x-1)$ 为负。题目要求它为正。']),
        { before:[
          both('$(x+5)(x-1)>0\\quad\\Longrightarrow\\quad x<-5\\ \\text{or}\\ 1<x$'),
          both('$(x+7)(x-3)\\le0\\quad\\Longrightarrow\\quad -7\\le x\\le3$'),
          ['上の範囲と下の範囲が重なるところだけを残します。','只保留上、下两个范围重叠的部分。'],
        ] })),
    part(math('2x+3<x^2<5'),
      choose('first',conditionPrompt,['(x-3)(x+1)>0,\\quad x^2<5','(x-3)(x+1)<0,\\quad x^2<5','x^2>5'],commonHint,signHint,commonHint),
      choose('result',rangePrompt,['(-\\sqrt5,-1)','(-1,\\sqrt5)','(-\\sqrt5,\\sqrt5)'],['外側の $x<-1$ または $x>3$ と、$-\\sqrt5<x<\\sqrt5$ が重なるのは左側です。','外侧 $x<-1$ 或 $x>3$ 与 $-\\sqrt5<x<\\sqrt5$ 的公共部分在左侧。'],commonHint,inclusionHint)),
  ]),
  question(206,['長方形の面積の上下限','长方形面积的上下限'],['直角二等辺三角形 $ABC$ の図のように長方形 $PQCR$ を作る。面積が5 cm²以上8 cm²以下となる $x$ の範囲を求めよう。','如图在等腰直角三角形 $ABC$ 中作长方形 $PQCR$，求使面积在5平方厘米至8平方厘米之间（含端点）的 $x$ 的范围。'],[
    part(both('$BC=CA=6,\\quad PR=x$'),
      choose('model',['面積の式は？','面积的式子是什么？'],['x(6-x)','6x','x^2'],['二つの辺は $x$ と $6-x$、変数の範囲は $0<x<6$ です。','两条边为 $x$ 与 $6-x$，变量范围为 $0<x<6$。'],commonHint,equationHint),
      choose('result',rangePrompt,['[1,2]\\cup[4,5]','[1,5]','(1,2)\\cup(4,5)'],
        ['面積が5以上で $1\\le x\\le5$。8以下で $x\\le2$ または $x\\ge4$。両方を満たす範囲を取ります。','面积不低于5要求 $1\\le x\\le5$，不超过8要求 $x\\le2$ 或 $x\\ge4$。取公共范围。'],commonHint,inclusionHint)),
  ]),
  question(207,['実数解の条件と定数','实数解条件与常数'],coefficientPrompt,[
    coefficient(both('$x^2+2mx+3=0$'),['m^2-3\\ge0','m^2-3>0','m^2+3\\ge0'],['m\\le-\\sqrt3,\\ \\sqrt3\\le m','-\\sqrt3\\le m\\le\\sqrt3','m< -\\sqrt3,\\ \\sqrt3<m'],both('$D/4=m^2-3$')),
    coefficient(both('$x^2+mx+m=0$'),['m(m-4)\\ge0','m(m-4)>0','m(m+4)\\ge0'],['m\\le0,\\ 4\\le m','0\\le m\\le4','m<0,\\ 4<m'],both('$D=m^2-4m$')),
  ]),
  question(208,['異なる2解と解なしを分ける','区分两个不同解和无解'],both('$x^2-2mx-4m=0$'),[
    coefficient(['異なる2つの実数解をもつ。','有两个不同实数解。'],['m(m+4)>0','m(m+4)\\ge0','m(m-4)>0'],['m<-4,\\ 0<m','-4<m<0','m\\le-4,\\ 0\\le m'],both('$D/4=m(m+4)$')),
    coefficient(['実数解をもたない。','没有实数解。'],['m(m+4)<0','m(m+4)\\le0','m(m-4)<0'],['-4<m<0','-4\\le m\\le0','m<-4,\\ 0<m'],both('$D/4=m(m+4)<0$')),
  ]),
  question(209,['横軸との位置関係を不等式に直す','把与横轴的位置关系变成不等式'],coefficientPrompt,[
    coefficient(['$y=x^2-2mx+2m+3$ が横軸と共有点をもつ。','$y=x^2-2mx+2m+3$ 与横轴有交点。'],['(m+1)(m-3)\\ge0','(m+1)(m-3)>0','(m-1)(m+3)\\ge0'],['m\\le-1,\\ 3\\le m','-1\\le m\\le3','m<-1,\\ 3<m'],both('$D/4=m^2-2m-3$')),
    coefficient(['$y=x^2+2mx-m+2$ が横軸と共有点をもたない。','$y=x^2+2mx-m+2$ 与横轴没有交点。'],['(m+2)(m-1)<0','(m+2)(m-1)\\le0','(m-2)(m+1)<0'],['-2<m<1','-2\\le m\\le1','m<-2,\\ 1<m'],both('$D/4=m^2+m-2$')),
  ]),
  question(210,['定数で変わる共有点の個数','交点个数如何随常数变化'],['$m$ ごとに横軸との共有点を数えよう。','按 $m$ 的取值求与横轴的交点个数。'],[
    part(math('y=x^2+(m+3)x+3m+4'),
      withDerivation(choose('condition',['横軸との共有点の個数を決める判別式を因数分解すると？','将决定横轴交点个数的判别式因式分解，得到什么？'],
        ['D=(m+1)(m-7)','D=(m-1)(m+7)','D=(m+3)^2'],both('$D=(m+3)^2-4(3m+4)$'),discrHint,equationHint),
        { before:[both('$D=(m+3)^2-4(3m+4)$'),both('$D=m^2-6m-7$')] }),
      withDerivation(choose('result',['共有点の個数は？','交点有几个？'],
        ['2\\;(m<-1,7<m),\\ 1\\;(m=-1,7),\\ 0\\;(-1<m<7)','0\\;(m<-1,7<m),\\ 1\\;(m=-1,7),\\ 2\\;(-1<m<7)','2\\;(m\\le-1,7\\le m),\\ 0\\;(-1<m<7)'],
        ['判別式が0になる二つの境目はいずれも接点が一つです。','在判别式为0的两个边界，都只有一个切点。'],signHint,inclusionHint),
        { before:[
          ['二つの因数の符号を比べます。$m<-1$ と $m>7$ では同符号、$-1<m<7$ では異符号です。','比较两个因式的符号。$m<-1$ 与 $m>7$ 时同号，$-1<m<7$ 时异号。'],
          both('$D(-1)=D(7)=0$'),
        ] })),
  ]),
  question(211,['解が全実数になる条件','解为全体实数的条件'],['不等式の解が全実数となる $m$ の範囲を求めよう。','求使不等式解集为全体实数的 $m$ 的范围。'],[
    coefficient(both('$x^2-mx+1>0$'),['D=m^2-4<0','D=m^2-4\\le0','D=m^2-4>0'],['-2<m<2','-2\\le m\\le2','m<-2,\\ 2<m'],
      ['上向きで常に正となるには横軸との共有点がありません。','开口向上且始终为正时，图像与横轴没有交点。']),
    coefficient(both('$-x^2+mx+2m\\le0$'),['D=m(m+8)\\le0','D=m(m+8)<0','D=m(m-8)\\le0'],['-8\\le m\\le0','-8<m<0','0\\le m\\le8'],
      ['下向きで0以下なので、接する場合も含めます。','开口向下且不大于0，因此包含相切的情况。']),
  ]),
  question(212,['グラフのすべての高さに条件を置く','对整个图像的高度设条件'],coefficientPrompt,[
    coefficient(['$y=x^2+mx+1$ の値が常に正。','$y=x^2+mx+1$ 始终为正。'],['D=m^2-4<0','D=m^2-4\\le0','D=m^2-4>0'],['-2<m<2','-2\\le m\\le2','m<-2,\\ 2<m'],
      ['頂点でも高さ0を取らない条件です。','顶点也不能取到高度0。']),
    coefficient(['$y=x^2-2mx+3m-2$ が $y<0$ を通らない。','$y=x^2-2mx+3m-2$ 不经过 $y<0$ 的区域。'],['D/4=(m-1)(m-2)\\le0','D/4=(m-1)(m-2)<0','D/4=(m+1)(m+2)\\le0'],['1\\le m\\le2','1<m<2','m\\le1,\\ 2\\le m'],
      ['上向きで頂点の高さが0以上。接する場合も許されます。','开口向上且顶点高度不低于0，允许相切。']),
    part(['$y=mx^2+4x+m-3$ の値が常に負。','$y=mx^2+4x+m-3$ 始终为负。'],
      choose('degree',conditionPrompt,['m<0','m\\le0','m>0'],['$m=0$ は一次式 $4x-3$、$m>0$ は上向きで、どちらも常に負にはなりません。','$m=0$ 时为一次式 $4x-3$，$m>0$ 时开口向上，两者均不可能始终为负。'],shapeHint,shapeHint),
      choose('condition',['横軸との共有点がない条件は？','没有与横轴交点的条件是什么？'],['(m-4)(m+1)>0','(m-4)(m+1)\\ge0','(m-4)(m+1)<0'],
        both('$D/4=4-m(m-3)=-(m-4)(m+1)<0$'),discrHint,inclusionHint),
      choose('result',rangePrompt,['m<-1','m\\le-1','m<-1,\\ 4<m'],['判別式から $m<-1$ または $m>4$。最初の $m<0$ と重ねます。','由判别式得 $m<-1$ 或 $m>4$，再与最初的 $m<0$ 取交集。'],inclusionHint,commonHint)),
  ]),
  question(213,['頂点が第1象限にある条件','顶点位于第一象限的条件'],coefficientPrompt,[
    part(math('y=x^2-mx+m+3'),
      choose('condition',['第1象限になる条件は？','位于第一象限需要满足什么？'],['m/2>0,\\quad -m^2/4+m+3>0','m/2\\ge0,\\quad -m^2/4+m+3\\ge0','m/2>0'],
        ['頂点の横座標と縦座標がともに正です。','顶点的横坐标和纵坐标都必须为正。'],inclusionHint,commonHint),
      choose('result',rangePrompt,['0<m<6','-2<m<6','0\\le m\\le6'],['高さの条件は $-2<m<6$、横の条件は $m>0$。共通範囲を取ります。','高度条件为 $-2<m<6$，横坐标条件为 $m>0$。取公共范围。'],commonHint,inclusionHint)),
  ]),
  question(214,['辺の長さを含めて体積を比べる','保留边长限制比较体积'],['立方体の縦を1 cm短くし、高さを2 cm長くする。横はそのまま。体積が元より大きくならない元の1辺を求めよう。','把立方体的一条边缩短1厘米，高度加长2厘米，宽度不变。求新体积不大于原体积时原来的边长范围。'],[
    part(['元の1辺を $x$ cmとする。','设原边长为 $x$ 厘米。'],
      choose('condition',['辺の長さが正で、体積が増えないことを式にすると？','怎样列式表示各边长为正，且体积不增大？'],
        ['x>1,\\quad x(x-1)(x+2)\\le x^3','x>0,\\quad x(x-1)(x+2)\\le x^3','x>1,\\quad x(x-1)(x+2)\\ge x^3'],
        ['短くした辺 $x-1$ も正です。新しい体積を元の体積と比べます。','缩短后的边 $x-1$ 也必须为正，且要比较新旧体积。'],
        ['元の辺だけでなく、短くした辺 $x-1$ も正でなければなりません。','不仅原边长为正，缩短后的边 $x-1$ 也必须为正。'],
        ['新しい体積が「元より大きくならない」ので、左辺は右辺以下です。','新体积不大于原体积，所以左侧应不大于右侧。']),
      withDerivation(choose('result',['元の1辺 $x$ が取り得る範囲は？','原边长 $x$ 的范围是什么？'],
        ['1<x\\le2','x\\le2','0<x<2'],['下の端は辺が0になるので除き、上の端は体積が同じなので含みます。','下界使边长变为0，须排除；上界时体积相等，应包含。'],commonHint,inclusionHint),
        { before:[
          both('$x(x-1)(x+2)-x^3=x(x-2)$'),
          both('$x(x-2)\\le0$'),
          ['$x>1$ なので、正の数 $x$ で割れます。','$x>1$，因此可除以正数 $x$。'],
          both('$x-2\\le0$'),
        ] })),
  ]),
  question(215,['積の条件を満たす整数の組','满足积条件的整数对'],['和が20で積が96以上の二つの整数の組をすべて求めよう。','求和为20且积至少为96的所有整数对。'],[
    part(['一方を $x$ とする。','将其中一个整数设为 $x$。'],
      choose('condition',conditionPrompt,['x(20-x)\\ge96','x(20-x)>96','x(20+x)\\ge96'],
        ['もう一方は $20-x$ です。「以上」は等号を含みます。','另一个数为 $20-x$。“至少”包含等号。'],inclusionHint,commonHint),
      choose('result',['順序が違うだけの組を重複させずに答えよう。','不要重复只交换顺序的整数对。'],
        ['(8,12),(9,11),(10,10)','(9,11),(10,10)','(8,12),(9,11),(10,10),(11,9),(12,8)'],
        ['不等式から $8\\le x\\le12$。組を順序で重複させずに数えます。','由不等式得 $8\\le x\\le12$。不重复计算仅交换顺序的整数对。'],inclusionHint,commonHint)),
  ]),
  question(216,['共通範囲から整数だけを選ぶ','从公共范围中选出整数'],['連立不等式を満たす整数 $x$ をすべて求めよう。','求满足联立不等式的所有整数 $x$。'],[
    part(math(set('2x^2-x-3<0','3x^2-10x+3<0')),
      withDerivation(choose('condition',['二つの不等式が同時に成り立つ実数の範囲は？','同时满足两个不等式的实数范围是什么？'],
        ['1/3<x<3/2','-1<x<3','-1\\le x\\le3/2'],commonHint,commonHint,inclusionHint),
        { before:[
          both('$2x^2-x-3=(2x-3)(x+1)$'),
          both('$-1<x<\\frac32$'),
          both('$3x^2-10x+3=(3x-1)(x-3)$'),
          both('$\\frac13<x<3$'),
        ] }),
      choose('result',['この範囲に入る整数は？','该范围内有哪些整数？'],['x=1','x=0,1','x=1,2'],['下端と上端の間の整数は1だけです。','上下端点之间只有整数1。'],commonHint,inclusionHint)),
    part(math(set('x^2+2x>1','x^2-x\\le6')),
      choose('condition',['実数での共通範囲は？','实数解的公共范围是什么？'],['-1+\\sqrt2<x\\le3','-2\\le x\\le3','-1-\\sqrt2<x\\le3'],
        ['上は $x<-1-\\sqrt2$ または $x>-1+\\sqrt2$、下は $-2\\le x\\le3$。左側に共通区間はありません。','上方为 $x<-1-\\sqrt2$ 或 $x>-1+\\sqrt2$，下方为 $-2\\le x\\le3$。左侧没有公共范围。'],commonHint,inclusionHint),
      choose('result',['この範囲に入る整数は？','该范围内有哪些整数？'],['x=1,2,3','x=0,1,2,3','x=1,2'],
        ['$-1+\\sqrt2$ は0と1の間で、閉じた右端3も入ります。','$-1+\\sqrt2$ 在0和1之间，闭合的右端点3也包含在内。'],commonHint,inclusionHint)),
  ]),
]

const section = {id:'quadratic-inequalities',title:['グラフと2次不等式','图像与二次不等式']} satisfies Parameters<typeof createPracticeQuestion>[2]
const revisedQuestions = applyPracticePartRevisions(questions, inequalityPartRevisions)
export const quadraticInequalityTargets = practiceTargets(revisedQuestions)
export const quadraticInequalitySource = revisedQuestions.map(entry=>createPracticeQuestion(entry,0,section))
export const quadraticInequalitySourceZh = revisedQuestions.map(entry=>createPracticeQuestion(entry,1,section))
