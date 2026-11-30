import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { isTextbookItemResolved, type TextbookUnitProgress } from '../../domain/textbook'
import type { TextbookUnit } from '../../domain/textbookSchema'
import { nestedStorageScope } from '../../domain/nestedLesson'
import { b1SemicircleDecisions } from '../../data/textbook/math/geometry/b1SemicircleStudyLesson'
import { useAppStore } from '../../stores/useAppStore'
import { B1SemicircleFigure, B1SemicircleTable } from './B1SemicircleFigure'
import { GeometryStudyMathText as MathText } from './GeometryStudyMathText'
import './acute-trig-a2-a3-reading.css'

const prefix = 'b1'

export function B1SemicircleReadingFlow({ unit, progress }: { unit: TextbookUnit; progress?: TextbookUnitProgress }) {
  const answerTextbook = useAppStore(state => state.answerTextbook)
  const resetTextbookUnit = useAppStore(state => state.resetTextbookUnit)
  const key = nestedStorageScope() + ':textbook:' + unit.unitId + ':r' + unit.revision + ':screen'
  const [cursor, setCursor] = useState(() => localStorage.getItem(key))
  const [selected, setSelected] = useState<number>()
  const [hint, setHint] = useState('')
  const [supplemental, setSupplemental] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const feedback = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    heading.current?.scrollIntoView({ block: 'center' })
  }, [])
  const items = unit.sections[0].items
  const firstUnanswered = items.findIndex(item => !isTextbookItemResolved(item, progress?.answers[item.id]))
  const limit = firstUnanswered < 0 ? items.length - 1 : firstUnanswered
  const index = cursor !== null && /^\d+$/.test(cursor) ? Math.min(Number(cursor), limit) : limit
  const item = items[index]
  const decision = b1SemicircleDecisions[index]
  const solved = isTextbookItemResolved(item, progress?.answers[item.id])

  function move(next: number) {
    localStorage.setItem(key, String(next))
    setCursor(String(next))
    setSelected(undefined)
    setHint('')
    setSupplemental(false)
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true })
      heading.current?.scrollIntoView({ block: 'center' })
    })
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (selected === undefined || solved) return
    const value = decision.choices[selected]
    localStorage.setItem(key, String(index))
    setCursor(String(index))
    answerTextbook(unit, item.id, value)
    setHint(decision.hints[selected])
    if (value === decision.answer) requestAnimationFrame(() => feedback.current?.focus())
  }

  return <div className="page-stack geometry-study" lang="ja" data-testid={prefix + '-lesson'} data-question-id={decision.id}>
    <header><p className="geometry-study-chapter">第4章&#x3000;図形と計量</p><h1>{unit.title}</h1></header>
    <section className="geometry-study-stage" aria-labelledby={prefix + '-heading'}>
      <h2 id={prefix + '-heading'} data-testid={prefix + '-question'} ref={heading} tabIndex={-1}>{decision.title}</h2>
      {decision.intro && <p><MathText text={decision.intro} /></p>}
      {decision.known && <p><MathText text={decision.known} /></p>}
      <p id={prefix + '-prompt'}><MathText text={decision.prompt} /></p>
      {decision.screen === 29 && <button type="button" className="text-button" aria-expanded={supplemental}
        onClick={() => setSupplemental(!supplemental)}>補助図</button>}
      {<B1SemicircleFigure id={decision.id} solved={solved} supplemental={supplemental} />}
      {!solved && <form onSubmit={submit}>
        <fieldset aria-describedby={prefix + '-prompt'}><legend>答えを選ぶ</legend>
          {decision.choices.map((value, position) => <label key={value} className="geometry-study-choice">
            <input type="radio" name={prefix + '-choice'} data-testid={prefix + '-choice-' + position} checked={selected === position}
              onChange={() => { setSelected(position); setHint('') }} />
            <span><MathText text={value} /></span>
          </label>)}
        </fieldset>
        <button className="raised-link" type="submit" disabled={selected === undefined}>回答する</button>
      </form>}
      <div className="geometry-study-status" role="status" aria-atomic="true">{!solved && hint && <MathText text={hint} />}</div>
      {solved && <div className="geometry-study-feedback">
        <h3 tabIndex={-1} ref={feedback}>正解です。</h3>
        {decision.after.map((line) => <div key={line}>
          <p><MathText text={line} /></p>
        </div>)}
        {<B1SemicircleTable id={decision.id} solved={solved} />}
        {index < items.length - 1 ? <button type="button" className="raised-link" onClick={() => move(index + 1)}>次へ</button>
          : <div className="geometry-study-links">
            <Link className="raised-link" to="/learning/setup?mode=textbook&subject=math-1a">教材一覧へ戻る</Link>
          </div>}
      </div>}
    </section>
    <button type="button" className="text-button" onClick={() => {
      if (!window.confirm('この単元の進捗を最初からやり直しますか？')) return
      resetTextbookUnit(unit.unitId, unit)
      move(0)
      localStorage.removeItem(key)
    }}>この教材をやり直す</button>
  </div>
}
