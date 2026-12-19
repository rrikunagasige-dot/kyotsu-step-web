// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest'
import { useAppStore, getQuestionCatalog } from '../../../stores/useAppStore'
import { createLearningSession } from '../../../domain/learning'
import { buildAnalytics, buildMistakeRecords } from '../../../domain/analytics'
import { exercises, exerciseFor, latestRuns, blankKey, currentRevision, questionKey, dataQuestion, ready } from './catalog'
import { practiceAnalysis, reviewExercise, practiceLink, canReview, openExercise } from './navigation'
import { renderPaper } from '../../../components/learning/dataAnalysis/paper'

const get = useAppStore.getState
const updates = exercises.filter(e => currentRevision(questionKey(e)) > 1)
beforeEach(() => get().resetProgress())

describe('protected earlier work', () => {
  it('retains the original data contract and limits new entry', () => {
    const legacy = exercises.map(ex => exerciseFor(questionKey(ex), 1)!)
    expect(legacy.flatMap(ex => ex.nodes)).toHaveLength(576)
    expect(legacy.flatMap(ex => ex.nodes.flatMap(n => n.options))).toHaveLength(2281)
    expect(updates.map(x => x.id)).toEqual(['317.3','318.2','320','321','323.2','324.2','325.1','325.2','332','334.1','334.2','335.2','336.2','341.2','342','344','346','348','350.2','352','A35.1','A35.3','B39','B40'])
    expect(updates.filter(x => currentRevision(questionKey(x)) === 3).map(x => x.id)).toEqual(['318.2','321','324.2','342','352'])
    expect(exercises.filter(ready)).toHaveLength(78)
    for (const ex of exercises) {
      const k = questionKey(ex)
      expect(canReview(k,'ja')).toBe(ready(ex))
      expect(canReview(k,'zh')).toBe(false)
      expect(practiceLink(k)).toBe('/learning/data-analysis/' + ex.id)
      expect(exerciseFor(k, 99)).toBeUndefined()
      expect(dataQuestion(k, 99)).toBeUndefined()
    }
  })
  it.each(updates)('keeps all versions resumable and counts every first answer for $id', async ex => {
    const key = questionKey(ex)
    const latest = currentRevision(key)
    let count = 0
    const skills: Record<string,number> = {}
    for (let revision = 1; revision <= latest; revision++) {
      const unit = exerciseFor(key, revision)!
      count += unit.nodes.length
      const q = dataQuestion(key,revision)!
      if (revision < latest) {
        const seed = createLearningSession(q, 'detailed', revision, 'older' + revision)
        useAppStore.setState(s => ({ learningSessions: { ...s.learningSessions, [seed.sessionId]: seed } }))
      }
      const sid = revision < latest ? openExercise(unit) : reviewExercise(ex)
      const session = () => get().learningSessions[sid]
      expect(session().questionRevision).toBe(revision)
      if (revision < latest) expect(sid).toBe('older' + revision)
      for (const [i,n] of unit.nodes.entries()) {
        const bid = blankKey(n)
        const b = q.learning.blanks[bid]
        skills[b.skillTag] = (skills[b.skillTag] ?? 0)+1
        expect(session().activeBlankId).toBe(bid)
        const paper = renderPaper(unit.id,i,390,true,null,[],false,revision)
        expect((paper.drawer.match(/data-choice=/g) ?? [])).toHaveLength(n.options.length)
        if (i === 0 && revision === 2) {
          const wrong = b.options.find(o => !b.correctOptionIds.includes(o.id))!
          get().answerLearning(sid,bid,[wrong.id])
          expect(session().answers[bid].resolved).toBe(false)
        }
        if (i === 1) {
          const snapshot = JSON.stringify(session())
          await useAppStore.persist.rehydrate()
          expect(openExercise(ex)).toBe(sid)
          expect(JSON.stringify(session())).toBe(snapshot)
        }
        get().answerLearning(sid,bid,b.correctOptionIds)
      }
      expect(session().completedAt).toBeTruthy()
      const earned = Object.values(session().answers).filter(a=>a.isFirstCorrect).length
      expect(earned).toBe(unit.nodes.length-(revision===2 ? 1 : 0))
      expect(get().learningAttempts).toHaveLength(revision)
    }
    const frozen = JSON.stringify(get().learningAttempts)
    for (const records of [get().learningAttempts,[...get().learningAttempts].reverse()]) {
      const {catalog,attempts} = practiceAnalysis(getQuestionCatalog(),records)
      const a = buildAnalytics(get().learningSessions,attempts,[],catalog)
      expect(a.knowledgeMetrics.find(t=>t.tag==='data-analysis')).toMatchObject({attempts:count,correct:count-1})
      expect(Object.fromEntries(a.skillMetrics.map(m=>[m.tag,m.attempts]))).toEqual(skills)
      expect(buildMistakeRecords(attempts,[],catalog)).toMatchObject([{questionId:key,wrongCount:1}])
      expect(catalog.filter(q=>q.questionId===key)).toHaveLength(1)
    }
    expect(JSON.stringify(get().learningAttempts)).toBe(frozen)
    expect(get().learningSessions.older1.questionRevision).toBe(1)
    expect(latestRuns(get().learningSessions).get(ex.id)?.questionRevision).toBe(latest)
    expect(getQuestionCatalog().some(q=>q.questionId===key)).toBe(false)
  })
  it('protects an unknown revision even if the blank and option IDs exist', () => {
    const ex = updates[0]
    const q = dataQuestion(questionKey(ex))!
    const x = {...createLearningSession(q,'detailed',1,'later'),questionRevision:999}
    useAppStore.setState({learningSessions:{later:x}})
    get().answerLearning('later',x.activeBlankId!,q.learning.blanks[x.activeBlankId!].correctOptionIds)
    get().restartDataSession('later')
    expect(get().learningSessions.later).toEqual(x)
    expect(latestRuns(get().learningSessions).size).toBe(0)
  })
})


