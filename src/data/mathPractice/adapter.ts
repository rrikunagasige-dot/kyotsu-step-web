import type { ContentBlock, LearningBlank, Question } from '../../domain/questionSchema'
import { validateQuestionCatalog } from '../../domain/questionSchema'
import { mathPracticePilotSource } from './pilot'
import { mathPracticePilotSourceZh } from './pilot.zh'
import { mathPracticeSetsBatchASource } from './setsBatchA'
import { mathPracticeSetsBatchASourceZh } from './setsBatchA.zh'
import { mathPracticePropositionsBatchBSource } from './propositionsBatchB'
import { mathPracticePropositionsBatchBSourceZh } from './propositionsBatchB.zh'
import { mathPracticeProofsBatchCSource } from './proofsBatchC'
import { mathPracticeProofsBatchCSourceZh } from './proofsBatchC.zh'
import { mathPracticeFunctionsBatchDSource } from './functionsBatchD'
import { mathPracticeFunctionsBatchDSourceZh } from './functionsBatchD.zh'
import { reviseFunctionsBatchD } from './functionsBatchDRevision'
import { quadraticPracticeSource, quadraticPracticeSourceZh } from './quadraticFoundation'
import { mathPracticeCountingFoundationSource, mathPracticeCountingFoundationSourceZh } from './countingFoundation'
import { mathPracticeCountingStepBSource, mathPracticeCountingStepBSourceZh } from './countingStepB'
import { mathPracticeCountingResearchSource, mathPracticeCountingResearchSourceZh } from './countingResearch'
import { mathPracticeCountingSumProductSource, mathPracticeCountingSumProductSourceZh } from './countingSumProduct'
import { mathPracticeCountingSumProductStepBSource, mathPracticeCountingSumProductStepBSourceZh } from './countingSumProductStepB'
import { mathPracticeCountingPermutationsSource, mathPracticeCountingPermutationsSourceZh } from './countingPermutations'
import { mathPracticeCountingPermutationsStepBSource, mathPracticeCountingPermutationsStepBSourceZh } from './countingPermutationsStepB'
import { mathPracticeCountingCircularRepeatedSource, mathPracticeCountingCircularRepeatedSourceZh } from './countingCircularRepeated'
import { mathPracticeCountingCircularSolidsSource, mathPracticeCountingCircularSolidsSourceZh } from './countingCircularSolids'
import { mathPracticeCountingRepeatedAssignmentsSource, mathPracticeCountingRepeatedAssignmentsSourceZh } from './countingRepeatedAssignments'
import { mathPracticeCountingCombinationsSource, mathPracticeCountingCombinationsSourceZh } from './countingCombinations'
import { mathPracticeCountingCombinationGroupsRoutesSource, mathPracticeCountingCombinationGroupsRoutesSourceZh } from './countingCombinationGroupsRoutes'
import { mathPracticeCountingCombinationStringsNecklacesSource, mathPracticeCountingCombinationStringsNecklacesSourceZh } from './countingCombinationStringsNecklaces'
import { mathPracticeCountingRepeatedCombinationsSource, mathPracticeCountingRepeatedCombinationsSourceZh } from './countingRepeatedCombinations'
import { mathPracticeCountingCrossTopicReviewSource, mathPracticeCountingCrossTopicReviewSourceZh } from './countingCrossTopicReview'
import { countingReviewQuestionId } from './countingReviewIdentity'
import { countingPracticeQuestionId } from './countingPracticePresentation'
import { quadraticGraphSource, quadraticGraphSourceZh } from './quadraticGraphs'
import { quadraticExtremaSource, quadraticExtremaSourceZh } from './quadraticExtrema'
import { quadraticDeterminationSource, quadraticDeterminationSourceZh } from './quadraticDetermination'
import { quadraticEquationSource, quadraticEquationSourceZh } from './quadraticEquations'
import { quadraticIntersectionSource, quadraticIntersectionSourceZh } from './quadraticIntersections'
import { quadraticInequalitySource, quadraticInequalitySourceZh } from './quadraticInequalities'
import { quadraticRootPositionSource, quadraticRootPositionSourceZh } from './quadraticRootPositions'
import { quadraticAbsoluteValueSource, quadraticAbsoluteValueSourceZh } from './quadraticAbsoluteValues'
import { quadraticReviewSource, quadraticReviewSourceZh } from './quadraticChapterReview'
import { mathPracticeSourceQuestionId, quadraticReviewLetter } from './quadraticReviewIdentity'
import type {
  MathPracticeSimulationItem,
  MathPracticeSourceBlock,
  MathPracticeSourceChoice,
  MathPracticeSourceQuestion,
} from './source'

