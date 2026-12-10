import type {
  MathPracticeSourceBlank,
  MathPracticeSourceChoice,
  MathPracticeSourceQuestion,
} from './source'

type Locale = 'ja' | 'zh'
type Localized = Record<Locale, string>
type ChoiceLabel = string | Localized

type Decision = {
  id: string
  prompt: Localized
  options: readonly [ChoiceLabel, ChoiceLabel, ChoiceLabel, ChoiceLabel]
  feedback: readonly [Localized | null, Localized | null, Localized | null, Localized | null]
  skillTag: MathPracticeSourceBlank['skillTag']
  knowledgeTag: string
  explanation: Localized
}

const optionIds = ['a', 'b', 'c', 'd'] as const
const commonRegion = { ja: 'AとBの共通部分', zh: 'A 与 B 的交集' }
const unionRegion = { ja: 'AとBの和集合', zh: 'A 与 B 的并集' }
const aOnlyRegion = { ja: 'Aだけの部分', zh: '仅属于 A 的部分' }
const bOnlyRegion = { ja: 'Bだけの部分', zh: '仅属于 B 的部分' }

// Feedback corresponds to A–D in approved order. The single null marks the correct choice.
const twoAndNineDecisions: Decision[] = [
  {
    id: 'two-count',
    prompt: {
      ja: '100以下で最も大きい2の倍数は、2を何倍した数ですか。',
      zh: '不超过 100 的最大正偶数是 2 的多少倍？',
    },
    options: ['49', '50', '51', '100'],
    feedback: [
      { ja: '49倍の次の倍数まで範囲に入るか確認しましょう。', zh: '检查 49 倍之后的下一个倍数是否也在范围内。' },
      null,
      { ja: '51倍が上限を超えないか確認しましょう。', zh: '检查 51 倍是否超过上限。' },
      { ja: '2ずつ進むときだけ数えましょう。', zh: '每次增加 2，数一数能走多少步。' },
    ],
    skillTag: 'calculation',
    knowledgeTag: 'count-multiples',
    explanation: {
      ja: '最後は 2×50＝100。2の倍数は50個あります。',
      zh: '最后一个是 2×50＝100。2 的倍数共有 50 个。',
    },
  },
  {
    id: 'nine-count',
    prompt: {
      ja: '9の倍数のうち、100以下で最後に来るのは、9を何倍した数ですか。',
      zh: '在 9 的倍数中，不超过 100 的最后一个是 9 的多少倍？',
    },
    options: ['12', '10', '11', '9'],
    feedback: [
      { ja: '12倍が100以下か確認しましょう。', zh: '检查 12 倍是否不超过 100。' },
      { ja: '次の9の倍数も範囲に入るか確認しましょう。', zh: '检查下一个 9 的倍数是否也在范围内。' },
      null,
      { ja: '9を何倍できるか調べましょう。', zh: '想一想在不超过 100 时，9 最多能乘以几。' },
    ],
    skillTag: 'calculation',
    knowledgeTag: 'count-multiples',
    explanation: {
      ja: '9×11＝99、次の108は100を超えます。9の倍数は11個です。',
      zh: '9×11＝99，下一个 108 超过了 100。9 的倍数共有 11 个。',
    },
  },
  {
    id: 'common-step',
    prompt: {
      ja: '2でも9でも割り切れる最小の正の整数は、いくつですか。',
      zh: '既能被 2 整除又能被 9 整除的最小正整数是多少？',
    },
    options: ['18', '9', '11', '2'],
    feedback: [
      null,
      { ja: '9の倍数には奇数も含まれます。選んだ数は2でも割り切れますか。', zh: '9 的倍数也包括奇数。你选的数还能被 2 整除吗？' },
      { ja: '割る数を足した値が両方で割り切れるか確認しましょう。', zh: '检查两个除数的和能不能被它们分别整除。' },
      { ja: '2の倍数の中で9でも割り切れるものを考えましょう。', zh: '想一想 2 的倍数中哪些也能被 9 整除。' },
    ],
    skillTag: 'law-selection',
    knowledgeTag: 'least-common-multiple',
    explanation: {
      ja: '2と9の最小公倍数は18です。共通する数は18の倍数です。',
      zh: '2 和 9 的最小公倍数是 18。能同时被两者整除的数都是 18 的倍数。',
    },
  },
  {
    id: 'common-count',
    prompt: { ja: '18の倍数は、1から100までに何個ありますか。', zh: '在 1 到 100 中，18 的倍数有多少个？' },
    options: ['6', '11', '4', '5'],
    feedback: [
      { ja: '18の6倍を確認しましょう。', zh: '检查 18 的 6 倍是否在范围内。' },
      { ja: '数える間隔が9のままになっていないか確認しましょう。', zh: '检查你是不是仍然每次增加 9。' },
      { ja: '次の18の倍数も入るか確認しましょう。', zh: '检查下一个 18 的倍数是否也在范围内。' },
      null,
    ],
    skillTag: 'calculation',
    knowledgeTag: 'count-multiples',
    explanation: {
      ja: '18×5＝90、18×6＝108。共通部分は5個です。',
      zh: '18×5＝90，18×6＝108。交集里有 5 个数。',
    },
  },
  {
    id: 'union-count',
    prompt: {
      ja: '2の倍数と9の倍数を合わせます。両方に入る数を一度ずつ数えると、何個ですか。',
      zh: '把 2 的倍数和 9 的倍数合在一起。两边都有的数也各只数一次，一共有多少个？',
    },
    options: ['61', '56', '51', '5'],
    feedback: [
      { ja: '両方に入る数を何回数えたか確認しましょう。', zh: '检查两边都有的数被数了几次。' },
      null,
      { ja: '同じ数を二回分除くと、その数が残らないことを確認しましょう。', zh: '想一想，同一个数被减去两次后，还会留在结果里吗？' },
      { ja: '片方だけで割り切れる数も含めましょう。', zh: '也要数上只被其中一个数整除的数。' },
    ],
    skillTag: 'calculation',
    knowledgeTag: 'union-cardinality',
    explanation: {
      ja: '50＋11−5＝56。重なりを一度引き、和集合の全ての数を一度ずつ数えます。',
      zh: '50＋11−5＝56。减去一次重复的部分，并集里的每个数就只被数了一次。',
    },
  },
]

