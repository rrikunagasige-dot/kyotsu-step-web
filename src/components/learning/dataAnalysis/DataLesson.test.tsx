// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { useAppStore, getQuestionCatalog } from '../../../stores/useAppStore'
import { byCode, byQuestion, dataQuestion, blankKey, optionKey, questionKey, exercises, type DataSession } from '../../../data/mathPractice/dataAnalysis/catalog'
import { openExercise, withPracticeRecords } from '../../../data/mathPractice/dataAnalysis/navigation'
import DataLesson from './DataLesson'

const store = useAppStore.getState
const run = (sid: string): DataSession => store().learningSessions[sid]
const pilot = byCode.get('316.1')!
const q = dataQuestion(questionKey(pilot))!
const first = blankKey(pilot.nodes[0])
const right = q.learning.blanks[first].correctOptionIds
const wrong = q.learning.blanks[first].options.find(o => !right.includes(o.id))!.id

function Session({ sid }: { sid: string }) {
  const session = useAppStore(s => s.learningSessions[sid])
  return <MemoryRouter><DataLesson run={session} ex={byQuestion.get(session.questionId)!} /></MemoryRouter>
}
const click = (selector: string) => {
  const el = document.querySelector<HTMLElement>(selector)
  expect(el, selector).not.toBeNull()
  fireEvent.click(el!)
}
const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const pick = (id: string) => click(`button[data-choice="${Number(id.slice(1)) - 1}"]`)

beforeEach(() => {
  store().resetProgress()
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
  // jsdom does not provide the native dialog methods.
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value(this: HTMLDialogElement) { this.open = true } },
    close: { configurable: true, value(this: HTMLDialogElement) { this.open = false } },
  })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('chapter practice in the learning store and real React view', () => {
  it('does not register practice records in normal catalogs or change other sessions', () => {
    const original = getQuestionCatalog()
    const sid = store().startLearning(original[0].questionId, 'standard')
    const before = run(sid)
    const id = openExercise(pilot)
    expect(getQuestionCatalog().some(x => byQuestion.has(x.questionId))).toBe(false)
    expect(getQuestionCatalog([], 'zh').some(x => byQuestion.has(x.questionId))).toBe(false)
    expect(withPracticeRecords(original, [run(id),run(id)]).length).toBe(original.length + 1)
    const next = blankKey(pilot.nodes[1])
    store().activateLearning(id, next)
    store().answerLearning(id, next, q.learning.blanks[next].correctOptionIds)
    expect(run(id).activeBlankId).toBe(first)
    expect(run(id).answers).toEqual({})
    store().answerLearning(id, first, [wrong])
    expect(openExercise(pilot)).toBe(id)
    expect(run(id).answers[first].resolved).toBe(false)
    expect(run(sid)).toBe(before)
    expect(store().simulationAttempts).toHaveLength(0)
  })

  it('retains the first error through a reload, preview, replay and return to the active question', async () => {
    const sid = openExercise(pilot)
    const view = render(<Session sid={sid} />)
    click('button[data-slot]')
    pick(wrong)
    const feedback = screen.getByRole('alert').textContent
    expect(feedback).toBeTruthy()
    view.unmount()
    await useAppStore.persist.rehydrate()
    render(<Session sid={sid} />)
    expect(screen.getByRole('alert').textContent).toBe(feedback)
    pick(right[0])
    const saved = structuredClone(run(sid))
    tap('完成解答')
    expect(document.querySelector('[data-slot]')).toBeNull()
    expect(store().learningAttempts).toHaveLength(0)
    tap('練習に戻る')
    tap('1つ戻る')
    click('button[data-slot]')
    pick(right[0])
    expect(run(sid)).toEqual(saved)
    expect(document.querySelector('.da-work')?.getAttribute('data-node')).toBe(pilot.nodes[1].id)
    tap('初めから')
    tap('続ける')
    expect(run(sid)).toEqual(saved)
    tap('初めから')
    tap('初めから解く')
    expect(run(sid).answers).toEqual({})
  })

  it('never overwrites the next unfinished run when revisiting an old result', () => {
    const sid = openExercise(pilot)
    for (const node of pilot.nodes) {
      const key = blankKey(node)
      store().answerLearning(sid, key, q.learning.blanks[key].correctOptionIds)
    }
    store().answerLearning(sid, first, [wrong])
    expect(store().learningAttempts).toHaveLength(1)
    const saved = structuredClone(run(sid))
    const retry = openExercise(pilot, sid)
    expect(retry).not.toBe(sid)
    store().answerLearning(retry, first, right)
    const later = structuredClone(run(retry))
    render(<Session sid={sid} />)
    tap('続きを解く')
    expect(run(retry)).toEqual(later)
    expect(run(sid)).toEqual(saved)
    expect(store().learningAttempts).toHaveLength(1)
  })

  it('persists each graded run exactly once and keeps the same order as the manuscript', async () => {
    for (const ex of exercises) {
      const id = openExercise(ex)
      for (const n of ex.nodes) {
        expect(run(id).activeBlankId).toBe(blankKey(n))
        const correct = n.options.flatMap((o,i) => (n.kind === 'multi' ? o.checked : o.value === n.correct) ? [optionKey(i)] : [])
        store().answerLearning(id, blankKey(n), correct)
      }
      expect(run(id).completedAt).toBeTruthy()
      expect(openExercise(ex)).toBe(id)
    }
    await act(async () => { await useAppStore.persist.rehydrate() })
    expect(store().learningAttempts).toHaveLength(exercises.length)
    expect(store().learningAttempts.map(x => x.questionId)).toEqual(exercises.map(questionKey))
  }, 30000)
})

