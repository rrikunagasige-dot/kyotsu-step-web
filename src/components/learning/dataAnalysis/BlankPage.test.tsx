// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { fireEvent, cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { byCode, exercises, ready, setupPath } from '../../../data/mathPractice/dataAnalysis/catalog'
import { useAppStore } from '../../../stores/useAppStore'
import { openExercise } from '../../../data/mathPractice/dataAnalysis/navigation'
import BlankPage from './BlankPage'
import { ChapterEntry } from './ChapterEntry'
import { ExerciseList } from './ExerciseList'
import { blankKey, readBook, writeBook, fresh } from './blankBook'
import { headings, prompts, previousPrompts } from './blankText'
import { renderPaper } from './paper'

const find = (s:string) => document.querySelector<HTMLElement>(s)
const tap = (s:string) => fireEvent.click(find(s)!)
const fill = (s:string,value:string) => fireEvent.change(find(s)!,{target:{value}})
const view = (id:string) => render(<MemoryRouter><BlankPage ex={byCode.get(id)!} bookOrder /></MemoryRouter>)
const state = () => JSON.stringify(useAppStore.getState())
const example = byCode.get('325.2')!
const key = blankKey(example)
beforeEach(()=>{
  sessionStorage.clear()
  useAppStore.getState().resetProgress()
  vi.spyOn(window,'scrollTo').mockImplementation(()=>{})
  Object.defineProperties(HTMLDialogElement.prototype,{
    showModal:{configurable:true,value(this:HTMLDialogElement){this.open=true}},
    close:{configurable:true,value(this:HTMLDialogElement){this.open=false}},
  })
})
afterEach(()=>{ cleanup(); vi.restoreAllMocks() })