type Locale = 'ja' | 'zh'

function sourceLabel(source: MathPracticeSourceQuestion, locale: Locale) {
  if (source.section === 'counting-review') return locale === 'ja' ? '章内確認' : '章节检查'
  if (source.section === 'counting-foundation') {
    return locale === 'ja' ? `4STEP 数学A 問題${source.problemNo}` : `4STEP 数学A 题目${source.problemNo}`
  }
  if (!source.section.startsWith('quadratic-')) {
    return locale === 'ja' ? '4STEP 問題' + source.problemNo : '4STEP 题目' + source.problemNo
  }
  const review = quadraticReviewLetter(source.section)
  if (review) {
    const page = review === 'a' ? 59 : 60
    const label = review.toUpperCase() + source.problemNo
    return locale === 'ja'
      ? '改訂版 4STEP 数学Ⅰ＋A 第3章 p.' + page + ' 章末演習' + label
      : '修订版 4STEP 数学Ⅰ＋A 第3章 第' + page + '页 章末练习' + label
  }
  const page = source.problemNo <= 125 ? 33 : source.problemNo <= 128 ? 34
    : source.problemNo <= 131 ? 35 : source.problemNo <= 140 ? 36 : source.problemNo <= 143 ? 37
      : source.problemNo <= 147 ? 38 : source.problemNo === 148 ? 39 : source.problemNo <= 155 ? 40
        : source.problemNo <= 158 ? 41 : source.problemNo <= 164 ? 42 : source.problemNo <= 170 ? 43
          : source.problemNo <= 173 ? 44 : source.problemNo <= 178 ? 45 : source.problemNo <= 183 ? 46
            : source.problemNo <= 189 ? 47 : source.problemNo <= 192 ? 48 : source.problemNo <= 196 ? 49
              : source.problemNo === 197 ? 50 : source.problemNo <= 206 ? 51 : source.problemNo <= 216 ? 52
                : source.problemNo <= 220 ? 53 : source.problemNo <= 222 ? 54 : source.problemNo <= 226 ? 55
                  : source.problemNo <= 228 ? 56 : source.problemNo <= 231 ? 57 : 58
  return locale === 'ja'
    ? '改訂版 4STEP 数学Ⅰ＋A 第3章 p.' + page + ' 問題' + source.problemNo
    : '修订版 4STEP 数学Ⅰ＋A 第3章 第' + page + '页 题目' + source.problemNo
}

function toContentBlock(id: string, block: MathPracticeSourceBlock): ContentBlock {
  if (block.type === 'latex') {
    return {
      id,
      type: 'latex',
      latex: block.latex,
      display: block.display ?? 'block',
    }
  }

  return {
    id,
    type: 'text',
    text: block.text,
  }
}

function optionId(questionId: string, blankId: string, choice: MathPracticeSourceChoice) {
  return `${questionId}-${blankId}-${choice.id}`
}

