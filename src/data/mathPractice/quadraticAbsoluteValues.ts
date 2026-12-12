import { applyPracticePartRevisions, both, createPracticeQuestion, decision, math, option, practiceTargets, withDerivation } from './quadraticAuthoring'
import { absoluteValueRevisions } from './quadraticRevision217End'
import type { Copy, Part, PracticeQuestion } from './quadraticAuthoring'

type ChoiceSet = readonly [right: string, wrongA: string, wrongB: string]
type Branch = { limit: number; coefficients: readonly [a:number,b:number,c:number] }
type Figure = { branches: readonly Branch[]; left: number; right: number; top?: number; bottom?: number }
const zeroHint: Copy = ['絶対値の中だけを0とおいて、符号が切り替わる入力を求めます。','只令绝对值内部等于0，求出符号切换的位置。']
const foldHint: Copy = ['中身が負の区間だけ符号を反転し、他の項は同じ符号のままにします。','仅在绝对值内部为负的区间反号，其余项保持原来的符号。']
const valueHint: Copy = ['候補の入力を、該当する区間の式に代入して比べます。','将候选自变量代入对应区间的表达式进行比较。']
const endpointHint: Copy = ['境目では同じ点を二重に扱わず、問題の等号の条件を確かめます。','在分界点处不要重复计数，并检查原题的等号条件。']
const graphPrompt: Copy = ['各区間の式を求め、グラフを描こう。','求各区间的表达式并绘制图像。']
const boundsPrompt: Copy = ['絶対値の中の符号が変わる境目は？','绝对值内部在哪里发生符号切换？']
const resultPrompt: Copy = ['区間ごとの式は？','各区间的表达式是什么？']
const step = (id:string,prompt:Copy,choices:ChoiceSet,reason:Copy,a=zeroHint,b=foldHint) =>
  decision(id,prompt,0,reason,option(math(choices[0])),option(math(choices[1]),a),option(math(choices[2]),b))
const part=(stem:Copy,...decisions:Part['decisions']):Part=>({stem,decisions})
const question=(number:number,title:Copy,prompt:Copy,parts:Part[]):PracticeQuestion=>({number,title,prompt,parts})
const cases=(...rows:string[])=>'\\begin{cases}'+rows.join('\\\\')+'\\end{cases}'
const graph = (stem:string, bounds:ChoiceSet, formulas:ChoiceSet, proof:Copy, formulaLead?:Copy[]) => part(math('y='+stem),
  step('boundaries',boundsPrompt,bounds,zeroHint),
  formulaLead
    ? withDerivation(step('result',resultPrompt,formulas,proof,foldHint,valueHint),{ before:formulaLead })
    : step('result',resultPrompt,formulas,proof,foldHint,valueHint))

