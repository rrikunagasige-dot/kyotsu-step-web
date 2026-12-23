import { countingHeading, countingSentence } from '../../data/mathPractice/countingReading'
import { cloneElement, createContext, useContext, Fragment, type ReactElement, useLayoutEffect, useRef, useMemo, useState, type ReactNode } from 'react'
import { CountingEquation, CountingText, DivisorNotes } from './CountingEquation'
import * as historic from '../../data/mathPractice/countingStepsV3'
import * as latest from '../../data/mathPractice/countingSteps'
import * as pilot from '../../data/mathPractice/countingStepsV7'
import * as sixth from '../../data/mathPractice/countingStepsV6'
import { workbookPage, type CountingLead, type WorkedExample } from '../../data/mathPractice/countingStepsV6'
import { CountingRule } from './CountingRule'
import { X } from 'lucide-react'
import { InlineMath } from 'react-katex'
import { MathPracticeContentRenderer, MathPracticeInlineText } from './MathPracticeRichText'
import { MathPracticeFigure } from './MathPracticeFigure'
import { QuadraticPracticeFigure } from './QuadraticPracticeFigure'
import { CountingPracticeFigure } from './CountingPracticeFigure'
import { CountingResearchFigure } from './CountingResearchFigure'
import { CountingSumProductFigure } from './CountingSumProductFigure'
import { CountingSumProductStepBFigure } from './CountingSumProductStepBFigure'
import { CountingPermutationsFigure } from './CountingPermutationsFigure'
import { CountingPermutationsStepBFigure } from './CountingPermutationsStepBFigure'
import { CountingCircularRepeatedFigure } from './CountingCircularRepeatedFigure'
import { CountingCircularSolidsFigure } from './CountingCircularSolidsFigure'
import { CountingRepeatedAssignmentsFigure } from './CountingRepeatedAssignmentsFigure'
import { CountingCombinationsFigure } from './CountingCombinationsFigure'
import { CountingCombinationGroupsRoutesFigure } from './CountingCombinationGroupsRoutesFigure'
import { CountingCombinationStringsNecklacesFigure } from './CountingCombinationStringsNecklacesFigure'
import { CountingRepeatedCombinationsFigure } from './CountingRepeatedCombinationsFigure'
import { CountingCrossTopicReviewFigure } from './CountingCrossTopicReviewFigure'
import { hasPracticeMathAxis, practiceAxisOutsideLines, PracticeMathAxis } from './PracticeMathAxis'
import type { LearningSession } from '../../domain/attempts'
import { isLearningAnswerResolved } from '../../domain/learning'
import type { ContentBlock, LearningBlank, Question } from '../../domain/questionSchema'
import { useI18n } from '../../i18n/runtime'
import { mathPracticeFigureState } from '../../data/mathPractice/figures'
import { countingPracticeProgress } from '../../data/mathPractice/countingPracticePresentation'
import { countingReviewNumber } from '../../data/mathPractice/countingReviewIdentity'
import { usesRevisedFunctionLayout } from '../../data/mathPractice/functionsBatchDRevision'
import { RaisedButton } from '../ui/Primitives'
import {
  isQuadraticPracticeQuestion,
  mathPracticeDependencyTargets,
  mathPracticeExternalDependencies,
  mathPracticeResultItems,
  mathPracticeTargetForBlank,
  mathPracticeTargetsForQuestion,
  mathPracticeUsesSubproblemCompression,
  type MathPracticeTarget,
} from '../../data/mathPractice/presentation'

function optionContent(question: Question, blankId: string, optionIds: string[]) {
  const blank = question.learning.blanks[blankId]
  return blank.options.filter((option) => optionIds.includes(option.id)).flatMap((option) => option.content)
}

function correctContent(question: Question, blankId: string) {
  const blank = question.learning.blanks[blankId]
  return optionContent(question, blankId, blank.correctOptionIds)
}

function digitGroupsLabel(content: readonly ContentBlock[], group: (digits: string) => string) {
  return content.flatMap((block) => block.type === 'text' ? block.text.split('・') : [])
    .map((digits) => group([...digits].join('、')))
    .join('。')
}

// Each Japanese revision-4 prompt and its blank form one sentence.
const revisedSentences: Record<string, string> = {
  '16-derive-1-multiples-eleven': '500以上で最も小さい11の倍数は、11の□倍です。',
  '20-triple-correction': '42は2、3、7のどの倍数にも入ります。三つの個数を足してから、二つずつの重なりを引くと、42を数えた回数は合計で□です。',
  '21-triple-equation': '三都市すべてを訪れた人数を t 人とすると、少なくとも一都市を訪れた人数を表す式は□です。',
  '21-derive-1-triple-people': '左辺に t だけを残します。右辺の続きを選びましょう。　t＝68−120□',
  '24-derive-1-three-total': '大の目が2のとき、三つの目の和が7になる中と小の目の組は□通りです。',
  '25-derive-1-sum-five-six': '大と小の目の和が6になる出方は□通りです。',
  '25-derive-1-sum-at-most': '大と小の目の和が5になる出方は□通りです。',
  '27-derive-1-book-pairs': '数学の参考書を1冊選ぶごとに、英語の参考書は□冊から選べます。',
  '28-derive-1-count-one': '素因数 p の指数を0から a まで選べるとき、指数の選び方は□通りです。',
  '29-derive-1-even-product': '十の位と一の位の積が奇数になる2桁の自然数は、式で表すと□個です。',
  '30-derive-1-odd-sum-total': '大中小のさいころで奇数の目が一つだけ出る場合は、式で表すと□通りです。',
  '31-derive-1-position-total': '二つの経路が同じ場所に着くような終点は□か所です。',
  '34-amount-unit': 'ここでは手持ちの硬貨の枚数は気にせずに考えます。100円硬貨1枚で払う場合と50円硬貨2枚で払う場合は、支払った金額で数えると□です。',
  '35-derive-1-payment-combinations': '250円を払うのに100円硬貨を1枚使うと、50円硬貨は最大で□枚使えます。',
  '42-threshold-prefix': '4300より大きい数を作ります。千の位が4なら、百の位に置ける数字をすべて挙げると□です。',
  '43-derive-1-adult-block': '大人5人の列を1枚の札で表します。この札と子どもを合わせた数は、式で表すと□です。',
  '46-first-letter-block': '辞書順で140番目の列を探します。Aで始まる列の個数と、それを除いた後の順位を順に答えると、□です。',
  '46-second-letter-block': 'Bで始まる列のうち、20番目の列の最初の2文字は□です。',
  '46-lex-row': '辞書順で140番目の列は□です。',
  '47-anchor-color': '回転で重なる塗り方を何度も数えないように、まず□ことにします。',
  '57-necklace-reversal': '基準の色を同じ位置にそろえて首飾りを裏返すと、残り6色の時計回りの順序は□。',
  '59-prism-flip-coupling': '三角形の底面の対称軸に平行な軸を、立体の中心に通します。この軸のまわりに半回転させ、同じ位置から見下ろすと、□。',
  '60-derive-1-up-to-three': '0、1、2、3を繰り返し使って作れる2桁の自然数は、式で表すと□個です。',
  '63-exactly-two-empty': 'どの組にも人が入る分け方を求めるため、いったん空の組がある場合を調べます。空の組がちょうど二つある分け方は□通りです。',
  '64-order-equivalence': 'A、B、Cの順に選ぶ場合と、C、B、Aの順に選ぶ場合を、組合せでは□。',
  '68-letters-identical': 'bのカードどうしだけを入れ替えた場合は、□。',
  '71-odd-sum-types': '選んだ3個の和が奇数になるのは□です。',
  '73-derive-1-via-both-total': 'RからSまでの最短経路は□通りです。',
  '75-strict-order': '異なる4個の数字を選ぶと、a＞b＞c＞d を満たす並びは□通りです。',
  '77-center-gap': '裏返しても同じ並びになるようにするとき、白玉の真向かいにある隙間4に赤玉を□。',
  '79-vote-model': '8票を丸で表し、仕切りで候補者3人の得票に分けます。必要な数は□です。',
  '81-strict-order-unique': '異なる3種類の目を決めると、出た順に a＜b＜c となる出方は□通りです。',
  'R2-derive-1-answer': '全体から除く番号の個数は、式で表すと□個です。',
  'R4-derive-1-answer': '隣り合うAさんとBさんを一組にまとめると、組の中の並びは□通りです。',
}

const countingFigures = [
  [27, CountingSumProductFigure],
  [35, CountingSumProductStepBFigure],
  [41, CountingPermutationsFigure],
  [46, CountingPermutationsStepBFigure],
  [53, CountingCircularRepeatedFigure],
  [59, CountingCircularSolidsFigure],
  [63, CountingRepeatedAssignmentsFigure],
  [69, CountingCombinationsFigure],
  [73, CountingCombinationGroupsRoutesFigure],
  [77, CountingCombinationStringsNecklacesFigure],
  [81, CountingRepeatedCombinationsFigure],
] as const

function QuadraticDerivationRow({ blank, control, latex }: {
  blank: LearningBlank
  control?: ReactNode
  latex?: string
}) {
  const expression = blank.derivation?.expression
  if (!expression && !control) return null
  const [prefix, suffix] = expression ?? []
  if (!expression) {
    return <div className="math-practice-reading-line math-practice-derivation-prompt">
      <span><MathPracticeInlineText value={blank.prompt} /></span>
      {control}
    </div>
  }
  return <div className="math-practice-derivation-equation">
    {latex === undefined ? <>
      {prefix && <InlineMath math={prefix} />}
      {control}
      {suffix && <InlineMath math={suffix} />}
    </> : <InlineMath math={[prefix, latex, suffix].filter(Boolean).join(' ')} />}
  </div>
}

function DerivationLines({ lines }: { lines?: string[] }) {
  return lines?.map((line, index) =>
    <p key={index}><MathPracticeInlineText value={line} /></p>,
  )
}

// The rule must not give away the operation the learner is choosing.
const ruleAfterChoice: Record<string, string> = {
  '37.2': 'derive-1-word-total',
  '39.1': 'derive-1-driver-all',
  '40.1': 'derive-1-six-digit-total',
  '51.1': 'derive-1-fixed-length-total',
  '55.2': 'derive-1-alternating-circle-total',
  '62.1': 'derive-1-rooms-allowed-empty',
  '63.1': 'derive-1-three-rooms-total',
  '66.1': 'derive-1-heptagon-triangles',
  '75.1': 'derive-1-strict-total',
  '29.1': 'derive-1-even-product',
}

// Keep a complete formula together where it fits. In longer chains the next
// equality can begin on the following line, including on narrow screens.
function DivisorTable() {
  return <table className="workbook-divisors"><caption>40の正の約数</caption>
    <thead><tr><th>因子</th>{[0,1,2,3].map(i => <th scope="col" key={i}>2<sup>{i}</sup></th>)}</tr></thead>
    <tbody>{[0,1].map(j => <tr key={j}>
      <th scope="row">5<sup>{j}</sup></th>
      {[1,2,4,8].map(x => <td key={x}>{x * 5 ** j}</td>)}
    </tr>)}</tbody>
  </table>
}

// Use the same inline numeral rules as the Japanese practice page.
export function DivisorResult({ index }: { index: number }) {
  return <SixthWorkbook.Provider value={true}><DivisorSolution index={index} /></SixthWorkbook.Provider>
}

export function DivisorSolution({ index }: { index: number }) {
  const page = sixth.workbookPage(28, index, 'ja')
  if (!page) return null
  const lines = page.body.split('\n')
  const groups: string[][] = []
  for (const line of lines.slice(1,-1)) {
    const expression = line.slice(1,-1)
    if (!groups.length || expression.indexOf('=') > 0) groups.push([])
    groups[groups.length - 1].push(expression)
  }
  // P, Q and R appear again when their numerical values are substituted.
  const leftSides = groups.map(group => group[0].split('=')[0])
  const introductions = leftSides.map((lhs, i) => leftSides.indexOf(lhs) === i ? page.at?.[lhs] : undefined)
  return <div className="divisor-solution">
    <p className="reading-paragraph"><CountingPassage value={lines[0]} /></p>

    {groups.map((group, i) => <Fragment key={i}>
      {page.tableText && group[0].startsWith('S(N)=') && <>
        <p className="reading-paragraph"><CountingPassage value={page.tableText} /></p>
        <DivisorTable />
      </>}
      {introductions[i] &&
        <p className="reading-paragraph"><CountingPassage value={introductions[i]} /></p>}
      <div className="counting-numbered">
        <span className="counting-formula-no">{String.fromCodePoint(0x2460 + i)}</span>
        <div className="divisor-chain">
          {group.map((expression, j) => {
            const eq = expression.indexOf('=')
            const lhs = eq > 0 ? expression.slice(0, eq) : ''
            const rhs = expression.slice(eq+1).replace(/^\\quad\{\}/, '')
            // Keep each pair of parentheses intact on narrow screens.
            const factors = rhs.split(/(?<=\))(?=\()/)
            return <div className="divisor-line" key={j}>
              <span>{lhs && <CountingText value={'$'+lhs+'$'} />}</span>
              <span>{eq >= 0 && '='}</span>
              <span>{factors.map((part, k) => <CountingText key={k}
                value={'$'+(k ? '\\times ' : '')+part+'$'} />)}</span>
            </div>
          })}
        </div>
      </div>
    </Fragment>)}
    <p className="reading-paragraph"><CountingPassage value={lines[lines.length-1]} /></p>
  </div>
}

// Quantities in prose share the Japanese baseline. Leave the common renderer
// and its interpretation of operators, subscripts and algebra unchanged.
function WorkbookText({ value }: { value: string }) {
  if (/^\$\d+(?:\.\d+)?\$$/.test(value)) return <>{value.slice(1,-1)}</>
  if (value.startsWith('$')) return <CountingText value={value} />
  return <>{value.split(/((?<=^|[\s、。・「（：\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])\d+(?:\.\d+)?(?=$|[\s、。・」）：\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]))/u)
    .map((piece, i) => i % 2 || !piece ? piece : <CountingText key={i} value={piece} />)}</>
}

