// @vitest-environment jsdom
import { afterEach,beforeEach,expect,it,vi } from 'vitest'
import { cleanup,fireEvent,render } from '@testing-library/react'
import { MemoryRouter,Routes,Route } from 'react-router-dom'
import { exercises,ready,pending } from '../../../data/mathPractice/dataAnalysis/catalog'
import { useAppStore } from '../../../stores/useAppStore'
import { ExerciseLink } from './ChapterEntry'
import ScorePairs from './ScorePairs'
import { scores,plots,pointHint,evidenceHint,answer,missing,key,read,write,fresh,type Point } from './scorePairModel'

const mount=()=>render(<MemoryRouter><ScorePairs blank/></MemoryRouter>)
const one=(s:string)=>document.querySelector<HTMLElement>(s)!
const tap=(s:string)=>fireEvent.click(one(s))
const type=(s:string,v:string)=>fireEvent.change(one(s),{target:{value:v}})
const send=()=>tap('[data-confirm]')
const state=()=>read().rounds.at(-1)!
const stage=()=>one('.sp-page').dataset.stage
const point=([x,y]:Point)=>{
  type('[data-axis="0"]',String(x));type('[data-axis="1"]',String(y));send()
}
const snapshot=()=>JSON.stringify(useAppStore.getState())
beforeEach(()=>{sessionStorage.clear()})
afterEach(()=>{cleanup();vi.restoreAllMocks()})

it('uses the ten transcribed pairs with distinct points and identical marginals',()=>{
  expect(scores).toEqual([[4,5],[8,9],[7,3],[5,6],[6,2],[3,7],[9,9],[8,4],[6,8],[4,7]])
  expect(answer).toBe(1)
  expect(missing).toEqual([[6,8],[],[2,4]])
  for(const [i,g] of plots.entries()){
    expect(new Set(g.map(p=>p.join())).size).toBe(10)
    for(const axis of [0,1])expect(g.map(p=>p[axis]).sort()).toEqual(scores.map(p=>p[axis]).sort())
    for(let n=1;n<=10;n++)expect(!evidenceHint(i,String(n))).toBe(missing[i].includes(n))
  }
})
it('accepts exactly one point at every step and distinguishes common errors',()=>{
  for(const [i,[x,y]] of scores.entries()){
    for(let a=0;a<=10;a++)for(let b=0;b<=10;b++)expect(!pointHint(i,[String(a),String(b)])).toBe(a===x&&b===y)
  }
  for(const [a,b,why] of [['４','５',''],['5','4','逆'],['4','7','横は'],['8','5','縦は'],['7','3','別の生徒'],['1','6','番号'],['1.2','5','整数'],['','5','両方']]){
    if(why)expect(pointHint(0,[a,b])).toContain(why)
    else expect(pointHint(0,[a,b])).toBe('')
  }
})
it.each(['342?pairs=1','342?pairs=1&paper=1','A35.2?replot=1','A35.3?replot=1&paper=1'])('opens the separate drill without starting a graded attempt at %s',async path=>{
  const before=snapshot()
  const v=render(<MemoryRouter initialEntries={['/'+path]}><Routes><Route path="/:code" element={<ExerciseLink/>}/></Routes></MemoryRouter>)
  expect(await v.findAllByText(/採点外|転記表を使った別問/)).not.toHaveLength(0)
  expect(snapshot()).toBe(before)
  expect(pending.size).toBe(0)
  expect(exercises.filter(ready)).toHaveLength(78)
})
it('restores errors and a draft, handles undo, checks both diagrams and isolates retries',()=>{
  const before=snapshot()
  const view=mount()
  expect(one('.sp-page').textContent).not.toMatch(/図甲|図乙|図丙|反例|甲乙丙|正解/)
  fireEvent.keyDown(one('svg'),{key:'ArrowRight'})
  expect(state().draft).toEqual(['1','0'])
  point([5,4]);expect(one('[role=alert]').textContent).toContain('逆')
  view.unmount();mount()
  expect(one('[role=alert]').textContent).toContain('逆')
  point(scores[0]);tap('[data-undo]');expect(state().count).toBe(0)
  for(const [i,p] of scores.entries()){
    point(p);expect(document.querySelectorAll('circle')).toHaveLength(i+1)
    expect(one('[data-select]')).toBeNull()
  }
  send();expect(stage()).toBe('1')
  expect(document.querySelectorAll('.sp-figures svg')).toHaveLength(3)
  expect(one('[data-evidence]')).toBeNull()
  for(const i of [0,2]){
    tap('[data-select="'+i+'"]');send()
    expect(stage()).toBe('1');expect(one('[role=alert]')).toBeTruthy()
  }
  tap('[data-select="1"]');send();expect(stage()).toBe('2')
  type('[data-evidence="0"]','7');type('[data-evidence="2"]','4');send()
  expect(one('[role=alert]').textContent).toContain('甲')
  type('[data-evidence="0"]','８');send()
  expect(one('[role=alert]').textContent).toContain('理由')
  type('textarea','<em>各軸だけでは分からない</em>');send()
  expect(stage()).toBe('3')
  expect(one('.sp-words em')).toBeNull()
  tap('[data-retry]');expect(one('.sp-words')).toBeNull()
  scores.forEach(point);send();tap('[data-select="1"]');send()
  type('[data-evidence="0"]','6');type('[data-evidence="2"]','2')
  tap('.sp-check input');send()
  expect(one('[data-past]').textContent).toContain('<em>')
  expect(read().rounds).toHaveLength(2)
  expect(snapshot()).toBe(before)
})
it('leaves malformed, premature and older records untouched',()=>{
  const wrong=[{count:11},{step:1},{count:10,draft:['1','']},{choice:1},{words:'先出し'},{step:3,count:10,choice:1,paper:true},{step:2,count:10,choice:0},{extra:1},{checked:true,step:0,count:10}]
  for(const val of ['?','[]',JSON.stringify([fresh(),fresh()]),...wrong.map(x=>JSON.stringify([{...fresh(),...x}]))]){
    sessionStorage.setItem(key,val)
    expect(read().status).toBe('protected')
    expect(write(read(),[fresh()]).status).toBe('protected')
    expect(sessionStorage.getItem(key)).toBe(val)
  }
  sessionStorage.clear()
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw Error('quota')})
  mount();point(scores[0])
  expect(one('[data-saved=unsaved]')).toBeTruthy()
})
