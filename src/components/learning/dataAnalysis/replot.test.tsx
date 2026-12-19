// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render } from '@testing-library/react'
import { MemoryRouter, Route, Routes, Link } from 'react-router-dom'
import { ExerciseLink } from './ChapterEntry'
import { byCode, pending, ready, exercises, type Exercise } from '../../../data/mathPractice/dataAnalysis/catalog'
import { useAppStore } from '../../../stores/useAppStore'
import Replot from './Replot'
import BlankPage from './BlankPage'
import { blankKey } from './blankBook'

const each=exercises.filter(e=>e.id.startsWith('A35.'))
const show=(ex:Exercise, blank=false)=>render(<MemoryRouter>{blank?<BlankPage ex={ex} bookOrder={false} replot/>:<Replot ex={ex}/>}</MemoryRouter>)
const click=(s:string)=>fireEvent.click(document.querySelector(s)!)
const sessions=()=>JSON.stringify(useAppStore.getState().learningSessions)
beforeEach(()=>{ vi.stubGlobal('scrollTo',vi.fn()); vi.stubGlobal('scrollBy',vi.fn()); sessionStorage.clear() })
afterEach(()=>{ cleanup(); vi.useRealTimers(); vi.unstubAllGlobals() })

it.each(each)('keeps every option, transition and feedback outside ordinary scores for $id', ex=>{
  const before=sessions()
  expect(pending.size).toBe(0)
  expect(exercises.filter(ready)).toHaveLength(78)
  expect(ready(ex)).toBe(true)
  const {container:c}=show(ex)
  expect(c.querySelector('img')).toBeNull()
  expect(c.querySelectorAll('.da-ten circle')).toHaveLength(10)
  for(const [i,n] of ex.nodes.entries()){
    expect(c.querySelector('.corrected')!==null).toBe(ex.id==='A35.3' && i>=2)
    expect(c.querySelector('[data-choice]')).toBeNull()
    click('[data-slot]')
    expect(c.querySelectorAll('[data-choice]')).toHaveLength(n.options.length)
    for(const [j,o] of n.options.entries()){
      if(o.value===n.correct) continue
      click('[data-choice="'+j+'"]')
      expect(c.querySelector('.retry')?.textContent?.trim()).toBeTruthy()
      expect(c.querySelector('.wrong')?.getAttribute('data-choice')).toBe(String(j))
      expect(c.querySelector('[data-index]')?.getAttribute('data-index')).toBe(String(i))
    }
    click('[data-choice="'+n.options.findIndex(o=>o.value===n.correct)+'"]')
  }
  expect(c.querySelector('.result')).toBeTruthy()
  click('[data-repeat]')
  expect(c.querySelector('.result')).toBeNull()
  expect(c.querySelector('.corrected')).toBeNull()
  expect(JSON.parse(sessionStorage.getItem('juku.da.replot.v1.'+ex.id)!) as unknown[]).toHaveLength(2)
  expect(sessions()).toBe(before)
})

it('preserves an unreadable or impossible selection history',()=>{
  const ex=each[0],key='juku.da.replot.v1.'+ex.id
  for(const raw of ['{','[]','[[99]]','[[],[]]','[[null]]']){
    sessionStorage.setItem(key,raw)
    const view=show(ex)
    click('[data-slot]');click('[data-choice]')
    expect(sessionStorage.getItem(key)).toBe(raw)
    expect(view.container.textContent).toContain('保護中')
    view.unmount()
  }
})

it('restores a wrong choice with its hint in the same tab',()=>{
  const ex=byCode.get('A35.3')!
  const v=show(ex)
  click('[data-slot]')
  click('[data-choice="'+ex.nodes[0].options.findIndex(o=>o.value!==ex.nodes[0].correct)+'"]')
  const hint=v.container.querySelector('.retry')!.textContent
  v.unmount()
  expect(show(ex).container.querySelector('.retry')!.textContent).toBe(hint)
})

it('separates answer, reasoning, model and prior writing for three exercises',()=>{
  for(const ex of each){
    const key=blankKey(ex)
    sessionStorage.setItem(key,'keep')
    const {container:c,unmount}=show(ex,true)
    for(const value of ['私の答え','私の根拠']){
      expect(c.querySelector('.da-model,.da-example,img')).toBeNull()
      click('[data-commit]')
      expect(c.querySelector('[role=alert]')).toBeTruthy()
      fireEvent.change(c.querySelector('textarea')!,{target:{value}})
      click('[data-commit]')
    }
    expect(c.querySelector('.da-model .result')).toBeTruthy()
    expect(c.querySelector('.da-example')?.textContent).toMatch(/平均|25点|19点分/)
    click('[data-again]')
    expect(c.querySelector('.da-example')).toBeNull()
    expect(sessionStorage.getItem(key)).toBe('keep')
    expect(sessionStorage.getItem('juku.da.replot.words.v1.'+ex.id)).toContain('私の根拠')
    unmount()
  }
})

