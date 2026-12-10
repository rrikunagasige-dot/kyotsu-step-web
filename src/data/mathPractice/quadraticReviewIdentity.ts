import type { MathPracticeSectionId } from './catalog'

export function quadraticReviewLetter(section?: MathPracticeSectionId) {
  if (section === 'quadratic-review-a') return 'a'
  if (section === 'quadratic-review-b') return 'b'
  return null
}

export function mathPracticeSourceQuestionId(number: number, section?: MathPracticeSectionId) {
  const review = quadraticReviewLetter(section)
  return review
    ? 'math-practice-quadratic-review-' + review + '-' + number
    : 'math-practice-' + String(number).padStart(3,'0')
}

export function quadraticReviewPosition(questionId: string) {
  const match = /^math-practice-quadratic-review-([ab])-(\d{2})$/.exec(questionId)
  if (!match) return null
  const number = Number(match[2])
  if (match[1] === 'a' && number >= 13 && number <= 19) return { section: 'quadratic-review-a' as const, number }
  if (match[1] === 'b' && number >= 20 && number <= 25) return { section: 'quadratic-review-b' as const, number }
  return null
}
