import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { InlineMath } from 'react-katex'
import { Link } from 'react-router-dom'
import { acuteTrigScreens } from '../../data/textbook/math/geometry/acuteTrigA1Lesson'
import { nestedStorageScope } from '../../domain/nestedLesson'
import { isTextbookItemResolved, type TextbookUnitProgress } from '../../domain/textbook'
import type { TextbookUnit } from '../../domain/textbookSchema'
import { useAppStore } from '../../stores/useAppStore'
import './acute-trig-a1-reading.css'

type Point = readonly [number, number]
type Label = readonly [string, number, number]

const slope = { A: [45, 190], B: [149, 112], C: [149, 190], D: [253, 34], E: [253, 190] } as const
const examples = [
  { A: [38, 184], B: [302, 74], C: [302, 184] },
  { A: [268, 176], B: [88, 86], C: [88, 176] },
  { A: [48, 186], B: [288, 186], C: [48 + 400 / 3, 186 - 160 * Math.sqrt(5) / 3] },
] as const
const exampleNames: readonly Label[][] = [
  [['A', 28, 203], ['B', 309, 67], ['C', 309, 203]],
  [['A', 277, 196], ['B', 80, 79], ['C', 80, 197]],
  [['A', 40, 206], ['B', 296, 206], ['C', 181, 56]],
]
const exampleLengths: readonly Label[][] = [
  [['13', 164, 115], ['12', 175, 206], ['5', 322, 129]],
  [['√5', 182, 120], ['2', 179, 199], ['1', 69, 135]],
  [['√5', 99, 113], ['3', 165, 209], ['2', 252, 112]],
]

function offset(from: Point, toward: Point, distance: number): Point {
  const x = toward[0] - from[0]
  const y = toward[1] - from[1]
  const length = Math.hypot(x, y)
  return [distance * x / length, distance * y / length]
}

function rightAngle(at: Point, first: Point, second: Point) {
  const [x1, y1] = offset(at, first, 12)
  const [x2, y2] = offset(at, second, 12)
  return `${at[0] + x1},${at[1] + y1} ${at[0] + x1 + x2},${at[1] + y1 + y2} ${at[0] + x2},${at[1] + y2}`
}

function angleArc(at: Point, first: Point, second: Point) {
  const [x1, y1] = offset(at, first, 35)
  const [x2, y2] = offset(at, second, 35)
  const sweep = x1 * y2 - y1 * x2 > 0 ? 1 : 0
  return `M ${at[0] + x1} ${at[1] + y1} A 35 35 0 0 ${sweep} ${at[0] + x2} ${at[1] + y2}`
}

function Figure({ stage, resolved, alt }: { stage: number; resolved: boolean; alt: string }) {
  const example = stage >= 5 ? examples[stage - 5] : undefined
  const { A, B, C } = example ?? slope
  const { D, E } = slope
  const labels: Label[] = example
    ? [...exampleNames[stage - 5], ...exampleLengths[stage - 5]]
    : [['A', 33, 207], ['B', 145, 101], ['C', 148, 209], ['D', 254, 24], ['E', 254, 209]]
  if (stage === 2 || stage === 3) labels.push(['AB＝5 m', 86, 119], ['3 m', 172, 158], ['AD＝10 m', 182, 45])
  if (stage === 3 || (stage === 2 && resolved)) labels.push(['6 m', 277, 118])
  if (stage === 4) labels.push(['斜辺 AB', 83, 141], ['対辺 BC', 183, 145], ['底辺 AC', 93, 224])
  const shape = example ? [A, B, C, A] : [B, C, A, D, E, A]
  const highlight = resolved && (stage === 0 ? [B, C] : stage === 7 ? [A, B] : null)
  return <figure className="a1-drawing">
    <svg className="a1-geometry" viewBox="0 0 340 230" role="img" aria-label={alt} data-testid="a1-figure">
      <g aria-hidden="true">
        <polyline points={shape.map(point => point.join(',')).join(' ')} />
        {highlight && <polyline className="a1-geometry__highlight" points={highlight.map(point => point.join(',')).join(' ')} />}
        <polyline points={rightAngle(C, A, B)} />
        {!example && <polyline points={rightAngle(E, A, D)} />}
        {stage > 0 && <path className="a1-geometry__arc" d={angleArc(A, example ? B : D, C)} />}
        {labels.map(([label, x, y]) => <text key={label} x={x} y={y}>{label}</text>)}
      </g>
    </svg>
    {resolved && ((example || stage === 1) && <figcaption aria-hidden="true">{alt}</figcaption>)}
  </figure>
}

const ratioLabels = ['sin', 'cos', 'tan']
const ratioNames = ['正弦', '余弦', '正接']

function latexRatio(value: string) {
  const latex = (part: string) => part.replace('√5', '\\sqrt{5}')
  const [numerator, denominator] = value.split('/')
  return denominator ? `\\frac{${latex(numerator)}}{${latex(denominator)}}` : latex(numerator)
}

