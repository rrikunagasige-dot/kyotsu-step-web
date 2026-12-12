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
    expect(points(figure('plot-point-b'))).toEqual([mark(30, 11)])
    expect(points(figure('plot-remaining-points'))).toEqual([mark(20, 7), mark(40, 9), mark(50, 14), mark(60, 15)])
    for (const id of ['plot-point-b', 'plot-remaining-points']) {
      expect(figure(id)).toContain('viewBox="0 0 408 212"')
      expect(figure(id)).not.toMatch(/<(path|rect)\b/)
    }
    expect(section.figures.find(({ id }) => id === 'original-scatter')?.answerLayers?.images.map(layer => layer.afterItemIds))
      .toEqual([['da05-01'], ['da05-01', 'da05-02']])
    expect(section.readingFlow.filter(block => block.type === 'figure' && block.figureId === 'original-scatter'))
      .toEqual([{ id: 'original-scatter', type: 'figure', figureId: 'original-scatter' }])
    expect(points(figure('original-scatter'))).toEqual(marks(original))
    expect(points(figure('reordered-scatter'))).toEqual(marks(reordered))
    const straight = [...marks([6, 8, 10, 12, 14]), ...marks([9, 13, 8, 14, 11], 209)]
    expect(points(figure('strength-before'))).toEqual(straight)
    expect(points(figure('strength-after'))).toEqual(straight)
    expect(figure('strength-before')).not.toContain('stroke-dasharray')
    const strengthGuide = figure('plot-strength-guide')
    expect(strengthGuide).toContain('viewBox="0 0 408 424"')
    expect(strengthGuide.match(/r="5"/g)).toHaveLength(10)
    expect(points(strengthGuide)).toEqual(straight)
    expect(strengthGuide).toContain('mask="url(#keep-points)"')
    expect(strengthGuide.match(/<path d="[^"]+"/g)).toEqual([
      '<path d="M154 127L354 79"', '<path d="M154 312L354 300"',
    ])
    expect(strengthGuide).toContain('stroke-dasharray="5 3"')
    const curved = marks([14, 9, 7, 9, 14])
    expect(points(figure('curved-before'))).toEqual(curved)
    expect(points(figure('curved-after'))).toEqual(curved)
    expect(figure('curved-before')).toContain('viewBox="0 0 408 232"')
    expect(figure('curved-before')).not.toContain('左側は下がる')
    const curvedGuide = figure('plot-curved-guide')
    expect(curvedGuide).toContain('viewBox="0 0 408 232"')
    expect(curvedGuide).not.toMatch(/<(circle|rect)\b/)
    expect(curvedGuide).toContain('<text x="154" y="221">左側は下がる</text>')
    expect(curvedGuide).toContain('<text x="307" y="221">右側は上がる</text>')
    expect(curvedGuide.match(/<path d="[^"]+"/g)).toEqual([
      '<path d="M154 79L204 109L254 121 M254 121L304 109L354 79"',
    ])
    for (const { base, layer, item, height } of [
      { base: 'strength-before', layer: 'plot-strength-guide', item: 'da05-06', height: 424 },
      { base: 'curved-before', layer: 'plot-curved-guide', item: 'da05-07', height: 232 },
    ]) {
      const definition = section.figures.find(({ id }) => id === base)
      expect(definition?.answerLayers).toMatchObject({
        width: 408, height, images: [{ id: layer, afterItemIds: [item] }],
      })
      expect(definition?.answerLayers?.images).toHaveLength(1)
      expect(section.readingFlow.filter(block => block.type === 'figure' && block.figureId === base))
        .toEqual([{ id: base, type: 'figure', figureId: base }])
    }
    for (const oldId of ['strength-after', 'curved-after']) {
      expect(section.figures.some(({ id }) => id === oldId)).toBe(false)
      expect(section.readingFlow.some(block => block.type === 'figure' && block.figureId === oldId)).toBe(false)
    }
  })

  it('can open the review unit directly while preserving the public and normal catalogs', async () => {
    expect(section.figures).toHaveLength(8)
    const flow = section.readingFlow.map(block => block.id)
    expect(flow.indexOf('reordered-reference-table')).toBeLessThan(flow.indexOf('reordered-table'))
    expect(flow.indexOf('reordered-table')).toBeLessThan(flow.indexOf('ask-da05-04'))
    for (const { src, alt } of section.figures) {
      expect(figure(src.split('/').at(-1)!.slice(0, -4))).toContain('viewBox=')
      expect(alt).toBeTruthy()
    }
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