describe('source access on the single-column practice screen',()=>{
  it('reuses the original statement without showing a worked solution, even on retry',()=>{
    vi.stubGlobal('innerWidth',320)
    try {
      const sid=openExercise(pilot)
      render(<Session sid={sid}/>)
      const open=()=>tap('問題と資料')
      open()
      const text=screen.getByRole('dialog').querySelector('.da-detail')!.innerHTML
      expect(screen.getByRole('dialog').querySelector('.result,[data-slot],[data-choice],.retry')).toBeNull()
      tap('閉じる')
      click('[data-slot]')
      pick(wrong)
      const saved=structuredClone(run(sid))
      const feedback=screen.getByRole('alert').textContent
      open()
      expect(screen.getByRole('dialog').querySelector('.da-detail')!.innerHTML).toBe(text)
      fireEvent(screen.getByRole('dialog'),new Event('cancel',{cancelable:true}))
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(screen.getByRole('alert').textContent).toBe(feedback)
      expect(run(sid)).toEqual(saved)
      tap('問題と資料を見直す')
      expect(screen.getByRole('dialog').querySelector('.da-detail')!.innerHTML).toBe(text)
      tap('閉じる')
      pick(right[0])
      expect(run(sid).activeBlankId).toBe(blankKey(pilot.nodes[1]))
    } finally {vi.unstubAllGlobals()}
  })

  it('follows the existing layout breakpoint and hides the extra action on the solution',()=>{
    vi.stubGlobal('innerWidth',900)
    try {
      const sid=openExercise(pilot)
      render(<Session sid={sid}/>)
      const peek=()=>document.querySelector('.rail [data-peek]')
      expect(peek()?.getAttribute('aria-haspopup')).toBe('dialog')
      act(()=>{vi.stubGlobal('innerWidth',901);window.dispatchEvent(new Event('resize'))})
      expect(peek()).toBeNull()
      expect(document.querySelector('[data-ref]')).not.toBeNull()
      act(()=>{vi.stubGlobal('innerWidth',390);window.dispatchEvent(new Event('resize'))})
      expect(peek()).not.toBeNull()
      tap('完成解答')
      expect(peek()).toBeNull()
      tap('練習に戻る')
      expect(peek()).not.toBeNull()
    } finally {vi.unstubAllGlobals()}
  })
})

