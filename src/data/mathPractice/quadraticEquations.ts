import { applyPracticePartRevisions, both, createPracticeQuestion, decision, math, option, practiceTargets, withDerivation } from './quadraticAuthoring'
import type { Copy, Part, PracticeQuestion } from './quadraticAuthoring'
import { equationPartRevisions } from './quadraticRevision174216'

type MethodRow = {
  stem: string
  next: string
  nextWrong: [string, string]
  roots: string
  rootsWrong: [string, string]
  note: Copy
  prepareLead?: Copy[]
  rootLead?: Copy[]
}

const rootsPrompt: Copy = ['元の方程式の実数解は？', '原方程的实数解是什么？']
const signHint: Copy = ['移項した項の符号と、代入する係数の符号を確かめます。', '检查移项后的符号和代入系数的符号。']
const factorHint: Copy = ['積が0なら各因数を0と置き、二つの方程式を別々に解きます。', '乘积为0时，把各个因式分别令为0求解。']
const wholeHint: Copy = ['一部の項だけを変えず、等式の両辺全体に同じ操作をします。', '对等式两边整体做同一操作。']
const sqrtHint: Copy = ['平方を外すときは、正と負の両方を確かめます。', '去掉平方时，要检查正、负两种平方根。']
const discriminantHint: Copy = ['判別式は $b^2-4ac$。$b$ の符号、$a,c$ の積を順に確認します。', '判别式为 $b^2-4ac$，依次检查 $b$ 的符号和 $a,c$ 的乘积。']
const leadingHint: Copy = ['二次の係数が0のときは、元の式の次数を先に確認します。', '二次项系数为0时，先确认原式的次数。']
const verify: Copy = ['候補を、与えられた条件または元の方程式に戻して確かめます。', '把候选值代回给定条件或原方程验证。']

function choice(id: string, prompt: Copy, correct: string, wrongA: string, wrongB: string, explanation: Copy, hintA: Copy, hintB: Copy) {
  return decision(id,prompt,0,explanation,option(math(correct)),option(math(wrongA),hintA),option(math(wrongB),hintB))
}

function methodParts(rows: MethodRow[], prompt: Copy, hint: Copy): Part[] {
  return rows.map((row) => {
    const prepare = choice('prepare', prompt, row.next, ...row.nextWrong, row.note, signHint, wholeHint)
    const roots = choice('roots', rootsPrompt, row.roots, ...row.rootsWrong,
      ['求めた値を元の式へ入れて、等式が成り立つことを確かめます。', '将求得的值代回原式，确认等式成立。'], hint, verify)
    return {
      stem: math(row.stem),
      decisions: [
        row.prepareLead ? withDerivation(prepare, { before: row.prepareLead }) : prepare,
        row.rootLead ? withDerivation(roots, { before: row.rootLead }) : roots,
      ],
    }
  })
}

const part = (stem: string, ...decisions: Part['decisions']): Part => ({ stem: math(stem), decisions })
const question = (number: number, title: Copy, prompt: Copy, parts: Part[]): PracticeQuestion => ({ number, title, prompt, parts })
const factoring: MethodRow[] = [
  { stem:'x^2-4x=0', next:'x(x-4)=0', nextWrong:['x(x+4)=0','x-4=0'], roots:'x=0,4', rootsWrong:['x=4','x=0,-4'],
    note:['共通因数 $x$ をくくります。$x$ で割ると解0を落とします。', '提取公因数 $x$。直接除以 $x$ 会遗漏解0。'],
    rootLead:[['積が0なら、少なくとも一方の因数が0です。$x=0$ と $x-4=0$ を別々に考えます。','乘积为0时，至少一个因式为0。分别考虑 $x=0$ 和 $x-4=0$。']] },
  { stem:'x^2-3x+2=0', next:'(x-1)(x-2)=0', nextWrong:['(x+1)(x+2)=0','(x-1)(x+2)=0'], roots:'x=1,2', rootsWrong:['x=-1,-2','x=2'],
    note:['和が−3、積が2となる組は−1と−2です。', '和为−3、积为2的一对数是−1和−2。'] },
  { stem:'x^2+4x-5=0', next:'(x+5)(x-1)=0', nextWrong:['(x-5)(x+1)=0','(x+5)(x+1)=0'], roots:'x=-5,1', rootsWrong:['x=5,-1','x=-5,-1'],
    note:['和4、積−5になる組は5と−1です。', '和为4、积为−5的一对数是5和−1。'] },
  { stem:'4x^2+8x+3=0', next:'(2x+1)(2x+3)=0', nextWrong:['(2x-1)(2x-3)=0','(4x+1)(x+3)=0'], roots:'x=-1/2,-3/2', rootsWrong:['x=1/2,3/2','x=-1,-3'],
    note:['中項は $6x+2x=8x$。因数ごとに一次方程式を解きます。', '交叉项为 $6x+2x=8x$，分别解两个一次方程。'] },
  { stem:'4x^2-49=0', next:'(2x-7)(2x+7)=0', nextWrong:['(2x-7)^2=0','(4x-7)(x+7)=0'], roots:'x=\\pm7/2', rootsWrong:['x=\\pm7','x=7/2'],
    note:['$(2x)^2-7^2$ は二平方の差です。', '$(2x)^2-7^2$ 是平方差。'] },
  { stem:'9x^2-30x+25=0', next:'(3x-5)^2=0', nextWrong:['(3x+5)^2=0','(3x-5)(3x+5)=0'], roots:'x=5/3', rootsWrong:['x=-5/3','x=\\pm5/3'],
    note:['同じ因数が二つあるので、同じ解を重解として一つ数えます。', '两个因式相同，因此同一个解作为重根只数一次。'] },
]

