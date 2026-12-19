// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { exerciseFor, byCode, dataQuestion, optionKey, blankKey, questionKey, exercises, type DataSession } from '../../../data/mathPractice/dataAnalysis/catalog'
import { openExercise, reviewExercise } from '../../../data/mathPractice/dataAnalysis/navigation'
import { recordLabel } from '../../../data/mathPractice/dataAnalysis/review'
import { useAppStore } from '../../../stores/useAppStore'
import { createLearningSession, answerLearningBlank } from '../../../domain/learning'
import DataResult from './DataResult'
import DataLesson from './DataLesson'
import { renderPaper } from './paper'

const store = useAppStore.getState
const run = (id: string): DataSession => store().learningSessions[id]

beforeEach(() => store().resetProgress())
afterEach(cleanup)

describe('resuming and reviewing marked answers', () => {
  it.each(exercises.filter(x => x.nodes.some(n => n.kind === 'multi')))('keeps pending selections apart from submitted errors in $id', async ex => {
    const sid = openExercise(ex)
    const q = dataQuestion(questionKey(ex))!
    for (const node of ex.nodes) {
      const id = blankKey(node)
      const right = q.learning.blanks[id].correctOptionIds
      if (node.kind === 'multi') {
        const i = node.options.findIndex(o => !o.checked)
        const selected = [optionKey(i)]
        store().setDataDraft(sid,id,selected)
        store().setDataDraft(sid,id,[...selected,...selected])
        store().setDataDraft(sid,id,['unknown'])
        await useAppStore.persist.rehydrate()
        expect(run(sid).dataDraft).toEqual({blankId:id,selected})
        expect(run(sid).answers[id]).toBeUndefined()
        expect(openExercise(ex)).toBe(sid)
        store().answerLearning(sid,id,selected)
        await useAppStore.persist.rehydrate()
        expect(run(sid).dataDraft).toBeUndefined()
        expect(run(sid).answers[id].lastSelectedOptionIds).toEqual(selected)
        store().setDataDraft(sid,id,right)
        await useAppStore.persist.rehydrate()
        expect(run(sid).answers[id].firstSelectedOptionIds).toEqual(selected)
        expect(run(sid).dataDraft?.selected).toEqual(right)
      }
      store().answerLearning(sid,id,right)
    }
    expect(run(sid).dataDraft).toBeUndefined()
    expect(store().learningAttempts).toHaveLength(1)
    render(<MemoryRouter initialEntries={['/learning/result/'+sid+'?order=book']}>
      <DataResult run={run(sid)} ex={ex} />
    </MemoryRouter>)
    expect(screen.getByTestId('correct-count').textContent).toContain((ex.nodes.length - 1) + ' / ' + ex.nodes.length)
    expect(screen.getAllByText('もう一度考える手がかり')).toHaveLength(1)
    expect(screen.getByRole('link',{name:'完成した解答に戻る'}).getAttribute('href')).toBe('/learning/session/'+sid+'?order=book')
    const again = reviewExercise(ex)
    expect(again).not.toBe(sid)
    expect(reviewExercise(ex)).toBe(again)
    expect(run(sid).completedAt).toBeTruthy()
  })

  it('leaves the existing language and tag conventions alone outside this chapter', () => {
    const q = dataQuestion(questionKey(byCode.get('344')!))!
    expect(recordLabel('data-analysis','ja',[q])).toBe('データの分析')
    expect(recordLabel('data-analysis','zh',[q])).toBe('数据分析')
    expect(recordLabel('data-analysis','ja',[])).toBe('data-analysis')
    expect(recordLabel('elsewhere','ja',[q])).toBe('elsewhere')
  })
})

