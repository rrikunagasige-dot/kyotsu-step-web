// @vitest-environment jsdom
import { afterEach,beforeEach,expect,it,vi } from 'vitest'
import { cleanup,fireEvent,render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { byCode,exercises,ready,previousPaper, type Exercise } from '../../../data/mathPractice/dataAnalysis/catalog'
import { openExercise } from '../../../data/mathPractice/dataAnalysis/navigation'
import { useAppStore } from '../../../stores/useAppStore'
import BlankPage from './BlankPage'
import DataLesson from './DataLesson'
import { CoinExtension } from './CoinExtension'
import { coinKey,emptyRound,experiments,feedback,readCoins,saveCoins } from './coinPractice'
import { blankKey,fresh } from './blankBook'

const get=useAppStore.getState
const q=byCode.get('352')!
const see=(s:string)=>document.querySelector<HTMLElement>(s)
const tap=(s:string)=>fireEvent.click(see(s)!)
const change=(s:string,value:string)=>fireEvent.change(see(s)!,{target:{value}})
const text=()=>see('.da-coins')!.textContent!
const stage=()=>see('.da-coins')?.dataset.stage
const record=()=>JSON.stringify(get())
const extension=()=>{const view=render(<CoinExtension/>);tap('[data-coins]');return view}
const paper=()=>{tap('.cd-paper input');tap('[data-lock-cd]')}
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

it('offers only in the completed blank exercise 352, leaves the original untouched',()=>{
  expect(exercises).toHaveLength(78)
  for(const ex of exercises.filter(ready)){
    const raw=JSON.stringify([{...fresh(),step:2,words:['原題の答案','原題の根拠']}])
    sessionStorage.setItem(blankKey(ex),raw)
    const v=render(<MemoryRouter><BlankPage ex={ex} bookOrder/></MemoryRouter>)
    expect(!!see('[data-coins]')).toBe(ex===q)
    if(ex===q){
      const before=record()
      tap('[data-coins]');paper();paper();tap('[data-solution-cd]')
      fireEvent(see('.da-coins')!,new Event('cancel',{bubbles:false,cancelable:true}))
      expect(see('.da-coins')).toBeNull()
      expect(record()).toBe(before)
      expect(sessionStorage.getItem(blankKey(q))).toBe(raw)
      tap('[data-again]');expect(see('[data-coins]')).toBeNull()
      change('#da-words','回答');tap('[data-commit]');expect(see('[data-coins]')).toBeNull()
    }
    v.unmount()
  }
})
it('requires all thirteen decisions and excludes an old edition and an unfinished preview',()=>{
  const sid=openExercise(q)
  const view=render(<Screen sid={sid} ex={q}/>)
  tap('.modes button:last-child')
  expect(see('[data-coins]')).toBeNull()
  tap('.modes button:first-child')
  expect(q.nodes).toHaveLength(13)
  for(const n of q.nodes){
    expect(see('[data-coins]')).toBeNull()
    tap('[data-slot]')
    const answer=n.options.findIndex(x=>x.value===n.correct)
    tap('[data-choice="'+answer+'"]')
  }
  const saved=record()
  tap('[data-coins]');change('#cd-text','元の13判断に含めない');tap('[data-lock-cd]');tap('[data-close-cd]')
  expect(record()).toBe(saved)
  expect(get().learningSessions[sid].completedAt).toBeTruthy()
  tap('.controls button:first-child');expect(see('[data-coins]')).toBeNull()
  view.unmount()
  const old=previousPaper.questions.find(x=>x.id==='352')!
  expect(old).not.toBe(q)
  render(<MemoryRouter><DataLesson run={{...get().learningSessions[sid],questionRevision:1}} ex={old}/></MemoryRouter>)
  expect(see('[data-coins]')).toBeNull()
})
it('withholds the second question, feedback, solutions and previous work until needed',()=>{
  const view=extension()
  expect(text()).not.toMatch(/1％|1\.7％|7\.8％|62\.5％|解答例|以上|表が出やすいとまでは/)
  expect(see('.da-coins .ht,.da-coins [data-number]')).toBeNull()
  expect(document.querySelectorAll('.da-coins td')).toHaveLength(100)
  for(const {rows,n} of experiments)for(const k of [0,1]){
    const cells=document.querySelectorAll('[data-tosses="'+n+'"] tr:nth-child('+(k+1)+') td')
    expect(Array.from(cells,x=>Number(x.textContent))).toEqual(rows[k].slice(1))
  }
  change('#cd-text','　 ');tap('[data-lock-cd]');expect(stage()).toBe('0')
  expect(see('[role=alert]')).toBeTruthy()
  change('#cd-text','<b>最初の根拠</b>');tap('[data-lock-cd]')
  expect(stage()).toBe('1');expect(text()).toContain('1％')
  expect(see('[data-written] b,.cd-example,[data-number]')).toBeNull()
  tap('[data-lock-cd]');expect(stage()).toBe('1')
  paper();expect(stage()).toBe('2')
  tap('[data-check-cd]');expect(text()).toContain('入力しよう')
  change('#cd-n0','9');change('#cd-n3','35')
  tap('[data-check-cd]')
  expect(see('#cd-msg0')!.textContent).toContain('同じ回数')
  change('#cd-n0','17')
  expect(see('#cd-msg0')!.textContent).toBe('')
  expect(see('#cd-msg3')!.textContent).toContain('同じ回数')
  view.unmount()
  extension()
  expect(stage()).toBe('2')
  expect((see('#cd-n0') as HTMLInputElement).value).toBe('17')
  expect(see('.cd-example,[data-boundary]')).toBeNull()
  tap('[data-solution-cd]')
  for(const word of ['17','1.7','78','7.8','62.5','0.9','3.5','公正だと証明'])expect(text()).toContain(word)
  expect(document.querySelectorAll('.cd-equation')).toHaveLength(8)
  expect(document.querySelectorAll('[data-boundary] .cd-equation.keep')).toHaveLength(2)
  change('#cd-notes','<img>もう一度数える')
  tap('[data-again-cd]')
  expect(stage()).toBe('0');expect(text()).not.toMatch(/最初の根拠|もう一度数える|62\.5/)
  paper();paper();tap('[data-solution-cd]')
  expect(see('[data-cd-past]')!.textContent).toContain('もう一度数える')
  expect(see('[data-cd-past] img')).toBeNull()
  expect(readCoins().rounds).toHaveLength(2)
})
it('derives sums and diagnoses ties, units, percentage scaling and table mixups',()=>{
  expect(experiments.map(e=>[e.n,e.obs,e.total,e.exact,e.sum])).toEqual([[80,50,1000,8,17],[40,25,1000,43,78]])
  const accepted=['０１７.０','１．７０％','６２．５','78','7.800 %','62.500%']
  accepted.forEach((v,i)=>expect(feedback(i,v)).toContain('合っています'))
  for(const [j,v,why] of [
    [0,'9','以上'],[3,'35','以上'],[0,'8','だけ'],[3,'43','だけ'],[3,'17','26回'],[0,'78','もう一方'],
    [3,'40','投げた回数'],[0,'1000','投げた回数'],[0,'80','投げた回数'],[0,'50','投げた回数'],
    [0,'17%','単位'],[0,'1.2','整数'],[0,'9999','整数'],[1,'0.017','何倍'],[4,'.078','何倍'],[2,'.625','何倍'],
    [1,'62.5','実際'],[4,'3.5','同じ回数'],[1,'0.8','さらに'],[1,'7.8','もう一方'],[1,'21.25','割って'],
    [4,'195','割って'],[2,'1.7','実験'],[5,'50','仮定'],[4,'7.80000000000000001','桁数'],[1,'1e2','単位']
  ] as const)expect(feedback(j,v),j+' '+v).toContain(why)
})
it('protects corrupt or future-stage data, and reports failed writes',()=>{
  for(const value of ['?', '[]', ...[{stage:1},{stage:0,notes:'premature'},{paper:[0,0]},{words:['','future']},{numbers:['3']},{numbers:Array(6).fill('9')}].map(x=>JSON.stringify([{...emptyRound(),...x}]))]){
    sessionStorage.setItem(coinKey,value)
    const v=extension();expect(see('[data-saved=protected]')).toBeTruthy()
    paper();expect(sessionStorage.getItem(coinKey)).toBe(value);v.unmount()
  }
  sessionStorage.clear()
  const original=readCoins()
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('quota')})
  expect(saveCoins(original,[emptyRound()]).status).toBe('unsaved')
  extension();paper();expect(see('[data-saved=unsaved]')).toBeTruthy()
})
