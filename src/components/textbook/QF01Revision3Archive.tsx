import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { GuidedMathReadingFlow } from './GuidedMathReadingFlow'
import { useAppStore } from '../../stores/useAppStore'
import { qf01ArchivedProgress, qf01Revision4ArchivedProgress } from '../../domain/textbook'
import { mathQuadraticQF01Revision3Unit, qf01Revision3GuidedPresentation, qf01ReadingPresentation } from '../../data/textbook/math/quadratic/qf01Lesson'
import { mathQuadraticQF01Revision4Unit } from '../../data/textbook/math/quadratic/qf01Revision4'

export function QF01Revision3Archive({ revision = 3 }: { revision?: 3 | 4 }) {
  const unit = revision === 4 ? mathQuadraticQF01Revision4Unit : mathQuadraticQF01Revision3Unit
  const saved = useAppStore(state => state.textbookProgress[unit.unitId])
  const state = useMemo(() => {
    try {
      const previous = revision === 4 ? qf01Revision4ArchivedProgress(saved) : qf01ArchivedProgress(saved)
      return { progress: previous?.unitRevision === revision ? previous : undefined, error: false }
    } catch {
      return { progress: undefined, error: true }
    }
  }, [saved, revision])
  return <article className="textbook-unit-page" data-testid={'qf01-revision' + revision + '-archive'}>
    <header className="textbook-unit-heading"><div><h1>以前の教材と記録（第{revision}版）</h1><p>保存された解答と説明を読み返せます。</p></div></header>
    <p><Link to="/learning/textbook/math-quadratic-qf01">現在の教材へ戻る</Link></p>
    <p><Link to={'/learning/textbook/math-quadratic-qf01?archive=qf01-r' + (revision - 1)}>第{revision - 1}版の教材と記録を見る</Link></p>
    {state.error ? <p role="alert">以前の保存記録を確認できません。</p> : <>
      {!state.progress && <p>第{revision}版の解答履歴はありません。</p>}
      <GuidedMathReadingFlow key={revision} unit={unit} section={unit.sections[0]} progress={state.progress} presentation={qf01Revision3GuidedPresentation} readingPresentation={qf01ReadingPresentation} storageScope={'qf01-v' + revision + '-archive'} readOnlyArchive />
    </>}
  </article>
}
