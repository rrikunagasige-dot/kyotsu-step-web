// @vitest-environment jsdom
import {afterEach,beforeAll,it,expect} from 'vitest'
import {cleanup,render,fireEvent} from '@testing-library/react'
import {MemoryRouter,Routes,Route} from 'react-router-dom'
import {getQuestionCatalog,useAppStore} from '../src/stores/useAppStore'
import {countingQuestionAtRevision} from '../src/data/mathPractice/adapter'
import {isBuiltInCountingQuestionId,countingPracticeProgress} from '../src/data/mathPractice/countingPracticePresentation'
import {LearningResultPage} from '../src/pages/LearningResultPage'
import {LearningSessionPage} from '../src/pages/LearningSessionPage'
import {createLearningSession,answerLearningBlank} from '../src/domain/learning'
import {workbookBlank,correction,splitAnswer,recordSign,scorePractice} from '../src/data/mathPractice/countingStepsV7'
import {writeFileSync,mkdirSync} from 'node:fs'
const get=useAppStore.getState
beforeAll(()=>{mkdirSync('../r038-25-captures',{recursive:true});Element.prototype.scrollIntoView=()=>{};mkdirSync('../r038-25-other',{recursive:true})})
afterEach(()=>{cleanup(); sessionStorage.clear()})
const catalog=getQuestionCatalog([],'ja').filter(q=>isBuiltInCountingQuestionId(q.questionId))
const qFor=(n:number)=>catalog.find(q=>q.questionId===(n<10?'math-a-counting-review-0':'math-a-counting-0')+n)!
const id='check'
function mount(){
 cleanup()
 return render(<MemoryRouter initialEntries={['/learning/session/check']}><Routes><Route path="/learning/session/:sessionId" element={<LearningSessionPage/>}/></Routes></MemoryRouter>)
}
const session=()=>get().learningSessions.check
function start(n:number,version=7){
 const q=countingQuestionAtRevision(qFor(n),version,'ja')
 let s=createLearningSession(q,'detailed',1,id)
 if(n===12){
  while(s.activeBlankId && !s.activeBlankId.endsWith('derive-1-union-count')){
   const b=q.learning.blanks[s.activeBlankId]
   s=answerLearningBlank(s,q,b.id,b.correctOptionIds,10)
  }
  s.countingSubproblemIndex=3
 }
 useAppStore.setState({learningSessions:{check:s},learningAttempts:[]})
 return q
}
it('keeps the rest of the catalog and the version 6 workbook isolated',()=>{
 expect(catalog.length).toBe(77)
 expect(catalog.filter(q=>q.revision===7).map(q=>q.questionId)).toEqual([12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,1,2,3,4,5,6,7].map(n=>qFor(n).questionId))
 let revised=0,blanks=0
 for (const q of catalog) {
  const prior=countingQuestionAtRevision(q,6,'ja')
  expect(q.learning.variants).toEqual(prior.learning.variants)
  for(const [id,blank] of Object.entries(q.learning.blanks)){
   blanks++
   const key=(q.questionId.includes('review-')?'R'+Number(q.questionId.slice(-2)):Number(q.questionId.slice(-3)))+'-'+id.slice(q.questionId.length+1)
   if (correction(key)){
    revised++
    expect(blank.options.every(o=>!prior.learning.blanks[id].options.some(old=>old.id===o.id))).toBe(true)
   }else expect(blank).toEqual(prior.learning.blanks[id])
  }
 }
 expect([revised,blanks]).toEqual([475,475])
})
for(const n of [16,12]){
 for(const errors of [false,true]) it('pilot '+n+' wrong attempts '+errors,()=>{
  const q=start(n)
  let v=mount()
  let seq=0
  const find=(name:string)=>v.container.querySelector('[data-testid="'+name+'"]') as HTMLElement
  const click=(name:string)=>{const button=find(name);expect(!!button,'step '+seq+' missing '+name).toBe(true);fireEvent.click(button)}
  const reload=()=>{v=mount()}
  const check=()=>{
   const paper=v.container.querySelector('.counting-workbook')!
   expect(paper.querySelectorAll('.katex-error').length).toBe(0)
   expect(!!find('counting-model')).toBe(false)
   expect(!!find('counting-premise'),'premise '+seq).toBe(true)
   const eq=Array.from(find('counting-premise').querySelectorAll('annotation'),x=>x.textContent)
   if(n===16 && [6,7,8,9].includes(seq))expect(eq.filter(x=>x==='500\\le11k\\le1000')).toHaveLength(1)
   if(n===12 && [7,8].includes(seq))expect(eq.filter(x=>x==='n(A\\cup B)=n(A)+n(B)-n(A\\cap B)')).toHaveLength(1)
   if(n===16 && seq<6)expect(eq.includes('500\\le11k\\le1000')).toBe(false)
   if(n===12 && seq<7)expect(eq.includes('n(A\\cup B)=n(A)+n(B)-n(A\\cap B)')).toBe(false)
   expect(paper.querySelectorAll('[data-testid="lead-toggle"],.reading-inline-blank').length).toBe(1)
   writeFileSync('../r038-25-other/'+n+'-'+seq+'-'+errors+'.html',paper.outerHTML)
  }
  for(let j=0;j<(n===16?4:2);j++){
   const bid=session().activeBlankId!
   const b=q.learning.blanks[bid]
   const key=n+'-'+bid.slice(q.questionId.length+1)
   const grade=workbookBlank(key,'ja')!
   expect(grade.offset).toBe(seq)
   for(const st of [...grade.leads,grade]){
    seq++
    const lead=st!==grade
    const toggle=lead?'lead-toggle':'blank-'+bid
    const opt=(i:number)=>lead?'lead-choice-'+i:'option-'+b.options[i].id
    reload()
    click(toggle); check()
    if(errors)for(let i=0;i<3;i++){
     if(i===st.correct)continue
     for(let retry=0;retry<2;retry++){
      click(opt(i));reload();check()
      expect(!!find(lead?'lead-first-hint':'math-practice-hint-'+bid),'hint '+seq).toBe(true)
      expect(session().activeBlankId).toBe(bid)
      if(n===12 && seq===6)expect(session().answers[bid]).toBeUndefined()
     }
    }
    click(opt(st.correct))
    if(!lead){
     expect(session().answers[bid].resolved).toBe(true)
     expect(session().answers[bid].isFirstCorrect).toBe(!errors)
     expect(session().answers[bid].attemptCount).toBe(errors?(n===12&&seq===7?9:5):1)
    }
   }
  }
  expect(seq).toBe(n===12?8:11)
  expect(!!find('counting-model')).toBe(true)
  expect(v.container.querySelectorAll('.katex-error').length).toBe(0)
  expect(get().learningAttempts.length).toBe(n===12?1:0)
  if(n===16){click('counting-next-subproblem');expect(countingPracticeProgress(session())?.index).toBe(1)}
 },60000)
}

