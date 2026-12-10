import { both, createPracticeQuestion, decision, math, option, practiceTargets } from './quadraticAuthoring'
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
      model(['t=x^2-6x,\\ -9\\le t\\le-5','t=x^2-6x,\\ -9\\le t\\le0','t=x^2-6x,\\ -5\\le t\\le9'],
        ['$(x-3)^2-9$ は $x=3$ で−9、両端で−5を取ります。','$(x-3)^2-9$ 在 $x=3$ 时为−9，在两个端点为−5。'],rangeHint),
      result(['-6\\le y\\le3','-6\\le y\\le-5','-9\\le y\\le3'],
        ['$y=(t+6)^2-6$。$t=-6$ で最小、$t=-9$ で最大です。','$y=(t+6)^2-6$；$t=-6$ 时最小，$t=-9$ 时最大。'],rangeHint)),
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
        result([cases('2(x-2)^2-3','(x-2)^2/2-3','-(x-2)^2-3'),
          cases('2(x+2)^2-3','(x+2)^2/2-3','-(x+2)^2-3'),
          cases('2(x-2)^2-3','-(x-2)^2-3','(x-2)^2/2-3')],
          ['ア・イの二次係数は2。イ・ウは $4a=2$、イ・エは $9a=-9$ です。この順に式を並べます。','甲乙的二次项系数为2，乙丙满足 $4a=2$，乙丁满足 $9a=-9$。按这个顺序写出表达式。'])),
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
        model(['D/4=-(k+5)(k-1)>0','D/4=-(k+5)(k-1)\\ge0','D/4=(k+5)(k-1)>0'],
          ['上向きの放物線が横軸より下へ入るには、異なる2根が必要です。','开口向上的抛物线要进入横轴下方，必须有两个不同的根。'],signsHint),
        result(['-5<k<1','-5\\le k\\le1','k<-5,\\quad 1<k'],
          ['開区間の境目では横軸に接し、負になる入力は存在しません。','在边界处图像与横轴相切，没有使函数值为负的输入。'],rangeHint)),
    ]),
  question(19,['折れ線の節と定義域の端を比べる','比较折线的折点和定义域端点'],
    ['最大値と最小値を求めよう。','求最大值与最小值。'],[
      part(math('y=|x+1|+|x-1|+|x-2|\\quad(-2\\le x\\le3)'),
        model(['x=-1,1,2','x=-2,0,3','x=-1,0,1'],['各絶対値の中が0になる点で枝を分けます。','在各绝对值内部为0的点分段。']),
        choice('heights',['区間端と節での高さは？','区间端点与折点的函数值是多少？'],['y(-2)=8,\\ y(-1)=5,\\ y(1)=3,\\ y(2)=4,\\ y(3)=7','y(-2)=7,\\ y(-1)=5,\\ y(1)=3,\\ y(2)=4,\\ y(3)=8','y(-2)=8,\\ y(-1)=4,\\ y(1)=5,\\ y(2)=3,\\ y(3)=7'],
          ['枝は順に $-3x+2,-x+4,x+2,3x-2$ です。間はそれぞれ直線でつながります。','各段依次为 $-3x+2,-x+4,x+2,3x-2$，折点之间为直线。'],substituteHint,rangeHint),
        result(['8\\;(x=-2),\\quad 3\\;(x=1)','7\\;(x=3),\\quad 3\\;(x=1)','8\\;(x=-2),\\quad 4\\;(x=2)'],
          ['左右の区間端も、絶対値の符号が変わる節と同じ候補として比べます。','把左右端点与绝对值符号改变的折点一同比较。'],rangeHint)),
    ]),
]

