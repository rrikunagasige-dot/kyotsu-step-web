import { describe, expect, it } from 'vitest'
import { exercises } from '../../../data/mathPractice/dataAnalysis/catalog'
import { formatMath, renderPaper } from './paper'

const widths = [320, 390, 430, 1440]
const slot = /<button data-slot/g
const alt = /<button data-choice=/g

describe('approved practice sheets', () => {
  it.each(widths)('keeps one active blank, a matching drawer and a clean final sheet at %i px', width => {
    for (const ex of exercises) {
      for (let i = 0; i < ex.nodes.length; ++i) {
        const n = ex.nodes[i]
        const closed = renderPaper(ex.id, i, width, false, null, [], false)
        const open = renderPaper(ex.id, i, width, true, null, [], false)
        expect((closed.solution + closed.step).match(slot), n.id).toHaveLength(1)
        expect(closed.drawer).toBe('')
        expect(open.header).toEqual(closed.header)
        expect(open.drawer.match(alt), n.id).toHaveLength(n.options.length)
        expect(open.drawer).not.toContain('role="alert"')
        expect(Object.values(open).join(''), n.id).not.toMatch(/undefined|NaN|\[object Object\]|<script|javascript:/)
      }
      const end = renderPaper(ex.id, ex.nodes.length, width, true, null, [], false)
      expect(end.solution, ex.id).not.toMatch(/data-slot|data-choice|undefined|NaN|\[object Object\]/)
      expect(end.solution.length).toBeGreaterThan(10)
      expect(end.step + end.drawer).toBe('')
    }
  })

  it('shows feedback for each wrong single choice and exactly the non-matching subsets', () => {
    for (const ex of exercises) {
      for (const [i,n] of ex.nodes.entries()) {
        if (n.kind === 'multi') {
          for (let mask = 0; mask < 2 ** n.options.length; mask++) {
            const ids = n.options.flatMap((_, k) => mask & (1 << k) ? [k] : [])
            const matches = n.options.every((o, k) => ids.includes(k) === Boolean(o.checked))
            const after = renderPaper(ex.id, i, 390, true, null, ids, true)
            expect(after.drawer.includes('role="alert"'), n.id + '/' + mask).toBe(!matches)
            expect(after.drawer.match(/aria-pressed="true"/g)?.length ?? 0).toBe(ids.length)
          }
        } else {
          n.options.forEach((o, j) => {
            if (o.value === n.correct) return
            expect(o.ifWrong.trim().length, n.id).toBeGreaterThan(0)
            const wrong = renderPaper(ex.id, i, 390, true, j, [], false)
            expect(wrong.drawer).toContain('role="alert"')
            expect(wrong.drawer).toContain(`data-choice="${j}"`)
            expect(wrong.solution + wrong.step).toContain('もう一度')
          })
        }
      }
    }
  })
})

it('keeps the reviewed equalities and units together only in completed solutions',()=>{
  const expected:Record<string,number>={'323.2':3,'325.1':1,'330':3,'337.1':4,'338.2':1,'338.4':2,
    '347.1':8,'347.2':8,'352':4,A36:1,'A37.1':3,A38:3}
  let sum=0
  for(const ex of exercises){
    for(let j=0;j<ex.nodes.length;j++){
      const page=renderPaper(ex.id,j,320,true,null,[],false)
      expect(Object.values(page).join('')).not.toContain('da-equality')
    }
    const end=renderPaper(ex.id,ex.nodes.length,320,false,null,[],false)
    const count=end.solution.match(/class="keep da-equality"/g)?.length??0
    expect(count,ex.id).toBe(expected[ex.id]??0)
    if(ex.id==='A36'||ex.id==='A37.1')expect(end.solution).toContain('class="keep da-equality"><span class="var">a</span>')
    sum+=count
  }
  expect(sum).toBe(41)
})

