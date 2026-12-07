import type { EquationProblem, EquationStep } from './quadraticEquationsProblems'

const minus = (v: number) => String(v).replace('-', '−')
export const numbers = (correct: number, a: number, b: number) => [correct, a, b].map(minus)
export const discriminantSignGuide =
  '判別式が正なら異なる実数解は2個、0なら重解で1個、負なら実数解はありません。'
export const zeroProductRecall = '積が0なら、少なくとも一方の因数が0になることを使います。'

export const mathOption = (latex: string) => {
  const value = latex.replace(/\\text\{([^{}]+)\}/g,' $1 ')
    .replace(/\\frac(?:\{([^{}]+)\}|(\d))(?:\{([^{}]+)\}|(\d))/g,
      (_m,a,b,c,d)=>'('+(a??b)+')/('+(c??d)+')')
    .replace(/\\sqrt\{([^{}]+)\}/g,'√($1)').replace(/\\sqrt(\d)/g,'√$1')
    .replaceAll('\\pm','±').replaceAll('\\le','≤').replaceAll('\\ge','≥').replaceAll('\\ne','≠')
    .replaceAll('\\','').replaceAll('{','(').replaceAll('}',')').trim()
  const display = '$'+latex+'$'
  if (!value.includes('frac')) return [value, display] as const

  const accessibleName = latex
    .replace(/\\frac\{((?:[^{}]|\{[^{}]*\})+)\}(?:\{(\d+)\}|(\d))/g,
      (_match, numerator, denominator, digit) => '（分母'+(denominator ?? digit)+'、分子 '+numerator+'）')
    .replace(/\\sqrt\{(\d+)\}/g, '平方根$1')
    .replace(/\\text\{([^{}]+)\}/g, '$1')
    .replaceAll('\\pm', ' プラスマイナス ').replaceAll('\\le', ' 以下 ').replaceAll('\\ge', ' 以上 ')
    .replaceAll('<', ' 小なり ').replaceAll('>', ' 大なり ').replaceAll('-', 'マイナス')
    .replace(/\s+/g, ' ').trim()
  return [value, display, accessibleName] as const
}

function exercise(id: string, label: string, title: string, given: string, result: string,
  steps: EquationStep[], question = '次の2次方程式を解きましょう。'): EquationProblem {
  return {unit:0,id:'qf3-'+id,label,title,given,result,steps,question}
}

type FormulaCase = {
  id: string; label: string; given: string; a: number; b: number; c: number
  answers: readonly [string, string, string]; reduced?: boolean; normalization?: readonly EquationStep[]
}

const formulaDerivation: NonNullable<EquationStep[7]> = [
  ['解の公式を作るため、一般の2次方程式 $ax^2+bx+c=0$（$a\\ne0$）を考えます。左辺を平方の形にするため、両辺に $4a$ を掛けます。',
    '4a^2x^2+4abx+4ac=0'],
  ['$4ac$ を右辺に移し、左辺を平方にするため両辺に $b^2$ を加えます。',
    '4a^2x^2+4abx+b^2=b^2-4ac'],
  ['右辺を判別式 $D=b^2-4ac$ と置きます。', '(2ax+b)^2=D'],
  ['$D\\ge0$ なら、平方になる二通りの符号を考えます。', '2ax+b=\\pm\\sqrt D'],
  ['両辺から $b$ を引き、0でない $2a$ で割ります。',
    'x=\\frac{-b\\pm\\sqrt D}{2a}'],
]

