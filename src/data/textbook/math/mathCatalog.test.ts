// Historical edition regression; current-theme coverage lives in firstThemeRepair.test.ts.
import { firstThemeBaseline } from '../../../test/firstThemeBaseline'
import { describe, expect, it } from 'vitest'
import { mathSetUnit } from './set/setLesson'
import { mathNumbersReviewUnitIds, mathTextbookNextUnitId, mathTextbookTopicForUnit, mathTextbookTopicHasAllUnits, mathTextbookTopics } from './mathCatalog'
import { mathTextbookUnits as current_mathTextbookUnits } from './index'
import { textbookRepository } from '../../../repositories/textbookRepository'
const mathTextbookUnits = current_mathTextbookUnits.map(firstThemeBaseline)


describe('math textbook catalog', () => {
  it('aligns the set lesson with the overlapping practice curriculum without driving learner structure', () => {
    const topic = mathTextbookTopicForUnit(mathSetUnit.unitId)
    expect(topic?.id).toBe('organize-sets')
    expect(topic?.practiceLinks).toEqual([
      {
        topicId: 'organize-sets',
        questionNumbers: [87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97],
      },
    ])
    expect(topic?.flow.ja).toBe('集合の表し方 → 共通部分・和集合 → 部分集合 → 補集合 → 集合の条件')
  })


  it('keeps textbook topics and their approved practice mappings', () => {
    expect(mathTextbookTopics.map((topic) => topic.id)).toEqual([
      'acute-trig-a1',
      'acute-trig-9-13',
      'acute-trig-14-21',
      'quadratic-functions-foundation',
      'quadratic-functions-extrema',
      'quadratic-functions-equations-inequalities',
      'numbers-polynomials',
      'numbers-real',
      'numbers-inequalities',
      'organize-sets',
      'read-propositions',
      'prove-propositions',
      'counting-set-cardinality',
      'counting-three-sets',
      'counting-tree-enumeration',
      'counting-addition-principle',
      'counting-multiplication-principle',
      'counting-section1-exercises',
      'counting-set-ranges',
      'counting-interval-multiples',
      'counting-coin-values',
      'counting-permutation',
      'counting-circular',
      'counting-repeated-permutation',
      'counting-combination',
      'counting-selection-groups',
      'counting-repeated-items-paths',
      'counting-repeated-combination',
      'counting-section2-exercises',
      'counting-subsets',
      'counting-adjacent-beads',
    ])
    expect(mathTextbookTopicForUnit('math-sets')?.unitIds).toEqual(['math-sets'])
    expect(mathTextbookTopicForUnit('math-propositions-reading')?.unitIds).toEqual(['math-propositions-reading', 'math-quantifiers-all-exists'])
    expect(mathTextbookTopicForUnit('math-propositions-proof')?.unitIds).toEqual(['math-propositions-proof'])
  })


  it('requires every configured unit before a multi-unit learner topic can open', () => {
    expect(mathTextbookTopicHasAllUnits('organize-sets', ['math-sets'])).toBe(true)
    expect(mathTextbookTopicHasAllUnits('read-propositions', ['math-propositions-reading'])).toBe(false)
    expect(
      mathTextbookTopicHasAllUnits('read-propositions', [
        'math-propositions-reading',
        'math-quantifiers-all-exists',
      ]),
    ).toBe(true)
  })

  it('keeps continuation inside a multi-unit learner topic', () => {
    expect(mathTextbookNextUnitId('math-propositions-reading')).toBe('math-quantifiers-all-exists')
    expect(mathTextbookNextUnitId('math-quantifiers-all-exists')).toBeUndefined()
    expect(mathTextbookNextUnitId('math-propositions-proof')).toBeUndefined()
  })

  it('keeps practice synchronization metadata internal without forcing practice taxonomy onto learner topics', () => {
    expect(mathTextbookTopicForUnit('math-propositions-reading')?.practiceLinks).toEqual([
      {
        topicId: 'read-propositions',
        questionNumbers: [98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 109],
      },
    ])
    expect(mathTextbookTopicForUnit('math-propositions-proof')?.practiceLinks).toEqual([
      {
        topicId: 'prove-propositions',
        questionNumbers: [108, 110, 111, 112, 113, 114, 115, 116, 117],
      },
    ])

    const all = mathTextbookTopics.flatMap((topic) =>
      topic.practiceLinks.flatMap((link) => link.questionNumbers),
    )
    expect(new Set(all).size).toBe(all.length)
    expect([...all].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 31 }, (_, index) => 87 + index),
    )
    expect(all).not.toContain(118)
    expect(all).not.toContain(119)
    expect(all).not.toContain(120)
    expect(mathTextbookTopicForUnit('math-functions-conditions')).toBeUndefined()
  })





  it('keeps chapter 3 units in textbook page order', () => {
    const chapter3 = mathTextbookUnits
      .filter((unit) => unit.chapter?.chapterNumber === '3')
      .map((unit) => [unit.unitId, unit.chapter?.orderInChapter])

    expect(chapter3).toEqual([
      ['math-sets', 1],
      ['math-propositions-reading', 2],
      ['math-propositions-proof', 3],
      ['math-quantifiers-all-exists', 4],
    ])
  })

  it('keeps current learner topics inside chapter 3 and leaves the function review in chapter 2', () => {
    const chapter3UnitIds = mathTextbookTopics.filter((topic) => topic.chapterId === 'math-ch03-sets-propositions').flatMap((topic) => topic.unitIds)
    for (const unitId of chapter3UnitIds) {
      expect(
        mathTextbookUnits.find((unit) => unit.unitId === unitId)?.chapter?.chapterNumber,
        unitId,
      ).toBe('3')
    }

    const functionUnit = mathTextbookUnits.find((unit) => unit.unitId === 'math-functions-conditions')
    expect(functionUnit?.chapter?.chapterNumber).toBe('2')
    expect(mathTextbookTopicForUnit('math-functions-conditions')).toBeUndefined()
  })

  it('keeps learner-facing topic flows aligned with the approved source-backed curriculum', () => {
    expect(mathTextbookTopicForUnit('math-propositions-reading')?.flow.ja).toBe(
      '真偽 → 必要条件・十分条件 → 条件の否定 → 「すべて」と「ある」',
    )
    expect(mathTextbookTopicForUnit('math-propositions-proof')?.flow.ja).toBe(
      '逆・裏・対偶 → 証明しやすい向き → 対偶による証明 → 矛盾を使う証明',
    )
  })

  it('keeps the approved set and acute trig lessons published while unaccepted pilots remain review-only', () => {
    expect(
      mathTextbookUnits.filter((unit) => unit.status === 'published').map((unit) => unit.unitId),
    ).toEqual(['math-sets', 'math-geometry-acute-trig-a1', 'math-geometry-acute-trig-9-13', 'math-geometry-acute-trig-14-21'])
    expect(mathTextbookTopicForUnit('math-geometry-acute-trig-9-13')?.id).toBe('acute-trig-9-13')
    expect(mathTextbookTopicForUnit('math-geometry-acute-trig-14-21')?.id).toBe('acute-trig-14-21')

    expect(
      mathTextbookUnits.filter((unit) => unit.status === 'review').map((unit) => unit.unitId),
    ).toEqual([
      'math-numbers-expressions-n01',
      'math-numbers-expressions-n02',
      'math-numbers-expressions-n03',
      'math-numbers-expressions-n04',
      'math-numbers-expressions-n05',
      'math-numbers-expressions-n06',
      'math-numbers-expressions-n07',
      'math-numbers-expressions-n08',
      'math-numbers-expressions-n09',
      'math-numbers-expressions-n10',
      'math-numbers-expressions-n11',
      'math-numbers-expressions-n12',
      'math-numbers-expressions-n13',
      'math-numbers-expressions-n14',
      'math-numbers-expressions-ne01',
      'math-numbers-expressions-ne02',
      'math-propositions-reading',
      'math-propositions-proof',
      'math-quantifiers-all-exists',
      'math-functions-conditions',
      'math-quadratic-qf01',
      'math-quadratic-extrema-basics',
      'math-quadratic-extrema-applications',
      'math-quadratic-extrema-review',
      'math-quadratic-equations',
      'math-quadratic-x-intersections',
      'math-quadratic-inequalities',
      'math-quadratic-equations-review',
      'math-quadratic-line-intersections',
      'math-counting-c01',
      'math-counting-c03',
      'math-counting-c04',
      'math-counting-c05',
      'math-counting-c02',
      'math-counting-c06',
      'math-counting-c07',
      'math-counting-c08',
      'math-counting-c09',
      'math-counting-c10',
      'math-counting-c11',
      'math-counting-c12',
      'math-counting-c13',
      'math-counting-c14',
      'math-counting-c06-e2',
      'math-counting-c06-e3',
      'math-counting-c06-e4',
      'math-counting-c14-e2',
      'math-counting-c14-e6',
    ])
  })

  it('keeps the approved three learner-facing headings in order', () => {
    const topic = mathTextbookTopicForUnit('math-sets')
    expect(topic?.learnerHeadings).toEqual([
      '第1部　集合を表す',
      '第2部　集合どうしの関係を見る',
      '第3部　集合の外側まで考える',
    ])

    const headings = mathSetUnit.sections[0].readingFlow
      .filter((block) => block.type === 'heading')
      .map((block) => block.text)

    expect(headings).toEqual(topic?.learnerHeadings)
  })

  it('maps sixteen source-audited chapter-1 review lessons into exactly three topics including development', () => {
    const chapter1 = mathTextbookTopics.filter((topic) => topic.chapterId === 'math-ch01-numbers-expressions')
    expect(chapter1.map((topic) => topic.label.ja)).toEqual(['式を整える', '実数を扱う', '不等式を使う'])
    expect(chapter1.map((topic) => topic.unitIds.map((id) => id.replace('math-numbers-expressions-', '')))).toEqual([
      ['n01', 'n02', 'n03', 'n04', 'n05', 'n06', 'ne01'], ['n07', 'n08', 'n09', 'n10', 'ne02'], ['n11', 'n12', 'n13', 'n14'],
    ])
    expect(mathNumbersReviewUnitIds).toHaveLength(16)
    for (const id of mathNumbersReviewUnitIds) {
      const unit = mathTextbookUnits.find((candidate) => candidate.unitId === id)
      expect(unit?.status, id).toBe('review')
      expect(unit?.chapter?.chapterId, id).toBe('math-ch01-numbers-expressions')
    }
    expect(mathTextbookNextUnitId('math-numbers-expressions-n01')).toBe('math-numbers-expressions-n02')
    expect(mathTextbookNextUnitId('math-numbers-expressions-n02')).toBe('math-numbers-expressions-n03')
    expect(mathTextbookNextUnitId('math-numbers-expressions-n09')).toBe('math-numbers-expressions-n10')
    expect(mathTextbookNextUnitId('math-numbers-expressions-n03')).toBe('math-numbers-expressions-n04')
    expect(mathTextbookNextUnitId('math-numbers-expressions-n14')).toBeUndefined()
  })

  it('exposes ONLY chapter-1 review previews in the learner setup, without promoting their published status', async () => {
    const published = await textbookRepository.listPublished()
    const visible = await textbookRepository.listLearningSetup()
    const publishedIds = published.map((unit) => unit.unitId)
    const visibleIds = visible.map((unit) => unit.unitId)
    expect(publishedIds).toContain('math-sets')
    for (const id of mathNumbersReviewUnitIds) {
      expect(publishedIds).not.toContain(id)
      expect(visibleIds).toContain(id)
    }
    for (const id of ['math-propositions-reading', 'math-propositions-proof', 'math-quantifiers-all-exists', 'math-functions-conditions']) {
      expect(visibleIds).not.toContain(id)
    }
  })
})



