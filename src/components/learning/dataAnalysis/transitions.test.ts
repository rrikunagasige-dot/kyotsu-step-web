// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { byCode, exercises } from '../../../data/mathPractice/dataAnalysis/catalog'
import { renderPaper } from './paper'

function page(id: string, index: number, open = true, revision?: number) {
  const paper = renderPaper(id, index, 320, open, null, [], false, revision)
  const section = document.createElement('section')
  section.innerHTML = paper.solution + paper.step
  return section
}
function plot(id: string, step: number) {
  return page(id, step).querySelector('.current svg')?.getAttribute('aria-label')
}
function row(id: string, step: number, index: number, revision?: number) {
  const element = page(id,step,true,revision).querySelectorAll<HTMLTableRowElement>('.current tr')[index]
  return Array.from(element.cells, x => x.textContent?.replaceAll('−','-'))
}

describe('what the learner can see before and after a decision', () => {
  it('fills the histogram by one bar per confirmed class, including the alternative text', () => {
    for (let n=0; n<=8; n++) {
      const state = page('316.2',2+n)
      const chart = state.querySelector('svg')
      if (n < 8) {
        const active = state.querySelectorAll('.da-draw .keep')
        expect(active).toHaveLength(2)
        expect(active[0].textContent).toMatch(/℃以上.*℃未満/)
        expect(active[1].textContent).toBe([4,2,2,5,9,2,5,1][n] + '日')
      }
      expect(chart?.querySelectorAll('rect[fill-opacity=".76"]')).toHaveLength(n)
      expect(chart?.getAttribute('aria-label')?.match(/未満は/g)?.length ?? 0).toBe(n)
    }
  })

  it.each([1,2])('keeps the current and future rows of the deviation table blank, revision %i', revision => {
    const shift = revision === 2 ? 1 : 0
    if (shift) {
      const prompt = page('334.1', 4, false, 2)
      expect(prompt.textContent).toContain('2乗する順序')
      expect(prompt.querySelector('.current tr')).toBeNull()
    }
    expect(row('334.1',4 + shift,1,revision)).toEqual(['1','5','選択','·'])
    expect(row('334.1',5 + shift,1,revision)).toEqual(['1','5','-1','選択'])
    expect(row('334.1',8 + shift,3,revision)).toEqual(['3','8','2','4'])
    expect(row('334.1',8 + shift,4,revision)).toEqual(['4','10','選択'])
    expect(row('334.1',8 + shift,5,revision)).toEqual(['5','5','·','·'])
  })

  it.each(['343.1','343.2'])('draws %s in the order of the columns', id => {
    for (let i=0; i<10; i++) {
      expect(plot(id,i+2)).toContain('記入した' + i + '点')
      const closed = page(id,i+2,false)
      expect(closed.querySelectorAll('.scatter circle')).toHaveLength(i)
      const open = page(id,i+2)
      expect(open.querySelectorAll('.scatter circle[fill="#006256"]')).toHaveLength(i)
      expect(open.querySelectorAll('.scatter circle[stroke="#124f85"]')).toHaveLength(4)
    }
  })

  it('waits for each pair, product, and sum at 349', () => {
    expect(row('349',4,1).slice(1)).toEqual(['·','·','·','·','·'])
    expect(row('349',5,1).slice(1)).not.toContain('選択')
    expect(row('349',5,1)[5]).toBe('·')
    expect(row('349',6,1)).not.toContain('·')
    expect(row('349',24,11).slice(1)).toEqual(['·','·','·','·','·'])
    expect(row('349',25,11).slice(1)).toEqual(['0','0','·','·','·'])
    expect(row('349',27,11)[5]).toBe('·')
  })

  it('separates the two tail areas from the decisions at 5%', () => {
    expect(row('352',2,1)).toEqual(['A','·','·','·'])
    expect(row('352',4,1)).toEqual(['A','144','·','·'])
    expect(row('352',5,2)).toEqual(['B','·','·','·'])
    expect(row('352',7,2)).toEqual(['B','43','1000','·'])
    expect(row('352',8,1)[3]).toBe('14.4％')
    expect(row('352',8,2)[3]).toBe('·')
    expect(row('352',9,2)[3]).toBe('4.3％')
  })

  it('does not show either set of whiskers or the outlier before it has been determined', () => {
    expect(plot('A38',8)).not.toContain('箱の左端')
    expect(plot('A38',9)).toContain('53、60、71')
    expect(plot('A38',9)).not.toContain('ひげの先')
    expect(plot('A38',10)).toContain('ひげの先は40と80')
    expect(plot('A38',10)).not.toContain('白丸')
    expect(plot('A38',11)).toContain('134に白丸')
    expect(plot('A38',12)).not.toContain('52と90')
    expect(plot('A38',13)).toContain('52と90')
    expect(page('A38',14).querySelectorAll('circle')).toHaveLength(1)
  })

  it('links every prerequisite to a fully worked sheet with no active answer controls', () => {
    let count = 0
    for (const ex of exercises) {
      const paper = renderPaper(ex.id,0,390,false,null,[],false)
      for (const [prior] of ex.refs) {
        const target = byCode.get(prior)!
        expect(target,ex.id).toBeDefined()
        expect(paper.header).toContain('data-prior="'+prior+'"')
        expect(page(prior,target.nodes.length).querySelector('button[data-slot]')).toBeNull()
        count++
      }
    }
    expect(count).toBe(16)
  })
})
