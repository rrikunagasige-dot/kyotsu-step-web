import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getTextbookChoices } from '../../../../domain/textbook'
import { textbookRepository } from '../../../../repositories/textbookRepository'
import { mathDataAnalysisDa05Unit as unit } from './da05Lesson'

const section = unit.sections[0]
const figure = (id: string) => readFileSync(resolve(process.cwd(), 'public/assets/math/textbook/data-analysis/da05', id + '.svg'), 'utf8')
const mark = (x: number, y: number, offset = 0) => [54 + 5 * x, offset + 163 - 6 * y]
const points = (svg: string) => Array.from(svg.matchAll(/<circle cx="(\d+)" cy="(\d+)"/g), entry => [Number(entry[1]), Number(entry[2])])
const length = [20, 30, 40, 50, 60]
const marks = (widths: number[], offset = 0) => widths.map((width, index) => mark(length[index], width, offset))

describe('DA05 interpreting scatter plots', () => {
  it('keeps the eight decisions, staged choice counts and wrong-answer feedback', () => {
    expect(section.items.map(item => item.answer)).toEqual([
      '(30,11)', '横の50、縦の14', '右上がりの傾向がある', '使えない。同じ貝殻の組が変わる', '右下がり', '図A',
      '右上がり・右下がりの直線的な傾向は弱い', '大きめの幅が見込まれるが、一つの値には決められない',
    ])
    expect(section.items.map(item => getTextbookChoices(unit, item).length)).toEqual([2, 2, 3, 3, 4, 4, 4, 4])
    const readingIds = section.readingFlow.flatMap(block => block.type === 'paragraph'
      ? block.parts.flatMap(part => part.type === 'choice' ? [part.itemId] : [])
      : [])
    expect(readingIds).toEqual(section.items.map(item => item.id))
    for (const item of section.items) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort()).toEqual(getTextbookChoices(unit, item).filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
  })

  it('plots paired observations and changes annotations without changing coordinates', () => {
    const original = [7, 11, 9, 14, 15]
    const reordered = [15, 14, 11, 9, 7]
    expect([...original].sort((a, b) => b - a)).toEqual(reordered)
    expect(points(figure('empty-scatter'))).toEqual([])
    expect(points(figure('b-guide'))).toEqual([mark(30, 11, 185)])
    expect(figure('b-guide')).toContain('M204 348V282H54')
    expect(points(figure('original-scatter'))).toEqual(marks(original))
    expect(points(figure('reordered-scatter'))).toEqual(marks(reordered))
    const straight = [...marks([6, 8, 10, 12, 14]), ...marks([9, 13, 8, 14, 11], 209)]
    expect(points(figure('strength-before'))).toEqual(straight)
    expect(points(figure('strength-after'))).toEqual(straight)
    expect(figure('strength-before')).not.toContain('stroke-dasharray')
    expect(figure('strength-after')).toContain('stroke-dasharray')
    const curved = marks([14, 9, 7, 9, 14])
    expect(points(figure('curved-before'))).toEqual(curved)
    expect(points(figure('curved-after'))).toEqual(curved)
    expect(figure('curved-before')).not.toContain('左側は下がる')
    expect(figure('curved-after')).toContain('左側は下がる')
  })

  it('can open the review unit directly while preserving the public and normal catalogs', async () => {
    expect(section.figures).toHaveLength(10)
    for (const { id, alt } of section.figures) {
      expect(figure(id)).toContain('viewBox=')
      expect(alt).toBeTruthy()
    }
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
