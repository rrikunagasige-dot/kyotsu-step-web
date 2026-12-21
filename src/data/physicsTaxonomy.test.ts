import { describe, expect, it } from 'vitest'
import { japanesePracticeQuestions } from './questions'
import { builtInQuestionsZh } from './questions.zh'
import { buildPhysicsTopicSummary, physicsTaxonomy, physicsTopicForQuestion } from './physicsTaxonomy'

describe('physics taxonomy', () => {
  it('keeps the approved 5-domain / 23-topic structure short and unique', () => {
    expect(physicsTaxonomy.map((domain) => domain.id)).toEqual(['mechanics', 'thermal', 'waves', 'electromagnetism', 'atomic'])
    expect(physicsTaxonomy.map((domain) => domain.topics.length)).toEqual([8, 2, 3, 6, 4])

    const topics = physicsTaxonomy.flatMap((domain) => domain.topics)
    expect(topics).toHaveLength(23)
    expect(new Set(topics.map((topic) => topic.id)).size).toBe(topics.length)
    expect(topics.every((topic) => topic.label.ja.length <= 8)).toBe(true)

    const aliases = topics.flatMap((topic) => topic.aliases.map((alias) => [alias, topic.id] as const))
    expect(new Set(aliases.map(([alias]) => alias)).size).toBe(aliases.length)
  })

  // Continuous lessons do not add the old 1A–1G worked examples to the bank.
  for (const [language, catalog] of [['ja', japanesePracticeQuestions], ['zh', builtInQuestionsZh]] as const) {
    it(`classifies each published standalone physics question in ${language}`, () => {
      const physics = catalog.filter(question => question.subject === 'physics')
      expect(physics).toHaveLength(3)
      expect(physics.every(question => question.status === 'published')).toBe(true)
      expect(Object.fromEntries(physics.map(q => [q.questionId, physicsTopicForQuestion(q)]))).toEqual({
        'physics-motion-01': 'motion',
        'physics-circuit-01': 'current',
        'physics-magnetic-01': 'magnetic-field',
      })

      const summary = buildPhysicsTopicSummary(catalog)
      expect(summary.counts.motion).toBe(1)
      expect(summary.counts.current).toBe(1)
      expect(summary.counts['magnetic-field']).toBe(1)
      expect(Object.values(summary.counts).reduce((sum, count) => sum + count, 0)).toBe(3)
      expect(summary.unclassified).toBe(0)
    })
  }

  it('recognizes the motion topic used by the earlier worked examples', () => {
    const sample = japanesePracticeQuestions.find(q => q.questionId === 'physics-motion-01')!
    const taxonomy = { ...sample.taxonomy, minorUnit: 'motion' }
    expect(physicsTopicForQuestion({ subject: 'physics', taxonomy })).toBe('motion')
  })
})