const reviewB=[
  question(20,['二次係数ごとに最大の候補を選ぶ','按二次项系数选择最大值候选点'],['区間で最大値7を取る定数 $a$ を求めよう。','求使区间内最大值为7的 $a$。'],[
    part(math('f(x)=ax^2+4ax+a^2+1\\quad(-4\\le x\\le1)'),
      model(['x=1\\ (a>0),\\ x=-2\\ (a<0)','x=-2\\ (a>0),\\ x=1\\ (a<0)','x=-4\\ (a>0),\\ x=1\\ (a<0)'],
        ['$f(x)=a(x+2)^2+a^2-4a+1$。$a=0$ では値は一定の1です。','$f(x)=a(x+2)^2+a^2-4a+1$。当 $a=0$ 时，函数恒等于1。'],signsHint),
      result(['a=1,\\quad 2-\\sqrt{10}','a=1,-6,\\quad 2\\pm\\sqrt{10}','a=-6,\\quad 2+\\sqrt{10}'],
        ['右端の式 $a^2+5a+1=7$ の正の解と、頂点の式 $a^2-4a+1=7$ の負の解だけを残します。','只保留右端方程 $a^2+5a+1=7$ 的正根与顶点方程 $a^2-4a+1=7$ 的负根。'],signsHint)),
  ]),
  question(21,['放物線の条件を次の判断に使う','用已确定的抛物线条件完成后续判断'],
    ['放物線 $C:y=x^2+px+q$ は $(1,9)$ を通り、軸は $x=a$。','抛物线 $C:y=x^2+px+q$ 经过 $(1,9)$，轴为 $x=a$。'],[
      part(['$p,q$ を $a$ で表そう。','用 $a$ 表示 $p,q$。'],
        model(['-p/2=a,\\quad 1+p+q=9','p/2=a,\\quad 1+p+q=9','-p/2=a,\\quad p+q=9'],
          ['軸の公式と通る点の条件を使います。','利用对称轴公式与经过点的条件。'],substituteHint),
        result(['p=-2a,\\quad q=2a+8','p=2a,\\quad q=8-2a','p=-2a,\\quad q=2a+9'],both('$q=8-p$'))),
      part(['$C$ が直線 $y=x-1$ より常に上にある $a$ の範囲は？','$C$ 始终在直线 $y=x-1$ 上方时，$a$ 的范围是什么？'],
        model(['x^2-(2a+1)x+2a+9>0','x^2-(2a-1)x+2a+7>0','x^2-(2a+1)x+2a+9\\ge0'],
          ['放物線の高さから、同じ入力での直線の高さを引きます。','从抛物线的函数值减去同一输入处直线的函数值。'],substituteHint),
        result(['-5/2<a<7/2','-5/2\\le a\\le7/2','a<-5/2,\\quad a>7/2'],
          ['上向きの差が常に正なので $D=(2a+5)(2a-7)<0$ とします。','作差后开口向上且始终为正，因此 $D=(2a+5)(2a-7)<0$。'],signsHint)),
      part(['$C$ が横軸から切り取る線分の長さが8になる $a$ は？','$C$ 在横轴上截出的线段长为8时，$a$ 是多少？'],
        model(['D=64','D=8','D=4'],['二次係数1なので、根の差は $\\sqrt D$ です。','二次项系数为1，因此两根的差为 $\\sqrt D$。']),
        result(['a=-4,6','a=4,-6','a=6'],
          ['$D=4a^2-8a-32$ と64を等しくすると $(a+4)(a-6)=0$。','$D=4a^2-8a-32$ 等于64，化为 $(a+4)(a-6)=0$。'])),
      part(['$3\\le x\\le5$ の範囲で横軸と異なる2点で交わる $a$ は？','在 $3\\le x\\le5$ 内与横轴交于两个不同点时，$a$ 的范围是什么？'],
        model(['D>0,\\quad 3<a<5,\\quad f(3)\\ge0,\\quad f(5)\\ge0','D\\ge0,\\quad 3\\le a\\le5','D>0,\\quad f(3)<0,\\quad f(5)<0'],
          ['両根は軸の左右にあり、端点での高さは0以上です。根が端点と一致しても区間内です。','两根分别在轴两侧，且两端函数值非负。根与端点重合时仍位于闭区间内。'],rangeHint),
        result(['4<a\\le33/8','4\\le a\\le33/8','4<a<33/8'],
          ['$D>0$ と軸から $4<a<5$。端の条件は $a\\le17/4$ と $a\\le33/8$。厳しい方を残します。','由 $D>0$ 及轴的位置得 $4<a<5$，两端条件为 $a\\le17/4$ 与 $a\\le33/8$，保留较严格者。'],bothHint)),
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
        result(['-3<a<3','-3\\le a\\le3','-2\\sqrt2<a<2\\sqrt2'],
          ['上向きの差が常に正なので、$D/4=a^2-9<0$ です。','开口向上的差始终为正，因此 $D/4=a^2-9<0$。'],signsHint)),
      part(['どんな $x_1,x_2$ に対しても $f(x_1)<g(x_2)$ となる $a$ の範囲は？','对任意 $x_1,x_2$ 有 $f(x_1)<g(x_2)$ 时，$a$ 的范围是什么？'],
        model(['\\max f<\\min g','\\min f<\\max g','f(x)-g(x)<0\\quad(\\forall x)'],
          ['別々に入力を選べるので、一番高い $f$ と一番低い $g$ を比べます。','两个输入可独立选择，应比较 $f$ 的最大值与 $g$ 的最小值。'],bothHint),
        result(['-2\\sqrt2<a<2\\sqrt2','-3<a<3','-2\\sqrt2\\le a\\le2\\sqrt2'],
          ['$\\min g-\\max f=4-a^2/2$。これが正になる条件を求めます。','$\\min g-\\max f=4-a^2/2$。要求该式大于0。'],rangeHint)),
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
        result(['-1/4<k<0','-1/4\\le k\\le0','k<-1/4,\\quad 0<k'],
          ['右枝の頂点は $(1/2,-1/4)$。右で2点、左で1点あるのは $-1/4<k<0$ です。','右段的顶点为 $(1/2,-1/4)$。当 $-1/4<k<0$ 时，右段有两个交点、左段有一个。'],rangeHint)),
    ]),
]

const sectionA = {id:'quadratic-review-a',title:['章末演習A','章末练习A']} satisfies Parameters<typeof createPracticeQuestion>[2]
const sectionB = {id:'quadratic-review-b',title:['章末演習B','章末练习B']} satisfies Parameters<typeof createPracticeQuestion>[2]
const aTargets=practiceTargets(reviewA,sectionA.id)
const bTargets=practiceTargets(reviewB,sectionB.id)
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
  ...reviewA.map(q=>createPracticeQuestion(q,0,sectionA)), ...reviewB.map(q=>createPracticeQuestion(q,0,sectionB)),
]
export const quadraticReviewSourceZh=[
  ...reviewA.map(q=>createPracticeQuestion(q,1,sectionA)), ...reviewB.map(q=>createPracticeQuestion(q,1,sectionB)),
]