it('keeps prior work accessible without moving the active blank into the disclosure',()=>{
  const first:Record<string,number>={'317.3':7,'334.1':14,'349':29,'352':10,A38:15,B40:10}
  let count=0
  for(const ex of exercises)for(let j=0;j<=ex.nodes.length;j++){
    const p=renderPaper(ex.id,j,390,false,null,[],false)
    const use=j<ex.nodes.length&&j+1>=first[ex.id]
    expect(p.solution.includes('da-recall')).toBe(use)
    expect(p.step.includes('da-observed')).toBe(ex.id==='352'&&j===11)
    if(!use)continue
    const folded=p.solution.split('</details>')[0]
    expect(folded).toContain('途中の計算を確認する')
    expect(folded).not.toContain('data-slot')
    expect((p.solution+p.step).match(slot)).toHaveLength(1)
    count++
  }
  expect(count).toBe(21)
})
it('keeps old attempts unchanged and delays the rounded coefficient and the comparison of ranges',()=>{
  for(const id of ['317.3','334.1','352']){
    expect(renderPaper(id,exercises.find(e=>e.id===id)!.nodes.length-1,390,true,null,[],false,1).solution).not.toContain('da-recall')
  }
  const recall=(id:string,j:number)=>renderPaper(id,j-1,320,true,null,[],false).solution.split('ここまでの結果')[1]
  expect(recall('349',32)).not.toContain('0.745454')
  expect(recall('349',33)).toContain('0.745454')
  expect(recall('A38',15)).not.toContain('範囲は')
  expect(recall('A38',16)).toContain('範囲は')
})

it('keeps kg upright inside a single pair of parentheses in both parts of the grip table',()=>{
  for(const w of [320,390,901,1440]){
    const source=renderPaper('349',0,w,false,null,[],false).source
    for(const hand of ['右手','左手']){
      expect(source.split(hand+'<span class="keep da-unit-group">（kg）</span>')).toHaveLength(3)
    }
    expect(source).not.toContain('<span class="var">k</span>')
    expect(source).toBe(renderPaper('349',33,w,false,null,[],false).source)
  }
})

describe('reading a statement and checking the finished sheet', () => {
  const bound = '<span class="keep da-bound">'
  const source = (id:string) => renderPaper(id, 0, 320, false, null, [], false).source
  it('keeps quantities, units and following punctuation on the same line', () => {
    for (const x of ['32 kg','36 kg']) expect(source('317.1')).toContain(bound+x+'</span>')
    expect(source('338.3')).toContain(bound+'<span class="keep"><span class="num">11</span><span class="unit">分</span></span>、</span>')
    expect(source('344')).toContain('<span class="unit"> m走</span>')
  })
  it('preserves subscripts and allows the long identity to wrap before the cross terms', () => {
    const groups = (s:string) => s.replaceAll(bound,'|').replace(/<[^>]*>/g,'').replaceAll(' ','')
    expect(groups(source('341.1'))).toContain('|u=（x−x0）÷c')
    const ex = exercises.find(q=>q.id==='A36')!
    const done = renderPaper(ex.id,ex.nodes.length,320,false,null,[],false)
    expect(groups(done.solution)).toContain('a2+b2+c2|+2（')
  })
  it('leaves all intermediate reasoning, answer buttons and questions intact', () => {
    for (const ex of exercises) for (let i=0;i<ex.nodes.length;i++){
      const r=renderPaper(ex.id,i,320,true,null,[],false)
      expect(r.solution+r.step+r.drawer,ex.id).not.toContain(bound)
    }
  })
  it('preserves the old layout in stored revision one answers', () => {
    for(const id of ['321','317.3','324.2']){
      const r=renderPaper(id,exercises.find(q=>q.id===id)!.nodes.length,320,false,null,[],false,1)
      expect(r.source+r.solution,id).not.toContain(bound)
    }
  })
})

