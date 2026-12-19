import type { LearningBlank, Question } from '../../../domain/questionSchema'
import type { LearningSession } from '../../../domain/attempts'
import raw from './chapter.json'
import legacy from './legacy.json'
import beforeP057 from './beforeP057.json'
import beforeP058 from './beforeP058.json'
import beforeP060 from './beforeP060.json'
import beforeP061 from './beforeP061.json'

export const topics = [
  { id: 'organize', title: 'データを整理する', flow: '度数分布・代表値・箱ひげ図・分散' },
  { id: 'relation', title: 'データの関係を読む', flow: '散布図・相関係数・2つの変量の変換' },
  { id: 'inference', title: 'データから判断する', flow: '実験の結果・確率・仮説検定の考え方' },
] as const
export type TopicId = typeof topics[number]['id']

export type Option = { value: string; statement?: string; checked?: boolean; ifWrong: string }
export type Decision = {
  id: string
  kind: string
  stage: number
  type?: string
  skill: string
  question?: string
  correct: string
  form: string
  reveal: string
  options: Option[]
  pick?: number | null
  coord?: number[][]
}
export type Exercise = {
  id: string
  label: string
  title: string
  ref: Record<string, string>
  goal: string
  task: string
  prior: string
  answer: string
  nodes: Decision[]
  refs: string[][]
  material?: string
  given?: string
  pilot?: boolean
  steps?: { heading: string; show: string }[]
  wait: boolean
}

const imagePaths: Record<string, string> = raw.images
export const paperContent = {
  ...raw,
  images: Object.fromEntries(Object.entries(imagePaths).map(([key, file]) => [key, import.meta.env.BASE_URL + file])),
  labels: raw.labels as Record<string, string>,
}
export const exercises: Exercise[] = raw.questions
export const setupPath = '/learning/setup?mode=practice&subject=math-1a&exercise=basic&chapter=data-analysis'
export const questionKey = (ex: Exercise) => 'math-practice-' + ex.ref['設計用ID'].toLowerCase()
export const blankKey = (n: Decision) => n.id.toLowerCase()
export const optionKey = (index: number) => 'c' + (index + 1)
export const byCode = new Map(exercises.map(ex => [ex.id, ex]))
export const byQuestion = new Map(exercises.map(ex => [questionKey(ex), ex]))
export const forTopic = (topic: TopicId) => {
  const heading = topics.find(t => t.id === topic)?.title
  return exercises.filter(ex => ex.ref['入口案'] === heading)
}

function text(id: string, value: string) {
  return [{ type: 'text' as const, id, text: value }]
}

function skillFor(node: Decision, last: boolean): LearningBlank['skillTag'] {
  if (node.kind.startsWith('point') || /柱|図|軸|ひげ|順位|目盛/.test(node.skill)) return 'graph-reading'
  if (node.kind === 'multi' || last) return 'conclusion'
  if (/境|条件|未満|以上/.test(node.skill)) return 'condition-reading'
  if (/場合|候補|分け/.test(node.skill)) return 'case-classification'
  if (/単位/.test(node.skill)) return 'unit'
  if (/式|展開|方向/.test(node.skill)) return 'equation-building'
  if (/合計|平均|偏差|2乗|四捨五入|分散|確率|度数/.test(node.skill)) return 'calculation'
  return 'reading'
}

