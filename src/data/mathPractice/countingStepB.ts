import type {
  MathPracticeSourceBlank,
  MathPracticeSourceChoice,
  MathPracticeSourceQuestion,
} from './source'

type Locale = 'ja' | 'zh'
type Localized = Record<Locale, string>

type Decision = {
  id: string
  prompt: Localized
  options: readonly [string, string, string, string]
  feedback: readonly [Localized | null, Localized | null, Localized | null, Localized | null]
  skillTag: MathPracticeSourceBlank['skillTag']
  knowledgeTag: string
  explanation: Localized
}

type Problem = {
  problemNo: number
  title: Localized
  estimatedSeconds: number
  stem: Localized
  subproblems: Localized[]
  decisions: Decision[]
  summary: Localized
}

const optionIds = ['a', 'b', 'c', 'd'] as const

// Feedback corresponds to the approved A–D order. The single null marks the correct choice.
const problems: Problem[] = [
  {
    problemNo: 15,
    title: { ja: '領域の要素数を復元する', zh: '根据区域求元素个数' },
    estimatedSeconds: 260,
    stem: {
      ja: '全体集合Uとその部分集合A、Bに対して、n(U)=50、n(A∪B)=42、n(A∩B)=3、n(Ā∩B)=15 であるとき、次の集合の要素の個数を求めよ。',
      zh: '全集 U 及其子集 A、B 满足 n(U)=50、n(A∪B)=42、n(A∩B)=3、n(Ā∩B)=15。求下列各集合的元素个数。',
    },
    subproblems: [
      { ja: '(1) Ā∩B̄。AにもBにも属さない領域。', zh: '(1) Ā∩B̄。既不属于 A 也不属于 B 的部分。' },
      { ja: '(2) A∩B̄。Aだけに属する領域。', zh: '(2) A∩B̄。只属于 A 的部分。' },
      { ja: '(3) A。Aに属する領域。', zh: '(3) A。属于 A 的部分。' },
    ],
    decisions: [
      {
        id: 'neither-count',
        prompt: {
          ja: '全体50個のうち、どちらの集合にも入らない部分は何個ですか。',
          zh: '在 50 个元素中，既不属于 A 也不属于 B 的有多少个？',
        },
        options: ['42', '8', '47', '35'],
        feedback: [
          { ja: '和集合です。', zh: '这是并集的元素个数。' },
          null,
          { ja: '共通部分だけを引いています。', zh: '这里只减去了交集。' },
          { ja: 'Bだけの領域しか除いていません。', zh: '这里只去掉了仅属于 B 的部分。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'complement-cardinality',
        explanation: {
          ja: '和集合42個を全体から除く。50−42＝8個。',
          zh: '从全集中去掉并集的 42 个元素。50−42＝8，共 8 个。',
        },
      },
      {
        id: 'a-only-count',
        prompt: {
          ja: '和集合の中でAだけに属する部分は何個ですか。',
          zh: '在并集中，只属于 A 的部分有多少个元素？',
        },
        options: ['27', '15', '24', '39'],
        feedback: [
          { ja: '共通部分も残しています。', zh: '这里还保留了交集。' },
          { ja: 'Bだけの部分です。', zh: '这是只属于 B 的部分。' },
          null,
          { ja: '共通部分を除いた後にBだけの部分も除きます。', zh: '去掉交集后，还要去掉只属于 B 的部分。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'set-difference-cardinality',
        explanation: {
          ja: '42−3−15＝24個。',
          zh: '42−3−15＝24，共 24 个。',
        },
      },
      {
        id: 'a-count',
        prompt: {
          ja: 'Aに属する数は何個ですか。',
          zh: '属于 A 的元素有多少个？',
        },
        options: ['27', '24', '18', '42'],
        feedback: [
          null,
          { ja: 'Aだけの部分です。', zh: '这是只属于 A 的部分。' },
          { ja: 'Bの個数です。', zh: '这是 B 的元素个数。' },
          { ja: '和集合です。', zh: '这是并集的元素个数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'union-cardinality',
        explanation: {
          ja: 'Aだけの24個に共通部分3個を戻す。24＋3＝27個。',
          zh: '在只属于 A 的 24 个元素中加回交集的 3 个元素。24＋3＝27，共 27 个。',
        },
      },
    ],
    summary: {
      ja: 'どちらにも属さないのは50−42＝8個。Aだけに属するのは42−3−15＝24個。A全体には共通部分3個も入るので24＋3＝27個です。',
      zh: '既不属于 A 也不属于 B 的有 50−42＝8 个，只属于 A 的有 42−3−15＝24 个。整个 A 还包括交集的 3 个，所以有 24＋3＝27 个。',
    },
  },
  {
    problemNo: 16,
    title: { ja: '両端を含む区間の倍数', zh: '包含两端的区间内的倍数' },
    estimatedSeconds: 420,
    stem: {
      ja: '500以上1000以下の整数のうち、次のような数は何個あるか。',
      zh: '在 500 到 1000（含两端）的整数中，满足下列条件的数各有多少个？',
    },
    subproblems: [
      { ja: '(1) 11の倍数でない整数', zh: '(1) 不是 11 的倍数的整数' },
      { ja: '(2) 11の倍数であるが3の倍数でない整数', zh: '(2) 是 11 的倍数但不是 3 的倍数的整数' },
    ],
    decisions: [
      {
        id: 'range-total',
        prompt: {
          ja: '500以上1000以下の整数は全部で何個ですか。',
          zh: '从 500 到 1000 的整数一共有多少个？',
        },
        options: ['500', '499', '1000', '501'],
        feedback: [
          { ja: '両端の差です。', zh: '这是两个端点的差。' },
          { ja: '両端を含めて確認します。', zh: '检查是否包含了两个端点。' },
          { ja: '数え始めが500です。', zh: '要从 500 开始数。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'inclusive-integer-range',
        explanation: {
          ja: '両端を含むので1000−500＋1＝501個。',
          zh: '包括两个端点，因此 1000−500＋1＝501，共 501 个。',
        },
      },
      {
        id: 'multiples-eleven',
        prompt: {
          ja: 'この区間に11の倍数はいくつありますか。',
          zh: '在这个区间内，11 的倍数有多少个？',
        },
        options: ['44', '45', '46', '90'],
        feedback: [
          { ja: '最後の倍数を含めて数えます。', zh: '数的时候要包括最后一个倍数。' },
          null,
          { ja: '495が範囲に入るか確認します。', zh: '检查 495 是否在范围内。' },
          { ja: '500未満を除きます。', zh: '要去掉小于 500 的倍数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'count-multiples',
        explanation: {
          ja: '11×46から11×90まで。90−46＋1＝45個。',
          zh: '从 11×46 到 11×90。90−46＋1＝45，共 45 个。',
        },
      },
      {
        id: 'non-eleven',
        prompt: {
          ja: '11の倍数を除くと何個残りますか。',
          zh: '去掉 11 的倍数后，还剩多少个整数？',
        },
        options: ['455', '45', '456', '457'],
        feedback: [
          { ja: '全体の両端を確認します。', zh: '检查总个数是否包括两个端点。' },
          { ja: '除く側です。', zh: '这是要去掉的个数。' },
          null,
          { ja: '11の倍数の最初と最後を両方数えます。', zh: '要把 11 的第一个和最后一个倍数都数进去。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'complement-cardinality',
        explanation: {
          ja: '全体501個から45個を除き、456個。',
          zh: '从 501 个整数中去掉 45 个，还剩 456 个。',
        },
      },
      {
        id: 'common-step',
        prompt: {
          ja: '11でも3でも割り切れる、最小の正の整数はいくつですか。',
          zh: '既能被 11 整除又能被 3 整除的最小正整数是多少？',
        },
        options: ['33', '3', '14', '11'],
        feedback: [
          null,
          { ja: '11でも割り切れますか。', zh: '这个数也能被 11 整除吗？' },
          { ja: '足し算で出た数の割り切れ方を確かめます。', zh: '检查相加得到的数能否被这两个数分别整除。' },
          { ja: '3でも割り切れますか。', zh: '这个数也能被 3 整除吗？' },
        ],
        skillTag: 'law-selection',
        knowledgeTag: 'least-common-multiple',
        explanation: {
          ja: '11と3の最小公倍数は33。',
          zh: '11 和 3 的最小公倍数是 33。',
        },
      },
      {
        id: 'multiples-both',
        prompt: {
          ja: 'この区間に33の倍数はいくつありますか。',
          zh: '在这个区间内，33 的倍数有多少个？',
        },
        options: ['30', '14', '16', '15'],
        feedback: [
          { ja: '500未満を除きます。', zh: '要去掉小于 500 的倍数。' },
          { ja: '最後の倍数を含めます。', zh: '数的时候要包括最后一个倍数。' },
          { ja: '495が入りません。', zh: '495 不在范围内。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'count-multiples',
        explanation: {
          ja: '33×16から33×30まで。30−16＋1＝15個。',
          zh: '从 33×16 到 33×30。30−16＋1＝15，共 15 个。',
        },
      },
      {
        id: 'eleven-only',
        prompt: {
          ja: '11で割り切れ、3では割り切れない整数は何個ですか。',
          zh: '能被 11 整除但不能被 3 整除的整数有多少个？',
        },
        options: ['45', '30', '15', '60'],
        feedback: [
          { ja: '両方の倍数が入っています。', zh: '这里包括了两者的公倍数。' },
          null,
          { ja: '除く側です。', zh: '这是要去掉的个数。' },
          { ja: '共通部分を加えないでください。', zh: '不应该加上交集。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'set-difference-cardinality',
        explanation: {
          ja: '11の倍数45個から、33の倍数15個を除いて30個。',
          zh: '从 11 的 45 个倍数中去掉 33 的 15 个倍数，还剩 30 个。',
        },
      },
    ],
    summary: {
      ja: '整数は501個。11の倍数は11×46から11×90までの45個なので、11の倍数でない整数は501−45＝456個。33の倍数は33×16から33×30までの15個なので、11で割り切れて3では割り切れない整数は45−15＝30個です。',
      zh: '整数共有 501 个。11 的倍数从 11×46 到 11×90，共 45 个，所以不是 11 的倍数的有 501−45＝456 个。33 的倍数从 33×16 到 33×30，共 15 个，所以能被 11 整除但不能被 3 整除的有 45−15＝30 个。',
    },
  },
  {
    problemNo: 17,
    title: { ja: '二教科の合格者', zh: '两门考试的通过人数' },
    estimatedSeconds: 230,
    stem: {
      ja: '60人の生徒に数学と英語の試験を行った。数学の合格者は50人、英語の合格者は30人、2教科ともに不合格であった者は8人であった。',
      zh: '给 60 名学生进行了数学和英语考试。通过数学的有 50 人，通过英语的有 30 人，两门都没通过的有 8 人。',
    },
    subproblems: [
      { ja: '(1) 2教科とも合格した者は何人か。', zh: '(1) 两门考试都通过的有多少人？' },
      { ja: '(2) 数学だけ合格した者は何人か。', zh: '(2) 只通过数学考试的有多少人？' },
    ],
    decisions: [
      {
        id: 'union-count',
        prompt: {
          ja: '60人のうち、少なくとも一方に合格したのは何人ですか。',
          zh: '在 60 人中，至少通过一门考试的有多少人？',
        },
        options: ['8', '60', '52', '80'],
        feedback: [
          { ja: '両方不合格です。', zh: '这是两门都没通过的人数。' },
          { ja: '両方不合格を含みます。', zh: '这里包括了两门都没通过的人。' },
          null,
          { ja: '各教科の合格者の単純な合計です。', zh: '这是两门考试各自通过人数的直接相加。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'union-cardinality',
        explanation: {
          ja: '両方不合格の8人を除く。60−8＝52人。',
          zh: '去掉两门都没通过的 8 人。60−8＝52，共 52 人。',
        },
      },
      {
        id: 'both-count',
        prompt: {
          ja: '両方に合格したのは何人ですか。',
          zh: '两门考试都通过的有多少人？',
        },
        options: ['28', '20', '52', '8'],
        feedback: [
          null,
          { ja: '全員が少なくとも一方に合格した場合の数です。', zh: '这是所有人至少通过一门考试时的交集人数。' },
          { ja: '少なくとも一方です。', zh: '这是至少通过一门考试的人数。' },
          { ja: '両方不合格です。', zh: '这是两门都没通过的人数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'intersection-cardinality',
        explanation: {
          ja: '50＋30は両方合格した人を二度数えている。和集合52を引くと28人。',
          zh: '计算 50＋30 时，两门都通过的人被数了两次。减去并集人数 52，就得到 28 人。',
        },
      },
      {
        id: 'math-only',
        prompt: {
          ja: '数学だけに合格したのは何人ですか。',
          zh: '只通过数学考试的有多少人？',
        },
        options: ['50', '28', '2', '22'],
        feedback: [
          { ja: '英語にも合格した人を含みます。', zh: '这里包括也通过英语考试的人。' },
          { ja: '除く人数です。', zh: '这是要去掉的人数。' },
          { ja: '英語だけの人数です。', zh: '这是只通过英语考试的人数。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'set-difference-cardinality',
        explanation: {
          ja: '数学の合格者50人から両方の28人を除き、22人。',
          zh: '从通过数学考试的 50 人中去掉两门都通过的 28 人，得到 22 人。',
        },
      },
    ],
    summary: {
      ja: '少なくとも一方に合格したのは60−8＝52人。両方に合格したのは50＋30−52＝28人。数学だけに合格したのは50−28＝22人です。',
      zh: '至少通过一门考试的有 60−8＝52 人，两门都通过的有 50＋30−52＝28 人，只通过数学的有 50−28＝22 人。',
    },
  },
  {
    problemNo: 18,
    title: { ja: '購読率から世帯数を求める', zh: '根据订阅比例求家庭户数' },
    estimatedSeconds: 250,
    stem: {
      ja: 'ある地区で、新聞Aを購読している世帯は全体の50%、新聞Bを購読している世帯は全体の60%、両方を購読している世帯は全体の30%、どちらも購読していない世帯は8世帯であった。',
      zh: '在某地区，订阅 A 报的家庭占 50%，订阅 B 报的占 60%，两种报纸都订阅的占 30%，两种都不订阅的有 8 户。',
    },
    subproblems: [
      { ja: '前半　Aだけ購読している世帯は全体の何%か。', zh: '前半　只订阅 A 报的家庭占百分之几？' },
      { ja: '後半　この地区の世帯数を求めよ。', zh: '后半　求这个地区的总户数。' },
    ],
    decisions: [
      {
        id: 'a-only-percent',
        prompt: {
          ja: 'Aだけを購読する世帯は、全体の何%ですか。',
          zh: '只订阅 A 报的家庭占全部家庭的百分之几？',
        },
        options: ['30%', '50%', '20%', '80%'],
        feedback: [
          { ja: '30%は二つの円の重なりです。Aの円からそこを除くと、どこが残りますか。', zh: '30%是两圆的重叠区域。从A圆中去掉这一部分，还剩哪里？' },
          { ja: '両方購読を含みます。', zh: '这里包括了两种报纸都订阅的家庭。' },
          null,
          { ja: '少なくとも一方を購読する割合です。', zh: '这是至少订阅一种报纸的比例。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'set-difference-cardinality',
        explanation: {
          ja: 'Aの50%には両紙を読む世帯も含まれる。重なりを取り除くと、Aだけを読む世帯は全体の20%。',
          zh: '只订阅 A 报的比例是 50%−30%＝20%。',
        },
      },
      {
        id: 'neither-percent',
        prompt: {
          ja: 'どちらも購読しない8世帯は、全体の何%ですか。',
          zh: '两种报纸都不订阅的 8 户家庭占全部家庭的百分之几？',
        },
        options: ['80%', '20%', '30%', '10%'],
        feedback: [
          { ja: '少なくとも一方を購読します。', zh: '这是至少订阅一种报纸的比例。' },
          null,
          { ja: '二つの円が重なる所を選んでいます。どちらも読まない世帯は、円の内側と外側のどちらですか。', zh: '这是两种报纸都订阅的比例。' },
          { ja: '重なりを考えて和集合から求めます。', zh: '考虑重复计算的部分，先求出并集的比例。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'complement-cardinality',
        explanation: {
          ja: '少なくとも一方を購読するのは50%＋60%−30%＝80%。どちらも購読しないのは20%。',
          zh: '至少订阅一种报纸的比例是 50%＋60%−30%＝80%。两种都不订阅的比例是 20%。',
        },
      },
      {
        id: 'household-total',
        prompt: {
          ja: '8世帯が全体の20%なら、この地区は全部で何世帯ですか。',
          zh: '如果 8 户占全部家庭的 20%，这个地区一共有多少户？',
        },
        options: ['40', '10', '20', '8'],
        feedback: [
          null,
          { ja: '8を80%としたときの全体です。', zh: '这是把 8 户当成 80% 时算出的总户数。' },
          { ja: '割合の数値です。', zh: '这是百分数中的数值。' },
          { ja: '購読しない世帯数です。', zh: '这是两种报纸都不订阅的户数。' },
        ],
        skillTag: 'equation-building',
        knowledgeTag: 'percentage',
        explanation: {
          ja: '全世帯数を N とすると 0.20N＝8。N＝40世帯。',
          zh: '设总户数为 N，则 0.20N＝8。N＝40，共 40 户。',
        },
      },
    ],
    summary: {
      ja: 'Aだけを購読する世帯は50%−30%＝20%。少なくとも一方を購読する世帯は50%＋60%−30%＝80%なので、どちらも購読しない8世帯は全体の20%。この地区には8÷0.20＝40世帯あります。',
      zh: '只订阅 A 报的家庭占 50%−30%＝20%。至少订阅一种报纸的家庭占 50%＋60%−30%＝80%，因此两种都不订阅的 8 户占总户数的 20%。这个地区共有 8÷0.20＝40 户。',
    },
  },
  {
    problemNo: 19,
    title: { ja: '共通部分の最大・最小', zh: '交集人数的最大值和最小值' },
    estimatedSeconds: 420,
    stem: {
      ja: '海外旅行者100人のうち、75人がカゼ薬を、80人が胃薬を携帯していた。次のような人は、最も多くて何人か。また、最も少なくて何人か。',
      zh: '在 100 名出国旅行者中，75 人携带了感冒药，80 人携带了胃药。满足下列各条件的人数最多是多少，最少是多少？',
    },
    subproblems: [
      { ja: '(1) カゼ薬と胃薬を両方とも携帯した人', zh: '(1) 感冒药和胃药都携带的人' },
      { ja: '(2) カゼ薬と胃薬を両方とも携帯していない人', zh: '(2) 感冒药和胃药都没携带的人' },
    ],
    decisions: [
      {
        id: 'both-max',
        prompt: {
          ja: '両方の薬を持つ人数を x とします。x は最大で何人ですか。',
          zh: '设两种药都携带的人数为 x。x 最大是多少？',
        },
        options: ['80', '55', '100', '75'],
        feedback: [
          { ja: '持ち主が少ない方の人数を超えます。', zh: '这超过了人数较少的那一组。' },
          { ja: '重なりが必要になる下限です。', zh: '这是重叠部分必须达到的最小人数。' },
          { ja: '少なくとも片方を持たない人も含みます。', zh: '这个数包括了没有携带其中至少一种药的人。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'intersection-bounds',
        explanation: {
          ja: 'xは75人と80人の両方を超えられない。75人全員が80人の側に入る場合に最大75人となる。',
          zh: 'x 不能超过 75 和 80 中的任何一个。如果携带感冒药的 75 人都携带了胃药，最大值就是 75 人。',
        },
      },
      {
        id: 'both-min',
        prompt: {
          ja: '両方の薬を持つ人数 x は最小で何人ですか。',
          zh: '两种药都携带的人数 x 最小是多少？',
        },
        options: ['0', '55', '75', '80'],
        feedback: [
          { ja: 'この場合だと片方以上を持つ人数が100を超えます。', zh: '这样至少携带一种药的人数就会超过 100。' },
          null,
          { ja: '最大です。', zh: '这是最大值。' },
          { ja: '小さい方の集合の人数を超えます。', zh: '这超过了人数较少的那一组。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'intersection-bounds',
        explanation: {
          ja: '和集合は75＋80−x人で、100人以下。よってx≧55。全員が少なくとも一方を持つ配置で、最小55人を取れる。',
          zh: '并集有 75＋80−x 人，且不超过 100 人。因此 x≧55。当每个人都至少携带一种药时，可以达到最小值 55 人。',
        },
      },
      {
        id: 'neither-expression',
        prompt: {
          ja: 'どちらの薬も持たない人数を x を使って表しましょう。',
          zh: '用 x 表示两种药都没携带的人数。',
        },
        options: ['55−x', '100−x', 'x−55', '155−x'],
        feedback: [
          { ja: '全体から和集合を引く順序を確認します。', zh: '检查从总人数中减去并集人数的顺序。' },
          { ja: '両方持つ人だけを除いています。', zh: '这里只去掉了两种药都携带的人。' },
          null,
          { ja: '和集合の人数です。', zh: '这是并集的人数。' },
        ],
        skillTag: 'equation-building',
        knowledgeTag: 'complement-cardinality',
        explanation: {
          ja: '100−(75＋80−x)＝x−55人。',
          zh: '100−(75＋80−x)＝x−55，单位是人。',
        },
      },
      {
        id: 'neither-max',
        prompt: {
          ja: 'どちらの薬も持たない人数は最大で何人ですか。',
          zh: '两种药都没携带的最多有多少人？',
        },
        options: ['0', '25', '55', '20'],
        feedback: [
          { ja: '重なりが最小のときです。', zh: '这是重叠部分最小时的结果。' },
          { ja: '片方の薬だけを見ると残る人数です。', zh: '这是只考虑其中一种药时剩下的人数。' },
          { ja: '共通部分の最小値です。', zh: '这是交集人数的最小值。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'complement-bounds',
        explanation: {
          ja: 'xが大きいと x−55 も大きい。x＝75で最大20人。',
          zh: 'x 越大，x−55 也越大。x＝75 时，最大值为 20 人。',
        },
      },
      {
        id: 'neither-min',
        prompt: {
          ja: 'どちらの薬も持たない人数は最小で何人ですか。',
          zh: '两种药都没携带的最少有多少人？',
        },
        options: ['0', '20', '25', '55'],
        feedback: [
          null,
          { ja: '重なりが最大のときです。', zh: '这是重叠部分最大时的结果。' },
          { ja: '片方の薬だけを見ると残る人数です。', zh: '这是只考虑其中一种药时剩下的人数。' },
          { ja: '共通部分の最小値です。', zh: '这是交集人数的最小值。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'complement-bounds',
        explanation: {
          ja: 'x＝55で最小0人。全員が少なくとも一方を所持する。',
          zh: 'x＝55 时，最小值为 0 人。每个人都至少携带了一种药。',
        },
      },
    ],
    summary: {
      ja: '両方を持つ人数を x とすると、和集合が100以下なので x≧55、両集合の人数を超えられないので x≦75。x＝75ではカゼ薬だけ0人、胃薬だけ5人、両方75人、どちらもなし20人。x＝55では順に20人、25人、55人、0人です。どちらの薬も持たない人数は x−55 なので、最大20人、最小0人です。',
      zh: '设两种药都携带的人数为 x。并集人数不超过 100，所以 x≧55；交集人数不能超过任意一组，所以 x≦75。x＝75 时，只携带感冒药、只携带胃药、两种都携带、两种都没携带的人数依次为 0、5、75、20；x＝55 时，依次为 20、25、55、0。两种药都没携带的人数为 x−55，所以最多 20 人，最少 0 人。',
    },
  },
]

function buildBlank(decision: Decision, locale: Locale): MathPracticeSourceBlank {
  const choices = optionIds.map<MathPracticeSourceChoice>((id, index) => {
    const label = decision.options[index]
    const feedback = decision.feedback[index]
    return feedback
      ? { id, label, wrongReason: feedback[locale] }
      : { id, label, correct: true }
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
      ...problem.subproblems.map((subproblem) => ({ type: 'text' as const, text: subproblem[locale] })),
    ],
    guide: problem.decisions.map((decision) => ({ type: 'blank', blankId: decision.id })),
    blanks: problem.decisions.map((decision) => buildBlank(decision, locale)),
    simulation: [],
    fullExplanation: problem.summary[locale],
  }))
}

export const mathPracticeCountingStepBSource = buildSource('ja')
export const mathPracticeCountingStepBSourceZh = buildSource('zh')