const eightAndTwelveDecisions: Decision[] = [
  {
    id: 'eight-count',
    prompt: { ja: '8の倍数は、1から100までに何個ありますか。', zh: '在 1 到 100 中，8 的倍数有多少个？' },
    options: ['13', '11', '8', '12'],
    feedback: [
      { ja: '104が範囲に入るか確認しましょう。', zh: '检查 104 是否在范围内。' },
      { ja: '88の次も範囲に入るか確認しましょう。', zh: '检查 88 之后的下一个倍数是否也在范围内。' },
      { ja: '8を何倍できるかを数えましょう。', zh: '数一数在不超过 100 时，8 最多能乘以几。' },
      null,
    ],
    skillTag: 'calculation',
    knowledgeTag: 'count-multiples',
    explanation: {
      ja: '8×12＝96、次は104です。8の倍数は12個です。',
      zh: '8×12＝96，下一个是 104。8 的倍数共有 12 个。',
    },
  },
  {
    id: 'twelve-count',
    prompt: { ja: '12の倍数は、1から100までに何個ありますか。', zh: '在 1 到 100 中，12 的倍数有多少个？' },
    options: ['7', '8', '9', '12'],
    feedback: [
      { ja: '84の次も範囲に入るか確認しましょう。', zh: '检查 84 之后的下一个倍数是否也在范围内。' },
      null,
      { ja: '108が範囲に入るか確認しましょう。', zh: '检查 108 是否在范围内。' },
      { ja: '12を何倍できるかを数えましょう。', zh: '数一数在不超过 100 时，12 最多能乘以几。' },
    ],
    skillTag: 'calculation',
    knowledgeTag: 'count-multiples',
    explanation: {
      ja: '12×8＝96、次は108です。12の倍数は8個です。',
      zh: '12×8＝96，下一个是 108。12 的倍数共有 8 个。',
    },
  },
  {
    id: 'non-eight-count',
    prompt: {
      ja: '100個から、8で割り切れる数を除くと何個残りますか。',
      zh: '从 100 个数中去掉能被 8 整除的数，还剩多少个？',
    },
    options: ['12', '87', '88', '92'],
    feedback: [
      { ja: 'それは除く方の個数です。', zh: '这是要去掉的个数。' },
      { ja: '全体の個数を確認しましょう。', zh: '检查所有数的总个数。' },
      null,
      { ja: '12の倍数を除いていないか確認しましょう。', zh: '检查你去掉的是不是 12 的倍数。' },
    ],
    skillTag: 'calculation',
    knowledgeTag: 'complement-cardinality',
    explanation: {
      ja: '100−12＝88。8の倍数を全体から除きます。',
      zh: '100−12＝88。从全部数中去掉 8 的倍数。',
    },
  },
  {
    id: 'common-step',
    prompt: {
      ja: '8と12の両方で割り切れる最小の正の整数は、いくつですか。',
      zh: '既能被 8 整除又能被 12 整除的最小正整数是多少？',
    },
    options: ['24', '12', '20', '8'],
    feedback: [
      null,
      { ja: '12が8でも割り切れるか確認しましょう。', zh: '检查 12 能不能也被 8 整除。' },
      { ja: '20が両方で割り切れるか確認しましょう。', zh: '检查 20 能不能分别被这两个数整除。' },
      { ja: '8が12でも割り切れるか確認しましょう。', zh: '检查 8 能不能也被 12 整除。' },
    ],
    skillTag: 'law-selection',
    knowledgeTag: 'least-common-multiple',
    explanation: { ja: '8と12の最小公倍数は24です。', zh: '8 和 12 的最小公倍数是 24。' },
  },
  {
    id: 'common-count',
    prompt: { ja: '24の倍数は、1から100までに何個ありますか。', zh: '在 1 到 100 中，24 的倍数有多少个？' },
    options: ['5', '3', '8', '4'],
    feedback: [
      { ja: '120が範囲に入るか確認しましょう。', zh: '检查 120 是否在范围内。' },
      { ja: '72の次の倍数を確認しましょう。', zh: '检查 72 之后的下一个倍数。' },
      { ja: '12の倍数全体を数えていないか確認しましょう。', zh: '检查你是不是把所有 12 的倍数都数了进去。' },
      null,
    ],
    skillTag: 'calculation',
    knowledgeTag: 'count-multiples',
    explanation: {
      ja: '24×4＝96、次は120です。両方で割り切れる数は4個あります。',
      zh: '24×4＝96，下一个是 120。能同时被两者整除的数有 4 个。',
    },
  },
  {
    id: 'eight-only-count',
    prompt: {
      ja: '8で割り切れて12では割り切れない数を、何個と数えますか。',
      zh: '能被 8 整除但不能被 12 整除的数共有多少个？',
    },
    options: ['12', '8', '4', '16'],
    feedback: [
      { ja: 'この数え方には両方で割り切れる数も混ざっています。', zh: '这样数，把能同时被两者整除的数也算进去了。' },
      null,
      { ja: 'それは除く側の個数です。', zh: '这是要去掉的个数。' },
      { ja: '共通部分を加えると条件から外れます。', zh: '加上交集会把不符合条件的数也算进去。' },
    ],
    skillTag: 'calculation',
    knowledgeTag: 'set-difference-cardinality',
    explanation: {
      ja: '8の倍数12個から共通する4個を引き、12−4＝8 個です。',
      zh: '从 8 的 12 个倍数中去掉交集里的 4 个，12−4＝8，共 8 个。',
    },
  },
  {
    id: 'union-region',
    prompt: {
      ja: '8でも12でも割り切れない数を残すには、全体からどの領域を除きますか。',
      zh: '要留下既不能被 8 整除、也不能被 12 整除的数，应从整体中去掉哪个区域？',
    },
    options: [commonRegion, aOnlyRegion, unionRegion, bOnlyRegion],
    feedback: [
      { ja: '共通部分だけを除くと、片方の倍数が残ります。', zh: '只去掉交集，只能被其中一个数整除的数还会留下。' },
      { ja: 'Aだけの部分を除くと、Bに属する数が残ります。', zh: '只去掉仅属于 A 的部分，属于 B 的数还会留下。' },
      null,
      { ja: 'Bだけの部分を除くと、Aに属する数が残ります。', zh: '只去掉仅属于 B 的部分，属于 A 的数还会留下。' },
    ],
    skillTag: 'condition-reading',
    knowledgeTag: 'union-complement',
    explanation: {
      ja: '片方でも割り切れる数を全部除きます。除く領域は和集合です。',
      zh: '只要能被其中一个数整除，就要去掉。去掉的区域是并集。',
    },
  },
  {
    id: 'neither-count',
    prompt: {
      ja: '図で示した領域を全体から除くと、何個残りますか。',
      zh: '从整体中去掉图中标出的区域，还剩多少个数？',
    },
    options: ['84', '80', '96', '16'],
    feedback: [
      null,
      { ja: '12と8を足したとき、両方に入る数を何回数えたか確認しましょう。', zh: '把 12 和 8 相加时，检查两边都有的数被数了几次。' },
      { ja: 'それは重なりだけを除いた値です。', zh: '这是只去掉重叠部分后得到的数。' },
      { ja: 'それは除いた側の個数です。', zh: '这是被去掉的个数。' },
    ],
    skillTag: 'calculation',
    knowledgeTag: 'complement-cardinality',
    explanation: { ja: '100−(12＋8−4)＝84。', zh: '100−(12＋8−4)＝84。' },
  },
  {
    id: 'common-region',
    prompt: {
      ja: '8で割り切れないか、12で割り切れないか、その少なくとも一方を満たす数を残します。全体からどの領域を除きますか。',
      zh: '要留下“不被 8 整除”和“不被 12 整除”这两个条件中至少满足一个的数，应从整体中去掉哪个区域？',
    },
    options: [unionRegion, aOnlyRegion, bOnlyRegion, commonRegion],
    feedback: [
      { ja: '和集合を除くと、片方だけで割り切れる数まで除いてしまいます。', zh: '去掉并集会把只能被其中一个数整除的数也去掉。' },
      { ja: '両方で割り切れる数が残っていないか確認しましょう。', zh: '检查能同时被两者整除的数是否还留在图中。' },
      { ja: '両方で割り切れる数が残っていないか確認しましょう。', zh: '检查能同时被两者整除的数是否还留在图中。' },
      null,
    ],
    skillTag: 'condition-reading',
    knowledgeTag: 'intersection-complement',
    explanation: {
      ja: '除くのは8でも12でも割り切れる数です。',
      zh: '要去掉的是能同时被 8 和 12 整除的数。',
    },
  },
  {
    id: 'not-both-count',
    prompt: {
      ja: '両方で割り切れる数だけを除くと、何個残りますか。',
      zh: '只去掉能同时被两者整除的数，还剩多少个？',
    },
    options: ['84', '96', '4', '92'],
    feedback: [
      { ja: 'それは和集合を除いた値です。', zh: '这是去掉并集后得到的数。' },
      null,
      { ja: 'それは除いた側の個数です。', zh: '这是被去掉的个数。' },
      { ja: '除いた8個が共通部分か確認しましょう。', zh: '检查去掉的 8 个数是不是交集中的全部元素。' },
    ],
    skillTag: 'calculation',
    knowledgeTag: 'complement-cardinality',
    explanation: {
      ja: '100−4＝96。片方だけで割り切れる数も答えに入ります。',
      zh: '100−4＝96。只能被其中一个数整除的数也符合条件。',
    },
  },
]

