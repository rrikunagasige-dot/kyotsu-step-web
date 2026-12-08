import { discriminantSignGuide, mathOption, numbers } from './quadraticEquationCore'
import type { EquationFigure, EquationProblem, EquationStep } from './quadraticEquationsProblems'

type Curve = readonly [number, number, number]
type Inequality = {
  id: string; label: string; given: string; curve: Curve; sign: NonNullable<EquationFigure['sign']>
  closed: boolean; solution: string; choices: readonly [string, string]; bound: EquationStep; lead?: readonly EquationStep[]
  labels?: readonly string[]; unit?: 2 | 3
  roots?: readonly [string, string]
  explicitEndpointSteps?: boolean
  afterBoundary?: readonly EquationStep[]
  figureAfter?: string
}

export function inequality(s: Inequality): EquationProblem {
  const [a,b,c] = s.curve
  const d=b*b-4*a*c
  const shape = d>0 ? 'x軸と2点で交わる放物線です。' : d===0 ? 'x軸に接する放物線です。' : 'x軸と共有点をもたない放物線です。'
  const below = s.sign === 'inside' || s.sign === 'single' || s.sign === 'none'
  const side = below ? '下' : '上'
  const axis = s.closed ? '軸上も含めます。' : '軸上は含めません。'
  const normalized = s.lead?.some(([key]) => key === 'normalize') ?? false
  const scaledAndReversed = s.lead?.some(([key]) => key === 'reverse') ?? false
  const curveLabel = scaledAndReversed ? '両辺を4倍し、整理してから −1 を掛けた後の左辺を y とした図です。'
    : normalized ? '両辺に −1 を掛けて整理した後の左辺を y とした図です。' : '整理した不等式の左辺を y とした図です。'
  const comparison = below ? (s.closed ? '0以下' : '負') : (s.closed ? '0以上' : '正')
  const instruction = '整理した左辺が'+comparison+'になる入力は、曲線が x 軸より'+side+'にある部分'+(s.closed ? 'と軸上の点' : '')+'から読み取ります。'
  const noContact = s.lead?.some(([key]) => key === 'height')
    ? '平方完成で求めた最小値が正なので、曲線全体が x 軸より上にあります。'
    : '二次係数が正なので曲線は左右で上がります。判別式が負で x 軸と交わらないため、曲線全体が軸より上にあります。'
  const hint = d < 0 ? noContact+'求める不等号と照らし合わせます。'
    : d === 0 ? '左辺は平方です。平方が0となる接点と、それ以外では正になることを区別します。'+axis
    : '曲線が x 軸より'+side+'にあるのは、二つの交点の間か外側かを確かめます。'+axis
  const explanation = d < 0
    ? (below ? '最小値が正で、軸より下にも軸上にも曲線がないため、解はありません。' : '最小値が正で、すべての入力で曲線が軸より上にあるため、解はすべての実数です。')
    : d === 0
      ? (below ? (s.closed ? '平方が0になる接点の横座標だけが条件を満たします。' : '平方は負にならないので、条件を満たす入力はありません。')
        : (s.closed ? '平方は接点で0、それ以外で正なので、すべての実数が条件を満たします。' : '平方は接点で0、それ以外で正なので、接点の横座標だけを除きます。'))
      : '曲線は交点の'+(below ? '間で軸より下' : '外側で軸より上')+'にあります。'+axis
  const bound: EquationStep = s.roots
    ? [s.bound[0], s.bound[1], s.bound[2], s.bound[3], s.bound[4], [
      ...(s.bound[5] ?? []),
      ['図の左の交点が小さい根、右の交点が大きい根です。',
        '\\alpha='+s.roots[0]+'\\qquad \\beta='+s.roots[1]],
    ], s.bound[6], s.bound[7]]
    : s.bound
  return {
    unit:s.unit ?? 2,id:'qf3-'+s.id,label:s.label,title:'境界と不等号から解の範囲を求める',
    question:'次の2次不等式を解きましょう。',given:s.given,result:'元の不等式の解は '+(/^\\text\{[^}]+\}$/.test(s.solution) ? s.solution.slice(6,-1) : '$'+s.solution+'$')+' です。',
    figures:[{after:s.figureAfter ?? s.bound[0],description:curveLabel+shape,a,b,c,sign:s.sign,closed:s.closed,labels:s.labels,
      solutionAfter:'interval',solution:d === 0 ? '接点で左辺が0になります。接点の左右では左辺が正です。' : explanation}],
    steps:[...(s.lead ?? []),bound,...(s.afterBoundary ?? []),
      ...(s.explicitEndpointSteps ? [
        ['side','左辺が負になる区間は、二つの境界の内側と外側のどちらですか。',undefined,
          ['内側','外側','境界だけ'],'軸より下にある放物線の部分を探します。'],
        ['endpoint','境界では左辺の値が0です。元の不等式の解に、この点を含めますか。',undefined,
          ['含めない','両方含める','左だけ含める'],'式の不等号に等号があるかを見直しましょう。'],
      ] satisfies EquationStep[] : []),
      ['interval','整理した不等号とグラフを照らし合わせて、解になる入力を選びましょう。',undefined,
        [s.solution,...s.choices].map(mathOption),hint,
        [...(d === 0 ? [[explanation] as const] : []),
          [scaledAndReversed ? '両辺を正の4倍して整理し、さらに $-1$ を掛けて不等号を逆にしても、条件を満たす入力は同じです。'
            : normalized ? '両辺に $-1$ を掛けると不等号の向きが逆になり、条件を満たす入力は変わりません。ここで得た範囲が元の不等式の解です。'
              : '図で読んだ範囲を、元の不等式を満たす入力の範囲として答えます。']],
        undefined,[[scaledAndReversed ? '整理した左辺は $(2x-1)^2$ なので負になりません。'+instruction
          : d < 0 ? noContact+'求める条件を確認しましょう。' : instruction]]],
    ],
  }
}

