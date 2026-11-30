export type GeometryInputGrade = 'correct' | 'incorrect' | 'format' | 'empty'
export type GeometryInputMode = 'fraction' | 'radical'

const from = '０１２３４５６７８９＋－／＊（）ｓｑｒｔ　−×÷'
const to = '0123456789+-/*()sqrt -*/'
const signedInteger = '[+-]?[0-9]+'
const integerPattern = new RegExp('^'+signedInteger+'
const fractionPattern = new RegExp('^('+signedInteger+')\\s*/\\s*('+signedInteger+')$')
const simpleRadical = new RegExp(
  '^([+-]?)\\s*(?:([0-9]+)\\s*\\*?\\s*)?(?:' +
  '√\\s*([0-9]+)|(?:√|sqrt)\\s*\\(\\s*('+signedInteger+')(?:\\s*/\\s*('+signedInteger+'))?\\s*\\))' +
  '(?:\\s*/\\s*('+signedInteger+'))?$'
)

function normalize(value: string) {
  return Array.from(value, character => {
    const index = from.indexOf(character)
    return index < 0 ? character : to[index]
  }).join('').trim()
}

function compare(a: bigint, b: bigint, c: bigint, d: bigint): GeometryInputGrade {
  return a * d === c * b ? 'correct' : 'incorrect'
}

function factoredSquare(input: string) {
  const [, sign, coefficient = '1', bare, numerator, denominator = '1', divisor = '1'] =
    input.match(simpleRadical) ?? []
  if (bare === undefined && numerator === undefined) return undefined
  let top = BigInt(bare ?? numerator!)
  let bottom = BigInt(denominator)
  const outerDivisor = BigInt(divisor)
  if (bottom === 0n || outerDivisor === 0n) return 'format'
  if (bottom < 0n) {
    top = -top
    bottom = -bottom
  }
  if (top < 0n) return 'format'
  const factor = BigInt(coefficient)
  return {
    numerator: factor * factor * top,
    denominator: outerDivisor * outerDivisor * bottom,
    negative: (sign === '-') !== (outerDivisor < 0n),
  }
}

function rationalSquare(input: string) {
  const fraction = input.match(fractionPattern)
  if (!fraction && !integerPattern.test(input)) return undefined
  const numerator = BigInt(fraction?.[1] ?? input)
  const denominator = BigInt(fraction?.[2] ?? '1')
  if (denominator === 0n) return 'format'
  return {
    numerator: numerator * numerator,
    denominator: denominator * denominator,
    negative: (numerator < 0n) !== (denominator < 0n),
  }
}

// A missing result delegates an expression to the exact evaluator.
export function gradeCommonInput(value: string, mode: GeometryInputMode, expectedValue: string): GeometryInputGrade | undefined {
  if (value.length > 256) return 'format'
  const input = normalize(value)
  if (!input) return 'empty'
  if (mode === 'fraction') {
    const match = input.match(fractionPattern)
    const target = expectedValue.match(fractionPattern)
    if (!target) return undefined
    if (!match || BigInt(match[2]) === 0n) return 'format'
    return compare(BigInt(match[1]), BigInt(match[2]), BigInt(target[1]), BigInt(target[2]))
  }

  if (incompleteRadical.test(input) || ambiguousSimpleDenominator.test(input)) return 'format'
  const reciprocal = input.match(/^1\s*\/\s*\((.+)\)$/)
  const expression = reciprocal?.[1] ?? input
  const actual = factoredSquare(expression) ?? rationalSquare(expression)
  const target = factoredSquare(expectedValue)
  if (actual === 'format') return 'format'
  if (!actual || !target || target === 'format') return undefined
  if (reciprocal && actual.numerator === 0n) return 'format'
  if (actual.negative !== target.negative) return 'incorrect'
  return reciprocal
    ? compare(actual.denominator, actual.numerator, target.numerator, target.denominator)
    : compare(actual.numerator, actual.denominator, target.numerator, target.denominator)
}
)
const incompleteRadical = /(?:√|sqrt|[+*/(-])\s*$/
const ambiguousSimpleDenominator = /^[+-]?[0-9]+\s*\/\s*[+-]?[0-9]+\s*(?:√|sqrt)/
const fractionPattern = new RegExp('^('+signedInteger+')\\s*/\\s*('+signedInteger+')$')
const simpleRadical = new RegExp(
  '^([+-]?)\\s*(?:([0-9]+)\\s*\\*?\\s*)?(?:' +
  '√\\s*([0-9]+)|(?:√|sqrt)\\s*\\(\\s*('+signedInteger+')(?:\\s*/\\s*('+signedInteger+'))?\\s*\\))' +
  '(?:\\s*/\\s*('+signedInteger+'))?$'
)

function normalize(value: string) {
  return Array.from(value, character => {
    const index = from.indexOf(character)
    return index < 0 ? character : to[index]
  }).join('').trim()
}

function compare(a: bigint, b: bigint, c: bigint, d: bigint): GeometryInputGrade {
  return a * d === c * b ? 'correct' : 'incorrect'
}

function factoredSquare(input: string) {
  const [, sign, coefficient = '1', bare, numerator, denominator = '1', divisor = '1'] =
    input.match(simpleRadical) ?? []
  if (bare === undefined && numerator === undefined) return undefined
  let top = BigInt(bare ?? numerator!)
  let bottom = BigInt(denominator)
  const outerDivisor = BigInt(divisor)
  if (bottom === 0n || outerDivisor === 0n) return 'format'
  if (bottom < 0n) {
    top = -top
    bottom = -bottom
  }
  if (top < 0n) return 'format'
  const factor = BigInt(coefficient)
  return {
    numerator: factor * factor * top,
    denominator: outerDivisor * outerDivisor * bottom,
    negative: (sign === '-') !== (outerDivisor < 0n),
  }
}

// A missing result delegates to the same exact evaluator used by the local app.
// Every directly graded radical has only one square root and a known sign.
export function gradeCommonInput(value: string, mode: GeometryInputMode, expectedValue: string): GeometryInputGrade | undefined {
  if (value.length > 256) return 'format'
  const input = normalize(value)
  if (!input) return 'empty'
  if (mode === 'fraction') {
    const match = input.match(fractionPattern)
    const target = expectedValue.match(fractionPattern)
    if (!target) return undefined
    if (!match || BigInt(match[2]) === 0n) return 'format'
    return compare(BigInt(match[1]), BigInt(match[2]), BigInt(target[1]), BigInt(target[2]))
  }

  const reciprocal = input.match(/^1\s*\/\s*\((.+)\)$/)
  const actual = factoredSquare(reciprocal ? reciprocal[1] : input)
  const target = factoredSquare(expectedValue)
  if (actual === 'format') return 'format'
  if (!actual || !target || target === 'format') return undefined
  if (reciprocal && actual.numerator === 0n) return 'format'
  if (actual.negative !== target.negative) return 'incorrect'
  return reciprocal
    ? compare(actual.denominator, actual.numerator, target.numerator, target.denominator)
    : compare(actual.numerator, actual.denominator, target.numerator, target.denominator)
}