const squareRoots: MethodRow[] = [
  { stem:'9x^2=16', next:'x^2=16/9', nextWrong:['x^2=16/3','x^2=9/16'], roots:'x=\\pm4/3', rootsWrong:['x=4/3','x=\\pm16/9'],
    note:['両辺を9で割り、$x^2$ だけにします。', '等式两边除以9，把 $x^2$ 单独留在一侧。'] },
  { stem:'25x^2-7=0', next:'x^2=7/25', nextWrong:['x^2=-7/25','x^2=7/5'], roots:'x=\\pm\\sqrt7/5', rootsWrong:['x=\\pm\\sqrt7/25','x=\\sqrt7/5'],
    note:['7を右へ移し、両辺を25で割ります。', '将7移到右侧，等式两边除以25。'] },
  { stem:'(x+1)^2-3=0', next:'x+1=\\pm\\sqrt3', nextWrong:['x+1=\\sqrt3','x+1=\\pm3'], roots:'x=-1\\pm\\sqrt3', rootsWrong:['x=1\\pm\\sqrt3','x=-1+\\sqrt3'],
    note:['$(x+1)^2=3$ から、$x+1$ は3の正負の平方根です。', '由 $(x+1)^2=3$ 可知，$x+1$ 是3的正负平方根。'] },
]

const formulaRows = [
  ['x^2+5x+2=0','25-8=17','25+8=33','5-8=-3','(-5\\pm\\sqrt{17})/2','(5\\pm\\sqrt{17})/2','-5\\pm\\sqrt{17}'],
  ['3x^2-5x-1=0','25+12=37','25-12=13','-25+12=-13','(5\\pm\\sqrt{37})/6','(-5\\pm\\sqrt{37})/6','(5\\pm\\sqrt{37})/3'],
  ['-2x^2+11x-5=0','121-40=81','121+40=161','121-20=101','5,1/2','-5,-1/2','5,-1/2'],
  ['x^2+14x-3=0','196+12=208','196-12=184','196+3=199','-7\\pm2\\sqrt{13}','7\\pm2\\sqrt{13}','-7\\pm\\sqrt{13}'],
  ['4x^2-12x+9=0','144-144=0','144+144=288','12-144=-132','3/2','-3/2','3'],
  ['3x^2-15\\sqrt3 x+54=0','675-648=27','225-648=-423','675+648=1323','3\\sqrt3,2\\sqrt3','3,2','-3\\sqrt3,-2\\sqrt3'],
] as const

