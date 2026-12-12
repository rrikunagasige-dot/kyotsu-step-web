import { isDataAnalysisGuidedItem } from '../../../domain/textbook'
import { describe, expect, it, vi } from 'vitest'
import { mathSetUnit } from './set/setLesson'
import { mathNumbersReviewUnitIds, mathTextbookNextUnitId, mathTextbookTopicForUnit, mathTextbookTopicHasAllUnits, mathTextbookTopics } from './mathCatalog'
import { mathTextbookUnits } from './index'
import { textbookRepository } from '../../../repositories/textbookRepository'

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


  it('keeps the three learning topics synchronized only where textbook content overlaps practice', () => {
    expect(mathTextbookTopics.map((topic) => topic.id)).toEqual([
      'numbers-polynomials',
      'numbers-real',
      'numbers-inequalities',
      'organize-sets',
      'read-propositions',
      'prove-propositions',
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

  it('keeps only the approved set lesson published while all unaccepted math pilots remain review-only', () => {
    expect(
      mathTextbookUnits.filter((unit) => unit.status === 'published').map((unit) => unit.unitId),
    ).toEqual(['math-sets'])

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
      'math-propositions-reading',
      'math-propositions-proof',
      'math-quantifiers-all-exists',
      'math-functions-conditions',
      'math-data-analysis-da01',
      'math-data-analysis-da02',
      'math-data-analysis-da03',
      'math-data-analysis-da04',
      'math-data-analysis-da05',
      'math-data-analysis-da06',
      'math-data-analysis-da07',
      'math-data-analysis-da08',
      'math-data-analysis-da09',
      'math-data-analysis-da10',
      'math-data-analysis-da11',
      'math-data-analysis-da12',
      'math-data-analysis-da13',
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

  it('maps fourteen source-audited chapter-1 review lessons into exactly three learner topics', () => {
    const chapter1 = mathTextbookTopics.filter((topic) => topic.chapterId === 'math-ch01-numbers-expressions')
    expect(chapter1.map((topic) => topic.label.ja)).toEqual(['式を整える', '実数を扱う', '不等式を使う'])
    expect(chapter1.map((topic) => topic.unitIds.map((id) => id.slice(-3)))).toEqual([
      ['n01', 'n02', 'n03', 'n04', 'n05', 'n06'], ['n07', 'n08', 'n09', 'n10'], ['n11', 'n12', 'n13', 'n14'],
    ])
    expect(mathNumbersReviewUnitIds).toHaveLength(14)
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

  it('adds chapter five only in the review build and keeps inquiries independent', async () => {
    vi.stubEnv('VITE_MATH_DATA_ANALYSIS_REVIEW', 'true')
    vi.resetModules()
    try {
      const catalog = await import('./mathCatalog')
      const { textbookRepository: reviewRepository } = await import('../../../repositories/textbookRepository')
      const topics = catalog.mathTextbookTopics.filter(topic => topic.chapterId === 'math-ch05-data-analysis')
      const chapterUnits = mathTextbookUnits.filter(unit => unit.chapter?.chapterId === 'math-ch05-data-analysis')
      const ids = chapterUnits.map(unit => unit.unitId)
      expect(catalog.mathDataAnalysisReviewEnabled).toBe(true)
      expect(topics.map(topic => topic.unitIds)).toEqual([ids.slice(0, 11), [ids[11]], [ids[12]]])
      expect(catalog.mathDataAnalysisReviewUnitIds).toEqual(ids)
      expect(catalog.mathDataAnalysisSetupGroups.main.map(group => group.unitIds))
        .toEqual([ids.slice(0, 4), ids.slice(4, 7), ids.slice(7, 11)])
      expect(catalog.mathDataAnalysisSetupGroups.inquiry.map(group => group.unitIds))
        .toEqual([[ids[11]], [ids[12]]])
      const chapterItems = chapterUnits.flatMap(unit => unit.sections.flatMap(section =>
        section.items.map(item => ({ item, guided: isDataAnalysisGuidedItem(unit, item.id) }))))
      const guidedItems = chapterItems.filter(({ guided }) => guided)
      expect(chapterItems.filter(({ guided }) => !guided)).toHaveLength(90)
      const originalGuided = guidedItems.map(({ item }) => item.id).filter(id => !/-r062-|-redesign-/.test(id))
      expect(originalGuided.sort()).toEqual([
        'da01-r004-b-first', 'da01-r004-b-second', 'da01-r004-b-sum', 'da01-r004-b-total',
        'da01-r004-a-first', 'da01-r004-a-second', 'da01-r004-a-sum',
        'da01-r016-cumulative-total', 'da01-r016-cumulative-meaning',
        'da02-r020-five-records', 'da02-r041-equal-share-total', 'da02-r041-undo-five',
        'da02-r041-sum-change', 'da02-r044-new-mean', 'da02-r045-middle-values', 'da02-r041-midpoint-expression', 'da02-r005-first-frequency', 'da02-r037-subtotal-meaning',
        'da03-r053-lower-middle-pair', 'da03-r053-upper-middle-pair', 'da03-r005-fence-distance', 'da03-r042-upper-middle-positions',
        'da04-r042-shifted-deviation', 'da04-r006-shift-sign',
        'da06-r039-a-x-mean', 'da06-r039-a-product-factor', 'da06-r039-zero-axes', 'da06-r025-pair-count',
        'da06-r027-positive-mean', 'da06-r039-positive-factor', 'da06-r007-denominator', 'da06-r039-reciprocal',
        'da06-r039-constant-x-sd', 'da06-r039-swapped-factor', 'da06-r027-negative-mean-sign', 'da06-r027-negative-sd-factor',
        'da06-r038-square-mean-comparison', 'da06-r039-positive-sum',
        'da08-r060-four-tail', 'da08-r008-coin-exponent', 'da08-r060-four-threshold', 'da08-r060-five-probability',
        'da08-r060-five-threshold', 'da08-r060-three-of-four-tail', 'da08-r043-card-rate-difference-expression',
        'da08-r060-one-group-orders', 'da08-r047-allocation-count', 'da08-r060-minimum-successes',
        'da08-r060-card-probability', 'da08-r060-card-threshold', 'da08-r035-test-decision',
        'da09-r021-linear-term', 'da09-r042-transformed-x-deviation', 'da09-r042-correlation-scale-denominator',
        'da10-r011-hokkaido-2020', 'da10-r053-akita-loss',
        'da11-r028-previous-y-mean', 'da11-r021-changed-factor',
        'da12-r012-distance-from-one', 'da12-r012-six-squared', 'da12-r035-squared-sum',
      ].sort())
      expect(guidedItems.length).toBeGreaterThan(originalGuided.length)
      for (let index = 0; index < ids.length; index += 1) {
        expect(catalog.mathTextbookNextUnitId(ids[index])).toBe(index < 10 ? ids[index + 1] : undefined)
      }
      const setupIds = (await reviewRepository.listLearningSetup()).map(unit => unit.unitId)
      const publishedIds = (await reviewRepository.listPublished()).map(unit => unit.unitId)
      expect(setupIds.filter(id => ids.includes(id))).toEqual(ids)
      expect(publishedIds.filter(id => ids.includes(id))).toEqual([])
      expect(catalog.mathNumbersReviewUnitIds).toHaveLength(14)
    } finally {
      vi.unstubAllEnvs()
      vi.resetModules()
    }
  })
})