it.each([
  ['324.2',5,'3.2','少なくとも一方','この3個の中'],
  ['324.2',5,'3.0','大小を比べよう','その記録より軽いもの'],
  ['346',4,'7','後の0も','選んだ7は何番目'],
  ['342',4,'5だけ','右端の生徒','得点表の後半'],
  ['344',1,'例外なく短くなる','同じ得点でも','しかも高い点'],
  ['B39',4,'少なくとも一つある','線上の点まで','同じ人の理科'],
] as const)('binds feedback to the saved revision of %s at %i for %s',(id,i,selected,before,after)=>{
  const ex=exercises.find(x=>x.id===id)!
  const key=questionKey(ex)
  const n=ex.nodes[i]
  const j=n.options.findIndex(o=>o.value===selected)
  expect(j).toBeGreaterThanOrEqual(0)
  const old=exerciseFor(key,1)!.nodes[i]
  expect(old.correct).toBe(n.correct)
  expect(old.options.map(o=>o.value)).toEqual(n.options.map(o=>o.value))
  for(const revision of [1,2]){
    const drawer=document.createElement('div')
    drawer.innerHTML=renderPaper(id,i,320,true,j,[],false,revision).drawer
    const hint=drawer.querySelector('.retry')!.textContent
    expect(hint).toContain(revision===1?before:after)
    expect(hint).not.toContain(revision===1?after:before)
    if(revision===2)expect(hint).not.toContain(n.correct)
  }
})

it.each([
  ['318.2',2,'167',2,'いちばん右の値まで足しましたか。','後半の5個を、19から順に指で追ってみよう。足した数は5個ありますか。'],
  ['342',0,'（英単語，漢字）',2,'下の軸の右側に書いてある教科を確認しよう。','横軸の目盛の下、中央にある教科名を読もう。縦軸の横には何と書いてありますか。'],
  ['352',4,'16',2,'その右に並ぶ回数も、表が出やすいという主張に関係しますか。','表が48回出た場合だけでよいですか。48回を超えた場合も、表が出やすいという主張に照らして考えよう。'],
  ['A35.1',2,'154',1,'右端の得点も足したか確かめよう。','大きい方の5人の式を見よう。44点の人までで、何人分を足しましたか。'],
] as const)('keeps positional feedback for each saved edition of %s', (code,i,bad,old,before,after)=>{
  const key=questionKey(exercises.find(x=>x.id===code)!)
  expect(currentRevision(key)).toBe(old+1)
  for(const rev of [old,old+1]){
    const n=exerciseFor(key,rev)!.nodes[i]
    const index=n.options.findIndex(o=>o.value===bad)
    expect(index).toBeGreaterThanOrEqual(0)
    for(const width of [320,330,350,390,430,1440]){
      const el=document.createElement('div')
      el.innerHTML=renderPaper(code,i,width,true,index,[],false,rev).drawer
      expect(el.querySelector('.retry')?.textContent?.trim()).toBe(rev===old?before:after)
    }
  }
})
