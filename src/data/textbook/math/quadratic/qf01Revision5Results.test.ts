import { describe, expect, it } from 'vitest'
import presentation from './qf01ReadingPresentation.json'
import { qf01Revision5DisplayedNumber, qf01Revision5EndpointConclusion, qf01Revision5FinalConclusion, qf01Revision5ResultSources } from './qf01Revision5Results'

describe('QF01 result sources', () => {
  it('uses only canonical blocks from the corresponding stage of the lesson', () => {
    const stages = presentation.viewContracts.STAGE_HISTORY_CONTRACT.stages
    expect(qf01Revision5ResultSources).toHaveLength(stages.length)
    qf01Revision5ResultSources.forEach((references, index) => {
      for (const { blockId, contextBlockId } of references) {
        expect(presentation.canonicalBlockIds).toContain(blockId)
        expect(stages[index].fullLessonBlockRefs).toContain(blockId)
        if (contextBlockId) expect(stages[index].fullLessonBlockRefs).toContain(contextBlockId)
      }
    })
  })

  it('links the endpoint explanation and the final proof, not just the two intervals', () => {
    expect(qf01Revision5ResultSources[7]).toContainEqual({
      blockId: 'qf01-r3-c3-s08-p07',
      view: 'endpoint-conclusion',
    })
    expect(qf01Revision5ResultSources[8]).toContainEqual({ blockId: qf01Revision5FinalConclusion })
    const lastProof = presentation.blockVisibility.find(rule => rule.blockId === qf01Revision5FinalConclusion)
    expect(lastProof?.visibleWhen.allSolved).toContain('qf01-r3-n22-inverse-answer')
  })

  it('shows which side vanishes at each endpoint and restores the inverse argument', () => {
    expect(qf01Revision5EndpointConclusion).toMatch(/x=0.*縦.*x=20.*横/)
    expect(qf01Revision5ResultSources[8].map(reference => reference.blockId)).toEqual([
      'qf01-r3-c3-s09-f03',
      'qf01-r3-c3-s09-p08',
      'qf01-r3-c3-s09-f05',
      qf01Revision5FinalConclusion,
    ])
  })

  it('numbers the square before the return to the complete function', () => {
    expect(qf01Revision5DisplayedNumber('qf01-r3-c2-s06-f07', 7)).toBe(6)
    expect(qf01Revision5DisplayedNumber('qf01-r3-c2-s06-f09', 6)).toBe(7)
    expect(qf01Revision5DisplayedNumber('qf01-r3-c3-s07-f07', 8)).toBe(8)
  })
})
