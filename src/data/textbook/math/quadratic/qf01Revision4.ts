import { validateTextbookUnits, type TextbookReadingBlock } from '../../../../domain/textbookSchema'
import { mathQuadraticQF01Revision3Unit } from './qf01Lesson'
import { qf01Replacements } from './qf01Revision4Design'

const previous = mathQuadraticQF01Revision3Unit
const previousIds = previous.requiredInteractionRefs!
const registeredIds = new Set(previous.sections.flatMap(section => section.items.map(item => item.id)))
const replacementGroups = Object.entries(qf01Replacements)
if (replacementGroups.length !== 15 || replacementGroups.some(([id, steps]) =>
  !registeredIds.has(id) || !steps.length || steps.some(({ item, template, wrongReasons }) =>
    !item.id.startsWith('qf01-r4-') || registeredIds.has(item.id) ||
    !item.choices?.includes(item.answer) ||
    item.choices.some(value => value !== item.answer && !wrongReasons[value]) ||
    template !== undefined && template.split('§0§').length !== 2,
  ),
) || replacementGroups.flatMap(([, steps]) => steps).length !== 18) {
  throw new Error('QF01_REVISION4_INTERACTION_CONTRACT')
}

const idsFor = (id: string) => qf01Replacements[id]?.map(({ item }) => item.id) ?? [id]

export const mathQuadraticQF01Revision4Unit = validateTextbookUnits([{
  ...previous,
  revision: 4,
  requiredInteractionRefs: previousIds.flatMap(idsFor),
  sections: previous.sections.map(section => ({
    ...section,
    items: section.items.flatMap(item => qf01Replacements[item.id]?.map(step => step.item) ?? [item]),
    readingFlow: section.readingFlow.flatMap((block): TextbookReadingBlock[] => {
      if (block.type !== 'paragraph' || block.parts.length !== 1 || block.parts[0].type !== 'choice') return [block]
      const { itemId } = block.parts[0]
      if (!qf01Replacements[itemId]) return [block]
      return idsFor(itemId).map(id => ({ ...block, id: id + '-registry', parts: [{ type: 'choice', itemId: id }] }))
    }),
  })),
}])[0]