function byFormula(s: FormulaCase): EquationProblem {
  const {a,b,c} = s
  const bUse = s.reduced ? b/2 : b
  const letter = s.reduced ? 'E' : 'D'
  const product = s.reduced ? a+'\\cdot('+c+')' : '4\\cdot'+a+'\\cdot('+c+')'
  const radicand = bUse*bUse-(s.reduced ? 1 : 4)*a*c
  const denominator = s.reduced ? a : 2*a
  const numerator = s.reduced ? "-b'" : '-b'
  const formulaDenominator = s.reduced ? 'a' : '2a'
  const numericalDenominator = s.reduced ? String(a) : '2\\cdot'+a
  const setup = '二次係数は $a='+a+'$、一次係数は $b='+b+'$、定数項は $c='+c+'$ です。'
  const radicandExpression = '('+bUse+')^2-'+product
  const result = '解は $x='+s.answers[0]+'$ です。'+(radicand === 0
    ? '根号の中が0なので、異なる解は一つで、重解です。' : '複号の二つの符号は異なる二つの解に対応します。')
  const coefficients: EquationStep[] = s.reduced
    ? [['half','一次係数を $2b\'$ と置きます。$b\'$ を求めましょう。',"b'=~",numbers(bUse,b,-bUse),
      '元の一次係数を2で割ります。',
      [['$E=(b\')^2-ac$ と置くと $D=4E$ です。$E\\ge0$ なら $\\sqrt{4E}=2\\sqrt E$ なので、分子と分母を2で割れます。',
        "x=\\frac{-2b'\\pm\\sqrt{4E}}{2a}=\\frac{-b'\\pm\\sqrt E}{a}"]]]]
    : [
      ['leading',s.id==='20-1' ? '例題の $x^2-x-3=0$ に戻ります。標準形と比べて、二次係数を選びましょう。' : '標準形 $ax^2+bx+c=0$ から、二次係数を選びましょう。','a=~',numbers(a,-a,0),
        '係数の記載が省略されている場合、$x^2$ の前に1があると見ます。',undefined,undefined,
        s.id==='20-1'? formulaDerivation : undefined],
      ['coefficient','一次係数を、符号も含めて選びましょう。','b=~',numbers(b,-b,0),
        '二乗の項と区別して、$x$ に掛かっている数を読みます。'],
      ['constant','文字を含まない定数項を選びましょう。','c=~',numbers(c,-c,0),
        '右辺を0にした標準形の定数を、符号ごと読み取ります。'],
    ]
  const denominatorDecision: EquationStep = ['denominator',
    s.reduced ? '約分後に分母へ残る二次係数 $a$ を読み取りましょう。' : '公式の分母 $2a$ を求めましょう。',
    s.reduced ? 'a=~' : '2a=~',numbers(denominator,denominator+1,denominator+2),
    s.reduced ? '一次係数や定数と区別します。' : '二次係数を2倍します。']
  const problem = exercise(s.id,s.label,s.reduced ? '一次係数の半分を公式に使う' : '解の公式へ係数を入れる',s.given,result,[
    ...(s.normalization ?? []),
    ...coefficients,
    ['minus-b',s.reduced ? '短縮した公式の分子で使う $-b\'$ を求めましょう。' : '解の公式の分子で使う $-b$ を求めましょう。',
      (s.reduced ? "-b'" : '-b')+'=~',numbers(-bUse,bUse,0),'先ほど求めた係数の符号を反転します。'],
    ...(s.reduced ? [denominatorDecision] : []),
    ['radicand',s.reduced ? '短縮した公式の根号の中に入る数 $E$ を求めましょう。' : '根号の中に入る数を $D=b^2-4ac$ と置きます。代入して計算しましょう。',
      letter+'=('+bUse+')^2-'+product+'=~',numbers(radicand,radicand+4,radicand-4),
      '一次係数の二乗と、後ろの積の符号を分けて確かめます。',undefined,undefined,
      [[setup+(s.reduced ? ' 一次係数の半分は $b\'='+bUse+'$ です。' : '')]]],
    ...(s.reduced ? [] : [denominatorDecision]),
    ['roots',radicand === 0 ? '根号の中は0です。残る分数を約分しましょう。' : '値を入れた分子と分母を整理し、複号の両方を表す解を選びましょう。',
      radicand === 0 ? 'x=\\frac{'+(-bUse)+'}{'+denominator+'}=~' : 'x=~',s.answers.map(mathOption),
      '分子の先頭では、使う一次係数の符号を反対にします。',undefined,undefined,
      [[setup+(s.reduced ? ' $b\'='+bUse+'$ を使います。' : ''),
        'x=\\frac{'+numerator+'\\pm\\sqrt '+letter+'}{'+formulaDenominator+'}'
          +'=\\frac{-('+bUse+')\\pm\\sqrt{'+radicandExpression+'}}{'+numericalDenominator+'}'
          +(radicand === 0 ? '=\\frac{'+(-bUse)+'\\pm\\sqrt0}{'+denominator+'}' : '')]]],
  ])
  return radicand === 0 ? {...problem,alternate:[['左辺を平方に因数分解しても、同じ根になります。','(2x-1)^2=0'],
    ['括弧を0にする入力は一つです。','x=\\frac12']]} : problem
}