import { CountingExcerpt } from '../src/review/CountingExcerpt'
it('12(4) opens directly and reloads without scoring the other exercises',()=>{
 const before=get().learningSessions
 const show=()=>{cleanup();return render(<MemoryRouter><CountingExcerpt/></MemoryRouter>)}
 let page=show()
 const click=(id:string)=>fireEvent.click(page.getByTestId(id))
 const q=qFor(12)
 for(const id of q.learning.variants.detailed.filter(x=>x.endsWith('-union-count'))){
  const row=correction('12-'+id.slice(q.questionId.length+1))!
  for(const lead of row.leads){
   click('lead-toggle')
   click('lead-choice-'+lead.correct)
   page=show()
  }
  click('blank-'+id)
  click('option-'+q.learning.blanks[id].correctOptionIds[0])
 }
 expect(!!page.queryByTestId('counting-model')).toBe(true)
 expect(get().learningSessions).toEqual(before)
 fireEvent.click(page.getByText('この小問を最初から解く'))
 expect(!!page.queryByTestId('lead-toggle')).toBe(true)
})
it('keeps all 24 old grade options, wrong feedback and recorded answers on resume',()=>{
 let count=0
 for(const n of [12,16]){
  const q=start(n,6)
  const ids=q.learning.variants.detailed.filter(id=>n===12?id.endsWith('-union-count'):id.endsWith('-range-total')||id.endsWith('-multiples-eleven')||id.endsWith('-non-eleven'))
  for(const id of ids){
   const original=session()
   const blank=q.learning.blanks[id]
   for(const option of blank.options){
    useAppStore.setState({learningSessions:{check:original},learningAttempts:[]})
    get().answerLearning('check',id,[option.id])
    const expected=blank.correctOptionIds.includes(option.id)
    const s=structuredClone(session())
    expect(s.answers[id].isFirstCorrect).toBe(expected)
    expect(s.answers[id].firstSelectedOptionIds).toEqual([option.id])
    expect(s.questionRevision).toBe(6)
    if(!expected){
     const v=mount()
     expect(!!v.queryByTestId('blank-'+id)).toBe(true)
     fireEvent.click(v.getByTestId('blank-'+id))
     expect(!!v.queryByTestId('math-practice-hint-'+id)).toBe(true)
     expect(!!v.queryByTestId('option-'+option.id)).toBe(true)
     cleanup()
    }
    expect(session()).toEqual(s)
    count++
   }
   useAppStore.setState({learningSessions:{check:original},learningAttempts:[]})
   get().answerLearning('check',id,blank.correctOptionIds)
  }
 }
 expect(count).toBe(24)
},60000)
it('preserves a wrong sign even if the number is right on the first try',()=>{
 const q=start(12)
 const bid=session().activeBlankId!
 const giveNumber=()=>get().answerLearning('check',bid,q.learning.blanks[bid].correctOptionIds)
 giveNumber()
 expect(session().answers[bid]).toBeUndefined()
 get().recordCountingSign('check',0)
 giveNumber()
 expect(session().answers[bid]).toBeUndefined()
 get().recordCountingSign('check',1)
 giveNumber()
 expect(session().answers[bid]).toMatchObject({resolved:true,isFirstCorrect:false,attemptCount:2})
 expect(session().countingSign).toMatchObject({firstError:0,errors:1,resolved:true})
 get().restartCounting('check')
 expect(session().countingSign).toBeUndefined()
 expect(Object.keys(session().answers)).toHaveLength(0)
})