function adapt(ex: Exercise, revision: number): Question {
  const questionId = questionKey(ex)
  const topic = topics.find(t => t.title === ex.ref['入口案'])!
  const knowledgeTags = ['data-analysis']
  const blanks: Record<string, LearningBlank> = {}
  const ids = ex.nodes.map(blankKey)
  ex.nodes.forEach((n, i) => {
    const id = ids[i]
    const multi = n.kind === 'multi'
    const options = n.options.map((o, j) => ({
      id: optionKey(j),
      content: text(`${id}-o${j}`, o.statement ? o.value + '　' + o.statement : o.value),
      misconceptionTags: [],
      wrongReason: o.ifWrong ? text(`${id}-r${j}`, o.ifWrong) : [],
    }))
    const correctOptionIds = n.options.flatMap((o, j) =>
      (multi ? o.checked : o.value === n.correct) ? [optionKey(j)] : [])
    blanks[id] = {
      id, answerType: multi ? 'multi-choice' : 'single-choice',
      prompt: n.question || n.skill, options, correctOptionIds, knowledgeTags,
      skillTag: skillFor(n, i + 1 === ids.length), explanation: text(id + '-why', n.reveal),
    }
  })
  const skills = Array.from(new Set(Object.values(blanks).map(b => b.skillTag)))
  // The shared Question contract requires a check item. This bank is only registered
  // in ordinary practice and its own history, never in simulation or exam setup.
  const last = ex.nodes[ids.length - 1]
  const final = blanks[blankKey(last)]
  return {
    schemaVersion: '1.0', revision, status: 'review', subject: 'math-1a', unitType: 'small-question',
    questionId, title: ex.label + '　' + ex.title,
    source: { type: 'reference', label: '4STEP 数学Ⅰ 第5章 ' + ex.ref['冊子頁'] + '頁 ' + ex.label },
    taxonomy: { majorUnit: 'data-analysis', minorUnit: 'data-' + topic.id, knowledgeTags, skillTags: skills },
    difficulty: /章末|研究|発展/.test(ex.ref['原本区分']) ? 'advanced' : 'standard',
    examLevel: 'foundation', estimatedSeconds: ids.length * 30, assets: [],
    stem: text('da-task', ex.task),
    learning: {
      presentation: 'standard', solutionFlow: ids.map(id => ({ id: id + '-flow', type: 'blank', blankId: id })),
      blanks, variants: { detailed: ids, standard: ids, selfCheck: ids },
    },
    simulation: {
      material: text('da-info', ex.task),
      items: [{ id: 'da-check', label: ex.label, prompt: text('da-prompt', final.prompt),
        answerType: last.kind === 'multi' ? 'multi-choice' : 'single-choice',
        options: last.options.map((o, i) => ({ id: optionKey(i), content: text('da-alt-' + i, o.value) })),
        correctOptionIds: final.correctOptionIds, tolerance: 0, score: 1, estimatedSeconds: 30, knowledgeTags, skillTags: [final.skillTag] }],
    },
    fullExplanation: text('da-finished', ex.answer),
    relatedQuestions: { sameKnowledge: [], sameMethod: [], reinforcement: [] },
  }
}

const prior: Exercise[] = legacy
const previous = new Map(prior.map(ex => [questionKey(ex), ex]))
const saved: Exercise[] = [...beforeP057, ...beforeP058, ...beforeP060]
const beforeChanges = new Map(saved.map(ex => [questionKey(ex), ex]))
const intermediate = new Map<string, Exercise>()
for (const ex of beforeP061 as Exercise[]) {
  const id = questionKey(ex)
  if (beforeChanges.has(id)) intermediate.set(id, ex)
  else beforeChanges.set(id, ex)
}
export const intermediatePaper = { ...paperContent, questions: exercises.map(ex => intermediate.get(questionKey(ex)) ?? ex) }
export const priorPracticePaper = { ...paperContent, edition: 'P-033-local', questions: exercises.map(ex => beforeChanges.get(questionKey(ex)) ?? ex) }
export const previousPaper = { ...paperContent, edition: 'P-004', questions: priorPracticePaper.questions.map(ex => previous.get(questionKey(ex)) ?? ex) }
export const pending = new Set<string>()
export const ready = (ex: Exercise) => !pending.has(ex.id)
// These edits affect guided practice only. Keep the existing written-work keys.
export const writtenRevision = (id: string) => previous.has(id) ? 2 : 1
export const currentRevision = (id: string) => writtenRevision(id) + (beforeChanges.has(id) ? 1 : 0) + (intermediate.has(id) ? 1 : 0)

export function exerciseFor(id: string, revision: number) {
  if (revision === 1 && previous.has(id)) return previous.get(id)
  if (revision === writtenRevision(id) && beforeChanges.has(id)) return beforeChanges.get(id)
  if (revision === writtenRevision(id) + 1 && intermediate.has(id)) return intermediate.get(id)
  return revision === currentRevision(id) ? byQuestion.get(id) : undefined
}

const adapted = new Map<string, Question>()
export function dataQuestion(id: string, revision = currentRevision(id)): Question | undefined {
  const ex = exerciseFor(id, revision)
  if (!ex) return
  const cacheKey = revision + ':' + id
  const existing = adapted.get(cacheKey)
  if (existing) return existing
  const next = adapt(ex, revision)
  adapted.set(cacheKey, next)
  return next
}

// Keep the latest run per subquestion. An intentional retry leaves every completed attempt intact.
export function latestRuns(sessions: Record<string, LearningSession>) {
  const latest = new Map<string, LearningSession>()
  for (const run of Object.values(sessions)) {
    const ex = exerciseFor(run.questionId, run.questionRevision)
    if (!ex) continue
    if ((latest.get(ex.id)?.startedAt ?? -1) <= run.startedAt) latest.set(ex.id, run)
  }
  return latest
}

export type Draft = { blankId: string; selected: string[] }
export type DataSession = LearningSession & { dataDraft?: Draft }
