import { describe, expect, it } from 'vitest'
import { getTextbookChoices } from '../../../domain/textbook'
import { mathTextbookUnits } from './index'
import { acuteTrigA1UnitId, acuteTrigScreens } from './geometry/acuteTrigA1Lesson'
import n09Compiled from './numbers/n09ConstructionCompiled.json'
import n10Compiled from './numbers/n10ConstructionCompiled.json'
const nestedFor = (id: string) => id === n09Compiled.unitId ? n09Compiled : id === n10Compiled.unitId ? n10Compiled : undefined

const countingFollowonCases = [
  { unitId: 'math-counting-c03', firstItemId: 'c03-01', openingFigureId: 'c03-match-opening', itemCount: 8 },
  { unitId: 'math-counting-c04', firstItemId: 'c04-01', openingFigureId: 'c04-dice-grid-empty', itemCount: 5 },
  { unitId: 'math-counting-c05', firstItemId: 'c05-01', openingFigureId: 'c05-snack-first-branch', itemCount: 6 },
] as const
const countingFollowonIds = new Set<string>(countingFollowonCases.map(({ unitId }) => unitId))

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

describe('math textbook review integrity', () => {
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
    for (const unit of mathTextbookUnits) {
      if (unit.constructionLessonVersion) for (const node of nestedFor(unit.unitId)!.nodeDesign) for (const part of node.parts) expect(node.rows.reduce((n, row) => n + row.template.split('{' + part.key + '}').length - 1, 0), part.id).toBe(1)
      const usesAcuteTrigScreenFlow = unit.unitId === acuteTrigA1UnitId && unit.revision === 1
      if (usesAcuteTrigScreenFlow) expect(unit.sections).toHaveLength(1)
      for (const section of unit.sections) {
        const counts = new Map<string, number>()

        for (const block of section.readingFlow) {
          if (block.type !== 'paragraph' && block.type !== 'formula') continue
          for (const part of block.parts) {
            if (part.type !== 'choice') continue
            counts.set(part.itemId, (counts.get(part.itemId) ?? 0) + 1)
          }
        }

        if (usesAcuteTrigScreenFlow) {
          const expectedIds = ['a1-01', 'a1-02', 'a1-03', 'a1-04', 'a1-05', 'a1-06', 'a1-07', 'a1-08']
          expect(counts.size, 'A1 decisions belong to the dedicated screen flow').toBe(0)
          expect(acuteTrigScreens.map((screen) => screen.id)).toEqual(expectedIds)
          expect(section.items.map((item) => item.id)).toEqual(expectedIds)
          for (const [index, item] of section.items.entries()) {
            const screen = acuteTrigScreens[index]
            expect(item.answer, item.id).toBe(screen.answer)
            expect(item.choices, item.id).toEqual(screen.choices.map((choice) => choice.value))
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
              normalize(hint).includes(answer),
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

  it.each(countingFollowonCases)('keeps the guided opening and three choices for $unitId',
    ({ unitId, firstItemId, openingFigureId, itemCount }) => {
      const unit = mathTextbookUnits.find((candidate) => candidate.unitId === unitId)!
      expect(unit.status).toBe('review')
      expect(unit.sections).toHaveLength(1)
      const [section] = unit.sections
      expect(section.items).toHaveLength(itemCount)
      expect(section.items[0].id).toBe(firstItemId)

      const headingIndex = section.readingFlow.findIndex((block) =>
        block.type === 'heading' && block.id === `${firstItemId}-heading`)
      const introIndex = section.readingFlow.findIndex((block) =>
        block.type === 'paragraph' && block.id === `${firstItemId}-intro`)
      const figureIndex = section.readingFlow.findIndex((block) =>
        block.type === 'figure' && block.figureId === openingFigureId)
      const firstPromptIndex = section.readingFlow.findIndex((block) =>
        'parts' in block && block.parts.some((part) => part.type === 'choice' && part.itemId === firstItemId))
      expect(headingIndex).toBeGreaterThanOrEqual(0)
      expect(introIndex).toBeGreaterThan(headingIndex)
      expect(figureIndex).toBeGreaterThan(introIndex)
      expect(firstPromptIndex).toBeGreaterThan(figureIndex)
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
      candidate.status === 'review' && !countingFollowonIds.has(candidate.unitId))) {
      const items = unit.constructionLessonVersion ? nestedFor(unit.unitId)!.nodeDesign.filter(n => n.parts.length) : unit.sections.flatMap((section) => section.items)
      expect(items[0]?.scaffoldLevel, `${unit.unitId}: first item should be strongly scaffolded`).toBe('strong')
      expect(
        items.some((item) => item.scaffoldLevel === 'medium' || item.scaffoldLevel === 'light'),
        `${unit.unitId}: support never fades`,
      ).toBe(true)
    }
  })
})
