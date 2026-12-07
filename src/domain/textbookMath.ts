export function stripTextbookMarkdown(value: string) {
  return value
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim()
}

function normalizeSubscriptSequence(value: string) {
  const map: Record<string, string> = {
    '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9',
    'ₓ':'x','ᵧ':'y','ₜ':'t',
  }
  return [...value].map((char) => map[char] ?? char).join('')
}

function normalizeUnicodeRadicals(value: string) {
  let result = ''
  let index = 0

  while (index < value.length) {
    if (value[index] !== '√') {
      result += value[index]
      index += 1
      continue
    }

    if (value[index + 1] === '(') {
      let depth = 0
      let closingIndex = -1

      for (let cursor = index + 1; cursor < value.length; cursor += 1) {
        if (value[cursor] === '(') depth += 1
        if (value[cursor] === ')') {
          depth -= 1
          if (depth === 0) {
            closingIndex = cursor
            break
          }
        }
      }

      if (closingIndex !== -1) {
        const radicand = value.slice(index + 2, closingIndex)
        result += `\\sqrt{${normalizeUnicodeRadicals(radicand)}}`
        index = closingIndex + 1
        continue
      }
    }

    const unwrapped = value.slice(index + 1).match(/^([A-Za-z0-9Δθ⃗̄₀₁₂₃₄₅₆₇₈₉ₓᵧₜ²³_]+)/)
    if (unwrapped) {
      result += `\\sqrt{${unwrapped[1]}}`
      index += unwrapped[1].length + 1
      continue
    }

    result += '√'
    index += 1
  }

  return result
}

function fractionArgumentGroups(source: string): Set<number> {
  const groups = new Set<number>()

  for (const command of source.matchAll(/\\[dt]?frac(?![A-Za-z])/g)) {
    let cursor = command.index + command[0].length
    for (let argument = 0; argument < 2; argument += 1) {
      while (cursor < source.length && /\s/.test(source[cursor])) cursor += 1
      if (source[cursor] !== '{') {
        // An unbraced argument is one TeX token, as in \frac1{12}.
        const control = source.slice(cursor).match(/^\\(?:[A-Za-z]+|.)/)
        cursor += control?.[0].length ?? 1
        continue
      }

      groups.add(cursor)
      let depth = 1
      cursor += 1
      while (cursor < source.length && depth > 0) {
        const token = source[cursor]
        if (token === '\\') {
          const control = source.slice(cursor).match(/^\\(?:[A-Za-z]+|.)/)
          cursor += control?.[0].length ?? 1
          continue
        }
        if (token === '{') depth += 1
        if (token === '}') depth -= 1
        cursor += 1
      }
    }
  }

  return groups
}

export function normalizeTextbookMath(value: string) {
  let next = stripTextbookMarkdown(value)

  // Plain finite-set literals like {1,4} need escaped TeX braces.
  // Never reinterpret grouping braces used by LaTeX commands (\\overline{A},
  // \\sqrt{2}, \\frac{a}{b}, etc.) or superscripts/subscripts as sets.
  const fractionGroups = fractionArgumentGroups(next)
  next = next.replace(/\{([\-0-9A-Za-z,+\s]+)\}/g, (match, members: string, offset: number, source: string) => {
    if (fractionGroups.has(offset)) return match
    const before = source.slice(0, offset)
    if (before.endsWith('\\') || /\\[A-Za-z]+\*?$/.test(before) || /[_^]$/.test(before)) return match
    // A two-argument TeX command has a second group after the first closing brace.
    if (/\\[A-Za-z]+\*?\{[^{}]*\}$/.test(before)) return match
    return `\\{${members}\\}`
  })
  next = normalizeUnicodeRadicals(next)

  next = next
    .replace(/overline\(([^()]*)\)/g, '\\overline{$1}')
    .replace(/\s*∩\s*/g, ' \\cap ')
    .replace(/\s*∪\s*/g, ' \\cup ')
    .replace(/\s*∈\s*/g, ' \\in ')
    .replace(/\s*∉\s*/g, ' \\notin ')
    .replace(/Δ([A-Za-z])⃗([₀₁₂₃₄₅₆₇₈₉ₓᵧₜ]+)/g, (_, base: string, sub: string) => `\\Delta \\vec{${base}}_{${normalizeSubscriptSequence(sub)}}`)
    .replace(/([A-Za-z])⃗([₀₁₂₃₄₅₆₇₈₉ₓᵧₜ]+)/g, (_, base: string, sub: string) => `\\vec{${base}}_{${normalizeSubscriptSequence(sub)}}`)
    .replace(/([A-Za-z])([₀₁₂₃₄₅₆₇₈₉ₓᵧₜ]{2,})/g, (_, base: string, sub: string) => `${base}_{${normalizeSubscriptSequence(sub)}}`)
    .replace(/([A-Za-z])_([0-9]+)_([A-Za-z])/g, '$1_{$2$3}')
    .replace(/v̄⃗/g, '\\vec{v}_{\\mathrm{avg}}')
    .replace(/([A-Za-z])̄⃗/g, '\\bar{\\vec{$1}}')
    .replace(/Δ([A-Za-z])⃗/g, '\\Delta \\vec{$1}')
    .replace(/([A-Za-z])⃗/g, '\\vec{$1}')
    .replace(/lim\(Δt→0\)/g, '\\lim_{\\Delta t\\to0}')
    .replace(/Δ/g, '\\Delta ')
    .replace(/θ/g, '\\theta ')
    .replace(/°/g, '^{\\circ}')
    .replace(/→/g, '\\to ')
    .replace(/−/g, '-')
    .replace(/×/g, '\\times ')
    .replace(/·/g, '\\cdot ')
    .replace(/}([₀₁₂₃₄₅₆₇₈₉ₓᵧₜ])/g, (_, sub: string) => `}_{${normalizeSubscriptSequence(sub)}}`)
    .replace(/₀/g, '_0')
    .replace(/₁/g, '_1')
    .replace(/₂/g, '_2')
    .replace(/₃/g, '_3')
    .replace(/₄/g, '_4')
    .replace(/₅/g, '_5')
    .replace(/₆/g, '_6')
    .replace(/₇/g, '_7')
    .replace(/₈/g, '_8')
    .replace(/₉/g, '_9')
    .replace(/ₓ/g, '_x')
    .replace(/ᵧ/g, '_y')
    .replace(/ₜ/g, '_t')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/sin/g, '\\sin ')
    .replace(/cos/g, '\\cos ')
    .replace(/tan/g, '\\tan ')

  return next.trim()
}