const quizDecisions: Decision[] = [
  {
    id: 'union-count',
    prompt: {
      ja: 'Aの正解者とBの正解者を合わせます。両方正解した人も一人一回だけ数えると、何人ですか。',
      zh: '把答对 A 的人和答对 B 的人合在一起。两题都答对的人每人也只数一次，一共有多少人？',
    },
    options: ['40', '32', '4', '36'],
    feedback: [
      { ja: '重なりを数えた回数を確認しましょう。', zh: '检查两题都答对的人被数了几次。' },
      { ja: '両方正解した人も一度は数えます。', zh: '两题都答对的人也要数一次。' },
      { ja: '片方だけの正解者も含めましょう。', zh: '也要把只答对其中一题的人数进去。' },
      null,
    ],
    skillTag: 'calculation',
    knowledgeTag: 'union-cardinality',
    explanation: {
      ja: '27＋13−4＝36。36人が少なくとも一方に正解しました。',
      zh: '27＋13−4＝36。有 36 人至少答对一题。',
    },
  },
  {
    id: 'neither-count',
    prompt: {
      ja: '全員から、少なくとも一方に正解した人を除くと、何人残りますか。',
      zh: '从所有人中去掉至少答对一题的人，还剩多少人？',
    },
    options: ['14', '36', '46', '23'],
    feedback: [
      null,
      { ja: 'それは除いた人の数です。', zh: '这是被去掉的人数。' },
      { ja: '両方正解した人だけを除いています。', zh: '这样只去掉了两题都答对的人。' },
      { ja: 'それはAの正解者だけを全体から除いた値です。', zh: '这是从所有人中只去掉答对 A 的人后得到的人数。' },
    ],
    skillTag: 'calculation',
    knowledgeTag: 'complement-cardinality',
    explanation: {
      ja: '50−36＝14。どちらにも正解しなかった人は14人です。',
      zh: '50−36＝14。有 14 人两题都没有答对。',
    },
  },
  {
    id: 'a-only-count',
    prompt: {
      ja: 'Aだけに正解した人は何人ですか。Aの正解者の中に、Bにも正解した人が含まれていることに注目しましょう。',
      zh: '只答对 A 的有多少人？注意，答对 A 的人里也包括同时答对 B 的人。',
    },
    options: ['27', '9', '23', '4'],
    feedback: [
      { ja: 'この人数には両方正解した人も含まれています。', zh: '这个人数也包括两题都答对的人。' },
      { ja: 'それはBだけの正解者の数です。', zh: '这是只答对 B 的人数。' },
      null,
      { ja: 'それは除く側の個数です。', zh: '这是要去掉的人数。' },
    ],
    skillTag: 'calculation',
    knowledgeTag: 'set-difference-cardinality',
    explanation: {
      ja: '27−4＝23。Aの正解者のうち、Bにも正解した4人を除きます。',
      zh: '27−4＝23。从答对 A 的人中去掉也答对 B 的 4 人。',
    },
  },
]

