import { validateTextbookUnits } from '../../../../domain/textbookSchema'
import { acuteTrigA1ChapterId } from './acuteTrigA1Lesson'
import source from './acuteTrigA4A5Data.json'

type TrigDecision = {
  id: string
  screen: number
  title: string
  prompt: string
  explanation: string
  hints: string[]
  answer: string
  choices?: string[]
  mode?: 'fraction' | 'radical'
}
export const acuteTrigA4A5Decisions = source as TrigDecision[]
export const acuteTrigA4A5UnitId = 'math-geometry-acute-trig-14-21'

export const [acuteTrigA4A5Unit] = validateTextbookUnits([{
  schemaVersion: '1.1',
  unitId: acuteTrigA4A5UnitId,
  revision: 1,
  status: 'published',
  subject: 'math-1a',
  title: '三角比の相互関係・余角',
  chapter: {
    chapterId: acuteTrigA1ChapterId,
    chapterNumber: '4',
    chapterTitle: '図形と計量',
    unitCode: '4A4-A5',
    orderInChapter: 3,
    sourcePages: [111, 112, 113, 114],
  },
  source: { type: 'reference', label: '啓林館 深進数学Ⅰ 第4章 図形と計量', rightsNote: '教科書ガイド p.136–139 を参照し、学習用に構成。' },
  objectives: ['三角比の相互関係を導き、余角と測量の問題に使う。'],
  sections: [{
    id: 'acute-trig-14-21', number: '1', title: '三角比の相互関係・余角', role: 'concept',
    items: acuteTrigA4A5Decisions.map(decision => ({
      id: 'a4a5-' + decision.id.toLowerCase(), label: decision.title, prompt: decision.prompt, answer: decision.answer,
      answerType: 'text', choices: decision.choices, typedAnswer: decision.mode,
    })),
  }],
}])