function CountingPassage({ value }: { value: string }) {
  const sixth = useContext(SixthWorkbook)
  const Text = sixth ? WorkbookText : CountingText
  const normalized = sixth ? value.replace(/^[₀-₉]C[₀-₉](?:−[₀-₉]C[₀-₉])*$/g, z =>
    '$'+z.replace(/([₀-₉])C([₀-₉])/g, (_,a:string,b:string) =>
      '{}_{'+a.normalize('NFKC')+'}\\mathrm C_{'+b.normalize('NFKC')+'}').replaceAll('−','-')+'$') : value
  const source = normalized.replace(/[«»]/g, '$').replaceAll('n(n＋1)/2', '$\\frac{n(n+1)}{2}$')
  return <span style={{ overflowWrap: 'anywhere' }}>
    {source.split(/(\$[^$]+\$|[a-zA-Z0-9⁰¹²³⁴⁵⁶⁷⁸⁹＋−＝×÷≦≧≤≥⌊⌋(),!/.]{15,})/g).map((part, i) =>
      i % 2 === 0 || part.startsWith('$')
        ? <Text key={i} value={part} />
        : <span key={i}>{part.split(/(?=＝|≦|≧|≤|≥)/).map((term, j) => <span key={j}>
            {j > 0 && <wbr />}
            <Text value={term} />
          </span>)}</span>,
    )}
  </span>
}

// Put each calculation on a separate line under its premise.
function workingLines(value: string) {
  // Put the substitution on its own line, retaining the unit and the control beside it.
  return value.split('\n').flatMap(line => {
    const match = /^(.+?(?:は|と|なら|ので|から|に|、|。))\s*(\$[^$]*=[^$]*\$\s*□.*)$/.exec(line)
    return match && !match[1].includes('□') ? [match[1], match[2]] : [line]
  })
}

function isWorkingLine(line: string) {
  const expression = /[=＝<>≤≥≦≧]|\\(?:le|ge|lt|gt|approx)\b/.test(line)
  if (!expression && !/\$\s*□\s*\$/.test(line)) return false
  const prose = line.replace(/\$[^$]+\$/g, '').replace(/[\s□]/g, '')
  if (/^(?:通り|個|本|人|か所|枚|組|回|倍|円|点|冊|世帯|台|つ)?(?:です)?。?$/.test(prose)) return true
  return /^小問\d+[^$]*\$[^$]+\$\s*$/.test(line)
    || /^[^$。]{1,18}\s*\$=/.test(line)
}

function workingCount(value: string) {
  return workingLines(value).filter(isWorkingLine).length
}

function WorkingLines({ value, render }: {
  value: string; render: (line: string, linked: boolean) => ReactNode
}) {
  const lines = workingLines(value)
  return <>{lines.map((line, i) => <Fragment key={i}>
    <span className={isWorkingLine(line) ? 'workbook-equation' : 'workbook-line'}>
    {render(line, lines.slice(0, i).some(part => part.includes('□')))}
    </span>
  </Fragment>)}</>
}

function WorkingReason({ value }: { value: string }) {
  return useContext(SixthWorkbook)
    ? <WorkingLines value={value} render={line => <CountingPassage value={line} />} />
    : <CountingPassage value={value} />
}

// Both sides of an inequality share the same edit and the same option group.
function WorkbookSentence({ value, label, children, singleLine }: {
  singleLine?: boolean
  value: string
  label: string
  children: React.ReactElement<React.ButtonHTMLAttributes<HTMLButtonElement> & { 'data-testid'?: string }>
}) {
  const sixth = useContext(SixthWorkbook)
  if (sixth && !singleLine && (value.includes('\n') || workingCount(value))) {
    return <WorkingLines value={value} render={(line, linked) => line.includes('□')
      ? <WorkbookSentence singleLine value={line} label={linked ? label + ' (2)' : label}>
          {linked ? cloneElement(children, { 'data-testid': 'linked-blank' }) : children}
        </WorkbookSentence>
      : <CountingPassage value={line} />} />
  }
  if (sixth && /\$[^$\n]*\{□\}[^$\n]*\$$/.test(value)) {
    return <PositionedBlank value={value} control={cloneElement(children, { 'aria-label': label })} />
  }
  const power = /^(.*)\n([23])\^□$/.exec(value)
  if (power) return <>
    <CountingPassage value={power[1]} /><br />
    <CountingText value={power[2]} />
    <sup className="counting-power">{cloneElement(children, { 'aria-label': label })}</sup>
  </>
  const normalized = value.split('$').map((part, i) => i % 2 ? part : part
    .replace(/([CP])\(□,([0-9]+)\)/g, (_, c, a) => '□$\\mathrm{'+c+'}_{'+a+'}$')
    .replace(/([CP])\(([0-9n+]+),□\)/g, (_, c, a) => '$ {}_{'+a+'}\\mathrm{'+c+'}$□')
  ).join('$').replace(/\$\$/g, '$ $')
  return <>{normalized.split('□').map((part, i) => <span key={i}>
    {i > 0 && cloneElement(children, {
      'aria-label': label,
      ...(i > 1 ? { 'data-testid': 'linked-blank', 'aria-label': label + ' (2)' } : {}),
    })}
    <CountingPassage value={part} />
  </span>)}</>
}

// Run when the choices open, leaving the student's scroll position alone on later renders.
function revealWorkbookChoices(group: HTMLDivElement | null) {
  if (!group) return
  const prompt = group.closest('[data-workbook]')?.querySelector('.counting-sentence')
  const first = group.querySelector('button')
  if (!prompt || !first) return
  const promptRect = prompt.getBoundingClientRect()
  if (!promptRect.height) return
  const top = promptRect.top
  const header = document.querySelector('.top-header')?.getBoundingClientRect().bottom ?? 0
  const padding = 12
  const start = Math.max(0, header) + padding
  const bottom = window.innerHeight - padding
  const end = group.getBoundingClientRect().bottom
  const target = end - top <= bottom - start ? end : first.getBoundingClientRect().bottom
  // In a short viewport keep the question and at least the first option together.
  const delta = top < start ? top - start : Math.min(top - start, Math.max(0, target - bottom))
  if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'instant' })
}

// Only a tab-local cursor is persisted. The scoring session remains authoritative.
const SixthWorkbook = createContext(false)
const resumeKey = (import.meta.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store') + ':counting:ja:6:cursor'

type Cursor = {
  step: number
  last: number
  counts: number[]
  open: boolean
  hint: boolean
}
type CursorControl = { cursor: Cursor; save: (cursor: Cursor) => void }

function emptyCursor(step = 0): Cursor {
  return { step, last: -1, counts: [], open: false, hint: false }
}

function retry(cursor: Cursor, choice: number): Cursor {
  const counts = cursor.counts.slice()
  while (counts.length <= choice) counts.push(0)
  counts[choice] = Math.min(2, counts[choice] + 1)
  return { ...cursor, last: choice, counts, open: true, hint: false }
}

// A content/version change must invalidate the cursor without storing any text.
function fingerprint(value: unknown) {
  const input = JSON.stringify(value)
  let a = 2166136261, b = 5381
  for (let i = 0; i < input.length; i++) {
    a = Math.imul(a ^ input.charCodeAt(i), 16777619)
    b = Math.imul(b, 33) ^ input.charCodeAt(i)
  }
  return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36)
}

function resumeScope(question: Question, session: LearningSession) {
  const id = session.activeBlankId
  if (!id || session.completedAt != null || question.questionId !== session.questionId ||
      question.revision !== session.questionRevision || ![6, 7].includes(question.revision)) return
  const progress = countingPracticeProgress(session)
  const blank = question.learning.blanks[id]
  if (!progress || !blank || progress.blankIds.at(-1) !== id || isLearningAnswerResolved(session.answers[id])) return
  const row = (question.revision === 7 ? pilot : sixth).workbookBlank(sixth.countingKey(progress.problemNo) + '-' + id.slice(question.questionId.length + 1), 'ja')
  if (!row) return
  const key = fingerprint([session.sessionId, session.startedAt, session.variant, session.questionRevision,
    'ja', session.questionId, progress.index, id, question.stem, blank.prompt, blank.options, row])
  const storageKey = question.revision === 7
    ? resumeKey.replace(':6:cursor', ':7:cursor:') + session.sessionId : resumeKey
  return { key, id, row, options: blank.options, storageKey }
}

type ResumeScope = ReturnType<typeof resumeScope>

function restoreCursor(scope: ResumeScope, session: LearningSession): Cursor {
  if (!scope) return emptyCursor()
  const { key, row, id } = scope
  const answer = session.answers[id]
  // A recorded attempt proves all the ungraded lead-ins were completed.
  const part = pilot.splitAnswer(session, id)
  const fallback = emptyCursor(answer ? row.leads.length : part?.prior ? part.next : 0)
  if (answer) {
    // On storage failure the score record proves only the first and last
    // selections. Never open a follow-up based on total attempts alone.
    for (const selected of [answer.firstSelectedOptionIds[0], answer.lastSelectedOptionIds?.[0]]) {
      const index = scope.options.findIndex(option => option.id === selected)
      if (index < 0 || index === row.correct) continue
      while (fallback.counts.length <= index) fallback.counts.push(0)
      fallback.last = index
      fallback.counts[index] = 1
    }
  }
  try {
    // Existing tabs may predate the per-session checkpoint.
    const raw = (session.questionRevision === 7 ? session.countingCheckpoint : undefined)
      ?? sessionStorage.getItem(scope.storageKey)
    if (!raw) return fallback
    const { cursor, check } = JSON.parse(raw) as { cursor: Cursor; check: string }
    if (check !== fingerprint([key, cursor])) return fallback
    const { step, counts, last, open, hint } = cursor
    const grade = step === row.leads.length
    if (part && (part.prior ? step !== part.next : step > part.start)) return fallback
    const prompt = grade ? row : row.leads[step]
    if (!Number.isInteger(step) || !prompt || (answer && !grade) ||
        typeof open !== 'boolean' || typeof hint !== 'boolean' ||
        !Array.isArray(counts) || counts.length > prompt.options.length ||
        counts.some(n => !Number.isInteger(n) || n < 0 || n > 2) || counts[prompt.correct] ||
        !Number.isInteger(last) || (last === -1 ? counts.length !== 0 : !counts[last]) ||
        (hint && (!answer || countingReviewNumber(session.questionId) === null))) return fallback
    if (grade) {
      if (!answer && last !== -1) return fallback
      if (answer) {
        const selected = answer.lastSelectedOptionIds ?? answer.firstSelectedOptionIds
        if (selected[0] !== scope.options[last]?.id ||
            fallback.counts.some((n, i) => n && !counts[i]) ||
            counts.reduce((sum, n) => sum + n, 0) > (answer.attemptCount ?? 1)) return fallback
      }
    }
    return cursor
  } catch {
    return fallback
  }
}

function storeCursor(scope: ResumeScope, cursor?: Cursor) {
  if (!scope) return
  try {
    if (cursor && (cursor.open || cursor.step || cursor.last !== -1)) {
      sessionStorage.setItem(scope.storageKey, JSON.stringify({ cursor, check: fingerprint([scope.key, cursor]) }))
    } else {
      sessionStorage.removeItem(scope.storageKey)
    }
  } catch {
    // Never block a selection or retain a stale checkpoint after a failed write.
    try { sessionStorage.removeItem(scope.storageKey) } catch { /* Storage denied. */ }
  }
}