for (const n of [12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,1,2,3,4,5,6,7]) it('runs the complete exercise '+n+' with all hints, restores and transitions',async()=>{
 const q=qFor(n)
 const s=createLearningSession(q,'detailed',15,'check')
 useAppStore.setState({learningSessions:{check:s},learningAttempts:[]})
 let v=mount(),step=0
 const find=(name:string)=>v.container.querySelector('[data-testid="'+name+'"]') as HTMLElement
 const click=(name:string)=>{const button=find(name);expect(!!button,'step '+step+' missing '+name).toBe(true);fireEvent.click(button)}
 let total=0;let sub=0
 for(const id of q.learning.variants.detailed){
  const b=q.learning.blanks[id]
  const key=(n<10?'R'+n:n)+'-'+id.slice(q.questionId.length+1)
  const grade=correction(key)!
  expect(session().activeBlankId).toBe(id)
  expect(grade.offset,key).toBe(step)
  // Let the test worker flush progress messages between answer groups.
  await new Promise(resolve=>setTimeout(resolve,0))
  for(const st of [...grade.leads,grade]){
   total++;step++
   const lead=st!==grade
   const option=(i:number)=>lead?'lead-choice-'+i:'option-'+b.options[i].id
   const check=(tag:string)=>{
    expect(!!find('counting-premise')).toBe(true)
    if (tag==='open' && step===1) {
     const root=v.container
     expect(root.querySelector('.counting-progress [data-testid="counting-reset"]')).toBeTruthy()
     expect(root.querySelector('.counting-progress .math-practice-dependency-link')?.textContent).toContain('解答欄へ')
     expect(root.querySelector('[role="progressbar"]')?.getAttribute('aria-label')).toBe('空欄の進み具合')
     expect(root.querySelector('.counting-nav')?.textContent).toMatch(/前へ.*一覧.*次へ/)
     expect(root.querySelector('.math-topic-question-nav__cards,.math-practice-target-anchor,.solution-heading')).toBeNull()
     expect(root.querySelector('.counting-reading .reading-subheading')?.textContent).toBe('条件から考えよう')
     expect(root.querySelector('.counting-reading .reading-inline-choice-panel')).toBeTruthy()
    }
    if(n===22 && step<=6) {
     const bar=v.container.querySelector('[role="progressbar"][aria-label="空欄の進み具合"]')
     expect(bar?.getAttribute('aria-valuemax')).toBe('8')
     expect(bar?.getAttribute('aria-valuenow')).toBe(step===6?'1':'0')
    }
    const paper=find('math-practice-reading-flow')
    expect(paper.querySelectorAll('.katex-error').length,key).toBe(0)
    for(const el of paper.querySelectorAll('[aria-label]'))expect(el.getAttribute('aria-label'),key).not.toMatch(/\\[a-z]+/)
    expect(!!find('counting-model')).toBe(false)
    expect(paper.querySelectorAll('[data-testid="lead-toggle"],.reading-inline-blank').length).toBe(1)
    const eq=Array.from(find('counting-premise').querySelectorAll('annotation'),x=>x.textContent)
    if(n===48 && sub===0 && step<=2) {
     const svg=decodeURIComponent(paper.querySelector('.counting-stage-figure img')!.getAttribute('src')!)
     expect(svg.match(/fill="white"/g)).toHaveLength(step===1 ? 8 : 7)
     expect(svg.includes('#96e6c9')).toBe(step===2)
    }
    if(n===77 && sub===1 && step>=3) {
     const caption='番号は、隣り合う玉の間の7か所を示します。'
     const img=paper.querySelector('.counting-stage-figure img')!
     expect(img.getAttribute('alt')).toBe(caption)
     expect(decodeURIComponent(img.getAttribute('src')!)).toContain(caption)
     expect(paper.querySelector('.counting-stage-figure figcaption')?.textContent).toBe(caption)
    }
    if(n===81 && sub===1 && step>=5) {
     const trail=find('counting-trail').textContent
     expect(trail).toContain('出なかった目の丸の数')
     expect(trail).toContain('丸の総数')
    }
    if(n===73 && sub===3) {
     expect(paper.querySelector('figcaption')?.textContent?.includes('通れると仮定')).toBe(step<=6)
    }
    if(n===64 && sub===0 && step<=6) {
     expect(eq.some(x=>x?.includes('P_r\\div r!'))).toBe(false)
    }
    if(n===64 && sub===0 && step===7)expect(eq).toContain('{}_n\\mathrm C_r={}_n\\mathrm P_r\\div r!')
    if(n===28 && sub===0 && step<=3)expect(paper.textContent).not.toContain('すべて使っても3個')
    if(n===31 && sub===1 && (step===4 || step===5)){
     const svg=decodeURIComponent(paper.querySelector('figure img')!.getAttribute('src')!)
     expect(svg.match(/#b64813/g)).toHaveLength(3)
     expect(svg.match(/#125574/g)??[]).toHaveLength(step===5?6:0)
    }
    if(!lead && tag==='open' && (key==='46-lex-row'||key==='41-multiple-three-groups')){
     st.options.forEach((opt,i)=>expect(find(option(i)).getAttribute('aria-label')).toBe(opt.replaceAll('$','')))
    }
    expect(!!find('prism-before')).toBe(n===59 && step===3)
    expect(!!find('prism-after')).toBe(n===59 && step===4)
    if(n===46 && sub===0 && step===13)expect(Array.from(paper.querySelectorAll('annotation'),x=>x.textContent)).toContain('BAFCE')
    if(n===36 && sub===4 && step===3)expect(eq.some(x=>x?.includes('n(n-1)(n-2)'))).toBe(true)
    if(n===35 && sub===0 && step===1)expect(eq.join('')).not.toContain('10z=25')
    if(n===35 && sub===0 && step===4)expect(eq.some(x=>x?.includes('10z\\le25'))).toBe(true)
    if(n===28 && sub===1 && step===2)expect(eq).toContain('108=2\\times2\\times27')
    if(n===28 && sub===2 && step===6)expect(eq).toContain('1176=2\\times2\\times2\\times147')
    if(n===28 && sub===2 && [13,14,15].includes(step)) {
     expect(eq).toContain('D(N)=(a+1)(b+1)(c+1)')
     if(step>13)expect(eq).toContain('D(1176)=(3+1)(1+1)(2+1)')
     if(step===15)expect(eq).toContain('D(1176)=4\\times2\\times3')
    }
    const premiseNode=find('counting-premise')
    expect(premiseNode.getAttribute('data-through'),key).toBe(String(step-1))
    expect(paper.querySelector('[data-testid="counting-trail"]')?.textContent ?? '').not.toContain('□')
    if(n===12 && sub===0){
     const has=(math:string)=>eq.includes(math)
     expect(has('2\\times7=14')).toBe(step>=2)
     expect(has('dk\\le N')).toBe(step>=3)
     expect(has('dk\\div d\\le N\\div d')).toBe(step>=5)
     expect(has('k\\le\\dfrac{N}{d}')).toBe(step>=5)
     expect(has('k\\le 15\\div4=3.75')).toBe(step>=5)
     expect(has('4\\times3=12,\\quad 4\\times4=16')).toBe(step>=6)
     expect(paper.textContent?.includes('次の整数が入らないことと合わせると、')).toBe(step>=8)
     expect(has('q\\le\\dfrac{N}{d}<q+1')).toBe(step>=8)
     expect(has('M(d)=q')).toBe(step>=9)
     expect(has('M(d)=\\left\\lfloor\\dfrac{N}{d}\\right\\rfloor')).toBe(step>=10)
     expect(has('M(2)=\\left\\lfloor\\dfrac{100}{2}\\right\\rfloor')).toBe(step>=11)
     const body=Array.from(paper.querySelectorAll('annotation'),x=>x.textContent).join('').replace(/\s/g,'')
     if(step<9)expect(body).not.toContain('\\lfloor')
     if(step<10)expect(body).not.toMatch(/M\(d\)=(?:\\left)?\\lfloor(?:\\d?frac\{N\}\{d\}|N\/d|N\\divd)/)
     if(step>=9)expect(premiseNode.textContent).toContain('正の番号は一つも')
     if(step===11)expect(premiseNode.textContent).not.toContain('50')
     if(step>=3)expect(premiseNode.textContent).toContain('7番目です')
    }
    if(n===12 && sub===1)expect(eq).toContain('9k\\le100')
    if(n===12 && sub===2 && step===5)expect(eq).toContain('n(A\\cap B)=M(18)')
    if(n===12 && sub===3 && step>=3) {
     expect(eq).toContain('n(A)=50')
     expect(eq).toContain('n(B)=11')
    }
    if(n===16 && step>=(sub===0?10:11)) {
     expect(eq).toContain(sub===0?'500\\le11k\\le1000':'500\\le33m\\le1000')
     expect(eq).toContain(sub===0?'11\\times91=1001':'33\\times31=1023')
    }
    if(n===28 && sub===2 && step===12)expect(eq).toContain('2^i\\times3^j\\times7^k=2^u\\times3^v\\times7^w')
    if(n===28 && sub===2 && step>=13 && step<=15)
     expect(find('counting-trail').textContent).toContain('素因数分解')
    if(n===28 && sub===2 && step>=16) {
     const math=Array.from(paper.querySelectorAll('annotation'),x=>x.textContent)
     expect(math).toContain('1176=2^3\\times3^1\\times7^2')
     expect(math).toContain('D(1176)=(3+1)(1+1)(2+1)=24')
     if(step>=21) {
      expect(math).toContain('P=1+2+4+8=15')
      expect(math).toContain('Q=1+3=4')
      expect(math.some(x=>x?.replace(/\s/g,'')==='S(N)=PQ\\timesR')).toBe(false)
     }
     expect(math.includes('T=(1+2+4+8)(1+3)=15\\times4=60')).toBe(step>=18)
    }
    if(n===41 && sub===0 && [5,6].includes(step)) {
     expect(lead).toBe(step===5)
     expect(st.options[st.correct]).toBe(step===5?'$2$':'$3$')
    }
    if(n===3 && step>=3){
     expect(find('counting-trail').textContent).toContain('記録の候補は6人です。')
     expect(Array.from(paper.querySelectorAll('annotation'),e=>e.textContent)).not.toContain('\\text{記録の候補}= 6  人')
    }
    if(n===2 && step===3)expect(paper.querySelector('.counting-positioned sup')).toBeTruthy()
    if(n<10 && lead)for(const i of [0,1,2]) {
     expect(find(option(i)).querySelector('span')?.textContent).toBe('ABC'[i])
     expect(find(option(i)).getAttribute('aria-label')).toContain('選択肢'+'ABC'[i])
    }
    if(n===16 && sub===0 && step===9) {
     const trail=paper.querySelector('[data-testid="counting-trail"]')
     expect(trail?.textContent).toContain('501')
     expect(trail?.textContent).toContain('46')
     expect(trail?.textContent).toContain('90')
    }
    if(n===25 && sub===3 && step>=2 && step<=5)expect(eq.some(x=>x?.includes('dy\\ge20'))).toBe(true)
    if(n===13 && sub===0 && step===3)expect(eq).toContain('x\\le100')
    if(n===13 && sub===0 && [3,4].includes(step))expect(eq).toContain('8k\\le100,\\quad k\\le100/8')
    if(n===16 && sub===1 && step===6)expect(eq).toContain('500\\le33m')
    if(n===16 && sub===1 && [7,8,9,10].includes(step))expect(eq).toContain('500\\le33m\\le1000')
    writeFileSync('../r038-25-captures/'+n+'-'+sub+'-'+step+'-'+tag+'.html',paper.outerHTML)
   }
   click(lead?'lead-toggle':'blank-'+id)
   check('open')
   for(let wrong=0;wrong<st.options.length;wrong++){
    if(wrong===st.correct)continue
    click(option(wrong))
    v=mount()
    const revealHint=()=>{
     if(!lead && n<10 && !find('math-practice-hint-'+id))click('counting-review-hint-toggle-'+id)
     expect(!!find(lead?'lead-first-hint':'math-practice-hint-'+id)).toBe(true)
    }
    revealHint()
    click(option(wrong));v=mount();revealHint();check('wrong'+wrong)
    expect(!!(lead?find('lead-first-hint')?.parentElement?.querySelector('p'):find('counting-next-hint'))).toBe(true)
   }
   click(option(st.correct))
   v=mount()
  }
  expect(session().answers[id].resolved).toBe(true)
  if(find('counting-model')){
   expect(v.container.querySelectorAll('.katex-error').length).toBe(0)
   if(n===12 && sub===0) {
    const done=find('counting-model').textContent!
    expect(done).toContain('最後の番号')
    expect(done).toContain('正の番号は一つも')
    expect(done).toContain('3.75')
   }
   if(!session().completedAt)click('counting-next-subproblem')
   sub++;step=0
  }
 }
 expect([total,sub]).toEqual([[26,4],[22,6],[10,3],[9,3],[23,2],[8,2],[13,2],[12,2],[21,2],[18,2],[22,1],[9,1],[9,2],[24,4],[6,2],[8,2],[48,3],[6,1],[16,4],[11,2],[4,1],[9,1],[21,3],[10,1],[18,5],[6,2],[11,2],[5,2],[11,2],[16,2],[15,2],[19,4],[3,1],[13,2],[22,2],[4,1],[3,1],[3,1],[7,1],[8,2],[4,1],[6,1],[9,2],[7,2],[4,1],[6,1],[5,1],[6,1],[14,3],[5,2],[7,3],[10,2],[18,6],[4,2],[7,3],[4,1],[11,2],[12,5],[9,2],[9,3],[21,6],[22,4],[7,2],[7,2],[12,4],[18,2],[11,2],[4,1],[7,2],[11,2],[5,1],[6,1],[4,1],[4,1],[8,1],[8,1],[5,1]][n<10?69+n:n-12])
 expect(get().learningAttempts.length).toBe(1)
 expect(session().completedAt).toBeTruthy()
},60000)
it('scores each split answer once and keeps early errors separate across three adjacent triples',()=>{
 const q=start(20)
 for(const [index,key] of ['20-single-counts','20-pair-divisors','20-pair-counts'].entries()){
  const bid=session().activeBlankId!
  const row=correction(key)!
  const finish=()=>get().answerLearning('check',bid,q.learning.blanks[bid].correctOptionIds)
  const choose=(step:number,wrong=false)=>get().recordCountingSign('check',(row.leads[step].correct+Number(wrong))%3,step)
  finish()
  expect(session().answers[bid]).toBeUndefined()
  choose(1)
  if(index!==1)choose(0,true)
  choose(0)
  choose(0,true)
  useAppStore.setState({learningSessions:{check:structuredClone(session())}})
  finish()
  expect(session().answers[bid]).toBeUndefined()
  choose(1)
  finish()
  expect(session().answers[bid]).toMatchObject({resolved:true,isFirstCorrect:index===1,attemptCount:index===1?1:2})
 }
 get().restartCounting('check')
 expect(session().countingSign).toBeUndefined()
})

it('distinguishes an earlier retry from a wrong last field after saving and reopening',()=>{
 for(const n of [12,66,72,73]){
  const q=qFor(n)
  for(const badLast of [false,true]){
   let s=createLearningSession(q,'detailed',15,'check')
   const expected:string[]=[]
   for(const bid of q.learning.variants.detailed){
    const blank=q.learning.blanks[bid]
    const part=splitAnswer(s,bid)
    if(part){
     for(let i=part.start;i<part.leads.length;i++){
      const correct=part.leads[i].correct
      if(i===part.start)s=recordSign(s,(correct+1)%3,i)
      s=recordSign(s,correct,i)
     }
     if(badLast)s=scorePractice(s,q,bid,[blank.options.find(o=>!blank.correctOptionIds.includes(o.id))!.id],40)
    }
    s=scorePractice(s,q,bid,blank.correctOptionIds,55)
    expected.push(!part?'correct':badLast?'last':'earlier')
   }
   const saved=JSON.stringify(s)
   useAppStore.setState({learningSessions:{check:JSON.parse(saved)}})
   const v=render(<MemoryRouter initialEntries={['/learning/result/check']}><Routes>
    <Route path="/learning/result/:sessionId" element={<LearningResultPage/>}/>
   </Routes></MemoryRouter>)
   expect(!!v.container.querySelector('.counting-wrap-history')).toBe(n!==12)
   const actual=Array.from(v.container.querySelectorAll('.result-row'),row=>{
    if(row.classList.contains('result-row--correct'))return 'correct'
    if(row.textContent?.includes('途中の空欄で解き直しました。')){
     expect(row.textContent).toContain('で初回正解です。')
     expect(row.textContent).not.toContain('最初：')
     return 'earlier'
    }
    expect(row.textContent).toContain('正解：')
    return 'last'
   })
   expect(actual).toEqual(expected)
   expect(JSON.stringify(session())).toBe(saved)
   cleanup()
  }
 }
})

it('R038-23 isolates all split fields from added questions with the same suffix',()=>{
 let count=0
 for(const q of catalog){
  const s=createLearningSession(q,'detailed',1,'isolation')
  for(const id of q.learning.variants.detailed){
   const part=splitAnswer(s,id)
   if(!part)continue
   count++
   const field=id.slice(q.questionId.length)
   const number=Number(q.questionId.split('-').pop())
   const questionId='physics-'+String(number).padStart(3,'0')
   const blankId=questionId+field
   const blank={...q.learning.blanks[id],id:blankId}
   const variant=[blankId]
   const other={...q,questionId,subject:'physics' as const,learning:{...q.learning,
    solutionFlow:[{id:'step',type:'blank' as const,blankId}],finalBlankId:blankId,blanks:{[blankId]:blank},
    variants:{standard:variant,detailed:variant,selfCheck:variant}}}
   const start=createLearningSession(other,'detailed',1,'other')
   expect(start.activeBlankId).toBe(blankId)
   expect(splitAnswer(start,blankId),blankId).toBeUndefined()
   const correct=blank.correctOptionIds
   const updated=scorePractice(start,other,blankId,correct,2)
   expect(updated).toEqual(answerLearningBlank(start,other,blankId,correct,2))
   expect(updated.completedAt).toBe(2)
   const active={...s,activeBlankId:id}
   expect(scorePractice(active,q,id,correct,2)).toBe(active)
  }
 }
 expect(count).toBe(65)
})

it('R038-23 counts zero coins as a case in the first retry hint for 35',()=>{
 const step=correction('35-derive-1-payment-combinations')!.leads[2]
 expect(step.options).toEqual(['$0$','$1$','$2$'])
 expect(step.correct).toBe(1)
 expect(step.replies[2]).toBe('50円硬貨を1枚から $Y(z)$ 枚まで使う場合は、すでに $Y(z)$ 通りあります。ほかに数えるのは、50円硬貨を使わない場合だけです。')
})

it('R038-24 asks for the integer bound and the number of terms before revealing the rule',()=>{
 const steps=correction('12-two-count')!.leads
 expect(steps.map(s=>s.options[s.correct])).toEqual(
  ['$7$','$\\le$','$d$','$N$','$3$','$3$','$<$','$q$','$\\div$','$2$'])
 for(const step of steps.slice(3,9)){
  expect(step.question.split('□')).toHaveLength(2)
  expect(new Set(step.options).size).toBe(3)
  for(let i=0;i<3;i++)if(i!==step.correct){
   expect(step.replies![i]).toBeTruthy()
   expect(step.more![i]).toBeTruthy()
  }
 }
 for(let N=1;N<=100;N++)for(let d=1;d<=110;d++){
  let count=0
  for(let k=1;k*d<=N;k++)count++
  if(count!==Math.floor(N/d)||count*d>N||(count+1)*d<=N)throw Error('bound '+N+' '+d)
 }
})
