import { z } from 'zod'

const IdSchema = z.string().min(2).regex(/^[a-z0-9][a-z0-9-]*$/, 'ID は小文字英数字とハイフンで指定してください')
const PercentSchema = z.number().min(0).max(100)

export const TextbookSubjectSchema = z.enum(['physics', 'math-1a'])
export const TextbookAnswerTypeSchema = z.enum(['text', 'formula', 'number'])
export const TextbookSectionRoleSchema = z.enum(['concept', 'figure-reading', 'worked-example', 'review'])
export const TextbookQuestionPurposeSchema = z.enum([
  'concept-formation',
  'representation-link',
  'definition',
  'solution-planning',
  'transfer',
  'relation-selection',
  'physical-condition',
  'graph-reading',
  'elimination',
  'factorization',
  'causal-reasoning',
])
export const TextbookScaffoldLevelSchema = z.enum(['strong', 'medium', 'light'])

export const TextbookItemSchema = z.object({
  id: IdSchema,
  label: z.string().min(1),
  prompt: z.string().min(1),
  answer: z.string().min(1),
  acceptedAnswers: z.array(z.string().min(1)).default([]),
  answerType: TextbookAnswerTypeSchema.default('text'),
  choices: z.array(z.string().min(1)).min(2).optional(),
  purpose: TextbookQuestionPurposeSchema.optional(),
  scaffoldLevel: TextbookScaffoldLevelSchema.default('strong'),
  hints: z.array(z.string().min(1)).max(3).default([]),
  wrongChoiceHints: z.record(z.string().min(1), z.string().min(1)).optional(),
  unit: z.string().optional(),
})

export const TextbookFigureOverlaySchema = z.object({
  id: IdSchema,
  itemId: IdSchema,
  mode: z.enum(['mask', 'hotspot']).default('mask'),
  x: PercentSchema,
  y: PercentSchema,
  width: z.number().positive().max(100),
  height: z.number().positive().max(100),
  reveal: z.enum(['after-answer', 'always']).default('after-answer'),
  ariaLabel: z.string().min(1).optional(),
  interactive: z.boolean().optional(),
})

export const TextbookFigureSchema = z.object({
  id: IdSchema,
  src: z.string().min(1),
  alt: z.string().min(1),
  caption: z.string().optional(),
  answerLayers: z.object({
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    images: z.array(z.object({
      id: IdSchema,
      src: z.string().min(1),
      alt: z.string().min(1),
      afterItemIds: z.array(IdSchema).min(1),
    })).min(1),
  }).optional(),
  overlays: z.array(TextbookFigureOverlaySchema).default([]),
})

export const TextbookReadingPartSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), text: z.string().min(1) }),
  z.object({ type: z.literal('term'), text: z.string().min(1) }),
  z.object({ type: z.literal('math'), latex: z.string().min(1) }),
  z.object({ type: z.literal('choice'), itemId: IdSchema }),
])

const TextbookAxisRowSchema = z.object({
  left: z.array(z.number().int().nonnegative()),
  relation: z.string().min(1).optional(),
  right: z.array(z.number().int().nonnegative()),
  continuation: z.boolean().optional(),
})

export const TextbookReadingBlockSchema = z.discriminatedUnion('type', [
  z.object({ id: IdSchema, type: z.literal('heading'), text: z.string().min(1), exampleFrameId: IdSchema.optional(), exampleLabel: z.string().min(1).optional() }),
  z.object({
    id: IdSchema,
    type: z.literal('marker'),
    kind: z.enum(['example', 'proof', 'check', 'summary', 'solution']),
    text: z.string().min(1),
    exampleFrameId: IdSchema.optional(),
  }),
  z.object({
    id: IdSchema,
    type: z.literal('dialogue'),
    speaker: z.enum(['hanako', 'taro', 'teacher']),
    text: z.string().min(1),
  }),
  z.object({ id: IdSchema, type: z.literal('paragraph'), parts: z.array(TextbookReadingPartSchema).min(1), derivationId: IdSchema.optional(), hideAfterItemId: IdSchema.optional(), exampleFrameId: IdSchema.optional() }),
  z.object({
    id: IdSchema,
    type: z.literal('formula'),
    parts: z.array(TextbookReadingPartSchema).min(1),
    derivationId: IdSchema.optional(),
    hideAfterItemId: IdSchema.optional(),
    equationNumber: z.number().int().positive().optional(),
    exampleFrameId: IdSchema.optional(),
    denominatorChoiceId: IdSchema.optional(),
    denominatorLeftLatex: z.string().min(1).optional(),
    numeratorChoiceId: IdSchema.optional(),
    exponentChoiceId: IdSchema.optional(),
    axisRows: z.array(TextbookAxisRowSchema).min(1).optional(),
  }),
  z.object({ id: IdSchema, type: z.literal('figure'), figureId: IdSchema, hideAfterItemId: IdSchema.optional(), exampleFrameId: IdSchema.optional() }),
  z.object({ id: IdSchema, type: z.literal('note'), text: z.string().min(1), derivationId: IdSchema.optional() }),
])

