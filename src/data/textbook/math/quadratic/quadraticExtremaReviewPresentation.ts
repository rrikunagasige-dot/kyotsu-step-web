export const reviewQuestions: Readonly<Record<string, string>> = {
  's1-1': '次の二次関数について、$2\\le x\\le6$ での最大値・最小値と、それを取る $x$ を求めましょう。',
  's1-3': '次の二次関数について、$1\\le x\\le3$ での最大値・最小値と、それを取る $x$ を求めましょう。',
  s2: '次の二次関数が $x=2$ で最小値 $-3$ を取るとき、係数 $a$ と $b$ を求めましょう。',
  s3: '$a<0$ とします。次の二次関数が $-1\\le x\\le2$ で最大値 $5$、最小値 $-3$ を取るとき、係数 $a$ と $b$ を求めましょう。',
  s4: '$a>0$ とします。次の二次関数について、$0\\le x\\le a$ での最大値・最小値と、それを取る $x$ を、$a$ の値で場合を分けて求めましょう。',
  's5-1': '$a$ を実数の定数とします。次の二次関数の軸と頂点を求めましょう。',
}

type ReviewStep = {
  prompt?: string
  expression: string
  afterRows: readonly (readonly [prompt: string, expression?: string])[]
}

export const reviewCalculationSteps: Readonly<Record<string, ReviewStep>> = {
  'qf2-s1-3-r3-right-distance': {
    expression: '3-3/4=12/4-3/4=~',
    afterRows: [['括弧の値が求まりました。これを二乗して、右端での関数値を求めます。']],
  },
  'qf2-s1-3-5': {
    prompt: '右端での括弧の値 $9/4$ を二乗すると $81/16$、その2倍は $81/8$ です。平方完成した式の定数項 $15/8$ を足し、右端での関数値を求めましょう。',
    expression: 'y=2(9/4)^2+15/8=81/8+15/8=~',
    afterRows: [['右端の関数値が求まりました。左端も同じ式に代入して調べます。']],
  },
  'qf2-s1-3-r4-left-distance': {
    expression: '1-3/4=4/4-3/4=~',
    afterRows: [['括弧の値が求まりました。これを二乗して、左端での関数値を求めます。']],
  },
  'qf2-s1-3-6': {
    prompt: '左端での括弧の値 $1/4$ を二乗すると $1/16$、その2倍は $1/8$ です。同じ定数項 $15/8$ を足し、左端での関数値を求めましょう。',
    expression: 'y=2(1/4)^2+15/8=1/8+15/8=~',
    afterRows: [],
  },
  'qf2-s6-8': {
    expression: 'PQ^2=5(4-4)^2-80+100=~',
    afterRows: [['距離の二乗が求まりました。距離そのものを求めるには、正の平方根を取ります。']],
  },
  'qf2-s6-9': {
    prompt: '$4=2^2$ です。$2$ は正なので、$2^2$ の平方根を取ると $2$ になります。これを使って、最短距離 $PQ$ を根号を簡単にした形で表しましょう。',
    expression: 'PQ=\\sqrt{2^2\\cdot5}=~\\;\\mathrm{cm}',
    afterRows: [],
  },
}