const arrange: MethodRow[] = [
  { stem:'-x^2-2x+1=0', next:'(x+1)^2=2', nextWrong:['(x-1)^2=2','(x+1)^2=0'], roots:'x=-1\\pm\\sqrt2', rootsWrong:['x=1\\pm\\sqrt2','x=-1+\\sqrt2'],
    prepareLead:[
      ['両辺に−1を掛け、定数を右辺に移します。','等式两边乘以 −1，再把常数移到右边。'],
      both('$x^2+2x-1=0$'),
      both('$x^2+2x=1$'),
      ['左辺を平方にするために1を足します。等式を保つには右辺にも同じ数を足します。','为使左边成为平方，要加上1。右边也要加上同一个数，以保持等式。'],
    ],
    note:both('$x^2+2x+1=1+1$'),
    rootLead:[both('$x+1=\\pm\\sqrt{2}$'),['正負の両方を残したまま、両辺から1を引きます。','保留正、负两个平方根，再从两边减去1。']] },
  { stem:'(x+2)(x+3)=2', next:'(x+1)(x+4)=0', nextWrong:['(x+2)(x+3)=0','(x-1)(x-4)=0'], roots:'x=-1,-4', rootsWrong:['x=-2,-3','x=1,4'],
    note:['展開して右辺の2を移項すると $x^2+5x+4=0$ です。', '展开并将右侧的2移项后得到 $x^2+5x+4=0$。'] },
  { stem:'0.2x^2-0.5x-1.2=0', next:'2x^2-5x-12=0', nextWrong:['2x^2-5x-1.2=0','2x^2+5x-12=0'], roots:'x=4,-3/2', rootsWrong:['x=-4,3/2','x=4,-3'],
    note:['全項を10倍します。左辺は $(2x+3)(x-4)$ に分解できます。', '所有项乘以10，左侧可分解为 $(2x+3)(x-4)$。'] },
  { stem:'2(x+1)^2=(x+2)(x-1)+2', next:'x^2+3x+2=0', nextWrong:['x^2+3x=0','x^2-3x+2=0'], roots:'x=-1,-2', rootsWrong:['x=1,2','x=0,-3'],
    note:['左辺は $2x^2+4x+2$、右辺は $x^2+x$。右辺を移して因数分解します。', '左侧为 $2x^2+4x+2$，右侧为 $x^2+x$。移项后因式分解。'] },
  { stem:'x^2/6+x/4-3/4=0', next:'2x^2+3x-9=0', nextWrong:['2x^2+3x+9=0','2x^2+x-3=0'], roots:'x=-3,3/2', rootsWrong:['x=3,-3/2','x=-3,3'],
    note:['全項を12倍します。左辺は $(x+3)(2x-3)$ です。', '所有项乘以12，左侧为 $(x+3)(2x-3)$。'] },
  { stem:'x^2/3-5x/2+1=0', next:'2x^2-15x+6=0', nextWrong:['2x^2-15x+1=0','2x^2+15x+6=0'], roots:'x=(15\\pm\\sqrt{177})/4', rootsWrong:['x=(15\\pm\\sqrt{225})/4','x=(15\\pm\\sqrt{177})/2'],
    note:['全項を6倍します。判別式は $225-48=177$ なので解の公式を使います。', '所有项乘以6，判别式为 $225-48=177$，因此使用求根公式。'] },
]

const discriminants = [
  ['x^2+5x+1=0','21','29','-21',2],
  ['4x^2-4x+1=0','0','32','12',1],
  ['3x^2-5x+3=0','-11','11','61',0],
  ['9x^2+12x+4=0','0','288','108',1],
  ['3x^2+x-1=0','13','-11','11',2],
  ['-x^2+5x-7=0','-3','53','3',0],
] as const
export const equationDiscriminantFigures = [[1,5,1], [4,-4,1], [3,-5,3], [9,12,4], [3,1,-1], [-1,5,-7]] as const

const rangePrompt: Copy = ['条件を満たす $m$ の範囲は？', '满足条件的 $m$ 的范围是什么？']
const parameterPrompt: Copy = ['条件を満たす係数と解の組は？', '符合条件的系数与解是哪一组？']

