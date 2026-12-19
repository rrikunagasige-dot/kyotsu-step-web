// @vitest-environment jsdom
import { afterEach,beforeEach,expect,it,vi } from 'vitest'
import { cleanup,fireEvent,render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { byCode,exercises,ready, type Exercise } from '../../../data/mathPractice/dataAnalysis/catalog'
import { openExercise } from '../../../data/mathPractice/dataAnalysis/navigation'
import { useAppStore } from '../../../stores/useAppStore'
import BlankPage from './BlankPage'
import DataLesson from './DataLesson'
import { VarianceExtension } from './VarianceExtension'
import { varianceKey,emptyRound,records,feedback,readVariance,saveVariance } from './variancePractice'
import { blankKey,fresh } from './blankBook'

const get=useAppStore.getState
const q=byCode.get('336.2')!
const see=(s:string)=>document.querySelector<HTMLElement>(s)
const tap=(s:string)=>fireEvent.click(see(s)!)
const change=(s:string,value:string)=>fireEvent.change(see(s)!,{target:{value}})
const text=()=>see('.da-variance')!.textContent!
const stage=()=>see('.da-variance')?.dataset.stage
const record=()=>JSON.stringify(get())
const extension=()=>{const view=render(<VarianceExtension/>);tap('[data-variance]');return view}
const paper=()=>{tap('.cd-paper input');tap('[data-lock-vr]')}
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

it('offers only in the completed blank exercise 336.2, leaves the original untouched',()=>{
  expect(exercises).toHaveLength(78)
  for(const ex of exercises.filter(ready)){
    const raw=JSON.stringify([{...fresh(),step:2,words:['原題の答案','原題の根拠']}])
    sessionStorage.setItem(blankKey(ex),raw)
    const v=render(<MemoryRouter><BlankPage ex={ex} bookOrder/></MemoryRouter>)
    expect(!!see('[data-variance]')).toBe(ex===q)
    if(ex===q){
      const before=record()
      tap('[data-variance]');paper();paper();paper();tap('[data-solution-vr]')
      fireEvent(see('.da-variance')!,new Event('cancel',{bubbles:false,cancelable:true}))
      expect(see('.da-variance')).toBeNull()
      expect(record()).toBe(before)
      expect(sessionStorage.getItem(blankKey(q))).toBe(raw)
      tap('[data-again]');expect(see('[data-variance]')).toBeNull()
      change('#da-words','回答');tap('[data-commit]');expect(see('[data-variance]')).toBeNull()
    }
    v.unmount()
  }
})
it('requires all 7 decisions and excludes an unfinished preview',()=>{
  const sid=openExercise(q)
  const view=render(<Screen sid={sid} ex={q}/>)
  tap('.modes button:last-child')
  expect(see('[data-variance]')).toBeNull()
  tap('.modes button:first-child')
  expect(q.nodes).toHaveLength(7)
  for(const n of q.nodes){
    expect(see('[data-variance]')).toBeNull()
    tap('[data-slot]')
    const answer=n.options.findIndex(x=>x.value===n.correct)
    tap('[data-choice="'+answer+'"]')
  }
  const saved=record()
  tap('[data-variance]');change('#vr-text','元の7判断に含めない');tap('[data-lock-vr]');tap('[data-close-vr]')
  expect(record()).toBe(saved)
  expect(get().learningSessions[sid].completedAt).toBeTruthy()
  tap('.controls button:first-child');expect(see('[data-variance]')).toBeNull()
  view.unmount()
})
it('protects corrupt or future-stage data, and reports failed writes',()=>{
  for(const value of ['?', '[]', ...[{stage:1},{stage:0,notes:'premature'},{paper:[0,0]},{words:['','future','']},{numbers:['3']},{numbers:Array(6).fill('9')}].map(x=>JSON.stringify([{...emptyRound(),...x}]))]){
    sessionStorage.setItem(varianceKey,value)
    const v=extension();expect(see('[data-saved=protected]')).toBeTruthy()
    paper();expect(sessionStorage.getItem(varianceKey)).toBe(value);v.unmount()
  }
  sessionStorage.clear()
  const original=readVariance()
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('quota')})
  expect(saveVariance(original,[emptyRound()]).status).toBe('unsaved')
  extension();paper();expect(see('[data-saved=unsaved]')).toBeTruthy()
})
it('locks each answer, separates all three records and protects the prior session',()=>{
  sessionStorage.setItem('juku.da.transfer.349.pairs.1','keep')
  const view=extension()
  expect(stage()).toBe('0')
  expect(text()).not.toMatch(/別の日|補正|2乗|解答例/)
  const table=()=>Array.from(document.querySelectorAll('.da-variance table:first-of-type td'),n=>Number(n.textContent)).slice(0,6)
  expect(table()).toEqual([12,8,3,8,4,9])
  change('#vr-text',' 　');tap('[data-lock-vr]');expect(see('[role=alert]')).toBeTruthy()
  change('#vr-text','<b>根拠</b>');tap('[data-lock-vr]')
  expect(stage()).toBe('1');expect(text()).not.toMatch(/補正|解答例/)
  expect(table()).toEqual([8,12,3,3,4,9])
  expect(see('[data-written] b')).toBeNull()
  paper();expect(stage()).toBe('2')
  expect(table()).toEqual([12,8,3,8,4,9])
  expect(see('[data-number],.cd-example')).toBeNull()
  change('#vr-text','全体の平均');view.unmount()
  extension()
  expect((see('#vr-text') as HTMLTextAreaElement).value).toBe('全体の平均')
  tap('[data-lock-vr]');expect(stage()).toBe('3')
  expect(see('[data-example]')).toBeNull()
  tap('[data-check-vr]');expect(text()).toContain('入力しよう')
  change('#vr-n0','100');change('#vr-n1','6')
  tap('[data-check-vr]')
  expect(see('#vr-msg0')!.textContent).toContain('合計')
  change('#vr-n0','5')
  expect(see('#vr-msg0')!.textContent).toBe('')
  expect(see('#vr-msg1')!.textContent).toContain('重み')
  tap('[data-solution-vr]');expect(stage()).toBe('4')
  expect(document.querySelectorAll('[data-example]')).toHaveLength(3)
  expect(text()).toContain('基準がそろっている')
  const units=Array.from(document.querySelectorAll('.da-variance p span.keep')).filter(x=>x.childElementCount===0&&x.textContent?.includes('cm'))
  expect(units.length).toBeGreaterThan(25)
  for(const unit of units){
    expect(unit.closest('.pair-equation')).toBeTruthy()
    expect(unit.previousElementSibling?.textContent).toMatch(/[0-9x²]$/)
  }
  change('#vr-notes','確認済');tap('[data-again-vr]')
  expect(text()).not.toMatch(/根拠|確認済|解答例/)
  paper();paper();paper();tap('[data-solution-vr]')
  for(const s of ['根拠','全体の平均','確認済'])expect(see('[data-vr-past]')!.textContent).toContain(s)
  expect(sessionStorage.getItem('juku.da.transfer.349.pairs.1')).toBe('keep')
})
it('recomputes means and population variances from individual lengths',()=>{
  const mean=(x:number[])=>x.reduce((a,b)=>a+b)/x.length
  const variance=(x:number[])=>mean(x.map(v=>(v-mean(x))**2))
  const raw=records.map(rows=>rows.flatMap(([n,m,v])=>{
    const values=Array.from({length:n},(_,k)=>m+(k%2?1:-1)*Math.sqrt(v))
    expect(variance(values)).toBe(v);return values
  }))
  raw.push(raw[0].map(x=>x-1))
  for(const [i,x] of raw.entries()){
    expect([mean(x),variance(x)]).toEqual([[5,12],[3,7],[4,12]][i])
    expect(feedback(2*i,String(mean(x)))).toContain('合って')
    expect(feedback(2*i+1,String(variance(x)))).toContain('合って')
  }
})
it('asks different questions for the sum, weighted mean, second moment and translation',()=>{
  const cases:[number,string,string][]=[
    [0,'＋００５．０','合って'],[0,'5.5','平均をそのまま'],[1,'13','足した'],[1,'6','重み'],[1,'37','2乗の平均'],
    [1,'7','個数'],[1,'6.5','2で割る'],[2,'60','合計'],[3,'16','2乗の平均'],[3,'140','合計'],[4,'6','長く'],[5,'11','一定量'],
    [5,'13','補正前'],[5,'28','2乗の平均'],[3,'−1','負'],[0,'5.00000000000000001','桁数'],[1,'12cm','単位'],[0,'5e0','単位'],[1,'','']
  ]
  for(const [i,s,expectation] of cases)expect(feedback(i,s)).toContain(expectation)
})