describe('thinking through retries without grading a new answer', () => {
  function complete(code:string, misses:number[], revision?:number) {
    const id=questionKey(byCode.get(code)!)
    const q=dataQuestion(id,revision)!
    const ex=exerciseFor(id,q.revision)!
    let session=createLearningSession(q,'detailed',1,'sample-'+code)
    ex.nodes.forEach((n,i)=>{
      const k=blankKey(n)
      const right=q.learning.blanks[k].correctOptionIds
      const wrong=n.options.map((_,j)=>optionKey(j)).filter(k=>!right.includes(k))
      if(misses.includes(i)){
        for(const value of wrong)session=answerLearningBlank(session,q,k,[value],2)
      }
      session=answerLearningBlank(session,q,k,right,3)
    })
    expect(session.completedAt).toBe(3)
    const view=()=>render(<MemoryRouter><DataResult run={session} ex={ex} /></MemoryRouter>)
    return {ex,session,view}
  }
  const tap=(s:string)=>fireEvent.click(document.querySelector(s)!)
  it.each(['321','324.2'])('opens the saved edition of %s from practice and review', code => {
    const id = questionKey(byCode.get(code)!)
    for (const revision of [1, 2, 3]) {
      const { ex, session, view } = complete(code, [0], revision)
      const untouched = structuredClone(session)
      const active = createLearningSession(dataQuestion(id, revision)!, 'detailed', 1, 'active')
      const practice = render(<MemoryRouter><DataLesson ex={ex} run={active} /></MemoryRouter>)
      tap('[data-ref]')
      const expected = document.createElement('div')
      expected.innerHTML = renderPaper(code, 0, window.innerWidth, false, null, [], false, revision).source
      expect(document.querySelector('dialog .da-detail > div')?.innerHTML).toBe(expected.innerHTML)
      practice.unmount()
      const result = view()
      tap('[data-rethink]')
      tap('[data-source]')
      expect(document.querySelector('dialog .da-detail > div')?.innerHTML).toBe(expected.innerHTML)
      expect(session).toEqual(untouched)
      result.unmount()
    }
  })

  it('brings back only first errors and restores focus without changing the attempt',()=>{
    const {session,ex,view}=complete('352',[2,6])
    const before=JSON.stringify(session)
    view()
    expect(screen.getByTestId('correct-count').textContent).toContain('11 / 13')
    expect(document.querySelectorAll('.da-tries')).toHaveLength(2)
    expect(document.querySelector('.da-tries')?.textContent).toContain('4回')
    tap('[data-rethink]')
    expect(document.querySelector('[data-node]')?.getAttribute('data-node')).toBe(ex.nodes[2].id)
    expect(document.querySelector('.da-think,.da-right,.da-result-summary,[data-choice],[data-slot],.drawer')).toBeNull()
    expect(document.querySelectorAll('.da-gap')).toHaveLength(1)
    tap('[data-source]');expect(document.querySelector('dialog .da-detail table')).toBeTruthy();tap('dialog button')
    tap('[data-compare]');expect(document.querySelector('.da-think')).toBeTruthy()
    tap('[data-next]')
    expect(document.querySelector('[data-node]')?.getAttribute('data-node')).toBe(ex.nodes[6].id)
    expect(document.querySelector('.da-think')).toBeNull()
    tap('[data-prev]');expect(document.querySelector('.da-think')).toBeNull()
    tap('[data-next]');tap('[data-finish]')
    expect(document.activeElement).toBe(document.querySelector('[data-rethink]'))
    expect(JSON.stringify(session)).toBe(before)
  })
  it('leaves a full first score alone',()=>{
    complete('316.1',[]).view()
    expect(document.querySelector('[data-rethink],.da-tries')).toBeNull()
    expect(screen.getByTestId('correct-count').textContent).toContain('10 / 10')
  })
  it('never infers a missing or invalid count and uses the saved edition',()=>{
    const {session,ex,view}=complete('324.2',[5],1)
    const answer=session.answers[blankKey(ex.nodes[5])]
    for(const count of [undefined,0,1,1.5,Number.MAX_SAFE_INTEGER+1]){
      answer.attemptCount=count
      const root=view()
      expect(document.querySelector('.da-tries')).toBeNull()
      const msg=document.querySelector('.da-think')?.textContent
      tap('[data-rethink]');tap('[data-compare]')
      expect(document.querySelector('.da-think')?.textContent).toBe(msg)
      root.unmount()
    }
  })
  it('keeps the original statements available when reviewing a multiple choice set',()=>{
    const {ex,view}=complete('351',[5])
    view();tap('[data-rethink]')
    tap('[data-source]')
    expect(document.querySelector('.da-detail')?.textContent).toContain('観察から')
    tap('dialog button')
    expect(document.querySelector('[data-choice],.da-think')).toBeNull()
    tap('[data-compare]')
    expect(document.querySelector('.da-think')).toBeTruthy()
    expect(document.querySelector('.da-retried')?.textContent).toContain(ex.nodes[5].skill)
  })
})