it('retains the counted records across a source check and starts the next class closed',()=>{
  const sid=openExercise(pilot)
  render(<Session sid={sid}/>)
  const solve=(i:number)=>{
    const blank=q.learning.blanks[blankKey(pilot.nodes[i])]
    click('[data-slot]')
    pick(blank.correctOptionIds[0])
  }
  for(let i=0;i<3;i++)solve(i)
  const selector='.da-solution details'
  const detail=document.querySelector<HTMLDetailsElement>(selector)!
  detail.open=true
  const saved=structuredClone(run(sid))
  tap('問題と資料を見直す')
  tap('閉じる')
  expect(document.querySelector(selector)).toBe(detail)
  expect(detail.open).toBe(true)
  expect(run(sid)).toEqual(saved)
  solve(3)
  expect(document.querySelector<HTMLDetailsElement>(selector)?.open).toBe(false)
  expect(run(sid).activeBlankId).toBe(blankKey(pilot.nodes[4]))
})

describe('returning to the current calculation', () => {
  it('keeps the first visit on the statement and restores an unresolved hint after entry', async () => {
    const sid = openExercise(pilot)
    const firstView = render(<Session sid={sid} />)
    await new Promise(resolve => setTimeout(resolve, 10))
    expect(document.querySelector('[data-slot]')).not.toBe(document.activeElement)
    click('[data-slot]')
    pick(wrong)
    const text = screen.getByRole('alert').textContent
    firstView.unmount()
    render(<Session sid={sid} />)
    await new Promise(resolve => setTimeout(resolve, 10))
    expect(document.activeElement).toBe(screen.getByRole('alert'))
    expect(document.activeElement?.textContent).toBe(text)
  })
  it('does not move the reader back after they start using the page', async () => {
    const sid = openExercise(pilot)
    store().answerLearning(sid, first, [wrong])
    render(<Session sid={sid} />)
    const action = screen.getByRole('button', { name: '完成解答' })
    action.focus()
    fireEvent.keyDown(action, { key: 'Tab' })
    await new Promise(resolve => setTimeout(resolve, 10))
    expect(document.activeElement).toBe(action)
  })
  it('returns to the slot and reopens the same hint without submitting a choice', () => {
    const sid = openExercise(pilot)
    render(<Session sid={sid} />)
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const top = this.matches('.retry,[data-choice]') ? window.innerHeight+400 : 0
      return new DOMRect(0, top, 180, 48)
    })
    click('[data-slot]')
    expect(document.activeElement).toBe(document.querySelector('[data-choice]'))
    pick(wrong)
    const message = screen.getByRole('alert').textContent
    const before = structuredClone(run(sid))
    tap('選択肢を閉じて解答欄へ')
    expect(document.querySelector('#da-options')).toBeNull()
    expect(document.activeElement).toBe(document.querySelector('[data-slot]'))
    click('[data-slot]')
    expect(document.activeElement).toBe(screen.getByRole('alert'))
    expect(screen.getByRole('alert').textContent).toBe(message)
    expect(run(sid)).toEqual(before)
  })
  it('returns to the next slot after a correct answer without opening choices', async () => {
    const sid = openExercise(pilot)
    store().answerLearning(sid, first, right)
    render(<Session sid={sid} />)
    await new Promise(resolve => setTimeout(resolve, 10))
    expect(document.querySelector('#da-options')).toBeNull()
    expect(document.activeElement).toBe(document.querySelector('[data-slot]'))
    expect(document.querySelector('.da-work')?.getAttribute('data-node')).toBe(pilot.nodes[1].id)
  })
})