function createBlank(questionId: string, blank: MathPracticeSourceQuestion['blanks'][number], locale: Locale): LearningBlank {
  const correct = blank.choices.filter((choice) => choice.correct)
  if (!correct.length) throw new Error(`Math practice blank has no correct choice: ${questionId}/${blank.id}`)

  return {
    id: `${questionId}-${blank.id}`,
    answerType: 'single-choice',
    prompt: blank.prompt,
    options: blank.choices.map((choice) => {
      const id = optionId(questionId, blank.id, choice)
      return {
        id,
        content: [{ id: `${id}-content`, type: 'text', text: choice.label }],
        misconceptionTags: choice.correct ? [] : ['misconception'],
        wrongReason: choice.correct
          ? []
          : [{
              id: `${id}-reason`,
              type: 'text',
              text: choice.wrongReason ?? (locale === 'ja' ? '問題の条件と直前の推論をもう一度確認しよう。' : '请重新检查题目条件和刚才的推理。'),
            }],
      }
    }),
    correctOptionIds: correct.map((choice) => optionId(questionId, blank.id, choice)),
    knowledgeTags: blank.knowledgeTags,
    skillTag: blank.skillTag,
    ...(blank.derivation && { derivation: {
      ...blank.derivation,
      expression: blank.derivation.expression?.map((part) => part ?? ''),
    } }),
    explanation: [{
      id: `${questionId}-${blank.id}-explanation`,
      type: 'text',
      text: blank.explanation,
    }],
  }
}

function createSimulationItem(questionId: string, item: MathPracticeSimulationItem): Question['simulation']['items'][number] {
  const base = {
    id: `${questionId}-sim-${item.id}`,
    label: item.label,
    prompt: [{
      id: `${questionId}-sim-${item.id}-prompt`,
      type: 'text' as const,
      text: item.prompt,
    }],
    score: item.score,
    estimatedSeconds: item.estimatedSeconds,
    knowledgeTags: item.knowledgeTags,
    skillTags: item.skillTags,
  }

  if (item.answerType === 'number') {
    return {
      ...base,
      answerType: 'number',
      correctValue: item.correctValue,
      tolerance: item.tolerance ?? 0,
    }
  }

  const correct = item.choices.filter((choice) => choice.correct)
  if (!correct.length) throw new Error(`Math practice simulation item has no correct choice: ${questionId}/${item.id}`)

  const options = item.choices.map((choice) => {
    const id = `${questionId}-sim-${item.id}-${choice.id}`
    return {
      id,
      content: [{ id: `${id}-content`, type: 'text' as const, text: choice.label }],
    }
  })

  return {
    ...base,
    answerType: item.answerType,
    options,
    correctOptionIds: correct.map((choice) => `${questionId}-sim-${item.id}-${choice.id}`),
    tolerance: 0,
  }
}

