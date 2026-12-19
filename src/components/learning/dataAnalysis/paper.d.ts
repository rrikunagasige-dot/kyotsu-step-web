import type { Decision } from '../../../data/mathPractice/dataAnalysis/catalog'

export function formatMath(text: string): string
export function setFeedback(n: Decision, state: { marks: string[] }): string
export function renderPaper(
  currentId: string, index: number, width: number, open: boolean,
  wrongIndex: number | null, selections: number[], checkSelection: boolean, revision?: number
): { source: string; header: string; solution: string; step: string; drawer: string }