function crossings(id: string,label: string,given: string,[a,b,c]:Curve,
  distractors: readonly [number, number], discriminantHint: string, preparation: 'product' | 'signs' | 'coefficient'): EquationProblem {
  const square = b*b
  const product = 4*a*c
  const d = square-product
  const difference = square+'-'+(product<0 ? '('+product+')' : product)
  const n=d>0?'2':d===0?'1':'0'
  return {unit:1,id:'qf3-'+id,label,title:'軸との共有点を判別式から調べる',question:'次の放物線と $x$ 軸の共有点の個数を求めましょう。',given,
    result:'判別式は $D='+d+'$ です。$x$ 軸との共有点は'+n+'個です。',
    figures:[{after:'count',description:n==='2'?'放物線はx軸と異なる2点で交わります。':n==='1'?'放物線はx軸に接します。':'放物線はx軸に達しません。',a,b,c}],
    steps:[
      ['axis','点が $x$ 軸上にあるときの縦座標を答えましょう。','y=~',['0','1','−1'],'横軸上の点には高さがありません。',
        [['グラフの式の左辺に0を入れ、共有点の横座標を求める方程式を作ります。',given.slice(2)+'=0']]],
      ...(preparation === 'coefficient' ? [
        ['linear-coefficient','横軸上の方程式を標準形 $ax^2+bx+c=0$ と比べます。$x$ の係数は何ですか。','b=~',
          numbers(b,a,-b),'数が書かれていない $x$ に、何を掛けているか考えます。'],
      ] satisfies EquationStep[] : [
        ['discriminant-product','判別式で引く積を求めましょう。','4ac=4\\cdot('+a+')\\cdot('+c+')=~',
          preparation === 'product' ? numbers(product,-product,-4) : numbers(product,-product,4),
          '二次係数と定数項は符号を含めて掛けます。',undefined,undefined,
          [['二次係数は $a='+a+'$、一次係数は $b='+b+'$、定数項は $c='+c+'$ です。']]],
      ] satisfies EquationStep[]),
      ['discriminant','一次係数の二乗の値から $4ac$ の値を引きましょう。',
        'D=b^2-4ac=('+b+')^2-4\\cdot('+a+')\\cdot('+c+')='+difference+'=~',
        numbers(d,...distractors),discriminantHint,
        preparation === 'coefficient' ? [['求めた判別式と0を比較します。', 'D=-11<0']] : undefined,
        undefined,
        [['横軸上の条件を入れた方程式の二次係数は $a='+a+'$、一次係数は $b='+b+'$、定数項は $c='+c+'$ です。']]],
      ['count','異なる実数解の個数は、異なる共有点の個数に対応します。共有点の個数を選びましょう。',undefined,[n,...['0','1','2'].filter(x=>x!==n)],
        '求めた判別式の符号を、根の個数と共有点の対応に当てはめましょう。',undefined,undefined,[[discriminantSignGuide]]],
    ]}
}

const boundary = (expression: string, correct: string, wrongA: string, wrongB: string,
  before?: EquationStep[7], after?: EquationStep[5]): EquationStep =>
  ['boundary','境界では左辺が0です。対応する2次方程式を解き、境界の入力を選びましょう。',expression,
    [correct,wrongA,wrongB].map(mathOption),'方程式の根は解の範囲を区切る入力です。元の不等式がその点を含むかは、このあと考えます。',after,undefined,before]

const positiveA = (expression: string, sign: '＜' | '≥' | '≤' | '＞'): EquationStep => {
  const other={'＜':'＞','＞':'＜','≥':'≤','≤':'≥'}[sign]
  return ['normalize','両辺に $-1$ を掛け、二次の係数を正にします。不等号を選びましょう。',expression,
    [sign,other,sign==='≥'||sign==='≤'?'＞':'≥'],'負の数を掛けると不等号の向きは反対になります。等号を含むかは変わりません。']
}

function nonCrossing(s: {
  id: string; label: string; given: string; curve: Curve; positive: boolean; closed: boolean;
  before?: readonly EquationStep[]; radicand: string; half: string; u2: string;
  correction: string; correctionChoices?: readonly [string, string];
}): EquationProblem {
  const positive = s.positive
  const [a,b,c]=s.curve
  const linear = (b<0?'-':'+')+(a===1 ? Math.abs(b) : '\\frac{'+Math.abs(b)+'}{'+a+'}')+'x'
  const factor = a===1 ? '' : String(a)
  const inside = 'x^2'+linear
  const constant = '+'+c
  const square = '(x'+(s.half.startsWith('-')?s.half:'+'+s.half)+')^2'
  const vertexForm = factor+square
  return inequality({id:s.id,label:s.label,given:s.given,curve:s.curve,sign:positive?'all':'none',
    closed:s.closed,solution:positive?'\\text{すべての実数}':'\\text{解なし}',
    choices:positive?['\\text{解なし}','x=0']:['\\text{すべての実数}','x=0'],
    lead:[...(s.before ?? []),
      ['half','括弧内の一次係数の半分を $u$ とします。平方 $(x+u)^2$ を作るための $u$ を選びましょう。','u=~',
        [mathOption(s.half),mathOption('-('+s.half+')'),'0'],'括弧の一次係数を2で割ります。',undefined,undefined,
        [['二次項と一次項をまとめ、二次係数をくくります。',factor+'('+inside+')'+constant],
          ['括弧内の $x$ の係数を2で割ります。','u=\\bigl('+linear.slice(0,-1).replace(/^\+/,'')+'\\bigr)\\div2']]],
      ['square-add','平方を作ると増える定数 $u^2$ を選びましょう。','u^2=~',
        [s.u2,'-('+s.u2+')','0'].map(mathOption),'分数は分子も分母も二乗します。',
        [['増えた定数を同じ数だけ引けば、元の値を保てます。',factor+'('+inside+'+'+s.u2+'-'+s.u2+')'+constant],
          ['平方にまとめてから、外の係数を補正にも掛けます。',factor+'('+square+'-'+s.u2+')'+constant]],
        undefined,[['先ほど求めた $u$ を二乗します。','u^2=\\bigl('+s.half+'\\bigr)^2']]],
      ...(s.correctionChoices ? [
        ['square-correction','括弧内で足した数に外の二次係数を掛けます。全体から引いて戻す値を求めましょう。',
          a+'\\cdot'+s.u2+'=~',[s.correction,...s.correctionChoices].map(mathOption),
          '外の二次係数は分数にも掛かります。掛け算と引き算を分けて考えます。'],
      ] satisfies EquationStep[] : []),
      ['height','頂点の高さを $h$ とします。元の定数項から補正を引き、平方の外に残る定数を選びましょう。',
        'h='+c+'-'+s.correction+'=~',[mathOption(s.radicand),mathOption('-('+s.radicand+')'),'0'],
        '元の定数項から、平方を作るために全体で増えた数を引きます。',[['平方完成した形','y='+vertexForm+'+'+s.radicand]],
        undefined,s.correctionChoices ? undefined
          : [[a===1 ? '平方の外の係数は1なので、引く補正は $u^2$ です。'
            : '括弧内で増えた定数に外の二次係数を掛け、全体から引く補正を求めます。',
            a===1 ? 'u^2='+s.correction : a+'\\cdot'+s.u2+'='+s.correction]]]],
    bound:['boundary','平方の項は0以上です。頂点の高さを使って、$x$ 軸と共有点があるかを選びましょう。',undefined,
      ['共有点はない','1点で接する','2点で交わる'],'頂点の高さが正で、二次の係数も正です。'],
  })
}

