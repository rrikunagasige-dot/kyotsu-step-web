import { applyPracticePartRevisions, both, createPracticeQuestion, decision, math, option, practiceTargets, withDerivation } from './quadraticAuthoring'
import { chapterARevisions, chapterBRevisions } from './quadraticRevision217End'
import type { Copy, Part, PracticeQuestion } from './quadraticAuthoring'
import type { MathPracticeTarget } from './presentation'

type Options = readonly [right:string, wrongA:string, wrongB:string]
const check: Copy = ['求めた値が、もとの式とその範囲を両方満たすか確かめます。','检查求出的数值是否同时满足原式与取值范围。']
const rangeHint: Copy = ['定義域の端と頂点、等号を含む条件を順に確かめます。','依次检查定义域的端点、顶点以及边界是否包含等号。']
const signsHint: Copy = ['開く向きと、二次の係数が0になる場合を区別します。','区分开口方向与二次项系数为0的情况。']
const substituteHint: Copy = ['いま動かしている文字だけに注目して、式に代入します。','只考虑当前变化的变量，将其代回表达式。']
const bothHint: Copy = ['二つの条件を別々に求め、必要な共通範囲を取ります。','分别求出两个条件的范围，再取所需的公共部分。']
const choice=(id:string,prompt:Copy,values:Options,why:Copy,h1=check,h2=rangeHint)=>
  decision(id,prompt,0,why,option(math(values[0])),option(math(values[1]),h1),option(math(values[2]),h2))
const part=(stem:Copy,...decisions:Part['decisions']):Part=>({stem,decisions})
const question=(number:number,title:Copy,prompt:Copy,parts:Part[]):PracticeQuestion=>({number,title,prompt,parts})
const prepared:Copy=['先に確定する式や条件は？','应先确定哪个式子或条件？']
const output:Copy=['求める結果は？','所求结果是什么？']
const model=(answers:Options,why:Copy,hint=check)=>choice('model',prepared,answers,why,hint,rangeHint)
const result=(answers:Options,why:Copy,hint=check)=>choice('result',output,answers,why,hint,substituteHint)
const cases=(...rows:string[])=>'\\begin{cases}'+rows.join('\\\\')+'\\end{cases}'

