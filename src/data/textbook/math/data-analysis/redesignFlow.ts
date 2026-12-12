import type { TextbookItem, TextbookReadingBlock, TextbookReadingPart } from '../../../../domain/textbookSchema'

export const math = (latex: string): TextbookReadingPart => ({ type: 'math', latex })
export const choice = (itemId: string): TextbookReadingPart => ({ type: 'choice', itemId })

export function paragraph(id: string, ...parts: (string | TextbookReadingPart)[]): TextbookReadingBlock {
  return { id, type: 'paragraph', parts: parts.map(part => typeof part === 'string' ? { type: 'text', text: part } : part) }
}

export function formula(id: string, ...parts: TextbookReadingPart[]): Extract<TextbookReadingBlock, { type: 'formula' }> {
  return { id, type: 'formula', parts }
}

export function fractionHole(id: string, left: string, numerator: string, itemId: string): TextbookReadingBlock {
  return { id, type: 'formula', parts: [math(numerator), choice(itemId)], denominatorChoiceId: itemId, denominatorLeftLatex: left }
}

export const heading = (id: string, text: string, exampleLabel?: string): TextbookReadingBlock => ({ id, type: 'heading', text, exampleLabel })
export const figure = (figureId: string): TextbookReadingBlock => ({ id: figureId, type: 'figure', figureId })

export function frame(exampleFrameId: string, ...blocks: TextbookReadingBlock[]): TextbookReadingBlock[] {
  return blocks.map(block => ({ ...block, exampleFrameId }))
}

export function decision(
  id: string,
  label: string,
  answer: string,
  alternatives: readonly string[],
  hint: string,
  answerType: TextbookItem['answerType'] = 'text',
): TextbookItem {
  return {
    id, label, prompt: label, answer, answerType,
    choices: [answer, ...alternatives], acceptedAnswers: [],
    scaffoldLevel: 'medium', purpose: 'relation-selection', hints: [hint],
  }
}

export function orderLessonItems<T extends { id: string }>(flow: TextbookReadingBlock[], items: readonly T[]): T[] {
  const byId = new Map(items.map(item => [item.id, item]))
  const ordered: T[] = []
  for (const block of flow) {
    if (!('parts' in block)) continue
    for (const part of block.parts) {
      if (part.type !== 'choice') continue
      const item = byId.get(part.itemId)
      if (!item) throw new Error('Missing or repeated lesson item: ' + part.itemId)
      ordered.push(item)
      byId.delete(part.itemId)
    }
  }
  if (byId.size) throw new Error('Unplaced lesson items: ' + [...byId.keys()].join(', '))
  return ordered
}
