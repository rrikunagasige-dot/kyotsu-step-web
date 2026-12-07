import { discriminantSignGuide, mathOption, numbers } from './quadraticEquationCore'
import { inequality } from './quadraticInequalityProblems'
import type { EquationProblem, EquationStep } from './quadraticEquationsProblems'

function review(id:string,title:string,question:string,given:string,result:string,
  steps:readonly EquationStep[], figures?:EquationProblem['figures']): EquationProblem {
  return {unit:3,id:'qf3-s'+id,label:'節末'+id.replace(/-(\d)$/, ' ($1)'),title,question,given,result,steps,figures}
}

const equationQuestion='次の2次方程式に実数解があるか調べ、あるときは解を求めましょう。'

export const quadraticEquationsReview: EquationProblem[] = [
  review('1-1','標準形を作って実数解を調べる',equationQuestion,'2(x^2+1)=3x','判別式は $D=-7$ です。実数解はありません。',[
    ['normalize','両辺を展開・移項して、右辺が0になる標準形へ直しましょう。一次項の符号を選びます。','2x^2~3x+2=0',['−','＋','×'],'右辺の $3x$ を両辺から引きます。'],
    ['discriminant','標準形の係数を使い、判別式を求めましょう。','D=(-3)^2-4\\cdot2\\cdot2=~',['−7','7','−16'],'一次係数の二乗は9です。',undefined,undefined,
      [['標準形 $2x^2-3x+2=0$ の二次係数は $a=2$、一次係数は $b=-3$、定数項は $c=2$ です。それぞれを判別式に入れます。','D=b^2-4ac']]],
    ['result','判別式の符号を使って実数解の個数を選びましょう。',undefined,['0','1','2'],
      '直前に求めた判別式の符号を見直しましょう。',undefined,undefined,[[discriminantSignGuide]]],
  ]),
  review('1-2','根号のある係数を使って解く',equationQuestion,'\\sqrt3x^2-6x+3\\sqrt3=0','判別式は0で、重解は $x=\\sqrt3$ です。',[
    ['product','判別式に入る $4ac$ を先に求めましょう。','4\\cdot\\sqrt3\\cdot3\\sqrt3=~',['36','12','18'],'$\\sqrt3\\cdot\\sqrt3=3$ です。'],
    ['discriminant','一次係数を二乗し、先ほどの積を引きましょう。','D=(-6)^2-36=~',['0','72','−36'],'一次係数の符号は、二乗すると正になります。'],
    ['divide','$\\sqrt3$ は0でないので、両辺を $\\sqrt3$ で割ります。一次係数を選びましょう。','x^2+(~)x+3=0',
      ['-2\\sqrt3','2\\sqrt3','-6\\sqrt3'].map(mathOption),'$-6\\div\\sqrt3$ の分母を有理化します。',
      undefined,undefined,[['判別式が0なので重解があります。その値を求めるため、まず二次係数を1にしてから左辺を平方にまとめます。']]],
    ['root','左辺を平方と見ると $(x-\\sqrt3)^2=0$ です。重解を選びましょう。','x=~',
      ['\\sqrt3','-\\sqrt3','3'].map(mathOption),'括弧を0にする入力を選びます。'],
  ]),
  review('2','係数によって共有点の数が変わる境界','放物線と $x$ 軸の共有点の個数が、定数 $k$ によってどう変わるか調べましょう。',
    'y=x^2-kx-k+2','境界 $k=-2\\pm2\\sqrt3$ は1点。二つの境界より外側は2点、間は0点です。',[
    ['discriminant','横軸上では $y=0$ です。得た方程式の判別式の定数を求めましょう。','D=(-k)^2-4(-k+2)=k^2+4k+(~)',['−8','8','−2'],
      '$-4$ が定数2にも掛かります。',undefined,undefined,
      [['$x$ 軸上では $y=0$ です。対応する方程式の $a=1$、$b=-k$、$c=-k+2$ を判別式に入れます。','x^2-kx-k+2=0'],['','D=b^2-4ac']]],
    ['limits','共有点の数が変わる境界は $D=0$ です。$k$ の値を選びましょう。','k=~',
      ['-2\\pm2\\sqrt3','2\\pm2\\sqrt3','-2\\pm\\sqrt3'].map(mathOption),
      '$D=(k+2)^2-12$ と見ると、平方の中身を求められます。',undefined,undefined,
      [['共有点の個数が変わる $k$ を調べます。判別式を0と置き、$k^2+4k$ に4を足して平方を作ります。','k^2+4k-8=0'],
        ['両辺に12を足します。','(k+2)^2=12']]],
    ['outside','二つの境界より外側の $k$ では、元の放物線と $x$ 軸の共有点は何個ですか。',undefined,['2','1','0'],
      '正の判別式に対応する根の個数を、共有点に読み替えましょう。',undefined,undefined,
      [['ここで見るのは $x$ の放物線とは別の、$k$ に対する判別式 $D(k)$ のグラフです。二次係数が正で上に開くため、二つの零点の外側で $D(k)>0$ です。'],[discriminantSignGuide]]],
    ['edge','境界での共有点の個数を求めましょう。',undefined,['1','0','2'],'境界では $D=0$ です。'],
    ['inside','二つの境界の間の $k$ では、元の放物線と $x$ 軸の共有点は何個ですか。',undefined,['0','2','1'],'判別式が負の場合の根の個数を、共有点に読み替えましょう。',undefined,undefined,
      [['上に開く $D(k)$ のグラフが横軸より下になるのは、二つの零点の間です。この区間では $D(k)<0$ です。']]],
  ]),
  review('3','接する条件から係数と接点を求める','放物線が $x$ 軸に接するような定数 $m$ と、そのときの接点の座標を求めましょう。',
    'y=4x^2+2(m-1)x-m+4','$m=-5$ の接点は $(\\frac32,0)$、$m=3$ の接点は $(-\\frac12,0)$ です。',[
    ['tangent','共有点が一つになるとき、判別式はいくつになりますか。','D=~',['0','1','−1'],'接点は重解に対応します。',
      undefined,undefined,[[discriminantSignGuide]]],
    ['reduced','判別式 $D$ から4をくくります。括弧の中の定数項を選びましょう。','D=4[m^2+2m+(~)]',['−15','15','−16'],
      '平方から出る1と、分配で出る $-16$ を足します。',undefined,undefined,
      [['接点では $y=0$ の方程式が重解をもちます。二次係数は4、一次係数は $2(m-1)$、定数項は $-m+4$ です。これらを判別式に代入します。','D=b^2-4ac'],
        ['共通因数の4を外に出します。','D=[2(m-1)]^2-4\\cdot4(-m+4)=4[(m-1)^2-4(-m+4)]']]],
    ['parameter','判別式が0になる $m$ の組を求めましょう。','m=~',['-5,3','5,-3','-5,-3'].map(mathOption),'二つの因数をそれぞれ0にします。',undefined,undefined,
      [['$D=0$ に整理した判別式を入れ、括弧の中を因数分解します。','4(m^2+2m-15)=4(m+5)(m-3)=0']]],
    ['first','先に $m=-5$ を元の方程式へ入れます。$(2x-3)^2=0$ から、接点の横座標を求めましょう。','x=~',
      ['\\frac32','-\\frac32','\\frac23'].map(mathOption),'$2x-3=0$ を解きます。',undefined,undefined,[['','4x^2+2(-5-1)x-(-5)+4=4x^2-12x+9=0']]],
    ['second','次に $m=3$ を元の方程式へ入れます。$(2x+1)^2=0$ から、接点の横座標を求めましょう。','x=~',
      ['-\\frac12','\\frac12','-2'].map(mathOption),'$2x+1=0$ を解きます。',undefined,undefined,[['','4x^2+2(3-1)x-3+4=4x^2+4x+1=0']]],
    ['height','$x$ 軸上の接点の縦座標を求めましょう。','y=~',['0','1','−1'],'曲線が接している直線は $x$ 軸です。'],
  ]),
  inequality({id:'s4-1',label:'節末4 (1)',unit:3,given:'(x-1)(x+4)<14',curve:[1,3,-18],sign:'inside',closed:false,labels:['−6','3'],
    solution:'-6<x<3',choices:['-6\\le x\\le3','x<-6\\text{ または }3<x'],
    lead:[['expand','左辺を展開し、両辺から14を引きます。定数項を選びましょう。','x^2+3x+(~)<0',['−18','−4','10'],'展開で出る定数は $-4$ です。そこから14を引きます。'],
      ['factor','積が $-18$、和が3になる二つの定数を使い、因数分解を選びましょう。',undefined,
        ['(x+6)(x-3)','(x-6)(x+3)','(x+9)(x-2)'].map(mathOption),'定数の積だけでなく一次係数も確かめます。']],
    bound:['boundary','左辺を0にした場合の境界を求めましょう。','x=~',['-6,3','6,-3','-6,-3'].map(mathOption),'二つの因数をそれぞれ0にします。']}),
  inequality({id:'s4-2',label:'節末4 (2)',unit:3,given:'-x^2+x<\\frac14',curve:[4,-4,1],sign:'outside',closed:false,labels:['1/2'],
    solution:'x\\ne\\frac12',choices:['x=\\frac12','\\text{すべての実数}'],
    lead:[['scale','まず両辺を正の4倍し、1を左へ移します。左辺の定数を選びましょう。','-4x^2+4x+(~)<0',['−1','1','−4'],'4倍の直後、右辺は1です。'],
      ['reverse','両辺に $-1$ を掛けます。不等号の向きを選びましょう。','4x^2-4x+1~0',['＞','＜','≥'],'負の数を掛けると向きが変わります。']],
    bound:['boundary','左辺は $(2x-1)^2$ です。0になる境界を選びましょう。','x=~',['\\frac12','-\\frac12','2'].map(mathOption),'括弧の中を0にします。']}),
  review('5','与えられた解の範囲から係数を戻す','この不等式の解が $-4<x<1$ になるような定数 $a,b$ を求めましょう。',
    'ax^2+bx+12>0','$a=-3,b=-9$ です。範囲の端で0になり、内側で値が正になります。',[
    ['factors','境界が $-4$ と1になる二つの因数を選びましょう。',undefined,['(x+4)(x-1)','(x-4)(x+1)','(x+4)(x+1)'].map(mathOption),
      '一つずつ0と置いて確かめます。'],
    ['sign','元の二つの因数は境界の間で異符号です。その積を0と比べましょう。','(x+4)(x-1)~0',['＜','＞','≥'],'異符号の積の符号を考えます。',[['展開して定数項を比べます。','x^2+3x-4<0']]],
    ['scale','展開した定数 $-4$ を、題目の定数12にそろえる倍率を選びましょう。','(-4)\\cdot ~=12',['−3','3','−4'],'12を $-4$ で割ります。'],
    ['a','負の倍率で不等号を反転すると、二次係数はいくつになりますか。','a=~',['−3','3','−9'],'展開後、倍率を掛ける前の二次係数は1でした。',undefined,undefined,
      [['不等式の両辺を先ほどの倍率 $-3$ で掛けると、不等号の向きが逆になります。元の $a$ は、$x^2$ の係数1にこの倍率を掛けた値です。','(-3)(x^2+3x-4)>0']]],
    ['b','同じ倍率を一次係数3にも掛けましょう。','b=~',['−9','9','−3'],'二次係数だけを変えるのではなく、式全体に倍率を掛けます。',[['不等号が反転し、題目の形に戻りました。','-3x^2-9x+12>0']]],
  ]),
  review('6','放物線の向きと判別式を同時に使う','解がすべての実数になるような定数 $a$ の範囲を求めましょう。',
    'ax^2+(a-1)x+a-1>0','両方の条件を満たす範囲は $a>1$ です。',[
    ['opening','残った場合について、すべての $x$ で左辺が正になるために必要な放物線の開き方を選びましょう。','a~0',['＞','＜','＝'],
      '左右に進むほど関数値が下がる放物線では、すべての入力で正にはなりません。',undefined,undefined,
      [['まず $a=0$ を元の不等式に代入します。$x=0$ で左辺は $-1$ なので、すべての実数で成立する条件を満たしません。','-x-1>0'],
        ['$a\\ne0$ では左辺のグラフは放物線です。開く向きを調べます。']]],
    ['discriminant','判別式 $(a-1)^2-4a(a-1)$ を展開します。二次係数を求めましょう。','D=(~)a^2+2a+1',['−3','3','−4'],
      '平方からの $a^2$ と、後ろからの $-4a^2$ を合わせます。',undefined,undefined,
      [['左辺の二次係数は $a$、一次係数と定数項はともに $a-1$ です。それぞれを判別式の二次係数、一次係数、定数項に対応させます。','D=(a-1)^2-4\\cdot a\\cdot(a-1)']]],
    ['sign','$y=ax^2+(a-1)x+a-1$ の放物線全体が $x$ 軸より上にくるには、判別式はどの条件を満たしますか。','D~0',['＜','≤','＞'],
      '軸に接すると、ある入力で左辺の値が0になります。',undefined,undefined,
      [['すでに $a>0$ なので放物線は上に開きます。すべての入力で左辺が正であるためには、$x$ 軸に達さないことが必要です。']]],
    ['factor','正の最高次係数になるように整理すると $3a^2-2a-1>0$ です。因数分解を選びましょう。',undefined,
      ['(3a+1)(a-1)','(3a-1)(a+1)','(a-1)(3a-1)'].map(mathOption),'積と交差項の符号を照合します。',undefined,undefined,
      [['判別式の式 $-3a^2+2a+1<0$ の両辺に $-1$ を掛けると、不等号が逆になります。','3a^2-2a-1>0']]],
    ['second-range','この積が正になる $a$ の範囲を選びましょう。',undefined,
      ['a<-\\frac13\\text{ または }a>1','-\\frac13<a<1','a\\le-\\frac13\\text{ または }a\\ge1'].map(mathOption),
      '二つの因数の符号が一致する区間を探しましょう。',undefined,undefined,
      [['因数 $3a+1$ は $a=-\\frac13$、因数 $a-1$ は $a=1$ で0です。積を正にするには、二つの因数が同符号である必要があります。等号は含みません。']]],
    ['combine','判別式の条件と $a>0$ の共通部分を選びましょう。',undefined,
      ['a>1','a<-\\frac13\\text{ または }a>1','a\\ge1'].map(mathOption),'二つの条件を同時に満たす部分だけを残します。',
      [['開く向きの条件は $a>0$ です。判別式の条件で残った二つの範囲のうち、負の側はこの条件を満たさないので除きます。']]],
  ],[{after:'sign',a:2,b:1,c:1,description:'左辺の値を y とした模式図です。上に開き、放物線全体が x 軸より上にある位置関係を示しています。'},
    {after:'second-range',a:1,b:0,c:0,description:'1行目は開く向きの条件、2行目は判別式の条件です。',
    bands:[[[0,null,false,false]],[[null,-1/3,false,false],[1,null,false,false]]],common:[[1,null,false,false]],
    solutionAfter:'combine',solution:'共通するのは a が1より大きい範囲です。'}]),
  ...([1,0,-1] as const).map((sign,i)=>{
    const when=sign===1?'a>0':sign===0?'a=0':'a<0'
    const result=sign===1?'0<x<2a':sign===0?'\\text{解なし}':'2a<x<0'
    const curve=[1,-2*sign,0] as const
    return review('7-'+(i+1),'二つの境界の順序を場合ごとに比べる',
      '$'+when+'$ のときの解を求めましょう。','x^2-2ax<0',
      sign===0?'平方が負になることはないので、解はありません。':'解は $'+result+'$ です。境界では等号になるため含めません。',[
      ['factor',sign===0
        ? '$a=0$ を代入する前に、文字 $a$ を残した式で共通因数 $x$ をくくります。残る因数を選びましょう。'
        : '共通因数 $x$ をくくります。残る因数を選びましょう。','x(~)<0',
        ['x-2a','x+2a','x-a'].map(mathOption),'展開すると一次項が $-2ax$ に戻るようにします。'],
      ['boundary','二つの境界は0と $2a$。この場合の $2a$ を0と比べましょう。','2a~0',
        sign===1?['＞','＜','＝']:sign===0?['＝','＞','＜']:['＜','＞','＝'],'正の2を掛けても $a$ の符号は変わりません。'],
      ['range','この場合の図を使い、放物線の値が厳密に負になる範囲を選びましょう。',undefined,
        [result,sign===0?'x=0':'\\text{解なし}',sign===1?'0\\le x\\le2a':sign===0?'x\\ne0':'2a\\le x\\le0'].map(mathOption),
        '0と $2a$ の順序を先に決めます。境界が重なる場合は、同じ入力で左右の境界が重なります。',
        undefined,undefined,sign===0
          ? [['元の不等式に $a=0$ を代入します。残った平方が負になる入力を探しましょう。','x^2-2\\cdot0\\cdot x<0\\quad\\Longleftrightarrow\\quad x^2<0']]
          : [['左辺を $y=x^2-2ax$ とした放物線を見ます。求めるのは曲線が $x$ 軸より下にある部分の横座標です。']]],
    ],[{after:'boundary',a:curve[0],b:curve[1],c:curve[2],description:'左辺の値を y とした模式図です。曲線がx軸より下にある横座標を探します。',
      sign:sign===0?'none':'inside',closed:false,labels:sign===0?['0']:sign===1?['0','2a']:['2a','0'],solutionAfter:'range'}])
  }),
]

