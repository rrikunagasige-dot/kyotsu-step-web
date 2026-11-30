import { ConstructionInteractionV2Schema } from './constructionReadingV2'
import { z } from 'zod'
import { ConstructionInteractionSchema } from './constructionReading'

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
  typedAnswer: z.enum(['fraction', 'radical']).optional(),
  purpose: TextbookQuestionPurposeSchema.optional(),
  scaffoldLevel: TextbookScaffoldLevelSchema.default('strong'),
  choiceCount: z.number().int().min(2).max(4).optional(),
  hints: z.array(z.string().min(1)).max(3).default([]),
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
  overlays: z.array(TextbookFigureOverlaySchema).default([]),
})

export const TextbookReadingPartSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), text: z.string().min(1), semanticId: IdSchema.optional() }),
  z.object({ type: z.literal('term'), text: z.string().min(1), semanticId: IdSchema.optional(), usage: z.enum(['first_definition', 'recall', 'ordinary']).optional() }),
  z.object({ type: z.literal('math'), latex: z.string().min(1), semanticId: IdSchema.optional() }),
  z.object({ type: z.literal('choice'), itemId: IdSchema, semanticId: IdSchema.optional() }),
])

export const TextbookReadingBlockSchema = z.discriminatedUnion('type', [
  z.object({ id: IdSchema, type: z.literal('heading'), text: z.string().min(1) }),
  z.object({
    id: IdSchema,
    type: z.literal('marker'),
    kind: z.enum(['example', 'proof', 'check', 'summary']),
    text: z.string().min(1),
  }),
  z.object({
    id: IdSchema,
    type: z.literal('dialogue'),
    speaker: z.enum(['hanako', 'taro', 'teacher']),
    text: z.string().min(1),
  }),
  z.object({ id: IdSchema, type: z.literal('paragraph'), parts: z.array(TextbookReadingPartSchema).min(1), derivationId: IdSchema.optional() }),
  z.object({ id: IdSchema, type: z.literal('formula'), parts: z.array(TextbookReadingPartSchema).min(1), derivationId: IdSchema.optional() }),
  z.object({ id: IdSchema, type: z.literal('figure'), figureId: IdSchema }),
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

const NestedPartIdSchema = z.string().regex(/^[a-z0-9][a-z0-9-]*::[A-Za-z][A-Za-z0-9-]*$/)
const NestedContractSchema = z.object({
  compiledHash: z.string().regex(/^[a-f0-9]{64}$/),
  parents: z.array(z.object({ nodeId: IdSchema, sectionId: IdSchema, parts: z.array(z.object({ id: NestedPartIdSchema, expected: z.string().min(1) })).min(1) })).min(1),
})
// Unit-level refinement permits empty items only for the explicit N09/N10 contract.
// Standalone TextbookSectionSchema keeps its historical minimum of one.
const UnitSectionSchema = TextbookSectionSchema.extend({ items: z.array(TextbookItemSchema) })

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
  sections: z.array(UnitSectionSchema).min(1),
  constructionLessonVersion: z.literal('n0910/1').optional(),
  nestedContract: NestedContractSchema.optional(),
  constructionItems: z.array(ConstructionInteractionSchema).optional(),
  constructionItemsV2: z.array(ConstructionInteractionV2Schema).optional(),
  revisionMigration: z.object({fromRevision:z.number().int(), preservedInteractionIds:z.array(IdSchema), meaningFingerprints:z.record(z.string(),z.object({from:IdSchema,to:IdSchema}))}).optional(),
  requiredInteractionRefs: z.array(IdSchema).min(1).optional(),
  workedReuseRefs: z.array(IdSchema).length(1).optional(),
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
  const nested = unit.constructionLessonVersion === 'n0910/1' ? unit.nestedContract?.parents ?? [] : []
  const validNestedUnit = unit.subject === 'math-1a' && (unit.unitId === 'math-numbers-expressions-n09' && (unit.revision === 4 || unit.revision === 5 || unit.revision === 6 || unit.revision === 7 || unit.revision === 8 || unit.revision === 9 || unit.revision === 10) || unit.unitId === 'math-numbers-expressions-n10' && (unit.revision === 3 || unit.revision === 4 || unit.revision === 5 || unit.revision === 6))
  if (Boolean(unit.constructionLessonVersion) !== Boolean(unit.nestedContract) || unit.constructionLessonVersion && !validNestedUnit) context.addIssue({ code: 'custom', path: ['nestedContract'], message: '新版N09/N10の明示版と実部品契約を一緒に指定してください' })
  for (const parent of nested) if (!unit.sections.some(section => section.id === parent.sectionId)) context.addIssue({ code: 'custom', path: ['nestedContract'], message: '入れ子式の親が参照するsectionが存在しません' })
  const ordinaryIds = unit.sections.flatMap(s => s.items.map(i => i.id)), constructions = [...unit.constructionItems ?? [], ...unit.constructionItemsV2 ?? []], allIds = [...ordinaryIds, ...constructions.map(i => i.id), ...nested.map(parent => parent.nodeId)]
  if ((constructions.length || nested.length) && !unit.requiredInteractionRefs) context.addIssue({ code: 'custom', path: ['requiredInteractionRefs'], message: '式組立を含む単元には全親の進度契約が必要です' })
  if (new Set(allIds).size !== allIds.length) context.addIssue({ code: 'custom', path: ['constructionItems'], message: '通常回答と式組立のIDが重複しています' })
  const partIds = [...constructions.flatMap(i => i.parts.map(p => p.id)), ...nested.flatMap(parent => parent.parts.map(part => part.id))]
  if (nested.some(parent => parent.parts.some(part => !part.id.startsWith(parent.nodeId + '::')))) context.addIssue({ code: 'custom', path: ['nestedContract'], message: '入れ子式の部品IDは所属する親IDへ束縛してください' })
  if (partIds.some(id => allIds.includes(id))) context.addIssue({ code: 'custom', path: ['nestedContract'], message: '部品IDと親回答IDが衝突しています' })
  if (new Set(partIds).size !== partIds.length) context.addIssue({ code: 'custom', path: ['constructionItems'], message: '式組立の部品IDが重複しています' })
  for (const i of constructions) {
    if (i.sectionId ? !unit.sections.some(s => s.id === i.sectionId) : unit.sections.length !== 1) context.addIssue({ code: 'custom', path: ['constructionItems'], message: '式組立のsection対応が不明です' })
    if (i.prerequisiteInteractionIds.some(id => !allIds.includes(id) || id === i.id)) context.addIssue({ code: 'custom', path: ['constructionItems'], message: '式組立の前提が不明です' })
    for (const p of i.parts) if (new Set(p.choices.map(c => c.value)).size !== p.choices.length || !p.choices.some(c => c.value === p.expected)) context.addIssue({ code: 'custom', path: ['constructionItems'], message: '式組立の候補・正答契約が不正です' })
  }
  const dependencyMap = new Map(constructions.map(i=>[i.id,i.prerequisiteInteractionIds]))
  const visiting = new Set<string>(), visited = new Set<string>()
  const acyclic = (id:string):boolean => { if(visiting.has(id))return false;if(visited.has(id))return true;visiting.add(id);if((dependencyMap.get(id)??[]).some(dep=>!acyclic(dep)))return false;visiting.delete(id);visited.add(id);return true }
  if(constructions.some(i=>!acyclic(i.id)))context.addIssue({code:'custom',path:['constructionItemsV2'],message:'式組立の前提が循環しています'})
  const qf01Revision2 = unit.unitId === 'math-quadratic-qf01' && unit.revision === 2 && unit.subject === 'math-1a'
  if (unit.workedReuseRefs && (!qf01Revision2 || unit.workedReuseRefs[0] !== 'qf01-n20-answer' || !ordinaryIds.includes('qf01-n20-answer'))) context.addIssue({code:'custom',path:['workedReuseRefs'],message:'既習事項の再利用はQF01新版n20に限定します'})
  if (qf01Revision2 && (!unit.workedReuseRefs || !unit.requiredInteractionRefs || allIds.length !== 25 || constructions.length || nested.length)) context.addIssue({code:'custom',path:['workedReuseRefs'],message:'QF01新版は25旧ID・24回答・n20再利用の契約が必要です'})
  const activeIds = qf01Revision2 && unit.workedReuseRefs?.[0] === 'qf01-n20-answer' ? allIds.filter(id => id !== 'qf01-n20-answer') : allIds
  if (unit.requiredInteractionRefs && (new Set(unit.requiredInteractionRefs).size !== unit.requiredInteractionRefs.length || unit.requiredInteractionRefs.length !== activeIds.length || activeIds.some(id => !unit.requiredInteractionRefs!.includes(id)))) context.addIssue({ code: 'custom', path: ['requiredInteractionRefs'], message: '全親の進度契約に重複・不足・未知IDがあります' })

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
    if (!section.items.length && !(validNestedUnit && unit.constructionLessonVersion === 'n0910/1' && nested.some(parent => parent.sectionId === section.id && parent.parts.length))) context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'items'], message: '通常教材のsectionには1件以上の回答が必要です' })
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

      if (unit.schemaVersion === '1.1' && unit.status === 'published') {
        if (item.typedAnswer) {
          if (item.choices?.length) context.addIssue({ code: 'custom', path: ['sections', sectionIndex, 'items', itemIndex, 'choices'], message: '入力式の問いには choices を指定しません' })
        } else if (!item.choices?.length) {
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