function createQuestion(source: MathPracticeSourceQuestion, locale: Locale): Question {
  const isCountingReview = source.section === 'counting-review'
  const isCounting = source.section === 'counting-foundation' || isCountingReview
  const questionId = isCountingReview ? countingReviewQuestionId(source.problemNo)
    : isCounting ? countingPracticeQuestionId(source.problemNo) : mathPracticeSourceQuestionId(source.problemNo, source.section)
  const reviewPrefix = quadraticReviewLetter(source.section)?.toUpperCase() ?? ''
  const blankMap = new Map(source.blanks.map((blank) => [blank.id, blank]))

  const stem = source.problem.map((block, index) =>
    toContentBlock(`${questionId}-problem-${index + 1}`, block),
  )

  let guideContentIndex = 0
  const solutionFlow: Question['learning']['solutionFlow'] = source.guide.map((node, index) => {
    if (node.type === 'blank') {
      if (!blankMap.has(node.blankId)) {
        throw new Error(`Unknown math practice blank: ${questionId}/${node.blankId}`)
      }
      return {
        id: `${questionId}-flow-${index + 1}`,
        type: 'blank',
        blankId: `${questionId}-${node.blankId}`,
      }
    }

    return {
      id: `${questionId}-flow-${index + 1}`,
      type: 'content',
      content: node.blocks.map((block) => {
        guideContentIndex += 1
        return toContentBlock(`${questionId}-guide-${guideContentIndex}`, block)
      }),
    }
  })

  const blanks = Object.fromEntries(
    source.blanks.map((blank) => {
      const adapted = createBlank(questionId, blank, locale)
      return [adapted.id, adapted]
    }),
  )

  const blankIds = Object.keys(blanks)
  const question: Question = {
    schemaVersion: '1.0',
    questionId,
    ...(isCounting ? { practiceOnly: true } : {}),
    revision: 1,
    status: 'published',
    subject: 'math-1a',
    unitType: 'major-question',
    title: isCountingReview ? source.title : reviewPrefix + source.problemNo + '｜' + source.title,
    source: {
      type: isCountingReview ? 'original' : 'reference',
      label: sourceLabel(source, locale),
      rightsNote: isCountingReview ? undefined : locale === 'ja'
        ? '原問題を基に、レビュー済みの「問題／考えながら解く」練習モードへ構造化'
        : '基于原题，结构化为已审核的“题目／边思考边解答”练习模式',
    },
    taxonomy: {
      majorUnit: isCounting
        ? 'counting'
        : source.section === 'functions' || source.section.startsWith('quadratic-')
          ? 'functions'
          : 'sets-and-propositions',
      minorUnit: source.section,
      knowledgeTags: source.knowledgeTags,
      skillTags: source.skillTags,
    },
    difficulty: 'basic',
    examLevel: 'foundation',
    estimatedSeconds: source.estimatedSeconds,
    assets: [],
    stem,
    learning: {
      presentation: 'standard',
      solutionFlow,
      blanks,
      variants: {
        detailed: blankIds,
        standard: blankIds,
        selfCheck: isCounting || !blankIds.length ? blankIds : [blankIds.at(-1)!],
      },
    },
    simulation: {
      material: [
        {
          id: `${questionId}-sim-material-heading`,
          type: 'text',
          text: locale === 'ja' ? '元の問題に戻って、自力で確認しよう。' : '回到原题，独立检查自己的答案。',
        },
        ...source.problem.map((block, index) =>
          toContentBlock(`${questionId}-sim-material-${index + 1}`, block),
        ),
      ],
      items: source.simulation.map((item) => createSimulationItem(questionId, item)),
    },
    fullExplanation: [{
      id: `${questionId}-full-explanation`,
      type: 'text',
      text: source.fullExplanation,
    }],
    relatedQuestions: {
      sameKnowledge: [],
      sameMethod: [],
      reinforcement: [],
    },
  }

  return question
}

function buildMathPracticeQuestions(source: MathPracticeSourceQuestion[], locale: Locale) {
  return validateQuestionCatalog(source.map((question) => createQuestion(question, locale)))
}

const mathPracticePublishedSource = [
  ...mathPracticePilotSource,
  ...mathPracticeSetsBatchASource,
  ...mathPracticePropositionsBatchBSource,
  ...mathPracticeProofsBatchCSource,
  ...reviseFunctionsBatchD(mathPracticeFunctionsBatchDSource, 0),
].sort((left, right) => left.problemNo - right.problemNo)
const mathPracticePublishedSourceZh = [
  ...mathPracticePilotSourceZh,
  ...mathPracticeSetsBatchASourceZh,
  ...mathPracticePropositionsBatchBSourceZh,
  ...mathPracticeProofsBatchCSourceZh,
  ...reviseFunctionsBatchD(mathPracticeFunctionsBatchDSourceZh, 1),
].sort((left, right) => left.problemNo - right.problemNo)

export const mathPracticePilotQuestions = buildMathPracticeQuestions(mathPracticePublishedSource, 'ja')
export const mathPracticePilotQuestionsZh = buildMathPracticeQuestions(mathPracticePublishedSourceZh, 'zh')
export const mathPracticeQuadraticQuestions = buildMathPracticeQuestions(quadraticPracticeSource, 'ja')
export const mathPracticeQuadraticQuestionsZh = buildMathPracticeQuestions(quadraticPracticeSourceZh, 'zh')

