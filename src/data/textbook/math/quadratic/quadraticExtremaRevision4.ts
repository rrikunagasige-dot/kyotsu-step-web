type VisibleRow = readonly [prompt: string, expression?: string]

type ScriptStep = {
  id: string
  prompt: string
  expression: string
  hint: string
  spacing?: 'purpose' | 'ordinary'
  equationGroup?: string
  answer?: string
  distractors?: readonly string[]
  afterRows?: readonly VisibleRow[]
}

const squareExpansion = 'qf2-q18-r4-cross-operator'
const correctionDistribution = 'qf2-q18-r4-distribution-operator'

export const extremaRevision4ApplicationScript: {
  question: string
  steps: readonly ScriptStep[]
  result: string
} = {
  question: '幅$12$ cmの板を、端からある距離のところで直角に折って水路を作ります。切り口の面積が最も大きくなる折る位置と、その面積を求めましょう。',
  steps: [
    {
      id: '1',
      prompt: '板の幅$12$ cmを二つに分けます。折る位置までを $x$ cmとすると、残った辺の長さをどう表せますか。',
      expression: '12\\;~\\;x',
      hint: '全体の長さから、すでに $x$ cmとした部分を除きます。',
      afterRows: [['残った辺の長さが決まりました。図にもこの長さを記入します。']],
    },
    {
      id: 'r4-domain-positive',
      spacing: 'purpose',
      prompt: '断面が三角形になるには、二辺の長さがどちらも正です。$x>0$ と合わせるもう一つの条件を作ります。',
      expression: '12-x\\;~\\;0',
      answer: '＞',
      distractors: ['＝', '＜'],
      hint: '長さが$0$になると、切り口に面積ができません。',
      afterRows: [['この条件から、折る位置 $x$ の範囲を求めます。']],
    },
    {
      id: '2',
      prompt: '$12-x>0$ の両辺に $x$ を加えます。先ほどの $x>0$ と合わせましょう。',
      expression: '0<x<~',
      hint: '残った辺がなくなるのは、折る位置までの長さが板の幅に達するときです。',
      afterRows: [['両端では三角形がつぶれるので、範囲に含めません。']],
    },
    {
      id: '3',
      spacing: 'purpose',
      prompt: '断面の面積を $y$ cm²とします。二辺は直角を挟みます。この二辺を底辺と高さにした三角形の面積を作りましょう。',
      expression: 'y=(~)\\,x(12-x)',
      hint: '同じ底辺と高さの長方形を考え、三角形がそのうちどれだけを占めるか考えます。',
    },
    {
      id: 'r4-product-factor',
      spacing: 'purpose',
      prompt: '面積を二次式に直すため、まず $x$ を括弧の二項それぞれに掛けます。',
      expression: 'x(12-x)=12x-x\\cdot ~',
      answer: 'x',
      distractors: ['12', '1'],
      hint: '二つ目は、括弧の外の $x$ と、括弧の中の引かれる項との積です。',
      afterRows: [['', '=12x-x^2'], ['次に全体を $\\frac{1}{2}$ 倍します。']],
    },
    {
      id: 'r4-linear-distribution',
      prompt: '$\\frac{1}{2}$ は、展開した二項の両方に掛かります。一次項の係数を求めましょう。',
      expression: 'y=\\frac{1}{2}(12x-x^2)=-\\frac{1}{2}x^2+~x',
      answer: '6',
      distractors: ['12', '24'],
      hint: '$12x$ の係数を半分にします。文字 $x$ は残します。',
    },
    {
      id: 'r3-factor',
      spacing: 'purpose',
      prompt: '平方完成するため、二次の係数を括弧の外に出します。括弧の外を掛け戻して元の一次項になる数を選びましょう。',
      expression: 'y=-\\frac{1}{2}(x^2-~x)',
      hint: '括弧の前の $-\\frac{1}{2}$ と、引かれる一次項を掛けて $+6x$ に戻します。',
      afterRows: [['ここからは、括弧の中だけを考えます。']],
    },
    {
      id: '4',
      prompt: '$(x-u)^2$ を開くと、一次項は $-2ux$ です。一次項を $-12x$ に合わせるため、係数の半分を求めます。',
      expression: '-12\\div 2=-~',
      hint: '平方を開くと交差する積が二つあります。',
      afterRows: [['作る平方は $(x-6)^2$ です。']],
    },
    {
      id: 'r4-cross-operator',
      equationGroup: squareExpansion,
      prompt: '$(x-6)(x-6)$ の交差する二つの積を合わせます。二次項と一次項をつなぐ符号を選びましょう。',
      expression: '(x-6)^2=x^2\\;~\\;2\\cdot 6x+(-6)^2',
      answer: '−',
      distractors: ['＋'],
      hint: '$x\\cdot(-6)$ と $(-6)\\cdot x$ は、どちらも負の一次項です。',
      afterRows: [['一次項は $-12x$ です。定数部分は $(-6)^2$ のままにしておきます。']],
    },
    {
      id: 'r2-square-added',
      equationGroup: squareExpansion,
      prompt: '残る定数は、括弧の中の $-6$ を二回掛けたものです。',
      expression: '(x-6)^2=x^2-12x+~',
      hint: '定数 $-6$ を二つ並べ、その積を求めます。',
      afterRows: [['平方を作ると $36$ が加わります。']],
    },
    {
      id: 'r3-balance',
      prompt: 'このままでは元の式より $36$ 大きくなります。元の式と同じ値になるように、次の $36$ の前の符号を選びましょう。',
      expression: 'x^2-12x=x^2-12x+36\\;~\\;36',
      hint: '前の $+36$ と合わせると $0$ になるようにします。',
      afterRows: [['', '=(x-6)^2-36'], ['これを面積の式へ戻します。']],
    },
    {
      id: 'r4-distribution-operator',
      equationGroup: correctionDistribution,
      prompt: '外の $-\\frac{1}{2}$ は平方と補正項の両方に掛かります。補正項に掛けた結果の符号を選びましょう。',
      expression: '-\\frac{1}{2}((x-6)^2-36)=-\\frac{1}{2}(x-6)^2\\;~\\;\\frac{36}{2}',
      answer: '＋',
      distractors: ['−'],
      hint: '補正項の $-36$ に掛ける数も負です。',
    },
    {
      id: 'r2-distributed-correction',
      equationGroup: correctionDistribution,
      prompt: '補正分の大きさを計算します。',
      expression: 'y=-\\frac{1}{2}(x-6)^2+~',
      hint: '手前の式の $\\frac{36}{2}$ を計算します。',
    },
    {
      id: 'r4-upper-bound',
      spacing: 'purpose',
      prompt: '平方は$0$以上です。その平方に負の係数を掛けた項は、$0$ とどう比べられますか。定義域のすべての $x$ で成り立つものを選びましょう。',
      expression: '-\\frac{1}{2}(x-6)^2\\;~\\;0',
      answer: '≤',
      distractors: ['≥', '＜'],
      hint: '平方が$0$になる場合も含めます。平方が正のときは負の係数を掛けます。',
      afterRows: [['面積の式に戻ると、すべての $x$ について次の上限が得られます。', 'y\\le 18'],
        ['$18$ に達するには、平方部分が $0$ になる必要があります。']],
    },
    {
      id: '5',
      prompt: '平方の中が$0$になる折る位置を選びましょう。',
      expression: 'x=~',
      hint: '$x-6=0$ を解き、開区間に入ることを確認しましょう。',
      afterRows: [['$0<6<12$ なので、この位置で実際に折れます。']],
    },
    {
      id: '6',
      prompt: '折る位置を平方完成した面積の式に代入し、面積を求めましょう。',
      expression: 'y=-\\frac{1}{2}(6-6)^2+18=~',
      hint: '平方の中を先に計算しましょう。',
    },
  ],
  result: '端から$6$ cmのところで折ると、切り口の面積は最大の$18$ cm²になります。',
}
