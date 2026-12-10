import { both, createPracticeQuestion, decision, math, option, practiceTargets } from './quadraticAuthoring'
import type { Copy, Part, PracticeQuestion } from './quadraticAuthoring'

type Decision = ReturnType<typeof decision>
type Curve = readonly [a: number, p: number, q: number]
type Point = readonly [x: number, y: number]
type Figure = { points?: readonly Point[]; vertices?: readonly Point[]; axis?: number; curves: readonly Curve[]; locus?: [a: number, b: number, c: number] }

const signs: Copy = ['頂点の横座標を括弧の中で引き、縦座標を平方の外に足します。', '括号内减去顶点横坐标，在平方项外加上顶点纵坐标。']
const passPoint: Copy = ['点の横座標を入力、縦座標を式の左辺に置きます。', '将点的横坐标代作自变量，将纵坐标放在方程左侧。']
const translate: Copy = ['平行移動では、放物線の二次の係数が保たれます。', '平移时抛物线的二次项系数保持不变。']
const eliminate: Copy = ['係数をそろえた文字を消すように、辺全体を引き算します。', '先使待消去字母的系数相同，再将等式两边整体相减。']
const verify: Copy = ['求めた式や値を元の条件に戻して確かめます。', '将求得的式子或数值代回原始条件验证。']
const chooseForm: Copy = ['条件を反映した式は？', '哪个式子体现题目条件？']
const insertPoint: Copy = ['点を代入すると、どの関係式になる？', '代入点的坐标后得到哪个等式？']
const chooseEquation: Copy = ['求める式は？', '所求表达式是什么？']
const chooseValues: Copy = ['条件を満たす値は？', '哪些值满足条件？']
const findCurve: Copy = ['条件を満たす二次関数を求めよう。', '求满足条件的二次函数。']

function step(id: string, prompt: Copy, right: string, wrongA: string, wrongB: string, why: Copy, hintA = passPoint, hintB = verify): Decision {
  return decision(id, prompt, 0, why, option(math(right)), option(math(wrongA), hintA), option(math(wrongB), hintB))
}

const part = (stem: Copy, ...decisions: Decision[]): Part => ({ stem, decisions })
const question = (number: number, title: Copy, prompt: Copy, parts: Part[]): PracticeQuestion => ({ number, title, prompt, parts })
const system = (...rows: string[]) => '\\begin{cases}' + rows.join('\\\\') + '\\end{cases}'
const substitute = (right: string, a: string, b: string, why: Copy) => step('substitute', insertPoint, right, a, b, why)
const form = (right: string, a: string, b: string, why: Copy) => step('form', chooseForm, right, a, b, why, signs, signs)
const equation = (right: string, a: string, b: string, why: Copy, hint = verify) => step('result', chooseEquation, right, a, b, why, hint, verify)
const values = (right: string, a: string, b: string, why: Copy, hint = verify) => step('result', chooseValues, right, a, b, why, hint, verify)