const countingEnabled = import.meta.env?.DEV || import.meta.env?.VITE_COUNTING_PRACTICE === 'true'
const countingStepBEnabled = import.meta.env?.DEV || import.meta.env?.VITE_COUNTING_STEP_B === 'true'
const countingResearchEnabled = import.meta.env?.VITE_COUNTING_RESEARCH !== 'false'
const countingSumProductStepBEnabled = import.meta.env?.VITE_COUNTING_SUM_PRODUCT_STEP_B !== 'false'
const countingPermutationsStepBEnabled = import.meta.env?.VITE_COUNTING_PERMUTATIONS_STEP_B !== 'false'
const countingCircularSolidsEnabled = import.meta.env?.VITE_COUNTING_CIRCULAR_SOLIDS !== 'false'
const countingRepeatedAssignmentsEnabled = countingCircularSolidsEnabled
  && import.meta.env?.VITE_COUNTING_REPEATED_ASSIGNMENTS !== 'false'
const countingCombinationsEnabled = import.meta.env?.VITE_COUNTING_COMBINATIONS !== 'false'
const countingCombinationGroupsRoutesEnabled = countingCombinationsEnabled
  && import.meta.env?.VITE_COUNTING_COMBINATION_GROUPS_ROUTES !== 'false'
const countingCombinationStringsNecklacesEnabled = countingCombinationGroupsRoutesEnabled
  && import.meta.env?.VITE_COUNTING_COMBINATION_STRINGS_NECKLACES !== 'false'
const countingRepeatedCombinationsEnabled = import.meta.env?.VITE_COUNTING_REPEATED_COMBINATIONS !== 'false'
const countingCrossTopicReviewEnabled = countingEnabled && import.meta.env?.VITE_COUNTING_REVIEW !== 'false'
export const mathPracticeCountingCrossTopicReviewQuestions = countingCrossTopicReviewEnabled
  ? buildMathPracticeQuestions(mathPracticeCountingCrossTopicReviewSource, 'ja') : []
export const mathPracticeCountingCrossTopicReviewQuestionsZh = countingCrossTopicReviewEnabled
  ? buildMathPracticeQuestions(mathPracticeCountingCrossTopicReviewSourceZh, 'zh') : []
