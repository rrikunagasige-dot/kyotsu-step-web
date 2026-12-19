// @vitest-environment jsdom
import { afterEach,beforeEach,expect,it,vi } from 'vitest'
import { cleanup,fireEvent,render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { byCode,exercises,paperContent,ready } from '../../../data/mathPractice/dataAnalysis/catalog'
import { useAppStore } from '../../../stores/useAppStore'
import BlankPage from './BlankPage'
import { fresh,blankKey,readBook } from './blankBook'
import { coordinates, startSketch, validSketch, type Plot } from './sketchModel'
import { boxes,temperature } from './sketchChecks'

const find=(s:string)=>document.querySelector<HTMLElement>(s)!
const tap=(s:string)=>fireEvent.click(find(s))
const fill=(s:string,v:string)=>fireEvent.change(find(s),{target:{value:v}})
const field=(i:number,v:string)=>fireEvent.change(document.querySelectorAll('.da-sketch input')[i],{target:{value:v}})
const input=(...values:(string|number)[])=>values.forEach((v,i)=>field(i,String(v)))
const msg=()=>find('.da-sketch [role=status]').textContent
const view=(code:string)=>render(<MemoryRouter><BlankPage ex={byCode.get(code)!} bookOrder/></MemoryRouter>)
const key=(code:string)=>blankKey(byCode.get(code)!)
const ids=['316.1','316.2','330','343.1','343.2','A38']
const rows=paperContent.book.raw.map(t=>Math.floor((Number(t)-4)/2))
const heights=[4,2,2,5,9,2,5,1]
const a=[40,53,60,71,80,134],b=[52,62,72,80,90,'なし'],single=[11,40,50,64,95,3]
beforeEach(()=>{
  sessionStorage.clear()
  useAppStore.getState().resetProgress()
  vi.spyOn(window,'scrollTo').mockImplementation(()=>{})
})
afterEach(()=>{cleanup();vi.restoreAllMocks()})

it('adds boards only for the requested six and keeps older answers readable',()=>{
  expect(exercises.filter(x=>startSketch(x.id)).map(x=>x.id)).toEqual(ids)
  for(const e of exercises.filter(ready)){
    sessionStorage.setItem(key(e.id),JSON.stringify([fresh()]))
    expect(readBook(key(e.id)).status).toBe('ok')
  }
})
it.each(ids)('keeps draft, immutable work and fresh retry separate for %s',code=>{
  const before=JSON.stringify(useAppStore.getState())
  const first=view(code)
  expect(find('.da-sketch input,.da-sketch svg,.da-sketch [role=status]')).toBeNull()
  tap('[data-sketch]')
  if(code==='316.1'){
    input('２０');tap('[data-check]')
    rows.forEach(r=>tap('[data-row="'+r+'"]'))
    tap('[data-check]');expect(msg()).toContain('該当')
  }else if(code==='316.2'){
    input(...heights);tap('[data-check]');expect(msg()).toContain('8本')
  }else if(code==='330'||code==='A38'){
    input(...(code==='330'?single:[...a,...b]))
    tap('[data-check]');expect(msg()).toContain('位置が合')
  }else{
    const {rows}=coordinates(startSketch(code) as Plot)
    for(let i=1;i<=10;i++){
      input(rows[0][i],rows[1][i])
      expect(find('[data-draft]')).toBeTruthy()
      tap('[data-check]')
      expect(document.querySelectorAll('[data-point]')).toHaveLength(i)
    }
    expect(msg()).toContain('10点')
  }
  const snapshot=readBook(key(code)).attempts[0].sketch
  first.unmount();view(code)
  expect(find('.da-sketch table,.da-sketch svg')).toBeTruthy()
  tap('[data-commit]')
  if(!code.startsWith('316')){
    expect(find('[role=alert]')).toBeTruthy()
    fill('#da-words','判断');tap('[data-commit]')
  }
  expect(find('.da-written .da-sketch')).toBeTruthy()
  expect(find('.da-written input,.da-written button,.da-example')).toBeNull()
  tap('[data-commit]');expect(find('[role=alert]')).toBeTruthy()
  fill('#da-words','理由');tap('[data-commit]')
  expect(find('.da-written .da-sketch')).toBeTruthy()
  tap('[data-again]')
  expect(find('.da-sketch svg,.da-sketch table,.da-past')).toBeNull()
  tap('[type=checkbox]');tap('[data-commit]');tap('[type=checkbox]');tap('[data-commit]')
  expect(find('.da-past .da-sketch')).toBeTruthy()
  expect(readBook(key(code)).attempts.map(x=>x.sketch)).toEqual([snapshot,undefined])
  expect(JSON.stringify(useAppStore.getState())).toBe(before)
})
it('detects exchanged days even when all frequencies match and supports undo',()=>{
  view('316.1');tap('[data-sketch]')
  for(const [v,reason] of [['','高い'],['18.6','最高'],['19','2℃'],['18','最大'],['22','止め']]){
    input(v);tap('[data-check]');expect(msg()).toContain(reason)
    expect(find('[data-row]')).toBeNull()
  }
  input(20);tap('[data-check]')
  const swapped=[...rows];[swapped[5],swapped[14]]=[swapped[14],swapped[5]]
  swapped.forEach(r=>tap('[data-row="'+r+'"]'))
  expect(Array.from(document.querySelectorAll('.da-sketch tbody td:nth-child(2)'),t=>Number(t.textContent))).toEqual(heights)
  tap('[data-check]');expect(msg()).toContain('合計は30日')
  tap('[data-day="5"]');tap('[data-row="4"]')
  expect(msg()).toBe('')
  tap('[data-check]');expect(msg()).toContain('未満')
  tap('[data-day="14"]');tap('[data-row="5"]')
  tap('[data-day="5"]');tap('[data-unset]');tap('[data-check]');expect(msg()).toContain('同じ気温')
  tap('[data-commit]');expect(find('[role=alert]')).toBeTruthy()
})
it('distinguishes a running total, joined bars, scale and odd heights',()=>{
  view('316.2');tap('[data-sketch]')
  input(...heights)
  for(const [j,x,why] of [[1,6,'足して'],[1,4,'隣'],[0,8,'目盛'],[4,8,'奇数'],[0,11,'範囲'],[0,1.25,'整数']] as const){
    field(j,String(x));expect(msg()).toBe('')
    tap('[data-check]');expect(msg()).toContain(why)
    field(j,String(heights[j]))
  }
  field(0,'０');expect(find('[data-height="0"]').getAttribute('height')).toBe('0')
  field(0,'');tap('[data-commit]');expect(find('[role=alert]')).toBeTruthy()
  expect(temperature({end:'',rows:[],bars:[]}).value('５.０')).toBe(5)
})
it('checks outliers, wrong median, swapped location and boundary cases',()=>{
  for(const [v,j,x,why] of [[single,2,51.5,'先に'],[single,2,52,'中点'],[single,0,3,'外れ値も'],[single,0,4,'境界'],[single,5,6,'境界以下'],[a,2,58,'先に'],[a,5,'なし','両方']] as const){
    const line=v.map(String);line[j]=String(x)
    expect(boxes(v===a,[line,b.map(String)]).text).toContain(why)
  }
  expect(boxes(true,[b.map(String),a.map(String)]).text).toContain('もう一方')
  view('A38');tap('[data-sketch]');input(...a,...b.slice(0,5));tap('[data-none="1"]');tap('[data-check]')
  expect(msg()).toContain('位置が合')
  field(5,'<img>');tap('[data-check]');expect(find('.da-sketch img')).toBeNull()
  expect(find('.da-sketch [aria-invalid=true]')).toBeTruthy()
})
it.each(['343.1','343.2'])('checks both axes and all twenty source pairs in %s',code=>{
  const s=startSketch(code) as Plot
  const {rows}=coordinates(s)
  for(let j=1;j<=10;j++){
    const node=byCode.get(code)!.nodes[j+1]
    const ref=rows.map(r=>Number(r[j]))
    for(const [m,c] of node.coord!.entries()){
      const result=coordinates({...s,pair:c.map(String)}).feedback()
      expect(result).toEqual(node.options[m].ifWrong)
      expect(!result).toBe(c.every((v,i)=>v===ref[i]))
    }
    const reversed=coordinates({...s,pair:[String(ref[1]),String(ref[0])]})
    expect(reversed.feedback()).toContain('取り違え')
    expect(reversed.feedback().includes('範囲')).toBe(!reversed.valid)
    expect(coordinates({...s,pair:['9','9']}).feedback()).not.toContain('取り違え')
    s.points.push(ref)
  }
  expect(validSketch(s,code)).toBe(true)
  view(code);tap('[data-sketch]');tap('[data-check]');expect(msg()).toContain('両方')
  input(5.55,4.5);tap('[data-check]');expect(msg()).toContain('0.1')
  input(rows[1][1],rows[0][1]);tap('[data-check]');expect(msg()).toContain('取り違え')
  fireEvent.keyDown(find('.da-sketch svg'),{key:'ArrowUp'})
  expect(msg()).toContain('仮の点')
  expect(find('[data-point]')).toBeNull()
})
it('protects malformed records and cross-question diagrams from overwrite',()=>{
  for(const [id,s] of [['330',startSketch('A38')],['316.1',{...startSketch('316.1'),day:30}],['316.1',{...startSketch('316.1'),built:true}],
    ['316.2',{...startSketch('316.2'),bars:['2']}],['343.1',{...startSketch('343.1'),points:[[2,2]]}],['A38',{...startSketch('A38'),entries:null}]] as const){
    const raw=JSON.stringify([{...fresh(),sketch:s}])
    sessionStorage.setItem(key(id),raw)
    expect(readBook(key(id)).status).toBe('protected')
    const v=view(id);tap('[data-sketch]');fill('#da-words','解答')
    expect(sessionStorage.getItem(key(id))).toBe(raw)
    v.unmount()
  }
})

it('distinguishes inclusive fences from observed values in all three box plots',()=>{
  for(const [sample,i,limits,wrong] of [
    [[single],0,[4,100],11], [[a,b],0,[26,98],80], [[a,b],1,[35,107],90]
  ] as const){
    const entries=sample.map(row=>row.map(String))
    entries[i][5]=String(wrong)
    const reply=()=>boxes(sample.length===2,entries).text
    expect(reply()).toContain('下の境界以下か、上の境界以上')
    for(const bound of limits){
      entries[i][5]=String(bound)
      expect(reply()).toContain('実際に記録された値')
    }
  }
})
