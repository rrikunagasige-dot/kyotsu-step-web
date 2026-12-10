import type { MathPracticeSourceBlank, MathPracticeSourceQuestion } from './source'
import { mathPracticeSourceQuestionId } from './quadraticReviewIdentity'

export type Copy = [ja: string, zh: string]
type Choice = [label: Copy, hint?: Copy]
type Decision = { id: string; prompt: Copy; choices: Choice[]; answer: number; explanation: Copy }
export type Part = { stem: Copy; decisions: Decision[] }

export const both = (text: string): Copy => [text, text]
export const math = (value: string): Copy => both('$' + value + '$')
export const option = (label: Copy, hint?: Copy): Choice => [label, hint]
export const decision = (id: string, prompt: Copy, answer: number, explanation: Copy, ...choices: Choice[]): Decision =>
  ({ id, prompt, answer, explanation, choices })

export type PracticeQuestion = { number: number; title: Copy; prompt: Copy; parts: Part[] }
type PracticeSection = { id: MathPracticeSourceQuestion['section']; title: Copy }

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
  entry.parts.forEach((part, index) => {
    const prefix = 'p' + (index + 1) + '-'
    part.decisions.forEach((item, step) => {
      const id = prefix + item.id
      const offset = (entry.number + index + step) % item.choices.length
      const choices = item.choices.map(([label, hint], i) => ({
        id: 'c' + (i + 1), label: label[locale], correct: i === item.answer,
        ...(i !== item.answer && hint ? { wrongReason: hint[locale] } : {}),
      }))
      const ordered = [...choices.slice(offset), ...choices.slice(0, offset)]
      blanks.push({ id, prompt: item.prompt[locale], choices: ordered, explanation: item.explanation[locale],
        skillTag: 'condition-reading', knowledgeTags: [section.id] })
      guide.push({ type: 'blank', blankId: id })
      guide.push({ type: 'content', blocks: [{ type: 'text', text: item.explanation[locale] }] })
      if (step === part.decisions.length - 1) {
        simulation.push({ id, label: '(' + (index + 1) + ')', prompt: item.prompt[locale],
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
      '(' + (index + 1) + ') ' + part.decisions.map((item) =>
        item.choices[item.answer][0][locale] + '。' + item.explanation[locale]).join(' ')).join('\n'),
  }
}