type Problem = {
  problemNo: number
  title: Localized
  estimatedSeconds: number
  stem: Localized
  subproblems: Localized[]
  decisions: Decision[]
  summary: Localized
}

const rangeStem = {
  ja: '1から100までの整数のうち、次のような数は何個あるか。',
  zh: '在 1 到 100 的整数中，满足下列各条件的数各有多少个？',
}

const problems: Problem[] = [
  {
    problemNo: 12,
    title: { ja: '2と9の倍数', zh: '2 和 9 的倍数' },
    estimatedSeconds: 300,
    stem: rangeStem,
    subproblems: [
      { ja: '2で割り切れる数', zh: '能被 2 整除的数' },
      { ja: '9で割り切れる数', zh: '能被 9 整除的数' },
      { ja: '2と9の両方で割り切れる数', zh: '既能被 2 整除又能被 9 整除的数' },
      { ja: '2と9の少なくとも一方で割り切れる数', zh: '能被 2 和 9 中至少一个数整除的数' },
    ],
    decisions: twoAndNineDecisions,
    summary: {
      ja: '2の倍数は50個、9の倍数は11個。両方で割り切れるのは18の倍数の5個です。少なくとも一方で割り切れる数は、重なりを一度引いて50＋11−5＝56個です。',
      zh: '2 的倍数有 50 个，9 的倍数有 11 个。能同时被两者整除的是 18 的倍数，共 5 个。计算至少被其中一个数整除的个数时，要减去一次重叠部分，得 50＋11−5＝56 个。',
    },
  },
  {
    problemNo: 13,
    title: { ja: '8と12の倍数', zh: '8 和 12 的倍数' },
    estimatedSeconds: 560,
    stem: rangeStem,
    subproblems: [
      { ja: '8の倍数', zh: '8 的倍数' },
      { ja: '12の倍数', zh: '12 的倍数' },
      { ja: '8で割り切れない数', zh: '不能被 8 整除的数' },
      { ja: '8の倍数であるが、12の倍数でない数', zh: '是 8 的倍数但不是 12 的倍数的数' },
      { ja: '8でも12でも割り切れない数', zh: '既不能被 8 整除、也不能被 12 整除的数' },
      { ja: '8で割り切れない、または12で割り切れない数', zh: '“不能被 8 整除”和“不能被 12 整除”中至少满足一个条件的数' },
    ],
    decisions: eightAndTwelveDecisions,
    summary: {
      ja: '8の倍数は12個、12の倍数は8個、両方の倍数は4個です。8で割り切れない数は100−12＝88個、8だけで割り切れる数は12−4＝8個です。どちらでも割り切れない数は100−(12＋8−4)＝84個、少なくとも一方で割り切れない数は100−4＝96個です。',
      zh: '8 的倍数有 12 个，12 的倍数有 8 个，公倍数有 4 个。不被 8 整除的数有 100−12＝88 个，只被 8 整除的数有 12−4＝8 个。既不被 8 整除也不被 12 整除的数有 100−(12＋8−4)＝84 个，至少不能被其中一个数整除的数有 100−4＝96 个。',
    },
  },
  {
    problemNo: 14,
    title: { ja: 'クイズの正解者', zh: '问答题的答对人数' },
    estimatedSeconds: 220,
    stem: {
      ja: '50人の人に、AとBの2問のクイズを出題したところ、Aを正解した人は27人、Bを正解した人は13人、A、Bをともに正解した人は4人いた。',
      zh: '让 50 人回答 A、B 两道问答题。答对 A 的有 27 人，答对 B 的有 13 人，两题都答对的有 4 人。',
    },
    subproblems: [
      { ja: 'AとBの少なくとも一方を正解した人は何人いるか。', zh: 'A、B 两题中至少答对一题的有多少人？' },
      { ja: 'AもBも正解しなかった人は何人いるか。', zh: '两题都没有答对的有多少人？' },
      { ja: 'Aだけ正解した人は何人いるか。', zh: '只答对 A 的有多少人？' },
    ],
    decisions: quizDecisions,
    summary: {
      ja: '少なくとも一方に正解した人は27＋13−4＝36人、どちらにも正解しなかった人は50−36＝14人です。Aだけに正解した人は27−4＝23人です。',
      zh: '至少答对一题的有 27＋13−4＝36 人，两题都没有答对的有 50−36＝14 人。只答对 A 的有 27−4＝23 人。',
    },
  },
]

