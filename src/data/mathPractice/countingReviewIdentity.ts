export function countingReviewQuestionId(problemNo: number) {
  return 'math-a-counting-review-' + String(problemNo).padStart(2, '0')
}

export function countingReviewNumber(questionId: string): number | null {
  const match = /^math-a-counting-review-0([1-7])$/.exec(questionId)
  return match ? Number(match[1]) : null
}