const questions=[
  question(232,['負の部分だけを折り返す','只翻折小于零的部分'],graphPrompt,[
    graph('|2x+1|',['x=-1/2','x=1/2','x=0'],
      [cases('-2x-1&(x<-1/2)','2x+1&(x\\ge-1/2)'),cases('2x+1&(x<-1/2)','-2x-1&(x\\ge-1/2)'),'-2x-1'],
      ['二つの直線は $(-1/2,0)$ でつながります。','两条直线在 $(-1/2,0)$ 相连。'],
      [both('$x<-\\frac12:\\quad 2x+1<0$'),both('$x\\ge-\\frac12:\\quad 2x+1\\ge0$'),
        ['負の区間だけ、内部の式にマイナスを付けます。','只在内部为负的区间给内部表达式加负号。']]),
    graph('|x^2+x|',['x=-1,0','x=0,1','x=-1/2'],
      [cases('-x^2-x&(-1<x<0)','x^2+x&(x\\le-1\\text{ or }x\\ge0)'),cases('x^2+x&(-1<x<0)','-x^2-x&(x\\le-1\\text{ or }x\\ge0)'),'-x^2-x'],
      ['$x(x+1)<0$ の間だけ折り返すので、その枝の山は $(-1/2,1/4)$ です。','只翻折 $x(x+1)<0$ 的一段，该弧的最高点为 $(-1/2,1/4)$。']),
    graph('|x^2-3x-4|',['x=-1,4','x=-4,1','x=0,4'],
      [cases('-x^2+3x+4&(-1<x<4)','x^2-3x-4&(x\\le-1\\text{ or }x\\ge4)'),cases('x^2-3x-4&(-1<x<4)','-x^2+3x+4&(x\\le-1\\text{ or }x\\ge4)'),'-x^2+3x+4'],
      ['$(x+1)(x-4)<0$ の間だけ反転し、その枝の山は $(3/2,25/4)$ です。','只翻折 $(x+1)(x-4)<0$ 的一段，该弧的最高点为 $(3/2,25/4)$。']),
  ]),
  question(233,['絶対値が付く式を見分ける','识别绝对值所作用的表达式'],graphPrompt,[
    graph('x^2-4|x|',['x=0','x=-4,4','x=4'],
      [cases('x^2+4x&(x<0)','x^2-4x&(x\\ge0)'),cases('x^2-4x&(x<0)','x^2+4x&(x\\ge0)'),cases('-x^2+4x&(x<0)','x^2-4x&(x\\ge0)')],
      ['左では $|x|=-x$。二次項の符号は変えません。','左侧 $|x|=-x$，二次项的符号保持不变。']),
    graph('|x+1|(x-3)',['x=-1','x=-1,3','x=1'],
      [cases('-x^2+2x+3&(x<-1)','x^2-2x-3&(x\\ge-1)'),cases('x^2-2x-3&(x<-1)','-x^2+2x+3&(x\\ge-1)'),cases('-x^2+2x+3&(x<3)','x^2-2x-3&(x\\ge3)')],
      ['符号を分けるのは $x+1$。$x-3$ は絶対値の外です。','按 $x+1$ 的符号分类，$x-3$ 在绝对值外部。']),
  ]),
  question(234,['二つの絶対値で区間を分ける','用两个绝对值划分区间'],graphPrompt,[
    graph('|x|+|x-1|',['x=0,1','x=-1,0','x=1/2'],
      [cases('1-2x&(x<0)','1&(0\\le x<1)','2x-1&(x\\ge1)'),cases('1-2x&(x<0)','0&(0\\le x<1)','2x-1&(x\\ge1)'),cases('2x-1&(x<0)','1&(0\\le x<1)','1-2x&(x\\ge1)')],
      ['境界の $x=0,1$ では、それぞれ隣の枝と同じ高さでつながります。','在边界 $x=0,1$，相邻各段在同一高度相连。'],
      [
        both('$x<0:\\quad x<0,\\ x-1<0$'),
        both('$0\\le x<1:\\quad x\\ge0,\\ x-1<0$'),
        both('$x\\ge1:\\quad x\\ge0,\\ x-1\\ge0$'),
        both('$0\\le x<1:\\quad |x|+|x-1|=x+(1-x)=1$'),
      ]),
    graph('|x+1|-|x-2|',['x=-1,2','x=-2,1','x=0,2'],
      [cases('-3&(x<-1)','2x-1&(-1\\le x<2)','3&(x\\ge2)'),cases('3&(x<-1)','2x-1&(-1\\le x<2)','-3&(x\\ge2)'),cases('-3&(x<-1)','3&(-1\\le x<2)','3&(x\\ge2)')],
      ['中央は $(x+1)-(2-x)$。外側では一次の項が打ち消し合います。','中间区间为 $(x+1)-(2-x)$，外侧区间的一次项相互抵消。']),
  ]),
  question(235,['二つのグラフの高さを比べる','比较两条图像的高度'],['発展問題。グラフを使って不等式を解こう。','拓展题。利用图像解不等式。'],[
    part(math('|x+1|<2x'),
      step('bounds',['右辺が満たす条件は？','右侧必须满足什么条件？'],['x>0','x\\ge-1','x<0'],
        ['左辺は0以上なので、右辺 $2x$ は正である必要があります。','左侧不小于0，因此右侧 $2x$ 必须为正。'],valueHint,foldHint),
      step('result',['条件を満たす範囲は？','符合条件的范围是什么？'],['x>1','x\\ge1','x>0'],
        ['$x>0$ では $|x+1|=x+1$。$x+1<2x$ を解くと $x>1$ です。','$x>0$ 时 $|x+1|=x+1$，由 $x+1<2x$ 得 $x>1$。'],endpointHint,valueHint)),
    part(math('|x^2-4|>-3x'),
      step('bounds',boundsPrompt,['x=-2,2','x=-4,4','x=-3,0'],both('$x^2-4=(x-2)(x+2)$')),
      step('result',['条件を満たす範囲は？','符合条件的范围是什么？'],['x<-4,\\quad -1<x','x\\le-4,\\quad -1\\le x','-4<x<-1'],
        ['$x\\le-2$ では $(x+4)(x-1)>0$ から $x<-4$。$-2<x<2$ では $(x-4)(x+1)<0$ から $-1<x<2$。$x\\ge2$ では常に成り立ちます。','$x\\le-2$ 时由 $(x+4)(x-1)>0$ 得 $x<-4$；$-2<x<2$ 时由 $(x-4)(x+1)<0$ 得 $-1<x<2$；$x\\ge2$ 时恒成立。'],endpointHint,foldHint)),
  ]),
  question(236,['水平線と折り返したグラフの交点','水平线与翻折图像的交点'],['発展問題。折り返した図を描き、実数解を数えよう。','拓展题。画出翻折后的图像并数出实数解。'],[
    graph('|x^2+2x|',['x=-2,0','x=0,2','x=-1'],
      [cases('-x^2-2x&(-2<x<0)','x^2+2x&(x\\le-2\\text{ or }x\\ge0)'),cases('x^2+2x&(-2<x<0)','-x^2-2x&(x\\le-2\\text{ or }x\\ge0)'),'-x^2-2x'],
      ['反転する間の山は $(-1,1)$。境目 $(-2,0),(0,0)$ で外側の枝につながります。','翻折后的最高点是 $(-1,1)$，并在 $(-2,0),(0,0)$ 与外侧图像相连。']),
    part(['$|x^2+2x|=k$ の実数解の個数を $k$ ごとに求めよう。','按 $k$ 的取值求 $|x^2+2x|=k$ 的实数解个数。'],
      withDerivation(step('boundaries',['水平線との交点数が切り替わる高さは？','交点个数发生变化的高度是什么？'],['k=0,1','k=-2,0','k=-1,1'],
        ['折り返しの端の高さは0、中央の山の高さは1です。','翻折段的端点高度为0，最高点高度为1。'],endpointHint,valueHint),
        { before:[
          ['前の小問の図を使います。外側の枝と内側の枝がつながる点と、内側の枝の頂点の高さを比べます。','使用上一小题的图像。比较外侧与内侧支线相接处的高度和内侧支线顶点的高度。'],
          both('$-x^2-2x=-(x+1)^2+1\\quad(-2<x<0)$'),
        ] }),
      withDerivation(step('result',['$k<0,\\ k=0,\\ 0<k<1,\\ k=1,\\ k>1$ の順に個数を選ぼう。','依次选择 $k<0,\\ k=0,\\ 0<k<1,\\ k=1,\\ k>1$ 的解的个数。'],
        ['0,2,4,3,2','0,4,4,4,2','0,2,4,2,2'],
        ['一つの交点は、枝がつながる場所や頂点であっても1回だけ数えます。','同一个交点只计一次，支线相接处或顶点也一样。'],
        ['$k=0$ では枝がつながる点を左右それぞれ1回だけ数えます。$k=1$ では頂点も1点です。','$k=0$ 时，左右两个连接点各计一次；$k=1$ 时顶点也只计一次。'],
        ['$k=1$ では外側の2点に加え、内側の山頂で1点接します。','$k=1$ 时，除外侧两个交点外，还在内侧峰顶相切一次。']),
        { before:[['外側の二つの枝と、内側の一つの枝を分け、各高さで交点を数えます。','把外侧的两条支线和内侧的一条支线分开，逐个高度数交点。']],
          after:[
            ['$k<0$。絶対値は非負なので0点。','$k<0$。绝对值非负，交点为0个。'],
            ['$k=0$。枝のつなぎ目だけで2点。','$k=0$。只在支线相接处有两个交点。'],
            ['$0<k<1$。外側2点、内側2点で4点。','$0<k<1$。外侧、内侧各两个，共四个。'],
            ['$k=1$。外側2点、内側の頂点1点で3点。','$k=1$。外侧两个、内侧顶点一个，共三个。'],
            ['$k>1$。内側の山よりも高いため、外側だけで2点。','$k>1$。超过内侧峰顶，只在外侧有两个交点。'],
          ] })),
  ]),
  question(237,['内側の山と動く右端を比べる','比较内部峰值与移动的右端'],['発展問題。$a>0$ のとき、指定区間の最大値を求めよう。','拓展题。$a>0$ 时求指定区间上的最大值。'],[
    part(math('y=|x^2-2x|\\quad(0\\le x\\le a)'),
      step('branches',resultPrompt,[cases('-x^2+2x&(0\\le x\\le2)','x^2-2x&(x>2)'),cases('x^2-2x&(0\\le x\\le2)','-x^2+2x&(x>2)'),'-x^2+2x'],
        ['絶対値の中身が負になる $0<x<2$ の部分だけ反転します。','只翻折绝对值内部为负的区间 $0<x<2$。'],foldHint,zeroHint),
      withDerivation(step('boundary',['右端の値が内側の山の高さ1に等しくなる $a>2$ は？','右端的函数值等于内部峰值1时，$a>2$ 是多少？'],
        ['a=1+\\sqrt2','a=2','a=1-\\sqrt2'],
        ['二つの解のうち、外側の枝で使える $a>2$ だけを残します。','两个解中，只保留适用于外侧支线的 $a>2$。'],valueHint,endpointHint),
        { before:[both('$-x^2+2x=-(x-1)^2+1$'),
          ['内側の山の高さは1。右端が外側の枝にあるとき、右端の高さと1を比べます。','内侧峰值为1。当右端点在外侧支线上时，比较右端点的高度与1。'],
          both('$a^2-2a=1$'),both('$(a-1)^2=2$')] }),
      withDerivation(step('result',['最大値を場合分けすると？','如何分情况表示最大值？'],
        [cases('-a^2+2a&(0<a<1)','1&(1\\le a\\le1+\\sqrt2)','a^2-2a&(a>1+\\sqrt2)'),cases('-a^2+2a&(0<a<1)','1&(1\\le a\\le2)','a^2-2a&(a>2)'),cases('1&(0<a\\le1)','-a^2+2a&(a>1)')],
        ['$a=1+\\sqrt2$ では $x=1$ と右端の両方で最大値1を取ります。','$a=1+\\sqrt2$ 时，在 $x=1$ 与右端点都取得最大值1。'],valueHint,endpointHint),
        { before:[
          ['$0<a<1$ では内側の頂点が区間外なので、内側の枝の右端で最大です。','$0<a<1$ 时，内侧顶点在区间之外，最大值在内侧支线的右端点取得。'],
          ['$a\\ge1$ では内側の頂点を使えます。右端が外側の枝にある場合だけ、その高さも比べます。','$a\\ge1$ 时，内侧顶点可作为候选。只有当右端点在外侧支线上时，才需要比较其高度。'],
        ] })),
  ]),
]