function CountingLeadIn({ id, steps, resume, attempted, beforeLead, context, readLabel, children, authoredContext, onSign }: {
  authoredContext?: boolean
  onSign?: (choice: number, step: number) => void
  id: string
  steps: (Omit<CountingLead,'first'|'again'> & { first?: string; again?: string; more?: string[] })[] | undefined
  readLabel?: (s: string) => string
  context?: (done: number) => ReactNode
  resume?: CursorControl
  attempted: boolean
  beforeLead?: ReactNode
  children: ReactNode
}) {
  const separateRetries = useContext(SixthWorkbook)
  const { text } = useI18n(separateRetries ? 'ja' : undefined)
  const divisorLead = separateRetries && context && id.startsWith('28-')
  const [local, setLocal] = useState(() => emptyCursor())
  const { cursor, save } = resume ?? { cursor: local, save: setLocal }
  const { step: index, open: expanded, last: choice } = cursor
  const wrong = { choice, attempts: cursor.counts[separateRetries ? choice : 0] ?? 0 }
  const root = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef(false)
  useLayoutEffect(() => {
    if (!pendingFocus.current) return
    pendingFocus.current = false
    const next = root.current?.querySelector<HTMLElement>('[data-testid="lead-toggle"], .reading-inline-blank')
    next?.focus({ preventScroll: true })
    next?.scrollIntoView({ block: 'center' })
  }, [index])
  useLayoutEffect(() => {
    if (!expanded) return
    const option = root.current?.querySelector<HTMLButtonElement>('[data-testid="lead-choice-0"]')
    option?.focus({ preventScroll: true })
    option?.scrollIntoView({ block: 'nearest' })
  }, [expanded])
  useLayoutEffect(() => {
    if (!wrong.attempts) return
    root.current?.querySelector('[role="status"]')?.scrollIntoView({ block: 'nearest' })
  }, [wrong.attempts, wrong.choice])
  if (!steps?.length) return context ? <>{context(0)}{children}</> : children
  const choiceLabel = (i: number) => authoredContext && /^R[1-7]-/.test(id) ? 'ABC'[i] : i + 1
  const done = attempted ? steps.length : index
  const step = steps[done]
  const slot = step?.question.indexOf('□') ?? -1
  const reply = step?.replies?.[wrong.choice] || step?.first || ''
  const followUp = step?.more?.[wrong.choice] || (step?.again === reply ? step?.first : step?.again)
  const control = <button type="button" className="reading-choice-option" data-testid="lead-toggle"
    aria-expanded={expanded} aria-controls={'lead-options-' + id}
    aria-describedby={slot < 0 ? 'lead-question-' + id : undefined}
    aria-label={slot < 0 ? undefined : step.question.replace(/[«»]/g, '').replace('□', text('【選択】', '【选择】'))}
    style={slot < 0 ? undefined : {
      display: 'inline-flex', minWidth: 44, minHeight: 44, padding: '.2rem .6rem',
      marginInline: '.2rem', verticalAlign: 'middle', justifyContent: 'center',
      color: 'var(--color-primary)', borderColor: 'currentColor',
    }}
    onClick={() => save({ ...cursor, open: !expanded })}>
    {slot < 0 && <span aria-hidden="true">{expanded ? '−' : '＋'}</span>}
    <strong>{slot >= 0 ? text('選択', '选择')
      : expanded ? text('選択肢を閉じる', '收起选项') : text('選択肢を開く', '展开选项')}</strong>
  </button>
  return <div ref={root} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '0.65rem', minWidth: 0 }}>
    {step && beforeLead}
    <div aria-live="polite" aria-relevant="additions">
      {!authoredContext && steps.slice(separateRetries ? Math.max(0, done - 1) : 0, done).map((it, i) => <p key={i} className="reading-paragraph" data-testid="counting-reason">
        <WorkingReason value={it.why} />
      </p>)}
    </div>
    {context?.(done)}
    {step ? <div className="reading-inline-choice-panel" data-testid="counting-lead" data-for={id} data-step={done} key={done}
      style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
      {!separateRetries && <small>{text('考えてみよう · 採点外', '想一想 · 不计分')}{'\u3000'}{done + 1} / {steps.length}</small>}
      <p id={'lead-question-' + id} className="reading-paragraph counting-sentence" tabIndex={-1} data-lead-question="true">
        {context ? <WorkbookSentence value={divisorLead
          ? step.question.replace(/。(\$D\(\d+\)=\$)/, '。\n$1') : authoredContext ? step.question.replace(/\n□$/, ' □') : step.question}
          label={readLabel?.(step.question.replaceAll('□', text('【選択】','【选择】'))) ?? step.question}>{control}</WorkbookSentence>
          : slot < 0 ? <CountingPassage value={step.question} /> : <>
          <CountingPassage value={step.question.slice(0, slot)} />{control}<CountingPassage value={step.question.slice(slot + 1)} />
        </>}
      </p>
      {slot < 0 && control}
      <div id={'lead-options-' + id} hidden={!expanded}>
        {expanded && <>
          <div role="status" aria-atomic="true">
            {wrong.attempts > 0 && <div className="reading-choice-hint" style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
              <strong>{text('もう一度', '再想一想')}</strong>
              <span data-testid="lead-first-hint"><CountingPassage value={reply} /></span>
              {wrong.attempts > 1 && followUp && followUp !== reply && <p><CountingPassage value={followUp} /></p>}
            </div>}
          </div>
          <div ref={separateRetries ? revealWorkbookChoices : undefined} role="group" aria-label={readLabel?.(step.question.replaceAll('□', text('空欄', '空格'))) ?? step.question.replace(/[«»]/g, '').replace('□', text('空欄', '空格'))} className="reading-choice-options reading-choice-options--math-wide">
            {step.options.map((label, i) => <button key={i} type="button" data-testid={'lead-choice-'+i}
              aria-label={separateRetries
                ? (wrong.choice === i ? '直前の選択、不正解。' : '') + '選択肢' + choiceLabel(i) + '。' + workbookLabel(label)
                : divisorLead ? readLabel?.(label) : undefined}
              className={'reading-choice-option' + (wrong.choice === i ? ' reading-choice-option--wrong' : '')}
              onClick={event => {
                if (event.detail > 1) return
                onSign?.(i, index)
                if (i !== step.correct) {
                  save(separateRetries ? retry(cursor, i)
                    : { ...cursor, last: i, counts: [wrong.attempts + 1] })
                  return
                }
                pendingFocus.current = true
                save(emptyCursor(index + 1))
              }}>
              {wrong.choice === i && <small style={{ gridColumn: '1 / -1' }}>
                {text('直前の選択 ×', '上次选择 ×')}
              </small>}
              <span>{choiceLabel(i)}</span>
              <div className="math-practice-choice-content" style={{ minWidth: 0, overflowX: 'auto' }}><CountingPassage value={label} /></div>
            </button>)}
          </div>
        </>}
      </div>
    </div> : children}
  </div>
}
type FlowProps = {
  question: Question
  session: LearningSession
  onCountingCheckpoint?: (session: LearningSession, checkpoint?: string) => void
  onCountingSign?: (choice: number, step: number) => void
  onSelect: (blankId: string, optionId: string) => void
  onAdvanceSubproblem: () => void
  onOpenHint: (blankId: string) => void
}

export function MathPracticeReadingFlow(props: FlowProps) {
  const { question, session } = props
  const v6 = [6, 7].includes(session.questionRevision) && question.revision === session.questionRevision && !!countingPracticeProgress(session)
  const scope = useMemo(() => v6 ? resumeScope(question, session) : undefined, [v6, question, session])
  return <SixthWorkbook.Provider value={v6}>
    <ReadingFlow key={scope?.key} {...props} scope={scope} />
  </SixthWorkbook.Provider>
}