const eliminationParts = [
  part(math(system('a+b+c=5','4a+2b+c=10','9a+3b+c=19')),
    step('eliminate', ['1式目を使って $c$ を消すと？', '利用第一个等式消去 $c$ 后得到什么？'],
      system('3a+b=5','8a+2b=14'), system('3a+b=5','8a+3b=14'), system('4a+b=5','9a+2b=14'),
      ['2式目と3式目から1式目をそれぞれ引きます。', '分别用第二、第三个等式减去第一个等式。'], eliminate, eliminate),
    values('(a,b,c)=(2,-1,4)', '(2,1,2)', '(-2,11,-4)', ['$8a+2b=14$ から $2(3a+b=5)$ を引くと $2a=4$。残りを順に戻して求めます。', '用 $8a+2b=14$ 减去 $3a+b=5$ 的两倍，得到 $2a=4$，再依次回代。'])),
  part(math(system('a+b+c=6','4a-3b+2c=4','5a+4b-3c=4')),
    step('eliminate', ['1式目を使って $c$ を消すと？', '利用第一个等式消去 $c$ 后得到什么？'],
      system('2a-5b=-8','8a+7b=22'), system('2a-5b=8','8a+7b=22'), system('2a-b=-8','8a+b=22'),
      ['2式目から1式目の2倍を引き、3式目に1式目の3倍を足します。', '第二式减去第一式的两倍，第三式加上第一式的三倍。'], eliminate, eliminate),
    values('(a,b,c)=(1,2,3)', '(1,-2,7)', '(2,1,3)', ['$2a-5b=-8$ の4倍を $8a+7b=22$ から引くと $27b=54$。代入して $a=1,c=3$ です。', '第二个二元式减去第一个的四倍得到 $27b=54$，代入求得 $a=1,c=3$。'])),
  part(math(system('2x+3y+4z=5','4x-2y+3z=8','2x+4y+z=-2')),
    step('eliminate', ['1式目を使って $x$ を消すと？', '利用第一个等式消去 $x$ 后得到什么？'],
      system('-8y-5z=-2','y-3z=-7'), system('-8y-5z=2','y-3z=-7'), system('-5y-z=-2','y-3z=-7'),
      ['2式目から1式目の2倍を引き、3式目からは1式目を引きます。', '第二式减去第一式的两倍，第三式减去第一式。'], eliminate, eliminate),
    values('(x,y,z)=(0,-1,2)', '(0,1,2)', '(2,-1,0)', ['$y=3z-7$ を代入すると $-29z=-58$。$z=2,y=-1$ を元の式へ入れると $x=0$ です。', '代入 $y=3z-7$ 得 $-29z=-58$，再将 $z=2,y=-1$ 代回原式得 $x=0$。'])),
]