const questions = [
  question(174,['因数分解で方程式を解く','用因式分解解方程'],['因数分解を使おう。','使用因式分解。'],
    methodParts(factoring,['左辺を因数分解すると？','左侧因式分解后是什么？'],factorHint)),
  question(175,['平方根を使って方程式を解く','用平方根解方程'],['平方根を使おう。','使用平方根。'],
    methodParts(squareRoots,['平方を孤立させて整理すると？','单独处理平方项并整理后是什么？'],sqrtHint)),
  question(176,['解の公式を使う','使用求根公式'],['解の公式を使おう。','使用求根公式。'],formulaRows.map(([stem,d,wrongD,otherD,roots,wrongRoots,otherRoots]) =>
    part(stem,
      choice('discriminant',['公式の根号内 $b^2-4ac$ は？','公式根号内的 $b^2-4ac$ 是多少？'],d,wrongD,otherD,
        ['二次・一次・定数の係数を順に確認します。', '按二次项、一次项、常数项的顺序检查系数。'],discriminantHint,signHint),
      choice('roots',rootsPrompt,'x='+roots,'x='+wrongRoots,'x='+otherRoots,
        ['分子は $-b\\pm\\sqrt{b^2-4ac}$、分母は $2a$。根号と分数を簡単にします。', '分子为 $-b\\pm\\sqrt{b^2-4ac}$，分母为 $2a$，再化简根号和分数。'],signHint,verify)))),
  question(177,['標準形から解法を選ぶ','化为标准式后选择方法'],['式に合う手順で実数解を求めよう。','选用适合方程的方法求实数解。'],
    methodParts(arrange,['変形した同値な式は？','变形后哪个方程与原式等价？'],factorHint)),
  question(178,['一つの解から係数を決める','由一个解确定系数'],['指定の解をもつように $m$ を決め、他の解も求めよう。','确定使给定的数为解的 $m$，并求另一个解。'],[
    part('2x^2-(m+1)x+m=0\\quad[x=2]',
      choice('substitute',['指定の解を入れると？','代入给定解后得到什么？'],'6-m=0','6+m=0','8-m=0',both('$8-2(m+1)+m=0$'),signHint,wholeHint),
      choice('result',parameterPrompt,'m=6,\\ x=3/2','m=6,\\ x=-3/2','m=-6,\\ x=3/2',
        ['元の式は $2x^2-7x+6=(x-2)(2x-3)=0$ です。','原方程化为 $2x^2-7x+6=(x-2)(2x-3)=0$。'],factorHint,verify)),
    part('x^2-mx-m^2-9=0\\quad[x=-3]',
      choice('substitute',['指定の解を入れると？','代入给定解后得到什么？'],'m(m-3)=0','m(m+3)=0','m^2-9=0',both('$9+3m-m^2-9=0$'),signHint,wholeHint),
      choice('result',parameterPrompt,'m=0:\\ x=3;\\quad m=3:\\ x=6','m=0:\\ x=6;\\quad m=3:\\ x=3','m=3:\\ x=6',
        ['$m=0$ なら $(x+3)(x-3)=0$、$m=3$ なら $(x+3)(x-6)=0$。係数候補ごとに解が変わります。','$m=0$ 得 $(x+3)(x-3)=0$，$m=3$ 得 $(x+3)(x-6)=0$。两个系数对应的另一个解不同。'],verify,verify)),
  ]),
  question(179,['判別式と実数解の個数','判别式与实数解的个数'],['方程式ごとに実数解の個数を求めよう。','求每个方程的实数解个数。'],discriminants.map(([stem,d,a,b,count]) =>
    part(stem,
      choice('discriminant',['判別式 $D$ は？','判别式 $D$ 是多少？'],d,a,b,['二次・一次・定数の係数を判別式に入れます。','将二次项、一次项与常数项的系数代入判别式。'],discriminantHint,signHint),
      choice('result',['実数解はいくつ？','实数解有几个？'],String(count),String((count+1)%3),String((count+2)%3),
        ['正なら2個、0なら重解1個、負なら0個です。','判别式为正时有两个，为0时有一个重根，为负时没有。'],discriminantHint,discriminantHint)))),
  question(180,['解の個数を係数の範囲に直す','由解的个数求系数范围'],['指定の実数解の条件を満たす $m$ の範囲を求めよう。','求使实数解满足给定条件的 $m$ 的范围。'],[
    { ...part('x^2+3x+m=0',
      withDerivation(choice('discriminant-sign',['異なる2つの実数解をもつには、判別式と0をどの不等号で結びますか。','要有两个不同的实数解，判别式与0之间应填哪个不等号？'],'>','\\ge','<',
        ['判別式が正のときだけ、二つの解は異なります。','判别式为正时，两个实数解才不同。'],
        ['等号を含めると、$D=0$ の重解も入ります。異なる二つではありません。','包含等号会把 $D=0$ 的重根也算进去，重根不是两个不同的解。'],
        ['判別式が負なら、解の公式の平方根部分が実数になりません。','判别式为负时，求根公式的根号部分不是实数。']),
        { before:[both('$D=3^2-4\\cdot1\\cdot m=9-4m$')],expression:['D','0'] }),
      withDerivation(choice('result',rangePrompt,'m<9/4','m\\le9/4','m>9/4',
        ['$-4$ で割るため不等号の向きは逆になります。重解は含めません。','两边除以 $-4$ 时不等号反向，重根不满足条件。'],
        ['端の $m=9/4$ では $D=0$ で、二つの根が一つに重なります。','边界 $m=9/4$ 时 $D=0$，两根重合。'],
        ['負の数 $-4$ で割ると、不等号の向きが逆になります。','两边除以负数 $-4$，不等号方向要反转。']),
        { before:[both('$9-4m>0$'),both('$-4m>-9$')] })),
      stem: ['異なる2つの実数解。$x^2+3x+m=0$','有两个不同实数解。$x^2+3x+m=0$'] },
    { ...part('x^2-4x-m=0',
      choice('condition',['実数解をもたない条件は？','没有实数解的条件是什么？'],'16+4m<0','16+4m\\le0','16-4m<0',both('$D=16+4m$'),discriminantHint,signHint),
      choice('result',rangePrompt,'m<-4','m\\le-4','m>4',['$m=-4$ では重解があるので範囲に入りません。','$m=-4$ 时有重根，因此不属于所求范围。'],verify,signHint)),
      stem: ['実数解なし。$x^2-4x-m=0$','没有实数解。$x^2-4x-m=0$'] },
    { ...part('3x^2+6x+2m-1=0',
      choice('condition',['実数解をもつ条件は？','存在实数解的条件是什么？'],'48-24m\\ge0','48-24m>0','36-24m\\ge0',both('$D=36-12(2m-1)=48-24m$'),discriminantHint,signHint),
      choice('result',rangePrompt,'m\\le2','m<2','m\\ge2',['実数解を一つもつ重解の場合も含めます。','有一个重根的情况也要包括。'],verify,signHint)),
      stem: ['実数解をもつ。$3x^2+6x+2m-1=0$','存在实数解。$3x^2+6x+2m-1=0$'] },
  ]),
  question(181,['重解と二次の係数を確かめる','确认重根与二次项系数'],['重解をもつように $m$ を決め、その重解を求めよう。','求使方程有重根的 $m$，并求重根。'],[
    part('3x^2-8x+m=0',
      choice('condition',['重解の条件は？','有重根的条件是什么？'],'64-12m=0','64+12m=0','8-12m=0',both('$D=64-12m$'),discriminantHint,signHint),
      withDerivation(choice('result',parameterPrompt,'m=16/3,\\ x=4/3','m=16/3,\\ x=-4/3','m=4/3,\\ x=16/3',both('$x=-b/(2a)=8/6=4/3$'),signHint,verify),
        { before:[both('$12m=64$'),['重解では解の公式の根号が0になり、横座標は $-b/(2a)$ です。','有重根时，求根公式的根号项为0，横坐标为 $-b/(2a)$。']] })),
    part('4x^2+(m-1)x+1=0',
      choice('condition',['重解の条件は？','有重根的条件是什么？'],'(m-1)^2=16','(m+1)^2=16','(m-1)^2=4',both('$D=(m-1)^2-16$'),discriminantHint,signHint),
      choice('result',parameterPrompt,'m=-3:\\ x=1/2;\\quad m=5:\\ x=-1/2','m=-3:\\ x=-1/2;\\quad m=5:\\ x=1/2','m=5:\\ x=-1/2',
        ['$m-1=\\pm4$ です。それぞれ $x=-(m-1)/8$ に戻します。','$m-1=\\pm4$，分别代回 $x=-(m-1)/8$。'],signHint,verify)),
    part('mx^2-4mx+2m+4=0',
      choice('degree',['二次方程式であるための条件は？','它是二次方程的条件是什么？'],'m\\ne0','m=0','m\\ne2',both('$a=m$'),leadingHint,leadingHint),
      choice('condition',['判別式を0と置くと？','令判别式等于0后得到什么？'],'8m(m-2)=0','8m(m+2)=0','m-2=0\\text{ or }m=4',both('$D=16m^2-4m(2m+4)=8m(m-2)$'),discriminantHint,signHint),
      choice('result',parameterPrompt,'m=2,\\ x=2','m=0,2,\\ x=2','m=2,\\ x=-2',
        ['候補0では二次係数が消えます。$m=2$ のとき $2(x-2)^2=0$ です。','候选0会使二次项系数消失。$m=2$ 时得到 $2(x-2)^2=0$。'],leadingHint,signHint)),
  ]),
  question(182,['文字で次数が変わる方程式','系数改变方程次数的情况'],['定数 $a$ の値で場合を分けよう。','根据常数 $a$ 的取值分类讨论。'],[
    part('a^2x+1=a(x+1)',
      choice('prepare',['移項してまとめると？','移项合并后是什么？'],'a(a-1)x=a-1','a(a+1)x=a-1','a(a-1)x=a+1',both('$a^2x-ax=a-1$'),signHint,wholeHint),
      decision('result',['場合分けした解は？','分类讨论的解是什么？'],0,
        ['$a=0$ は $1=0$、$a=1$ は恒等式です。それ以外だけ $a(a-1)$ で割れます。','$a=0$ 得 $1=0$，$a=1$ 得恒等式。只有其余情况可以除以 $a(a-1)$。'],
        option(['$a=0$ はなし、$a=1$ は全実数、ほかは $x=1/a$。','$a=0$ 时无解，$a=1$ 时为全体实数，其余为 $x=1/a$。']),
        option(['すべての $a$ で $x=1/a$。','对所有 $a$ 均有 $x=1/a$。'],leadingHint),
        option(['$a=0,1$ ともに解なし。','$a=0,1$ 时均无解。'],verify))),
    part('ax^2+(a^2-1)x-a=0',
      choice('prepare',['左辺を因数分解すると？','左侧因式分解后是什么？'],'(x+a)(ax-1)=0','(x-a)(ax+1)=0','(x+a)(ax+1)=0',
        ['展開すると積の一次項は $a^2x-x$、定数項は $-a$ です。','展开后一次项为 $a^2x-x$，常数项为 $-a$。'],factorHint,signHint),
      decision('result',['場合分けした解は？','分类讨论的解是什么？'],0,
        ['$a=0$ なら元の式は $-x=0$。それ以外は2因数をそれぞれ0にします。','$a=0$ 时原方程为 $-x=0$，其余情况分别令两个因式为0。'],
        option(['$a=0$ では $x=0$、ほかは $x=-a,1/a$。','$a=0$ 时 $x=0$，其余为 $x=-a,1/a$。']),
        option(['すべての $a$ で $x=-a,1/a$。','对所有 $a$ 均有 $x=-a,1/a$。'],leadingHint),
        option(['$a=0$ で解なし、ほかは $x=a,-1/a$。','$a=0$ 时无解，其余为 $x=a,-1/a$。'],verify))),
  ]),
  question(183,['共通する実数解を確かめる','验证共同的实数解'],['共通の実数解をもつ $m$ と、その解を求めよう。','求使两个方程有共同实数解的 $m$，并求该解。'],[
    part('x^2+(m+3)x+8=0,\\quad x^2+5x+4m=0',
      withDerivation(choice('difference',['二つの式の差を因数分解すると？','两式相减再因式分解后是什么？'],'(m-2)(x-4)=0','(m+2)(x-4)=0','(m-2)(x+4)=0',
        ['共通の実数解があるなら、$m=2$ または $x=4$ です。','若两式有共同的实数解，则 $m=2$ 或 $x=4$。'],signHint,wholeHint),
        { before:[both('$(m+3-5)x+8-4m=0$'),both('$(m-2)x-4(m-2)=0$')] }),
      withDerivation(choice('check',['$m=2$ のとき同じ形になった式の判別式は？','$m=2$ 时，两式相同，其判别式是多少？'],'-7','7','0',
        ['判別式が負なので、同じ式であっても共通の実数解はありません。','判别式为负，因此即使两式相同，也没有共同的实数解。'],discriminantHint,verify),
        { before:[both('$m=2:\\quad x^2+5x+8=0$')],expression:['D=5^2-4\\cdot1\\cdot8=',''] }),
      withDerivation(choice('result',parameterPrompt,'m=-9,\\ x=4','m=2,\\ x=4','m=9,\\ x=-4',
        ['$m=-9,\\ x=4$ を1式目に代入しても $16-24+8=0$ となります。','$m=-9,\\ x=4$ 代回第一式，得到 $16-24+8=0$，也成立。'],verify,signHint),
        { before:[['残った $x=4$ を2式目に代入し、$m$ を求めます。','把剩下的 $x=4$ 代入第二式，求 $m$。'],both('$16+20+4m=0$'),both('$4m=-36$')] })),
  ]),
]

const section = { id: 'quadratic-equations', title: ['2次方程式','二次方程'] } satisfies Parameters<typeof createPracticeQuestion>[2]
const revisedQuestions = applyPracticePartRevisions(questions, equationPartRevisions)
export const quadraticEquationTargets = practiceTargets(revisedQuestions)
export const quadraticEquationSource = revisedQuestions.map(entry => createPracticeQuestion(entry,0,section))
export const quadraticEquationSourceZh = revisedQuestions.map(entry => createPracticeQuestion(entry,1,section))
