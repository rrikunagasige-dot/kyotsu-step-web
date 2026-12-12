import { applyPracticePartRevisions, both, createPracticeQuestion, decision, math, option, practiceTargets, withDerivation } from './quadraticAuthoring'
import { rootPositionRevisions } from './quadraticRevision217End'
import type { Copy, Part, PracticeQuestion } from './quadraticAuthoring'

type Options = readonly [correct: string, distractorA: string, distractorB: string]
const intervalHint: Copy = ['解の端で等号を含むかを、問題の条件に戻って確かめます。','回到原题，检查边界值是否包含。']
const commonHint: Copy = ['必要な条件は別々に解き、すべて重なる範囲を求めます。','分别解出每个必要条件，再取公共范围。']
const factorHint: Copy = ['解の境界は、左辺を0にする値です。そこから因数を作ります。','解集的边界使左侧等于0，据此写出因式。']
const distinctHint: Copy = ['異なる実数解が2個なら、判別式は0より大きくなります。','若有两个不同实数解，判别式必须大于0。']
const axisHint: Copy = ['二つの根の間に軸があります。基準点と軸の位置も確認します。','对称轴在两根之间，也要检查轴与参考点的位置。']
const substituteHint: Copy = ['式や値をもとの条件に代入して照合します。','将式子或数值代回原始条件验证。']
const parameterPrompt: Copy = ['定数の範囲は？','所求常数的取值范围是多少？']
const conditionPrompt: Copy = ['使う条件は？','应该使用哪一组条件？']
const boundPrompt: Copy = ['境目となる式や値は？','边界式或边界值是什么？']
const resultPrompt: Copy = ['求める結果は？','所求结果是什么？']
const intersectionPrompt: Copy = ['各条件を組み合わせて定数の範囲を求めよう。','结合各个条件求常数的范围。']
const positionPrompt: Copy = ['指定された位置に根があるように、定数の範囲を求めよう。','求使根落在指定位置的常数范围。']

function step(id: string,prompt: Copy, options: Options,reason: Copy,h1=commonHint,h2=intervalHint) {
  return decision(id,prompt,0,reason,option(math(options[0])),option(math(options[1]),h1),option(math(options[2]),h2))
}
const part = (stem: Copy,...decisions: Part['decisions']): Part=>({stem,decisions})
const question = (number: number,title: Copy,prompt: Copy,parts: Part[]): PracticeQuestion=>({number,title,prompt,parts})
const condition = (options: Options,reason: Copy,h1=commonHint,h2=intervalHint)=>step('condition',conditionPrompt,options,reason,h1,h2)
const answer = (options: Options,reason: Copy,h1=commonHint,h2=intervalHint)=>step('result',resultPrompt,options,reason,h1,h2)
const parameter = (options: Options,reason: Copy,h1=commonHint,h2=intervalHint)=>step('result',parameterPrompt,options,reason,h1,h2)
const piece = (...rows: string[])=>'\\begin{cases}'+rows.join('\\\\')+'\\end{cases}'

const intervalCases = [
  {stem:'x^2-(a+2)x+2a<0',factor:'(x-a)(x-2)',wrongFactor:'(x+a)(x+2)',split:'a=2',wrongSplit:'a=-2',
    correct:piece('a<x<2&(a<2)','\\varnothing&(a=2)','2<x<a&(a>2)'),
    wrong:piece('2<x<a&(a<2)','\\varnothing&(a=2)','a<x<2&(a>2)'),
    wrongEqual:piece('a\\le x\\le2&(a<2)','x=2&(a=2)','2\\le x\\le a&(a>2)'),
    reason:['二つの根の間が負です。$a=2$ のときは平方なので、負になる入力はありません。','两根之间为负。$a=2$ 时为平方，不可能为负。'] as Copy},
  {stem:'x^2-(a-1)x-a>0',factor:'(x-a)(x+1)',wrongFactor:'(x+a)(x-1)',split:'a=-1',wrongSplit:'a=1',
    correct:piece('x<a,\\ -1<x&(a<-1)','x\\ne-1&(a=-1)','x<-1,\\ a<x&(a>-1)'),
    wrong:piece('a<x<-1&(a<-1)','\\varnothing&(a=-1)','-1<x<a&(a>-1)'),
    wrongEqual:piece('x\\le a,\\ -1\\le x&(a<-1)','x\\in\\mathbb R&(a=-1)','x\\le-1,\\ a\\le x&(a>-1)'),
    reason:['正となるのは二つの根の外側です。根が重なると、その点だけを除きます。','正值出现在两根的外侧。两根重合时，只排除重根。'] as Copy},
  {stem:'x^2-ax-2a^2\\le0',factor:'(x+a)(x-2a)',wrongFactor:'(x-a)(x+2a)',split:'a=0',wrongSplit:'a=2',
    correct:piece('2a\\le x\\le-a&(a<0)','x=0&(a=0)','-a\\le x\\le2a&(a>0)'),
    wrong:piece('-a\\le x\\le2a&(a<0)','x=0&(a=0)','2a\\le x\\le-a&(a>0)'),
    wrongEqual:piece('2a<x<-a&(a<0)','\\varnothing&(a=0)','-a<x<2a&(a>0)'),
    reason:['左辺が0になる端点も含めます。$a=0$ のときは $x=0$ のみです。','零点也包含在解集中。$a=0$ 时只有 $x=0$。'] as Copy},
]