const questions = [
  question(165, ['通る点から係数を決める', '根据经过的点确定系数'], ['各式の未定係数を求めよう。', '求各式的待定系数。'], [
    part(both('$y=a(x-2)^2+4,\\quad (1,2)$'),
      substitute('2=a(1-2)^2+4', '1=a(2-2)^2+4', '2=a(1-2)+4', ['入力1と出力2の対応を式にします。', '将输入1与输出2的对应关系写成等式。']),
      values('a=-2','a=2','a=-6',both('$2=a+4\\Rightarrow a=-2$'))),
    part(both('$y=x^2+bx+2,\\quad (2,0)$'),
      substitute('0=4+2b+2', '0=4+b+2', '2=0^2+0b+2', ['一次項 $bx$ にも $x=2$ を入れます。', '一次项 $bx$ 中也应代入 $x=2$。']),
      values('b=-3','b=3','b=-6',both('$2b=-6\\Rightarrow b=-3$'))),
  ]),
  question(166, ['頂点と通過点で式を決める', '用顶点和经过的点确定式子'], findCurve, [
    part(['頂点 $(1,-2)$、通る点 $(2,-3)$。', '顶点为 $(1,-2)$，经过 $(2,-3)$。'],
      form('y=a(x-1)^2-2','y=a(x+1)^2-2','y=a(x-1)^2+2', ['頂点の横座標を引き、縦座標−2を足します。', '括号内减去顶点横坐标，平方项外加上纵坐标−2。']),
      equation('y=-(x-1)^2-2','y=(x-1)^2-2','y=-3(x-1)^2-2', both('$-3=a(2-1)^2-2\\Rightarrow a=-1$'))),
    part(['頂点 $(-1,3)$、通る点 $(1,11)$。', '顶点为 $(-1,3)$，经过 $(1,11)$。'],
      form('y=a(x+1)^2+3','y=a(x-1)^2+3','y=a(x+1)^2-3', ['$x-(-1)=x+1$ です。', '$x-(-1)=x+1$。']),
      equation('y=2(x+1)^2+3','y=8(x+1)^2+3','y=2(x-1)^2+3', both('$11=4a+3\\Rightarrow a=2$'))),
  ]),
  question(167, ['軸と2点から式を決める', '根据轴和两个点确定式子'], findCurve, [
    part(['軸 $x=-2$、通る点 $(0,3),(-1,0)$。', '对称轴为 $x=-2$，经过 $(0,3),(-1,0)$。'],
      form('y=a(x+2)^2+q','y=a(x-2)^2+q','y=a(x+2)^2-2', ['軸は横座標だけを決めます。高さは $q$ とおきます。', '对称轴只确定横坐标，把顶点高度设为 $q$。']),
      substitute(system('4a+q=3','a+q=0'), system('2a+q=3','a+q=0'), system('4a+q=0','a+q=3'), ['各点の横座標を括弧内に入れます。', '分别将两个点的横坐标代入括号。']),
      equation('y=(x+2)^2-1','y=(x+2)^2+1','y=3(x+2)^2-3', both('$3a=3,\\quad q=-a=-1$'))),
    part(['軸 $x=1$、通る点 $(3,-1)$、$y$ 軸との交点 $(0,2)$。', '对称轴为 $x=1$，经过 $(3,-1)$，与 $y$ 轴交于 $(0,2)$。'],
      form('y=a(x-1)^2+q','y=a(x+1)^2+q','y=a(x-1)^2+2', ['縦軸との交点は通過点の一つで、頂点とは限りません。', '与纵轴的交点只是所经过的一个点，不一定是顶点。']),
      substitute(system('4a+q=-1','a+q=2'), system('4a+q=-1','q=2'), system('9a+q=-1','a+q=2'),
        ['$y$ 軸上では $x=0$。$a(0-1)^2+q=2$ となります。', '$y$ 轴上 $x=0$，因此 $a(0-1)^2+q=2$。']),
      equation('y=-(x-1)^2+3','y=(x-1)^2+3','y=-(x-1)^2+2', both('$3a=-3,\\quad q=2-a=3$'))),
  ]),
  question(168, ['極値を頂点として式を決める', '用极值确定顶点和式子'], findCurve, [
    part(['$x=1$ で最小値5。$x=3$ のとき $y=7$。', '$x=1$ 时取最小值5，$x=3$ 时 $y=7$。'],
      form('y=a(x-1)^2+5,\\ a>0','y=a(x-1)^2+5,\\ a<0','y=a(x-5)^2+1,\\ a>0', ['頂点は $(1,5)$。最小値なので上向きです。', '顶点为 $(1,5)$。由于是最小值，开口向上。']),
      equation('y=(x-1)^2/2+5','y=2(x-1)^2+5','y=-(x-1)^2/2+5', both('$7=4a+5\\Rightarrow a=1/2>0$'))),
    part(['$x=2$ で最大値4。点 $(1,2)$ を通る。', '$x=2$ 时取最大值4，经过 $(1,2)$。'],
      form('y=a(x-2)^2+4,\\ a<0','y=a(x-2)^2+4,\\ a>0','y=a(x-4)^2+2,\\ a<0', ['頂点は $(2,4)$。最大値なので下向きです。', '顶点为 $(2,4)$。由于是最大值，开口向下。']),
      equation('y=-2(x-2)^2+4','y=2(x-2)^2+4','y=-(x-2)^2+4', both('$2=a+4\\Rightarrow a=-2<0$'))),
  ]),
  question(169, ['三元連立で一文字ずつ消去する', '逐步消元求解三元方程组'], ['連立方程式を解こう。', '解联立方程组。'], eliminationParts),
  question(170, ['3点から三元連立を作る', '根据三个点建立三元方程组'], findCurve, [
    part(both('$(-1,9),\\ (1,-1),\\ (2,0)$'),
      substitute(system('a-b+c=9','a+b+c=-1','4a+2b+c=0'), system('a+b+c=9','a-b+c=-1','4a+2b+c=0'), system('a-b+c=9','a+b+c=-1','2a+2b+c=0'), ['一般形へ1点ずつ代入します。', '将三个点分别代入一般式。']),
      equation('y=2x^2-5x+2','y=2x^2+5x+2','y=x^2-5x+3',
        ['第2式から第1式を引いて $2b=-10$。第3式から第2式を引いて $3a+b=1$。よって $b=-5,a=2,c=2$。', '第二式减第一式得 $2b=-10$，第三式减第二式得 $3a+b=1$，所以 $b=-5,a=2,c=2$。'], eliminate)),
    part(both('$(-2,16),\\ (1,1),\\ (3,21)$'),
      substitute(system('4a-2b+c=16','a+b+c=1','9a+3b+c=21'), system('4a+2b+c=16','a+b+c=1','9a+3b+c=21'), system('4a-2b+c=16','a+b+c=1','3a+3b+c=21'), ['負の入力を二乗すると二次項は正、一次項の符号は入力に従います。', '负输入的平方为正，一次项保留输入的负号。']),
      equation('y=3x^2-2x','y=3x^2+2x','y=2x^2-2x+1',
        ['第2式を他の式から引くと $3a-3b=15,\\ 8a+2b=20$。これを解いて $a=3,b=-2,c=0$。', '从其余两式减去第二式得 $3a-3b=15,\\ 8a+2b=20$，解得 $a=3,b=-2,c=0$。'], eliminate)),
  ]),
  question(171, ['平行移動で変わらない係数を使う', '利用平移中不变的系数'], findCurve, [
    part(['$y=-3x^2+x-1$ を平行移動し、頂点を $(-2,3)$ とする。', '平移 $y=-3x^2+x-1$，使顶点为 $(-2,3)$。'],
      step('coefficient', ['移動後の二次の係数は？', '平移后的二次项系数是什么？'], '-3','3','1', translate, translate, translate),
      equation('y=-3(x+2)^2+3','y=-3(x-2)^2+3','y=3(x+2)^2+3', ['二次係数−3と頂点の両座標を頂点形式に入れます。', '将二次项系数−3和顶点的两个坐标代入顶点式。'], signs)),
    part(['$y=x^2-3x$ を平行移動して $(2,1),(4,5)$ を通す。', '平移 $y=x^2-3x$，使其经过 $(2,1),(4,5)$。'],
      step('form', chooseForm, 'y=x^2+bx+c','y=ax^2-3x+c','y=x^2-3x+c', translate, translate, translate),
      substitute(system('2b+c=-3','4b+c=-11'), system('2b+c=1','4b+c=5'), system('2b+c=-3','4b+c=-3'),
        ['既知の二次項をそれぞれ右辺から引きます。', '分别从右侧减去已知的二次项。']),
      equation('y=x^2-4x+5','y=x^2+4x-7','y=x^2-4x-5', both('$2b=-8\\Rightarrow b=-4,\\quad c=-3-2b=5$'))),
  ]),
  question(172, ['二つの放物線に同じ頂点を使う', '使两条抛物线共享顶点'],
    ['二つの放物線の頂点が一致する $a,b$ を求めよう。', '求使两条抛物线顶点重合的 $a,b$。'], [
      part(both('$y=x^2-3x,\\quad y=x^2/2+ax+b$'),
        step('vertex', ['1本目の頂点は？', '第一条抛物线的顶点是什么？'], '(3/2,-9/4)','(-3/2,-9/4)','(3/2,9/4)', both('$y=(x-3/2)^2-9/4$'), signs, signs),
        form('y=(x-3/2)^2/2-9/4','y=(x-3/2)^2-9/4','y=(x-3/2)^2/2-9/8', ['2本目の二次係数は $1/2$ のままで、頂点の両座標をそろえます。', '第二条曲线保留二次项系数 $1/2$，并使用相同的顶点坐标。']),
        values('(a,b)=(-3/2,-9/8)','(-3,-9/4)','(3/2,9/8)', both('$y=x^2/2-3x/2+9/8-9/4=x^2/2-3x/2-9/8$'))),
  ]),
  question(173, ['頂点が動く曲線から式を決める', '根据顶点所在的曲线确定抛物线'],
    ['条件を満たす放物線の式をすべて求めよう。', '求出满足条件的所有抛物线方程。'], [
      part(['$y=x^2-3x+4$ を平行移動し、$(2,4)$ を通り、頂点は $y=2x+1$ 上にある。', '平移 $y=x^2-3x+4$，使其经过 $(2,4)$，且顶点位于 $y=2x+1$ 上。'],
        form('y=(x-p)^2+2p+1','y=(x-p)^2+2x+1','y=2(x-p)^2+p+1', ['頂点は $(p,2p+1)$、二次係数は1です。', '顶点为 $(p,2p+1)$，二次项系数为1。']),
        step('vertex', ['通過条件から $p$ の方程式は？', '根据过点条件，$p$ 满足哪个方程？'], '(p-1)^2=0','(p+1)^2=0','p^2-1=0',
          ['通過点を入れると $4=(2-p)^2+2p+1$。整理すると $p^2-2p+1=0$ です。', '代入经过的点得 $4=(2-p)^2+2p+1$，化简为 $p^2-2p+1=0$。']),
        equation('y=(x-1)^2+3','y=(x+1)^2-1','y=(x-1)^2+4', ['重解 $p=1$ なので頂点は $(1,3)$ の1つです。$x=2$ のとき値4を取ります。', '重根为 $p=1$，因此只有顶点 $(1,3)$ 一种情况，$x=2$ 时函数值为4。'])),
      part(['$y=-2x^2+5x$ を平行移動し、$(1,-3)$ を通り、頂点は $y=x^2+4$ 上にある。', '平移 $y=-2x^2+5x$，使其经过 $(1,-3)$，且顶点位于 $y=x^2+4$ 上。'],
        form('y=-2(x-p)^2+p^2+4','y=-2(x-p)^2+x^2+4','y=2(x-p)^2+p^2+4', ['頂点の高さは軌跡に $x=p$ を入れた $p^2+4$ です。', '把 $x=p$ 代入轨迹得到顶点纵坐标 $p^2+4$。']),
        step('vertex', ['通過条件を満たす $p$ は？', '满足过点条件的 $p$ 是哪些？'], 'p=-1,5','p=1,-5','p=-1',
          ['通過条件 $-3=-2(1-p)^2+p^2+4$ は $(p+1)(p-5)=0$ になります。', '过点条件 $-3=-2(1-p)^2+p^2+4$ 化为 $(p+1)(p-5)=0$。']),
        step('result', chooseEquation, 'y=-2(x+1)^2+5,\\quad y=-2(x-5)^2+29','y=-2(x+1)^2+5','y=-2(x-5)^2+29',
          ['どちらの頂点も指定の軌跡上にあり、両方の式に $x=1$ を代入すると−3です。', '两个顶点都在指定轨迹上，两式代入 $x=1$ 均得−3。'],
          ['$p=-1$ の式です。もう一つの頂点候補 $p=5$ でも通過条件を確かめます。', '这是 $p=-1$ 的式子。还要检验候选顶点 $p=5$ 对应的过点条件。'],
          ['$p=5$ の式です。もう一つの頂点候補 $p=-1$ でも通過条件を確かめます。', '这是 $p=5$ 的式子。还要检验候选顶点 $p=-1$ 对应的过点条件。'])),
    ]),
]

