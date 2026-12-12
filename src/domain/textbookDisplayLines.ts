import { n12CostDisplayLines } from './n12CostDisplay'

const da09VarianceDisplay = new Map([
  ['(2²＋4²＋a²)/3−((2＋4＋a)/3)²＝8/3', '\\begin{aligned}&\\dfrac{2^2+4^2+a^2}{3}\\\\&{}-\\left(\\dfrac{2+4+a}{3}\\right)^2=\\dfrac{8}{3}\\end{aligned}'],
  ['(2²＋4²＋a²)/3＝8/3', '\\dfrac{2^2+4^2+a^2}{3}=\\dfrac{8}{3}'],
  ['((2＋4＋a)/3)²＝8/3', '\\left(\\dfrac{2+4+a}{3}\\right)^2=\\dfrac{8}{3}'],
])

const da08FourTossesDisplay = new Map([
  ['1/16', '\\dfrac{1}{16}'],
  ['1/4', '\\dfrac{1}{4}'],
  ['2/16', '\\dfrac{2}{16}'],
])

const da06CorrelationDisplay = new Map([
  ['1/2', '\\dfrac{1}{2}'],
  ['1/3', '\\dfrac{1}{3}'],
  ['3/4', '\\dfrac{3}{4}'],
])

const da06DenominatorDisplay = new Map([
  ['2/3', '\\dfrac{2}{3}'],
  ['4/9', '\\dfrac{4}{9}'],
  ['√(2/3)', '\\sqrt{\\dfrac{2}{3}}'],
])

const dataAnalysisRatioDisplay = new Map([
  ['(3+5)/10', '\\dfrac{3+5}{10}'],
  ['(3+5)/12', '\\dfrac{3+5}{12}'],
  ['5/12', '\\dfrac{5}{12}'],
  ['12/(3+5)', '\\dfrac{12}{3+5}'],
])

const da02AverageDisplay = new Map([
  ['(12.5×2＋17.5×3＋22.5×5＋27.5×2)÷12', '\\dfrac{T}{12}'],
  ['(12.5＋17.5＋22.5＋27.5)÷4', '\\dfrac{12.5+17.5+22.5+27.5}{4}'],
  ['(12.5×2＋17.5×3＋22.5×5＋27.5×2)÷4', '\\dfrac{T}{4}'],
  ['(12.5×2＋17.5×3＋22.5×5＋27.5×2)÷5', '\\dfrac{T}{5}'],
])

export type TextbookChoiceDisplayPart = { math: string } | { text: string }

const da13CoordinateDisplay = new Map<string, readonly { text: string }[]>([
  ['(0.7, 1,127)', [{ text: '横軸 0.7℃、' }, { text: '縦軸 1,127円' }]],
  ['(1,127, 0.7)', [{ text: '横軸 1,127℃、' }, { text: '縦軸 0.7円' }]],
  ['(28.4, 1,673)', [{ text: '横軸 28.4℃、' }, { text: '縦軸 1,673円' }]],
])