import { mathTextbookEntryTopics } from './mathCatalog'

it('gives the two counting sections independent learner cards and a basic continuation', async () => {
  const plain = ['c01', 'c03', 'c04', 'c05', 'c06', 'c07', 'c08', 'c09', 'c10', 'c11', 'c12', 'c14']
  const additional = ['c02', 'c06-e2', 'c06-e3', 'c06-e4', 'c13', 'c14-e2', 'c14-e6']
  const lessonId = (id: string) => 'math-counting-' + id
  const topics = mathTextbookEntryTopics.filter(topic => topic.chapterId === 'math-a-ch01-counting')
  expect(topics).toHaveLength(19)
  expect(topics.every(topic => topic.unitIds.length === 1)).toBe(true)
  expect(topics.flatMap(topic => topic.unitIds).sort()).toEqual([...plain, ...additional].map(lessonId).sort())

  const checked = async (ids: string[], totals: number[], follows: boolean) => {
    for (const [i, id] of ids.entries()) {
      const unit = await textbookRepository.getById(lessonId(id))
      expect(unit?.chapter?.chapterId).toBe('math-a-ch01-counting')
      expect(textbookUnitProgress(unit!, undefined)).toMatchObject({ completed: 0, total: totals[i] })
      expect(mathTextbookNextUnitId(lessonId(id))).toBe(follows && ids[i + 1] ? lessonId(ids[i + 1]) : undefined)
    }
  }
  await checked(plain, [12, 8, 5, 6, 8, 5, 3, 3, 4, 4, 5, 7], true)
  await checked(additional, [4, 2, 3, 2, 4, 2, 2], false)
})

