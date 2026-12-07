import { discriminantSignGuide, mathOption, numbers } from './quadraticEquationCore'
import type { EquationFigure, EquationProblem, EquationStep } from './quadraticEquationsProblems'

type Curve = readonly [number, number, number]
type Inequality = {
  id: string; label: string; given: string; curve: Curve; sign: NonNullable<EquationFigure['sign']>
  closed: boolean; solution: string; choices: readonly [string, string]; bound: EquationStep; lead?: readonly EquationStep[]
  labels?: readonly string[]; unit?: 2 | 3
  roots?: readonly [string, string]
  explicitEndpointSteps?: boolean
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
    figures:[{after:s.bound[0],description:curveLabel+shape,a,b,c,sign:s.sign,closed:s.closed,labels:s.labels,
      solutionAfter:'interval',solution:d === 0 ? '接点で左辺が0になります。接点の左右では左辺が正です。' : explanation}],
    steps:[...(s.lead ?? []),bound,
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
  distractors: readonly [number, number], discriminantHint: string): EquationProblem {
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
      ['discriminant','一次係数の二乗の値から $4ac$ の値を引きましょう。',
        'D=b^2-4ac=('+b+')^2-4\\cdot('+a+')\\cdot('+c+')='+difference+'=~',
        numbers(d,...distractors),discriminantHint,undefined,
        undefined,
        [['横軸上の条件を入れた方程式の二次係数は $a='+a+'$、一次係数は $b='+b+'$、定数項は $c='+c+'$ です。']]],
      ['count','異なる実数解の個数は、異なる共有点の個数に対応します。共有点の個数を選びましょう。',undefined,[n,...['0','1','2'].filter(x=>x!==n)],
        '求めた判別式の符号を、根の個数と共有点の対応に当てはめましょう。',undefined,undefined,[[discriminantSignGuide]]],
    ]}
}

const boundary = (expression: string, correct: string, wrongA: string, wrongB: string,
  before?: EquationStep[7]): EquationStep =>
  ['boundary','境界では左辺が0です。対応する2次方程式を解き、境界の入力を選びましょう。',expression,
    [correct,wrongA,wrongB].map(mathOption),'方程式の根は解の範囲を区切る入力です。元の不等式がその点を含むかは、このあと考えます。',undefined,undefined,before]

const positiveA = (expression: string, sign: '＜' | '≥' | '≤' | '＞'): EquationStep => {
  const other={'＜':'＞','＞':'＜','≥':'≤','≤':'≥'}[sign]
  return ['normalize','両辺に $-1$ を掛け、二次の係数を正にします。不等号を選びましょう。',expression,
    [sign,other,sign==='≥'||sign==='≤'?'＞':'≥'],'負の数を掛けると不等号の向きは反対になります。等号を含むかは変わりません。']
}

function nonCrossing(s: {
  id: string; label: string; given: string; curve: Curve; positive: boolean; closed: boolean;
  before?: readonly EquationStep[]; square: string; radicand: string; half: string; u2: string;
}): EquationProblem {
  const positive = s.positive
  const [a,b,c]=s.curve
  const linear = (b<0?'-':'+')+'\\frac{'+Math.abs(b)+'}{'+a+'}x'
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
      ['height','平方を作ると増える $u^2$ を引いて、元の定数を保ちます。平方の外に残る定数を選びましょう。',
        s.square+'=~',[mathOption(s.radicand),mathOption('-('+s.radicand+')'),'0'],
        '二次の係数が外にあるときは、補正にもその係数を掛けます。',[['平方完成した形','y='+vertexForm+'+'+s.radicand]],
        undefined,[['頂点の高さを $h$ とします。元の定数項から、外の係数を掛けた補正を引きます。',
          'h='+c+'-'+(a===1 ? '' : a+'\\cdot')+'\\bigl('+s.u2+'\\bigr)']]]],
    bound:['boundary','平方の項は0以上です。頂点の高さを使って、$x$ 軸と共有点があるかを選びましょう。',undefined,
      ['共有点はない','1点で接する','2点で交わる'],'頂点の高さが正で、二次の係数も正です。'],
  })
}