it('uses only the neutral labels in the list and search for both modes',()=>{
  expect(Object.keys(headings)).toHaveLength(78)
  expect(Object.keys(prompts)).toHaveLength(78)
  for(const blank of [true,false]){
    const v=render(<MemoryRouter><ExerciseList bookOrder blank={blank} onClose={()=>{}}/></MemoryRouter>)
    expect(document.querySelectorAll('[data-question]')).toHaveLength(78)
    expect(document.querySelectorAll('[data-question]:disabled')).toHaveLength(0)
    for(const e of exercises){
      const row=find('[data-question="'+e.id+'"]')!
      expect(row.textContent).toContain(headings[e.id])
      expect(row.matches(':disabled')).toBe(!ready(e))
      expect(!!prompts[e.id]).toBe(ready(e))
    }
    fill('[type=search]','平均から価格を復元')
    expect(document.querySelectorAll('[data-question]')).toHaveLength(0)
    fill('[type=search]','8店舗の価格')
    expect(find('[data-question="325.2"]')).toBeTruthy()
    v.unmount()
  }
})
it('keeps the choice book untouched when opening a theme or locating a question on paper',()=>{
  openExercise(example)
  const before=state()
  render(<MemoryRouter initialEntries={[setupPath]}><ChapterEntry focus={false}/></MemoryRouter>)
  tap('.da-start button:last-child')
  expect(find('.da-topics')!.textContent).not.toContain('の続き')
  tap('.da-topic')
  tap('.da-browse')
  tap('[data-question="351"]')
  expect(state()).toBe(before)
})
it.each(exercises.filter(ready))('records answer, reason and retry in $id without choice clues',ex=>{
  const saved=state()
  const src=renderPaper(ex.id,0,window.innerWidth,false,null,[],false).source
  const div=document.createElement('div')
  div.innerHTML=src
  const v=view(ex.id)
  const [probe,answer]=prompts[ex.id]
  const hidden=()=>expect(find('.da-solution,.da-example,.da-past,.context,[data-choice],[data-slot],.listItem,.retry,[data-prior]')).toBeNull()
  hidden()
  if(['331','332','333','342','344','345','348','A35.3','B39','351'].includes(ex.id))expect(find('.da-adapted')!.textContent).toContain('記述用')
  else expect(find('.da-statement')!.innerHTML).toBe(div.innerHTML)
  expect(find('.da-probe')).toBeNull()
  tap('[data-commit]')
  expect(find('[role=alert]')).toBeTruthy()
  fill('#da-words','<b>自分の答え</b>\n2行目')
  tap('[data-commit]')
  hidden()
  expect(find('.da-probe')!.textContent).toBe(probe)
  expect(find('.da-written b')).toBeNull()
  expect(find('.da-written')!.textContent).toContain('<b>自分の答え</b>')
  expect((find('#da-words') as HTMLTextAreaElement).value).toBe('')
  tap('[data-commit]')
  expect(find('[role=alert]')).toBeTruthy()
  fill('#da-words','一度考えた理由')
  v.unmount()
  const second=view(ex.id)
  expect((find('#da-words') as HTMLTextAreaElement).value).toBe('一度考えた理由')
  hidden()
  tap('[data-commit]')
  expect(find('.da-statement')!.innerHTML).toBe(div.innerHTML)
  expect(find('.da-example p')!.textContent).toBe(answer)
  expect(find('.da-solution')!.textContent).toBeTruthy()
  expect(find('.da-solution [data-slot]')).toBeNull()
  expect(find('.da-model[open]')).toBeNull()
  if(ex.id==='351')expect(document.querySelectorAll('.da-statement .listItem')).toHaveLength(4)
  if(ex.id==='A38'){
    expect(find('.countedDays')!.textContent).toContain('10日分')
    expect(find('.nineDays')!.textContent).toContain('70.5')
  }
  fill('#da-level','見直す点がある')
  fill('#da-note','小問 '+ex.id+' の記録')
  tap('[data-again]')
  hidden()
  expect(find('.da-work')!.textContent).not.toContain('一度考えた理由')
  for(const i of [1,2]){
    tap('[type="checkbox"]')
    tap('[data-commit]')
    expect(find('.da-blank')!.dataset.stage).toBe(String(i))
  }
  expect(find('.da-past')!.textContent).toContain('一度考えた理由')
  expect(find('.da-past')!.textContent).toContain('小問 '+ex.id+' の記録')
  expect(find('.da-past')!.textContent).toContain('見直す点がある')
  expect(state()).toBe(saved)
  second.unmount()
})
it.each(['{','[]','[{"step":2}]',JSON.stringify([{...fresh(),step:1}]),JSON.stringify([{...fresh(),step:2,words:['a','b'],review:'?'}])])('protects malformed storage %s',raw=>{
  sessionStorage.setItem(key,raw)
  view(example.id)
  expect(find('.protected')).toBeTruthy()
  fill('#da-words','入力')
  tap('[data-commit]')
  expect(sessionStorage.getItem(key)).toBe(raw)
})
it('warns if the browser rejects a write',()=>{
  const saved=readBook(key)
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('quota')})
  expect(writeBook(key,saved,[fresh()]).status).toBe('unsaved')
  view(example.id)
  fill('#da-words','自分の答え')
  expect(find('.unsaved')).toBeTruthy()
  tap('[data-commit]')
  expect(find('.da-written')!.textContent).toContain('自分の答え')
})

