import type { MathPracticeSourceBlank, MathPracticeSourceQuestion } from './source'
import { mathPracticeSourceQuestionId, quadraticReviewLetter } from './quadraticReviewIdentity'
import { practicePrompt } from './quadraticPracticePrompts'

export type Copy = [ja: string, zh: string]
type Choice = [label: Copy, hint?: Copy]
type Derivation = {
  before?: Copy[]
  expression?: [prefix: string, suffix?: string]
  after?: Copy[]
}
type Decision = { id: string; prompt: Copy; choices: Choice[]; answer: number; explanation: Copy; derivation?: Derivation }
export type Part = { stem: Copy; decisions: Decision[] }

export const both = (text: string): Copy => [text, text]
export const math = (value: string): Copy => both('$' + value + '$')
export const option = (label: Copy, hint?: Copy): Choice => [label, hint]
export const decision = (id: string, prompt: Copy, answer: number, explanation: Copy, ...choices: Choice[]): Decision =>
  ({ id, prompt, answer, explanation, choices })

export function withDerivation(item: Decision, derivation: Derivation): Decision {
  return derivation.before?.length || derivation.expression || derivation.after?.length
    ? { ...item, derivation }
    : item
}

function expressionLabel(expression: Derivation['expression'], label: string): string {
  const latex = /^\$([^$]+)\$$/.exec(label)?.[1]
  return expression && latex !== undefined
    ? '$' + [expression[0], latex, expression[1]].filter(Boolean).join(' ') + '$'
    : label
}

export type PracticeQuestion = { number: number; title: Copy; prompt: Copy; parts: Part[] }
type PracticeSection = { id: MathPracticeSourceQuestion['section']; title: Copy }

export type PracticePartRevisions = Record<number, Record<number, (part: Part) => Part>>

export function applyPracticePartRevisions(questions: PracticeQuestion[], revisions: PracticePartRevisions): PracticeQuestion[] {
  return questions.map(question => {
    const revision = revisions[question.number]
    if (!revision) return question
    return { ...question, parts: question.parts.map((part, index) => revision[index + 1]?.(part) ?? part) }
  })
}

export function revisePracticePart(part: Part, spec: {
  steps?: Record<string, Derivation>
  insertBefore?: Record<string, Decision[]>
}): Part {
  return { ...part, decisions: part.decisions.flatMap(item => [
    ...(spec.insertBefore?.[item.id] ?? []),
    spec.steps?.[item.id] ? withDerivation(item, spec.steps[item.id]) : item,
  ]) }
}

export const practiceTargets = (questions: PracticeQuestion[], section?: PracticeSection['id']) => Object.fromEntries(questions.map(({ number, parts }) => [
  mathPracticeSourceQuestionId(number, section),
  parts.map((part, i) => ({
    id: 'p' + (i + 1),
    kicker: { ja: '小問 ' + (i + 1), zh: '小题 ' + (i + 1) },
    label: { ja: part.stem[0], zh: part.stem[1] },
    blankIds: part.decisions.map((entry) => 'p' + (i + 1) + '-' + entry.id),
  })),
]))

export function createPracticeQuestion(entry: PracticeQuestion, locale: 0 | 1, section: PracticeSection): MathPracticeSourceQuestion {
  const problem: MathPracticeSourceQuestion['problem'] = [
    { type: 'text', text: entry.prompt[locale] },
    ...entry.parts.map((part, index) => ({ type: 'text' as const, text: '(' + (index + 1) + ') ' + part.stem[locale] })),
  ]
  const guide: MathPracticeSourceQuestion['guide'] = []
  const blanks: MathPracticeSourceBlank[] = []
  const simulation: MathPracticeSourceQuestion['simulation'] = []
  const key = (quadraticReviewLetter(section.id)?.toUpperCase() ?? '') + entry.number
  entry.parts.forEach((part, index) => {
    const prefix = 'p' + (index + 1) + '-'
    part.decisions.forEach((item, step) => {
      const id = prefix + item.id
      const learnerPrompt = practicePrompt(key, id, item.prompt)[locale]
      const offset = (entry.number + index + step) % item.choices.length
      const choices = item.choices.map(([label, hint], i) => ({
        id: 'c' + (i + 1), label: label[locale], correct: i === item.answer,
        ...(i !== item.answer && hint ? { wrongReason: hint[locale] } : {}),
      }))
      const ordered = [...choices.slice(offset), ...choices.slice(0, offset)]
      const derivation = item.derivation
      blanks.push({ id, prompt: learnerPrompt, choices: ordered, explanation: item.explanation[locale],
        ...(derivation && { derivation: {
          before: derivation.before?.map((line) => line[locale]),
          expression: derivation.expression,
          after: derivation.after?.map((line) => line[locale]),
        } }),
        skillTag: 'condition-reading', knowledgeTags: [section.id] })
      guide.push({ type: 'blank', blankId: id })
      guide.push({ type: 'content', blocks: [{ type: 'text', text: item.explanation[locale] }] })
      if (step === part.decisions.length - 1) {
        const expression = derivation?.expression
        const prompt = expression ? learnerPrompt + ' ' + expressionLabel(expression, '$\\square$') : learnerPrompt
        simulation.push({ id, label: '(' + (index + 1) + ')', prompt,
          answerType: 'single-choice', choices: ordered, score: 1, estimatedSeconds: 45,
          knowledgeTags: [section.id], skillTags: ['condition-reading'] })
      }
    })
  })
  return {
    problemNo: entry.number, section: section.id, sectionTitle: section.title[locale],
    title: entry.title[locale], estimatedSeconds: entry.parts.length * 90,
    knowledgeTags: [section.id], skillTags: ['condition-reading'],
    problem, guide, blanks, simulation,
    fullExplanation: entry.parts.map((part, index) =>
      '(' + (index + 1) + ') ' + part.decisions.flatMap((item) => [
        ...(item.derivation?.before?.map((line) => line[locale]) ?? []),
        expressionLabel(item.derivation?.expression, item.choices[item.answer][0][locale]) + '。',
        ...(item.derivation?.after?.map((line) => line[locale]) ?? []),
        item.explanation[locale],
      ]).join(' ')).join('\n'),
  }
}