function countExample(id: string, label: string, given: string, a: number, b: number, c: number,
  distractors: readonly [number, number], normalize?: EquationStep): EquationProblem {
  const d=b*b-4*a*c
  const n=d>0 ? '2' : d===0 ? '1' : '0'
  const problem = exercise(id,label,'実数解の個数を調べる',given,
    n==='1' ? '判別式は0なので、異なる実数解は1個で、その解は重解です。' : '判別式は $D='+d+'$ なので、実数解は'+n+'個です。',[
    ...(normalize ? [normalize] : []),
    ['discriminant','判別式 $D=b^2-4ac$ を求めましょう。','D=('+b+')^2-4\\cdot'+a+'\\cdot('+c+')'+(d===0 ? '='+b*b+'-'+(4*a*c) : '')+'=~',
      numbers(d,...distractors),'負の係数には括弧を付けます。',undefined,undefined,
      [[b === 0 ? '一次項がないので $b=0$ です。二次係数は $a='+a+'$、定数項は $c='+c+'$ です。'
        : '標準形の二次係数は $a='+a+'$、一次係数は $b='+b+'$、定数項は $c='+c+'$ です。']]],
    ['sign','求めた判別式と0を比べましょう。','D~0',d>0 ? ['＞','＝','＜'] : d===0 ? ['＝','＜','＞'] : ['＜','＞','＝'],
      '計算結果の符号を読み取ります。'],
    ['count','判別式の符号から、異なる実数解の個数を選びましょう。',undefined,[n,...['0','1','2'].filter(x=>x!==n)],
      '一つ前で選んだ判別式の符号に当てはまる場合を探します。',undefined,undefined,[[discriminantSignGuide]]],
  ],'次の2次方程式の異なる実数解の個数を求めましょう。')
  const half=b/2
  return normalize ? problem : {...problem,alternate:[
    ['$b=2b\'$ なので、$\\frac D4=b\'^2-ac$ を使っても符号は同じです。',
      '\\frac D4=('+half+')^2-'+a+'\\cdot('+c+')='+d/4],
    ['この符号からも、異なる実数解は'+n+'個です。']]}
}

