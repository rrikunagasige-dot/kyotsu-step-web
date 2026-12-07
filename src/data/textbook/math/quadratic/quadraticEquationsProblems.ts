import { quadraticEquationCore } from './quadraticEquationCore'
import { quadraticIntersectionProblems, quadraticInequalityProblems } from './quadraticInequalityProblems'
import { quadraticEquationsReview, quadraticEquationsReferences } from './quadraticEquationsReview'

type Row = readonly [text: string, formula?: string]
type Option = string | readonly [value: string, display: string, accessibleName?: string]
export type EquationStep = readonly [
  key: string, prompt: string, formula: string | undefined, options: readonly Option[],
  hint: string, after?: readonly Row[], heading?: string, before?: readonly Row[],
]

export type EquationFigure = {
  after: string
  description: string
  a: number
  b: number
  c: number
  line?: readonly [slope: number, intercept: number]
  solutionAfter?: string
  solution?: string
  sign?: 'inside' | 'outside' | 'all' | 'single' | 'none'
  closed?: boolean
  labels?: readonly string[]
  bands?: readonly (readonly IntervalPiece[])[]
  common?: readonly IntervalPiece[]
}

export type IntervalPiece = readonly [left: number | null, right: number | null, leftIncluded: boolean, rightIncluded: boolean]

export type EquationProblem = {
  unit: number
  id: string
  label: string
  title: string
  question: string
  given?: string
  result: string
  steps: readonly EquationStep[]
  figures?: readonly EquationFigure[]
  alternate?: readonly Row[]
}

export const quadraticEquationProblems: EquationProblem[] = [
  {
    unit: 0, id: 'qf3-19-1', label: '問19 (1)', title: '因数が0になる入力を求める',
    question: '次の2次方程式を解きましょう。', given: 'x^2-2x-15=0',
    result: '解は $x=-3,5$ です。どちらも元の方程式の左辺を0にします。',
    steps: [
      ['constant-product', '二つの括弧の定数を掛けると、元の式のどの値と一致しますか。', 'AB=~',
        ['−15', '15', '−2'], '$x$ を含まない項を見ます。',
        [['積が負なので、二つの数は異符号です。']], undefined,
        [['$(x+A)(x+B)$ と置きます。$A,B$ は左右の括弧で $x$ に足す整数です。', '(x+A)(x+B)=x^2+(A+B)x+AB']]],
      ['linear-sum', '交差してできる一次項を合わせます。元の式の一次係数はいくつですか。', 'A+B=~',
        ['−2', '2', '−15'], '$Ax+Bx$ をまとめると、係数は和になります。',
        [['積と和の二つの条件を満たす組を探します。', 'AB=-15\\qquad A+B=-2']]],
      ['trial-one-fifteen', '積が $-15$ の候補 $(1,-15)$ を、和 $A+B$ に入れて確かめましょう。', '1+(-15)=~',
        ['−14', '−16', '−2'], '負の数を足すので、1から15を引きます。',
        [['和が $-2$ にならないので、この組は外します。']]],
      ['trial-three-five', '次に候補 $(3,-5)$ を、同じ和に入れましょう。', '3+(-5)=~',
        ['−2', '2', '−8'], '負の数を足すので、3から5を引きます。'],
      ['factors', '和と積の両方が元の係数に合う組を選びましょう。二数の順を入れ替えても、括弧の積は同じです。', '(A,B)=~',
        [['(3,−5)', '$(3,-5)$'], ['(−3,5)', '$(-3,5)$'], ['(1,−15)', '$(1,-15)$']],
        '試した二組の和を、元の式の一次係数と比べてください。',
        [['選んだ $A,B$ を $(x+A)(x+B)$ に戻します。', '(x+3)(x-5)=0']]],
      ['condition', 'この積が0となる条件を選んでください。', undefined,
        [['x+3=0 または x−5=0', '$x+3=0$ または $x-5=0$'], '両方が0', 'どちらも0以外'],
        'どちらか一つが0の場合に、その積がどうなるかを考えます。',
        [['二つの場合に分けましょう。'], ['左の因数', 'x+3=0'], ['右の因数', 'x-5=0']],
        undefined,
        [['一般に、一方の因数が0なら積は0です。逆に積が0のとき、一方が0でなければ、その因数で両辺を割ってもう一方が0だと分かります。']]],
      ['left-root', '左の因数が0になる場合です。両辺から3を引きましょう。', 'x=~',
        ['−3','3','0'], '左辺に $x$ だけを残すため、両辺に同じ操作をします。'],
      ['right-root', '右の因数が0になる場合です。両辺に5を足しましょう。', 'x=~',
        ['5','−5','0'], '右辺も左辺と同じだけ変えます。',
        [['因数分解した方程式 $(x+3)(x-5)=0$ に、左の根 $x=-3$ を入れます。最初の因数が0です。','(-3+3)(-3-5)=0'],
          ['同じ方程式に右の根 $x=5$ を入れます。二番目の因数が0です。','(5+3)(5-5)=0']]],
    ],
  },
  ...quadraticEquationCore,
  ...quadraticIntersectionProblems,
  ...quadraticInequalityProblems,
  ...quadraticEquationsReview,
  ...quadraticEquationsReferences,
]
