import { describe, expect, it } from 'vitest'
import { answerTextbookItem, effectiveTextbookProgress, getTextbookChoices, resetTextbookUnitProgress, textbookUnitProgress } from '../../../../domain/textbook'
import type { TextbookUnitProgress } from '../../../../domain/textbook'
import { mathCountingC01Unit } from './c01Lesson'

describe('C01 集合と要素の個数', () => {
  const unit = mathCountingC01Unit
  const section = unit.sections[0]

  it('固定の設問、図、教科書ページに対応する', () => {
    expect(unit.chapter?.sourcePages).toEqual([16, 17, 18])
    expect(unit.status).toBe('review')
    expect(section.readingFlow).toHaveLength(47)
    expect(section.figures).toHaveLength(10)
    expect(section.items[0]).toMatchObject({ scaffoldLevel: 'strong', choiceCount: 3 })
    expect(section.items.map(item => item.id)).toEqual(
      Array.from({ length: 12 }, (_, i) => 'c01-' + String(i + 1).padStart(2, '0')),
    )
    expect(section.items.map(item => item.answer)).toEqual([
      'E・F・G', '2', '3', '10', '7', '10', '0', '終わりがない', '17', '4', '二つの輪の外側', '8',
    ])
  })

  it('すべての誤答で進捗を保ち、正答後の保存と再開ができる', () => {
    let progress: TextbookUnitProgress | undefined
    let now = 1700000000000
    for (const [i, item] of section.items.entries()) {
      const choices = getTextbookChoices(unit, item)
      expect(choices).toHaveLength(3)
      for (const wrong of choices.filter(choice => choice !== item.answer)) {
        progress = answerTextbookItem(progress, unit, item, wrong, ++now)
        expect(textbookUnitProgress(unit, progress).completed).toBe(i)
      }
      progress = answerTextbookItem(progress, unit, item, item.answer, ++now)
      progress = effectiveTextbookProgress(unit, JSON.parse(JSON.stringify(progress)))
      expect(textbookUnitProgress(unit, progress).completed).toBe(i + 1)
    }
    expect(textbookUnitProgress(unit, progress)).toEqual({ completed: 12, total: 12, percent: 100 })
    expect(resetTextbookUnitProgress(unit, progress, ++now)).toBeUndefined()
  })
})