const dataAnalysisChoiceParts = new Map<string, ReadonlyMap<string, readonly TextbookChoiceDisplayPart[]>>([
  ['da13-03', da13CoordinateDisplay],
  ['da02-r044-new-mean', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ["\\frac{S'}{5}", [{ math: "\\dfrac{S'}{5}" }]],
    ['\\frac{\\Delta S}{5}', [{ math: '\\dfrac{\\Delta S}{5}' }]],
    ['\\frac{37}{5}', [{ math: '\\dfrac{37}{5}' }]],
  ])],
  ['da02-r037-subtotal-meaning', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ["その階級の5人分の通学時間の合計の見積もり", [{ text: "その階級の" }, { text: "5人分の" }, { text: "通学時間の" }, { text: "合計の見積もり" }]],
    ["その階級の1人分の通学時間の見積もり", [{ text: "その階級の" }, { text: "1人分の" }, { text: "通学時間の" }, { text: "見積もり" }]],
    ["その階級の5人分の実際の通学時間の合計", [{ text: "その階級の" }, { text: "5人分の" }, { text: "実際の" }, { text: "通学時間の合計" }]],
  ])],
  ['da04-03', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ["(4＋0＋4)÷3", [{ math: "\\dfrac{4+0+4}{3}" }]],
    ["(−2＋0＋2)÷3", [{ math: "\\dfrac{-2+0+2}{3}" }]],
    ["(4＋0＋4)÷2", [{ math: "\\dfrac{4+0+4}{2}" }]],
  ])],
  ['da04-05', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ["0", [{ math: "0" }]],
    ["−2m", [{ math: "-2m" }]],
    ["＋2m²", [{ math: "+2m^2" }]],
    ["−2m²", [{ math: "-2m^2" }]],
  ])],
  ['da04-06', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ["41/3−9＝14/3", [{ math: "\\dfrac{41}{3}-9" }]],
    ["41/3−3", [{ math: "\\dfrac{41}{3}-3" }]],
    ["41/3", [{ math: "\\dfrac{41}{3}" }]],
    ["9−41/3", [{ math: "9-\\dfrac{41}{3}" }]],
  ])],
  ['da04-09', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ["常に同じ", [{ text: "常に同じ" }]],
    ["b倍", [{ math: "b" }, { text: "倍" }]],
    ["a²倍", [{ math: "a^2" }, { text: "倍" }]],
    ["a倍", [{ math: "a\\text{倍}" }]],
  ])],
  ['da04-11', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ["5/9倍", [{ math: "\\dfrac{5}{9}" }, { text: "倍" }]],
    ["9/5倍", [{ math: "\\dfrac{9}{5}" }, { text: "倍" }]],
    ["25/81倍", [{ math: "\\dfrac{25}{81}" }, { text: "倍" }]],
    ["32倍", [{ math: "32" }, { text: "倍" }]],
  ])],
  ['da06-02', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ["1", [{ math: "1" }]],
    ["1/3", [{ math: "\\dfrac{1}{3}" }]],
  ])],
  ['da06-08', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ["−1/2", [{ math: "-\\dfrac{1}{2}" }]],
    ["＋2", [{ math: "+2" }]],
    ["−1", [{ math: "-1" }]],
    ["1/2", [{ math: "\\dfrac{1}{2}" }]],
  ])],
  ['da06-09', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ['rは1以下', [{ math: 'r\\leq1' }]],
    ['rは1以上', [{ math: 'r\\geq1' }]],
    ['rは必ず0', [{ math: 'r' }, { text: ' は必ず ' }, { math: '0' }]],
    ['rは−1以下', [{ math: 'r\\leq-1' }]],
  ])],
  ['da06-10', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ['すべて0', [{ text: 'すべて' }, { math: '0' }]],
    ['平均は0だが、一部は正にも負にもなる', [
      { text: '平均は' }, { math: '0' }, { text: 'だが、一部は' }, { text: '正にも負にもなる' },
    ]],
    ['すべて2', [{ text: 'すべて' }, { math: '2' }]],
  ])],
  ['da08-01', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ["各回の表の確率は1/2で、互いに独立", [{ text: "各回の表の確率は" }, { math: "\\dfrac{1}{2}" }, { text: "で、互いに独立" }]],
    ["各回の表の確率は1/2で、直前の面が次にも出る", [
      { text: "各回の表の確率は" }, { math: "\\dfrac{1}{2}" }, { text: "で、直前の面が" }, { text: "次にも出る" },
    ]],
    ["各回の表の確率は1/4で、互いに独立", [{ text: "各回の表の確率は" }, { math: "\\dfrac{1}{4}" }, { text: "で、互いに独立" }]],
  ])],
  ['da08-04', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ["この基準では棄却せず、判断を保留する", [{ text: "棄却せず、" }, { text: "判断を保留します。" }]],
    ["棄却する", [{ text: "棄却します" }]],
    ["公平だと証明できた", [{ text: "公平と確定します" }]],
  ])],
  ['da08-r035-test-decision', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ["帰無仮説を棄却する", [{ text: "棄却" }, { text: "します。" }]],
    ["棄却せずに判断を保留する", [{ text: "棄却せず、判断を保留します" }]],
    ["カードの効果が確実だと結論づける", [{ text: "カードの効果を確実と結論づけます" }]],
  ])],
  ['da08-05', new Map<string, readonly TextbookChoiceDisplayPart[]>([
    ["棄却します", [{ text: "棄却" }, { text: "します。" }]],
  ])],
])

