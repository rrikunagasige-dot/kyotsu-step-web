import { describe, expect, it } from 'vitest'
import { getTextbookChoices } from '../../../domain/textbook'
import { mathTextbookUnits } from './index'
import { acuteTrigA1UnitId, acuteTrigScreens } from './geometry/acuteTrigA1Lesson'
import { acuteTrigA2A3UnitId, acuteTrigDecisions } from './geometry/acuteTrigA2A3Lesson'
import { acuteTrigA4A5Decisions, acuteTrigA4A5UnitId } from './geometry/acuteTrigA4A5Lesson'
import n09Compiled from './numbers/n09ConstructionCompiled.json'
import n10Compiled from './numbers/n10ConstructionCompiled.json'
const nestedFor = (id: string) => id === n09Compiled.unitId ? n09Compiled : id === n10Compiled.unitId ? n10Compiled : undefined

const acuteTrigScreenFlows = [
  {
    unitId: acuteTrigA1UnitId,
    decisions: acuteTrigScreens,
    expectedIds: ['a1-01', 'a1-02', 'a1-03', 'a1-04', 'a1-05', 'a1-06', 'a1-07', 'a1-08'],
  },
  {
    unitId: acuteTrigA2A3UnitId,
    decisions: acuteTrigDecisions,
    expectedIds: ['a2-09a', 'a2-09b', 'a2-10a', 'a2-10b', 'a2-10c', 'a2-10d', 'a2-10e', 'a2-10f',
      'a3-11a', 'a3-12a', 'a3-12b', 'a3-13a', 'a3-13b'],
  },
  {
    unitId: acuteTrigA4A5UnitId,
    decisions: acuteTrigA4A5Decisions.map(({ id, answer, choices }) => ({
      id: 'a4a5-' + id.toLowerCase(),
      answer,
      choices: choices?.map(value => ({ value })),
    })),
    expectedIds: ['a4a5-14a', 'a4a5-15a', 'a4a5-15b', 'a4a5-16a', 'a4a5-16b', 'a4a5-16c', 'a4a5-16d',
      'a4a5-17a', 'a4a5-17b', 'a4a5-17c', 'a4a5-17d', 'a4a5-18a', 'a4a5-18b',
      'a4a5-19a', 'a4a5-19b', 'a4a5-19c', 'a4a5-19d', 'a4a5-20a', 'a4a5-20b',
      'a4a5-21a', 'a4a5-21b', 'a4a5-21c', 'a4a5-21d', 'a4a5-21e'],
  },
]

const guidedCountingCases = [
  ['c02', 4, 'c02-three-sets-thirty', 'c02-heading', 'c02-intro'],
  ['c03', 8, 'c03-match-opening', 'c03-01-heading', 'c03-01-intro'],
  ['c04', 5, 'c04-dice-grid-empty', 'c04-01-heading', 'c04-01-intro'],
  ['c05', 6, 'c05-snack-first-branch', 'c05-01-heading', 'c05-01-intro'],
  ['c06', 8, 'c06-sets-givens', 'c06-01-heading', 'c06-01-intro'],
  ['c06-e2', 2, 'c06-e2-ext-sets-givens', 'c06-e2-heading', 'c06-e2-intro'],
  ['c06-e3', 3, 'c06-e3-ext-multiples-interval', 'c06-e3-heading', 'c06-e3-intro'],
  ['c06-e4', 2, 'c06-e4-ext-coins-inventory', 'c06-e4-heading', 'c06-e4-intro'],
  ['c07', 5, 'c07-cards-two-slots', 'c07-01-heading', 'c07-01-intro'],
  ['c08', 3, 'c08-circle-rotations', 'c08-01-heading', 'c08-01-intro'],
  ['c09', 3, 'c09-repeat-word-slots', 'c09-01-heading', 'c09-01-intro'],
  ['c10', 4, 'c10-representative-orders', 'c10-01-heading', 'c10-01-intro'],
  ['c11', 4, 'c11-class-rosters', 'c11-01-heading', 'c11-01-intro'],
  ['c12', 5, 'c12-letter-number-slots', 'c12-01-heading', 'c12-01-intro'],
  ['c13', 4, 'c13-fruit-separator-unlabelled', 'c13-01-heading', 'c13-01-intro'],
  ['c14', 7, 'c14-alternate-line-empty', 'c14-01-heading', null],
  ['c14-e2', 2, 'c14-e2-ext-subset-four-elements', 'c14-e2-heading', 'c14-e2-intro'],
  ['c14-e6', 2, 'c14-e6-ext-beads-joined-red', 'c14-e6-heading', 'c14-e6-intro'],
] as const
const guidedCountingUnitIds = new Set<string>(
  guidedCountingCases.map(([code]) => `math-counting-${code}`),
)

function normalize(value: string) {
  return value
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/[\s\u3000]/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/[{}]/g, '')
    .replace(/\\/g, '')
    .replace(/[⃗→]/g, '')
}