export const TextbookSectionSchema = z.object({
  id: IdSchema,
  number: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  role: TextbookSectionRoleSchema.optional(),
  figures: z.array(TextbookFigureSchema).default([]),
  readingFlow: z.array(TextbookReadingBlockSchema).default([]),
  items: z.array(TextbookItemSchema).min(1),
})

export const TextbookChapterMetaSchema = z.object({
  chapterId: IdSchema,
  chapterNumber: z.string().min(1),
  chapterTitle: z.string().min(1),
  unitCode: z.string().regex(/^[0-9]+[A-Z][A-Z0-9-]*$/, 'unitCode は 1A や 3SET のように指定してください'),
  orderInChapter: z.number().int().positive(),
  sourcePages: z.array(z.number().int().positive()).min(1),
})

const TextbookUnitBaseSchema = z.object({
  schemaVersion: z.enum(['1.0', '1.1']),
  unitId: IdSchema,
  revision: z.number().int().positive(),
  status: z.enum(['draft', 'review', 'published']),
  subject: TextbookSubjectSchema,
  chapter: TextbookChapterMetaSchema.optional(),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  source: z.object({
    type: z.enum(['original', 'licensed', 'reference']),
    label: z.string().min(1),
    rightsNote: z.string().optional(),
  }),
  objectives: z.array(z.string().min(1)).min(1),
  sections: z.array(TextbookSectionSchema).min(1),
})

function normalizeChoiceValue(value: string) {
  return value
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/[\s\u3000]/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/[{}]/g, '')
    .replace(/\\/g, '')
    .replace(/[⃗→]/g, '')
}