describe('reading through the current choice and retry', () => {
  const group='<span class="keep da-chunk">'
  const split=(html:string)=>html.replaceAll(group,'|').replace(/<[^>]+>/g,'')
  it('keeps the slot with its unit on the initial attempt and the retry', () => {
    for (const bad of [null,1]) {
      const word=bad===null?'選択':'もう一度'
      expect(split(renderPaper('317.1',1,320,true,bad,[],false).solution)).toContain('|'+word+'人')
      expect(split(renderPaper('324.1',2,320,true,bad,[],false).step)).toContain('|='+word+' kg。')
    }
  })
  it('moves the leading operator with each complete product and punctuation with the preceding number', () => {
    expect(split(renderPaper('323.1',1,320,true,null,[],false).drawer)).toContain('|40×2|+50×5|+60×8|+70×7|+80×3')
    expect(split(renderPaper('A38',2,320,true,null,[],false).drawer)).toContain('|40，|49，|53，')
  })
  it('keeps one-person quantities in hints without showing the hint in advance', () => {
    const initial=renderPaper('335.1',1,320,true,null,[],false)
    const retry=renderPaper('335.1',1,320,true,2,[],false)
    expect(initial.drawer).not.toContain('1人分に直そう')
    expect(split(retry.drawer)).toContain('これは全員の合計です。|1人分に直そう。')
  })
  it('preserves fraction content, exponents and previous editions on retry', () => {
    const step=renderPaper('356.1',5,320,true,1,[],false).step
    expect(step.match(/aria-label="1割る2"/g)).toHaveLength(2)
    expect(step).toContain('<sup>10</sup>')
    for(const id of ['321','317.3','324.2']){
      const r=renderPaper(id,0,320,true,0,[],false,1)
      expect(r.step+r.solution+r.drawer).not.toContain(group)
    }
  })
})

describe('quantities and variables', () => {
  const kg='<span class="unit da-measure">kg</span>'
  const cm='<span class="unit da-measure">cm</span>'
  it('sets standalone units upright and preserves the italic variables beside them', () => {
    const r=renderPaper('346',0,320,true,null,[],false)
    expect(r.header).toContain('<span class="var">x</span>（'+cm+'）')
    expect(r.header).toContain('<span class="var">y</span>（'+kg+'）')
    expect(renderPaper('328',0,320,true,null,[],false).header).toContain(cm)
  })
  it('treats the unit after the slot identically on a retry', () => {
    for(const bad of [null,0]){
      expect(renderPaper('324.1',2,320,true,bad,[],false).step).toContain('</button> '+kg+'。')
      expect(renderPaper('328',3,320,true,bad,[],false).step).toContain('</button> '+cm+'。')
    }
  })
  it('preserves numeric units and does not change variable products, powers or a mean m', () => {
    expect(formatMath('何kgでしょうか。')).toContain(kg)
    expect(formatMath('40 kg')).toContain('<span class="unit"> kg</span>')
    expect(formatMath('50 m走')).toContain('<span class="unit"> m走</span>')
    expect(formatMath('cm＋kg＋m²')).not.toContain('da-measure')
    expect(formatMath('m')).toBe('<span class="var">m</span>')
  })
  it('uses the previous display for saved older exercises', () => {
    const r=renderPaper('346',0,320,false,null,[],false,1)
    expect(r.source).not.toContain('da-measure')
    expect(r.source).toContain('<span class="var">c</span><span class="var">m</span>')
  })
})

it.each(widths)('keeps the conclusion after the relevant choice, not before it, at %i px', width => {
  const lesson = (id: string, index: number, rev?: number, wrong: number | null = null) => {
    const p = renderPaper(id, index, width, wrong !== null, wrong, [], false, rev)
    return (p.solution + p.step + p.drawer).replace(/<[^>]*>/g, '').replace(/\s/g, '')
  }
  expect(lesson('320', 1)).toContain('比較する販売数の範囲')
  expect(lesson('320', 1, 1)).toContain('比較に使う列')
  expect(lesson('321', 3)).toContain('元の30日間で最も多く記録された気温について')
  expect(lesson('321', 3, 2)).not.toContain('元の30日間で最も多く記録された気温について')
  const target = '2.3kgの記録を直す場合だけ'
  for (let i = 0; i < 7; ++i) expect(lesson('324.2', i)).not.toContain(target)
  for (const i of [7, 8, 9]) expect(lesson('324.2', i)).toContain(target)
  expect(lesson('324.2', 7, 2)).not.toContain(target)
  expect(lesson('324.2', 7)).not.toContain('2.9kg')
  expect(lesson('334.2', 2)).toContain('1.414213')
  expect(lesson('334.2', 2)).not.toContain('2.828')
  expect(lesson('335.2', 1)).not.toContain('−12×6＋36＝−36')
  for (const i of [2, 5]) expect(lesson('335.2', i)).toMatch(/−12×6[+＋]36[=＝]−36/)
  expect(lesson('341.2', 2, 2, 1)).toContain('あと何を足しますか')
  expect(lesson('341.2', 2, 1, 1)).toContain('得点の原点')
  expect(() => lesson('324.2', 7, 4)).toThrow()
})