function ratioChoiceAccessibleName(value: string) {
  if (!value.startsWith('(')) return undefined
  return value.slice(1, -1).split(',').map((ratio, index) => {
    const [numerator, denominator] = ratio.split('/').map(term => term.replace('√', 'ルート'))
    const spokenValue = denominator ? `${denominator}分の${numerator}` : numerator
    return `Aの${ratioNames[index]} ${spokenValue}`
  }).join('、')
}

function ChoiceText({ value, visualOnly = false }: { value: string; visualOnly?: boolean }) {
  if (!value.startsWith('(')) return <>{value}</>
  const ratios = value.slice(1, -1).split(',')
  return <span className="a1-ratios" aria-hidden={visualOnly || undefined}>
    {ratios.map((ratio, index) => <span className="a1-ratios__pair" key={ratioLabels[index]}>
      <InlineMath math={`\\${ratioLabels[index]} A = ${latexRatio(ratio)}`} />
    </span>)}
  </span>
}

export function AcuteTrigA1ReadingFlow({ unit, progress }: { unit: TextbookUnit; progress?: TextbookUnitProgress }) {
  const answer = useAppStore(state => state.answerTextbook)
  const reset = useAppStore(state => state.resetTextbookUnit)
  const heading = useRef<HTMLHeadingElement>(null)
  const explanation = useRef<HTMLDivElement>(null)
  const focusExplanation = useRef(false)
  const key = `${nestedStorageScope()}:textbook:${unit.unitId}:r${unit.revision}:screen`
  const [cursor, setCursor] = useState<number | null>(() => {
    const saved = localStorage.getItem(key)
    const index = saved === null ? NaN : Number(saved)
    return Number.isInteger(index) && index >= 0 && index < acuteTrigScreens.length ? index : null
  })
  const [selection, select] = useState<number | null>(null)
  const [hint, setHint] = useState<string | null>(null)
  const items = unit.sections[0].items
  const firstUnresolved = items.findIndex(item => !isTextbookItemResolved(item, progress?.answers[item.id]))
  const limit = firstUnresolved === -1 ? items.length - 1 : firstUnresolved
  const index = Math.min(cursor ?? limit, limit)
  const screen = acuteTrigScreens[index]
  const item = items[index]
  const solved = isTextbookItemResolved(item, progress?.answers[item.id])

  useLayoutEffect(() => {
    if (!solved || !focusExplanation.current) return
    focusExplanation.current = false
    explanation.current?.focus()
  }, [solved])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (selection === null || solved) return
    const choice = screen.choices[selection]
    localStorage.setItem(key, String(index))
    setCursor(index)
    focusExplanation.current = choice.value === item.answer
    answer(unit, item.id, choice.value)
    setHint(choice.hint)
  }

  function move(next: number) {
    localStorage.setItem(key, String(next))
    setCursor(next)
    select(null)
    setHint(null)
    requestAnimationFrame(() => heading.current?.focus())
  }

  function restart() {
    if (!window.confirm('この単元の進捗を最初からやり直しますか？')) return
    reset(unit.unitId, unit)
    move(0)
  }

  return <div className="page-stack a1-lesson" data-testid="acute-trig-a1" lang="ja">
    <header>
      <p className="a1-chapter">第4章　図形と計量</p>
      <h1>{unit.title}</h1>
    </header>
    <section className="a1-stage" aria-labelledby="a1-stage-title">
      <h2 id="a1-stage-title" ref={heading} tabIndex={-1}>{screen.title}</h2>
      <p id="a1-prompt" className="a1-stage__text">
        {screen.lead}<span className="a1-blank">{solved ? <ChoiceText value={screen.answer} /> : '［　］'}</span>{screen.tail}
      </p>
      <Figure stage={index} resolved={solved} alt={solved ? screen.figureAfter : screen.figureBefore} />
      <span role="status" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
        {solved ? '正解です。' : hint}
      </span>
      {solved ? <div className="a1-feedback" data-testid="a1-explanation" ref={explanation} tabIndex={-1} role="group" aria-label="解説">
        <p aria-hidden="true">正解です。</p>
        {screen.explanation.map((sentence, i) => <p key={i}>{sentence}</p>)}
        {index < items.length - 1
          ? <button type="button" className="raised-link" onClick={() => move(index + 1)}>次へ</button>
          : <Link className="raised-link" to="/learning/setup?mode=textbook&subject=math-1a">教材一覧へ戻る</Link>}
      </div> : <form onSubmit={submit}>
        <fieldset aria-describedby="a1-prompt">
          <legend>答えを選ぶ</legend>
          {screen.choices.map((choice, i) => <label className="a1-choice" key={choice.value}>
            <input type="radio" name="a1-choice" aria-label={ratioChoiceAccessibleName(choice.value)} checked={selection === i} onChange={() => {
              select(i)
              setHint(null)
            }} />
            <ChoiceText value={choice.value} visualOnly />
          </label>)}
        </fieldset>
        <button className="raised-link" type="submit" disabled={selection === null}>回答する</button>
        <div className="a1-hint" aria-hidden="true">{hint && <p>{hint}</p>}</div>
      </form>}
    </section>
    <button type="button" className="text-button a1-reset" onClick={restart}>この単元を最初からやり直す</button>
  </div>
}