describe('following the same decision across a viewport change', () => {
  const waitForLayout = () => new Promise(resolve => setTimeout(resolve, 12))
  const resize = (w: number, h: number) => act(() => {
    vi.stubGlobal('innerWidth', w)
    vi.stubGlobal('innerHeight', h)
    window.dispatchEvent(new Event('resize'))
  })
  afterEach(() => vi.unstubAllGlobals())
  async function openCoins() {
    vi.stubGlobal('innerWidth', 320)
    const ex = byCode.get('352')!
    const sid = openExercise(ex)
    const question = dataQuestion(questionKey(ex))!
    for (const n of ex.nodes.slice(0, 2)) {
      const key = blankKey(n)
      store().answerLearning(sid, key, question.learning.blanks[key].correctOptionIds)
    }
    render(<Session sid={sid}/>)
    await waitForLayout()
    click('[data-slot]')
    return sid
  }
  it('tracks the actual choice when the table and buttons are replaced', async () => {
    const sid = await openCoins()
    const selector = '[data-choice="2"]'
    const selected = document.querySelector<HTMLButtonElement>(selector)!
    selected.focus()
    const saved = structuredClone(run(sid))
    resize(568, 320)
    await waitForLayout()
    expect(selected.isConnected).toBe(false)
    expect(document.activeElement).toBe(document.querySelector(selector))
    expect(run(sid)).toEqual(saved)
  })
  it('keeps an unresolved hint in focus and does not record another answer', async () => {
    const sid = await openCoins()
    const node = byCode.get('352')!.nodes[2]
    const i = node.options.findIndex(o => o.value !== node.correct)
    click('[data-choice="'+i+'"]')
    const saved = structuredClone(run(sid))
    const tip = screen.getByRole('alert').textContent
    resize(568, 320)
    await waitForLayout()
    expect(document.activeElement).toBe(screen.getByRole('alert'))
    expect(document.activeElement?.textContent).toBe(tip)
    expect(run(sid)).toEqual(saved)
  })
  it('checks the current position when only the height changes', async () => {
    await openCoins()
    const choice = document.querySelector('[data-choice="0"]')!
    vi.spyOn(choice, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 520, 90, 48))
    vi.mocked(window.scrollBy).mockClear()
    resize(320, 340)
    await waitForLayout()
    expect(window.scrollBy).toHaveBeenCalledWith(0,expect.any(Number))
    expect(document.activeElement).toBe(choice)
  })
  it('respects a manual scroll until the next interaction with the exercise', async () => {
    await openCoins()
    const choice = document.querySelector('[data-choice="0"]')!
    vi.spyOn(choice, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 820, 90, 48))
    vi.mocked(window.scrollBy).mockClear()
    fireEvent.wheel(window, { deltaY: -800 })
    resize(320, 320)
    await waitForLayout()
    expect(window.scrollBy).not.toHaveBeenCalled()
    click('[data-slot]')
    click('[data-slot]')
    vi.mocked(window.scrollBy).mockClear()
    const reopened = document.querySelector('[data-choice="0"]')!
    vi.spyOn(reopened, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 820, 90, 48))
    resize(320, 360)
    await waitForLayout()
    expect(window.scrollBy).toHaveBeenCalled()
  })
  it('leaves another user action and its open source dialog alone', async () => {
    await openCoins()
    resize(568, 320)
    fireEvent.keyDown(window, {key:'Tab'})
    tap('問題と資料')
    const close = screen.getByRole('button',{name:'閉じる'})
    close.focus()
    resize(320, 568)
    await waitForLayout()
    expect(document.activeElement).toBe(close)
    expect(screen.getByRole('dialog')).toBeTruthy()
  })
})

