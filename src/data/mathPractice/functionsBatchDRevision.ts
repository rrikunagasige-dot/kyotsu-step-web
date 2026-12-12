import type { MathPracticeSourceQuestion } from './source'
import { both, type Copy } from './quadraticAuthoring'

type Reading = { before?: Copy[]; after?: Copy[] }

const derivations: Record<number, Record<string, Reading>> = {
  118: {
    'p1-solve': {
      before: [['円周 $x$ と半径 $y$ の関係式の両辺を $2\\pi$ で割ります。', '将周长 $x$ 与半径 $y$ 的关系式两边同除以 $2\\pi$。']],
      after: [both('$x=2\\pi y\\implies y=\\frac{x}{2\\pi}$')],
    },
    'p2-roots': {
      before: [['入力を $x=4$ に固定します。$y^2=4$ を満たす値をすべて調べます。', '把输入固定为 $x=4$，找出满足 $y^2=4$ 的所有值。']],
      after: [both('$2^2=4$'), both('$(-2)^2=4$')],
    },
    'p2-count': {
      after: [['同じ入力に異なる出力が二つあれば、一つの反例で判定できます。', '如果同一个输入对应两个不同输出，这一个反例就足以判断。']],
    },
    'p3-solve': {
      before: [['縦の長さ $x$ は正なので、面積の式の両辺を $x$ で割れます。', '长方形的竖边长 $x$ 为正，因此面积关系式两边可同除以 $x$。']],
      after: [both('$xy=1\\implies y=1/x\\quad(x>0)$')],
    },
  },
  119: {
    f0: { before: [both('$f(0)=3(0)-2$')] },
    f2: { before: [both('$f(2)=3(2)-2$')] },
    fm1: { before: [both('$f(-1)=3(-1)-2$')] },
    fa: { after: [both('$f(a)=3a-2$')] },
    'fa1-substitute': { before: [['入力の $a+1$ をひとまとまりにして、式の $x$ に代入します。', '将输入 $a+1$ 整体代入式中的 $x$。']] },
    'fa1-simplify': { before: [both('$f(a+1)=3(a+1)-2$'), both('$3(a+1)-2=3a+3-2$')] },
    g0: { before: [both('$g(0)=2(0)^2-3(0)+1$')] },
    g3: { before: [both('$g(3)=2(3)^2-3(3)+1$')] },
    gm2: { before: [both('$g(-2)=2(-2)^2-3(-2)+1$')] },
    'gma-substitute': { before: [['入力が $-a$ なので、二乗の部分にも一次の部分にも $-a$ を括弧に入れて代入します。', '输入是 $-a$，在平方项和一次项中都要把 $-a$ 放在括号里代入。']] },
    'gma-simplify': { before: [both('$2(-a)^2-3(-a)+1$')], after: [both('$g(-a)=2a^2+3a+1$')] },
    'ga1-substitute': { before: [['入力の $a-1$ を一まとまりにして、二箇所へ代入します。', '将输入 $a-1$ 整体代入两个位置。']] },
    'ga1-simplify': { after: [both('$g(a-1)=2(a-1)^2-3(a-1)+1$'), both('$g(a-1)=2a^2-7a+6$')] },
  },
  120: {
    'p1-model': { before: [['底辺と高さの積を2で割って、面積の式を作ります。', '把底乘以高再除以2，写出面积关系式。']], after: [both('$y=6x/2=3x$')] },
    'p1-domain': { before: [['$x$ は三角形の高さです。高さが0の形は三角形として扱いません。', '$x$ 是三角形的高。高为0的图形不作为三角形。']] },
    'p2-model': { before: [['全体の道のりは15。そこから既に進んだ道のりを引きます。', '总路程是15，从中减去已经走过的路程。']], after: [both('$y=15-3x$')] },
    'p2-start': { before: [['出発の瞬間は、経過時間を0として考えます。', '出发时把经过时间看作0。']] },
    'p2-end': { before: [['到着した瞬間は残りの道のりが0になるので、$15-3x=0$ を解きます。', '到达时剩余路程为0，因此解方程 $15-3x=0$。']] },
    'p2-domain': { before: [['出発した瞬間と到着した瞬間の両方を数えます。', '出发和到达的两个时刻都包括在内。']] },
  },
}

export function reviseFunctionsBatchD(sources: MathPracticeSourceQuestion[], locale: 0 | 1) {
  return sources.map(source => ({
    ...source,
    blanks: source.blanks.map(blank => {
      const reading = derivations[source.problemNo]?.[blank.id]
      if (!reading) return blank
      return {
        ...blank,
        derivation: {
          before: reading.before?.map(line => line[locale]),
          after: reading.after?.map(line => line[locale]),
        },
      }
    }),
  }))
}

export function usesRevisedFunctionLayout(questionId: string) {
  return /^math-practice-(118|119|120)$/.test(questionId)
}