function ReadingFlow({ question, session, onCountingCheckpoint, onCountingSign, onSelect, onAdvanceSubproblem, onOpenHint, scope }: FlowProps & { scope: ResumeScope }) {
  const v6 = useContext(SixthWorkbook)
  const { language, text } = useI18n(v6 ? 'ja' : undefined)
  const [cursor, save] = useState(() => restoreCursor(scope, session))
  useLayoutEffect(() => {
    storeCursor(scope, cursor)
    if (!scope || session.questionRevision !== 7 || !onCountingCheckpoint) return
    const checkpoint = cursor.open || cursor.step || cursor.last !== -1
      ? JSON.stringify({ cursor, check: fingerprint([scope.key, cursor]) })
      : undefined
    onCountingCheckpoint(session, checkpoint)
  }, [scope, cursor, onCountingCheckpoint, session])
  const [openBlankId, setOpenBlankId] = useState<string | null>(null)
  const [expandedDependencyId, setExpandedDependencyId] = useState<string | null>(null)
  const [openReviewHintId, setOpenReviewHintId] = useState<string | null>(null)
  const [review, setReview] = useState<{ sessionId: string; target: MathPracticeTarget } | null>(null)
  const interactive = useMemo(() => new Set(question.learning.variants[session.variant]), [question.learning.variants, session.variant])
  const counting = countingPracticeProgress(session)
  const countingReviewNo = countingReviewNumber(question.questionId)
  const isCountingReview = countingReviewNo !== null
  const CountingFigure = counting && counting.problemNo >= 22
    ? countingFigures.find(([last]) => counting.problemNo <= last)?.[1]
    : undefined

  const isQuadraticPractice = isQuadraticPracticeQuestion(question.questionId)
  const usesDerivationLayout = isQuadraticPractice || usesRevisedFunctionLayout(question.questionId)
  const firstUnresolvedIndex = isQuadraticPractice && session.completedAt ? -1 : question.learning.solutionFlow.findIndex((block) =>
    block.type === 'blank' &&
    interactive.has(block.blankId) &&
    !isLearningAnswerResolved(session.answers[block.blankId]),
  )
  const visibleThrough = firstUnresolvedIndex === -1
    ? question.learning.solutionFlow.length - 1
    : firstUnresolvedIndex

  const unresolvedBlankId = firstUnresolvedIndex >= 0 && question.learning.solutionFlow[firstUnresolvedIndex]?.type === 'blank'
    ? question.learning.solutionFlow[firstUnresolvedIndex].blankId
    : null
  const targets = mathPracticeTargetsForQuestion(question.questionId)
  const reviewTarget = review?.sessionId === session.sessionId ? review.target : null
  const currentTarget = reviewTarget ?? mathPracticeTargetForBlank(
    question.questionId,
    unresolvedBlankId ?? targets.at(-1)?.blankIds.at(-1),
  )
  const usesSubproblemCompression = mathPracticeUsesSubproblemCompression(question.questionId)

  const resolvedLocalBlankIds = useMemo(() => {
    const prefix = `${question.questionId}-`
    const visible = counting ? new Set(counting.blankIds) : null
    return new Set(
      question.learning.solutionFlow.slice(0, isQuadraticPractice ? visibleThrough + 1 : undefined).flatMap((block) => {
        if (block.type !== 'blank' || (visible && !visible.has(block.blankId)) || !isLearningAnswerResolved(session.answers[block.blankId])) return []
        return [block.blankId.startsWith(prefix) ? block.blankId.slice(prefix.length) : block.blankId]
      }),
    )
  }, [counting, isQuadraticPractice, question.questionId, question.learning.solutionFlow, session.answers, visibleThrough])

  const figureId = currentTarget
    ? mathPracticeFigureState(question.questionId, currentTarget.id, resolvedLocalBlankIds)
    : null

  const targetIdForFlowIndex = (index: number) => {
    const block = question.learning.solutionFlow[index]
    if (!block) return null
    if (block.type === 'blank') return mathPracticeTargetForBlank(question.questionId, block.blankId)?.id ?? null
    const previous = question.learning.solutionFlow[index - 1]
    if (isQuadraticPractice && previous?.type === 'blank') {
      return mathPracticeTargetForBlank(question.questionId, previous.blankId)?.id ?? null
    }

    for (let cursor = index + 1; cursor < question.learning.solutionFlow.length; cursor += 1) {
      const next = question.learning.solutionFlow[cursor]
      if (next.type !== 'blank') continue
      const target = mathPracticeTargetForBlank(question.questionId, next.blankId)
      if (target) return target.id
    }

    for (let cursor = index - 1; cursor >= 0; cursor -= 1) {
      const previous = question.learning.solutionFlow[cursor]
      if (previous.type !== 'blank') continue
      const target = mathPracticeTargetForBlank(question.questionId, previous.blankId)
      if (target) return target.id
    }
    return null
  }

  const flowEntries = question.learning.solutionFlow.map((block, index) => ({ block, index }))
  const renderedEntries = counting
    ? flowEntries.filter(({ block }) => block.type === 'blank' && counting.blankIds.includes(block.blankId))
      .sort((a,b) => a.block.type === 'blank' && b.block.type === 'blank' ? counting.blankIds.indexOf(a.block.blankId) - counting.blankIds.indexOf(b.block.blankId) : 0)
    : usesSubproblemCompression && currentTarget
    ? flowEntries.filter(({ index }) =>
        targetIdForFlowIndex(index) === currentTarget.id &&
        index <= visibleThrough,
      )
    : flowEntries.filter(({ index }) => index <= visibleThrough)

  const revised = counting && session.questionRevision >= 2
  const book = v6 ? sixth : latest
  const originalPage: ReturnType<typeof workbookPage> = counting && (v6 || session.questionRevision === 5)
    ? book.workbookPage(counting.problemNo, counting.index, language) : undefined
  const workbook = session.questionRevision === 7 && language === 'ja' && counting?.problemNo === 77 &&
    counting.index === 1 && originalPage?.worked
    ? { ...originalPage, worked: pilot.necklaceGaps(originalPage.worked) } : originalPage
  const current = !!counting && (v6 || [3,4,5].includes(session.questionRevision))
  const { countingKey, countingExpression, countingUnit, countingCopy, countingSolution, countingReading, countingLead, countingFeedback } =
    session.questionRevision >= 4 ? book : historic
  const updated = current && session.questionRevision >= 4
  const keepContext = updated && counting.problemNo !== 12
  // Use completed explanations, since the number of displayed equations can change after answering.
  const localId = (id: string) => id.slice(question.questionId.length + 1)
  const legacySheet = v6 && session.questionRevision === 6
  const currentStem = legacySheet && counting && question.stem.length > 2 ? question.stem[counting.index + 1] : undefined
  const currentLabel = currentStem?.type === 'text' ? currentStem.text.replace(/^[（(]\d+[）)]\s*/, '') : ''
  const finished = current && counting.blankIds.every(id => isLearningAnswerResolved(session.answers[id]))
  const solution = !workbook && finished && countingSolution(counting.problemNo, counting.index, language)
  const reading = !workbook && finished ? countingReading(counting.problemNo, counting.index, language) : undefined
  const copyFor = (id: string) => current ? countingCopy(counting.problemNo, localId(id), language) : undefined
  const figureReady = (id: string) => {
    if (!current) return resolvedLocalBlankIds.has(id)
    const wait: Record<string, string> = {
      'odd-sum-types': 'derive-1-odd-sum-total',
      'unnamed-swap': 'derive-1-unnamed-six-six',
      'eight-two-two-swap': 'derive-1-eight-two-two-total',
      'necklace-reversal': 'derive-1-necklace-total',
      'prism-flip-coupling': 'derive-1-prism-total',
      'threshold-tens': 'derive-1-under-123',
      'parity-last': 'derive-1-three-digit-evens',
    }
    return resolvedLocalBlankIds.has(wait[id] ?? id)
  }
  const atQuestion = current && !finished
  // A later lead can still ask about the same rule. Release it only once
  // the choice that justifies it has been confirmed, or on completion.
  const ruleChoice = current && !isCountingReview
    ? ruleAfterChoice[counting.problemNo + '.' + (counting.index + 1)] : undefined
  const postponeRule = atQuestion && !(
    (ruleChoice && resolvedLocalBlankIds.has(ruleChoice) && (!updated || ![29, 40].includes(counting.problemNo))) ||
    (counting.problemNo === 28 && resolvedLocalBlankIds.has(
      (updated ? ['count-one', 'count-two', 'count-three'] : ['derive-2-count-one', 'derive-1-count-two', 'derive-1-count-three'])[counting.index])) ||
    (counting.problemNo === 56 && resolvedLocalBlankIds.has('circle-duplicate-count')) ||
    (counting.problemNo === 58 && resolvedLocalBlankIds.has('cube-side-orbit')) ||
    (counting.problemNo === 12 && counting.index === 1) ||
    (counting.problemNo === 13 && counting.index < 2)
  )
  // The divisor exercises use a dedicated layout, but the same spoken math as the rest of v6.
  const useWorkbookLabel = workbook?.worked || (v6 && workbook && counting?.problemNo === 28)
  const accessible = (s: string) => !current ? s : useWorkbookLabel
    ? workbookLabel(question.revision === 7 ? s.replace(/\\text\{([^{}]*)\}/g, '$1') : s)
    : (workbook
    ? s.replace(/\\(cap|cup|subseteq|ge|le|overline)\b/g, (_, x: string) =>
        ({cap:text('共通部分','交集'),cup:text('和集合','并集'),subseteq:text('は次の集合の部分集合','是其子集'),
          ge:text('以上','大于等于'),le:text('以下','小于等于'),overline:text('補集合','补集')} as Record<string,string>)[x])
    : s)
    .replace(/\$?\{\}_\{([^}]+)\}\\mathrm\{([CP])\}_\{([^}]+)\}\$?/g, '$2($1,$3)')
    .replace(/([PC])\(([^,()]+),([^()]+)\)/g, (_, op, n, r) =>
      text(n+'個から'+r+'個'+(op==='C'?'選ぶ組合せ':'を順に並べる順列'), '从'+n+'个中选'+r+'个的'+(op==='C'?'组合':'排列')))
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, language === 'ja' ? '$2分の$1' : '$2分之$1')
    .replace(/[\\${}_]/g, '').replace(/\^/g, text('の累乗 ', '的幂 '))

  // During practice leave the next decision open. Completed attempts keep
  // their original rows, option labels, explanations and grades.
  const retainedRows: Record<string, string> = updated ? {
    '25-derive-1-product-at-least': text('下限の組は□。', '下限依次为□。'),
    '34-amount-unit': countingSentence('amount-unit', language)!,
    '36-permutation-variable': text('固定後は□通り。', '固定后有□种。'),
    '74-even-positions': text('Aの置き方は□通り。', 'A的放法有□种。'),
    '79-ballot-unit': text('結果を変えるのは□。', '使统计结果改变的是□。'),
  } : {}
  const shortRows: Record<string, string> = keepContext ? {
    ...retainedRows,
    '14-derive-1-union-count': text('二度数えた人は□人。', '重复计算的有□人。'),
    '14-derive-1-neither-count': text('少なくとも一問に正解したのは□人。', '至少答对一题的有□人。'),
    '15-derive-1-neither-count': text('取り除く和集合の要素は□個。', '要去掉的并集有□个元素。'),
    '15-derive-1-a-only-count': text('取り除く二つの部分は合わせて□個。', '去掉的两部分共有□个元素。'),
    '15-derive-1-a-count': text('共通部分は□個。', '交集有□个元素。'),
    '16-derive-1-multiples-eleven': text('区間内で最初の11の倍数は、11の□倍。', '区间内第一个11的倍数为11的□倍。'),
    '16-derive-1-multiples-both': text('区間内で最初の公倍数は、33の□倍。', '区间内第一个公倍数为33的□倍。'),
    '17-derive-1-math-only': text('両方に合格したのは□人。', '两科都及格的有□人。'),


    '19-derive-1-both-min': text('少なくとも一方を持つ人数は最大□人。', '至少带一种药的最多有□人。'),

    '20-derive-1-remaining-total': text('三つの条件を満たすものは□個。', '满足所有三个条件的有□个。'),
    '24-derive-1-three-total': text('大の目が2のときは□通り。', '大骰子掷出2时有□种情况。'),
    '25-derive-1-sum-five-six': text('和が6になるのは□通り。', '点数之和为6的有□种。'),
    '25-derive-1-sum-at-most': text('和が5になるのは□通り。', '点数之和为5的有□种。'),
    '26-derive-1-route-repeat': text('帰りは□路線から選びます。', '返程可从□条线路中选。'),
    '26-derive-1-route-distinct': text('候補から外すのは□路線。', '要排除□条线路。'),
    '27-derive-1-book-pairs': text('英語の本は□冊から選びます。', '英语书可以从□本中选。'),



    '29-derive-1-even-product': text('積が奇数になる個数は□個。', '乘积为奇数的有□个。'),
    '30-derive-1-distinct-rolls': text('小の目の候補は□通り。', '小骰子的点数有□种选择。'),
    '30-derive-1-repeated-rolls': text('全体と（1）の個数を結ぶ記号は□。', '总数与第（1）问结果之间的运算符号是□。'),
    '30-derive-1-odd-sum-total': text('奇数が一つだけの出方は□通り。', '恰有一个奇数的有□种。'),
    '34-derive-1-amount-one': text('0円を含めると□種類。', '包括0日元共有□种金额。'),
    '40-derive-1-six-digit-total': text('先頭以外の並べ方は□通り。', '首位以外共有□种排法。'),
    '60-derive-1-up-to-three': text('二桁の自然数は□個。', '两位自然数有□个。'),
    'R2-derive-1-answer': text('除く番号の個数は□個。', '要去掉的号码有□个。'),
    'R4-derive-1-answer': text('組の中の並びは□通り。', '组内有□种排列。'),
    'R7-derive-1-answer': text('Aのために選ぶのは□か所。', '需要为A选□个位置。'),
    '13-derive-1-non-eight-count': text('全体から除くのは□個。', '应从总数中去掉□个。'),
    '28-derive-2-count-one': text('5の指数の上限は□。', '5的指数上限是□。'),
    '28-derive-1-count-two': text('2の指数の上限は□。', '2的指数上限是□。'),
    '28-derive-1-count-three': text('3の指数の上限は□。', '3的指数上限是□。'),
    '30-derive-1-product-three': text('各さいころで許される目は□種類。', '每颗骰子可取的点数有□种。'),
    '31-derive-1-position-total': text('二つの経路が合流する位置は□か所。', '两条路径到达同一位置的情形共有□处。'),
    '35-derive-1-payment-combinations': text('100円を1枚使うとき、50円は最大□枚。', '用1枚100日元硬币时，最多用□枚50日元硬币。'),
    '43-derive-1-children-at-ends': text('両端の決め方を表す式は□。', '决定两端人选的算式是□。'),
    '45-derive-1-consonant-ends-total': text('両端の決め方を表す式は□。', '决定两端元音的算式是□。'),
    '75-derive-1-weak-total': text('異なる数字は□種類。', '需要□个不同数字。'),
    'R3-derive-1-answer': text('司会を決めた直後の候補は□人。', '选定主持人后，尚有□人可选。'),
  } : retainedRows
  const expressionFor = (id: string) => {
    if (!revised) return undefined
    if (current && counting.problemNo === 12 && localId(id) === 'common-step') return 'lcm(2,9)＝9×2＝□'
    if (keepContext) {
      const key = countingKey(counting.problemNo) + '-' + localId(id)
      if (shortRows[key]) return undefined
      const afterReason: Record<string,string> = {
        '14-union-count': '27＋13−4＝□',
        '14-neither-count': '50−36＝□',
        '15-neither-count': '50−42＝□',
        '15-a-only-count': '42−(3＋15)＝□',
        '15-a-count': '24＋3＝□',
        '16-multiples-eleven': '90−46＋1＝□',
        '16-multiples-both': '30−16＋1＝□',
        '17-math-only': '50−28＝□',
        '19-both-min': '75＋80−100＝□',
        '20-union-total': '50＋33＋14−(16＋4＋7)＋2＝□',
        '20-remaining-total': '50−16−7＋2＝□',
        '24-three-total': '5＋4＋3＋2＋1＝□',
        '25-sum-five-six': '4＋5＝□',
        '25-sum-at-most': '1＋2＋3＋4＝□',
        '26-route-repeat': '5×5＝□',
        '26-route-distinct': '5×(5−1)＝□',
        '27-book-pairs': '5×3＝□',
        '30-distinct-rolls': '6×5×4＝□',
        '30-repeated-rolls': '6³−120＝□',
        '30-odd-sum-total': '3×3³＋3³＝□',
        '34-amount-one': '8×5−1＝□',
        '40-six-digit-total': '5×5!＝□',
        '60-up-to-three': '3＋3×4＋48＝□',
        'R2-answer': '4×5²−4³＝□',
        'R4-answer': '4!−2×3!＝□',
        'R7-answer': '3×C(4,2)＝□',
        '18-derive-2-neither-percent': '50%＋60%−30%＝□',
        '29-even-product': '9×10−5×5＝90−25＝□',
      }
      if (afterReason[key]) return afterReason[key]
      if (key === '45-consonant-ends-total') return '9!−P(5,2)×7!＝□'
      if (key === '30-product-three') return '6³−4³＝□'
      if (key === '31-position-total') return '12−3＝□'
      if (key === '35-payment-combinations') return '6＋4＋2＝□'
      if (key === '13-non-eight-count') return '100−12＝□'
      if (key === 'R3-answer') return '6×6×5＝□'
    }
    const row = copyFor(id)?.[1]
    if (keepContext && counting.problemNo === 28 && /^(sum|count)-(one|two|three)$/.test(localId(id))) {
      const value = row || countingExpression(counting.problemNo, localId(id))
      const label = localId(id).startsWith('sum-') ? text('正の約数の総和', '正因数之和') : text('正の約数の個数', '正因数的个数')
      if (value?.startsWith('＝')) return label + value
    }
    if (!row) return countingExpression(counting.problemNo, localId(id))
    return row === '□' || /[ぁ-ヿ一-龥]/.test(row) ? undefined : row
  }
  const equationEntry = revised && !postponeRule && renderedEntries.find(({ block }) => block.type === 'blank'
    && (isCountingReview ? localId(block.blankId) !== 'reason'
      : counting.problemNo === 28 ? !['exponent-zero', 'derive-1-count-one'].includes(localId(block.blankId))
      : Boolean(expressionFor(block.blankId))))
  // A fully verbal solution still needs its general rule, once its last answer has been confirmed.
  const ruleEntry = equationEntry || (finished && renderedEntries.find(({ block }) => block.type === 'blank'))
  const dependencyTargets = currentTarget
    ? mathPracticeDependencyTargets(question.questionId, currentTarget.id)
    : []

  const externalDependencies = currentTarget
    ? mathPracticeExternalDependencies(question.questionId, currentTarget.id)
    : []

  const fullBlankId = (localBlankId: string) => `${question.questionId}-${localBlankId}`
  const dependencyResultResolved = (target: MathPracticeTarget) => {
    const results = mathPracticeResultItems(target)
    return results.length > 0 && results.every((result) =>
      isLearningAnswerResolved(session.answers[fullBlankId(result.blankId)]),
    )
  }

  const entriesForTarget = (target: MathPracticeTarget) =>
    flowEntries.filter(({ index }) => targetIdForFlowIndex(index) === target.id)

  const renderQuadraticAnswer = (blank: LearningBlank, key: string, showAnswerId = false) => {
    const content = correctContent(question, blank.id)
    const first = content[0]
    const latex = first?.type === 'text' ? /^\$([^$]+)\$$/.exec(first.text)?.[1] : undefined
    const inlineFormula = content.length === 1 && latex !== undefined && blank.derivation?.expression
    const useAxis = Boolean(inlineFormula) && hasPracticeMathAxis(blank)
    const lines = useAxis ? practiceAxisOutsideLines(blank) : blank.derivation
    return <div className="math-practice-derivation-step" key={key} data-testid={showAnswerId ? `answer-${blank.id}` : undefined}>
      <DerivationLines lines={lines?.before} />
      {inlineFormula
        ? useAxis
          ? <PracticeMathAxis blank={blank} value={latex} onActivate={() => {}} />
          : <QuadraticDerivationRow blank={blank} latex={latex} />
        : <div className="math-practice-reading-line math-practice-derivation-prompt">
            <span><MathPracticeInlineText value={blank.prompt} /></span>
            <div className="reading-inline-answer math-practice-inline-answer">
              <MathPracticeContentRenderer blocks={content} assets={question.assets} />
            </div>
          </div>}
      <DerivationLines lines={lines?.after} />
    </div>
  }

  const renderResolvedTarget = (target: MathPracticeTarget) => (
    <div className="math-practice-dependency-detail" data-testid={`math-practice-dependency-detail-${target.id}`}>
      {entriesForTarget(target).map(({ block }) => {
        if (block.type === 'content') {
          return (
            <div className="math-practice-reading-content" key={block.id}>
              <MathPracticeContentRenderer blocks={block.content} assets={question.assets} />
            </div>
          )
        }
        const blank = question.learning.blanks[block.blankId]
        if (usesDerivationLayout) return renderQuadraticAnswer(blank, block.id)
        return (
          <div className="math-practice-reading-line" key={block.id}>
            <span><MathPracticeInlineText value={blank.prompt} /></span>
            <div className="reading-inline-answer math-practice-inline-answer">
              <MathPracticeContentRenderer blocks={correctContent(question, block.blankId)} assets={question.assets} />
            </div>
          </div>
        )
      })}
    </div>
  )

  const regionLabels = {
    neutral: '',
    union: text('AとBの和集合', 'A和B的并集'),
    'left-only': text('Aだけの部分', '只属于A的部分'),
    outside: text('AにもBにも入らない部分', '既不属于A也不属于B的部分'),
    overlap: text('AとBの共通部分', 'A和B的交集'),
    'except-overlap': text('AとBの共通部分の外', 'A和B交集以外的部分'),
    left: text('集合A全体', '整个集合A'),
    nested: updated && counting.problemNo === 19 ? text('カゼ薬を持つ75人全員が胃薬も持つと、両方を持つ人は最多の75人です。', '带感冒药的75人也都带了胃药。此时两种药都带的人最多，有75人。') : text('共通部分が最大。Aの全員がBにも入る。', '交集最大。A中的所有人也属于B。'),
    covered: updated && counting.problemNo === 19 ? text('カゼ薬を持たない25人が全員、胃薬を持つ場合です。胃薬を持つ80人のうち、残りの55人は両方を持ちます。', '不带感冒药的25人全都带了胃药。带胃药的80人中，剩下的55人两种药都带。') : text('共通部分が最小。AとBを合わせると全体になる。', '交集最小。A和B的并集覆盖全集。'),
    'nested-outside': updated && counting.problemNo === 19 ? text('75人が両方を持つと、胃薬だけを持つのは5人です。残りの20人はどちらも持ちません。', '75人两种药都带，另有5人只带胃药。剩下的20人两种药都不带。') : text('共通部分が最大のとき、どちらも持たない人が最も多い。', '交集最大时，两种药都不带的人最多。'),
    'covered-zero': updated && counting.problemNo === 19 ? text('両方を持つ人が最少の55人のとき、カゼ薬だけが20人、胃薬だけが25人です。これで100人になり、どちらも持たない人は0人です。', '两种药都带的人最少时有55人。只带感冒药的有20人，只带胃药的有25人，合计100人。两种药都不带的有0人。') : text('全員が少なくとも一方を持つため、どちらも持たない人は0人。', '人人至少带一种药，两种都不带的人数为0。'),
  }

  const renderCountingFigures = (beforeLead = false) => counting && <>
      {!workbook && atQuestion && counting.problemNo === 19 && counting.index === 1 && counting.figure &&
        !resolvedLocalBlankIds.has('neither-expression') ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 16rem), 1fr))', gap: '.4rem' }}>
          {(['nested', 'covered'] as const).map(variant => <CountingPracticeFigure
            key={variant} variant={variant} regionLabel={regionLabels[variant]}
            leftLabel={counting.figure!.labels[0][language]} rightLabel={counting.figure!.labels[1][language]}
          />)}
        </div>
      ) : counting?.figure && (
        <CountingPracticeFigure
          percentages={!!revised && counting.problemNo === 18}
          leftLabel={counting.figure.labels[0][language]}
          rightLabel={counting.figure.labels[1][language]}
          variant={workbook && beforeLead ? 'neutral' : counting.figure.variant}
          regionLabel={workbook && beforeLead ? '' : counting.figure.excluded
            ? text(`除く領域 ${regionLabels[counting.figure.variant]}`, `排除的区域 ${regionLabels[counting.figure.variant]}`)
            : regionLabels[counting.figure.variant]}
        />
      )}
      {counting?.researchFigure && (
        <CountingResearchFigure
          labels={[
            counting.researchFigure.labels[0][language],
            counting.researchFigure.labels[1][language],
            counting.researchFigure.labels[2][language],
          ]}
          highlighted={workbook && beforeLead ? undefined : counting.researchFigure.highlighted}
          values={workbook && beforeLead ? undefined : counting.researchFigure.values?.map(({ label, ...value }) => ({ ...value, label: label[language] }))}
          description={workbook && beforeLead ? undefined : counting.researchFigure.description?.[language]}
        />
      )}

      {counting && CountingFigure && !(revised && counting.problemNo === 28) && (
        <CountingFigure
          current={current}
          revised={!!revised}
          problemNo={counting.problemNo}
          subproblemIndex={counting.index}
          resolved={beforeLead && !(workbook && counting.problemNo === 22) ? () => false : figureReady}
          language={language}
        />
      )}

      {countingReviewNo !== null && (!revised || resolvedLocalBlankIds.has('answer')) && (
        <CountingCrossTopicReviewFigure
          problemNo={countingReviewNo}
          resolved={figureReady}
          language={language}
        />
      )}

  </>
  const countingFiguresForStep = renderCountingFigures()
  return (
    <>
      {currentTarget && (
        <aside className="math-practice-target-anchor" data-testid="math-practice-current-target">
          <span>{currentTarget.kicker[language]}</span>
          {currentTarget.label && <strong><MathPracticeInlineText value={currentTarget.label[language]} /></strong>}
          {currentTarget.latex && (
            <strong className="math-practice-target-anchor__math">
              <InlineMath math={currentTarget.latex} />
            </strong>
          )}
        </aside>
      )}

      {usesSubproblemCompression && dependencyTargets.some(dependencyResultResolved) && (
        <div className="math-practice-dependency-links" data-testid="math-practice-dependency-links">
          <span className="math-practice-dependency-links__label">{text('前の小問から使う結果', '使用前面小题的结果')}</span>
          {dependencyTargets.filter(dependencyResultResolved).map((dependency) => {
            const results = mathPracticeResultItems(dependency)
            const expanded = expandedDependencyId === dependency.id
            const linkLabel = dependency.resultLinkLabel?.[language] ?? results[0]?.label[language]
            return (
              <div className="math-practice-dependency-item" key={dependency.id}>
                <div className="math-practice-dependency-summary">
                  <button
                    type="button"
                    className="math-practice-dependency-link"
                    data-testid={`math-practice-dependency-${dependency.id}`}
                    aria-expanded={expanded}
                    onClick={() => setExpandedDependencyId(expanded ? null : dependency.id)}
                  >
                    {linkLabel}
                  </button>
                  <span className="math-practice-dependency-result">
                    {results.map((result) => {
                      const resultBlankId = fullBlankId(result.blankId)
                      return (
                        <span className="math-practice-dependency-result__item" key={result.blankId}>
                          {result.latexPrefix && <InlineMath math={result.latexPrefix} />}
                          <MathPracticeContentRenderer blocks={correctContent(question, resultBlankId)} assets={question.assets} />
                        </span>
                      )
                    })}
                  </span>
                </div>
                {expanded && renderResolvedTarget(dependency)}
              </div>
            )
          })}
        </div>
      )}

      {usesSubproblemCompression && externalDependencies.length > 0 && (
        <div className="math-practice-dependency-links" data-testid="math-practice-external-dependencies">
          <span className="math-practice-dependency-links__label">{text('前に使える結果', '前面可用的结果')}</span>
          {externalDependencies.map((dependency) => {
            const expansionId = `external:${dependency.id}`
            const expanded = expandedDependencyId === expansionId
            return (
              <div className="math-practice-dependency-item" key={dependency.id}>
                <div className="math-practice-dependency-summary">
                  <button
                    type="button"
                    className="math-practice-dependency-link"
                    data-testid={`math-practice-external-dependency-${dependency.id}`}
                    aria-expanded={expanded}
                    onClick={() => setExpandedDependencyId(expanded ? null : expansionId)}
                  >
                    {dependency.label[language]}
                  </button>
                  <span className="math-practice-dependency-result">
                    <span className="math-practice-dependency-result__item">
                      <InlineMath math={dependency.resultLatex} />
                    </span>
                  </span>
                </div>
                {expanded && (
                  <div
                    className="math-practice-dependency-detail"
                    data-testid={`math-practice-external-dependency-detail-${dependency.id}`}
                  >
                    <MathPracticeInlineText value={dependency.detail[language]} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {counting && counting.results.length > 0 && (
        <div className="math-practice-dependency-links" data-testid="math-practice-dependency-links">
          <span className="math-practice-dependency-links__label">{text('前の小問から使う結果', '使用前面小题的结果')}</span>
          {counting.results.map((result) => {
            const key = `counting:${counting.index}:${result.id}`
            const expanded = expandedDependencyId === key
            return (
              <div className="math-practice-dependency-item" key={key}>
                <div className="math-practice-dependency-summary">
                  <button
                    type="button"
                    className="math-practice-dependency-link"
                    data-testid={`counting-dependency-${result.id}`}
                    aria-expanded={expanded}
                    onClick={() => setExpandedDependencyId(expanded ? null : key)}
                  >
                    {result.label[language]}
                  </button>
                  {!result.valueOnExpand && (
                    <span className="math-practice-dependency-result">
                      {result.value ?? <MathPracticeContentRenderer blocks={correctContent(question, result.blankId)} assets={question.assets} />}
                    </span>
                  )}
                </div>
                {expanded && (
                  <div className="math-practice-dependency-detail" data-testid={`counting-detail-${result.id}`}>
                    {result.detail?.[language] ?? <MathPracticeContentRenderer blocks={question.learning.blanks[result.blankId].explanation} assets={question.assets} />}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {figureId && <MathPracticeFigure figureId={figureId} />}
      {isQuadraticPractice && currentTarget && (
        <QuadraticPracticeFigure questionId={question.questionId} targetId={currentTarget.id} resolved={resolvedLocalBlankIds} />
      )}
      {!revised && countingFiguresForStep}
      {v6 && workbook && counting && !isCountingReview && currentLabel && <aside className="math-practice-target-anchor">
        <span>小問 {counting.index + 1}</span>
        <strong><MathPracticeInlineText value={currentLabel} /></strong>
      </aside>}
      <article className={`math-practice-reading-flow${workbook?.worked ? ' counting-workbook counting-revised-ja' : workbook ? ' counting-workbook' : ''}${v6 && workbook && counting?.problemNo === 28 ? ' divisor-workbook' : ''}${legacySheet && workbook ? ' math-practice-derivation counting-paper' : revised ? ' textbook-reading-flow counting-paper counting-reading' : usesDerivationLayout ? ' math-practice-derivation' : ''}`} data-testid="math-practice-reading-flow" data-counting-edition={v6 && workbook ? session.questionRevision : undefined} data-counting-revision={v6 ? question.revision : undefined}>
      {workbook && !legacySheet && <h3 className="reading-subheading">{finished ? text("解答を確かめよう","核对解答") : text("条件から考えよう","从条件出发")}</h3>}
      {!workbook && revised && <h3 className="reading-subheading">{atQuestion
        ? text('条件を確かめよう', '确认题目条件') : updated && counting.problemNo === 19
          ? counting.index === 0 ? text('両方の薬を持つ人は何人？', '两种药都带的人有多少？')
            : text('どちらの薬も持たない人は何人？', '两种药都不带的人有多少？')
          : countingHeading(counting.problemNo, language)}</h3>}
      {!workbook && revised && !isCountingReview && !atQuestion && (reading && [22, 23, 70, 77].includes(counting.problemNo)
        ? <details className="counting-recall"><summary>{text('図と一覧で確かめる', '查看图示和列表')}</summary>{countingFiguresForStep}</details>
        : countingFiguresForStep)}
      {!workbook && atQuestion && counting.problemNo === 12 && counting.index === 0 && <div className="counting-map">
        <table>
          <tbody>
            <tr><th scope="row">{text('2の倍数', '2的倍数')}</th><td>2</td><td>4</td><td>6</td><td>…</td></tr>
            <tr><th scope="row">{text('順番', '序号')}</th><td>1</td><td>2</td><td>3</td><td>…</td></tr>
          </tbody>
        </table>
      </div>}
      {!workbook && atQuestion && counting.problemNo === 12 && counting.index === 1 && <p className="reading-paragraph">
        {text('9、18、27、…　上限は100です。', '9、18、27、…　上限是100。')}
      </p>}
      {!workbook && atQuestion && counting.problemNo === 12 && counting.index === 2 && <div className="counting-map">
        <p>{text('（1）2の倍数　2、4、6、…（50個）', '（1）2的倍数　2、4、6、…（50个）')}</p>
        <p>{text('（2）9の倍数　9、…（11個）', '（2）9的倍数　9、…（11个）')}</p>
      </div>}
      {!workbook && atQuestion && counting.problemNo === 18 && <p className="reading-paragraph">
        {text('長方形全体を100％とします。', '整个长方形表示100%。')}
      </p>}
      {!(v6 && workbook && finished) && renderedEntries.map(({ block }, position) => {
        if (block.type === 'content') {
          return (
            <div className="math-practice-reading-content" key={block.id}>
              <MathPracticeContentRenderer blocks={block.content} assets={question.assets} />
            </div>
          )
        }

        const guideKey = current ? countingKey(counting.problemNo) + '-' + localId(block.blankId) : ''
        const revision = workbook && question.revision === 7 ? pilot.correction(guideKey) : undefined
        const decision = revision ?? (workbook ? book.workbookBlank(guideKey, language) : undefined)
        const combined = !decision && updated && language === 'ja' ? revisedSentences[guideKey] : undefined
        const moneyContext = combined && guideKey === '34-amount-unit' ? combined.split('。')[0] + '。' : undefined
        const sourceBlank = question.learning.blanks[block.blankId]
        const promptText = decision || !updated || session.completedAt ? undefined : ({

          'R3-derive-1-answer': text('司会を決めた直後、まだ記録にも案内にもなれるのは何人ですか。', '刚选定主持人后，还有几人既能担任记录员，也能负责引导？'),
          '20-pair-divisors': text('2と3、3と7、7と2の各組について、公倍数を漏れなく数えるには、順に何の倍数を調べればよいですか。', '要数出2和3、3和7、7和2每一组的全部公倍数，应依次考察哪几个数的倍数？'),
          '64-choose-complement': text('50個から47個を選ぶ代わりに、残すものを選ぶと、どの式になりますか。', '从50个中选47个，改为选出留下的对象，算式是什么？'),
          '13-neither-count': text('全体から、今選んだ式で求めた個数を除くと、何個残りますか。', '从总数中去掉刚才所选算式求出的个数，还剩几个？'),
        } as Record<string, string>)[guideKey]
        const blank = promptText ? { ...sourceBlank, prompt: promptText } : sourceBlank
        const expression = expressionFor(block.blankId)
        const calculationId = updated && (expression === '7²＝□' || expression === '3³＝□')
          ? 'factor-power-' + guideKey : block.blankId
        const unit = revised
          ? countingUnit(counting.problemNo, localId(block.blankId), block.blankId === counting.resultId, language)
          : ''
        const notes = revised && counting.problemNo === 28 &&
          <DivisorNotes id={localId(block.blankId)} ja={language === 'ja'} answered={isLearningAnswerResolved(session.answers[block.blankId]) &&
            (!updated || localId(block.blankId) !== 'derive-1-sum-one' || resolvedLocalBlankIds.has('sum-one')) &&
            (!updated || localId(block.blankId) !== 'derive-1-count-three' || resolvedLocalBlankIds.has('count-three'))} />
        const stepRule = ruleEntry && ruleEntry.block === block && counting &&
          (current && counting.problemNo === 46 && counting.index === 0
            ? <section className="counting-rule" data-testid="counting-rule">
                <p className="reading-paragraph"><CountingText value={text(
                  '今の組での順位をkとする。次の1文字を固定した後に残る文字数をmとすると、各組にm!列ある。目標の前にある列はk−1列。丸ごと飛ばす組の数をq、次の組で目標より前にある列の数をrとする。',
                  '设当前组内的名次为k。固定下一位字母后还有m个字母，每组有m!项。目标之前共有k−1项。设跳过的完整组数为q，下一组中排在目标之前的项数为r。'
                )} /></p>
                <div className="counting-equation"><CountingText value="k−1＝q×m!＋r" /></div>
                <p className="reading-paragraph"><CountingText value={text(
                  '0≦r＜m!。未使用の文字を辞書順に並べ、q組を飛ばす。次の組ではr＋1番目を探す。',
                  '0≤r＜m!。将未用字母按字典顺序排列，跳过q组，在下一组中找第r＋1项。'
                )} /></p>
              </section>
            : <CountingRule no={counting.problemNo} index={counting.index} language={language} resolved={resolvedLocalBlankIds} />)
        const divisorId = localId(block.blankId)
        // In an active exercise, show the general rule after the learner
        // builds the expression and before they evaluate its factors.
        const divisorRule = revised && counting.problemNo === 28 && (keepContext
          ? /^(sum|count)-(one|two|three)$/.test(divisorId)
          : /^derive-\d+-(sum|count)-/.test(divisorId) && divisorId !== 'derive-1-count-one')
          ? divisorId.includes('sum-')
            ? text('正の約数の総和', '正因数之和') + '＝(1＋p＋…＋pᵃ)(1＋q＋…＋qᵇ)' + (counting.index === 2 ? '(1＋r＋…＋rᶜ)' : '')
            : text('正の約数の個数', '正因数的个数') + '＝(a＋1)(b＋1)' + (counting.index === 2 ? '(c＋1)' : '')
          : null
        const context = moneyContext ?? (combined && expression ? combined.split('　')[0] : blank.prompt)
        const prompt = <span className={expression ? 'counting-question' : undefined}>{revised
          ? <CountingText value={context} /> : <MathPracticeInlineText value={blank.prompt} />}</span>
        const authored = combined?.slice(moneyContext?.length ?? 0) ?? shortRows[guideKey] ?? copyFor(block.blankId)?.[1]
        const sentence = authored ? (!expression && authored !== '□' ? authored : undefined) :
          revised ? countingSentence(localId(block.blankId), language) : undefined
        const [before, after] = sentence?.split('□') ?? []
        const inSentence = (slot: ReactNode) => <p className="reading-paragraph counting-sentence">
          <CountingText value={before} />{slot}<CountingText value={after} />
        </p>
        const answer = session.answers[block.blankId]
        const bookSplit = guideKey === 'R5-derive-1-answer' && !session.completedAt
        const lead = guideKey ? countingLead[language][guideKey] : undefined
        // The original examples show a chosen row, a fixed top face or
        // filled digits. Keep only the givens until the lead has been answered.
        const deferExample = lead && [
          ...(updated ? [
          '30-derive-1-product-three', '35-coin-equation', '35-hundred-choices',
          '40-derive-1-six-digit-total', '43-ends-total', '60-threshold-tens',
          '71-derive-1-odd-sum-total', '75-weak-total'] : []), '22-prefix-aa', '30-derive-1-odd-sum-total', '31-derive-1-position-total',
          '56-choose-ordered-line', '58-cube-opposite-choice',
          '70-two-shared-edges', '75-derive-1-strict-total', '75-derive-1-weak-total', '76-derive-1-three-e-orders'].includes(guideKey)
        const beforeLead = guideKey === '22-prefix-aa'
          ? <p className="reading-paragraph">{text('初めのカード', '初始字卡')}{'\u3000'}a × 3 ／ b × 2 ／ c × 1</p>
          : guideKey === '56-choose-ordered-line'
          ? <p className="reading-paragraph">{text('8人の名簿', '8人名单')}{'\u3000'}A、B、C、D、E、F、G、H</p>
          : guideKey === '58-cube-opposite-choice'
          ? <figure className="math-practice-figure">
              <svg viewBox="10 4 160 148" style={{ display: 'block', margin: 'auto', width: '10rem', maxWidth: '100%' }} aria-hidden="true">
                <path d="M30 52L90 22L150 52V112L90 142L30 112ZM30 52L90 82L150 52M90 82V142"
                  fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
              <figcaption>{text('色を塗る前の立方体', '尚未着色的正方体')}</figcaption>
            </figure>
          : guideKey === '78-apple-separators'
          ? <div className="counting-map">
              <p>{text('配り方の例　Aに2個、Bに0個、Cに3個', '分法示例　A分到2个，B分到0个，C分到3个')}</p>
              <p>{text('りんご5個', '5个苹果')}{'\u3000'}<span aria-hidden="true">○○○○○</span></p>
            </div>
          : updated && guideKey === '35-coin-equation' ? <p className="reading-paragraph">{text(
            '10円、50円、100円の硬貨の枚数を、それぞれx、y、zとします。', '设10、50、100日元硬币的枚数分别为x、y、z。'
          )}</p>
          : deferExample ? renderCountingFigures(true) : undefined
        const isInteractive = interactive.has(block.blankId)
        const readsDigitGroups = block.blankId === 'math-a-counting-041-multiple-three-groups'
        const readsLetters = block.blankId === 'math-a-counting-046-lex-row'
        const hasReadingLabel = !revision && (readsDigitGroups || readsLetters)
        const readingLabel = (content: readonly ContentBlock[]) => readsDigitGroups
          ? digitGroupsLabel(content, (digits) => text(`${digits}の組`, `${digits}为一组`))
          : content.flatMap((item) => item.type === 'text' ? [...item.text] : []).join('、')

        if (usesDerivationLayout && (!isInteractive || session.completedAt || isLearningAnswerResolved(answer))) {
          return renderQuadraticAnswer(blank, block.id, isInteractive && isLearningAnswerResolved(answer))
        }

        if (!isInteractive) {
          return (
            <div className="math-practice-reading-line" key={block.id}>
              <span><MathPracticeInlineText value={blank.prompt} /></span>
              <div className="reading-inline-answer math-practice-inline-answer">
                <MathPracticeContentRenderer blocks={correctContent(question, block.blankId)} assets={question.assets} />
              </div>
            </div>
          )
        }

        if (decision && isLearningAnswerResolved(answer)) {
          if (revision) return null // Render completed calculations once, above the active prompt.
          if (v6) {
            // Keep the result feeding this calculation, without replaying the earlier prompts.
            const following = renderedEntries[position + 1]?.block
            if (following?.type !== 'blank' || isLearningAnswerResolved(session.answers[following.blankId])) return null
            return <div className="math-practice-derivation-step" key={block.id} data-workbook={guideKey}>
              <p className="reading-paragraph" data-testid={'answer-' + block.blankId}>
                <WorkingReason value={decision.why} />
              </p>
            </div>
          }
          return <div className="math-practice-reading-block" data-workbook={guideKey} key={block.id}>
            {decision.leads.map((row, i) => <p key={i} className="reading-paragraph" data-testid="counting-confirmed-reason">
              <WorkingReason value={row.why} />
            </p>)}
            <div className="workbook-filled" data-testid={'answer-' + block.blankId}>
              <WorkingReason value={decision.why} />
            </div>
          </div>
        }
        if (isLearningAnswerResolved(answer)) {
          const content = correctContent(question, block.blankId)
          const filled = sentence ? (
            <span className="reading-inline-answer" role={hasReadingLabel ? 'group' : undefined}
              aria-label={hasReadingLabel ? readingLabel(content) : undefined}>
              {content.map(part => part.type === 'text'
                ? <CountingText key={part.id} value={part.text} />
                : <MathPracticeContentRenderer key={part.id} blocks={[part]} assets={question.assets} />)}
            </span>
          ) : (
              <div
                className="reading-inline-answer math-practice-inline-answer"
                role={hasReadingLabel ? 'group' : undefined}
                aria-label={hasReadingLabel ? readingLabel(content) : undefined}
              >
                {hasReadingLabel
                  ? <div aria-hidden="true"><MathPracticeContentRenderer blocks={content} assets={question.assets} /></div>
                  : <MathPracticeContentRenderer blocks={content} assets={question.assets} />}
              </div>
          )
          // Keep the condition for these follow-up examples when the question becomes a filled sentence.
          const keepPrompt = current && sentence && [
            'math-a-counting-025-derive-1-product-at-least',
            'math-a-counting-034-amount-unit',
            'math-a-counting-036-permutation-variable',
            'math-a-counting-074-even-positions',
            'math-a-counting-079-ballot-unit',
          ].includes(block.blankId)
          // In these cases the old explanation answers a later question.
          // Keep the filled sentence or calculation, without the preview.
          const preview = (updated && atQuestion && (Boolean(shortRows[guideKey]) || [
            '13-common-step', '16-common-step', '28-derive-1-sum-one', '30-product-complement',
            '34-derive-1-amount-three', '35-hundred-choices', '43-children-at-ends',
            '60-threshold-three', '60-threshold-tens', 'R3-derive-1-answer',
          ].includes(guideKey))) || ['12-common-step', '30-odd-sum-patterns', '31-position-unit',
            '41-parity-last', '70-shared-edge-types', '75-strict-order', '75-equality-case'].includes(guideKey)
          const copy = copyFor(block.blankId)
          const reason = copy?.[2][blank.options.findIndex(o => blank.correctOptionIds.includes(o.id))]?.[1]
          const line = (
            <div className="math-practice-reading-line" data-testid={`answer-${block.blankId}`} key={block.id}>
              {sentence ? inSentence(filled) : expression ? <CountingEquation id={calculationId} expression={expression} unit={unit}
                answer={content.length === 1 && content[0].type === 'text' ? content[0].text : undefined}>{filled}</CountingEquation> : <>{prompt}{filled}</>}
            </div>
          )
          return counting ? (
            <div className="math-practice-reading-block" key={block.id}>
              {stepRule}
              {revised && isCountingReview && localId(block.blankId) === 'check' && countingFiguresForStep}
              {notes}
              {divisorRule && <CountingEquation id={block.blankId} expression={divisorRule} rule />}
              {(!session.completedAt || keepContext) && lead?.map((it, i) => <p key={i} data-testid="counting-confirmed-reason" className="reading-paragraph"><CountingPassage value={it.why} /></p>)}
              {keepPrompt && <div className="counting-intent">{prompt}</div>}
              {line}
              {bookSplit && <p className="reading-paragraph" data-testid="book-product-why">{text(
                '数学の本の選び方を一つ決めるごとに、物理の本のどの選び方も組み合わせられます。同じ内訳では掛け、数学の冊数が違う組は重ならないので足します。',
                '每选定一组数学书，都能搭配任意一组符合册数的物理书。同一分法内用乘法，数学书册数不同的两类互不重叠，所以相加。'
              )}</p>}
              {updated && ['28-derive-2-count-one','28-derive-1-count-two','28-derive-1-count-three'].includes(guideKey)
                ? <p className="reading-paragraph"><CountingPassage value={reason || ''} /></p>
                : !preview && (!reading || (reason && /[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(reason))) && (
                reason ? <p className="reading-paragraph"><CountingText value={reason} /></p>
                  : !block.blankId.includes('-derive-') && <MathPracticeContentRenderer blocks={blank.explanation} assets={question.assets} />
              )}
            </div>
          ) : line
        }

        const isWrong = Boolean(answer)
        const resume = scope?.id === block.blankId ? { cursor, save } : undefined
        const isOpen = resume ? cursor.open : (isCountingReview && !current) || openBlankId === block.blankId
        const reviewHintOpen = resume ? cursor.hint : openReviewHintId === block.blankId
        const selectedIds = answer?.lastSelectedOptionIds ?? answer?.firstSelectedOptionIds ?? []
        const selectedWrongOption = blank.options.find((option) => selectedIds.includes(option.id))
        const feedback = guideKey && selectedWrongOption ? countingFeedback[guideKey]?.[selectedWrongOption.id.slice(block.blankId.length + 1)] : undefined
        const repeated = (answer?.attemptCount ?? 1) > 1 && (!v6 ||
          (!!resume && cursor.counts[cursor.last] === 2 && blank.options[cursor.last]?.id === selectedWrongOption?.id))
        const nextHint = decision && selectedWrongOption && repeated
          ? decision.more[blank.options.indexOf(selectedWrongOption)]
          : !decision && feedback && (answer?.attemptCount ?? 1) > 1 ? feedback[language === 'ja' ? 1 : 3] : undefined
        const hintBlocks = selectedWrongOption?.wrongReason?.length
          ? selectedWrongOption.wrongReason
          : counting ? [] : blank.explanation
        let choiceGroupLabel = sentence?.replace('□', '【　】') ?? blank.prompt
        if (decision) {
          choiceGroupLabel = decision.question.replaceAll('□', text('空欄', '空格'))
          if (v6) choiceGroupLabel = accessible(choiceGroupLabel)
        }
        else if (block.blankId === 'math-a-counting-036-permutation-meaning') {
          choiceGroupLabel = text('左の添字5、P、右の添字3', '左下标5，P，右下标3')
        } else if (block.blankId === 'math-a-counting-064-choose-symbolic') {
          choiceGroupLabel = text('左の添字n＋1、C、右の添字n−1', '左下标n＋1、C、右下标n−1')
        }

        const control = (
          <button
            type="button"
            data-testid={`blank-${block.blankId}`}
            className={`reading-inline-blank${isWrong ? ' reading-inline-blank--wrong' : ''}`}
            aria-expanded={isOpen}
            aria-label={revised ? accessible(combined?.replace('□', '【選択】') ?? blank.prompt) : undefined}
            aria-invalid={revised ? isWrong : undefined}
            aria-describedby={usesDerivationLayout && blank.derivation?.expression ? `prompt-${blank.id}` : undefined}
            onClick={() => resume ? save({ ...cursor, open: !isOpen }) : setOpenBlankId(isOpen ? null : block.blankId)}
          >
            {isWrong && !revised && <X size={14} aria-hidden="true" />}
            {revised && <strong>{isWrong ? '×' : text('選択', '选择')}</strong>}
            {!revised && <strong>{isWrong ? text('もう一度', '重新选择') : text('選択', '选择')}</strong>}
          </button>
        )
        const choicePanel = isOpen && (
              <div className="reading-inline-choice-panel" id={`choice-panel-${block.blankId}`} data-testid={`inline-choice-panel-${block.blankId}`}>
                {!decision && revised && !isCountingReview && !combined && <div className="reading-inline-choice-panel__head">
                  <span><CountingText value={sentence?.replace('□', '【　】') ?? blank.prompt} /></span>
                </div>}
                {!counting && <div className="reading-inline-choice-panel__head">
                  <span><MathPracticeInlineText value={blank.prompt} /></span>
                </div>}

                {isCountingReview && isWrong && (
                  <div className="reading-inline-choice-panel__head">
                    <strong role="status">{text('不正解', '答错了')}</strong>
                    <button
                      type="button"
                      className="math-practice-dependency-link"
                      data-testid={`counting-review-hint-toggle-${block.blankId}`}
                      aria-expanded={reviewHintOpen}
                      onClick={() => {
                        if (!reviewHintOpen) onOpenHint(block.blankId)
                        if (resume) save({ ...cursor, hint: !reviewHintOpen })
                        else setOpenReviewHintId(reviewHintOpen ? null : block.blankId)
                      }}
                    >
                      {reviewHintOpen ? text('ヒントを閉じる', '收起提示') : text('ヒントを見る', '查看提示')}
                    </button>
                  </div>
                )}

                {isWrong && (!isCountingReview || reviewHintOpen) && (
                  <div className="reading-choice-hint" role="status" aria-atomic="true" data-testid={`math-practice-hint-${block.blankId}`}>
                    <strong>{text('ヒント', '提示')}</strong>
                    {!decision && updated && guideKey === '20-pair-divisors' && selectedWrongOption === blank.options[0]
                      ? <p>{text('2と3の和は5です。5は2と3の両方で割り切れますか。', '2与3的和是5。5能同时被2和3整除吗？')}</p>
                      : decision && selectedWrongOption
                        ? <p><CountingPassage value={decision.replies[blank.options.indexOf(selectedWrongOption)]} /></p>
                        : <MathPracticeContentRenderer blocks={hintBlocks} assets={question.assets} />}
                    {nextHint && <p data-testid="counting-next-hint"><CountingPassage value={nextHint} /></p>}
                  </div>
                )}

                <div
                  ref={workbook?.worked ? revealWorkbookChoices : undefined}
                  className="reading-choice-options"
                  role="group"
                  aria-label={accessible(choiceGroupLabel)}
                >
                  {blank.options.map((option, index) => (
                    <button
                      type="button"
                      key={option.id}
                      data-testid={`option-${option.id}`}
                      className={(decision || feedback) && selectedIds.includes(option.id)
                        ? 'reading-choice-option reading-choice-option--wrong' : 'reading-choice-option'}
                      aria-label={(decision || feedback) && selectedIds.includes(option.id) && option.content[0]?.type === 'text'
                        ? text('直前の選択、不正解。', '上次选择，错误。') + accessible(option.content[0].text) : hasReadingLabel ? `${'ABCD'[index]}。${readingLabel(option.content)}`
                        : revised && option.content[0]?.type === 'text' ? (isCountingReview ? 'ABCD'[index] + ' ' : '') + accessible(option.content[0].text) : undefined}
                      onClick={() => {
                        const mayReview = isQuadraticPractice && currentTarget
                          && currentTarget !== targets.at(-1)
                          && block.blankId === fullBlankId(currentTarget.blankIds.at(-1) ?? '')
                          && blank.correctOptionIds.includes(option.id)
                        if (mayReview) setReview({ sessionId: session.sessionId, target: currentTarget })
                        if (isCountingReview) setOpenReviewHintId(null)
                        if (resume) {
                          if (blank.correctOptionIds.includes(option.id)) storeCursor(scope)
                          else save(retry(cursor, index))
                        }
                        onSelect(block.blankId, option.id)
                        if (!counting || blank.correctOptionIds.includes(option.id)) setOpenBlankId(null)
                      }}
                    >
                      {(decision || feedback) && selectedIds.includes(option.id) && <small style={{ gridColumn: '1 / -1' }}>
                        {text('直前の選択 ×', '上次选择 ×')}
                      </small>}
                      <span>{counting && (!revised || isCountingReview) ? 'ABCD'[index] : index + 1}</span>
                      <div className="math-practice-choice-content">{revised && option.content.length === 1 && option.content[0].type === 'text'
                        ? workbook?.worked ? <CountingPassage value={option.content[0].text} /> : <CountingText value={option.content[0].text} />
                        : <MathPracticeContentRenderer blocks={option.content} assets={question.assets} />}</div>
                      {!decision && unit && !isCountingReview && <small>{unit}</small>}
                    </button>
                  ))}
                </div>
              </div>
            )
        if (decision && workbook && counting) {
          const context = (done: number) => {
            const position = decision.offset + done
            if (revision) {
              const active = revision.leads[done] ?? revision
              const positionInPart = revision.offset + done
              const multiples = counting.problemNo === 12
              const premise = multiples
                ? pilot.multiplesPremise(counting.index, positionInPart) ?? active.context
                : active.context
              // Only resolved work from this subproblem may precede the current question.
              const completed = multiples ? [] : counting.blankIds.flatMap(id => {
                if (!isLearningAnswerResolved(session.answers[id])) return []
                const row = pilot.correction(countingKey(counting.problemNo) + '-' + localId(id))
                return row && row.offset < revision.offset ? [...row.leads, row] : []
              }).concat(revision.leads.slice(0, done))
              const compact = (value: string) => value.replace(/[\s$]/g, '')
              const shown = compact(premise)
              const prior = [...new Set(pilot.previousLines(counting.problemNo, counting.index, completed, active))]
                .filter(line => !shown.includes(compact(line)))
              return <>
                {prior.length > 0 && <div data-testid="counting-trail" className="reading-paragraph">
                  <WorkingReason value={prior.join('\n')} />
                </div>}
                <p className="reading-paragraph" data-testid="counting-premise" aria-live="polite"
                  data-through={multiples ? positionInPart : completed.length}>
                  <WorkingReason value={premise} />
                </p>
                {guideKey === '59-prism-flip-coupling' ? <PrismTopView turned={false} />
                  : guideKey === '59-derive-1-prism-total' ? <PrismTopView turned />
                  : workbook.worked && <StageFigure work={workbook.worked}
                    position={Math.min(counting.problemNo === 70 && counting.index === 0 ? Math.max(0, position - 2) : position, workbook.size - 1)}
                    neutralRing={counting.problemNo === 48 && counting.index === 0 && positionInPart === 0}
                    countExcludedRoad={counting.problemNo === 73 && counting.index === 3 && positionInPart < 6}
                    endpoints={counting.problemNo === 31 && counting.index === 1 ? positionInPart : undefined} />}
              </>
            }
            if (workbook.worked) return <StageFigure work={workbook.worked} position={position} />
            const showFigure = workbook.figure >= 0 && position >= workbook.figure
            return <>
              {showFigure && counting.problemNo === 19 && <details className="counting-recall">
                <summary>{text('集合の図を確認する', '查看集合图')}</summary>{renderCountingFigures(true)}
              </details>}
              {showFigure && counting.problemNo !== 19 && (counting.problemNo === 28
                ? position >= 9
                  ? v6 ? <DivisorTable /> : <table className="workbook-divisors"><caption>40の正の約数</caption><tbody>
                      <tr><th>上の段</th>{[1,2,4,8].map(x => <td key={x}>{x}</td>)}</tr>
                      <tr><th>下の段</th>{[5,10,20,40].map(x => <td key={x}>{x}</td>)}</tr>
                    </tbody></table>
                  : <p className="reading-paragraph"><CountingText value="5＝2⁰×5¹" /></p>
                : counting.problemNo === 58 && !resolvedLocalBlankIds.size
                  ? beforeLead : renderCountingFigures(true))}
            </>
          }
          const blankLabel = accessible(decision.question.replaceAll('□', text('【選択】','【选择】')))
          return <div className="math-practice-reading-block" key={block.id} data-workbook={guideKey}>
            <CountingLeadIn key={session.sessionId + ':' + language + ':' + block.blankId}
              id={guideKey} steps={decision.leads} resume={resume} authoredContext={!!revision}
              onSign={revision && pilot.splitAnswer(session, block.blankId) ? onCountingSign : undefined} attempted={Boolean(answer)} context={context} readLabel={accessible}>
              <p className="reading-paragraph counting-sentence" data-testid="counting-question">
                <WorkbookSentence value={decision.question} label={blankLabel}>{control}</WorkbookSentence>
              </p>
              {choicePanel}
            </CountingLeadIn>
          </div>
        }
        const slot = isCountingReview && !current ? (expression && <span className="counting-review-slot" aria-label={blank.prompt} />) : control
        const toggleChoice = () => setOpenBlankId(isOpen ? null : block.blankId)
        const useAxis = usesDerivationLayout && hasPracticeMathAxis(blank)

        return (
          <div className="math-practice-reading-block" key={block.id}>
            {!lead && stepRule}
            {revised && isCountingReview && localId(block.blankId) === 'check' && countingFiguresForStep}
            {atQuestion && !isCountingReview && !deferExample && (
              ['cube-side-orbit','cube-total','prism-total','all-necklaces','gap-necklace-total'].includes(localId(block.blankId))
                ? <details className="counting-recall">
                    <summary>{text('直前の図を見直す','回看上一步的图')}</summary>
                    {countingFiguresForStep}
                  </details> : countingFiguresForStep
            )}
            <CountingLeadIn key={session.sessionId + ':' + block.blankId} id={guideKey} steps={lead} attempted={Boolean(answer)} beforeLead={beforeLead}>
            {deferExample && (guideKey === '75-derive-1-weak-total' ? beforeLead : countingFiguresForStep)}
            {current && counting.problemNo === 56 && localId(block.blankId) === 'choose-ordered-line' && <>
              <p>{text('異なるn人からr人を選び、一列に並べる。先頭から順に候補が1人ずつ減る。','从n个不同的人中选r人排成一行。每排一人，剩余的人数就少一人。')}</p>
              <CountingEquation id="line-permutations" rule expression="P(n,r)＝n×(n−1)×…×(n−r＋1)" />
            </>}
            {lead && stepRule}
            {notes}
            {current && sentence && (!combined || moneyContext) && (shortRows[guideKey] || copyFor(block.blankId) || ['amount-unit','forbidden-edge-unit'].includes(localId(block.blankId))) && <div className="counting-intent">{prompt}</div>}
            {divisorRule && <div className="counting-intent">{prompt}</div>}
            {divisorRule && <CountingEquation id={block.blankId} expression={divisorRule} rule />}
            {bookSplit ? <div data-testid="book-split">
              <p className="reading-paragraph">{text(
                '数学の本を1冊か2冊選びます。数学の本の組を一つ決めたら、物理の本は何通り選べますか。数学の組を替えるとどうなりますか。',
                '数学书可以选1本或2本。固定一组数学书，物理书有多少种选法？换一组数学书又怎样？'
              )}</p>
              <div className="math-practice-reading-line">{prompt}{slot}</div>
            </div> : sentence ? inSentence(slot) : usesDerivationLayout ? <div className="math-practice-derivation-step">
              <DerivationLines lines={useAxis ? practiceAxisOutsideLines(blank).before : blank.derivation?.before} />
              {blank.derivation?.expression && <p id={`prompt-${blank.id}`}><MathPracticeInlineText value={blank.prompt} /></p>}
              {useAxis
                ? <PracticeMathAxis blank={blank} active={isOpen} wrong={isWrong} onActivate={toggleChoice} />
                : <QuadraticDerivationRow blank={blank} control={control} />}
            </div> : <div className="math-practice-reading-line">
              {!divisorRule && (current || !expression?.startsWith('＝')) && prompt}
              {expression ? <CountingEquation id={calculationId} expression={expression} unit={unit}>{slot}</CountingEquation> : slot}
            </div>}

            {choicePanel}
            </CountingLeadIn>
          </div>
        )
      })}
      {!workbook && revised && !reading && counting.problemNo === 22 && resolvedLocalBlankIds.has('prefix-cb') && <p>
        3＋3＋2＋3＋2＋2＋2＋2＝19<br />
        aaa・aab・aac・aba・abb・abc・aca・acb・baa・bab・bac・bba・bbc・bca・bcb・caa・cab・cba・cbb
      </p>}
      {workbook && finished && counting && <section className="counting-model" data-testid="counting-model">
        {!legacySheet && <h4>{text('解答を読み返す', '回顾解答')}</h4>}
        {workbook.worked ? <CountingWorkedAnswer
          work={question.revision === 7
            ? pilot.finishedAnswer(workbook.worked, counting.problemNo, counting.index) : workbook.worked}
          size={workbook.size} />
          : v6 && counting.problemNo === 28 ? <DivisorSolution index={counting.index} /> : workbook.body.split('\n').map((line, i) => <p key={i} className="reading-paragraph">
          <CountingPassage value={line} />
        </p>)}
        {!workbook.worked && counting.problemNo === 19 && counting.index === 1 && <table className="workbook-divisors">
          <caption>{text('旅行者100人の内訳（人）','100名旅客的情况（人）')}</caption>
          <thead><tr>{[text('両方','两种都有'),text('カゼ薬だけ','只有感冒药'),text('胃薬だけ','只有胃药'),text('どちらもなし','都没有'),text('計','总计')].map(x => <th key={x}>{x}</th>)}</tr></thead>
          <tbody>{[[75,0,5,20,100],[55,20,25,0,100]].map(row => <tr key={row[0]}>{row.map((x,i) => <td key={i}>{x}</td>)}</tr>)}</tbody>
        </table>}
        {workbook.note && <details><summary>{text('式の意味を確かめる','确认算式的含义')}</summary>
          <CountingPassage value={workbook.note} /></details>}
        {workbook.figure >= 0 && counting.problemNo !== 28 && <details className="counting-recall" open={isCountingReview || undefined}>
          <summary>{text('図と表で確かめる','查看图表')}</summary>{countingFiguresForStep}
        </details>}
      </section>}
      {solution && <section className="counting-model" data-testid="counting-model">
        <h4>{text('解答を読み返す', '回顾解答')}</h4>
        {(reading ? reading.split(/\r?\n+/) : solution.slice(0, 3)).map((value, i) =>
          <p key={i} className="reading-paragraph" style={{ marginBlock: '.55rem' }}>
            <CountingPassage value={value} />
          </p>,
        )}
        {solution[3] && !reading?.includes(solution[3]) && <details>
          <summary>{text('確かめ方','验证方法')}</summary>
          <p className="reading-paragraph"><CountingPassage value={solution[3]} /></p>
        </details>}
      </section>}
      </article>
      {reviewTarget && (
        <button type="button" className="primary-button" data-testid="quadratic-next-subproblem" onClick={() => setReview(null)}>
          {text('次の小問へ', '进入下一小题')}
        </button>
      )}
      {counting?.canAdvance && (
        <RaisedButton data-testid="counting-next-subproblem" onClick={onAdvanceSubproblem}>
          {text('次の小問', '下一小题')}
        </RaisedButton>
      )}
    </>
  )
}

// Read the answer separately from its list position, including numbers typeset by KaTeX.
const workbookOperators: Record<string, string> = {
  min: '最小値', max: '最大値', times: 'かける', div: '割る', cdots: '…', ldots: '…', cap: '共通部分', cup: '和集合',
  subseteq: 'は次の集合の部分集合', supseteq: 'は次の集合を含む', setminus: '差集合',
  le: '以下', ge: '以上', overline: '補集合', square: '空欄', circ: '度',
  lfloor: '切り捨て、', rfloor: '、ここまで', left: '', right: '',
}

function workbookLabel(value: string) {
  return value
    .replace(/\\([a-z]+)/g, (raw, name: string) => workbookOperators[name] ?? raw)
    .replace(/\{\}_(?:\{([^}]+)\}|(\w))\\mathrm(?:\{([CP])\}| ([CP]))_(?:\{([^}]+)\}|(\w))/g,
      (_, a, b, c, d, e, f) => (a || b) + '個から' + (e || f) + '個' + ((c || d) === 'C' ? '選ぶ組合せ' : 'を順に並べる順列'))
    .replace(/\\mathrm(?:\{([A-Za-z]+)\}| ([A-Za-z]))/g, '$1$2')
    .replace(/\\operatorname\{lcm\}/g, '最小公倍数')
    .replace(/\^度/g, '度')
    .replace(/\\d?frac\{([^}]+)\}\{([^}]+)\}/g, '$2分の（$1）')
    .replace(/\\%/g, '%')
    .replace(/\\[ ,]/g, ' ')
    .replace(/\^(?:\{([^}]+)\}|(\w))/g, (_, a, b) => 'の' + (a || b) + '乗')
    .replace(/\\\{/g, '中括弧開き').replace(/\\\}/g, '中括弧閉じ')
    .replace(/_(?:\{([^}]+)\}|(\w))/g, (_, a, b) => '下付き' + (a || b))
    .replace(/[$«»{}]/g, '')
    .replace(/!/g, 'の階乗')
    .trim()
}

export function WorkedText({ value }: { value: string }) {
  return <>{value.split(/(\$[^$\n]+\$)/g).map((s, i) => i % 2
    ? <InlineMath key={i} math={s.slice(1,-1)} />
    : <Fragment key={i}>{s}</Fragment>)}</>
}

function PrismTopView({ turned }: { turned: boolean }) {
  const left = turned ? '3 緑' : '2 黄'
  const right = turned ? '2 黄' : '3 緑'
  const upper = turned ? '白' : '青'
  const diagram = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 306 164" font-family="sans-serif" font-size="16" text-anchor="middle" fill="#142c39">',
    '<path d="M153 9L83 130H223Z" fill="' + (turned ? '#fff' : '#dfedff') + '" stroke="#183748" stroke-width="1.6"/>',
    '<path d="M83 130H223" stroke="#b33b35" stroke-width="5"/>',
    '<path d="M83 130L153 9" stroke="' + (turned ? '#267656' : '#bb8d10') + '" stroke-width="5"/>',
    '<path d="M223 130L153 9" stroke="' + (turned ? '#bb8d10' : '#267656') + '" stroke-width="5"/>',
    '<path d="M153 2V138" stroke="#142c39" stroke-width="1.6" stroke-dasharray="5 4"/>',
    '<rect x="124" y="78" width="58" height="26" fill="' + (turned ? '#fff' : '#dfedff') + '"/>',
    '<text x="153" y="97">上は' + upper + '</text>',
    '<text x="78" y="73">' + left + '</text><text x="228" y="73">' + right + '</text>',
    '<text x="153" y="156">1 赤</text></svg>',
  ].join('')
  const alt = '正三角柱を上から見た図。上は' + upper + '、手前は1 赤、左は' + left + '、右は' + right + '。軸は手前の辺の中点と奥の頂点を通ります。'
  return <figure className="counting-stage-figure" data-testid={turned ? 'prism-after' : 'prism-before'}>
    <img src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(diagram)} alt={alt} />
    <figcaption>{turned ? '時計回りの順は、赤、緑、黄に変わりました。' : '破線を軸に上下を返します。'}</figcaption>
  </figure>
}

export function StageFigure({ work, position, endpoints, countExcludedRoad, neutralRing }: {
  work: WorkedExample
  position: number
  endpoints?: number
  countExcludedRoad?: boolean
  neutralRing?: boolean
}) {
  if (!work.frames) return null
  for (let i = position; i >= 0; i--) {
    const frame = work.frames[i]
    if (frame === undefined) continue
    if (!frame) break
    if (endpoints !== undefined && endpoints >= 3) {
      // Centroids of the triangles reached after three moves on the existing floor.
      const pairs = [[140, 21], [76, 131], [204, 131]]
      const singles = [[76, 21], [204, 21], [44, 76], [236, 76], [108, 186], [172, 186]]
      const showSingles = endpoints >= 4
      const caption = showSingles ? '丸は同じ向きに、四角は左右交互に曲がった終点です。' : '丸は出発した三角形の各頂点を半周した終点です。'
      const marks = pairs.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#b64813"/>`).join('')
        + (showSingles ? singles.map(([x, y]) => `<rect x="${x-7}" y="${y-7}" width="14" height="14" fill="#125574"/>`).join('') : '')
      const svg = frame.svg.replace('</g></svg>', marks + '</g></svg>')
      return <figure className="counting-stage-figure" data-stage={i}>
        <img alt={frame.alt + '。' + caption} src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)} />
        <figcaption>{caption}</figcaption>
      </figure>
    }
    const drawing = neutralRing ? frame.svg.replace('fill="#96e6c9"', 'fill="white"') : frame.svg
    const caption = countExcludedRoad
      ? frame.caption.replace('×のある道路1区間は通れません。', '×の区間は本来通れません。今は、あとで除く経路を数えるため、ここも通れると仮定します。')
      : frame.caption
    return <figure className="counting-stage-figure" data-stage={i}>
      <img alt={countExcludedRoad ? caption : frame.alt} src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(drawing)} />
      <figcaption>{caption}</figcaption>
    </figure>
  }
  return null
}

// Keep the real answer button focusable in a subscript, exponent or denominator.
export function PositionedBlank({ value, control }: { value: string; control: ReactElement }) {
  const split = value.lastIndexOf('\n')
  const formula = value.slice(split+1).slice(1,-1)
  const power = /^([234])\^\{□\}$/.exec(formula)
  const fraction = /^(.*?)\\dfrac\{([^{}]+)\}\{□\}$/.exec(formula)
  const left = /^(.*?)\{\}_\{□\}(\\mathrm [CP]_.*)$/.exec(formula)
  const right = /^(.*?)_\{□\}$/.exec(formula)
  return <span className="counting-positioned">
    {split >= 0 && <><WorkedText value={value.slice(0,split)} /><br /></>}
    {power ? <><InlineMath math={power[1]} /><sup>{control}</sup></>
      : fraction ? <><InlineMath math={fraction[1]} /><span className="counting-fraction">
          <InlineMath math={fraction[2]} /><span>{control}</span>
        </span></>
      : left ? <>{left[1].trim() && <InlineMath math={left[1]} />}<sub>{control}</sub><InlineMath math={left[2]} /></>
      : right ? <><InlineMath math={right[1]} /><sub>{control}</sub></>
      : control}
  </span>
}

// An equals sign at the start continues the current equation, even after a line break.
function equationGroups(lines: string[]) {
  const groups: string[][] = []
  for (const line of lines) {
    if (!groups.length || line.indexOf('=') > 0) groups.push([])
    groups[groups.length-1].push(line)
  }
  return groups
}

function Chain({ lines, start }: { lines: string[]; start: number }) {
  return <>{equationGroups(lines).map((group,i) => <div key={i} className="counting-numbered">
    <span className="counting-formula-no">{String.fromCodePoint(0x245f + start + i)}</span>
    <div className="counting-equalities">
      {group.map((line,j) => {
        const at = line.indexOf('=')
        if (at < 0) return <span key={j} className="counting-continuation"><InlineMath math={line} /></span>
        return <Fragment key={j}>
          <span className="counting-equality-left">{at > 0 && <InlineMath math={line.slice(0,at)} />}</span>
          <span>=</span>
          <span><InlineMath math={line.slice(at+1)} /></span>
        </Fragment>
      })}
    </div>
  </div>)}</>
}

export function CountingWorkedAnswer({ work, size }: { work: WorkedExample; size: number }) {
  const chart = work.chart
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const element = root.current
    if (!element || typeof window.matchMedia !== 'function') return
    const mobile = window.matchMedia('(max-width: 480px)')
    const groups = Array.from(element.querySelectorAll<HTMLElement>('.counting-equalities'))
      .filter(group => group.querySelector('.counting-equality-left .katex'))
    if (!groups.length) return

    // Test all rows in the same grid. A long substitution must not shift just
    // one equals sign away from the rest of its derivation.
    const measure = () => {
      const inline = mobile.matches && element.clientWidth > 0
      for (const group of groups) group.classList.toggle('counting-inline-left', inline)
      if (!inline) return
      const stacked = groups.filter(group =>
        group.scrollWidth > group.clientWidth + 1 ||
        Array.from(group.children).some(cell => cell.textContent !== '=' && (
          cell.scrollWidth > cell.clientWidth + 1 ||
          (cell.querySelector('.katex-html')?.getClientRects().length ?? 0) > 1
        )),
      )
      for (const group of stacked) group.classList.remove('counting-inline-left')
    }
    let width = element.clientWidth
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(() => {
      if (width === element.clientWidth) return
      width = element.clientWidth
      measure()
    })
    observer?.observe(element)
    mobile.addEventListener('change', measure)
    window.addEventListener('resize', measure)
    document.fonts?.addEventListener('loadingdone', measure)
    return () => {
      observer?.disconnect()
      mobile.removeEventListener('change', measure)
      window.removeEventListener('resize', measure)
      document.fonts?.removeEventListener('loadingdone', measure)
    }
  }, [work])
  return <div ref={root} className="counting-worked">
    <StageFigure work={work} position={size} />
    {work.parts.map((part,i) => <Fragment key={i}>
      <p className="reading-paragraph"><WorkedText value={part.before} /></p>
      <Chain lines={part.eq} start={1 + work.parts.slice(0, i).reduce((n, p) => n + equationGroups(p.eq).length, 0)} />
      {part.after && <p className="reading-paragraph"><WorkedText value={part.after} /></p>}
    </Fragment>)}
    {chart && <table><caption>{chart.caption}</caption>
      <thead><tr>{chart.rows[0].map((v,j) => <th scope="col" key={j}><WorkedText value={v} /></th>)}</tr></thead>
      <tbody>{chart.rows.slice(1).map((row,i) => <tr key={i}>{row.map((v,j) =>
        <td key={j}><WorkedText value={v} /></td>)}</tr>)}</tbody>
    </table>}
  </div>
}
