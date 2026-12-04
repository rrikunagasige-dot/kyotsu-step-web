export const qf01Revision5Questions: Readonly<Record<string, string>> = {
  'qf01-n01-answer': '掛け算の部分に入る式はどれですか？',
  'qf01-n02-answer': '引き算の結果はいくつですか？',
  'qf01-n04-answer': '引き算の結果はいくつですか？',
  'qf01-r3-n04-value-meaning-answer': '−10は何を表しますか？',
  'qf01-r3-n05-parenthesis-reason-answer': '入力を括弧で囲むのはなぜですか？',
  'qf01-n09-answer': '引き算の結果はいくつですか？',
  'qf01-r3-n10-square-value-answer': '平方の値はいくつですか？',
  'qf01-n10-answer': '引き算の結果はいくつですか？',
  'qf01-r3-n12c-constant-product-answer': '定数項はどの積から出てきましたか？',
  'qf01-n12-answer': '文字の項をまとめた係数はいくつですか？',
  'qf01-r3-n14-boundary-answer': '周の長さを求めるとき、何を足しますか？',
  'qf01-r3-n14-perimeter-expression-answer': '同じ文字の項をまとめると、どの式になりますか？',
  'qf01-r3-n16-target-answer': '左辺に残したい量はどれですか？',
  'qf01-n17-answer': '縦と横はどの条件を満たす必要がありますか？',
  'qf01-n19-answer': '縦と横の条件を同時に満たす範囲はどれですか？',
  'qf01-n22-answer': '横の長さが入る範囲はどれですか？',
}

export const qf01Revision5Prose: Readonly<Record<string, string>> = {
  'qf01-r3-c1-s01-p03': '積は8です。続けて6を引きます。',
  'qf01-r3-c1-s02-p02': '積は−4です。元の規則にある6を引きます。',
  'qf01-r3-c2-s05-p02': '入力を元の式に入れます。平方と、その後の引き算がどこにあるかを確かめます。',
  'qf01-r3-c2-s05-p04': '平方の値を元の式に戻します。外側の引き算は残っています。',
  'qf01-r3-c2-s06-m03': '平方部分の結果を元の関数の式へ返す。',
  'qf01-r3-c2-s06-p09': '求めたいのは平方部分そのものではなく、f(a-1)でした。元の関数の式に平方部分の結果を戻し、外側の−1まで計算します。',
  'qf01-r3-c3-s07-p05': '同じ文字で表した辺どうしをまとめます。まず、縦の辺が何本分あるかを式に入れます。',
  'qf01-r3-c3-s07-p07': '等式の両辺を0でない同じ数で割っても、等式は成り立ちます。左辺の係数がそれぞれ1になる数を選びます。',
  'qf01-r3-c3-s08-p04': '不等号の両側に同じ項を足して、左辺の−xを打ち消します。その後、xを左側から読む形に直します。',
  'qf01-r3-c3-s09-p03': '横の長さは、20から正の長さxを引いて求めます。',
}

// Show only after the common-divisor decision, before the right-hand value.
export const qf01Revision5AfterDivisorProse = '左辺の2xと2yをそれぞれ2で割ると、xとyの和になります。'

export function qf01Revision5SlotTemplate(template: string) {
  const exponent = template.includes('^{§0§}')
  const unresolved = template.replace('^{§0§}', '§0§')
  let markers = 0
  const source = unresolved.replaceAll('§0§', () => markers++ === 0 ? '§0§' : '§1§')
  return { source, exponent, repeated: markers > 1 }
}