export const quadraticEquationCore: EquationProblem[] = [
  exercise('19-2','問19 (2)','交差項を合わせて因数を見つける','3x^2+4x-4=0','解は $x=-2,\\frac23$ です。',[
    ['factor','二次項が $3x^2$ になるよう括弧の先頭を $x$ と $3x$ にします。$(x+2)$ を試し、定数項の積が $-4$ になるようにもう一方の数を選びましょう。','(x+2)(3x+(~))',['−2','2','−4'],'2と求める数を掛けた結果が $-4$ です。'],
    ['cross','交差する二つの積を合わせた一次係数を求めましょう。','-2x+6x=~x',['4','8','−4'],'符号を保って二つの係数を足します。',[['一次係数も元の式と一致します。','(x+2)(3x-2)=0']],
      undefined,[['一方の括弧の一次項と、もう一方の括弧の定数を掛けます。','x(-2)+2(3x)=-2x+6x']]],
    ['left','左の因数 $x+2=0$ から解を求めましょう。','x=~',['−2','2','0'],'両辺から2を引きます。',undefined,undefined,[[zeroProductRecall]]],
    ['right','右の因数 $3x-2=0$ では $3x=2$ です。両辺を3で割りましょう。','x=~',['2/3','−2/3','3/2'],'分母は $x$ の係数3です。'],
  ]),
  exercise('19-3','問19 (3)','平方の形に因数分解する','4x^2-12x+9=0','解は $x=\\frac32$ です。同じ根が重なるので重解といいます。',[
    ['factor','先頭は $(2x)^2$、定数は $3^2$ です。交差項が $-12x$ になるよう括弧の符号を選びましょう。','(2x~3)^2=0',['−','＋','×'],'交差項は $2\\cdot2x$ と括弧内の定数の積です。',
      undefined,undefined,[['平方 $(2x+s)^2$ の括弧内の定数を $s$ とすると、交差項は次の積です。','2(2x)s']]],
    ['linear','平方が0になるとき、括弧の中の値を選びましょう。','2x-3=~',['0','3','9'],'0以外の実数は二乗すると正になります。',
      undefined,undefined,[['平方は、同じ因数を二つ掛けた積と見られます。']]],
    ['root','両辺を $x$ の係数2で割りましょう。','x=~',['3/2','−3/2','2/3'],'分母は $x$ の係数2です。',
      undefined,undefined,[['括弧を0と置いた式の両辺に3を足します。','2x-3=0\\quad\\Longrightarrow\\quad 2x=3']]],
  ]),
  exercise('19-4','問19 (4)','移項して因数分解する','3x=x^2','解は $x=0,3$ です。$x=0$ も元の $3x=x^2$ を満たします。',[
    ['move','等式は左右を入れ替えても同じです。まず $x^2=3x$ と書き、両辺から $3x$ を引きます。一次項の符号を選びましょう。','x^2~3x=0',['−','＋','×'],'$x^2$ から $3x$ を引きます。'],
    ['factor','両方の項から共通にくくれる文字を選びましょう。','~(x-3)=0',['x','3','x²'],'展開して元の二項に戻るか確かめます。',
      undefined,undefined,[['両辺を同じ数で割るには、その数が0でないと分かっている必要があります。ここでは文字の値が未定なので、共通因数をくくります。']]],
    ['zero','最初の因数が0になる入力を答えましょう。','x=~',['0','3','−3'],'最初の因数は $x$ だけです。',
      undefined,undefined,[[zeroProductRecall]]],
    ['other','もう片方の因数 $x-3$ が0になる入力を答えましょう。','x=~',['3','−3','0'],'両辺に3を足します。',[['$x$ で割ると $x=0$ の場合を外してしまうので、積が0になる二つの場合を調べます。']]],
  ]),
  byFormula({id:'20-1',label:'問20 (1)',given:'x^2-x-3=0',a:1,b:-1,c:-3,
    answers:['\\frac{1\\pm\\sqrt{13}}{2}','\\frac{-1\\pm\\sqrt{13}}{2}','\\frac{1\\pm\\sqrt{13}}{4}']}),
  byFormula({id:'20-2',label:'問20 (2)',given:'4x^2-4x+1=0',a:4,b:-4,c:1,
    answers:['\\frac12','-\\frac12','2']}),
  byFormula({id:'20-3',label:'問20 (3)',given:'x^2+3x+1=0',a:1,b:3,c:1,
    answers:['\\frac{-3\\pm\\sqrt5}{2}','\\frac{3\\pm\\sqrt5}{2}','\\frac{-3\\pm\\sqrt{13}}{2}']}),
  byFormula({id:'20-4',label:'問20 (4)',given:'x-1=2x^2-3',a:2,b:-1,c:-2,
    answers:['\\frac{1\\pm\\sqrt{17}}4','\\frac{1\\pm\\sqrt{17}}2','\\frac{-1\\pm\\sqrt{17}}4'],
    normalization:[
      ['subtract-left','左辺を0にするため、両辺から引く式を選びましょう。',undefined,
        ['x-1','x+1','2x^2-3'].map(mathOption),'左辺に書かれている式と同じ量を両辺から引きます。'],
      ['normalize','右辺の括弧を外し、二次式を左に書きます。残る定数項を選びましょう。',
        '2x^2-x+(~)=0',['−2','2','−4'],'定数の部分は $-3+1$ です。',undefined,undefined,
        [['両辺から $x-1$ を引いた式です。','0=2x^2-3-(x-1)']]],
    ]}),
  byFormula({id:'21-1',label:'問21 (1)',given:'x^2+2x-5=0',a:1,b:2,c:-5,reduced:true,
    answers:['-1\\pm\\sqrt6','1\\pm\\sqrt6','-1\\pm\\sqrt4']}),
  byFormula({id:'21-2',label:'問21 (2)',given:'2x^2-4x+1=0',a:2,b:-4,c:1,reduced:true,
    answers:['\\frac{2\\pm\\sqrt2}{2}','\\frac{-2\\pm\\sqrt2}{2}','\\frac{2\\pm\\sqrt2}{4}']}),
  countExample('22-1','問22 (1)','3x^2-2x-4=0',3,-2,-4,[4,-44]),
  countExample('22-2','問22 (2)','9x^2-6x+1=0',9,-6,1,[4,-4]),
  countExample('22-3','問22 (3)','3x^2+5=0',3,0,5,[-15,60]),
  countExample('22-4','問22 (4)','(x+1)(x+2)=3',1,3,-1,[5,-13],
    ['normalize','左辺を展開し、両辺から3を引きます。左辺の定数を選びましょう。','x^2+3x+(~)=0',['−1','1','2'],
      '展開で出た定数は2で、そこから3を引きます。',undefined,undefined,
      [['左辺を展開してから両辺より3を引きます。','x^2+3x+2=3\\qquad x^2+3x+(2-3)=0']]]),
  exercise('23','問23','異なる実数解が二つになる条件','3x^2-x-m=0','範囲は $m>-\\frac1{12}$。等号の場合は重解なので含めません。',[
    ['discriminant','定数項は $-m$ です。判別式の $m$ の係数を求めましょう。','D=(-1)^2-4\\cdot3\\cdot(-m)=1+~m',['12','−12','4'],
      '$-4\\cdot3$ に、負号の付いた $m$ を掛けます。',undefined,undefined,
      [['$x$ の方程式の二次係数は $a=3$、一次係数は $b=-1$、定数項は $c=-m$ です。','D=b^2-4ac']]],
    ['sign','異なる二つの実数解が必要です。$D$ の条件を選びましょう。','D~0',['＞','≥','＝'],'根号の中が0なら複号の両方で同じ値が出ます。'],
    ['range','両辺を正の12で割ったときの範囲を選びましょう。',undefined,
      ['m>-\\frac1{12}','m\\ge-\\frac1{12}','m<-\\frac1{12}'].map(mathOption),'12は正です。等号を含むかも元の条件に戻って確かめます。',
      undefined,undefined,[['二つの異なる実数解の条件 $D>0$ に先ほどの $D$ の式を入れ、両辺から1を引きます。',
        '1+12m>0\\qquad 12m>-1']]],
  ],'異なる二つの実数解をもつような定数 $m$ の範囲を求めましょう。'),
  exercise('24','問24','実数解をもつ係数の範囲','x^2+3x+m+1=0','範囲は $m\\le\\frac54$ です。等号のときも実数の重解をもちます。',[
    ['discriminant','定数項全体は $m+1$ です。分配したあとに残る定数を求めましょう。','D=3^2-4(m+1)=~-4m',['5','9','13'],
      '後ろの $-4$ は $m$ と1の両方に掛かります。',undefined,undefined,
      [['二次係数は $a=1$、一次係数は $b=3$、定数項は $c=m+1$ です。','D=b^2-4ac']]],
    ['sign','「実数解をもつ」という条件を、判別式で表しましょう。','D~0',['≥','＞','＝'],'重解の場合を含むか、元の問いの表現を見直しましょう。',
      [['$D\\ge0$ に $D=5-4m$ を入れ、両辺から5を引きます。','5-4m\\ge0\\qquad -4m\\ge-5']]],
    ['range','両辺を $-4$ で割ります。範囲を選びましょう。',undefined,
      ['m\\le\\frac54','m\\ge\\frac54','m<\\frac54'].map(mathOption),'負数で割ると大小関係の向きが変わります。',
      [['両辺を負の数 $-4$ で割ったので、不等号の向きが逆になります。']]],
  ],'実数解をもつような定数 $m$ の範囲を求めましょう。'),
  {...exercise('25','問25','重解ができる係数とその根','x^2+2mx+3(m+6)=0','$m=-3$ なら重解は $x=3$、$m=6$ なら重解は $x=-6$ です。',[
    ['sign','重解になる判別式の値を選びましょう。','D=~',['0','1','2'],'解の個数ではなく、根号の中の数を聞いています。'],
    ['coefficient','$D=(2m)^2-4\\cdot3(m+6)$ です。分配後の一次係数を求めましょう。','D=4m^2+(~)m-72',['−12','12','−24'],
      '$-4\\cdot3$ を括弧の中の両方に掛けます。',undefined,undefined,
      [['$x$ についての二次係数は $a=1$、一次係数は $b=2m$、定数項は $c=3(m+6)$ です。','D=b^2-4ac=(2m)^2-4\\cdot1\\cdot3(m+6)']]],
    ['factor','定数の積が $-18$、和が $-3$ になるように因数を選びましょう。',
      undefined,['(m+3)(m-6)','(m-3)(m+6)','(m-3)(m-6)'].map(mathOption),'積と和の両方を照合します。',undefined,undefined,
      [['重解の条件 $D=0$ に代入して、両辺を4で割ります。','4m^2-12m-72=0\\qquad m^2-3m-18=0']]],
    ['parameters','二つの因数をそれぞれ0と置きます。$m$ の組を選びましょう。',undefined,
      [['−3 と 6','$-3$ と $6$'],['3 と −6','$3$ と $-6$'],['−3 と −6','$-3$ と $-6$']],'二つの括弧をそれぞれ0にする入力を考えます。',
      undefined,undefined,[['選んだ因数を $D=0$ から得た方程式に戻します。','(m+3)(m-6)=0'],
        ['積が0になるには、次の二つの方程式のうち少なくとも一方が成り立ちます。','m+3=0\\qquad m-6=0']]],
    ['first-root','$m=-3$ を元の式に戻すと $(x-3)^2=0$ です。一つの実数解を求めましょう。','x=~',['3','−3','−6'],
      '平方が0になるのは括弧の中が0のときです。',undefined,undefined,[['','x^2+2(-3)x+3(-3+6)=x^2-6x+9']]],
    ['second-root','$m=6$ を元の式に戻すと $(x+6)^2=0$ です。今度の重解を求めましょう。','x=~',['−6','6','3'],
      '前の $m$ の値で求めた根とは別に考えます。',undefined,undefined,[['','x^2+2(6)x+3(6+6)=x^2+12x+36']]],
  ],'重解をもつ定数 $m$ の値と、それぞれのときの重解を求めましょう。'),
    alternate:[['判別式が0なら、解の公式の根号の項が消えます。','x=-\\frac{2m}{2}=-m'],
      ['$m=-3$ のとき $x=3$、$m=6$ のとき $x=-6$ です。']]},
]