describe('current chapter-2 entry contract', () => {
  const topics = mathTextbookEntryTopics.filter(topic => topic.chapterId === 'math-ch02-functions')
  it('keeps the guide section titles and the earlier partial-availability label', () => {
    expect(topics.map(topic => topic.label.ja)).toEqual(['関数とグラフ', '2次関数の最大・最小', '2次関数と方程式・不等式'])
    expect(topics.map(topic => topic.availability)).toEqual(['partial', undefined, undefined])
    expect(topics[0].id).toBe('quadratic-functions-foundation')
    expect(topics[0].publishedLabel?.ja).toBe('関数の見方')
    expect(topics[0].unitIds).toEqual(['math-quadratic-qf01'])
    expect(mathTextbookTopicHasAllUnits(topics[0].id, ['math-quadratic-qf01'])).toBe(true)
    expect(mathTextbookTopicHasAllUnits(topics[0].id, [])).toBe(false)
  })
  it('opens the third title with all four required units and leaves the reference outside completion and next links', () => {
    const topic = topics[2]
    expect(topic.unitIds).toEqual(['math-quadratic-equations','math-quadratic-x-intersections','math-quadratic-inequalities','math-quadratic-equations-review'])
    expect(topic.optionalUnitIds).toEqual(['math-quadratic-line-intersections'])
    expect(mathTextbookTopicHasAllUnits(topic.id, [])).toBe(false)
    expect(mathTextbookTopicHasAllUnits(topic.id, topic.unitIds.slice(0, 3))).toBe(false)
    expect(mathTextbookTopicHasAllUnits(topic.id, topic.unitIds)).toBe(true)
    const [first, second, third, last] = topic.unitIds
    expect(mathTextbookNextUnitId(first)).toBe(second)
    expect(mathTextbookNextUnitId(second)).toBe(third)
    expect(mathTextbookNextUnitId(third)).toBe(last)
    expect(mathTextbookNextUnitId(last)).toBeUndefined()
    expect(mathTextbookNextUnitId(topic.optionalUnitIds![0])).toBeUndefined()
  })
  it('opens the extrema title only when all three units exist and continues in source order', () => {
    const topic = topics[1]
    expect(topic.unitIds).toEqual(['math-quadratic-extrema-basics', 'math-quadratic-extrema-applications', 'math-quadratic-extrema-review'])
    expect(mathTextbookTopicHasAllUnits(topic.id, topic.unitIds.slice(0, 2))).toBe(false)
    expect(mathTextbookTopicHasAllUnits(topic.id, topic.unitIds)).toBe(true)
    expect(mathTextbookTopicForUnit(topic.unitIds[0])?.id).toBe(topic.id)
    expect(mathTextbookNextUnitId(topic.unitIds[0])).toBe(topic.unitIds[1])
    expect(mathTextbookNextUnitId(topic.unitIds[1])).toBe(topic.unitIds[2])
    expect(mathTextbookNextUnitId(topic.unitIds[2])).toBeUndefined()
  })
})


import { mathQuadraticQF01Revision5Unit } from './quadratic/qf01Revision5'
import { textbookUnitProgress } from '../../../domain/textbook'
it('uses the QF01 revision 5 unit without opening unfinished themes', () => {
  const unit=current_mathTextbookUnits.find(u => u.unitId === 'math-quadratic-qf01')!
  expect(unit).toBe(mathQuadraticQF01Revision5Unit)
  expect(unit.revision).toBe(5)
  expect(unit.sections.flatMap(s => s.items)).toHaveLength(unit.requiredInteractionRefs!.length)
  expect(textbookUnitProgress(unit,undefined)).toMatchObject({completed:0,total:unit.requiredInteractionRefs!.length})
  expect(mathTextbookTopicForUnit(unit.unitId)?.unitIds).toEqual([unit.unitId])
  const topics=mathTextbookTopics.filter(t => t.id.startsWith('quadratic-'))
  for(const topic of topics.filter(t => t.unitIds[0] !== unit.unitId)) expect(mathTextbookTopicHasAllUnits(topic.id,[unit.unitId])).toBe(false)
})
