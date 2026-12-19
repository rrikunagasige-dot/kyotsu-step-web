// @vitest-environment jsdom
import { afterEach,beforeEach,expect,it,vi } from 'vitest'
import { cleanup,fireEvent,render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { byCode,exercises,ready, type Exercise } from '../../../data/mathPractice/dataAnalysis/catalog'
import { openExercise } from '../../../data/mathPractice/dataAnalysis/navigation'
import { useAppStore } from '../../../stores/useAppStore'
import BlankPage from './BlankPage'
import DataLesson from './DataLesson'
import { PairExtension } from './PairExtension'
import { pairKey,emptyRound,records,feedback,readPairs,savePairs } from './pairPractice'
import { blankKey,fresh } from './blankBook'

const get=useAppStore.getState
const q=byCode.get('349')!
const see=(s:string)=>document.querySelector<HTMLElement>(s)
const tap=(s:string)=>fireEvent.click(see(s)!)
const change=(s:string,value:string)=>fireEvent.change(see(s)!,{target:{value}})
const text=()=>see('.da-pairs')!.textContent!
const stage=()=>see('.da-pairs')?.dataset.stage
const record=()=>JSON.stringify(get())
const extension=()=>{const view=render(<PairExtension/>);tap('[data-pairs]');return view}
const paper=()=>{tap('.cd-paper input');tap('[data-lock-pair]')}
function Screen({sid,ex}:{sid:string;ex:Exercise}) {
  const run=useAppStore(s=>s.learningSessions[sid])
  return <MemoryRouter><DataLesson run={run} ex={ex}/></MemoryRouter>
}
beforeEach(()=>{
  sessionStorage.clear()
  get().resetProgress()
  vi.spyOn(window,'scrollTo').mockImplementation(()=>{})
  vi.spyOn(window,'scrollBy').mockImplementation(()=>{})
  Object.defineProperties(HTMLDialogElement.prototype,{
    showModal:{configurable:true,value(this:HTMLDialogElement){this.open=true}},
    close:{configurable:true,value(this:HTMLDialogElement){this.open=false}},
  })
})
afterEach(()=>{cleanup();vi.restoreAllMocks()})

it('offers only in the completed blank exercise 349, leaves the original untouched',()=>{
  expect(exercises).toHaveLength(78)
  for(const ex of exercises.filter(ready)){
    const raw=JSON.stringify([{...fresh(),step:2,words:['原題の答案','原題の根拠']}])
    sessionStorage.setItem(blankKey(ex),raw)
    const v=render(<MemoryRouter><BlankPage ex={ex} bookOrder/></MemoryRouter>)
    expect(!!see('[data-pairs]')).toBe(ex===q)
    if(ex===q){
      const before=record()
      tap('[data-pairs]');paper();paper();paper();tap('[data-solution-pair]')
      fireEvent(see('.da-pairs')!,new Event('cancel',{bubbles:false,cancelable:true}))
      expect(see('.da-pairs')).toBeNull()
      expect(record()).toBe(before)
      expect(sessionStorage.getItem(blankKey(q))).toBe(raw)
      tap('[data-again]');expect(see('[data-pairs]')).toBeNull()
      change('#da-words','回答');tap('[data-commit]');expect(see('[data-pairs]')).toBeNull()
    }
    v.unmount()
  }
})
it('requires all 33 decisions and excludes an unfinished preview',()=>{
  const sid=openExercise(q)
  const view=render(<Screen sid={sid} ex={q}/>)
  tap('.modes button:last-child')
  expect(see('[data-pairs]')).toBeNull()
  tap('.modes button:first-child')
  expect(q.nodes).toHaveLength(33)
  for(const n of q.nodes){
    expect(see('[data-pairs]')).toBeNull()
    tap('[data-slot]')
    const answer=n.options.findIndex(x=>x.value===n.correct)
    tap('[data-choice="'+answer+'"]')
  }
  const saved=record()
  tap('[data-pairs]');change('#pair-text','元の33判断に含めない');tap('[data-lock-pair]');tap('[data-close-pair]')
  expect(record()).toBe(saved)
  expect(get().learningSessions[sid].completedAt).toBeTruthy()
  tap('.controls button:first-child');expect(see('[data-pairs]')).toBeNull()
  view.unmount()
})
it('protects corrupt or future-stage data, and reports failed writes',()=>{
  for(const value of ['?', '[]', ...[{stage:1},{stage:0,notes:'premature'},{paper:[0,0]},{words:['','future','']},{numbers:['3']},{numbers:Array(6).fill('9')}].map(x=>JSON.stringify([{...emptyRound(),...x}]))]){
    sessionStorage.setItem(pairKey,value)
    const v=extension();expect(see('[data-saved=protected]')).toBeTruthy()
    paper();expect(sessionStorage.getItem(pairKey)).toBe(value);v.unmount()
  }
  sessionStorage.clear()
  const original=readPairs()
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('quota')})
  expect(savePairs(original,[emptyRound()]).status).toBe('unsaved')
  extension();paper();expect(see('[data-saved=unsaved]')).toBeTruthy()
})
it('keeps each new task hidden, restores work, and retains all three answers',()=>{
  const view=extension()
  expect(stage()).toBe('0')
  expect(text()).not.toMatch(/得点|並べ|積の和|相関|解答例|0.87/)
  expect(Array.from(document.querySelectorAll('.pair-records td'),n=>Number(n.textContent))).toEqual([3,1,5,2,4,20,22,18,23,17])
  change('#pair-text','　 ');tap('[data-lock-pair]');expect(stage()).toBe('0')
  expect(see('[role=alert]')).toBeTruthy()
  change('#pair-text','<b>自分の方法</b>');tap('[data-lock-pair]')
  expect(stage()).toBe('1');expect(text()).toContain('並べ')
  expect(text()).not.toMatch(/得点|積の和|相関|解答例/)
  expect(see('[data-written] b')).toBeNull()
  paper();expect(stage()).toBe('2')
  expect(text()).toContain('得点')
  expect(see('[data-number],.cd-example')).toBeNull()
  change('#pair-text','同じ人');view.unmount()
  extension()
  expect((see('#pair-text') as HTMLTextAreaElement).value).toBe('同じ人')
  tap('[data-lock-pair]');expect(stage()).toBe('3')
  expect(see('[data-example]')).toBeNull()
  tap('[data-check-pair]');expect(text()).toContain('入力しよう')
  change('#pair-n0','−2.8');change('#pair-n1','-0.86')
  tap('[data-check-pair]')
  expect(see('#pair-msg0')!.textContent).toContain('共分散')
  change('#pair-n0','-14')
  expect(see('#pair-msg0')!.textContent).toBe('')
  expect(see('#pair-msg1')!.textContent).toContain('第3位')
  tap('[data-solution-pair]');expect(stage()).toBe('4')
  expect(document.querySelectorAll('[data-example]')).toHaveLength(3)
  expect(text()).toContain('断定できない')
  change('#pair-notes','列の対応');tap('[data-again-pair]')
  expect(text()).not.toMatch(/自分の方法|同じ人|列の対応|解答例/)
  paper();paper();paper();tap('[data-solution-pair]')
  for(const s of ['自分の方法','同じ人','列の対応','-14','-0.86'])expect(see('[data-pair-past]')!.textContent).toContain(s)
  expect(record()).not.toContain('自分の方法')
})
it('checks the original, re-paired and transformed data independently using raw moments',()=>{
  const x=records.map(r=>r[1]), y=records.map(r=>r[2])
  const total=(xs:number[])=>xs.reduce((a,b)=>a+b,0)
  const dot=(a:number[],b:number[])=>total(a.map((v,i)=>v*b[i]))-total(a)*total(b)/a.length
  const cases=[[x,y],[x,[...y].sort((a,b)=>a-b)],[x.map(t=>t+1),y.map(t=>60-2*t)]]
  for(const [i,[a,b]] of cases.entries()){
    const product=dot(a,b)
    const rho=product/Math.sqrt(dot(a,a)*dot(b,b))
    expect(product).toBe([-14,5,28][i])
    expect(rho.toFixed(2)).toBe(['-0.87','0.31','0.87'][i])
    expect(feedback(2*i,String(product))).toContain('合って')
    expect(feedback(2*i+1,rho.toFixed(2))).toContain('合って')
  }
})
it('distinguishes units, signs, swapped data, rounding and malformed entries',()=>{
 const samples:[number,string,string][]=[
  [0,'－１４．００','合って'],[1,'−.870','合って'],[5,'＋０．８７','合って'],
  [0,'-2.8','共分散'],[2,'1','共分散'],[4,'5.6','共分散'],
  [2,'-14','時間の行'],[1,'0.87','平均'],[3,'1.02','絶対値'],[5,'-0.87','秒数'],[1,'-0.868','第3位'],
  [3,'0.310000000000000001','桁数'],[1,'-.87%','数だけ'],[2,'5e0','数だけ'],[1,'','']
 ]
 for(const [i,s,expected] of samples)expect(feedback(i,s)).toContain(expected)
})