describe('reconstructing a single mark in the grade report',()=>{
  function go(code:string,index:number) {
    const ex=byCode.get(code)!
    const spec=dataQuestion(questionKey(ex))!
    let session=createLearningSession(spec,'detailed',1,'plot-'+code)
    ex.nodes.forEach((n,i)=>{
      const key=blankKey(n),right=spec.learning.blanks[key].correctOptionIds
      if(i===index) {
        const wrong=n.options.map((_,j)=>optionKey(j)).find(x=>!right.includes(x))!
        session=answerLearningBlank(session,spec,key,[wrong],2)
      }
      session=answerLearningBlank(session,spec,key,right,3)
    })
    const before=JSON.stringify(session)
    const root=render(<MemoryRouter><DataResult run={session} ex={ex}/></MemoryRouter>)
    click('[data-rethink]')
    expect(document.querySelector('[data-choice],.da-tries,.da-think,.da-gap')).toBeNull()
    expect(document.querySelectorAll('.da-replot')).toHaveLength(1)
    return ()=>{
      click('[data-compare]')
      expect(document.querySelector('.da-think')).toBeTruthy()
      click('[data-finish]')
      expect(JSON.stringify(session)).toBe(before)
      root.unmount()
    }
  }
  const el=(s:string)=>document.querySelector<HTMLElement>(s)!
  const click=(s:string)=>fireEvent.click(el(s))
  const pair=(x:string,y:string)=>{
    const inputs=document.querySelectorAll('.da-replot input')
    ;[x,y].forEach((value,j)=>fireEvent.change(inputs[j],{target:{value}}))
  }
  const message=()=>el('.da-replot [role=status]').textContent
  it('places just one rectangle for each class and protects other sessions',()=>{
    const heights=[4,2,2,5,9,2,5,1]
    for(let i=0;i<8;i++){
      const done=go('316.2',i+2)
      expect(el('[data-height]')).toBeNull()
      pair(String(4+2*i),String(heights[i]))
      click('[data-check]')
      expect(message()).toContain('階級も高さも合っています')
      expect(document.querySelectorAll('[data-height]')).toHaveLength(1)
      expect(el('[data-height]').getAttribute('x')).toBe(String(36+40*i))
      expect(el('[data-height]').getAttribute('height')).toBe(String(18*heights[i]))
      done()
    }
  })
  it('distinguishes a different interval, an odd height, and a malformed height',()=>{
    const done=go('316.2',5)
    pair('8','5');click('[data-check]');expect(message()).toContain('階級が違います')
    pair('10','4');click('[data-check]');expect(message()).toContain('奇数')
    pair('10','5.5');click('[data-check]');expect(message()).toContain('整数')
    expect(el('[data-height]')).toBeNull()
    pair('１０','５');click('[data-check]');expect(message()).toContain('合っています')
    done()
  })
  it('preserves a draft and stays on the assigned column after checking all twenty points',()=>{
    for(const code of ['343.1','343.2']){
      for(let i=0;i<10;i++){
        const done=go(code,i+2)
        const n=byCode.get(code)!.nodes[i+2]
        const [x,y]=n.correct.slice(1,-1).split('，')
        expect(el('[data-draft]')).toBeNull()
        pair(x,y)
        click('[data-source]');click('dialog button')
        expect(el('[data-draft]')).toBeTruthy()
        click('[data-check]')
        expect(message()).toContain('点の位置が合っています')
        expect(document.querySelectorAll('[data-point]')).toHaveLength(i)
        expect(el('.da-replot strong').textContent).toContain('第'+(i+1)+'列')
        done()
      }
    }
  })
  it('keeps wrong and corrected coordinates separate from the first answer',()=>{
    const done=go('343.1',2)
    pair('3.7','3.4');click('[data-check]');expect(message()).toContain('縦')
    pair('1.6','5.3');click('[data-check]');expect(message()).toContain('横')
    pair('３.７','５.３');click('[data-check]');expect(message()).toContain('合っています')
    fireEvent.keyDown(el('.da-replot svg'),{key:'ArrowLeft'})
    expect(message()).toContain('3.6')
    fireEvent.keyDown(el('.da-replot svg'),{key:'ArrowRight'})
    fireEvent.keyDown(el('.da-replot svg'),{key:'Enter'})
    expect(message()).toContain('合っています')
    done()
  })
})