export const quadraticIntersectionProblems = [
  crossings('26-1','問26 (1)','y=2x^2-3x-1',[2,-3,-1],[1,-17],
    '一次係数 $-3$ は括弧でくくって二乗し、定数項は負号を含めて $-1$ と読みます。','product'),
  crossings('26-2','問26 (2)','y=-4x^2+4x-1',[-4,4,-1],[4,-4],
    '二次係数と定数項を掛けるとき、負の数どうしの積の符号を確かめます。','signs'),
  crossings('26-3','問26 (3)','y=3x^2+x+1',[3,1,1],[-12,13],
    '一次項の $x$ は $1x$ と読めます。省略された係数も二乗してから積を引きます。','coefficient'),
]

export const quadraticInequalityProblems: EquationProblem[] = [
  inequality({id:'27-1',label:'問27 (1)',given:'x^2-5x+6\\le0',curve:[1,-5,6],sign:'inside',closed:true,labels:['2','3'],
    solution:'2\\le x\\le3',choices:['2<x<3','x\\le2\\text{ または }3\\le x'],
    lead:[
      ['trial-one-sum','積は正、和は負なので、二つとも負の数で考えます。積が6の組 $(-1,-6)$ の和はいくつですか。','-1-6=~',
        numbers(-7,-5,6),'負の数を二つ足すと、絶対値は二数の絶対値の和です。'],
      ['trial-two-sum','同じ積になる別の組 $(-2,-3)$ の和はいくつですか。','-2-3=~',
        numbers(-5,-6,5),'積と和は別々に照合します。'],
      ['factor','積6と、元の一次係数 $-5$ に一致する和を使って、左辺を因数分解しましょう。','x^2-5x+6=~',
      ['(x-2)(x-3)','(x+2)(x+3)','(x-1)(x-6)'].map(mathOption),'定数の積に加え、交差項の和も確かめます。']],
    bound:boundary('x=~','2,3','-2,-3','1,6',
      [['選んだ因数を元の左辺と結びます。', 'x^2-5x+6=(x-2)(x-3)'],
        ['積が0になるには、次の二つの方程式のうち少なくとも一方が成り立ちます。', '(x-2)(x-3)=0\\qquad x-2=0\\qquad x-3=0']])}),
  inequality({id:'27-2',label:'問27 (2)',given:'2x^2-7x-4\\ge0',curve:[2,-7,-4],sign:'outside',closed:true,labels:['−1/2','4'],
    solution:'x\\le-\\frac12\\text{ または }4\\le x',choices:['-\\frac12\\le x\\le4','x<-\\frac12\\text{ または }4<x'],
    lead:[
      ['factor-product','二つの括弧の定数を掛けると、元の左辺のどの値に一致しますか。','pq=~',
        numbers(-4,4,-7),'$x$ が付かない項の値と比べます。',undefined,undefined,
        [['$(2x+p)(x+q)$ と置き、$p,q$ は左右の括弧の定数とします。',
          '(2x+p)(x+q)=(2x)(x)+(2x)q+px+pq'],
          ['二次項、一次項、定数項に整理します。','2x^2+(2q+p)x+pq']]],
      ['factor-linear','交差してできる一次項をまとめます。元の左辺の一次係数と一致する値を選びましょう。','2q+p=~',
        numbers(-7,-4,7),'交差する二つの積を足したときの $x$ の係数を見ます。',undefined,undefined,
        [['展開すると、左の一次項は右の定数と、左の定数は右の一次項と掛かります。','(2x)q+px=(2q+p)x']]],
      ['trial-first-cross','積が $-4$ になる一組に $p=-1$、$q=4$ を入れ、一次係数を求めましょう。','2\\cdot4-1=~',
        numbers(7,9,-7),'右の括弧の定数を2倍し、左の括弧の定数を足します。'],
      ['trial-second-cross','積が同じになる別の組 $p=1$、$q=-4$ で一次係数を求めましょう。','2(-4)+1=~',
        numbers(-7,-9,-4),'右の括弧の定数を符号ごと2倍し、左の括弧の定数を足します。'],
      ['factor','定数の積と交差項の係数がともに元の左辺に一致する組を選びましょう。','2x^2-7x-4=~',
      ['(2x+1)(x-4)','(2x-1)(x+4)','(2x+4)(x-1)'].map(mathOption),'交差項の和と定数の積を両方確かめます。',
      [['選んだ掛け算が元の式に合うかを確かめます。','(2x)(-4)+1\\cdot x=-7x\\qquad 1\\cdot(-4)=-4']],
      undefined,[['括弧を $(2x+p)(x+q)$ と置きます。$p,q$ は各括弧の定数で、交差項は $2xq+px$、定数項は $pq$ です。']]],
      ['zero-product','左辺の積が0になるには、二つの因数はどうなりますか。',undefined,
        ['少なくとも一方が0','両方が同時に0','どちらも0にならない'],'片方だけを0として、積を確かめましょう。',
        undefined,undefined,[['境界の方程式を作ります。','(2x+1)(x-4)=0']]]],
    bound:boundary('x=~','-\\frac12,4','\\frac12,-4','-1,4',
      [['少なくとも一方の因数が0です。それぞれの方程式を解きます。','2x+1=0\\qquad x-4=0'],
        ['一つ目の方程式の両辺から1を引き、正の2で割ります。','2x=-1']]),
    afterBoundary:[
      ['interval-sign-left','左端より左の $x=-1$ を代入した、左と右の因数の符号を選びましょう。','(\\text{左の符号},\\text{右の符号})=~',
        ['（負、負）','（正、負）','（負、正）'],'二つの因数それぞれに、同じ $x=-1$ を入れて0と比べます。',
        [['二つとも負なので、この区間で積は正です。']],undefined,
        [['二つの因数の符号は、どちらかが0になる境界を越えるまでは変わりません。'],
          ['左の因数と右の因数に、$x=-1$ を入れます。','2(-1)+1\\qquad -1-4']]],
      ['interval-sign-middle','二つの境界の間の $x=0$ を代入した、左と右の因数の符号を選びましょう。','(\\text{左の符号},\\text{右の符号})=~',
        ['（正、負）','（負、負）','（正、正）'],'一方の因数だけに $x$ を入れて終わらず、両方を0と比べます。',
        [['二つは異符号なので、この区間で積は負です。']],undefined,
        [['左の因数と右の因数に、$x=0$ を入れます。','2\\cdot0+1\\qquad 0-4']]],
      ['interval-sign-right','右端より右の $x=5$ を代入した、左と右の因数の符号を選びましょう。','(\\text{左の符号},\\text{右の符号})=~',
        ['（正、正）','（正、負）','（負、正）'],'二つの因数に同じ $x=5$ を入れ、0より大きいか確かめます。',
        [['二つとも正なので、この区間で積は正です。元の不等号には等号があり、積が0になる二つの端点も含めます。']],undefined,
        [['左の因数と右の因数に、$x=5$ を入れます。','2\\cdot5+1\\qquad 5-4']]],
    ]}),
  inequality({id:'27-3',label:'問27 (3)',given:'x^2+x-4>0',curve:[1,1,-4],sign:'outside',closed:false,
    roots:['\\frac{-1-\\sqrt{17}}2','\\frac{-1+\\sqrt{17}}2'],
    solution:'x<\\frac{-1-\\sqrt{17}}2\\text{ または }\\frac{-1+\\sqrt{17}}2<x',choices:['\\frac{-1-\\sqrt{17}}2<x<\\frac{-1+\\sqrt{17}}2','x\\le\\frac{-1-\\sqrt{17}}2\\text{ または }\\frac{-1+\\sqrt{17}}2\\le x'],
    lead:[['discriminant','対応する方程式の判別式を計算しましょう。','D=1^2-4\\cdot1\\cdot(-4)=~',numbers(17,-15,5),'定数項の負号を忘れないようにします。'],
      ['numerator-sign','一次係数は $b=1$ です。解の公式の分子に入れる、その反対の数を選びましょう。','-b=-(1)=~',
        numbers(-1,1,0),'解の公式の分子は $-b$ から始まります。']],
    bound:boundary('x=~','\\frac{-1\\pm\\sqrt{17}}2','\\frac{1\\pm\\sqrt{17}}2','-1\\pm\\sqrt{17}',
      [['$a=1$、$b=1$、$D=17$ を解の公式に当てはめます。','x=\\frac{-b\\pm\\sqrt D}{2a}']],
      [['分母の $2\\cdot1$ を2にします。符号を二通りに分けると、二つの境界が得られます。','x=\\frac{-1\\pm\\sqrt{17}}{2\\cdot1}']])}),
  inequality({id:'27-4',label:'問27 (4)',given:'2x^2-2x-3\\le0',curve:[2,-2,-3],sign:'inside',closed:true,
    solution:'\\frac{1-\\sqrt7}2\\le x\\le\\frac{1+\\sqrt7}2',choices:['\\frac{1-\\sqrt7}2<x<\\frac{1+\\sqrt7}2','x\\le\\frac{1-\\sqrt7}2\\text{ または }\\frac{1+\\sqrt7}2\\le x'],
    lead:[
      ['half-linear','短縮公式の $b\'$ は一次係数 $-2$ の半分です。値を求めましょう。',"b'=(-2)\\div2=~",
        numbers(-1,1,-2),'負の数を正の2で割ります。'],
      ['discriminant','短縮した公式で使う $E$ を求めましょう。','E=(-1)^2-2\\cdot(-3)=~',numbers(7,-5,13),'定数項と二次係数の積を引きます。',
      undefined,undefined,[['二次係数 $a=2$、一次係数の半分 $b\'=-1$、定数項 $c=-3$ を使います。',"E=(b')^2-ac"]]]],
    bound:boundary('x=~','\\frac{1\\pm\\sqrt7}2','\\frac{-1\\pm\\sqrt7}2','\\frac{1\\pm\\sqrt7}4',
      [['$a=2$、$b\'=-1$、$E=7$ を短縮公式に入れます。','x=\\frac{-b\'\\pm\\sqrt E}{a}']],
      [['一次係数の半分 $b\'=-1$ を符号ごと入れると、分子の $-(-1)$ は1になります。','x=\\frac{-(-1)\\pm\\sqrt7}{2}']])}),
  inequality({id:'27-5',label:'問27 (5)',given:'-x^2+6x-5>0',curve:[1,-6,5],sign:'inside',closed:false,labels:['1','5'],
    explicitEndpointSteps:true,
    solution:'1<x<5',choices:['1\\le x\\le5','x<1\\text{ または }5<x'],
    lead:[positiveA('x^2-6x+5~0','＜'),
      ['factor-sum','積が5で和が負になる組 $(-1,-5)$ を試します。和を求めましょう。','-1-5=~',
        numbers(-6,6,-5),'二数を足して、変形後の一次係数と比べます。'],
      ['factor','積が5、和が $-6$ になる因数を選びましょう。','x^2-6x+5=~',
      ['(x-1)(x-5)','(x+1)(x+5)','(x-2)(x-3)'].map(mathOption),'両方の定数の符号も確かめます。',
      [['元の不等式と同じ条件です。境界は左辺を一時的に0と置いて求めます。','(x-1)(x-5)<0']]]],
    bound:boundary('(x-1)(x-5)=0\\qquad x=~','1,5','-1,-5','2,3')}),
  inequality({id:'27-6',label:'問27 (6)',given:'-x^2-5x-3\\le0',curve:[1,5,3],sign:'outside',closed:true,
    roots:['\\frac{-5-\\sqrt{13}}2','\\frac{-5+\\sqrt{13}}2'],
    solution:'x\\le\\frac{-5-\\sqrt{13}}2\\text{ または }\\frac{-5+\\sqrt{13}}2\\le x',choices:['\\frac{-5-\\sqrt{13}}2\\le x\\le\\frac{-5+\\sqrt{13}}2','x<\\frac{-5-\\sqrt{13}}2\\text{ または }\\frac{-5+\\sqrt{13}}2<x'],
    lead:[positiveA('x^2+5x+3~0','≥'),
      ['discriminant-product','変形後は $a=1$、$b=5$、$c=3$ です。一次係数を二乗した後に引く積を計算しましょう。','4ac=4\\cdot1\\cdot3=~',
        numbers(12,25,-12),'ここで使うのは二次係数と定数項です。'],
      ['discriminant','一次係数の二乗から、確定した積を引きましょう。','D=5^2-12=~',numbers(13,37,-13),'後ろの積を二乗の値から引きます。']],
    bound:boundary('x=~','\\frac{-5\\pm\\sqrt{13}}2','\\frac{5\\pm\\sqrt{13}}2','-5\\pm\\sqrt{13}',
      [['両辺に $-1$ を掛けた後の式から得た $a=1$、$b=5$、$D=13$ を使います。','x=\\frac{-b\\pm\\sqrt D}{2a}']],
      [['変形後の係数を代入します。分子は $-b=-5$、分母の $2\\cdot1$ は2です。','x=\\frac{-5\\pm\\sqrt{13}}{2\\cdot1}']])}),
  inequality({id:'28-1',label:'問28 (1)',given:'x^2+10x+25\\ge0',curve:[1,10,25],sign:'all',closed:true,labels:['−5'],
    solution:'\\text{すべての実数}',choices:['x=-5','\\text{解なし}'],
    lead:[['square','一次係数を半分にし、平方の括弧に入る数を選びましょう。','(x+~)^2',['5','10','25'],'一次係数は括弧の中の数の2倍です。',
      undefined,undefined,[['括弧に足す数を $s$ とすると、展開の一次係数は $2s$、定数項は $s^2$ です。','(x+s)^2=x^2+2sx+s^2'],
        ['元の左辺の一次係数と定数項を、それぞれ等しくします。','2s=10\\qquad s^2=25']]]],
    bound:['boundary','放物線が軸に接する入力を求めましょう。','(x+5)^2=0\\qquad x=~',
      ['-5','5','0'].map(mathOption),'平方が0になるのは括弧の中が0のときです。',undefined,undefined,
      [['交差項の係数は $2\\cdot5$ です。左辺を一つの平方にまとめます。','x^2+10x+25=(x+5)^2']]]}),
  inequality({id:'28-2',label:'問28 (2)',given:'9x^2-12x+4\\le0',curve:[9,-12,4],sign:'single',closed:true,labels:['2/3'],
    solution:'x=\\frac23',choices:['\\text{解なし}','\\text{すべての実数}'],
    lead:[['square','平方の括弧で、定数2に付く符号を選びましょう。','(3x~2)^2',['−','＋','×'],
      '交差項が元の式の $-12x$ になるかを比べます。',undefined,undefined,
      [['括弧内の定数を $s$ とします。定数項が4なので、$s$ の候補は $2$ と $-2$ です。','(3x+s)^2=9x^2+2(3x)s+s^2'],
        ['二つの符号の候補を、元の一次項と比べます。','2(3x)(\\pm2)=\\pm12x']]]],
    bound:boundary('x=~','\\frac23','-\\frac23','\\frac32',
      [['左辺は平方で0以上です。0以下となるのは、平方が0のときだけです。','(3x-2)^2\\le0'],
        ['括弧を0と置き、両辺に2を足します。','(3x-2)^2=0\\qquad 3x-2=0\\qquad 3x=2']])}),
  inequality({id:'28-3',label:'問28 (3)',given:'x^2+6x>-9',curve:[1,6,9],sign:'outside',closed:false,labels:['−3'],
    solution:'x\\ne-3',choices:['x=-3','\\text{すべての実数}'],
    lead:[['move','右辺を0にする数を両辺に足します。その数を選びましょう。','x^2+6x+~>0',['9','−9','3'],'右辺を0にするには $-9$ を打ち消します。'],
      ['square','平方にまとめるため、括弧の中で $x$ に足す数を選びましょう。','x^2+6x+9=(x+~)^2',numbers(3,-3,9),
        '二乗したときの一次係数は、括弧で足す数の2倍です。',undefined,undefined,
        [['括弧に足す数を $s$ とすると、元の一次係数と定数項に次のように対応します。','2s=6\\qquad s^2=9']]]],
    bound:boundary('(x+3)^2=0\\qquad x=~','-3','3','0',
      [['$2\\cdot3=6$ が交差項の係数、$3^2=9$ が定数項です。そこで左辺を一つの平方にまとめます。','x^2+6x+9=(x+3)^2']])}),
  inequality({id:'28-4',label:'問28 (4)',given:'-x^2-4>4x',curve:[1,4,4],sign:'none',closed:false,labels:['−2'],
    solution:'\\text{解なし}',choices:['x=-2','\\text{すべての実数}'],
    lead:[['move','両辺から $4x$ を引きます。左辺の一次項の符号を選びましょう。','-x^2~4x-4>0',['−','＋','×'],'右辺の $4x$ を打ち消す操作を、左辺にも同じように行います。'],
      positiveA('x^2+4x+4~0','＜'),
      ['square','平方にまとめるため、括弧の中で $x$ に足す数を選びましょう。','x^2+4x+4=(x+~)^2',numbers(2,-2,4),
        '一次係数と定数項に合う数を確かめます。',undefined,undefined,
        [['括弧に足す数を $s$ とすると、展開の一次係数は $2s$、定数項は $s^2$ です。','2s=4\\qquad s^2=4']]]],
    bound:boundary('(x+2)^2=0\\qquad x=~','-2','2','0',
      [['$2\\cdot2=4$ が交差項の係数、$2^2=4$ が定数項です。そこで左辺を一つの平方にまとめます。','x^2+4x+4=(x+2)^2']])}),
  {...nonCrossing({id:'29-1',label:'問29 (1)',given:'x^2-x+1>0',curve:[1,-1,1],positive:true,closed:false,
    half:'-\\frac12',u2:'\\frac14',correction:'\\frac14',radicand:'\\frac34'}),
    alternate:[['判別式からも共有点がないと分かります。','D=(-1)^2-4\\cdot1\\cdot1=-3<0'],
      ['二次係数は正なので放物線全体が軸より上です。']]},
  nonCrossing({id:'29-2',label:'問29 (2)',given:'2x^2+x+1<0',curve:[2,1,1],positive:false,closed:false,
    half:'\\frac14',u2:'\\frac1{16}',correction:'\\frac18',correctionChoices:['\\frac1{16}','\\frac14'],radicand:'\\frac78'}),
  nonCrossing({id:'29-3',label:'問29 (3)',given:'4x^2+x\\ge-2',curve:[4,1,2],positive:true,closed:true,
    before:[['move','右辺を0にする数を両辺に足します。その数を選びましょう。','4x^2+x+~\\ge0',['2','−2','0'],'右辺の $-2$ と足して0になる数を考えます。']],
    half:'\\frac18',u2:'\\frac1{64}',correction:'\\frac1{16}',radicand:'\\frac{31}{16}'}),
  nonCrossing({id:'29-4',label:'問29 (4)',given:'-3x^2+2x\\ge1',curve:[3,-2,1],positive:false,closed:true,
    before:[['move','両辺から1を引き、左辺の定数の符号を選びましょう。','-3x^2+2x~1\\ge0',['−','＋','×'],'右辺の1を打ち消す操作を両辺にします。'],
      positiveA('3x^2-2x+1~0','≤')],
    half:'-\\frac13',u2:'\\frac19',correction:'\\frac13',radicand:'\\frac23'}),
  inequality({id:'30-1',label:'問30 (1)',given:'x^2+2x>0',curve:[1,2,0],sign:'outside',closed:false,labels:['−2','0'],
    solution:'x<-2\\text{ または }0<x',choices:['-2<x<0','x\\le-2\\text{ または }0\\le x'],
    lead:[['factor','二項に共通する因数をくくりましょう。','~(x+2)>0',['x','2','x²'],'二次項と一次項の両方を割って、括弧の中に何が残るか比べます。',
      undefined,undefined,[['二項を掛け算で表し、両方に現れる因数を探します。','x^2=x\\cdot x\\qquad 2x=x\\cdot2']]]],
    bound:boundary('x=~','-2,0','0,2','-2,2',
      [['積が0のときは、二つの因数の少なくとも一方が0です。','x(x+2)=0\\qquad x=0\\qquad x+2=0']])}),
  inequality({id:'30-2',label:'問30 (2)',given:'x^2-4x-2\\le0',curve:[1,-4,-2],sign:'inside',closed:true,
    roots:['2-\\sqrt6','2+\\sqrt6'],
    solution:'2-\\sqrt6\\le x\\le2+\\sqrt6',choices:['2-\\sqrt6<x<2+\\sqrt6','x\\le2-\\sqrt6\\text{ または }2+\\sqrt6\\le x'],
    lead:[
      ['radicand','短縮した公式の根号の中を求めましょう。','E=(-2)^2-1\\cdot(-2)=~',['6','2','−6'],
        '$4$ から負の数を引きます。',undefined,undefined,
        [['$b\'$ は一次係数 $-4$ の半分なので $b\'=-2$ です。','E=(b\')^2-ac']]],
      ['negative-half','根の公式の分子に入る $-b\'$ を求めましょう。',"-b'=-(-2)=~",
        numbers(2,-2,4),'$b\'$ を符号ごと入れてから、反対の数にします。']],
    bound:boundary('x=~','2\\pm\\sqrt6','-2\\pm\\sqrt6','2\\pm\\sqrt2',
      [['$a=1$、$b\'=-2$、$E=6$ を短縮公式に入れます。','x=\\frac{-b\'\\pm\\sqrt E}{a}']],
      [['前の段で求めた $-b\'=2$ を使います。分母は1なので、分子の値がそのまま二つの境界になります。','x=\\frac{-(-2)\\pm\\sqrt6}{1}']])}),
  inequality({id:'30-3',label:'問30 (3)',given:'4x-x^2\\ge4',curve:[1,-4,4],sign:'single',closed:true,labels:['2'],
    solution:'x=2',choices:['\\text{すべての実数}','\\text{解なし}'],
    lead:[['move','両辺から4を引きます。左辺の定数項を符号ごと選びましょう。','-x^2+4x~\\ge0',['−4','4','0'],'右辺を0にします。'],
      positiveA('x^2-4x+4~0','≤'),
      ['square','平方にまとめます。交差項が元の一次項に一致するよう、括弧内の符号を選びましょう。','x^2-4x+4=(x~2)^2',['−','＋','×'],
        '交差項の係数は、括弧内の定数の2倍です。',undefined,undefined,
        [['括弧内の定数を $s$ とします。定数項を4に保ちながら、一次係数にも合う符号を調べます。','(x+s)^2=x^2+2sx+s^2'],
          ['二つの条件を満たす定数を入れます。','2s=-4\\qquad s^2=4']]]],
    bound:boundary('(x-2)^2=0\\qquad x=~','2','-2','4',
      [['$2\\cdot(-2)=-4$ が交差項の係数、$(-2)^2=4$ が定数項です。そこで左辺を一つの平方にまとめます。','x^2-4x+4=(x-2)^2']])}),
  inequality({id:'30-4',label:'問30 (4)',given:'4x^2-12x+9>0',curve:[4,-12,9],sign:'outside',closed:false,labels:['3/2'],
    solution:'x\\ne\\frac32',choices:['x=\\frac32','\\text{すべての実数}'],
    lead:[['square','平方を展開したときに交差項が $-12x$ になるように、括弧の符号を選びましょう。','(2x~3)^2',['−','＋','×'],
      '交差項の係数は $2\\cdot2$ と括弧内の定数の積です。',undefined,undefined,
      [['括弧内の定数を $s$ とした平方 $(2x+s)^2$ を考えます。交差項の形は次のとおりです。','2(2x)s']]]],
    bound:boundary('x=~','\\frac32','-\\frac32','\\frac23',
      [['符号を決めたあとの交差項です。','2(2x)(-3)=-12x'],
        ['接点の入力を求めるため、括弧を0にして両辺に3を足します。','(2x-3)^2=0\\qquad 2x-3=0\\qquad 2x=3']])}),
  inequality({id:'30-5',label:'問30 (5)',given:'-x^2-x-4<0',curve:[1,1,4],sign:'all',closed:false,
    solution:'\\text{すべての実数}',choices:['\\text{解なし}','x>0'],
    lead:[positiveA('x^2+x+4~0','＞'),['discriminant','判別式を計算しましょう。','D=1^2-4\\cdot1\\cdot4=~',['−15','15','−16'],
      '一次係数の二乗は1です。']],
    bound:['boundary','この判別式から、共有点の個数を選びましょう。',undefined,['0','1','2'],'負の数の実数平方根はありません。',
      [['二次係数は $a=1>0$ なので上に開きます。軸との共有点が0個なら、放物線全体が軸より上にあります。']]]}),
  inequality({id:'30-6',label:'問30 (6)',given:'x^2+2x+3\\le0',curve:[1,2,3],sign:'none',closed:true,
    solution:'\\text{解なし}',choices:['\\text{すべての実数}','x=0'],
    figureAfter:'check-at-zero',
    lead:[['discriminant','判別式を計算しましょう。','D=2^2-4\\cdot1\\cdot3=~',['−8','8','−12'],'$4$ から二次係数と定数の積の4倍を引きます。']],
    bound:['boundary','この判別式から、共有点の個数を選びましょう。',undefined,['0','1','2'],'負の数の実数平方根はありません。',
      [['直前に求めた判別式の符号を、実数解の個数に結び付けます。']]],
    afterBoundary:[
      ['check-at-zero','軸と交わらないことを確かめたので、左辺がどちら側にあるかを $x=0$ で調べましょう。','0^2+2\\cdot0+3=~',
        numbers(3,0,-3),'$x$ に0を代入すると、二次項と一次項はいずれも0になります。',
        [['この入力で左辺は正です。軸との共有点がなく、放物線は連続なので、別の入力でも左辺は負や0になりません。']]],
    ]}),
  {unit:2,id:'qf3-31',label:'問31',title:'不等式がすべての実数で成り立つ条件',
    question:'解がすべての実数になるような定数 $k$ の範囲を求めましょう。',given:'-2x^2+kx-k<0',
    result:'範囲は $0<k<8$。端では放物線が $x$ 軸に接し、厳密な不等号を満たさない入力があります。',
    figures:[{after:'parameter',a:2,b:-4,c:4,description:'変形後の左辺 2x²−kx+k に k=4 を入れた y=2x²−4x+4 の図です。放物線全体がx軸より上にあります。'}],
    steps:[
      positiveA('2x^2-kx+k~0','＞'),
      ['discriminant','判別式を $k$ の式として整理し、$k$ の係数を選びましょう。','D=(-k)^2-4\\cdot2\\cdot k=k^2+(~)k',['−8','8','−4'],'最後の積の符号は負です。',
        undefined,undefined,[['変形後の左辺では、$x^2$ の係数が $a=2$、$x$ の係数が $b=-k$、定数項が $c=k$ です。','D=b^2-4ac']]],
      ['sign','二次係数が正なので、全実数で正になるには放物線の一番低い所が軸より上にあります。判別式の条件を選びましょう。','D~0',
        ['＜','≤','＞'],'軸に接すると、関数値が0になり厳密不等号が成り立ちません。'],
      ['parameter-factor','判別式を因数分解します。二つの項に共通して掛かっている因数を選びましょう。','k^2-8k=~(k-8)',
        ['k','8','k²'],'二項を掛け算に戻すと、両方に同じ文字が現れます。',undefined,undefined,
        [['元の $x$ の不等式がすべての実数で成り立つために得た、定数についての不等式です。','D<0\\qquad k^2-8k<0']]],
      ['parameter-middle-sign','境界の間の $k=4$ を使い、二つの因数の積の符号を選びましょう。','4(4-8)~0',
        ['＜','＞','＝'],'一つ目の因数は正です。二つ目の因数を0と比べます。',undefined,undefined,
        [['積が0になる値で、$k$ の数直線を三つに分けます。','k(k-8)=0\\qquad k=0,8']]],
      ['parameter','三つの区間を比べ、判別式が負になる $k$ の範囲を求めましょう。',undefined,
        ['0<k<8','0\\le k\\le8','k<0\\text{ または }8<k'].map(mathOption),'二つの因数の符号が異なるのは、境界の間です。',
        [['$k=0$ または $k=8$ では判別式が0です。元の放物線は軸に接して左辺が0となる入力があるので、厳密な負の条件を満たしません。']],
        undefined,[['外側の区間も調べます。$k=0,8$ を越えない間はどちらの因数も符号を変えません。','(-1)(-1-8)>0\\qquad 9(9-8)>0']]],
    ]},
  {unit:2,id:'qf3-32-1',label:'問32 (1)',title:'二つの解の共通部分を探す',
    question:'次の連立不等式を解きましょう。',given:'\\begin{cases}5x^2-x>0\\\\4x^2+3x-1<0\\end{cases}',
    result:'共通する範囲は $-1<x<0$ または $\\frac15<x<\\frac14$ です。',
    figures:[{after:'second-range',a:1,b:0,c:0,description:'1行目が前の不等式、2行目が後ろの不等式。白丸は含まない端点です。',
      bands:[[[null,0,false,false],[1/5,null,false,false]],[[-1,1/4,false,false]]],common:[[-1,0,false,false],[1/5,1/4,false,false]],
      solutionAfter:'combine',solution:'共通範囲は −1 より大きく0より小さい部分と、1/5より大きく1/4より小さい部分です。'}],
    steps:[
      ['first-factor','まず前の不等式です。$5x^2-x$ に共通する因数を選びましょう。','~(5x-1)>0',['x','5','x²'],'二つの項に掛かっている文字を見つけます。'],
      ['first-range','前の不等式の左辺が正になる範囲を選びましょう。',undefined,
        ['x<0\\text{ または }\\frac15<x','0<x<\\frac15','x\\le0\\text{ または }\\frac15\\le x'].map(mathOption),'積の符号が正なので二つの因数は同符号です。',undefined,undefined,
        [['因数 $x$ は $x=0$、因数 $5x-1$ は $x=\\frac15$ で0です。積が正になるには、二つの因数が同じ符号である必要があります。等号は含みません。']]],
      ['second-trial-first','候補 $p=-1$、$q=1$ の交差項の係数を計算しましょう。','4\\cdot1-1=~',
        numbers(3,-3,4),'右の定数を4倍してから、左の定数を足します。',undefined,undefined,
        [['後ろの左辺を $(4x+p)(x+q)$ と置きます。定数項に合う条件は $pq=-1$、一次係数に合う条件は $4q+p=3$ です。']]],
      ['second-trial-second','積が同じになる候補 $p=1$、$q=-1$ の交差項の係数を計算しましょう。','4(-1)+1=~',
        numbers(-3,3,-5),'負の $q$ を使って交差する二つの積を足します。'],
      ['second-factor','定数項と一次係数が一致する組を使い、後ろの不等式の左辺を因数分解しましょう。','4x^2+3x-1=~',
        ['(x+1)(4x-1)','(x-1)(4x+1)','(2x+1)(2x-1)'].map(mathOption),'交差項の係数が3になるかも確かめてください。'],
      ['second-range','後ろの不等式の解の範囲を選びましょう。',undefined,
        ['-1<x<\\frac14','x<-1\\text{ または }x>\\frac14','-1\\le x\\le\\frac14'].map(mathOption),'積が負になるのは境界の間です。',undefined,undefined,
        [['後ろの不等式を因数分解した形です。','(x+1)(4x-1)<0'],
          ['因数 $x+1$ は $x=-1$、因数 $4x-1$ は $x=\\frac14$ で0です。積が負になるには、二つの因数が異符号でなければなりません。等号は含みません。']]],
      ['combine','数直線の両方の行に含まれる範囲を選びましょう。',undefined,
        ['-1<x<0\\text{ または }\\frac15<x<\\frac14','-1<x<\\frac14','-1<x<0\\text{ または }x>\\frac15'].map(mathOption),
        'どちらか一つの行だけにある部分を除き、両方に同時に入る場所を探します。'],
    ]},
  {unit:2,id:'qf3-32-2',label:'問32 (2)',title:'三つ並んだ式を二つの条件に直す',
    question:'次の不等式を解きましょう。',given:'5x^2-6\\le x^2+8x-1<-x^2+20x-1',
    result:'両方を同時に満たす範囲は $0<x\\le\\frac52$ です。',
    figures:[{after:'second-range',a:1,b:0,c:0,description:'1行目の両端は黒丸、2行目の両端は白丸です。二つの範囲を別々に示します。',
      bands:[[[-1/2,5/2,true,true]],[[0,6,false,false]]],common:[[0,5/2,false,true]],
      solutionAfter:'combine',solution:'0は含まれず、5/2は両方の条件を満たします。'}],
    steps:[
      ['split','三つの式が不等号でつながるとき、左と中央、中央と右の比較をどう扱いますか。',undefined,
        ['両方を同時に満たす','どちらか一方でよい','左と右の比較だけでよい'],'中央の式が左右それぞれと比較されています。',
        [['左と中央の比較','5x^2-6\\le x^2+8x-1'],['中央と右の比較','x^2+8x-1<-x^2+20x-1']]],
      ['first-constant','左と中央の比較で、移項したあとの左辺の定数を求めましょう。','4x^2-8x+(~)\\le0',
        numbers(-5,-7,5),'括弧を外したあとの定数は $-6$ と $1$ です。',undefined,undefined,
        [['左と中央の比較では、両辺から中央の式全体を引きます。','5x^2-6-(x^2+8x-1)\\le0'],
          ['括弧の前の負号を、中の各項に掛けます。','5x^2-6-x^2-8x+1\\le0']]],
      ['first-trial-first','積が $-5$ になる候補 $p=1$、$q=-5$ の交差項の係数を計算しましょう。','2(-5)+2=~',
        numbers(-8,8,-12),'二つの括弧の定数をそれぞれ2倍してから足します。',undefined,undefined,
        [['左辺を $(2x+p)(2x+q)$ と置くと、定数項は $pq$、一次係数は $2q+2p$ です。']]],
      ['first-trial-second','積が同じになる候補 $p=-1$、$q=5$ の交差項の係数を計算しましょう。','2\\cdot5-2=~',
        numbers(8,-8,12),'二つの交差項を足した値を元の一次係数と比べます。'],
      ['first-factor','元の一次係数に一致した組で、左と中央の比較の左辺を因数分解しましょう。','4x^2-8x-5=~',
        ['(2x+1)(2x-5)','(2x-1)(2x+5)','(4x+1)(x-5)'].map(mathOption),'展開して、一次係数も一致するものを選びます。',
        undefined,undefined,[['定数を整理した左と中央の比較です。','4x^2-8x-5\\le0']]],
      ['first-range','左と中央の比較を満たす範囲を選びましょう。',undefined,
        ['-\\frac12\\le x\\le\\frac52','-\\frac12<x<\\frac52','0<x<6'].map(mathOption),'二つの因数は境界の間で異符号になり、その積は負です。この比較は等号を含むので両端も確かめます。',undefined,undefined,
        [['因数 $2x+1$ は $x=-\\frac12$、因数 $2x-5$ は $x=\\frac52$ で0です。積が負になるのは、二つの因数が異符号になる区間です。等号があるので積が0になる両端も含めます。']]],
      ['second-scale','中央と右の比較の両辺を正の2で割ります。不等号を選びましょう。','x^2-6x~0',['＜','＞','≤'],
        '同じ正の数で割ると向きは保たれます。元の不等号に等号が付いているかも確認しましょう。',
        undefined,undefined,[['中央と右の比較では、両辺から右の式全体を引きます。','x^2+8x-1-(-x^2+20x-1)<0'],
          ['括弧内のすべての符号を反転させてから同類項をまとめます。','x^2+8x-1+x^2-20x+1<0'],
          ['正の2で割る直前の不等式です。','2x^2-12x<0']]],
      ['second-factor','正の2で割ったあと、左辺の共通因数を選びましょう。','~(x-6)<0',['x','2','6'],'二つの項に掛かる共通の文字を選びます。'],
      ['second-range','中央と右の比較を満たす範囲を選びましょう。',undefined,
        ['0<x<6','0\\le x\\le6','x<0\\text{ または }6<x'].map(mathOption),'異符号になる境界の間を選び、等号は含めません。',undefined,undefined,
        [['因数 $x$ は $x=0$、因数 $x-6$ は $x=6$ で0です。積が負になるには二つの因数が異符号であることが必要です。等号は含みません。']]],
      ['combine','2行の共通範囲を選びましょう。',undefined,
        ['0<x\\le\\frac52','0\\le x\\le\\frac52','0<x<\\frac52'].map(mathOption),'0と右側の境界を、それぞれ二つの条件に戻して確認します。'],
    ]},
]