function normalizeHint(value: string) {
  // Keep the fraction bar so stripping TeX braces cannot concatenate the two numbers.
  return normalize(value.replace(/\\(?:d|t)?frac\s*\{\s*([+\-−]?\d+)\s*\}\s*\{\s*(\d+)\s*\}/g, '$1/$2'))
}

describe('math textbook review integrity', () => {
  it('distinguishes a numeric fraction in a hint from concatenated digits', () => {
    expect(normalizeHint('括弧の前の $-\\frac{1}{2}$ を掛けます。')).not.toContain(normalize('12'))
    expect(normalizeHint('軸は $x=\\frac{1}{2}$ です。')).toContain(normalize('1/2'))
    expect(normalizeHint('軸は $x=1/2$ です。')).toContain(normalize('1/2'))
  })

  it('keeps every explicit choice set unique and contains the answer exactly once', () => {
    for (const unit of mathTextbookUnits) {
      if (unit.constructionLessonVersion) for (const node of nestedFor(unit.unitId)!.nodeDesign) for (const part of node.parts) {
        const choices = part.choices.map(c => normalize(c.value))
        expect(new Set(choices).size, part.id).toBe(choices.length)
        expect(choices.filter(c => c === normalize(part.expected)), part.id).toHaveLength(1)
      }
      for (const section of unit.sections) {
        for (const item of section.items) {
          if (!item.choices?.length) continue
          const normalizedChoices = item.choices.map(normalize)
          expect(
            new Set(normalizedChoices).size,
            `${unit.unitId}/${item.id}: choices contain duplicates`,
          ).toBe(normalizedChoices.length)

          const normalizedAnswer = normalize(item.answer)
          expect(
            normalizedChoices.filter((choice) => choice === normalizedAnswer).length,
            `${unit.unitId}/${item.id}: answer must occur exactly once in choices`,
          ).toBe(1)
        }
      }
    }
  })

  it('uses one answer per decision, including explicitly shared operation slots', () => {
    const writtenItems = mathTextbookUnits.find(unit => unit.unitId === acuteTrigA4A5UnitId)?.sections[0].items.filter(item => item.typedAnswer)
    expect(writtenItems?.map(item => [item.id, item.typedAnswer])).toEqual([
      ['a4a5-16c', 'fraction'], ['a4a5-16d', 'fraction'], ['a4a5-18b', 'fraction'],
      ['a4a5-21b', 'radical'], ['a4a5-21c', 'radical'], ['a4a5-21d', 'radical'], ['a4a5-21e', 'radical'],
    ])
    for (const unit of mathTextbookUnits) {
      if (unit.constructionLessonVersion) for (const node of nestedFor(unit.unitId)!.nodeDesign) for (const part of node.parts) expect(node.rows.reduce((n, row) => n + row.template.split('{' + part.key + '}').length - 1, 0), part.id).toBe(1)
      const dedicatedFlow = acuteTrigScreenFlows.find(flow => unit.revision === 1 && flow.unitId === unit.unitId)
      if (dedicatedFlow) expect(unit.sections).toHaveLength(1)
      for (const section of unit.sections) {
        const counts = new Map<string, number>()

        for (const block of section.readingFlow) {
          if (block.type !== 'paragraph' && block.type !== 'formula') continue
          for (const part of block.parts) {
            if (part.type !== 'choice') continue
            counts.set(part.itemId, (counts.get(part.itemId) ?? 0) + 1)
          }
        }

        if (dedicatedFlow) {
          const { decisions, expectedIds } = dedicatedFlow
          expect(counts.size, unit.unitId + ' decisions belong to the dedicated screen flow').toBe(0)
          expect(decisions.map((screen) => screen.id)).toEqual(expectedIds)
          expect(section.items.map((item) => item.id)).toEqual(expectedIds)
          for (const [index, item] of section.items.entries()) {
            const screen = decisions[index]
            expect(item.answer, item.id).toBe(screen.answer)
            expect(item.choices, item.id).toEqual(screen.choices?.map((choice) => choice.value))
          }
          continue
        }

        for (const item of section.items) {
          expect(
            counts.get(item.id) ?? 0,
            `${unit.unitId}/${item.id}: inline item should appear once`,
          ).toBe(unit.unitId === 'math-numbers-expressions-n08' && [5, 6, 7].includes(unit.revision)
            && ['n08-r5-q06-operation-answer', 'n08-r5-q08-operation-answer'].includes(item.id) ? 2 : 1)
          if ((counts.get(item.id) ?? 0) > 1) {
            const owners = section.readingFlow.filter(block => (block.type === 'formula' || block.type === 'paragraph') && block.parts.some(part => part.type === 'choice' && part.itemId === item.id))
            expect(owners).toHaveLength(1)
            expect(owners[0].type).toBe('formula')
          }
        }
      }
    }
  })

  it('does not print a text answer verbatim inside staged hints', () => {
    for (const unit of mathTextbookUnits.filter((candidate) => candidate.status === 'review')) {
      if (unit.constructionLessonVersion) for (const node of nestedFor(unit.unitId)!.nodeDesign) for (const part of node.parts.filter(p => p.kind === 'text')) for (const choice of part.choices.filter(c => c.value !== part.expected)) if (normalize(part.expected).length >= 2) expect(normalize(choice.feedback).includes(normalize(part.expected)), part.id).toBe(false)
      for (const section of unit.sections) {
        for (const item of section.items) {
          if (item.answerType !== 'text') continue
          const answer = normalize(item.answer)
          if (answer.length < 2) continue

          for (const hint of item.hints) {
            expect(
              normalizeHint(hint).includes(answer),
              `${unit.unitId}/${item.id}: hint contains the answer verbatim`,
            ).toBe(false)
          }
        }
      }
    }
  })

  it('keeps learner-facing review copy free of practice-mode and source-problem numbering', () => {
    for (const unit of mathTextbookUnits.filter((candidate) => candidate.status === 'review')) {
      const learnerCopy = [
        unit.title,
        unit.subtitle ?? '',
        ...unit.objectives,
        ...(unit.constructionLessonVersion ? nestedFor(unit.unitId)!.nodeDesign.flatMap(n => [...n.leadParts.filter(p => p.type === 'text').map(p => p.text ?? ''), ...n.assumptions, ...n.parts.map(p => p.prompt)]) : []),
        ...unit.sections.flatMap((section) => [
          section.title,
          section.description ?? '',
          ...section.figures.flatMap((figure) => [figure.alt, figure.caption ?? '']),
          ...section.readingFlow.flatMap((block) => {
            if (block.type === 'heading' || block.type === 'marker' || block.type === 'dialogue') return [block.text]
            if (block.type === 'paragraph' || block.type === 'formula') {
              return block.parts
                .filter((part) => part.type === 'text' || part.type === 'term')
                .map((part) => part.text)
            }
            return []
          }),
          ...section.items.flatMap((item) => [item.prompt, ...item.hints]),
        ]),
      ].join('\n')

      expect(
        learnerCopy,
        `${unit.unitId}: learner copy leaked practice/source numbering`,
      ).not.toMatch(/練習モード|MATH_PRACTICE|practice\s*\d|問\d/iu)
    }
  })

  it.each(guidedCountingCases)('keeps the guided opening and three choices for math-counting-%s',
    (code, itemCount, openingFigureId, headingId, introductionId) => {
      const unitId = `math-counting-${code}`
      const firstItemId = `${code}-01`
      const unit = mathTextbookUnits.find((candidate) => candidate.unitId === unitId)!
      expect(unit.status).toBe('review')
      expect(unit.sections).toHaveLength(1)
      const [section] = unit.sections
      expect(section.items).toHaveLength(itemCount)
      expect(section.items[0].id).toBe(firstItemId)

      const opening = [
        { type: 'heading', id: headingId },
        ...(introductionId ? [{ type: 'paragraph', id: introductionId }] : []),
        { type: 'figure', figureId: openingFigureId },
        {
          type: 'paragraph',
          id: `${firstItemId}-prompt`,
          parts: expect.arrayContaining([expect.objectContaining({ type: 'choice', itemId: firstItemId })]),
        },
      ]
      expect(section.readingFlow.slice(0, opening.length)).toMatchObject(opening)
      expect(section.figures.find((figure) => figure.id === openingFigureId)?.alt.trim()).toBeTruthy()

      for (const item of section.items) {
        expect(item.scaffoldLevel, item.id).toBe('medium')
        expect(item.choices, item.id).toHaveLength(3)
        const visibleChoices = getTextbookChoices(unit, item).map(normalize).sort()
        expect(visibleChoices, item.id).toEqual(item.choices!.map(normalize).sort())
        expect(visibleChoices.filter((choice) => choice === normalize(item.answer)), item.id).toHaveLength(1)
        expect(item.hints, item.id).toHaveLength(1)
        expect(item.hints[0].trim(), item.id).toBeTruthy()
      }
    })

  it('keeps support fading from strong toward medium/light in the remaining review units', () => {
    for (const unit of mathTextbookUnits.filter((candidate) =>
      candidate.status === 'review' && !guidedCountingUnitIds.has(candidate.unitId))) {
      const items = unit.constructionLessonVersion ? nestedFor(unit.unitId)!.nodeDesign.filter(n => n.parts.length) : unit.sections.flatMap((section) => section.items)
      expect(items[0]?.scaffoldLevel, `${unit.unitId}: first item should be strongly scaffolded`).toBe('strong')
      expect(
        items.some((item) => item.scaffoldLevel === 'medium' || item.scaffoldLevel === 'light'),
        `${unit.unitId}: support never fades`,
      ).toBe(true)
    }
  })
})
