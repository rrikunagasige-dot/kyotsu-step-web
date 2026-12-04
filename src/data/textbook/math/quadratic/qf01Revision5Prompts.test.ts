import { describe, expect, it } from 'vitest'
import { qf01Revision5Questions, qf01Revision5SlotTemplate } from './qf01Revision5Prompts'

describe('QF01 revision 5 question display', () => {
  it('gives one answer to matching positions on both sides of the equation', () => {
    const template = 'x+y§0§x=20§0§x'
    expect(qf01Revision5SlotTemplate(template)).toEqual({
      source: 'x+y§0§x=20§1§x',
      exponent: false,
      repeated: true,
    })
    expect(template.replaceAll('§0§', '-')).toBe('x+y-x=20-x')
  })

  it('keeps an unanswered exponent outside KaTeX braces until the exponent is known', () => {
    expect(qf01Revision5SlotTemplate('f(2)=2^{§0§}-1')).toEqual({
      source: 'f(2)=2§0§-1',
      exponent: true,
      repeated: false,
    })
  })

  it('uses learner questions for the retained interpretation and calculation tasks', () => {
    expect(qf01Revision5Questions['qf01-r3-n04-value-meaning-answer']).toBe('−10は何を表しますか？')
    expect(qf01Revision5Questions['qf01-n19-answer']).not.toContain('0<x<20')
    expect(Object.values(qf01Revision5Questions).every(question => question.endsWith('？'))).toBe(true)
  })
})