export const TextbookUnitSchema = TextbookUnitBaseSchema.superRefine((unit, context) => {
  const sectionIds = new Set<string>()
  const itemIds = new Set<string>()
  const overlayIds = new Set<string>()

  if (unit.schemaVersion === '1.1') {
    if (!unit.chapter) {
      context.addIssue({ code: 'custom', path: ['chapter'], message: 'schemaVersion 1.1 には chapter metadata が必要です' })
    } else {
      const pages = unit.chapter.sourcePages
      if (new Set(pages).size !== pages.length || pages.some((page, index) => index > 0 && page <= pages[index - 1])) {
        context.addIssue({ code: 'custom', path: ['chapter', 'sourcePages'], message: 'sourcePages は重複のない昇順で指定してください' })
      }
    }
  }

  for (const [sectionIndex, section] of unit.sections.entries()) {
    if (sectionIds.has(section.id)) context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'id'], message: 'section id が重複しています' })
    sectionIds.add(section.id)

    if (unit.schemaVersion === '1.1' && !section.role) {
      context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'role'], message: 'schemaVersion 1.1 の section には role が必要です' })
    }

    const sectionItemIds = new Set(section.items.map((item) => item.id))
    const figureIds = new Set(section.figures.map((figure) => figure.id))
    const referencedItems = new Set<string>()

    for (const [itemIndex, item] of section.items.entries()) {
      if (itemIds.has(item.id)) context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'items', itemIndex, 'id'], message: 'item id が重複しています' })
      itemIds.add(item.id)

      if (item.wrongChoiceHints) {
        const answer = normalizeChoiceValue(item.answer)
        const wrongChoices = new Set(item.choices?.map(normalizeChoiceValue).filter(choice => choice !== answer))
        const hintChoices = Object.keys(item.wrongChoiceHints).map(normalizeChoiceValue)
        if (!wrongChoices.size || hintChoices.length !== wrongChoices.size ||
            new Set(hintChoices).size !== hintChoices.length || hintChoices.some(choice => !wrongChoices.has(choice))) {
          context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'items', itemIndex, 'wrongChoiceHints'], message: '個別ヒントは明示された誤答ごとに1件ずつ指定してください' })
        }
      }

      if (unit.schemaVersion === '1.1' && unit.status === 'published') {
        if (!item.choices?.length) {
          context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'items', itemIndex, 'choices'], message: '公開済み schemaVersion 1.1 item には明示的な choices が必要です' })
        } else {
          const normalizedChoices = item.choices.map(normalizeChoiceValue)
          if (new Set(normalizedChoices).size !== normalizedChoices.length) {
            context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'items', itemIndex, 'choices'], message: 'choices に実質的な重複があります' })
          }
          const answer = normalizeChoiceValue(item.answer)
          if (normalizedChoices.filter((choice) => choice === answer).length !== 1) {
            context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'items', itemIndex, 'choices'], message: '正解 answer は choices に1回だけ含めてください' })
          }
        }
      }
    }

    section.figures.forEach((figure, figureIndex) => {
      const layerIds = new Set<string>()
      figure.answerLayers?.images.forEach((layer, layerIndex) => {
        const layerPath = ['sections', sectionIndex, 'figures', figureIndex, 'answerLayers', 'images', layerIndex]
        if (layerIds.has(layer.id)) {
          context.addIssue({ code: 'custom', path: [...layerPath, 'id'], message: '同じ図に重ね画像のIDが重複しています' })
        }
        layerIds.add(layer.id)
        layer.afterItemIds.forEach((itemId, itemIndex) => {
          if (!sectionItemIds.has(itemId)) {
            context.addIssue({
              code: 'custom', path: [...layerPath, 'afterItemIds', itemIndex], message: `存在しない item 参照: ${itemId}`,
            })
          }
        })
      })
      figure.overlays.forEach((overlay, overlayIndex) => {
        if (overlayIds.has(overlay.id)) {
          context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'figures', figureIndex, 'overlays', overlayIndex, 'id'], message: `overlay id が重複しています: ${overlay.id}` })
        }
        overlayIds.add(overlay.id)

        if (!sectionItemIds.has(overlay.itemId)) {
          context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'figures', figureIndex, 'overlays', overlayIndex, 'itemId'], message: `存在しない item 参照: ${overlay.itemId}` })
        } else {
          referencedItems.add(overlay.itemId)
        }

        if (overlay.x + overlay.width > 100) {
          context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'figures', figureIndex, 'overlays', overlayIndex, 'width'], message: 'overlay が画像の右端を超えています' })
        }
        if (overlay.y + overlay.height > 100) {
          context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'figures', figureIndex, 'overlays', overlayIndex, 'height'], message: 'overlay が画像の下端を超えています' })
        }
      })
    })

    section.readingFlow.forEach((block, blockIndex) => {
      if (block.type === 'figure' && !figureIds.has(block.figureId)) {
        context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'readingFlow', blockIndex, 'figureId'], message: `存在しない figure 参照: ${block.figureId}` })
      }

      if ('hideAfterItemId' in block && block.hideAfterItemId) {
        const containsInteraction = block.type === 'paragraph' || block.type === 'formula'
          ? block.parts.some(part => part.type === 'choice')
          : section.figures.some(figure => figure.id === block.figureId && figure.overlays.length > 0)
        const replacesDenominator = block.type === 'formula'
          && block.hideAfterItemId === block.denominatorChoiceId
          && block.parts.every(part => part.type !== 'choice' || part.itemId === block.denominatorChoiceId)
        if (!sectionItemIds.has(block.hideAfterItemId) || (containsInteraction && !replacesDenominator)) {
          context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'readingFlow', blockIndex, 'hideAfterItemId'], message: '表示条件には同じ節の設問を指定し、回答操作を含まないブロックに付けてください' })
        }
      }
      if (block.type === 'formula') {
        const structuredChoices = [
          ['denominatorChoiceId', block.denominatorChoiceId],
          ['numeratorChoiceId', block.numeratorChoiceId],
          ['exponentChoiceId', block.exponentChoiceId],
        ].filter(([, itemId]) => itemId !== undefined)
        const slots = block.parts.filter(part => part.type === 'choice')
        const [entry] = structuredChoices
        if (entry && (structuredChoices.length !== 1 || block.axisRows
          || block.parts.length !== 2 || block.parts[0]?.type !== 'math'
          || slots.length !== 1 || slots[0].itemId !== entry[1])) {
          context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'readingFlow', blockIndex, entry[0] ?? 'parts'], message: '表示用の数式と、指定された穴を一つずつ指定してください' })
        }
      }
      if (block.type === 'formula' && block.axisRows) {
        const indexes = block.axisRows.flatMap(row => [...row.left, ...row.right])
        const validParts = indexes.length === block.parts.length && new Set(indexes).size === indexes.length
          && indexes.every(index => block.parts[index]?.type === 'math' || block.parts[index]?.type === 'choice')
        if (!validParts) {
          context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'readingFlow', blockIndex, 'axisRows'], message: '各数式と穴は、式列内で一度ずつ参照してください' })
        }
      }
      if (block.type === 'paragraph' || block.type === 'formula') {
        block.parts.forEach((part, partIndex) => {
          if (part.type !== 'choice') return
          if (!sectionItemIds.has(part.itemId)) {
            context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'readingFlow', blockIndex, 'parts', partIndex, 'itemId'], message: `存在しない item 参照: ${part.itemId}` })
          } else {
            referencedItems.add(part.itemId)
          }
        })
      }
    })

    if (section.readingFlow.length > 0 || section.figures.some((figure) => figure.overlays.length > 0)) {
      section.items.forEach((item, itemIndex) => {
        if (!referencedItems.has(item.id)) {
          context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'items', itemIndex, 'id'], message: 'readingFlow または figure overlay から参照されていません' })
        }
      })
    }
  }
})

export type TextbookUnit = z.infer<typeof TextbookUnitSchema>
export type TextbookSection = z.infer<typeof TextbookSectionSchema>
export type TextbookItem = z.infer<typeof TextbookItemSchema>
export type TextbookFigure = z.infer<typeof TextbookFigureSchema>
export type TextbookFigureOverlay = z.infer<typeof TextbookFigureOverlaySchema>
export type TextbookReadingPart = z.infer<typeof TextbookReadingPartSchema>
export type TextbookReadingBlock = z.infer<typeof TextbookReadingBlockSchema>

export function validateTextbookUnits(input: unknown): TextbookUnit[] {
  return z.array(TextbookUnitSchema).parse(input)
}