const exampleOnly = ['317.3', '323.1', '355.1']
it.each(['318.2','334.1','346','347.2','350.3','353','356.1','A36', ...exampleOnly])('keeps each saved reason next to its own question in %s',id=>{
  const k=blankKey(byCode.get(id)!)
  const old=previousPrompts[id]
  const now=prompts[id]
  expect(old[0] === now[0]).toBe(exampleOnly.includes(id))
  expect(old[1]).not.toBe(now[1])
  const original={...fresh(),step:1,words:['元の計算','以前の理由']}
  const past={...fresh(),step:2,words:['過去の解答','過去の理由'],note:'前のメモ'}
  sessionStorage.setItem(k,JSON.stringify([past,original]))
  const first=view(id)
  expect(find('.da-probe')?.textContent).toBe(old[0])
  expect(find('.da-example,.da-past')).toBeNull()
  expect((find('#da-words') as HTMLTextAreaElement).value).toBe('以前の理由')
  tap('[data-commit]')
  expect(find('.da-example p')?.textContent).toBe(old[1])
  expect(find('.da-past .da-probe')?.textContent).toBe(old[0])
  tap('[data-again]')
  expect(find('.da-probe,.da-past,.da-example')).toBeNull()
  fill('#da-words','別の計算');tap('[data-commit]')
  expect(find('.da-probe')?.textContent).toBe(now[0])
  fill('#da-words','新しい理由')
  first.unmount()
  const second=view(id)
  expect(find('.da-probe')?.textContent).toBe(now[0])
  expect((find('#da-words') as HTMLTextAreaElement).value).toBe('新しい理由')
  tap('[data-commit]')
  expect(find('.da-example p')?.textContent).toBe(now[1])
  const groups=Array.from(document.querySelectorAll('.da-example .keep'),el=>el.textContent)
  if(id==='346') expect(groups.filter(s=>s==='100分の1')).toHaveLength(3)
  if(id==='347.2') expect(groups).toContain('15ポイント')
  if(id==='350.3') expect(groups).toContain('負の3分の4倍')
  if(id==='353') expect(groups).toContain('2.1％')
  expect(find('.da-past')?.textContent).toContain('前のメモ')
  tap('[data-again]')
  for(let i=0;i<2;i++){tap('.da-mark input');tap('[data-commit]')}
  expect(Array.from(document.querySelectorAll('.da-past .da-probe'),p=>p.textContent)).toEqual([old[0],old[0],now[0]])
  const book=readBook(k)
  expect(book.status).toBe('ok')
  expect(book.attempts[0]).toEqual(past)
  expect(book.attempts[1]).toEqual({...original,step:2})
  expect(book.attempts.map(a=>a.reasonVersion)).toEqual([undefined,undefined,2,2])
  second.unmount()
  sessionStorage.setItem(k,JSON.stringify([{...fresh(),words:['途中','']}]))
  view(id);tap('[data-commit]')
  expect(find('.da-probe')?.textContent).toBe(old[0])
})
it('protects a future or unrelated prompt version',()=>{
  for (const [id,reasonVersion] of [['346',3],['349',2],['353','2'],['318.2',null]] as const) {
    const k=blankKey(byCode.get(id)!)
    const raw=JSON.stringify([{...fresh(),reasonVersion}])
    sessionStorage.setItem(k,raw)
    const v=view(id)
    expect(find('.protected')).toBeTruthy()
    fill('#da-words','新規の書き込み')
    expect(sessionStorage.getItem(k)).toBe(raw)
    v.unmount()
  }
})

function singleColumn() {
  vi.stubGlobal('innerWidth',320)
}
afterEach(()=>vi.unstubAllGlobals())

it('opens only the current source for all 78 regular sheets, keeping the answer and selection',()=>{
  singleColumn()
  const before=state()
  for (const ex of exercises.filter(ready)) {
    const v=view(ex.id)
    const text=find('#da-words') as HTMLTextAreaElement
    fill('#da-words','条件を照合')
    text.focus()
    text.setSelectionRange(1,3,'backward')
    const stored=sessionStorage.getItem(blankKey(ex))
    find('.da-read')!.focus()
    tap('.da-read')
    expect(find('.da-readback .da-statement')!.innerHTML).toBe(find('.da-source .da-statement')!.innerHTML)
    expect(find('.da-readback .result,.da-readback .da-example,.da-readback textarea')).toBeNull()
    tap('.da-readback button')
    expect(document.activeElement).toBe(text)
    expect([text.selectionStart,text.selectionEnd,text.selectionDirection]).toEqual([1,3,'backward'])
    expect(sessionStorage.getItem(blankKey(ex))).toBe(stored)
    v.unmount()
  }
  expect(state()).toBe(before)
})

it('keeps the adapted 351 free of supplied choices until both entries are finished',()=>{
  singleColumn()
  view('351')
  for (let step=0;step<3;step++) {
    tap('.da-read')
    expect(document.querySelectorAll('.da-readback .listItem').length).toBe(step===2?4:0)
    expect(find('.da-readback .da-adapted')!.textContent).toBe(step===2?'元の選択問題':'記述用に問いを変更')
    fireEvent(find('.da-readback')!,new Event('cancel',{bubbles:true,cancelable:true}))
    expect(find('.da-readback')).toBeNull()
    expect(document.activeElement).toBe(find('.da-read'))
    if(step!==2){tap('.da-mark input');tap('[data-commit]')}
  }
})

