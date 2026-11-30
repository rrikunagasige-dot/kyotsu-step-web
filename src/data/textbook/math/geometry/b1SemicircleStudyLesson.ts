import { validateTextbookUnits } from '../../../../domain/textbookSchema'
import { acuteTrigA1ChapterId } from './acuteTrigA1Lesson'
import source from './b1SemicircleStudyData.json'

export const b1SemicircleDecisions = source
export const b1SemicircleUnitId = 'math-geometry-trig-extension-22-29'

export const [b1SemicircleUnit] = validateTextbookUnits([{
  schemaVersion: '1.1',
  unitId: b1SemicircleUnitId,
  revision: 1,
  status: 'published',
  subject: 'math-1a',
  title: '三角比の拡張・上半円と補角',
  chapter: {
    chapterId: acuteTrigA1ChapterId,
    chapterNumber: '4',
    chapterTitle: '図形と計量',
    unitCode: '4B1',
    orderInChapter: 4,
    sourcePages: [115, 116, 117, 118],
  },
  source: {
    type: 'reference',
    label: '啓林館 深進数学Ⅰ 第4章 図形と計量',
    rightsNote: '指定ガイド p.140–141 を参照し、学習用に構成。',
  },
  objectives: ['上半円の点の座標から三角比を求め、三角比の値の範囲と補角の関係を説明する。'],
  sections: [{
    id: 'trig-extension-22-29',
    number: '1',
    title: '三角比の拡張・上半円と補角',
    role: 'concept',
    items: b1SemicircleDecisions.map(decision => ({
      id: 'b1-' + decision.id.toLowerCase(),
      label: decision.title,
      prompt: decision.prompt,
      answerType: 'text',
      answer: decision.answer,
      choices: decision.choices,
    })),
  }],
}])