const reviewA=[
  question(13,['置換後の値域と二つの平方','换元后的值域与两个平方'],['条件を先に確かめてから、値域または最小値を求めよう。','先确认约束，再求值域或最小值。'],[
    part(math('y=(x^2-6x)^2+12(x^2-6x)+30\\quad(1\\le x\\le5)'),
      withDerivation(choice('model',['$t=x^2-6x$ の取り得る範囲は？','$t=x^2-6x$ 的取值范围是什么？'],
        ['t=x^2-6x,\\ -9\\le t\\le-5','t=x^2-6x,\\ -9\\le t\\le0','t=x^2-6x,\\ -5\\le t\\le9'],
        ['前の式では $x=3$ が頂点で、左右の端点は頂点から同じ距離にあります。','上式在 $x=3$ 处为顶点，左右端点距顶点相同。'],rangeHint,rangeHint),
        { before:[both('$t=x^2-6x=(x-3)^2-9$'),['$1\\le x\\le5$ の範囲で頂点と両端を確かめます。','在 $1\\le x\\le5$ 内检查顶点与两个端点。']] }),
      withDerivation(choice('result',['得られた $t$ の範囲で、$y$ の値域は？','在求得的 $t$ 范围内，$y$ 的值域是什么？'],
        ['-6\\le y\\le3','-6\\le y\\le-5','-9\\le y\\le3'],
        ['頂点 $t=-6$ で最小値を、軸から最も遠い $t=-9$ で最大値を取ります。','顶点 $t=-6$ 处取得最小值，离轴最远的 $t=-9$ 处取得最大值。'],rangeHint,rangeHint),
        { before:[both('$y=t^2+12t+30=(t+6)^2-6$'),both('$-9\\le t\\le-5$'),
          ['最小値は頂点で取り、最大値は軸から遠い端で取ります。','最小值在顶点取得，最大值在离轴较远的一端取得。']] })),
    part(['$x,y$ が互いに関係なく変化する。$P=x^2-2xy+5y^2+6x-14y+5$ の最小値と入力は？','$x,y$ 可独立变化。求 $P=x^2-2xy+5y^2+6x-14y+5$ 的最小值及对应的自变量。'],
      model(['P=(x-y+3)^2+4(y-1)^2-8','P=(x+y+3)^2+4(y-1)^2-8','P=(x-y+3)^2+4(y+1)^2-8'],
        ['最初に $x$ の項を集め、そのあとの $y$ の式も平方完成します。','先整理与 $x$ 有关的项，再对得到的 $y$ 的式子配方。'],substituteHint),
      result(['-8\\;((x,y)=(-2,1))','-8\\;((x,y)=(2,1))','-8\\;((x,y)=(-3,0))'],
        ['二つの平方を同時に0にすると、$y=1,x-y+3=0$ です。','两个平方同时为0时，$y=1,x-y+3=0$。'])),
  ]),
  question(14,['最小値を表す関数の最大','求最小值函数的最大值'],['$f(x)$ の最小値を $m(a)$ とする。$m(a)$ の最大値とそのときの $a$ を求めよう。','设 $f(x)$ 的最小值为 $m(a)$，求 $m(a)$ 的最大值及此时的 $a$。'],[
    part(math('f(x)=x^2-2ax+2a\\quad(0\\le x\\le2)'),
      model([cases('2a&(a<0)','-a^2+2a&(0\\le a\\le2)','4-2a&(a>2)'),cases('4-2a&(a<0)','-a^2+2a&(0\\le a\\le2)','2a&(a>2)'),'-a^2+2a'],
        ['軸 $x=a$ に最も近い入力は、順に $0,a,2$ です。','离对称轴 $x=a$ 最近的输入依次为 $0,a,2$。'],rangeHint),
      result(['1\\;(a=1)','0\\;(a=2)','2\\;(a=1)'],
        ['外側の枝は負。中央は $-(a-1)^2+1$ で最大1です。','外侧两段为负，中间是 $-(a-1)^2+1$，最大值为1。'],rangeHint)),
  ]),
  question(15,['十分な条件の組を選ぶ','找出足以唯一确定函数的条件组合'],
    ['ア 二次係数2。イ 頂点 $(2,-3)$。ウ 点 $(4,-1)$ を通る。エ 点 $(-1,-12)$ を通る。','甲 二次项系数为2；乙 顶点为 $(2,-3)$；丙 经过 $(4,-1)$；丁 经过 $(-1,-12)$。'],[
      part(['2条件だけで二次関数が一つに決まる組と、その式をすべて求めよう。','求恰用两个条件即可唯一确定二次函数的所有组合与对应式子。'],
        decision('sets',['該当する組の一覧は？','哪些组合符合条件？'],0,
          ['頂点で二つの自由な量が決まり、もう一つの条件で二次係数が決まります。ほかの2条件では未知量が一つ残ります。','顶点确定两个量，再由另一个条件求二次项系数；其余两条件组合仍有未定量。'],
          option(['ア・イ、イ・ウ、イ・エ','甲乙、乙丙、乙丁']),option(['ア・ウ、ア・エ、ウ・エ','甲丙、甲丁、丙丁'],check),option(['ア・イだけ','只有甲乙'],substituteHint)),
        withDerivation(choice('result',['ア・イ、イ・ウ、イ・エの順に、それぞれの式の組は？','按甲乙、乙丙、乙丁的顺序，三个方程分别是什么？'],
          [cases('2(x-2)^2-3','(x-2)^2/2-3','-(x-2)^2-3'),
          cases('2(x+2)^2-3','(x+2)^2/2-3','-(x+2)^2-3'),
          cases('2(x-2)^2-3','-(x-2)^2-3','(x-2)^2/2-3')],
          ['イ・ウでは $a=1/2$、イ・エでは $a=-1$ です。','乙丙中 $a=1/2$，乙丁中 $a=-1$。'],check,substituteHint),
          { before:[both('$y=a(x-2)^2-3$'),
            ['頂点を入れた後に残る未知数は $a$ 一つです。ア・イでは $a=2$ が直接決まります。','代入顶点后，只剩未知数 $a$。甲乙直接给出 $a=2$。'],
            both('$-1=4a-3\\quad\\Longrightarrow\\quad 4a=2$'),
            both('$-12=9a-3\\quad\\Longrightarrow\\quad 9a=-9$'),
          ] })),
      part(['3条件で二次関数が一つに決まる組と、その式をすべて求めよう。','求恰用三个条件即可唯一确定二次函数的所有组合与对应式子。'],
        decision('sets',['矛盾なく一つに決まる組は？','哪个组合无矛盾且恰好确定一个函数？'],0,
          ['頂点イを含む3条件では残り二条件の指定する二次係数が一致しません。','包含乙的三条件组合中，其余两项给出的二次项系数不一致。'],
          option(['ア・ウ・エ','甲丙丁']),option(['ア・イ・ウ','甲乙丙'],substituteHint),option(['イ・ウ・エ','乙丙丁'],substituteHint)),
        result(['2x^2-19x/5-89/5','2x^2+19x/5-89/5','2(x-2)^2-3'],
          ['二次係数2を固定して2点を入れると $4b+c=-33,-b+c=-14$。差から $5b=-19$ です。','固定二次项系数2，代入两点得 $4b+c=-33,-b+c=-14$，相减得 $5b=-19$。'])),
    ]),
  question(16,['絶対値を非負の変数にする','将绝对值替换为非负变量'],['方程式の実数解を求めよう。','求方程的实数解。'],[
    part(math('x^2+2|x|-3=0'),model(['(t+3)(t-1)=0,\\ t=|x|\\ge0','(t-3)(t+1)=0,\\ t=|x|\\ge0','(t+3)(t-1)=0,\\ t=x'],
      ['$x^2=|x|^2=t^2$。$t$ は負になりません。','$x^2=|x|^2=t^2$，且 $t$ 非负。'],rangeHint),
      result(['x=\\pm1','x=1','x=\\pm3,\\pm1'],['非負の根は1。$|x|=1$ から正負の二つです。','非负根为1，$|x|=1$ 给出正负两个解。'])),
    part(math('x^2-9|x|+18=0'),model(['(t-3)(t-6)=0,\\ t=|x|\\ge0','(t+3)(t+6)=0,\\ t=|x|\\ge0','(t-2)(t-9)=0,\\ t=|x|\\ge0'],
      ['二つの因数はともに正の根を与えます。','两个因式都给出正的根。']),
      result(['x=\\pm3,\\pm6','x=3,6','x=\\pm2,\\pm9'],['$|x|=3$ と $|x|=6$ をそれぞれ元の $x$ に戻します。','将 $|x|=3$ 与 $|x|=6$ 分别换回 $x$。'])),
  ]),
  question(17,['一次式になる場合を調べる','检查方程退化为一次方程的情况'],['定数 $a$ の値ごとに実数解を数えよう。','根据常数 $a$ 的取值求实数解个数。'],[
    part(math('ax^2-2(a+1)x+a-2=0'),
      model(['a=0:\\ -2x-2=0','a=0:\\ -2=0','a=0:\\ x^2-2x-2=0'],
        ['二次係数が0になると、一次式になって根は1つです。','二次项系数为0时得到一次方程，只有一个根。'],signsHint),
      choice('discriminant',['$a\\ne0$ のとき、$D/4$ は？','$a\\ne0$ 时，$D/4$ 等于多少？'],['4a+1','a^2+1','2a+1'],
        both('$(a+1)^2-a(a-2)=4a+1$')),
      result(['0\\ (a<-1/4),\\ 1\\ (a=-1/4,0),\\ 2\\ (\\text{otherwise})',
        '0\\ (a<-1/4),\\ 1\\ (a=-1/4),\\ 2\\ (a>-1/4)',
        '0\\ (a=0),\\ 1\\ (a=-1/4),\\ 2\\ (\\text{otherwise})'],
        ['判別式に従うのは $a\\ne0$ の枝です。$a=0$ の一次式を1個の条件に足します。','只在 $a\\ne0$ 时使用判别式，把 $a=0$ 的一次方程归入有一个解的情况。'],signsHint)),
  ]),
  question(18,['指定値が解になる条件と解が存在する条件','指定值是解与存在解的条件'],
    both('$x^2-2(k-1)x+2k^2+2k-4<0$'),[
      part(['$x=-1$ がこの不等式を満たす $k$ の範囲は？','$x=-1$ 满足不等式时，$k$ 的范围是多少？'],
        model(['2k^2+4k-5<0','2k^2-5<0','2k^2+4k-5\\le0'],['$x=-1$ を各項に代入します。','将 $x=-1$ 代入所有含 $x$ 的项。'],substituteHint),
        result(['(-2-\\sqrt{14})/2<k<(-2+\\sqrt{14})/2','(-2-\\sqrt{14})/2\\le k\\le(-2+\\sqrt{14})/2','-5<k<1'],
          ['上向きの式が負になるのは、二つの零点の間です。','开口向上时函数值为负的范围在两零点之间。'],rangeHint)),
      part(['不等式を満たす $x$ が存在する $k$ の範囲は？','存在 $x$ 满足不等式时，$k$ 的范围是多少？'],
        withDerivation(choice('model',['左辺が負になる $x$ があるとき、判別式の条件は？','存在使左侧为负的 $x$ 时，判别式的条件是什么？'],
          ['D/4=-(k+5)(k-1)>0','D/4=-(k+5)(k-1)\\ge0','D/4=(k+5)(k-1)>0'],
          ['上向きの放物線が横軸より下へ入るには、異なる2根が必要です。','开口向上的抛物线要进入横轴下方，必须有两个不同的根。'],signsHint,rangeHint),
          { before:[
            ['(1)は指定された $x=-1$ の値を調べました。この小問では、グラフのどこかに横軸より下の点があるかを調べます。','(1) 检查指定的 $x=-1$。这一小题要检查图像上是否存在位于横轴下方的点。'],
            both('$D/4=(k-1)^2-(2k^2+2k-4)=-k^2-4k+5$'),
          ] }),
        withDerivation(choice('result',['横軸より下の点が存在する $k$ の範囲は？','存在低于横轴的点时，$k$ 的取值范围是什么？'],
          ['-5<k<1','-5\\le k\\le1','k<-5,\\quad 1<k'],
          ['開区間の境目では横軸に接し、負になる入力は存在しません。','在边界处图像与横轴相切，没有使函数值为负的输入。'],rangeHint,rangeHint),
          { before:[both('$(k+5)(k-1)<0$')] })),
    ]),
  question(19,['折れ線の節と定義域の端を比べる','比较折线的折点和定义域端点'],
    ['最大値と最小値を求めよう。','求最大值与最小值。'],[
      part(math('y=|x+1|+|x-1|+|x-2|\\quad(-2\\le x\\le3)'),
        model(['x=-1,1,2','x=-2,0,3','x=-1,0,1'],['各絶対値の中が0になる点で枝を分けます。','在各绝对值内部为0的点分段。']),
        withDerivation(choice('heights',['定義域の両端と折れ目での高さは？','定义域两端和折点的函数值是多少？'],['y(-2)=8,\\ y(-1)=5,\\ y(1)=3,\\ y(2)=4,\\ y(3)=7','y(-2)=7,\\ y(-1)=5,\\ y(1)=3,\\ y(2)=4,\\ y(3)=8','y(-2)=8,\\ y(-1)=4,\\ y(1)=5,\\ y(2)=3,\\ y(3)=7'],
          ['5つの候補から、最も高い点と低い点を選びます。','从这5个候选点中选出最高点和最低点。'],substituteHint,rangeHint),
          { before:[['折れ目の間は一次式なので、最大・最小はその区間の端にあります。$x=-2,3$ も候補に入れます。','折点之间是一次函数，最大和最小值在该段端点取得。也要把 $x=-2,3$ 算作候选。'],
            ['枝は左から $-3x+2,\\ -x+4,\\ x+2,\\ 3x-2$ です。','各段从左到右依次为 $-3x+2,\\ -x+4,\\ x+2,\\ 3x-2$。']] }),
        result(['8\\;(x=-2),\\quad 3\\;(x=1)','7\\;(x=3),\\quad 3\\;(x=1)','8\\;(x=-2),\\quad 4\\;(x=2)'],
          ['左右の区間端も、絶対値の符号が変わる節と同じ候補として比べます。','把左右端点与绝对值符号改变的折点一同比较。'],rangeHint)),
    ]),
]

