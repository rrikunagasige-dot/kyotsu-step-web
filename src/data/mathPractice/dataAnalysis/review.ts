import { taxonomyLabel } from '../../../i18n/labels'
import type { Question } from '../../../domain/questionSchema'
import { byQuestion } from './catalog'

const labels: Record<string, string> = {
  'data-analysis': 'データの分析',
  reading: '読み取り',
  'condition-reading': '条件整理',
  'equation-building': '立式',
  calculation: '計算',
  'graph-reading': 'グラフ読解',
  'case-classification': '場合分け',
  unit: '単位',
  conclusion: '結論',
}

// Keep all stored keys and analytics URLs unchanged. Only translate Japanese
// tags to which an exercise from this chapter actually contributed.
export function recordLabel(tag: string, language: Parameters<typeof taxonomyLabel>[1], records: Question[]) {
  if (language === 'ja' && labels[tag] && records.some(q => byQuestion.has(q.questionId) &&
    [...q.taxonomy.knowledgeTags, ...q.taxonomy.skillTags].includes(tag))) return labels[tag]
  return taxonomyLabel(tag, language)
}