export const quadraticIntersectionProblems = [
  crossings('26-1','問26 (1)','y=2x^2-3x-1',[2,-3,-1],[1,-17],
    '一次係数 $-3$ は括弧でくくって二乗し、定数項は負号を含めて $-1$ と読みます。'),
  crossings('26-2','問26 (2)','y=-4x^2+4x-1',[-4,4,-1],[4,-4],
    '二次係数と定数項を掛けるとき、負の数どうしの積の符号を確かめます。'),
  crossings('26-3','問26 (3)','y=3x^2+x+1',[3,1,1],[-12,13],
    '一次項の $x$ は $1x$ と読めます。省略された係数も二乗してから積を引きます。'),
]

export const quadraticInequalityProblems: EquationProblem[] = [
  inequality({id:'27-1',label:'問27 (1)',given:'x^2-5x+6\\le0',curve:[1,-5,6],sign:'inside',closed:true,labels:['2','3'],
    solution:'2\\le x\\le3',choices:['2<x<3','x\\le2\\text{ または }3\\le x'],
    lead:[['factor','定数項6は二つの数の積、一次係数 $-5$ は二つの数の和です。因数分解を選びましょう。',undefined,
      ['(x-2)(x-3)','(x+2)(x+3)','(x-1)(x-6)'].map(mathOption),'定数の積に加え、交差項の和も確かめます。']],
    bound:boundary('x=~','2,3','-2,-3','1,6',
      [['選んだ因数を元の左辺と結びます。', 'x^2-5x+6=(x-2)(x-3)'],
        ['積が0になるには、次の二つの方程式のうち少なくとも一方が成り立ちます。', '(x-2)(x-3)=0\\qquad x-2=0\\qquad x-3=0']])}),
  inequality({id:'27-2',label:'問27 (2)',given:'2x^2-7x-4\\ge0',curve:[2,-7,-4],sign:'outside',closed:true,labels:['−1/2','4'],
    solution:'x\\le-\\frac12\\text{ または }4\\le x',choices:['-\\frac12\\le x\\le4','x<-\\frac12\\text{ または }4<x'],
    lead:[['factor','交差項が $-7x$ になる組を選びましょう。',undefined,
      ['(2x+1)(x-4)','(2x-1)(x+4)','(2x+4)(x-1)'].map(mathOption),'交差項の和と定数の積を両方確かめます。',
      [['選んだ掛け算が元の式に合うかを確かめます。','(2x)(-4)+1\\cdot x=-7x\\qquad 1\\cdot(-4)=-4']],
      undefined,[['括弧を $(2x+p)(x+q)$ と置きます。$p,q$ は各括弧の定数で、交差項は $2xq+px$、定数項は $pq$ です。']]],
      ['zero-product','左辺の積が0になるには、二つの因数はどうなりますか。',undefined,
        ['少なくとも一方が0','両方が同時に0','どちらも0にならない'],'片方だけを0として、積を確かめましょう。',
        undefined,undefined,[['境界の方程式を作ります。','(2x+1)(x-4)=0']]]],
    bound:boundary('x=~','-\\frac12,4','\\frac12,-4','-1,4',
      [['少なくとも一方の因数が0です。それぞれの方程式を解きます。','2x+1=0\\qquad x-4=0']])}),
  inequality({id:'27-3',label:'問27 (3)',given:'x^2+x-4>0',curve:[1,1,-4],sign:'outside',closed:false,
    roots:['\\frac{-1-\\sqrt{17}}2','\\frac{-1+\\sqrt{17}}2'],
    solution:'x<\\frac{-1-\\sqrt{17}}2\\text{ または }\\frac{-1+\\sqrt{17}}2<x',choices:['\\frac{-1-\\sqrt{17}}2<x<\\frac{-1+\\sqrt{17}}2','x\\le\\frac{-1-\\sqrt{17}}2\\text{ または }\\frac{-1+\\sqrt{17}}2\\le x'],
    lead:[['discriminant','対応する方程式の判別式を計算しましょう。','D=1^2-4\\cdot1\\cdot(-4)=~',numbers(17,-15,5),'定数項の負号を忘れないようにします。']],
    bound:boundary('x=~','\\frac{-1\\pm\\sqrt{17}}2','\\frac{1\\pm\\sqrt{17}}2','-1\\pm\\sqrt{17}',
      [['$a=1, b=1, D=17$ を解の公式に当てはめます。','x=\\frac{-b\\pm\\sqrt D}{2a}=\\frac{-1\\pm\\sqrt{17}}{2\\cdot1}']])}),
  inequality({id:'27-4',label:'問27 (4)',given:'2x^2-2x-3\\le0',curve:[2,-2,-3],sign:'inside',closed:true,
    solution:'\\frac{1-\\sqrt7}2\\le x\\le\\frac{1+\\sqrt7}2',choices:['\\frac{1-\\sqrt7}2<x<\\frac{1+\\sqrt7}2','x\\le\\frac{1-\\sqrt7}2\\text{ または }\\frac{1+\\sqrt7}2\\le x'],
    lead:[['discriminant','短縮した公式で使う $E$ を求めましょう。','E=(-1)^2-2\\cdot(-3)=~',numbers(7,-5,13),'定数項と二次係数の積を引きます。',
      undefined,undefined,[['二次係数 $a=2$、一次係数の半分 $b\'=-1$、定数項 $c=-3$ を使います。',"E=(b')^2-ac"]]]],
    bound:boundary('x=~','\\frac{1\\pm\\sqrt7}2','\\frac{-1\\pm\\sqrt7}2','\\frac{1\\pm\\sqrt7}4',
      [['$a=2, b\'=-1, E=7$ を短縮公式に入れます。','x=\\frac{-b\'\\pm\\sqrt E}{a}=\\frac{-(-1)\\pm\\sqrt7}{2}']])}),
  inequality({id:'27-5',label:'問27 (5)',given:'-x^2+6x-5>0',curve:[1,-6,5],sign:'inside',closed:false,labels:['1','5'],
    explicitEndpointSteps:true,
    solution:'1<x<5',choices:['1\\le x\\le5','x<1\\text{ または }5<x'],
    lead:[positiveA('x^2-6x+5~0','＜'),['factor','積が5、和が $-6$ になる因数を選びましょう。',undefined,
      ['(x-1)(x-5)','(x+1)(x+5)','(x-2)(x-3)'].map(mathOption),'両方の定数の符号も確かめます。',
      [['元の不等式と同じ条件です。境界は左辺を一時的に0と置いて求めます。','(x-1)(x-5)<0']]]],
    bound:boundary('(x-1)(x-5)=0\\;\\Longrightarrow\\;x=~','1,5','-1,-5','2,3')}),
  inequality({id:'27-6',label:'問27 (6)',given:'-x^2-5x-3\\le0',curve:[1,5,3],sign:'outside',closed:true,
    roots:['\\frac{-5-\\sqrt{13}}2','\\frac{-5+\\sqrt{13}}2'],
    solution:'x\\le\\frac{-5-\\sqrt{13}}2\\text{ または }\\frac{-5+\\sqrt{13}}2\\le x',choices:['\\frac{-5-\\sqrt{13}}2\\le x\\le\\frac{-5+\\sqrt{13}}2','x<\\frac{-5-\\sqrt{13}}2\\text{ または }\\frac{-5+\\sqrt{13}}2<x'],
    lead:[positiveA('x^2+5x+3~0','≥'),['discriminant','対応する方程式の判別式を計算しましょう。','D=5^2-4\\cdot1\\cdot3=~',numbers(13,37,-13),'後ろの積を二乗の値から引きます。']],
    bound:boundary('x=~','\\frac{-5\\pm\\sqrt{13}}2','\\frac{5\\pm\\sqrt{13}}2','-5\\pm\\sqrt{13}',
      [['両辺に $-1$ を掛けた後の式から得た $a=1, b=5, D=13$ を使います。','x=\\frac{-b\\pm\\sqrt D}{2a}=\\frac{-5\\pm\\sqrt{13}}{2\\cdot1}']])}),
  inequality({id:'28-1',label:'問28 (1)',given:'x^2+10x+25\\ge0',curve:[1,10,25],sign:'all',closed:true,labels:['−5'],
    solution:'\\text{すべての実数}',choices:['x=-5','\\text{解なし}'],
    lead:[['square','一次係数を半分にし、平方の括弧に入る数を選びましょう。','(x+~)^2',['5','10','25'],'一次係数は括弧の中の数の2倍です。',
      undefined,undefined,[['括弧に足す数を $s$ とすると、一次項は $2sx$ です。','(x+s)^2=x^2+2sx+s^2']]]],
    bound:['boundary','放物線が軸に接する入力を求めましょう。','(x+5)^2=0\\;\\Longrightarrow\\;x=~',
      ['-5','5','0'].map(mathOption),'平方が0になるのは括弧の中が0のときです。',undefined,undefined,
      [['交差項の係数は $2\\cdot5$ です。左辺を一つの平方にまとめます。','x^2+10x+25=(x+5)^2']]]}),
  inequality({id:'28-2',label:'問28 (2)',given:'9x^2-12x+4\\le0',curve:[9,-12,4],sign:'single',closed:true,labels:['2/3'],
    solution:'x=\\frac23',choices:['\\text{解なし}','\\text{すべての実数}'],
    lead:[['square','平方の先頭は $3x$。交差項が $-12x$ になる符号を選びましょう。','(3x~2)^2',['−','＋','×'],'$2\\cdot3x$ に括弧内の定数を掛けます。']],
    bound:boundary('x=~','\\frac23','-\\frac23','\\frac32',
      [['括弧を0と置き、両辺に2を足します。','(3x-2)^2=0\\qquad 3x-2=0\\qquad 3x=2']])}),
  inequality({id:'28-3',label:'問28 (3)',given:'x^2+6x>-9',curve:[1,6,9],sign:'outside',closed:false,labels:['−3'],
    solution:'x\\ne-3',choices:['x=-3','\\text{すべての実数}'],
    lead:[['move','右辺を0にする数を両辺に足します。その数を選びましょう。','x^2+6x+~>0',['9','−9','3'],'右辺を0にするには $-9$ を打ち消します。']],
    bound:boundary('(x+3)^2=0\\;\\Longrightarrow\\;x=~','-3','3','0',
      [['$2\\cdot3=6$ が交差項の係数、$3^2=9$ が定数項です。そこで左辺を一つの平方にまとめます。','x^2+6x+9=(x+3)^2']])}),
  inequality({id:'28-4',label:'問28 (4)',given:'-x^2-4>4x',curve:[1,4,4],sign:'none',closed:false,labels:['−2'],
    solution:'\\text{解なし}',choices:['x=-2','\\text{すべての実数}'],
    lead:[['move','両辺から $4x$ を引きます。左辺の一次項の符号を選びましょう。','-x^2~4x-4>0',['−','＋','×'],'左辺に $-4x$ が加わります。'],
      positiveA('x^2+4x+4~0','＜')],
    bound:boundary('(x+2)^2=0\\;\\Longrightarrow\\;x=~','-2','2','0',
      [['$2\\cdot2=4$ が交差項の係数、$2^2=4$ が定数項です。そこで左辺を一つの平方にまとめます。','x^2+4x+4=(x+2)^2']])}),
  {...nonCrossing({id:'29-1',label:'問29 (1)',given:'x^2-x+1>0',curve:[1,-1,1],positive:true,closed:false,
    half:'-\\frac12',u2:'\\frac14',square:'x^2-x+1-(x-\\frac12)^2',radicand:'\\frac34'}),
    alternate:[['判別式からも共有点がないと分かります。','D=(-1)^2-4\\cdot1\\cdot1=-3<0'],
      ['二次係数は正なので放物線全体が軸より上です。']]},
  nonCrossing({id:'29-2',label:'問29 (2)',given:'2x^2+x+1<0',curve:[2,1,1],positive:false,closed:false,
    half:'\\frac14',u2:'\\frac1{16}',square:'2x^2+x+1-2(x+\\frac14)^2',radicand:'\\frac78'}),
  nonCrossing({id:'29-3',label:'問29 (3)',given:'4x^2+x\\ge-2',curve:[4,1,2],positive:true,closed:true,
    before:[['move','右辺を0にする数を両辺に足します。その数を選びましょう。','4x^2+x+~\\ge0',['2','−2','0'],'右辺の $-2$ と足して0になる数を考えます。']],
    half:'\\frac18',u2:'\\frac1{64}',square:'4x^2+x+2-4(x+\\frac18)^2',radicand:'\\frac{31}{16}'}),
  nonCrossing({id:'29-4',label:'問29 (4)',given:'-3x^2+2x\\ge1',curve:[3,-2,1],positive:false,closed:true,
    before:[['move','両辺から1を引き、左辺の定数の符号を選びましょう。','-3x^2+2x~1\\ge0',['−','＋','×'],'右辺の1を打ち消す操作を両辺にします。'],
      positiveA('3x^2-2x+1~0','≤')],
    half:'-\\frac13',u2:'\\frac19',square:'3x^2-2x+1-3(x-\\frac13)^2',radicand:'\\frac23'}),
  inequality({id:'30-1',label:'問30 (1)',given:'x^2+2x>0',curve:[1,2,0],sign:'outside',closed:false,labels:['−2','0'],
    solution:'x<-2\\text{ または }0<x',choices:['-2<x<0','x\\le-2\\text{ または }0\\le x'],
    lead:[['factor','二項に共通する因数をくくりましょう。','~(x+2)>0',['x','2','x²'],'二次項と一次項の両方を割って、括弧の中に何が残るか比べます。']],
    bound:boundary('x(x+2)=0\\;\\Longrightarrow\\;x=~','-2,0','0,2','-2,2')}),
  inequality({id:'30-2',label:'問30 (2)',given:'x^2-4x-2\\le0',curve:[1,-4,-2],sign:'inside',closed:true,
    roots:['2-\\sqrt6','2+\\sqrt6'],
    solution:'2-\\sqrt6\\le x\\le2+\\sqrt6',choices:['2-\\sqrt6<x<2+\\sqrt6','x\\le2-\\sqrt6\\text{ または }2+\\sqrt6\\le x'],
    lead:[['radicand','短縮した公式で $b\'=-2$ とし、根号の中を求めましょう。','E=(-2)^2-1\\cdot(-2)=~',['6','2','−6'],
      '$4$ から負の数を引きます。']],
    bound:boundary('x=~','2\\pm\\sqrt6','-2\\pm\\sqrt6','2\\pm\\sqrt2',
      [['$a=1, b\'=-2, E=6$ を短縮公式に入れます。','x=\\frac{-b\'\\pm\\sqrt E}{a}=\\frac{-(-2)\\pm\\sqrt6}{1}']])}),
  inequality({id:'30-3',label:'問30 (3)',given:'4x-x^2\\ge4',curve:[1,-4,4],sign:'single',closed:true,labels:['2'],
    solution:'x=2',choices:['\\text{すべての実数}','\\text{解なし}'],
    lead:[['move','両辺から4を引きます。左辺の定数を選びましょう。','-x^2+4x+(~)\\ge0',['−4','4','0'],'右辺を0にします。'],
      positiveA('x^2-4x+4~0','≤')],
    bound:boundary('(x-2)^2=0\\;\\Longrightarrow\\;x=~','2','-2','4',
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
    bound:['boundary','この判別式から、共有点の個数を選びましょう。',undefined,['0','1','2'],'負の数の実数平方根はありません。']}),
  inequality({id:'30-6',label:'問30 (6)',given:'x^2+2x+3\\le0',curve:[1,2,3],sign:'none',closed:true,
    solution:'\\text{解なし}',choices:['\\text{すべての実数}','x=0'],
    lead:[['discriminant','判別式を計算しましょう。','D=2^2-4\\cdot1\\cdot3=~',['−8','8','−12'],'$4$ から二次係数と定数の積の4倍を引きます。']],
    bound:['boundary','この判別式から、共有点の個数を選びましょう。',undefined,['0','1','2'],'負の数の実数平方根はありません。']}),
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
      ['parameter','判別式を $k(k-8)$ と因数分解し、負になる範囲を求めましょう。',undefined,
        ['0<k<8','0\\le k\\le8','k<0\\text{ または }8<k'].map(mathOption),'二つの因数の符号が異なるのは、境界の間です。',
        [['$k=0$ または $k=8$ では判別式が0です。元の放物線は軸に接して左辺が0となる入力があるので、厳密な負の条件を満たしません。']],
        undefined,[['$x$ は放物線の入力です。ここからは定数 $k$ の範囲を求めます。','D<0\\iff k^2-8k<0\\iff k(k-8)<0'],
          ['積が0になる値で $k$ の数直線を区切ります。','k(k-8)=0\\quad\\Longleftrightarrow\\quad k=0,8']]],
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
      ['second-factor','後ろの不等式の左辺を因数分解しましょう。',undefined,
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
      ['first-factor','左と中央の比較の左辺を因数分解しましょう。',undefined,
        ['(2x+1)(2x-5)','(2x-1)(2x+5)','(4x+1)(x-5)'].map(mathOption),'展開して、一次係数も一致するものを選びます。',
        undefined,undefined,[['左と中央の比較では、両辺から中央の式を引きます。','4x^2-8x-5\\le0']]],
      ['first-range','左と中央の比較を満たす範囲を選びましょう。',undefined,
        ['-\\frac12\\le x\\le\\frac52','-\\frac12<x<\\frac52','0<x<6'].map(mathOption),'二つの因数は境界の間で異符号になり、その積は負です。この比較は等号を含むので両端も確かめます。',undefined,undefined,
        [['因数 $2x+1$ は $x=-\\frac12$、因数 $2x-5$ は $x=\\frac52$ で0です。積が負になるのは、二つの因数が異符号になる区間です。等号があるので積が0になる両端も含めます。']]],
      ['second-scale','中央と右の比較の両辺を正の2で割ります。不等号を選びましょう。','x^2-6x~0',['＜','＞','≤'],
        '同じ正の数で割ると向きは保たれます。元の不等号に等号が付いているかも確認しましょう。',
        undefined,undefined,[['中央と右の比較では、両辺から右の式を引きます。','2x^2-12x<0']]],
      ['second-factor','正の2で割ったあと、左辺の共通因数を選びましょう。','~(x-6)<0',['x','2','6'],'二つの項に掛かる共通の文字を選びます。'],
      ['second-range','中央と右の比較を満たす範囲を選びましょう。',undefined,
        ['0<x<6','0\\le x\\le6','x<0\\text{ または }6<x'].map(mathOption),'異符号になる境界の間を選び、等号は含めません。',undefined,undefined,
        [['因数 $x$ は $x=0$、因数 $x-6$ は $x=6$ で0です。積が負になるには二つの因数が異符号であることが必要です。等号は含みません。']]],
      ['combine','2行の共通範囲を選びましょう。',undefined,
        ['0<x\\le\\frac52','0\\le x\\le\\frac52','0<x<\\frac52'].map(mathOption),'0と右側の境界を、それぞれ二つの条件に戻して確認します。'],
    ]},
]
