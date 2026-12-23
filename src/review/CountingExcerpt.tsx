// The local deep link opens just 12(4). It never supplies answers for 12(1)–(3)
// or inserts an excerpt into the student's history.
import { useLayoutEffect, useState } from 'react'
import { MathPracticeContentRenderer } from '../components/learning/MathPracticeRichText'
import { MathPracticeReadingFlow } from '../components/learning/MathPracticeReadingFlow'
import { getBuiltInQuestion } from '../data/questions'
import { recordSign, scorePractice } from '../data/mathPractice/countingStepsV7'
import { createLearningSession } from '../domain/learning'
import type { LearningSession } from '../domain/attempts'

const key = (import.meta.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store') + ':r038:12.4'
function exercise() {
  const base = getBuiltInQuestion('math-a-counting-012')!
  const detailed = base.learning.variants.detailed.filter(id => id.endsWith('-union-count'))
  if (base.revision !== 7 || detailed.length !== 2) throw new Error('12番小問4の対象版を確認してください。')
  return { ...base, learning: { ...base.learning, variants: { ...base.learning.variants, detailed } } }
}
function fresh() {
  return { ...createLearningSession(exercise(), 'detailed', Date.now(), 'r038-12-4'), countingSubproblemIndex: 3 }
}
function resume() {
  try {
    const s: LearningSession = JSON.parse(sessionStorage.getItem(key) || 'null')
    if (s?.sessionId === 'r038-12-4' && s.questionRevision === 7 && s.countingSubproblemIndex === 3 &&
        (s.completedAt || exercise().learning.variants.detailed.includes(s.activeBlankId || ''))) return s
  } catch { /* private browsing */ }
  return fresh()
}
export function CountingExcerpt() {
  const [question] = useState(exercise)
  const [session, set] = useState(resume)
  useLayoutEffect(() => {
    try { sessionStorage.setItem(key, JSON.stringify(session)) } catch { /* continue in memory */ }
  }, [session])
  return <div className="page-stack learning-page counting-page" data-practice-paper>
    <section><h2 className="solution-heading">問題</h2>
      <article className="question-paper">
        <MathPracticeContentRenderer blocks={[question.stem[0],question.stem[4]]} assets={question.assets} />
      </article>
    </section>
    <section data-testid="standard-guide"><h2 className="solution-heading">考えながら解く</h2>
      <MathPracticeReadingFlow question={question} session={session} key={session.startedAt}
        onCountingSign={(i, step) => set(s => recordSign(s, i, step))}
        onSelect={(id, choice) => set(s => scorePractice(s, question, id, [choice], Date.now()))}
        onAdvanceSubproblem={() => {}} onOpenHint={() => {}} />
    </section>
    <button className="math-practice-dependency-link" onClick={() => set(fresh())}>この小問を最初から解く</button>
  </div>
}
