import { validateTextbookUnits, type TextbookReadingBlock } from '../../../../domain/textbookSchema'
import { mathQuadraticQF01Revision3Unit } from './qf01Lesson'
import { mathQuadraticQF01Revision4Unit } from './qf01Revision4'
import { qf01Revision5Replacements } from './qf01Revision5Design'

const previous = mathQuadraticQF01Revision3Unit
const previousIds = previous.requiredInteractionRefs!
const canonicalItems = new Map(previous.sections.flatMap(section => section.items.map(item => [item.id, item] as const)))
const revision4Items = new Map(mathQuadraticQF01Revision4Unit.sections.flatMap(section => section.items.map(item => [item.id, item] as const)))
const groups = Object.entries(qf01Revision5Replacements)
const steps = groups.flatMap(([, group]) => group)

if (groups.length !== 21 || steps.length !== 34 || groups.some(([id, group]) =>
  !canonicalItems.has(id) || !group.length || group.some(({ item, template, wrongReasons }) => {
    const retained = revision4Items.get(item.id)
    return retained !== undefined && JSON.stringify(retained) !== JSON.stringify(item) ||
      retained === undefined && (!item.id.startsWith('qf01-r5-') || canonicalItems.has(item.id)) ||
      !item.choices?.includes(item.answer) ||
      item.choices.some(value => value !== item.answer && !wrongReasons[value]?.trim()) ||
      template !== undefined && (!template.includes('§0§') || template.replaceAll('§0§', '').includes('§'))
  }),
)) throw new Error('QF01_REVISION5_INTERACTION_CONTRACT')

const idsFor = (id: string) => qf01Revision5Replacements[id]?.map(({ item }) => item.id) ?? [id]
const requiredInteractionRefs = previousIds.flatMap(idsFor)
const retainedIds = requiredInteractionRefs.filter(id => revision4Items.has(id))
if (requiredInteractionRefs.length !== 48 || new Set(requiredInteractionRefs).size !== requiredInteractionRefs.length ||
  retainedIds.length !== 30 || requiredInteractionRefs.filter(id => id.startsWith('qf01-r5-')).length !== 18) {
  throw new Error('QF01_REVISION5_ORDER_CONTRACT')
}

export const mathQuadraticQF01Revision5Unit = validateTextbookUnits([{
  ...previous,
  revision: 5,
  requiredInteractionRefs,
  sections: previous.sections.map(section => ({
    ...section,
    items: section.items.flatMap(item => qf01Revision5Replacements[item.id]?.map(step => step.item) ?? [item]),
    readingFlow: section.readingFlow.flatMap((block): TextbookReadingBlock[] => {
      if (block.type !== 'paragraph' || block.parts.length !== 1 || block.parts[0].type !== 'choice') return [block]
      const { itemId } = block.parts[0]
      if (!qf01Revision5Replacements[itemId]) return [block]
      return idsFor(itemId).map(id => ({ ...block, id: id + '-registry', parts: [{ type: 'choice', itemId: id }] }))
    }),
  })),
}])[0]