it('keeps the A35 replot outside ordinary exercises while reading',()=>{
  singleColumn()
  const ex=byCode.get('A35.3')!
  render(<MemoryRouter><BlankPage ex={ex} bookOrder={false} replot /></MemoryRouter>)
  tap('.da-read')
  expect(find('.da-readback .listItem')).toBeNull()
  expect(find('.da-readback')!.textContent).toContain('原図と照合済み')
  expect(document.querySelectorAll('.da-readback .da-ten circle')).toHaveLength(10)
  expect(find('.da-readback img,.da-readback .corrected')).toBeNull()
  tap('.da-readback button')
  expect(sessionStorage.getItem(blankKey(ex))).toBeNull()
})

it('keeps two-column sheets unchanged and preserves drawing fields in one column',()=>{
  vi.stubGlobal('innerWidth',901)
  view('316.2')
  expect(find('.da-read')).toBeNull()
  cleanup()
  singleColumn()
  view('316.2')
  tap('[data-sketch]')
  const field=find('input[inputmode="decimal"]') as HTMLInputElement
  fireEvent.change(field,{target:{value:'12'}})
  field.focus()
  field.setSelectionRange(1,1)
  tap('.da-read')
  tap('.da-readback button')
  expect(document.activeElement).toBe(field)
  expect(field.selectionStart).toBe(1)
  expect(field.value).toBe('12')
  expect(find('[data-sketch]')!.getAttribute('aria-expanded')).toBe('true')
})

const linked=exercises.filter(e=>e.refs.length)
function finishSheet(){
  for(let i=0;i<2;i++) {
    expect(find('.da-chain,[data-earlier],.da-link-reason')).toBeNull()
    fill('#da-words','自分で考えたこと'+i)
    tap('[data-commit]')
  }
}

it('shows just the relevant links after both entries, preserving all 16 source and solution pairs',()=>{
  const before=state()
  expect(linked).toHaveLength(15)
  expect(linked.flatMap(q=>q.refs)).toHaveLength(16)
  for(const q of exercises.filter(ready)){
    const v=view(q.id)
    finishSheet()
    expect(!!find('.da-chain')).toBe(!!q.refs.length)
    expect(document.querySelectorAll('[data-earlier]')).toHaveLength(q.refs.length)
    if(q.refs.length){
      expect(find('.da-chain[open]')).toBeNull()
      tap('.da-chain > summary')
      expect(find('.da-chain .da-probe')!.textContent).toBeTruthy()
      expect(find('.da-chain details[open]')).toBeNull()
      for(const [id] of q.refs){
        const root='[data-earlier="'+id+'"]'
        tap(root+' summary')
        const earlier=byCode.get(id)!
        const expected=renderPaper(id,earlier.nodes.length,window.innerWidth,false,null,[],false)
        for(const [key,html] of [['.da-detail',expected.source],['.da-solution',expected.solution]]){
          const box=document.createElement('div')
          box.innerHTML=html
          expect(find(root+' '+key)!.innerHTML).toBe(box.innerHTML)
        }
        expect(find(root+' :is([data-slot],[data-choice],.pending,textarea,input,img)')).toBeNull()
      }
      tap('[data-again]')
      expect(find('.da-chain')).toBeNull()
    }
    v.unmount()
  }
  expect(state()).toBe(before)
})

it('distinguishes the two references in 338 and protects earlier writing and personal notes',()=>{
  const key=blankKey(byCode.get('338.2')!)
  sessionStorage.setItem(key,'private-previous-text')
  const v=view('338.3')
  finishSheet()
  fill('#da-note','自分のメモ')
  const save=JSON.stringify({...sessionStorage})
  tap('.da-chain > summary')
  tap('[data-earlier="338.1"] > summary')
  expect(find('[data-earlier="338.2"][open]')).toBeNull()
  tap('[data-earlier="338.2"] > summary')
  expect(find('.da-chain')!.textContent).not.toContain('private-previous-text')
  expect(JSON.stringify({...sessionStorage})).toBe(save)
  v.unmount()
  view('338.3')
  expect(find('.da-chain[open]')).toBeNull()
  expect((find('#da-note') as HTMLTextAreaElement).value).toBe('自分のメモ')
})

it('keeps worked explanations out of the current source even during reflection',()=>{
  singleColumn()
  for(const q of linked){
    const v=view(q.id)
    finishSheet()
    tap('.da-chain > summary')
    tap('.da-link-reason summary')
    tap('.da-read')
    expect(find('.da-readback .da-chain,.da-readback .da-solution,.da-readback [data-earlier]')).toBeNull()
    tap('.da-readback button')
    expect(find('.da-link-reason[open]')).toBeTruthy()
    v.unmount()
  }
})

