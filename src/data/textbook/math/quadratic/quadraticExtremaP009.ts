type Row = readonly [prompt: string, expression?: string]

// Indices refer to the fourth-edition supplement. Keep the answered row and
// drop only the additional display of the same expression.
export const repeatedReviewRows: Readonly<Record<string, number>> = {
  's1-1-1': 0,
  's1-2-1': 0,
  's1-2-2': 0,
  's1-2-r2-distributed-correction': 0,
  's1-3-r2-factored-linear': 0,
  's1-3-1': 0,
  's2-1': 0,
  's2-2': 1,
  's2-3': 0,
  's2-5': 0,
  's3-1': 0,
  's3-r2-square-added': 0,
  's3-7': 0,
  's4-1': 0,
  's4-r3-right-sign': 0,
  's5-1-1': 0,
  's5-1-2': 0,
  's5-2-3': 0,
  's5-2-6': 0,
  's5-2-4': 0,
  's5-2-7': 0,
  's5-2-r3-lower-bound': 0,
  's5-2-5': 0,
  's5-2-8': 0,
  's6-4': 0,
  's6-r2-factored-linear': 0,
  's6-6': 0,
}

export const reviewDenominator = {
  prompt: '平方を展開すると定数項が生まれます。$1/3$ を二乗したときの分母を選びましょう。',
  afterRows: [['続いて、展開した一次項が元の式に戻るか、交差する積を確かめます。']] satisfies Row[],
}

export const reviewExpansion = [
  {
    id: 'qf2-s1-2-r5-cross-count',
    prompt: '$(x+1/3)(x+1/3)$ では、片方の $x$ ともう片方の $1/3$ の積をそれぞれ数えます。$1/3$ を係数とする $x$ の項が何個できますか。',
    expression: '(x+1/3)^2=x^2+~\\cdot (1/3)x+1/9',
    choices: ['2', '1', '3'],
    hint: '左の括弧の $x$ を使う積と、右の括弧の $x$ を使う積を考えます。',
    afterRows: [['二つを合わせると、元の括弧の一次項 $(2/3)x$ と同じです。平方には定数 $1/9$ も加わっています。']] satisfies Row[],
  },
  {
    id: 'qf2-s1-2-r5-balance-sign',
    prompt: '平方には、元の括弧になかった $1/9$ が加わります。元の式と同じ値を保つため、その $1/9$ をどう扱いますか。',
    expression: 'y=3((x+1/3)^2\\;~\\;1/9)-1',
    choices: ['−', '＋'],
    hint: '平方で増えた分と最後の $1/9$ が、合わせて0になるようにします。',
    afterRows: [['同じ量を引くので、括弧の値は変わりません。次は補正項にも外の3を掛けます。']] satisfies Row[],
  },
]