describe('confirming a multi-choice set before React paints', () => {
  function start(code: string) {
    const ex = byCode.get(code)!
    const sid = openExercise(ex)
    const question = dataQuestion(questionKey(ex))!
    for (const step of ex.nodes.slice(0, -1)) {
      const id = blankKey(step)
      store().answerLearning(sid, id, question.learning.blanks[id].correctOptionIds)
    }
    const node = ex.nodes.at(-1)!
    return { sid, node, id: blankKey(node) }
  }

  function burst(...actions: (number | 'confirm')[]) {
    act(() => {
      for (const action of actions) {
        const selector = action === 'confirm' ? '[data-judge]' : `[data-choice="${action - 1}"]`
        document.querySelector<HTMLButtonElement>(selector)!.click()
      }
    })
  }

  it('replaces a saved error, counts one confirmation and isolates replay', async () => {
    const { sid, id } = start('351')
    const firstView = render(<Session sid={sid} />)
    click('[data-slot]')
    burst(1, 'confirm', 'confirm')
    expect(run(sid).answers[id]).toMatchObject({ firstSelectedOptionIds: ['c1'], attemptCount: 1 })
    firstView.unmount()
    await useAppStore.persist.rehydrate()
    render(<Session sid={sid} />)
    burst(1, 3, 'confirm', 'confirm')
    expect(run(sid).answers[id]).toMatchObject({
      firstSelectedOptionIds: ['c1'], lastSelectedOptionIds: ['c3'], resolved: true, attemptCount: 2,
    })
    const saved = structuredClone([run(sid), store().learningAttempts])
    tap('1つ戻る')
    click('[data-slot]')
    burst(1, 1, 3, 'confirm', 'confirm')
    expect(document.querySelector('.da-end')).toBeTruthy()
    expect([run(sid), store().learningAttempts]).toEqual(saved)
  })

  it('keeps an explicitly cleared draft empty on reload and after a new session', async () => {
    const { sid, id } = start('351')
    store().answerLearning(sid, id, ['c1'])
    const view = render(<Session sid={sid} />)
    burst(1)
    expect(run(sid).dataDraft?.selected).toEqual([])
    view.unmount()
    await useAppStore.persist.rehydrate()
    const second = render(<Session sid={sid} />)
    burst('confirm', 'confirm')
    expect(run(sid).answers[id]).toMatchObject({ lastSelectedOptionIds: [], attemptCount: 2 })
    burst(3, 'confirm')
    expect(run(sid).completedAt).toBeTruthy()
    second.unmount()
    const newId = openExercise(byCode.get('351')!, sid)
    expect(newId).not.toBe(sid)
    expect(run(newId).dataDraft).toBeUndefined()
    expect(run(newId).answers).toEqual({})
  })

  it('ignores the old confirmation while switching to the worked solution', () => {
    const { sid, id } = start('351')
    render(<Session sid={sid} />)
    click('[data-slot]')
    burst(3)
    const solution = screen.getByRole('button', { name: '完成解答' })
    const oldJudge = document.querySelector<HTMLButtonElement>('[data-judge]')!
    act(() => { solution.click(); oldJudge.click() })
    expect(run(sid).answers[id]).toBeUndefined()
    expect(run(sid).dataDraft?.selected).toEqual(['c3'])
    tap('練習に戻る')
    click('[data-slot]')
    burst('confirm')
    expect(run(sid).completedAt).toBeTruthy()
  })

  // Fixtures only. The four items awaiting source figures stay out of the practice list.
  it.each(['332', '344', '348', '351', 'B39'])('submits every subset in %s', code => {
    const { sid, id, node } = start(code)
    const initial = run(sid)
    for (let mask = 0; mask < 2 ** node.options.length; mask++) {
      useAppStore.setState({ learningSessions: { [sid]: initial }, learningAttempts: [] })
      const view = render(<Session sid={sid} />)
      click('[data-slot]')
      const picked = node.options.flatMap((_, i) => mask & (1 << i) ? [i + 1] : [])
      burst(...picked, 'confirm', 'confirm')
      const ids = picked.map(i => optionKey(i - 1))
      const correct = node.options.every((o, i) => Boolean(o.checked) === picked.includes(i + 1))
      expect(run(sid).answers[id], String(mask)).toMatchObject({
        firstSelectedOptionIds: ids, lastSelectedOptionIds: ids, attemptCount: 1, resolved: correct,
      })
      expect(Boolean(document.querySelector('.retry'))).toBe(!correct)
      view.unmount()
    }
  }, 30000)
})