export function looksLikeTextbookMath(value: string) {
  const text = stripTextbookMarkdown(value)
  if (!text || /[ぁ-んァ-ヶ一-龠]/.test(text)) return false
  if (/[=+\-−×÷/√²³⃗θΔ°()₀₁₂₃₄₅₆₇₈₉ₓᵧₜ_∩∪∈∉]/.test(text)) return true
  if (/overline\(/.test(text) || /^\{[^{}]+\}$/.test(text)) return true
  if (/(?:sin|cos|tan)/.test(text)) return true
  if (/^[0-9]*[A-Za-z]{1,4}$/.test(text)) return true
  return false
}

type InlineMathPart =
  | { type: 'text'; text: string }
  | { type: 'math'; latex: string }

function isMathToken(token: string) {
  const cleaned = token.replace(/^[「『（(]/, '').replace(/[」』、。！？）)]$/, '')
  if (!cleaned) return false
  if (looksLikeTextbookMath(cleaned)) return true
  return /^[POTDH][₀₁₂₃₄₅₆₇₈₉]$/.test(cleaned)
}

export function splitTextbookInlineMath(value: string): InlineMathPart[] {
  const text = stripTextbookMarkdown(value)
  if (!text) return []

  const tokenPattern = /(?:overline\([^)]*\)(?:\s*[=+\-−×·/<>|∩∪∈∉]\s*(?:overline\([^)]*\)|[A-Za-z0-9Δθ√°⃗̄₀₁₂₃₄₅₆₇₈₉ₓᵧₜ²³_{}().,+\-−×·/<>|∩∪∈∉]+))*|[A-Za-z0-9Δ√θ{][A-Za-z0-9Δθ√°⃗̄₀₁₂₃₄₅₆₇₈₉ₓᵧₜ²³_{}().,]*(?:\s*[=+\-−×·/<>|∩∪∈∉]\s*[A-Za-z0-9Δθ√°⃗̄₀₁₂₃₄₅₆₇₈₉ₓᵧₜ²³_{}().,+\-−×·/<>|∩∪∈∉]+)*|[POTDH][₀₁₂₃₄₅₆₇₈₉])/g

  const parts: InlineMathPart[] = []
  let cursor = 0
  for (const match of text.matchAll(tokenPattern)) {
    const index = match.index ?? 0
    if (index > cursor) parts.push({ type: 'text', text: text.slice(cursor, index) })
    const token = match[0]
    if (isMathToken(token)) parts.push({ type: 'math', latex: normalizeTextbookMath(token) })
    else parts.push({ type: 'text', text: token })
    cursor = index + token.length
  }
  if (cursor < text.length) parts.push({ type: 'text', text: text.slice(cursor) })

  return parts.filter((part) => part.type === 'math' || part.text.length > 0)
}