function buildBlank(decision: Decision, locale: Locale): MathPracticeSourceBlank {
  const choices = optionIds.map<MathPracticeSourceChoice>((id, index) => {
    const label = decision.options[index]
    const feedback = decision.feedback[index]
    const localizedLabel = typeof label === 'string' ? label : label[locale]
    return feedback
      ? { id, label: localizedLabel, wrongReason: feedback[locale] }
      : { id, label: localizedLabel, correct: true }
  })

  return {
    id: decision.id,
    prompt: decision.prompt[locale],
    choices,
    skillTag: decision.skillTag,
    knowledgeTags: [decision.knowledgeTag],
    explanation: decision.explanation[locale],
  }
}

function buildSource(locale: Locale): MathPracticeSourceQuestion[] {
  return problems.map((problem) => ({
    problemNo: problem.problemNo,
    section: 'counting-foundation',
    sectionTitle: locale === 'ja' ? '集合の要素の個数' : '集合的元素个数',
    title: problem.title[locale],
    estimatedSeconds: problem.estimatedSeconds,
    knowledgeTags: [...new Set(problem.decisions.map((decision) => decision.knowledgeTag))],
    skillTags: [...new Set(problem.decisions.map((decision) => decision.skillTag))],
    problem: [
      { type: 'text', text: problem.stem[locale] },
      ...problem.subproblems.map((subproblem, index) => ({
        type: 'text' as const,
        text: `(${index + 1}) ${subproblem[locale]}`,
      })),
    ],
    guide: problem.decisions.map((decision) => ({ type: 'blank', blankId: decision.id })),
    blanks: problem.decisions.map((decision) => buildBlank(decision, locale)),
    simulation: [],
    fullExplanation: problem.summary[locale],
  }))
}

export const mathPracticeCountingFoundationSource = buildSource('ja')
export const mathPracticeCountingFoundationSourceZh = buildSource('zh')