export const mathPracticeCountingQuestions = countingEnabled ? buildMathPracticeQuestions([
  ...mathPracticeCountingFoundationSource, ...(countingStepBEnabled ? mathPracticeCountingStepBSource : []),
  ...(countingResearchEnabled ? mathPracticeCountingResearchSource : []),
  ...mathPracticeCountingSumProductSource,
  ...(countingSumProductStepBEnabled ? mathPracticeCountingSumProductStepBSource : []),
  ...mathPracticeCountingPermutationsSource,
  ...(countingPermutationsStepBEnabled ? mathPracticeCountingPermutationsStepBSource : []),
  ...mathPracticeCountingCircularRepeatedSource,
  ...(countingCircularSolidsEnabled ? mathPracticeCountingCircularSolidsSource : []),
  ...(countingRepeatedAssignmentsEnabled ? mathPracticeCountingRepeatedAssignmentsSource : []),
  ...(countingCombinationsEnabled ? mathPracticeCountingCombinationsSource : []),
  ...(countingCombinationGroupsRoutesEnabled ? mathPracticeCountingCombinationGroupsRoutesSource : []),
  ...(countingCombinationStringsNecklacesEnabled ? mathPracticeCountingCombinationStringsNecklacesSource : []),
  ...(countingRepeatedCombinationsEnabled ? mathPracticeCountingRepeatedCombinationsSource : []),
], 'ja') : []
export const mathPracticeCountingQuestionsZh = countingEnabled ? buildMathPracticeQuestions([
  ...mathPracticeCountingFoundationSourceZh, ...(countingStepBEnabled ? mathPracticeCountingStepBSourceZh : []),
  ...(countingResearchEnabled ? mathPracticeCountingResearchSourceZh : []),
  ...mathPracticeCountingSumProductSourceZh,
  ...(countingSumProductStepBEnabled ? mathPracticeCountingSumProductStepBSourceZh : []),
  ...mathPracticeCountingPermutationsSourceZh,
  ...(countingPermutationsStepBEnabled ? mathPracticeCountingPermutationsStepBSourceZh : []),
  ...mathPracticeCountingCircularRepeatedSourceZh,
  ...(countingCircularSolidsEnabled ? mathPracticeCountingCircularSolidsSourceZh : []),
  ...(countingRepeatedAssignmentsEnabled ? mathPracticeCountingRepeatedAssignmentsSourceZh : []),
  ...(countingCombinationsEnabled ? mathPracticeCountingCombinationsSourceZh : []),
  ...(countingCombinationGroupsRoutesEnabled ? mathPracticeCountingCombinationGroupsRoutesSourceZh : []),
  ...(countingCombinationStringsNecklacesEnabled ? mathPracticeCountingCombinationStringsNecklacesSourceZh : []),
  ...(countingRepeatedCombinationsEnabled ? mathPracticeCountingRepeatedCombinationsSourceZh : []),
], 'zh') : []
export const mathPracticeQuadraticGraphQuestions = buildMathPracticeQuestions(quadraticGraphSource, 'ja')
export const mathPracticeQuadraticGraphQuestionsZh = buildMathPracticeQuestions(quadraticGraphSourceZh, 'zh')
export const mathPracticeQuadraticExtremaQuestions = buildMathPracticeQuestions(quadraticExtremaSource, 'ja')
export const mathPracticeQuadraticExtremaQuestionsZh = buildMathPracticeQuestions(quadraticExtremaSourceZh, 'zh')
export const mathPracticeQuadraticDeterminationQuestions = buildMathPracticeQuestions(quadraticDeterminationSource, 'ja')
export const mathPracticeQuadraticDeterminationQuestionsZh = buildMathPracticeQuestions(quadraticDeterminationSourceZh, 'zh')
export const mathPracticeQuadraticEquationQuestions = buildMathPracticeQuestions(quadraticEquationSource, 'ja')
export const mathPracticeQuadraticEquationQuestionsZh = buildMathPracticeQuestions(quadraticEquationSourceZh, 'zh')
export const mathPracticeQuadraticIntersectionQuestions = buildMathPracticeQuestions(quadraticIntersectionSource, 'ja')
export const mathPracticeQuadraticIntersectionQuestionsZh = buildMathPracticeQuestions(quadraticIntersectionSourceZh, 'zh')
export const mathPracticeQuadraticInequalityQuestions = buildMathPracticeQuestions(quadraticInequalitySource, 'ja')
export const mathPracticeQuadraticInequalityQuestionsZh = buildMathPracticeQuestions(quadraticInequalitySourceZh, 'zh')
export const mathPracticeQuadraticRootPositionQuestions = buildMathPracticeQuestions(quadraticRootPositionSource, 'ja')
export const mathPracticeQuadraticRootPositionQuestionsZh = buildMathPracticeQuestions(quadraticRootPositionSourceZh, 'zh')
export const mathPracticeQuadraticAbsoluteValueQuestions = buildMathPracticeQuestions(quadraticAbsoluteValueSource, 'ja')
export const mathPracticeQuadraticAbsoluteValueQuestionsZh = buildMathPracticeQuestions(quadraticAbsoluteValueSourceZh, 'zh')
export const mathPracticeQuadraticReviewQuestions = buildMathPracticeQuestions(quadraticReviewSource, 'ja')
export const mathPracticeQuadraticReviewQuestionsZh = buildMathPracticeQuestions(quadraticReviewSourceZh, 'zh')