export const determinationFigures: Record<number, Figure[]> = {
  165: [{ points: [[1,2]], curves: [[-2,2,4]] }, { points: [[2,0]], curves: [[1,1.5,-0.25]] }],
  166: [{ points: [[2,-3]], vertices: [[1,-2]], curves: [[-1,1,-2]] }, { points: [[1,11]], vertices: [[-1,3]], curves: [[2,-1,3]] }],
  167: [{ points: [[0,3],[-1,0]], axis: -2, curves: [[1,-2,-1]] }, { points: [[3,-1],[0,2]], axis: 1, curves: [[-1,1,3]] }],
  168: [{ points: [[3,7]], vertices: [[1,5]], curves: [[0.5,1,5]] }, { points: [[1,2]], vertices: [[2,4]], curves: [[-2,2,4]] }],
  170: [{ points: [[-1,9],[1,-1],[2,0]], curves: [[2,1.25,-1.125]] }, { points: [[-2,16],[1,1],[3,21]], curves: [[3,1/3,-1/3]] }],
  171: [{ vertices: [[-2,3]], curves: [[-3,-2,3]] }, { points: [[2,1],[4,5]], curves: [[1,2,1]] }],
  172: [{ curves: [[1,1.5,-2.25],[0.5,1.5,-2.25]] }],
  173: [{ points: [[2,4]], locus: [0,2,1], curves: [[1,1,3]] }, { points: [[1,-3]], locus: [1,0,4], curves: [[-2,-1,5],[-2,5,29]] }],
}

const section = { id: 'quadratic-determination', title: ['2次関数の決定', '二次函数的确定'] } satisfies Parameters<typeof createPracticeQuestion>[2]
export const quadraticDeterminationTargets = practiceTargets(questions)
export const quadraticDeterminationSource = questions.map(entry => createPracticeQuestion(entry, 0, section))
export const quadraticDeterminationSourceZh = questions.map(entry => createPracticeQuestion(entry, 1, section))