const reviewB=[
  question(20,['二次係数ごとに最大の候補を選ぶ','按二次项系数选择最大值候选点'],['区間で最大値7を取る定数 $a$ を求めよう。','求使区间内最大值为7的 $a$。'],[
    part(math('f(x)=ax^2+4ax+a^2+1\\quad(-4\\le x\\le1)'),
      withDerivation(choice('model',['$a$ の符号ごとに、最大値を取る $x$ は？','按 $a$ 的符号分类，在哪个 $x$ 处取得最大值？'],
        ['x=1\\ (a>0),\\ x=-2\\ (a<0)','x=-2\\ (a>0),\\ x=1\\ (a<0)','x=-4\\ (a>0),\\ x=1\\ (a<0)'],
        ['軸は $x=-2$。正のときは軸から遠い右端、負のときは区間内の頂点を使います。','轴为 $x=-2$。$a$ 为正时取离轴较远的右端点，为负时取区间内的顶点。'],signsHint,signsHint),
        { before:[both('$f(x)=a(x+2)^2+a^2-4a+1$'),
          ['$a=0$ なら $f(x)=1$ で、最大値7になりません。残りは開く向きと候補点を比べます。','$a=0$ 时 $f(x)=1$，最大值不是7。其余情形比较开口方向与候选点。']] }),
      withDerivation(choice('result',['元の符号条件も満たす $a$ は？','同时满足原来正负条件的 $a$ 是多少？'],
        ['a=1,\\quad 2-\\sqrt{10}','a=1,-6,\\quad 2\\pm\\sqrt{10}','a=-6,\\quad 2+\\sqrt{10}'],
        ['各方程式の候補を、その方程式を作ったときの $a>0$ または $a<0$ に戻して選びます。','把每个方程的候选解代回列式时的 $a>0$ 或 $a<0$，筛出符合条件的解。'],signsHint,signsHint),
        { before:[
          both('$a>0:\\quad f(1)=a^2+5a+1=7\\quad\\Longrightarrow\\quad (a+6)(a-1)=0$'),
          both('$a<0:\\quad f(-2)=a^2-4a+1=7\\quad\\Longrightarrow\\quad (a-2)^2=10$'),
        ] })),
  ]),
  question(21,['放物線の条件を次の判断に使う','用已确定的抛物线条件完成后续判断'],
    ['放物線 $C:y=x^2+px+q$ は $(1,9)$ を通り、軸は $x=a$。','抛物线 $C:y=x^2+px+q$ 经过 $(1,9)$，轴为 $x=a$。'],[
      part(['$p,q$ を $a$ で表そう。','用 $a$ 表示 $p,q$。'],
        withDerivation(choice('model',['軸 $x=a$ と点 $(1,9)$ の条件を式にすると？','怎样用式子表示对称轴 $x=a$ 和经过点 $(1,9)$？'],
          ['-p/2=a,\\quad 1+p+q=9','p/2=a,\\quad 1+p+q=9','-p/2=a,\\quad p+q=9'],
          ['左側の式から $p$ を決め、次に右側の式から $q$ を出します。','先由左式求出 $p$，再用右式求 $q$。'],substituteHint,rangeHint),
          { before:[['軸の横座標は一次係数から求めます。通る点の条件では $x=1,\\ y=9$ を代入します。','由一次项系数求对称轴的横坐标。经过点的条件中代入 $x=1,\\ y=9$。']] }),
        withDerivation(choice('result',['$p,q$ を $a$ で表すと？','用 $a$ 表示 $p,q$ 的结果是什么？'],
          ['p=-2a,\\quad q=2a+8','p=2a,\\quad q=8-2a','p=-2a,\\quad q=2a+9'],
          ['この二つの係数を後の小問に引き継ぎます。','将这两个系数沿用到后面的小题。'],check,substituteHint),
          { before:[both('$q=8-p$')] })),
      part(['$C$ が直線 $y=x-1$ より常に上にある $a$ の範囲は？','$C$ 始终在直线 $y=x-1$ 上方时，$a$ 的范围是什么？'],
        withDerivation(choice('model',['放物線の高さが直線より常に高い条件は？','怎样表示抛物线始终在直线上方？'],
          ['x^2-(2a+1)x+2a+9>0','x^2-(2a-1)x+2a+7>0','x^2-(2a+1)x+2a+9\\ge0'],
          ['差の二次係数は1なので、差のグラフは上に開きます。','差的二次项系数为1，所以差的图像开口向上。'],
          ['直線の式 $x-1$ 全体を引きます。定数 $-1$ を引くと $+1$ になります。','要减去整个直线表达式 $x-1$。减去常数 $-1$ 会变成 $+1$。'],
          ['「より上」では、同じ高さになる点は含められません。','“在上方”不允许两者高度相等。']),
          { before:[both('$g(x)=(x^2-2ax+2a+8)-(x-1)$')] }),
        withDerivation(choice('discriminant-sign',['上に開く差のグラフが横軸より常に上にあるための判別式の条件は？','开口向上的差的图像始终在横轴上方，判别式应满足什么条件？'],
          ['<','\\le','>'],
          ['横軸に接する場合も除くので、判別式は厳密に負です。','相切也不满足要求，所以判别式要严格小于0。'],
          ['判別式が0なら横軸と接し、差が0になる $x$ が一つあります。','判别式为0时与横轴相切，有一个 $x$ 使差为0。'],
          ['判別式が正なら横軸と2点で交わり、二根の間で差は負になります。','判别式为正时与横轴相交两次，两根之间的差为负。']),
          { before:[['差が常に正になるには、横軸との共有点が一つもありません。','若差始终为正，差的图像与横轴不能有交点。']],
            expression:['D','0'] }),
        withDerivation(choice('result',['差が常に正となる $a$ の範囲は？','差始终为正时，$a$ 的取值范围是什么？'],
          ['-5/2<a<7/2','-5/2\\le a\\le7/2','a<-5/2,\\quad a>7/2'],
          ['積が負になるのは、二つの零点の間です。','两个因式的积在两零点之间为负。'],
          ['範囲の端では判別式が0で、ある $x$ で二つの高さが一致します。','范围端点处判别式为0，某个 $x$ 处两图像高度相等。'],
          ['二つの零点の外側では両因数が同符号なので、積は正になります。','在两零点外侧，两个因式同号，因此乘积为正。']),
          { before:[both('$D=(2a+1)^2-4(2a+9)$'),both('$D=4a^2-4a-35$'),both('$(2a+5)(2a-7)<0$')] })),
      part(['$C$ が横軸から切り取る線分の長さが8になる $a$ は？','$C$ 在横轴上截出的线段长为8时，$a$ 是多少？'],
        withDerivation(choice('model',['二つの根の差が8なら、判別式は？','若两根之差为8，判别式是多少？'],
          ['64','8','4'],
          ['横軸に沿った長さ8を平方した値が判別式です。','横轴上长度8的平方就是判别式。'],
          ['根の差が8です。差を平方して判別式を求めます。','两根之差是8。将这个差平方求判别式。'],check),
          { before:[both('$\\frac{-p+\\sqrt D}{2}-\\frac{-p-\\sqrt D}{2}=\\sqrt D$'),both('$\\sqrt D=8$')],expression:['D=',''] }),
        withDerivation(choice('result',['横軸から切り取る線分の長さが8になる $a$ は？','横轴截线长度为8时，$a$ 是多少？'],
          ['a=-4,6','a=4,-6','a=6'],
          ['判別式64は正なので、両方の値で二つの交点があります。','判别式64为正，因此两个参数值都产生两个交点。'],check,check),
          { before:[both('$D=4a^2-8a-32=64$'),both('$a^2-2a-24=0$'),both('$(a+4)(a-6)=0$')] })),
      part(['$3\\le x\\le5$ の範囲で横軸と異なる2点で交わる $a$ は？','在 $3\\le x\\le5$ 内与横轴交于两个不同点时，$a$ 的范围是什么？'],
        withDerivation(choice('model',['異なる二つの根が $[3,5]$ に入る条件は？','两个不同的根落在 $[3,5]$ 的条件是什么？'],
          ['D>0,\\quad 3<a<5,\\quad f(3)\\ge0,\\quad f(5)\\ge0','D\\ge0,\\quad 3\\le a\\le5','D>0,\\quad f(3)<0,\\quad f(5)<0'],
          ['両根は軸の左右にあり、端点での高さは0以上です。根が端点と一致しても区間内です。','两根分别在轴两侧，且两端函数值非负。根与端点重合时仍位于闭区间内。'],rangeHint,rangeHint),
          { before:[both('$f(x)=x^2-2ax+2a+8$'),
            ['二つの根が異なること、軸の位置、区間の両端での高さを別々に調べます。','分别检查两根不同、轴的位置，以及区间两端的高度。']] }),
        withDerivation(choice('result',['根を二つとも区間に収める $a$ の範囲は？','使两根都在区间内的 $a$ 范围是什么？'],
          ['4<a\\le33/8','4\\le a\\le33/8','4<a<33/8'],
          ['左端の $a=4$ では重解なので除き、右端の $a=33/8$ では一方の根が区間の端にあるので含めます。','在下界 $a=4$ 时是重根，须排除；在上界 $a=33/8$ 时一个根落在区间端点，应包含。'],bothHint,rangeHint),
          { before:[
            both('$D=4(a+2)(a-4)>0,\\quad 3<a<5\\quad\\Longrightarrow\\quad 4<a<5$'),
            both('$f(3)=17-4a\\ge0\\quad\\Longrightarrow\\quad a\\le\\frac{17}{4}$'),
            both('$f(5)=33-8a\\ge0\\quad\\Longrightarrow\\quad a\\le\\frac{33}{8}$'),
          ] })),
    ]),
  question(22,['二つの解集合が重なる条件','两个解集相交的条件'],['二つの不等式を同時に満たす $x$ が存在する $k$ の範囲を求めよう。','求使两不等式存在公共解的 $k$ 的范围。'],[
    part(math(cases('2x^2-5x+2<0','x^2-3kx+2k^2\\le0')),
      model(['1/2<x<2,\\quad (x-k)(x-2k)\\le0','1/2\\le x\\le2,\\quad (x-k)(x-2k)\\le0','x<1/2,\\quad (x+k)(x+2k)\\le0'],
        ['最初の範囲には正の値だけが入るので、二つ目の区間も正の部分が必要です。','第一个解集只包含正数，因此第二个区间也必须包含正数。'],bothHint),
      result(['1/4<k<2','1/4\\le k\\le2','1/2<k<2'],
        ['$k\\le0$ は不可。$k>0$ の $[k,2k]$ が $(1/2,2)$ に重なるには $2k>1/2$ と $k<2$ が必要です。','$k\\le0$ 不可；要使 $k>0$ 时的 $[k,2k]$ 与 $(1/2,2)$ 相交，需要 $2k>1/2$ 和 $k<2$。'],bothHint)),
  ]),
  question(23,['同じ入力と別々の入力で大小を比べる','比较同一个输入与不同输入的大小'],
    both('$f(x)=-x^2+ax+a-2,\\quad g(x)=x^2-(a-2)x+3$'),[
      part(['どんな $x$ に対しても $f(x)<g(x)$ となる $a$ の範囲は？','对任意 $x$ 有 $f(x)<g(x)$ 时，$a$ 的范围是什么？'],
        model(['g(x)-f(x)=2x^2+(2-2a)x+5-a','g(x)-f(x)=2x^2-2ax+5-a','f(x)-g(x)=2x^2+(2-2a)x+5-a'],
          ['同じ入力なので、差を一変数の関数として考えます。','输入相同，可以把差看作单变量函数。'],substituteHint),
        withDerivation(choice('result',['同じ $x$ で差が常に正となる $a$ は？','在同一个 $x$ 下，差始终为正时，$a$ 的范围是什么？'],
          ['-3<a<3','-3\\le a\\le3','-2\\sqrt2<a<2\\sqrt2'],
          ['端では二つの関数の高さが一致する入力があるため、「常に小さい」とは言えません。','在边界上会有两函数值相同的输入，因此不能说始终较小。'],signsHint,rangeHint),
          { before:[both('$D/4=(1-a)^2-2(5-a)=a^2-9$'),both('$a^2-9<0$')] })),
      part(['どんな $x_1,x_2$ に対しても $f(x_1)<g(x_2)$ となる $a$ の範囲は？','对任意 $x_1,x_2$ 有 $f(x_1)<g(x_2)$ 时，$a$ 的范围是什么？'],
        model(['\\max f<\\min g','\\min f<\\max g','f(x)-g(x)<0\\quad(\\forall x)'],
          ['別々に入力を選べるので、一番高い $f$ と一番低い $g$ を比べます。','两个输入可独立选择，应比较 $f$ 的最大值与 $g$ 的最小值。'],bothHint),
        withDerivation(choice('result',['どの組 $(x_1,x_2)$ でも成り立つ $a$ の範囲は？','对于任意 $(x_1,x_2)$ 都成立时，$a$ 的范围是什么？'],
          ['-2\\sqrt2<a<2\\sqrt2','-3<a<3','-2\\sqrt2\\le a\\le2\\sqrt2'],
          ['最大値・最小値を取る入力は別々に選べます。両者の差を厳密に正にします。','取得最大值和最小值的输入可以独立选择，二者之差要严格为正。'],rangeHint,rangeHint),
          { before:[
            both('$\\max f=\\frac{a^2}{4}+a-2$'),
            both('$\\min g=3-\\frac{(a-2)^2}{4}$'),
            both('$\\min g-\\max f=4-\\frac{a^2}{2}>0$'),
          ] })),
    ]),
  question(24,['判別式を別の文字の二次式として考える','把判别式看成关于另一变量的二次式'],
    ['どの $a$ に対しても実数解をもたないように、$b$ の範囲を求めよう。','求使方程对任何 $a$ 都没有实数解的 $b$ 的范围。'],[
      part(math('x^2+2ax+2a^2+ab+3=0'),
        model(['D/4=-(a^2+ab+3)<0','D/4=a^2+ab+3<0','D/4=-(a^2+ab+3)\\le0'],
          ['先に $x$ の方程式の判別式を作ります。','先计算关于 $x$ 的方程的判别式。'],signsHint),
        result(['-2\\sqrt3<b<2\\sqrt3','-2\\sqrt3\\le b\\le2\\sqrt3','b< -2\\sqrt3,\\quad 2\\sqrt3<b'],
          ['$a^2+ab+3$ がすべての $a$ で正となる条件は、今度は $b^2-12<0$ です。','$a^2+ab+3$ 要对所有 $a$ 为正，其判别式必须满足 $b^2-12<0$。'],signsHint)),
    ]),
  question(25,['絶対値の枝と水平線の三つの交点','绝对值分段图像与水平线的三个交点'],
    ['異なる3個の実数解をもつ $k$ の範囲を求めよう。','求使方程有三个不同实数解的 $k$ 的范围。'],[
      part(math('|x|(x-3)+2x-k=0'),
        model([cases('-x^2+5x&(x<0)','x^2-x&(x\\ge0)'),cases('-x^2+5x&(x\\ge0)','x^2-x&(x<0)'),cases('-x^2+x&(x<0)','x^2+5x&(x\\ge0)')],
          ['水平線を $y=k$ とし、左辺の $k$ 以外を $x=0$ で分けます。','以 $y=k$ 为水平线，将左边除 $k$ 外的表达式在 $x=0$ 处分段。'],signsHint),
        withDerivation(choice('result',['左の枝と1点、右の枝と2点で交わる $k$ の範囲は？','水平线与左段相交一次、与右段相交两次时，$k$ 的范围是什么？'],
          ['-1/4<k<0','-1/4\\le k\\le0','k<-1/4,\\quad 0<k'],
          ['下の端では右の枝に接して合計2点。上の端では左の枝は交わらず、右の枝だけで合計2点です。','下界与右段相切，共两个交点。上界不与左段相交，仅与右段相交两次。'],
          ['$k=-1/4$ では右の頂点は1点です。$k=0$ では $x=0$ を左の枝に重ねて数えません。','$k=-1/4$ 时右段顶点只计一次。$k=0$ 时不能把 $x=0$ 在左段重复计数。'],
          ['水平線が右の枝の頂点より下なら、右側に交点がありません。','水平线低于右段顶点时，右边没有交点。']),
          { before:[
            ['左の枝は $x<0$ で負です。右へ進むと高さは0に近づきますが、左の枝には $x=0$ を含みません。','左段在 $x<0$ 时为负。向右接近0时高度趋于0，但左段不包含 $x=0$。'],
            both('$x^2-x=\\left(x-\\frac12\\right)^2-\\frac14\\quad(x\\ge0)$'),
            ['右の枝の頂点の高さと、右の枝が始まる $x=0$ での高さを確認します。','检查右段顶点的高度与右段起点 $x=0$ 的高度。'],
          ] })),
    ]),
]