const da02AverageChoiceNames = new Map([
  ['(12.5×2＋17.5×3＋22.5×5＋27.5×2)÷5', 'Tを5で割る'],
  ['(12.5＋17.5＋22.5＋27.5)÷4', '12.5、17.5、22.5、27.5を足して4で割る'],
  ['(12.5×2＋17.5×3＋22.5×5＋27.5×2)÷4', 'Tを4で割る'],
  ['(12.5×2＋17.5×3＋22.5×5＋27.5×2)÷12', 'Tを12で割る'],
])

export function textbookChoiceAccessibleName(itemId: string, value: string): string {
  if (itemId === 'da13-03') {
    return da13CoordinateDisplay.get(value)?.map(part => part.text).join('') ?? value
  }
  if (itemId === 'da08-r060-four-threshold' || itemId === 'da08-r060-five-threshold'
    || itemId === 'da08-r060-card-threshold' || itemId === 'da08-redesign-decision-relation') {
    if (value === '<') return 'より小さい'
    if (value === '>') return 'より大きい'
    if (value === '=') return '等しい'
    if (value === '\\le') return '以下'
    if (value === '\\ge') return '以上'
  }
  if (itemId === 'da08-redesign-two-toss-product') {
    if (value === '\\times') return '掛ける'
    if (value === '+') return '足す'
    if (value === '\\div') return '割る'
  }
  if (itemId === 'da08-04' || itemId === 'da08-r035-test-decision') {
    return dataAnalysisChoiceParts.get(itemId)?.get(value)?.map(part => 'text' in part ? part.text : part.math).join('').replace(/。$/, '') ?? value
  }
  return itemId === 'da02-07' ? da02AverageChoiceNames.get(value) ?? value : value
}

export function dataAnalysisChoiceDisplay(itemId: string, value: string): readonly TextbookChoiceDisplayPart[] | undefined {
  return dataAnalysisChoiceParts.get(itemId)?.get(value)
}

/**
 * Display-only row layout for approved staged math derivations.
 * Canonical answers, comparison signs and grading strings never change.
 */
export function textbookDisplayLines(itemId: string, value: string): string[] {
  if (itemId === 'da01-06') return [dataAnalysisRatioDisplay.get(value) ?? value]
  if (itemId === 'da02-07') return [da02AverageDisplay.get(value) ?? value]
  if (itemId === 'da09-01') return [da09VarianceDisplay.get(value) ?? value]
  if (itemId === 'da12-01' && value === '8/3') return ['\\dfrac{8}{3}']
  if (itemId === 'da08-03') return [da08FourTossesDisplay.get(value) ?? value]
  if (itemId === 'da06-04') return [da06CorrelationDisplay.get(value) ?? value]
  if (itemId === 'da06-r007-denominator') return [da06DenominatorDisplay.get(value) ?? value]
  // P-004-R3: one specific long original-source choice, three independent facts.
  // Visual line breaks only; grading, stored answer and other items are unchanged.
  if (itemId === 'n07-09') return value.split(',\\;')
  // P-004-R4: three operation-and-result choices wrap only on presentation.
  if (['n11-13', 'n14-14', 'n14-15'].includes(itemId)) return value.split(',\\quad')
  // W-MATH-011/P-001: five proof decisions show sign/reason on separate rows.
  if (['n11-wm011-q02-compare', 'n11-wm011-q03-positive', 'n11-03',
    'n11-wm011-q03-zero', 'n11-wm011-q04-fraction'].includes(itemId)) return value.split(',\\quad')
  // P-004-R5: one cognitive operation plus one justified result per item.
  if (['n06-15', 'n08-10', 'n13-08'].includes(itemId)) return value.split(',\\quad')
  if (itemId === 'n09-08') {
    // Cover correct and distractor options, preserving the exact comparison operators.
    const match = /^1\.41\^2=(\d+\.\d+)([<>])2([<>])(\d+\.\d+)=1\.42\^2$/.exec(value)
    if (match) {
      const [, left, leftSign, rightSign, right] = match
      return [`1.41^2=${left}`, `${left}${leftSign}2${rightSign}${right}`, `${right}=1.42^2`]
    }
  }
  return n12CostDisplayLines(itemId, value)
}