const questions = [
  question(217,['解の境界から係数を戻す','根据解集的边界还原系数'],['解が $x<-3$ または $x>2$ となるように $a,b$ を求めよう。','求使解集为 $x<-3$ 或 $x>2$ 的 $a,b$。'],[
    part(math('ax^2+x+b>0'),
      withDerivation(step('condition',['−3と2が解の境界です。左辺をどの因数で表せますか。','−3 与2是解的边界，左侧可写成哪些因式？'],
        ['a(x+3)(x-2),\\ a>0','a(x-3)(x+2),\\ a>0','a(x+3)(x-2),\\ a<0'],
        ['二つの零点の外側で正になるので、放物線は上に開きます。','两零点外侧为正，因此抛物线开口向上。'],factorHint,axisHint),
        { before:[['境界の値では左辺が0になります。','在边界上，左侧等于0。']] }),
      withDerivation(step('linear-coefficient',['両式の $x$ の係数を比べると、$a$ はいくつですか。','比较两式的 $x$ 项系数，$a$ 是多少？'],['1','-1','-6'],
        ['元の式の $x$ の係数は1なので、展開後の $x$ の係数 $a$ も1です。','原式的 $x$ 项系数是1，因此展开后 $x$ 的系数 $a$ 也是1。'],
        ['符号を反転する操作はありません。元の式の $x$ の係数を読みます。','这里没有反号操作，直接看原式的 $x$ 项系数。'],
        ['定数項ではなく、二つの式で $x$ に掛かる数を比べます。','比较两式乘在 $x$ 上的数，不是常数项。']),
        { before:[both('$a(x+3)(x-2)=ax^2+ax-6a$'),both('$ax^2+x+b=ax^2+ax-6a$')],expression:['a=',''] }),
      withDerivation(step('result',['求めた $a$ を使うと、$(a,b)$ はどの組ですか。','代入求得的 $a$，$(a,b)$ 是哪一组？'],
        ['(a,b)=(1,-6)','(1,6)','(-1,6)'],both('$b=-6\\cdot1=-6$'),substituteHint,substituteHint),
        { before:[both('$b=-6a$')] })),
  ]),
  question(218,['復元した係数で別の不等式を解く','用还原的系数解另一不等式'],
    ['最初の不等式の解が $1<x<5/4$ のとき、次の不等式の解を求めよう。','已知第一个不等式的解为 $1<x<5/4$，求第二个不等式的解。'],[
      part(both('$4x^2+ax+b<0\\ ;\\quad bx^2+ax+4\\ge0$'),
        step('coefficients',boundPrompt,['a=-9,\\ b=5','a=9,\\ b=5','a=-5,\\ b=9'],
          both('$4(x-1)(x-5/4)=4x^2-9x+5$'),factorHint,substituteHint),
        answer(['x\\le4/5,\\quad 1\\le x','4/5\\le x\\le1','x<4/5,\\quad 1<x'],
          ['次の左辺は $5x^2-9x+4=(5x-4)(x-1)$。外側と両端が解です。','第二个不等式左侧为 $5x^2-9x+4=(5x-4)(x-1)$，外侧与端点均为解。'])),
    ]),
  question(219,['二つの放物線がともに横軸と交わらない','两条抛物线均不与横轴相交'],intersectionPrompt,[
    part(both('$y=x^2+mx+3m,\\quad y=x^2-mx+m^2-3$'),
      condition(['m(m-12)<0,\\quad 12-3m^2<0','m(m-12)>0,\\quad 12-3m^2<0','m(m-12)<0,\\quad 12-3m^2>0'],
        ['共有点がないので、どちらの判別式も負です。','两图像均无交点，因此两个判别式都为负。'],distinctHint,distinctHint),
      parameter(['2<m<12','-2<m<12','2\\le m\\le12'],['$0<m<12$ と、$m<-2$ または $m>2$ の共通部分です。','这是 $0<m<12$ 与 $m<-2$ 或 $m>2$ 的公共部分。'])),
  ]),
  question(220,['「両方・少なくとも一方・一方だけ」の範囲','双条件的交集、并集与仅满足其一'],both('$x^2+mx+m=0\\qquad x^2-2mx+m+6=0$'),[
    part(['両方が異なる2つの実数解をもつ。','两个方程都有两个不同的实数解。'],
      condition(['D_1=m(m-4)>0,\\ D_2=4(m-3)(m+2)>0','D_1\\ge0,\\ D_2\\ge0','D_1<0,\\ D_2<0'],
        ['第1式は $m<0$ または $m>4$、第2式は $m<-2$ または $m>3$ で正です。','第一式在 $m<0$ 或 $m>4$ 时为正，第二式在 $m<-2$ 或 $m>3$ 时为正。'],distinctHint,distinctHint),
      parameter(['m<-2,\\quad 4<m','m<0,\\quad 3<m','m\\le-2,\\quad 4\\le m'],['「両方」なので二つの正の範囲の共通部分です。','“两个均满足”要取两个正值范围的交集。'])),
    part(['両方が実数解をもたない。','两个方程都没有实数解。'],
      condition(['D_1<0,\\quad D_2<0','D_1\\le0,\\quad D_2\\le0','D_1>0,\\quad D_2>0'],
        ['第1式は $0<m<4$、第2式は $-2<m<3$ で負です。','第一式在 $0<m<4$ 时为负，第二式在 $-2<m<3$ 时为负。']),
      parameter(['0<m<3','-2<m<4','0\\le m\\le3'],['重解がある端を除いた共通範囲です。','取交集，不包含有重根的端点。'])),
    part(['少なくとも一方が実数解をもつ。','至少一个方程有实数解。'],
      condition(['D_1\\ge0\\ \\text{or}\\ D_2\\ge0','D_1\\ge0,\\quad D_2\\ge0','D_1>0\\ \\text{or}\\ D_2>0'],
        ['両方が解をもたない範囲 $0<m<3$ の補集合と考えられます。','可以取两者都无解的范围 $0<m<3$ 的补集。']),
      parameter(['m\\le0,\\quad 3\\le m','m<0,\\quad 3<m','0<m<3'],['少なくとも一方なので、どちらかが重解をもつときも含みます。','只需至少一个有解，所以其中一个有重根也包含在内。'])),
    part(['一方だけが異なる2つの実数解をもつ。','只有一个方程有两个不同的实数解。'],
      condition(['(D_1>0,\\ D_2\\le0)\\ \\text{or}\\ (D_2>0,\\ D_1\\le0)','D_1>0,\\ D_2>0','(D_1>0,\\ D_2<0)\\ \\text{or}\\ (D_2>0,\\ D_1<0)'],
        ['もう一方は重解でもかまいません。「異なる2解」をもつのが一方だけならよいです。','另一个方程允许有重根，只要求恰有一个方程有两个不同的实数解。']),
      parameter(['[-2,0)\\cup(3,4]','(-2,0)\\cup(3,4)','(-\\infty,-2)\\cup(4,\\infty)'],['−2と4では片方が重解。0と3では、もう一方が異なる2解をもちません。','在−2和4处，一个方程有重根。在0和3处，另一个方程没有两个不同的实数解。'])),
  ]),
  question(221,['根の大小と重なる場合','根的顺序与重合情况'],['$a$ によって根を並べ替え、場合ごとに不等式を解こう。','根据 $a$ 的取值排列两根，分情况解不等式。'],
    intervalCases.map((row,index) => {
      const factor = step('factor',boundPrompt,[row.factor,row.wrongFactor,'(x-a)^2'],
        ['左辺を積にして、二つの根を読みます。','将左侧因式分解为乘积，读出两个根。'],factorHint,factorHint)
      const boundary = step('condition',['二つの根が重なる $a$ の値は？','两个根重合时，$a$ 是多少？'],
        [row.split,row.wrongSplit,'x=a'],['二つの根が等しくなるところが、大小の切替です。','两根相等时，大小顺序发生切换。'],factorHint,axisHint)
      const ranges = step('result',['根の順序ごとに、もとの不等式の解は？','按两根顺序分类，原不等式的解是什么？'],
        [row.correct,row.wrong,row.wrongEqual],row.reason)
      return index === 0 ? part(math(row.stem),factor,
        withDerivation(boundary,{ before:[both('$x=a,\\quad x=2$')] }),
        withDerivation(ranges,{ before:[
          ['数直線で $a$ が2より左、同じ位置、右の三つに分けます。','在数轴上按 $a$ 位于2的左边、与2重合、位于2的右边分三种情形。'],
          ['異なる二根では、二つの因数が異符号になるのは根の間です。','有两个不同的根时，两个因式在两根之间异号。'],
          both('$a=2:\\quad (x-2)^2\\ge0$'),
        ] }),
      ) : part(math(row.stem),factor,boundary,ranges)
    })),
  question(222,['開区間に整数がちょうど二つ入る条件','开区间内恰有两个整数的条件'],
    ['不等式を満たす整数がちょうど2個になる $a$ の範囲を求めよう。','求使不等式恰有两个整数解的 $a$ 的范围。'],[
      part(math('x^2-(a+1)x+a<0'),
        condition(['(x-1)(x-a)<0','(x+1)(x+a)<0','(x-1)(x-a)\\le0'],factorHint,factorHint,intervalHint),
        parameter(['[-2,-1)\\cup(3,4]','(-2,-1]\\cup[3,4)','a<-1,\\quad 3<a'],
          ['左側では−1と0だけ、右側では2と3だけが入ります。$a=-2,4$ は開端なのでそこにある整数を数えません。','左边只包含−1与0，右边只包含2与3。$a=-2,4$ 是开端点，其上的整数不计。'])),
    ]),
  question(223,['二つの根が基準点の片側にある条件','两个根在基准点同一侧的条件'],both('$f(x)=x^2+mx+2$'),[
    part(['正の部分に異なる2点で交わる。','与横轴正半轴交于两个不同的点。'],
      condition(['D>0,\\quad -m/2>0,\\quad f(0)>0','D>0,\\quad -m/2<0,\\quad f(0)>0','D>0,\\quad f(0)<0'],
        ['上向きで0が両根より左にあり、軸は正です。','开口向上，0在两根左侧，轴在正半轴。'],axisHint,commonHint),
      parameter(['m<-2\\sqrt2','m>2\\sqrt2','-2\\sqrt2<m<2\\sqrt2'],['$D=m^2-8>0$ と $m<0$ を重ねます。','将 $D=m^2-8>0$ 与 $m<0$ 取交集。'])),
    part(['$x<-1$ の部分に異なる2点で交わる。','与横轴 $x<-1$ 的部分交于两个不同的点。'],
      condition(['D>0,\\quad -m/2<-1,\\quad f(-1)>0','D>0,\\quad -m/2>-1,\\quad f(-1)>0','D>0,\\quad -m/2<-1,\\quad f(-1)<0'],
        ['基準−1は両根より右です。軸は−1より左で、$f(-1)$ は正です。','基准−1在两根右侧。轴在−1左侧，且 $f(-1)$ 为正。'],axisHint,commonHint),
      parameter(['2\\sqrt2<m<3','2<m<3','m<-2\\sqrt2'],['$m^2>8$、$m>2$、$3-m>0$ の共通範囲です。','取 $m^2>8$、$m>2$、$3-m>0$ 的公共范围。'])),
  ]),
  question(224,['正と負の根が一つずつある条件','一正一负两个根的条件'],
    ['横軸の正の部分と負の部分にそれぞれ交点があるように、$m$ を求めよう。','求使图像与横轴正半轴、负半轴各有一个交点的 $m$。'],[
    part(math('y=x^2+2(m-1)x+5-m^2'),
      withDerivation(step('condition',['0を二つの根の間に置くには、$x=0$ の高さを0とどう比べますか。','若0在两根之间，$x=0$ 的函数值与0应是什么关系？'],
        ['<','>','='],['上に開く放物線は、異なる二根の間で横軸より下にあります。','开口向上的抛物线在两根之间位于横轴下方。'],axisHint,intervalHint),
        { before:[['正と負の根が一つずつあれば、数直線上で0が二つの根の間に入ります。','若一根为正、一根为负，则数轴上的0在两根之间。']],expression:['f(0)','0'] }),
      withDerivation(parameter(['m<-\\sqrt5,\\quad \\sqrt5<m','-\\sqrt5<m<\\sqrt5','m\\le-\\sqrt5,\\quad \\sqrt5\\le m'],
        ['等号では0が根になります。0は正でも負でもないため、境界は含めません。','若取等号，0成为根。0既不为正也不为负，因此不含边界。']),
        { before:[both('$5-m^2<0$'),both('$m^2>5$')] })),
  ]),
  question(225,['指定値より左右にある根を調べる','判断根在指定值的哪一侧'],both('$f(x)=x^2+2mx+2m+3$'),[
    part(['異なる二つの負の解をもつ。','有两个不同的负实根。'],
      condition(['D>0,\\ -m<0,\\ f(0)>0','D>0,\\ -m>0,\\ f(0)>0','D>0,\\ f(0)<0'],
        ['0が両根より右で、軸は負です。','0位于两根右侧，轴为负。'],axisHint,commonHint),
      parameter(['m>3','m<-1,\\quad 3<m','m\\ge3'],['$D/4=(m-3)(m+1)>0$、$m>0$、$2m+3>0$ の共通範囲です。','取 $D/4=(m-3)(m+1)>0$、$m>0$、$2m+3>0$ 的公共范围。'])),
    part(['−4より大きい異なる二つの解をもつ。','有两个不同且大于−4的实根。'],
      condition(['D>0,\\ -m>-4,\\ f(-4)>0','D>0,\\ -m<-4,\\ f(-4)>0','D>0,\\ f(-4)<0'],
        ['−4が両根より左で、軸は−4より右です。','−4在两根左侧，而轴在−4右侧。'],axisHint,commonHint),
      parameter(['m<-1,\\quad 3<m<19/6','-1<m<3','3<m<4'],['判別式の条件と、$m<4$、$19-6m>0$ を重ねます。','将判别式条件与 $m<4$、$19-6m>0$ 取交集。'])),
  ]),
  question(226,['二つの開区間に根を分ける','使两个根分别落在两个开区间'],positionPrompt,[
    part(['$2x^2-3x+a=0$ の一つの根は $(0,1)$、もう一つは $(1,2)$。','$2x^2-3x+a=0$ 的一个根在 $(0,1)$，另一个根在 $(1,2)$。'],
      condition(['f(0)>0,\\ f(1)<0,\\ f(2)>0','f(0)<0,\\ f(1)>0,\\ f(2)<0','f(0)\\ge0,\\ f(1)\\le0,\\ f(2)\\ge0'],
        ['二つの区間の端で符号が逆になります。','两个区间各自的端点符号相反。'],axisHint,intervalHint),
      parameter(['0<a<1','0\\le a\\le1','-2<a<1'],['代入して $a>0$、$a-1<0$、$a+2>0$ を同時に満たします。','代入端点得 $a>0$、$a-1<0$、$a+2>0$，再取公共范围。'])),
    part(['$2ax^2-(a+2)x-5=0$ ($a>0$) の根は一つずつ $(-1,0)$ と $(2,3)$。','$2ax^2-(a+2)x-5=0$，$a>0$，两根分别在 $(-1,0)$ 和 $(2,3)$。'],
      condition(['f(-1)>0,\\ f(0)<0,\\ f(2)<0,\\ f(3)>0','f(-1)<0,\\ f(0)>0,\\ f(2)<0,\\ f(3)>0','f(-1)\\ge0,\\ f(0)<0,\\ f(2)\\le0,\\ f(3)\\ge0'],
        ['外の端は正、内側の端は負です。','外侧端点为正，内侧端点为负。'],axisHint,intervalHint),
      parameter(['1<a<3/2','1\\le a\\le3/2','11/15<a<3/2'],['$3a-3>0$、$-5<0$、$6a-9<0$、$15a-11>0$ の共通範囲です。','取 $3a-3>0$、$-5<0$、$6a-9<0$、$15a-11>0$ 的公共范围。'])),
  ]),
  question(227,['端点の符号から根の存在を示す','由端点处符号证明根的存在'],['$a<b<c$。左辺を $f(x)$ とし、異なる2つの根が $(a,b),(b,c)$ にそれぞれあることを示そう。','$a<b<c$。记左侧为 $f(x)$，证明 $(a,b),(b,c)$ 各有一个根。'],[
    part(math('(x-b)(x-c)+(x-c)(x-a)+(x-a)(x-b)=0'),
      withDerivation(step('condition',['三つの端点で残る積は、順にどの符号になりますか。','三个端点各自剩下的乘积，符号依次是什么？'],
        ['f(a)>0,\\ f(b)<0,\\ f(c)>0','f(a)<0,\\ f(b)>0,\\ f(c)<0','f(a)=0,\\ f(b)=0,\\ f(c)=0'],
        ['隣り合う端点の値は、どちらの組でも異符号です。','两组相邻端点的函数值都异号。'],substituteHint,substituteHint),
        { before:[
          ['端点を入れると、各行で二つの積が0になり、一つだけ残ります。','代入每个端点时，有两个乘积为0，只留下一个。'],
          both('$f(a)=(a-b)(a-c)$'),
          both('$f(b)=(b-c)(b-a)$'),
          both('$f(c)=(c-a)(c-b)$'),
        ] }),
      decision('result',['この符号から、どのように示せる？','怎样由这些符号得到证明？'],0,
        ['連続な関数は符号が逆の端点の間で0を取ります。区間は重ならず、左辺は二次式なのでこれらが全てです。','连续函数在两端异号时中间必取0。两个区间不重叠，且左侧为二次式，所以这两个根就是全部。'],
        option(['連続性から各開区間に根があり、二次式なので2根がすべて。','由连续性得两个开区间各有一根，二次式至多两根。']),
        option(['端点 $a,b,c$ が根になる。','端点 $a,b,c$ 都是根。'],intervalHint),
        option(['各区間には根が少なくとも2つずつある。','每个区间各至少有两个根。'],distinctHint))),
  ]),
  question(228,['開区間が開区間に含まれる条件','开区间包含关系的条件'],['不等式の解と、別の解集合を含む条件を求めよう。','求不等式的解以及包含另一个解集的条件。'],[
    part(math('x^2-4ax+3a^2<0'),
      condition(['(x-a)(x-3a)<0','(x+a)(x+3a)<0','(x-a)(x-3a)\\le0'],factorHint,factorHint,intervalHint),
      answer([piece('3a<x<a&(a<0)','\\varnothing&(a=0)','a<x<3a&(a>0)'),piece('a<x<3a&(a<0)','\\varnothing&(a=0)','3a<x<a&(a>0)'),piece('3a\\le x\\le a&(a<0)','x=0&(a=0)','a\\le x\\le3a&(a>0)')],
        ['$a$ と $3a$ の順序を $a$ の符号で分けます。重なるときは平方が負になることはありません。','根据 $a$ 的符号排列 $a$ 和 $3a$。两根重合时平方不能为负。'])),
    part(['$x^2+9x+18<0$ のすべての解が、前の不等式も満たす条件は？','$x^2+9x+18<0$ 的全部解都满足上一小题不等式，需要什么条件？'],
      condition(['3a\\le-6,\\quad -3\\le a','3a<-6,\\quad -3<a','3a\\ge-6,\\quad -3\\ge a'],
        ['内側の解集合は $(-6,-3)$。外側の解集合は $a<0$ の枝の $(3a,a)$ です。','内部解集是 $(-6,-3)$，外部解集应选择 $a<0$ 时的 $(3a,a)$。'],intervalHint,commonHint),
      answer(['-3\\le a\\le-2','-3<a<-2','-2\\le a\\le3'],['両方とも開区間なので、端点が一致しても包含は保たれます。','两个都是开区间，端点相同仍可包含。'])),
  ]),
  question(229,['区間内の最小値から不等式を判断する','由指定区间最小值判断不等式'],['各範囲内のすべての $x$ で成立する $m$ を求めよう。','求使不等式对指定范围内所有 $x$ 成立的 $m$。'],[
    part(['$x^2-2x+m\\ge0$。ア $[-2,0]$、イ $[0,3]$、ウ $x\\ge3$。','$x^2-2x+m\\ge0$。甲 $[-2,0]$，乙 $[0,3]$，丙 $x\\ge3$。'],
      condition(['x=0,\\ x=1,\\ x=3','x=1,\\ x=1,\\ x=1','x=-2,\\ x=3,\\ x=3'],
        ['軸は1なので、各範囲で1に最も近い入力を選びます。','轴为1，在每个范围内选离1最近的自变量。'],axisHint,commonHint),
      step('left',['ア $[-2,0]$ で常に成立する条件は？','在甲 $[-2,0]$ 上恒成立的条件是什么？'],['m\\ge0','m\\ge1','m\\ge-3'],both('$f(0)=m\\ge0$')),
      step('middle',['イ $[0,3]$ で常に成立する条件は？','在乙 $[0,3]$ 上恒成立的条件是什么？'],['m\\ge1','m\\ge0','m\\ge-3'],both('$f(1)=m-1\\ge0$')),
      step('result',['ウ $x\\ge3$ で常に成立する条件は？','在丙 $x\\ge3$ 上恒成立的条件是什么？'],
        ['m\\ge-3','m\\ge1','m\\le-3'],['ウでは最小値が $f(3)=m+3$ です。','在丙区间上最小值为 $f(3)=m+3$。'])),
    part(both('$x^2+2mx+1\\ge0\\quad(0\\le x\\le2)$'),
      condition(['x=0\\ (m>0),\\ x=-m\\ (-2\\le m\\le0),\\ x=2\\ (m<-2)','x=-m\\ \\text{for all }m','x=2\\ (m>0),\\ x=0\\ (m\\le0)'],
        ['軸 $x=-m$ が左外・区間内・右外のどこにあるかを分けます。','按轴 $x=-m$ 位于左侧、区间内或右侧来分类。'],axisHint,commonHint),
      parameter(['m\\ge-1','-2\\le m\\le0','m\\ge-2'],
        ['$m>0$ は最小値1。中央では $1-m^2\\ge0$ から $-1\\le m\\le0$。$m<-2$ の $5+4m$ は負です。','$m>0$ 时最小值为1，在中间范围由 $1-m^2\\ge0$ 得 $-1\\le m\\le0$，而 $m<-2$ 时 $5+4m$ 为负。'])),
  ]),
  question(230,['円の条件で変数を消去する','用圆的条件消去变量'],['補足・発展問題。最大値と最小値、および対応する入力を求めよう。','补充与拓展题。求最大值、最小值及对应的自变量。'],[
    part(both('$x^2+y^2=1,\\quad x^2-y^2+2x$'),
      withDerivation(step('condition',['$y^2$ を消去すると、求める式と $x$ の範囲は？','消去 $y^2$ 后，所求表达式和 $x$ 的范围是什么？'],
        ['2x^2+2x-1,\\quad -1\\le x\\le1','2x^2+2x-1,\\quad x\\in\\mathbb R','x^2+2x-1,\\quad -1\\le x\\le1'],
        ['円の条件で得た $x$ の範囲を保ったまま最大・最小を調べます。','保留圆的条件给出的 $x$ 范围，再求最大值和最小值。'],commonHint,substituteHint),
        { before:[both('$y^2=1-x^2\\ge0$'),both('$x^2-y^2+2x=x^2-(1-x^2)+2x$')] }),
      withDerivation(step('values',['最大値、最小値の順に選ぼう。','依次选择最大值和最小值。'],['3,\\ -3/2','3,\\ -1','-1,\\ -3/2'],
        ['$x=1$ で最大、$x=-1/2$ で最小です。','$x=1$ 时取最大值，$x=-1/2$ 时取最小值。'],axisHint,substituteHint),
        { before:[both('$g(x)=2\\left(x+\\frac12\\right)^2-\\frac32$'),
          ['軸 $x=-\\frac12$ は区間内です。軸から左右の端までの距離を比べて値の最大を調べます。','对称轴 $x=-\\frac12$ 落在区间内。比较左右端点到对称轴的距离，以确定最大值。']] }),
      withDerivation(step('result',['最大と最小を取る $(x,y)$ の組は？','取得最大值和最小值的 $(x,y)$ 分别是什么？'],
        ['(1,0),\\quad (-1/2,\\pm\\sqrt3/2)','(1,0),\\quad (-1/2,\\sqrt3/2)','(1,0),\\quad (-1/2,0)'],
        ['最小に対応する $y$ は、正負の二つです。','对应最小值的 $y$ 有正负两个。'],substituteHint,substituteHint),
        { before:[both('$x=1:\\quad y^2=1-1^2=0$'),both('$x=-\\frac12:\\quad y^2=1-\\frac14=\\frac34$')] })),
  ]),
  question(231,['変数を一つずつ固定して最小値を求める','逐个固定变量求最小值'],['補足・発展問題。$x,y$ は互いに関係なく動く。','补充与拓展题。$x,y$ 可以独立变化。'],[
    part(['$z=x^2-6xy+10y^2+2y$。$y$ を固定したときの最小値 $m$ を $y$ の式で表そう。','$z=x^2-6xy+10y^2+2y$。固定 $y$，用 $y$ 表示最小值 $m$。'],
      withDerivation(step('condition',['$y$ を固定し、$x$ の項を平方完成すると？','固定 $y$，对 $x$ 的项配方后是什么？'],
        ['z=(x-3y)^2+y^2+2y','z=(x-3y)^2+10y^2+2y','z=(x+3y)^2+y^2+2y'],
        ['余る $y$ の項は、次の小問で最小値を求めるために使います。','剩下的 $y$ 项用于下一小题求最小值。'],substituteHint,substituteHint),
        { before:[both('$z=(x^2-6xy+9y^2)-9y^2+10y^2+2y$')] }),
      step('result',['平方項を0にする入力と、そのときの最小値 $m$ は？','使平方项为0的输入与此时的最小值 $m$ 是什么？'],
        ['m=y^2+2y\\;(x=3y)','m=10y^2+2y\\;(x=3y)','m=y^2+2y\\;(x=-3y)'],
        ['固定した $y$ について、$x=3y$ なら平方項が0です。','对固定的 $y$，取 $x=3y$ 时平方项为0。'])),
    part(['前の小問で得た $m$ の最小値と、そのときの $y$ を求めよう。','求上一小题得到的 $m$ 的最小值及对应的 $y$。'],
      withDerivation(step('condition',['(1)の最小値 $m$ を、今度は $y$ について平方完成すると？','现在对 (1) 得到的最小值 $m$ 关于 $y$ 配方，结果是什么？'],
        ['m=(y+1)^2-1','m=(y-1)^2-1','m=(y+1)^2+1'],
        ['平方の外には、式の値を変えないために引いた1が残ります。','平方外保留减去的1，以保持表达式的值。'],substituteHint,substituteHint),
        { before:[both('$m=y^2+2y=(y^2+2y+1)-1$')] }),
      step('result',['$m$ が最小となる $y$ と、そのときの値は？','使 $m$ 最小的 $y$ 及对应最小值是什么？'],
        ['m=-1\\;(y=-1)','m=-1\\;(y=1)','m=1\\;(y=-1)'],both('$y+1=0$'))),
    part(['$z$ の最小値と、そのときの $(x,y)$ を求めよう。','求 $z$ 的最小值及此时的 $(x,y)$。'],
      withDerivation(step('condition',['二つの平方項を同時に0にする条件は？','使两个平方项同时为0的条件是什么？'],
        ['x=3y,\\quad y=-1','x=-3y,\\quad y=-1','x=3y,\\quad y=1'],
        ['(1)で求めた $x$ と $y$ の関係に、(2)で求めた $y$ を代入します。','把 (2) 求得的 $y$ 代入 (1) 求得的 $x,y$ 关系。'],commonHint,substituteHint),
        { before:[both('$z=(x-3y)^2+(y+1)^2-1$')] }),
      step('result',['$z$ の最小値と、そのときの座標は？','$z$ 的最小值与对应坐标是什么？'],
        ['z=-1,\\quad (x,y)=(-3,-1)','z=-1,\\quad (x,y)=(3,-1)','z=1,\\quad (x,y)=(-3,-1)'],
        both('$z\\ge-1,\\quad x=3\\cdot(-1)=-3$'),substituteHint,substituteHint)),
  ]),
]

const section = { id:'quadratic-root-positions', title:['根の位置と最大・最小','根的位置与最大最小值'] } satisfies Parameters<typeof createPracticeQuestion>[2]
const revisedQuestions = applyPracticePartRevisions(questions, rootPositionRevisions)
export const quadraticRootPositionTargets=practiceTargets(revisedQuestions)
export const quadraticRootPositionSource=revisedQuestions.map(entry=>createPracticeQuestion(entry,0,section))
export const quadraticRootPositionSourceZh=revisedQuestions.map(entry=>createPracticeQuestion(entry,1,section))
