import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAppStore } from '../../../stores/useAppStore'
import { blankKey, dataQuestion, latestRuns, optionKey, type DataSession, type Exercise } from '../../../data/mathPractice/dataAnalysis/catalog'
import { openExercise } from '../../../data/mathPractice/dataAnalysis/navigation'
import { usePageWidth, usePaperFocus } from './usePaperFocus'
import { renderPaper } from './paper'

type Replay = { index: number; marked: number[]; checked?: boolean; wrong?: number }
export function useExercise(ex: Exercise, run: DataSession) {
  const navigate = useNavigate()
  const { search } = useLocation()
  const answer = useAppStore(s => s.answerLearning)
  const mark = useAppStore(s => s.setDataDraft)
  const resumeLaterRun = useAppStore(s => {
    if (!run.completedAt) return false
    const latest = latestRuns(s.learningSessions).get(ex.id)
    return Boolean(latest && !latest.completedAt && latest.sessionId !== run.sessionId)
  })
  const [model, setModel] = useState(false)
  const [replay, renderReplay] = useState<Replay | null>(null)
  // A session mounts its own lesson. Keep ungraded changes local even between paints.
  const currentReplay = useRef<Replay | null>(null)
  const setReplay = (value: Replay | null) => {
    currentReplay.current = value
    renderReplay(value)
  }
  const position = run.completedAt ? ex.nodes.length : ex.nodes.findIndex(n => blankKey(n) === run.activeBlankId)
  const index = model ? ex.nodes.length : replay?.index ?? position
  const node = ex.nodes[index]
  const bid = node && blankKey(node)
  const record = bid && !replay ? run.answers[bid] : undefined
  const draft = bid && run.dataDraft?.blankId === bid ? run.dataDraft : undefined
  const [open, renderOpen] = useState(Boolean(draft || record))
  // A close invalidates the previous drawer immediately, before its buttons disappear.
  const drawerOpen = useRef(open)
  const setOpen = (value: boolean) => {
    drawerOpen.current = value
    renderOpen(value)
  }
  const { page, next } = usePaperFocus()
  const width = usePageWidth()
  const multi = node?.kind === 'multi'
  const selected = draft?.selected ?? record?.lastSelectedOptionIds ?? record?.firstSelectedOptionIds ?? []
  const indices = node?.options.flatMap((_, j) => selected.includes(optionKey(j)) ? [j] : []) ?? []
  const marks = replay?.marked ?? (multi ? indices : [])
  const wrongIndex = replay ? replay.wrong ?? null : multi ? null : indices[0] ?? null
  const checked = replay ? Boolean(replay.checked) : Boolean(record && !draft)
  const paper = renderPaper(ex.id, index, width, open, wrongIndex, marks, checked, run.questionRevision)


  const toggle = () => {
    next.current = open ? 'slot' : 'open'
    setOpen(!open)
  }
  const mode = (value: boolean) => {
    next.current = value ? 'answer' : 'slot'
    if (value && replay && multi) setReplay({ index, marked: [] })
    setModel(value)
    setOpen(false)
  }
  const back = () => {
    if (model || !index) return
    next.current = 'slot'
    setOpen(false)
    setReplay({ index: index - 1, marked: [] })
  }
  const exitReplay = () => {
    next.current = 'slot'
    setReplay(null)
    setOpen(false)
  }
  const reset = () => {
    next.current = 'top'
    setOpen(false)
    setModel(false)
    setReplay(null)
    const id = openExercise(ex, run.sessionId)
    if (id !== run.sessionId) navigate('/learning/session/' + id + search, { replace: true })
  }
  // Several actions can arrive before React has rendered the last draft.
  const latestMarks = (confirming: boolean) => {
    if (!multi || !open || !drawerOpen.current || model) return
    const session: DataSession | undefined = useAppStore.getState().learningSessions[run.sessionId]
    if (!session || session.questionId !== run.questionId || session.questionRevision !== run.questionRevision) return
    const local = currentReplay.current
    if (replay) {
      if (local?.index !== index || (confirming && local.checked)) return
      return local.marked
    }
    if (local || session.completedAt || session.activeBlankId !== bid) return
    const answer = session.answers[bid]
    const pending = session.dataDraft?.blankId === bid ? session.dataDraft.selected : undefined
    // One submission per draft. An explicitly cleared draft is a valid answer.
    if (confirming && answer && !pending) return
    const ids = pending ?? answer?.lastSelectedOptionIds ?? answer?.firstSelectedOptionIds ?? []
    return node.options.flatMap((_, j) => ids.includes(optionKey(j)) ? [j] : [])
  }
  const choose = (i: number) => {
    if (!node || !open || model || !node.options[i]) return
    if (multi) {
      const active = latestMarks(false)
      if (!active) return
      const values = active.includes(i) ? active.filter(x => x !== i) : [...active, i]
      next.current = i
      if (replay) setReplay({ index, marked: values })
      else mark(run.sessionId, bid, values.map(optionKey))
    } else submit([i])
  }
  const submit = (values: number[]) => {
    if (!node || !open || model) return
    const chosen = values.map(optionKey)
    let correct = false
    if (replay) {
      const expected = dataQuestion(run.questionId, run.questionRevision)!.learning.blanks[bid].correctOptionIds
      correct = expected.length === chosen.length && expected.every(id => chosen.includes(id))
      if (!correct) setReplay({ index, marked: multi ? values : [], wrong: multi ? undefined : values[0], checked: true })
      else setReplay(index + 1 < position ? { index: index + 1, marked: [] } : null)
    } else {
      answer(run.sessionId, bid, chosen)
      correct = Boolean(useAppStore.getState().learningSessions[run.sessionId]?.answers[bid]?.resolved)
    }
    next.current = correct ? 'slot' : 'hint'
    setOpen(!correct)
  }
  const confirm = () => {
    const active = latestMarks(true)
    if (active) submit(active)
  }
  return { page, paper, model, resumeLaterRun, replay, index, node, width, open, toggle, mode, back, exitReplay,
    choose, confirm, reset }
}