const sectionA = {id:'quadratic-review-a',title:['章末演習A','章末练习A']} satisfies Parameters<typeof createPracticeQuestion>[2]
const sectionB = {id:'quadratic-review-b',title:['章末演習B','章末练习B']} satisfies Parameters<typeof createPracticeQuestion>[2]
const revisedA = applyPracticePartRevisions(reviewA, chapterARevisions)
const revisedB = applyPracticePartRevisions(reviewB, chapterBRevisions)
const aTargets=practiceTargets(revisedA,sectionA.id)
const bTargets=practiceTargets(revisedB,sectionB.id)
const sharedLabel={ja:'小問1で求めた係数',zh:'第1小题求得的系数'}
const problem21: MathPracticeTarget[]=bTargets['math-practice-quadratic-review-b-21'].map((target,i)=>
  i===0 ? {...target,result:{blankId:'p1-result',label:sharedLabel},resultLinkLabel:sharedLabel}
    : {...target,dependsOn:['p1']})
export const quadraticReviewTargets: Record<string,MathPracticeTarget[]> = {
  ...aTargets,
  ...bTargets,
  'math-practice-quadratic-review-b-21':problem21,
}
export const quadraticReviewSource=[
  ...revisedA.map(q=>createPracticeQuestion(q,0,sectionA)), ...revisedB.map(q=>createPracticeQuestion(q,0,sectionB)),
]
export const quadraticReviewSourceZh=[
  ...revisedA.map(q=>createPracticeQuestion(q,1,sectionA)), ...revisedB.map(q=>createPracticeQuestion(q,1,sectionB)),
]