const branch = (limit:number,a:number,b:number,c:number):Branch=>({limit,coefficients:[a,b,c]})
const figure = (left:number,right:number,branches:Branch[],bottom?:number,top?:number):Figure=>({left,right,branches,bottom,top})
export const absoluteValueFigures: Record<number,Figure[]> = {
  232: [
    figure(-2.5,1.5,[branch(-0.5,0,-2,-1),branch(1.5,0,2,1)]),
    figure(-2.2,1.2,[branch(-1,1,1,0),branch(0,-1,-1,0),branch(1.2,1,1,0)]),
    figure(-2,5,[branch(-1,1,-3,-4),branch(4,-1,3,4),branch(5,1,-3,-4)]),
  ],
  233: [
    figure(-5,5,[branch(0,1,4,0),branch(5,1,-4,0)]),
    figure(-3,4,[branch(-1,-1,2,3),branch(4,1,-2,-3)]),
  ],
  234: [
    figure(-2,3,[branch(0,0,-2,1),branch(1,0,0,1),branch(3,0,2,-1)]),
    figure(-2.5,3.5,[branch(-1,0,0,-3),branch(2,0,2,-1),branch(3.5,0,0,3)]),
  ],
  236: [
    figure(-3,1,[branch(-2,1,2,0),branch(0,-1,-2,0),branch(1,1,2,0)],-0.5,3.6),
    figure(-3,1,[branch(-2,1,2,0),branch(0,-1,-2,0),branch(1,1,2,0)],-0.5,3.6),
  ],
  237: [figure(0,3,[branch(2,-1,2,0),branch(3,1,-2,0)],-0.45,3.6)],
}
const section={id:'quadratic-absolute-values',title:['絶対値を含む関数のグラフ','含绝对值的函数图像']} satisfies Parameters<typeof createPracticeQuestion>[2]
const revisedQuestions = applyPracticePartRevisions(questions, absoluteValueRevisions)
export const quadraticAbsoluteValueTargets=practiceTargets(revisedQuestions)
export const quadraticAbsoluteValueSource=revisedQuestions.map(entry=>createPracticeQuestion(entry,0,section))
export const quadraticAbsoluteValueSourceZh=revisedQuestions.map(entry=>createPracticeQuestion(entry,1,section))