it('states which quantity stays fixed in the two comparisons',()=>{
  for(const [code,terms] of [['337.3',['64','48','48÷7']],['355.2',['27','800','3.375','1％','5％']]] as const){
    const v=view(code)
    finishSheet()
    const t=find('.da-link-reason')!.textContent!.replace(/\s/g,'')
    for(const term of terms)expect(t).toContain(term)
    v.unmount()
  }
})

it('specifies what to count and what to multiply in the written explanations', () => {
  expect(prompts['317.3'][1]).toContain('この階級の9人')
  expect(prompts['323.1'][1]).toContain('所属する階級を変えず')
  expect(prompts['355.1'][1]).toContain('回答が互いに独立とみなせる場合')
  expect(prompts['356.1'][0]).toContain('一つの並びの確率を10倍')
  expect(prompts['356.1'][1]).toContain('10通りを足すと1024分の10')
  expect(prompts['A36'][1]).toContain('abとba、bcとcb、caとac')
})

it.each([
  ['320', 1], ['321', 2], ['324.2', 2], ['334.2', 1], ['335.2', 1], ['341.2', 1],
] as const)('resumes written work after updating only the guided steps in %s', (id, revision) => {
  const key = 'juku.da.blank.v1.math-practice-da-' + (id.includes('.') ? id.replace('.', '-0') : id + '-01') + '.' + revision
  expect(blankKey(byCode.get(id)!)).toBe(key)
  const raw = JSON.stringify([{ ...fresh(key), words: ['保存した解答', ''] }])
  sessionStorage.setItem(key, raw)
  view(id)
  expect((find('#da-words') as HTMLTextAreaElement).value).toBe('保存した解答')
  expect(sessionStorage.getItem(key)).toBe(raw)
})

it.each(['329','331','332','333','342','344','345','348','A35.1','A35.2','A35.3','B39'])('keeps the necessary evidence and hides candidates in %s',id=>{
  const v=view(id)
  expect(find('.da-statement .listItem,[data-fig="342"],[data-fig="333b"]')).toBeNull()
  expect(find('.da-statement')!.textContent).not.toContain('相関係数の候補')
  if(id==='342')expect(find('.da-statement table')).toBeTruthy()
  else {
    const key=id.startsWith('A35')?'A35':id==='333'?'333a':id
    tap('.da-statement [data-fig="'+key+'"]')
    expect(find('dialog img')?.getAttribute('src')).toContain('data-analysis/'+key+'.png')
    tap('dialog button')
    expect(find('dialog')).toBeNull()
  }
  v.unmount()
})

it('preserves the context of old A35.3 replot entries and hides options on retry',()=>{
  const ex=byCode.get('A35.3')!
  const k='juku.da.replot.words.v1.A35.3'
  const old={...fresh(),step:1,words:['①を選択','']}
  sessionStorage.setItem(k,JSON.stringify([old]))
  singleColumn()
  render(<MemoryRouter><BlankPage ex={ex} bookOrder={false} replot /></MemoryRouter>)
  expect(find('.da-probe')!.textContent).toContain('係数の組を選んだ')
  expect(document.querySelectorAll('.da-statement .listItem')).toHaveLength(4)
  fill('#da-words','根拠を補う')
  tap('[data-commit]')
  tap('[data-again]')
  for(let step=0;step<3;step++){
    tap('.da-read')
    for(const area of ['.da-source','.da-readback']){
      expect(document.querySelectorAll(area+' .da-ten circle')).toHaveLength(10)
      expect(document.querySelectorAll(area+' .listItem')).toHaveLength(step===2?4:0)
    }
    tap('.da-readback button')
    if(step===1) expect(find('.da-probe')!.textContent).toContain('符号と大小')
    if(step!==2){fill('#da-words','新しい記述');tap('[data-commit]')}
  }
  expect(JSON.parse(sessionStorage.getItem(k)!)[0].words).toEqual(['①を選択','根拠を補う'])
  expect(sessionStorage.getItem(blankKey(ex))).toBeNull()
})