it.each(each)('keeps the reason visible after an error, return and restart in $id',ex=>{
  vi.useFakeTimers()
  const key='juku.da.replot.v1.'+ex.id
  const view=show(ex)
  vi.runOnlyPendingTimers()
  expect(window.scrollBy).not.toHaveBeenCalled()
  click('[data-slot]')
  expect(document.activeElement).toBe(document.querySelector('[data-choice]'))
  const j=ex.nodes[0].options.findIndex(o=>o.value!==ex.nodes[0].correct)
  click('[data-choice="'+j+'"]')
  expect(document.activeElement).toBe(document.querySelector('.retry'))
  const raw=sessionStorage.getItem(key)
  expect(raw).toBe(JSON.stringify([[j]]))
  const back=document.querySelector<HTMLButtonElement>('[data-return-slot]')!
  back.hidden=false
  fireEvent.click(back)
  expect(document.querySelector('.retry')).toBeNull()
  expect(document.activeElement).toBe(document.querySelector('[data-slot]'))
  click('[data-slot]')
  expect(document.activeElement).toBe(document.querySelector('.retry'))
  fireEvent.keyDown(document.activeElement!,{key:'Escape'})
  expect(document.activeElement).toBe(document.querySelector('[data-slot]'))
  view.unmount()
  show(ex)
  vi.runOnlyPendingTimers()
  expect(document.activeElement).toBe(document.querySelector('.retry'))
  expect(sessionStorage.getItem(key)).toBe(raw)
})

it('returns to the next unanswered step after a correct choice',()=>{
  vi.useFakeTimers()
  const ex=each[1],key='juku.da.replot.v1.'+ex.id
  const right=ex.nodes[0].options.findIndex(o=>o.value===ex.nodes[0].correct)
  sessionStorage.setItem(key,JSON.stringify([[right]]))
  show(ex)
  vi.runOnlyPendingTimers()
  expect(document.querySelector('.da-work')?.getAttribute('data-node')).toBe(ex.nodes[1].id)
  expect(document.activeElement).toBe(document.querySelector('[data-slot]'))
})

it('leaves a manual move alone on return to a replot',()=>{
  vi.useFakeTimers()
  const ex=each[2],key='juku.da.replot.v1.'+ex.id
  const j=ex.nodes[0].options.findIndex(o=>o.value!==ex.nodes[0].correct)
  sessionStorage.setItem(key,JSON.stringify([[j]]))
  show(ex)
  fireEvent.wheel(window)
  vi.runOnlyPendingTimers()
  expect(window.scrollBy).not.toHaveBeenCalled()
  expect(document.querySelector('.retry')).not.toBeNull()
})

it('positions the next replot step above a fixed bottom menu',()=>{
  const ex=each[2]
  const bar=document.createElement('nav')
  bar.className='bottom-navigation'
  bar.getBoundingClientRect=()=>new DOMRect(0,246,568,74)
  document.body.appendChild(bar)
  vi.stubGlobal('innerHeight',320)
  try {
    show(ex)
    click('[data-slot]')
    const first=ex.nodes[0].options.findIndex(o=>o.value===ex.nodes[0].correct)
    click('[data-choice="'+first+'"]')
    click('[data-slot]')
    const spy=vi.spyOn(Element.prototype,'getBoundingClientRect').mockImplementation(function(this:Element){
      if(this.matches('[data-slot]'))return new DOMRect(20,212,80,44)
      if(this.matches('.retry'))return new DOMRect(20,270,250,45)
      return new DOMRect(0,0,0,0)
    })
    try {
      const bad=ex.nodes[1].options.findIndex(o=>o.value!==ex.nodes[1].correct)
      click('[data-choice="'+bad+'"]')
      const dy=vi.mocked(window.scrollBy).mock.calls.at(-1) as unknown as number[]
      expect(315-dy[1]).toBeLessThanOrEqual(246)
    } finally { spy.mockRestore() }
  } finally { bar.remove() }
})

it.each(each)('separates blank drafts in both directions at the same route for $id', async ex=>{
  const base='/learning/data-analysis/'+ex.id+'?paper=1'
  const normal=blankKey(ex), plot='juku.da.replot.words.v1.'+ex.id
  const view=render(<MemoryRouter initialEntries={[base]}>
    <Link data-normal to={base}>通常</Link>
    <Link data-plot to={base+'&replot=1'}>再作図</Link>
    <Routes><Route path="/learning/data-analysis/:code" element={<ExerciseLink/>}/></Routes>
  </MemoryRouter>)
  const field=()=>view.container.querySelector<HTMLTextAreaElement>('#da-words')!
  await view.findByRole('textbox')
  fireEvent.change(field(),{target:{value:'通常だけ'}})
  const old=field()
  click('[data-plot]')
  expect(field()).not.toBe(old)
  expect(field().value).toBe('')
  expect(view.container.querySelectorAll('.da-source .listItem')).toHaveLength(0)
  fireEvent.change(field(),{target:{value:'再作図だけ'}})
  const saved=sessionStorage.getItem(plot)
  expect(saved).toContain('再作図だけ')
  click('[data-normal]')
  expect(field().value).toBe('通常だけ')
  fireEvent.change(field(),{target:{value:'通常だけ追記'}})
  expect(sessionStorage.getItem(plot)).toBe(saved)
  click('[data-plot]')
  expect(field().value).toBe('再作図だけ')
  expect(sessionStorage.getItem(normal)).toContain('通常だけ追記')
})
