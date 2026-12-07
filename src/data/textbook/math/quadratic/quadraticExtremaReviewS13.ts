type Row = readonly [string, string?]

type Step = {
  prompt: string
  expression: string
  afterRows?: readonly Row[]
}

type Addition = Step & {
  id: string
  choices: string[]
  hint: string
}

export const s13Before: Readonly<Record<string, Addition>> = {
  'r2-square-added': {
    id: 'cross-count',
    prompt: '片方の $x$ と、もう片方の $-3/4$ を掛けます。展開で $(-3/4)x$ は何個できますか。',
    expression: 'x(-3/4)+(-3/4)x=~\\cdot(-3/4)x',
    choices: ['2', '1', '3'],
    hint: '左の括弧から $x$ を取る積と、右の括弧から $x$ を取る積を数えます。',
    afterRows: [['二つを合わせると元の括弧の一次項 $-(3/2)x$ になります。続いて定数の積を調べます。']],
  },
  'r3-distribute': {
    id: 'balance',
    prompt: '平方を作ると、元の括弧になかった $9/16$ が加わります。元の値に戻すための符号を選びましょう。',
    expression: 'y=2((x-3/4)^2\\;~\\;9/16)+3',
    choices: ['−', '＋'],
    hint: '平方で増えた分と後ろの補正分を合わせて0にします。',
    afterRows: [['同じ量を引けば、括弧の値は変わりません。次は補正項にも外の2を掛けます。']],
  },
  '2': {
    id: 'constant',
    prompt: '補正項は $-9/8$ です。元の定数3を $24/8$ にそろえ、合わせた分子を求めましょう。',
    expression: '-9/8+3=(-9+24)/8=~/8',
    choices: ['15', '33', '24'],
    hint: '最初の分子は負です。分子どうしを符号も含めて足します。',
    afterRows: [['定数部分が求まったので、平方完成した式に戻します。', 'y=2(x-3/4)^2+15/8']],
  },
  'r3-right-distance': {
    id: 'right-common',
    prompt: '平方完成した式の $x$ に右端の3を入れます。$3/4$ を引くため、3を分母4の分数に直しましょう。',
    expression: '3=~/4',
    choices: ['12', '3', '7'],
    hint: '4で割ると3になる整数を分子に置きます。',
  },
  '5': {
    id: 'right-square',
    prompt: '右端での括弧の値 $9/4$ を二乗します。分母を二乗すると16です。分子も二乗しましょう。',
    expression: '(9/4)^2=~/16',
    choices: ['81', '18', '9'],
    hint: '分子9を自分自身と掛けます。',
    afterRows: [['外の2を掛けると $81/8$ です。次に定数項を足します。']],
  },
  'r4-left-distance': {
    id: 'left-common',
    prompt: '同じ式の $x$ に左端の1を入れます。$3/4$ を引くため、1を分母4の分数に直しましょう。',
    expression: '1=~/4',
    choices: ['4', '1', '3'],
    hint: '分子と分母が等しい分数の値を考えます。',
  },
  '6': {
    id: 'left-square',
    prompt: '左端での括弧の値 $1/4$ を二乗します。分子と分母をそれぞれ二乗しましょう。',
    expression: '(1/4)^2=1/~',
    choices: ['16', '8', '4'],
    hint: '分母4を自分自身と掛けます。',
    afterRows: [['外の2を掛けると $1/8$ です。次に定数項を足します。']],
  },
}

export const s13Overrides: Readonly<Record<string, Partial<Step>>> = {
  'r2-square-added': {
    afterRows: [
      ['一次項と定数を合わせると、平方の展開は次の形になります。', '(x-3/4)^2=x^2-(3/2)x+9/16'],
      ['平方には元の括弧になかった定数が加わります。次に、その分を補正します。'],
    ],
  },
  'r3-distribute': { afterRows: [] },
  'r3-right-distance': {
    prompt: '分母がそろいました。右端で、平方の括弧に入る値を求めましょう。',
    expression: '12/4-3/4=~',
  },
  '5': {
    prompt: '右端では、先ほど求めた $81/8$ に定数項 $15/8$ を足すと関数値になります。',
    expression: 'y=81/8+15/8=~',
  },
  'r4-left-distance': {
    prompt: '分母がそろいました。左端で、平方の括弧に入る値を求めましょう。',
    expression: '4/4-3/4=~',
  },
  '6': {
    prompt: '左端では、先ほど求めた $1/8$ に定数項 $15/8$ を足すと関数値になります。',
    expression: 'y=1/8+15/8=~',
  },
}