function reference(
  id:string, parabola:string,line:string,normal:string,a:number,b:number,c:number,slope:number,intercept:number,
  points:readonly {x:number;y:number}[], result:string,
):EquationProblem {
  const roots=points.map(p=>p.x).join(',')
  const tangent=points.length===1
  const steps:EquationStep[]=[
    ['combine','両辺から直線の右辺 $'+line+'$ を引きます。右辺には何が残りますか。',
      parabola+'-('+line+')=~',['0','1','−1'],'右辺で $'+line+'$ から同じ式を引きます。',
      tangent
        ? [['括弧を外して左辺を整理します。','-2x^2-8x-8=0'],
          ['二次係数を1にするため、両辺を $-2$ で割ります。',normal]]
        : [['括弧を外し、同じ次数の項をまとめます。',normal]],
      undefined,[['共有点では、同じ $x$ に対する $y$ が等しいので、放物線と直線の右辺を等しく置きます。',parabola+'='+line]]],
    ['factor','上で整理した方程式の左辺を因数分解しましょう。一次係数と定数項に戻る形を選びます。','~=0',
      (tangent?['(x+2)^2','(x-2)^2','(x+4)(x+1)']:['(x-1)(x-3)','(x+1)(x+3)','(x-2)^2']).map(mathOption),
      '展開して、一次係数と定数の両方が一致するものを選びます。'],
    ['roots',tangent?'平方が0になるのは、括弧の中が0のときです。これを満たす $x$ を選びましょう。'
      : '積が0になるのは、少なくとも一方の因数が0のときです。各因数を0にする $x$ の組を選びましょう。',
      'x=~',[roots,tangent?'2':'-1,3',tangent?'-4':'1,-3'].map(mathOption),
      tangent?'括弧の中を0にする一次方程式を解きます。':'二つの因数をそれぞれ0と置いて、二つの一次方程式を解きます。'],
    ...points.map(({x,y},i):EquationStep=>['vertical-'+(i+1),'求めた横座標 $x='+x+'$ を元の直線の式 $y='+line+'$ に代入し、その点の縦座標を求めましょう。',
      'y='+slope+'\\cdot('+x+')'+(intercept<0?String(intercept):'+'+intercept)+'=~',numbers(y,-y,y+3),
      '横座標を求めたあと、同じ入力を元の直線へ代入して縦座標を計算します。']),
  ]
  return {unit:4,id:'qf3-reference-'+id,label:'参考 問1 ('+id+')',title:'方程式を連立して放物線と直線の共有点を求める',
    question:'放物線と直線の共有点の座標を求めましょう。',given:'y='+parabola+'\\qquad y='+line,result,steps,
    figures:[{after:'vertical-'+points.length,a,b,c,line:[slope,intercept],description:result.replaceAll('$','')}]}
}

export const quadraticEquationsReferences:EquationProblem[]=[
  reference('1','x^2-3x+1','x-2','x^2-4x+3=0',1,-3,1,1,-2,[{x:1,y:-1},{x:3,y:1}],'共有点は $(1,-1)$ と $(3,1)$ です。'),
  reference('2','-2x^2-5x+3','3x+11','x^2+4x+4=0',-2,-5,3,3,11,[{x:-2,y:5}],'共有点は $(-2,5)$ の1点です。接点といいます。'),
]
