// Each row ends at one existing decision. Earlier slots are graded separately.
// The first candidate is the key. Its displayed position varies by problem and step.
export type CountingLine = { expression: string; options?: string[] }
export const calculations: Record<number, Record<string, CountingLine[]>> = {
  12: {
    'two-count': [{ expression: 'M(2)＝⌊100/2⌋＝□' }],
    'nine-count': [{ expression: 'M(9)＝⌊100/9⌋＝□' }],
    'common-step': [{ expression: 'lcm(2,9)＝□' }],
    'common-count': [{ expression: 'M(18)＝⌊100/18⌋＝□' }],
    'union-count': [{ expression: '50＋11−□', options: ['5', '11', '18', '2'] }, { expression: '50＋11−5＝□' }],
  },
  13: {
    'eight-count': [{ expression: '⌊100/8⌋＝□' }],
    'twelve-count': [{ expression: '⌊100/12⌋＝□' }],
    'non-eight-count': [{ expression: '100−□', options: ['12', '8', '4', '24'] }, { expression: '100−12＝□' }],
    'common-step': [{ expression: 'lcm(8,12)＝□' }],
    'common-count': [{ expression: '⌊100/24⌋＝□' }],
    'eight-only-count': [{ expression: '12−4＝□' }],
    'neither-count': [{ expression: '100−(□)', options: ['12＋8−4', '12＋8', '12−4', '4'] }, { expression: '100−(12＋8−4)＝□' }],
    'not-both-count': [{ expression: '100−□', options: ['4', '12', '8', '24'] }, { expression: '100−4＝□' }],
  },
  14: {
    'union-count': [{ expression: '27＋13−□', options: ['4', '13', '27', '0'] }, { expression: '27＋13−4＝□' }],
    'neither-count': [{ expression: '50−□', options: ['36', '40', '4', '27'] }, { expression: '50−36＝□' }],
    'a-only-count': [{ expression: '27−□', options: ['4', '13', '36', '0'] }, { expression: '27−4＝□' }],
  },
  15: {
    'neither-count': [{ expression: '50−□', options: ['42', '15', '3', '18'] }, { expression: '50−42＝□' }],
    'a-only-count': [{ expression: '42−□−15', options: ['3', '8', '0', '18'] }, { expression: '42−3−15＝□' }],
    'a-count': [{ expression: '24＋□', options: ['3', '8', '15', '18'] }, { expression: '24＋3＝□' }],
  },
  16: {
    'range-total': [{ expression: '1000−500＋1＝□' }],
    'multiples-eleven': [{ expression: '90−□＋1', options: ['46', '45', '44', '47'] }, { expression: '90−46＋1＝□' }],
    'non-eleven': [{ expression: '501−45＝□' }],
    'common-step': [{ expression: 'lcm(3,11)＝□' }],
    'multiples-both': [{ expression: '30−□＋1', options: ['16', '15', '14', '17'] }, { expression: '30−16＋1＝□' }],
    'eleven-only': [{ expression: '45−15＝□' }],
  },
  17: {
    'union-count': [{ expression: '60−8＝□' }],
    'both-count': [{ expression: '50＋30−52＝□' }],
    'math-only': [{ expression: '50−□', options: ['28', '8', '30', '52'] }, { expression: '50−28＝□' }],
  },
  18: {
    'a-only-percent': [{ expression: '50%−□', options: ['30%', '60%', '20%', '10%'] }, { expression: '50%−30%＝□' }],
    'neither-percent': [{ expression: '50%＋60%□30%', options: ['−', '＋', '×', '÷'] }, { expression: '50%＋60%−30%＝□', options: ['80%', '70%', '90%', '100%'] }, { expression: '50%＋60%−30%＝80%→100%−80%＝□' }],
    'household-total': [{ expression: 'N×□＝8', options: ['0.20', '0.80', '0.02', '20'] }, { expression: 'N×0.20＝8→N＝8÷0.20＝□' }],
  },
  19: {
    'both-max': [{ expression: '75≦80→□' }],
    'both-min': [{ expression: '75＋80−□', options: ['100', '80', '75', '55'] }, { expression: '75＋80−100＝□' }],
    'neither-expression': [{ expression: '100−(75＋80−x)＝□' }],
    'neither-max': [{ expression: '75−55＝□' }],
    'neither-min': [{ expression: '55−55＝□' }],
  },
  20: {
    'single-counts': [{ expression: '(M(2),M(3),M(7))＝□' }],
    'pair-counts': [{ expression: '(M(6),M(21),M(14))＝□' }],
    'triple-count': [{ expression: '⌊100/42⌋＝□' }],
    'union-total': [{ expression: '50＋33＋14−16−4−7□', options: ['＋2', '−2', '＋4', '＋0'] }, { expression: '50＋33＋14−16−4−7＋2＝□' }],
    'remaining-total': [{ expression: '50−(16＋7−□)', options: ['2', '4', '7', '0'] }, { expression: '50−(16＋7−2)＝□' }],
  },
  21: {
    'pair-sum-values': [{ expression: '(59＋21,56＋19,60＋25)＝□' }],
    'total-repetitions': [{ expression: '(b＋c)＋(c＋a)＋(a＋b) → □' }],
    'visit-count-total': [{ expression: '(80＋75＋85)÷2＝240÷2＝□' }],
    'city-counts': [{ expression: '(120−80,120−75,120−85)＝□' }],
    'triple-people': [{ expression: '68−120＋□', options: ['21＋19＋25', '21＋19', '19＋25', '21＋25'] }, { expression: '68−120＋21＋19＋25＝□' }],
  },
  22: {
    'prefix-aa': [{ expression: 'aa→□' }],
    'prefix-ab': [{ expression: 'ab→□' }],
    'prefix-ac': [{ expression: 'ac→□' }],
    'prefix-ba': [{ expression: 'ba→□' }],
    'prefix-bb': [{ expression: 'bb→□' }],
    'prefix-bc': [{ expression: 'bc→□' }],
    'prefix-ca': [{ expression: 'ca→□' }],
    'prefix-cb': [{ expression: 'cb→□' }],
  },
  23: {
    'four-throws': [{ expression: '1＋1＋1＝□' }],
    'five-throws': [{ expression: '3＋2＋1＝□' }],
    'stop-total': [{ expression: '2×(1＋3＋6)＝□' }],
  },
  24: {
    'two-total': [{ expression: '(1,5),…,(5,1)→□' }],
    'remaining-sum': [{ expression: '7−1＝□' }],
    'three-total': [{ expression: '5＋□＋3＋2＋1', options: ['4', '3', '5', '6'] }, { expression: '5＋4＋3＋2＋1＝□' }],
  },
  25: {
    'sum-five-six': [{ expression: '4＋□', options: ['5', '4', '6', '3'] }, { expression: '4＋5＝□' }],
    'sum-multiples-total': [{ expression: '2＋5＋4＋1＝□' }],
    'sum-at-most': [{ expression: '1＋2＋3＋□', options: ['4', '3', '5', '6'] }, { expression: '1＋2＋3＋4＝□' }],
    'product-at-least': [{ expression: '20÷5＝□', options: ['4', '3', '5', '6'] }, { expression: '20÷5＝4→2＋3＋3＝□' }],
  },
  26: {
    'route-repeat': [{ expression: '5×□', options: ['5', '4', '3', '1'] }, { expression: '5×5＝□' }],
    'route-distinct': [{ expression: '5×(5−□)', options: ['1', '0', '2', '4'] }, { expression: '5×(5−1)＝□' }],
  },
  27: {
    'book-pairs': [{ expression: '5×□', options: ['3', '2', '4', '5'] }, { expression: '5×3＝□' }],
    'expand-terms': [{ expression: '2×2×□', options: ['4', '2', '3', '1'] }, { expression: '2×2×4＝□' }],
  },
  28: {
    'exponent-zero': [{ expression: 'p^□＝1' }],
    'count-one': [
      { expression: '0, 1, …, a → □', options: ['a＋1', 'a', 'a−1', '2a'] },
      { expression: '＝(3＋1)(□＋1)', options: ['1', '0', '2', '5'] }, { expression: '＝(3＋1)(1＋1)＝4×2＝□' },
    ],
    'sum-one': [{ expression: '＝(1＋2＋4＋8)(1＋□)', options: ['5', '1', '2', '25'] }, { expression: '＝(1＋2＋4＋8)(1＋5)＝15×6＝□' }],
    'factor-two': [{ expression: '108＝2×54＝2²×27＝□' }],
    'count-two': [{ expression: '＝(□＋1)(3＋1)', options: ['2', '3', '4', '1'] }, { expression: '＝(2＋1)(3＋1)＝3×4＝□' }],
    'sum-two': [{ expression: '＝(1＋2＋4)(1＋3＋9＋□)', options: ['27', '12', '18', '81'] }, { expression: '＝(1＋2＋4)(1＋3＋9＋27)＝7×40＝□' }],
    'factor-three': [{ expression: '1176＝2×588＝2²×294＝2³×□', options: ['147', '294', '49', '21'] }, { expression: '1176＝2×588＝2²×294＝2³×147→147＝3×49＝3×7²→1176＝□' }],
    'count-three': [{ expression: '＝(3＋1)(□＋1)(2＋1)', options: ['1', '0', '2', '3'] }, { expression: '＝(3＋1)(1＋1)(2＋1)＝4×2×3＝□' }],
    'sum-three': [{ expression: '＝(1＋2＋4＋8)(1＋3)(1＋7＋□)', options: ['49', '14', '21', '343'] }, { expression: '＝(1＋2＋4＋8)(1＋3)(1＋7＋49)＝15×4×57＝□' }],
  },
  29: {
    'even-product': [{ expression: '9×10−□', options: ['5×5', '4×5', '9×5', '5＋5'] }, { expression: '9×10−5×5＝90−25＝□' }],
  },
  30: {
    'distinct-rolls': [{ expression: '6×5×□', options: ['4', '3', '5', '6'] }, { expression: '6×5×4＝□' }],
    'repeated-rolls': [{ expression: '6³−□', options: ['120', '36', '6', '125'] }, { expression: '6³−120＝□' }],
    'product-three': [{ expression: '6³−□³', options: ['4', '2', '3', '5'] }, { expression: '6³−4³＝□' }],
    'odd-sum-total': [{ expression: '□＋3³', options: ['3×3³', '3³', '3×3²', '2×3³'] }, { expression: '3×3³＋3³＝□' }],
  },
  31: {
    'next-edges': [{ expression: '3−1＝□' }],
    'rolling-paths': [{ expression: '3×2×2＝□' }],
    'position-total': [{ expression: '12−□×(2−1)', options: ['3', '2', '1', '6'] }, { expression: '12−3×(2−1)＝□' }],
  },
  32: {
    'fruit-complement': [{ expression: '4＋2＋2−6＝□' }],
    'fruit-total': [{ expression: '3＋3＝□' }],
  },
  33: {
    'loop-order': [{ expression: '3×2×1＝□' }],
    'loop-total': [{ expression: '6×(2×2×2)＝□' }],
  },
  34: {
    'amount-one': [{ expression: '□−1', options: ['8×5', '8×4', '7×5', '8＋5'] }, { expression: '8×5−1＝□' }],
    'fifty-exchange': [{ expression: '3＋2×3＝□' }],
    'amount-two': [{ expression: '□−1', options: ['10×3', '9×3', '10×2', '10＋3'] }, { expression: '10×3−1＝□' }],
    'amount-three': [{ expression: '350＋□', options: ['70', '50', '60', '80'] }, { expression: '350＋70＝420→420÷10＝□' }],
  },
  35: {
    'coin-equation': [{ expression: '10x＋50y＋100z＝250→□' }],
    'payment-combinations': [{ expression: '(5＋1)＋(□＋1)＋(1＋1)', options: ['3', '4', '2', '5'] }, { expression: '(5＋1)＋(3＋1)＋(1＋1)＝□' }],
  },
  36: {
    'permutation-five-three': [{ expression: 'P(5,3)＝5×4×□', options: ['3', '2', '4', '5'] }, { expression: 'P(5,3)＝5×4×3＝□' }],
    'permutation-one': [{ expression: 'P(4,1)＝□' }],
    'permutation-all': [{ expression: 'P(7,7)＝□', options: ['7!', '6!', '7', '7²'] }, { expression: 'P(7,7)＝7!＝□' }],
    'factorial-five': [{ expression: '5!＝□', options: ['5×4×3×2×1', '5×4×3', '5×5', '4×3×2×1'] }, { expression: '5!＝5×4×3×2×1＝□' }],
    'permutation-variable': [{ expression: 'P(n,3)＝n(n−1)□', options: ['(n−2)', '(n−3)', 'n', '(n＋1)'] }, { expression: 'P(n,3)＝□' }],
  },
  37: {
    'number-slots': [{ expression: '(n,r) → □' }],
    'number-order-total': [{ expression: 'P(7,5)＝7×6×5×4×3＝□' }],
    'word-total': [{ expression: 'P(8,8)＝□', options: ['8!', '7!', '8²', '2⁸'] }, { expression: 'P(8,8)＝8!＝□' }],
  },
  38: {
    'role-total': [{ expression: 'P(20,3)＝20×19×□', options: ['18', '17', '19', '20'] }, { expression: 'P(20,3)＝20×19×18＝□' }],
    'seat-total': [{ expression: 'P(□,6)', options: ['8', '6', '7', '9'] }, { expression: 'P(8,6)＝8×7×6×5×4×3＝□' }],
  },
  39: {
    'driver-all': [{ expression: '5×□', options: ['4!', '5!', '3!', '4'] }, { expression: '5×4!＝□' }],
    'driver-restricted-total': [{ expression: '□×4!', options: ['3', '4', '5', '2'] }, { expression: '3×4!＝□' }],
  },
  40: {
    'six-digit-total': [{ expression: '5×□', options: ['5!', '6!', '4!', '5'] }, { expression: '5×5!＝□' }],
    'six-digit-multiples': [{ expression: '5!＋□×4!', options: ['4', '5', '3', '6'] }, { expression: '5!＋4×4!＝120＋96＝□' }],
  },
  41: {
    'three-digit-evens': [{ expression: '4×3＋□×3＋3×3', options: ['3', '4', '2', '5'] }, { expression: '4×3＋3×3＋3×3＝□' }],
    'three-digit-multiples': [{ expression: '3!−□', options: ['2!', '3!', '1', '0'] }, { expression: '3!−2!＝4→2×4＋2×6＝□' }],
  },
  42: {
    'threshold-total': [{ expression: '□＋2×P(5,3)', options: ['3×P(4,2)', '2×P(4,2)', '3×P(5,2)', 'P(4,2)'] }, { expression: '3×P(4,2)＋2×P(5,3)＝36＋120＝□' }],
    'even-threshold-total': [{ expression: '(3＋□)×P(4,2)', options: ['2', '3', '1', '4'] }, { expression: '(3＋2)×P(4,2)＝□' }],
  },
  43: {
    'adult-block': [{ expression: '(□)!×5!', options: ['1＋3', '5＋3', '1＋5', '3'] }, { expression: '1＋3＝□' }],
    'adult-block-total': [{ expression: '4!×5!＝□' }],
    'two-blocks-total': [{ expression: '□×5!×3!', options: ['2!', '3!', '1', '4!'] }, { expression: '2!×5!×3!＝□' }],
    'children-at-ends': [{ expression: '□×6!', options: ['P(3,2)', 'C(3,2)', 'P(3,1)', '3²'] }, { expression: 'P(3,2)＝□' }],
    'ends-total': [{ expression: '6×6!＝□' }],
    'child-gaps': [{ expression: '5＋1＝□' }],
    'nonadjacent-children': [{ expression: '5!×P(6,3)＝□' }],
  },
  44: {
    'alternate-total': [{ expression: '2×4!×4!＝2×24×24＝□' }],
  },
  45: {
    'consonant-ends-total': [{ expression: '9!−□×7!', options: ['P(5,2)', 'C(5,2)', '5!', '5²'] }, { expression: '9!−P(5,2)×7!＝□' }],
    'two-between-span': [{ expression: '2＋2＝□' }],
    'two-between-total': [{ expression: '2×P(7,2)×□!', options: ['6', '5', '7', '4'] }, { expression: '2×P(7,2)×6!＝□' }],
  },
  46: {
    'first-letter-block': [{ expression: '140−5!→□' }],
    'third-letter-block': [{ expression: '20−3×3!→□' }],
    'lex-before': [{ expression: '5×5!＋4!＋3!＋2!＝□' }],
    'lex-rank': [{ expression: '632＋□', options: ['1', '0', '2', '6'] }, { expression: '632＋1→□' }],
  },
  47: {
    'hexagon-total': [{ expression: '6!÷□', options: ['6', '5', '2', '1'] }, { expression: '6!÷6＝5!＝□' }],
  },
  48: {
    'circle-total': [{ expression: '(8−□)!', options: ['1', '2', '0', '3'] }, { expression: '(8−1)!＝7!＝□' }],
  },
  49: {
    'repeat-digit-total': [{ expression: '6×6×6＝6³＝□' }],
  },
  50: {
    'hands-total': [{ expression: '3^□', options: ['5', '3', '4', '2'] }, { expression: '3^5＝□' }],
  },
  51: {
    'fixed-length-total': [{ expression: '□', options: ['2⁶', '6²', '6!', '2×6'] }, { expression: '2⁶＝□' }],
    'variable-length-total': [{ expression: '2¹＋2²＋2³＋2⁴＋2⁵＋□', options: ['2⁶', '6²', '2⁷', '2×6'] }, { expression: '2¹＋2²＋2³＋2⁴＋2⁵＋2⁶＝□' }],
  },
  52: {
    'room-groups-total': [{ expression: '2^□', options: ['7', '2', '6', '8'] }, { expression: '2^7＝□' }],
  },
  53: {
    'subset-total': [{ expression: '2^□', options: ['6', '5', '2', '7'] }, { expression: '2^6＝2×2×2×2×2×2＝□' }],
  },
  54: {
    'neighbor-total': [{ expression: '(9−1)!×□', options: ['2', '1', '9', '8'] }, { expression: '(9−1)!×2＝□' }],
    'opposite-total': [{ expression: '□', options: ['8!', '9!', '7!', '2×8!'] }, { expression: '8!＝□' }],
  },
  55: {
    'child-block-count': [{ expression: '4＋1＝□' }],
    'child-block-total': [{ expression: '(□)!×4!', options: ['4＋1−1', '4＋1', '4−1', '4＋4−1'] }, { expression: '(5−1)!×4!＝□' }],
    'alternating-circle-total': [{ expression: '(4−1)!×□', options: ['4!', '3!', '4', '5!'] }, { expression: '(4−1)!×4!＝□' }],
  },
  56: {
    'choose-ordered-line': [{ expression: 'P(8,5)＝□' }],
    'choose-circle-total': [{ expression: '6720÷5＝□' }],
  },
  57: {
    'rotate-necklace': [{ expression: '(7−1)!＝□' }],
    'necklace-total': [{ expression: '720÷□', options: ['2', '7', '6', '1'] }, { expression: '720÷2＝□' }],
  },
  58: {
    'cube-opposite-choice': [{ expression: '6−1＝□' }],
    'cube-side-orbit': [{ expression: '(4−1)!＝□' }],
    'cube-total': [{ expression: '5×6＝□' }],
  },
  59: {
    'prism-ordered-bases': [{ expression: 'P(5,2)＝□' }],
    'prism-total': [{ expression: '20×(3−1)!÷□', options: ['2', '1', '3', '4'] }, { expression: '20×(3−1)!÷2＝□' }],
  },
  60: {
    'three-digit-repeat': [{ expression: '3×□', options: ['4²', '3²', '4', '4³'] }, { expression: '3×4²＝□' }],
    'up-to-three': [{ expression: '3＋□＋48', options: ['3×4', '4²', '3²', '3＋4'] }, { expression: '3＋3×4＋48＝□' }],
    'under-123': [{ expression: '15＋4＋4＋□', options: ['3', '2', '4', '1'] }, { expression: '15＋4＋4＋3＝□' }],
  },
  61: {
    'all-subsets': [{ expression: '□', options: ['2⁹', '9²', '9!', '2×9'] }, { expression: '2⁹＝□' }],
    'fixed-elements': [{ expression: '9−□', options: ['2', '1', '0', '3'] }, { expression: '9−2＝□' }],
    'fixed-subsets': [{ expression: '2⁷＝□' }],
  },
  62: {
    'rooms-allowed-empty': [{ expression: '□', options: ['2¹⁰', '10²', '10!', '2×10'] }, { expression: '2¹⁰＝□' }],
    'named-groups-total': [{ expression: '1024−2＝□' }],
    'unnamed-groups-total': [{ expression: '1022÷□', options: ['2', '1', '10', '4'] }, { expression: '1022÷2＝□' }],
  },
  63: {
    'three-rooms-total': [{ expression: '□', options: ['3⁵', '5³', '3×5', '5!'] }, { expression: '3⁵＝□' }],
    'exactly-one-empty': [{ expression: '3×(2⁵−□)', options: ['2', '1', '3', '0'] }, { expression: '3×(2⁵−2)＝□' }],
    'named-three-total': [{ expression: '243−90−3＝□' }],
  },
  64: {
    'choose-six-three': [{ expression: 'C(6,3)＝6×5×4÷□', options: ['3!', '3', '2!', '1'] }, { expression: 'C(6,3)＝6×5×4÷3!＝□' }],
    'choose-all-seven': [{ expression: 'C(7,7)＝□' }],
    'choose-one-seven': [{ expression: 'C(7,1)＝□' }],
    'choose-zero-five': [{ expression: 'C(5,0)＝□' }],
    'choose-complement': [{ expression: 'C(50,47)＝□' }],
    'choose-large-value': [{ expression: '50×49×48÷6＝□' }],
    'choose-symbolic': [{ expression: 'C(n＋1,n−1)＝C(n＋1,□)', options: ['2', '1', '0', '3'] }, { expression: 'C(n＋1,n−1)＝C(n＋1,2)＝□' }],
  },
  65: {
    'postcards-total': [{ expression: 'C(8,5)＝□', options: ['C(8,3)', 'C(8,2)', 'C(5,3)', 'P(8,3)'] }, { expression: 'C(8,5)＝C(8,3)＝8×7×6÷6＝□' }],
    'heads-total': [{ expression: 'C(10,3)＝10×9×8÷6＝□' }],
  },
  66: {
    'heptagon-triangles': [{ expression: '□', options: ['C(7,3)', 'P(7,3)', 'C(7,2)', '7!'] }, { expression: 'C(7,3)＝□' }],
    'heptagon-quadrilaterals': [{ expression: 'C(7,4)＝□', options: ['C(7,3)', 'C(7,2)', 'P(7,3)', 'C(4,3)'] }, { expression: 'C(7,4)＝C(7,3)＝□' }],
    'diagonal-total': [{ expression: 'C(7,2)−□', options: ['7', '1', '2', '0'] }, { expression: 'C(7,2)−7＝21−7＝□' }],
  },
  67: {
    'parallelogram-total': [{ expression: 'C(6,2)×C(4,2)＝15×6＝□' }],
  },
  68: {
    'multiset-seven-total': [{ expression: '7!÷(□×2!)', options: ['3!', '3', '2!', '1'] }, { expression: '7!÷(3!×2!)＝□' }],
    'kumamoto-total': [{ expression: '8!÷(2!×□)', options: ['2!', '3!', '4!', '1'] }, { expression: '8!÷(2!×2!)＝□' }],
  },
  69: {
    'all-four-total': [{ expression: '□', options: ['C(10,4)', 'P(10,4)', 'C(6,4)', 'C(10,2)'] }, { expression: 'C(10,4)＝□' }],
    'two-of-each-total': [{ expression: 'C(6,2)×□', options: ['C(4,2)', 'P(4,2)', 'C(4,1)', 'C(6,2)'] }, { expression: 'C(6,2)×C(4,2)＝□' }],
    'at-least-one-total': [{ expression: '210−C(□,4)', options: ['6', '4', '10', '8'] }, { expression: '210−C(6,4)＝□' }],
    'both-fixed-count': [{ expression: '4−2＝□' }],
    'both-fixed-total': [{ expression: 'C(8,2)＝□' }],
    'one-in-one-out-total': [{ expression: 'C(8,3)＝□' }],
  },
  70: {
    'one-edge-third': [{ expression: '8−4＝□' }],
    'one-edge-total': [{ expression: '8×4＝□' }],
    'no-shared-edges': [{ expression: 'C(8,3)−32−8＝□' }],
  },
  71: {
    'odd-only': [{ expression: '□', options: ['C(10,3)', 'C(20,3)', 'P(10,3)', 'C(10,2)'] }, { expression: 'C(10,3)＝□' }],
    'mixed-total': [{ expression: 'C(20,3)−□×120', options: ['2', '1', '3', '0'] }, { expression: 'C(20,3)−2×120＝□' }],
    'odd-sum-total': [{ expression: 'C(10,1)×C(10,2)＋C(10,□)', options: ['3', '1', '2', '0'] }, { expression: 'C(10,1)×C(10,2)＋C(10,3)＝450＋120＝□' }],
  },
  72: {
    'unequal-two-groups': [{ expression: '□', options: ['C(12,7)', 'P(12,7)', 'C(12,6)', 'C(12,7)÷2'] }, { expression: 'C(12,7)＝□' }],
    'unequal-three-groups': [{ expression: 'C(12,6)×□', options: ['C(6,4)', 'C(12,4)', 'P(6,4)', 'C(6,3)'] }, { expression: 'C(12,6)×C(6,4)＝924×15＝□' }],
    'named-six-six': [{ expression: '□', options: ['C(12,6)', 'P(12,6)', 'C(12,6)÷2', '6!'] }, { expression: 'C(12,6)＝□' }],
    'unnamed-six-six': [{ expression: '924÷□', options: ['2!', '1', '6!', '3!'] }, { expression: '924÷2!＝□' }],
    'eight-two-two-total': [{ expression: 'C(12,8)×C(4,2)÷□', options: ['2!', '3!', '1', '4!'] }, { expression: 'C(12,8)×C(4,2)÷2!＝□' }],
    'four-triples-labels': [{ expression: 'C(12,3)×C(9,3)×C(6,3)×C(3,3)÷□', options: ['4!', '3!', '4', '3'] }, { expression: '4!＝□' }],
    'four-triples-total': [{ expression: 'C(12,3)×C(9,3)×C(6,3)×C(3,3)÷24＝□' }],
  },
  73: {
    'all-paths': [{ expression: 'L(7,5)＝□', options: ['C(12,5)', 'P(12,5)', 'C(7,5)', 'C(12,2)'] }, { expression: 'L(7,5)＝C(12,5)＝□' }],
    'via-r-total': [{ expression: 'L(3,2)×□', options: ['L(4,3)', 'L(7,5)', 'L(4,2)', 'L(3,2)'] }, { expression: 'L(3,2)×L(4,3)＝10×35＝□' }],
    'via-both-total': [{ expression: 'L(3,2)×L(1,2)×L(3,1)＝10×□×4', options: ['3', '2', '1', '4'] }, { expression: 'L(3,2)×L(1,2)×L(3,1)＝10×3×4＝□' }],
    'avoid-edge-total': [{ expression: '792−L(4,3)×1×L(2,2)＝792−35×□', options: ['6', '4', '2', '12'] }, { expression: '792−L(4,3)×1×L(2,2)＝792−35×6＝□' }],
  },
  74: {
    'even-positions-total': [{ expression: '□×4!', options: ['C(4,2)', 'P(4,2)', 'C(8,2)', 'C(4,1)'] }, { expression: 'C(4,2)×4!＝□' }],
    'relative-order-total': [{ expression: 'C(8,4)×□×C(4,2)', options: ['1', '2', '4', '4!'] }, { expression: 'C(8,4)×1×C(4,2)＝70×6＝□' }],
  },
  75: {
    'strict-total': [{ expression: '□', options: ['C(10,4)', 'P(10,4)', 'C(10,3)', '4!'] }, { expression: 'C(10,4)＝□' }],
    'weak-total': [{ expression: 'C(10,4)＋C(10,□)', options: ['3', '4', '2', '1'] }, { expression: 'C(10,4)＋C(10,3)＝210＋120＝□' }],
  },
  76: {
    'three-e-sets': [{ expression: 'C(4,1)＝□' }],
    'three-e-orders': [{ expression: '4×4!÷□', options: ['3!', '2!', '4!', '1'] }, { expression: '4×4!÷3!＝□' }],
    'two-e-sets': [{ expression: 'C(4,2)＝□' }],
    'two-e-orders': [{ expression: '6×4!÷□', options: ['2!', '3!', '4!', '1'] }, { expression: '6×4!÷2!＝□' }],
    'distinct-sets': [{ expression: '□', options: ['C(5,4)', 'P(5,4)', 'C(4,4)', 'C(5,2)'] }, { expression: 'C(5,4)＝□' }],
    'distinct-orders': [{ expression: '5×4!＝□' }],
    'all-letter-sets': [{ expression: '4＋6＋5＝□' }],
    'all-letter-orders': [{ expression: '□', options: ['16＋72＋120', '4＋6＋5', '16＋72', '72＋120'] }, { expression: '16＋72＋120＝□' }],
  },
  77: {
    'oriented-necklaces': [{ expression: 'T＝C(10,4)＝□' }],
    'paired-necklaces': [{ expression: 'F＝C(5,□)', options: ['2', '4', '1', '0'] }, { expression: 'F＝C(5,2)＝□' }],
    'all-necklaces': [{ expression: '10＋(210−10)÷2＝□' }],
    'red-gaps': [{ expression: '1＋6＝□' }],
    'gap-oriented': [{ expression: 'T＝C(7,4)＝□' }],
    'gap-symmetric': [{ expression: 'F＝C(□,2)', options: ['3', '7', '6', '4'] }, { expression: 'F＝C(3,2)＝□' }],
    'gap-necklace-total': [{ expression: '3＋(35−3)÷2＝□' }],
  },
  78: {
    'apple-separators': [{ expression: '3−1＝□' }],
    'apple-empty-total': [{ expression: 'C(5＋3−1,2)＝C(7,2)＝□' }],
    'apple-remaining': [{ expression: '□', options: ['5−3', '5＋3', '5−2', '5÷3'] }, { expression: '5−3＝□' }],
    'apple-positive-total': [{ expression: 'C(2＋2,2)＝□' }],
  },
  79: {
    'vote-total': [{ expression: 'C(8＋2,2)＝10×9÷2＝□' }],
  },
  80: {
    'nonnegative-solutions': [{ expression: 'C(□,2)', options: ['7＋2', '7＋3', '7−2', '7'] }, { expression: 'C(7＋2,2)＝□' }],
    'positive-transform': [{ expression: '(x−1)＋(y−1)＋(z−1)＝9−□', options: ['3', '1', '2', '0'] }, { expression: '9−3→□' }],
    'positive-solutions': [{ expression: '(x−1)＋(y−1)＋(z−1)＝9−3＝6→C(6＋2,2)＝□' }],
  },
  81: {
    'strict-die-total': [{ expression: '□', options: ['C(6,3)', 'P(6,3)', 'C(8,3)', '6³'] }, { expression: 'C(6,3)＝□' }],
    'weak-die-total': [{ expression: 'C(3＋5,5)＝C(8,3)＝□' }],
  },
  1: {
    'answer': [{ expression: '(20−8)＋(18−□)', options: ['8', '6', '10', '12'] }, { expression: '(20−8)＋(18−8)＝□' }],
  },
  2: {
    'answer': [{ expression: '4×5²−□', options: ['4³', '5³', '4²', '3⁴'] }, { expression: '4×5²−4³＝100−64＝□' }],
  },
  3: {
    'answer': [{ expression: '6×P(□,2)', options: ['6', '7', '5', '4'] }, { expression: '6×P(6,2)＝6×6×5＝□' }],
  },
  4: {
    'answer': [{ expression: '4!−3!×□', options: ['2', '1', '3', '4'] }, { expression: '4!−3!×2＝□' }],
  },
  5: {
    'answer': [{ expression: 'C(5,1)×C(3,2)＋C(5,2)×C(3,□)', options: ['1', '0', '3', '4'] }, { expression: 'C(5,1)×C(3,2)＋C(5,2)×C(3,1)＝15＋30＝□' }],
  },
  6: {
    'answer': [{ expression: 'm＝7−2＝5→C(5＋2,□)', options: ['2', '3', '1', '0'] }, { expression: 'm＝7−2＝5→C(5＋2,2)＝□' }],
  },
  7: {
    'answer': [{ expression: '3×C(4,□)', options: ['2', '1', '3', '0'] }, { expression: '3×C(4,2)＝□' }],
  },
}
