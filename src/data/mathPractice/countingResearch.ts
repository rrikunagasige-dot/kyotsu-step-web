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
    problemNo: 20,
    title: { ja: '3種類の倍数', zh: '三种倍数' },
    estimatedSeconds: 460,
    stem: {
      ja: '1から100までの整数を数える。Aを2の倍数、Bを3の倍数、Cを7の倍数とする。',
      zh: '在 1 到 100 的整数中，设 A 为 2 的倍数构成的集合，B 为 3 的倍数构成的集合，C 为 7 的倍数构成的集合。',
    },
    subproblems: [
      { ja: '(1) 少なくとも一つの条件を満たす整数はいくつあるか。', zh: '(1) 至少满足一个条件的整数有多少个？' },
      { ja: '(2) 2で割り切れ、3でも7でも割り切れない整数はいくつあるか。', zh: '(2) 能被 2 整除，但既不能被 3 整除也不能被 7 整除的整数有多少个？' },
    ],
    decisions: [
      {
        id: 'single-counts',
        prompt: {
          ja: '2、3、7の倍数は、それぞれ何個ありますか。',
          zh: '2、3、7 的倍数分别有多少个？',
        },
        options: ['(50,34,14)', '(50,33,14)', '(49,33,14)', '(50,33,15)'],
        feedback: [
          { ja: '3×34は100以下か確かめます。', zh: '检查 3×34 是否不超过 100。' },
          null,
          { ja: '100も2で割れるか確かめます。', zh: '检查 100 能不能也被 2 整除。' },
          { ja: '7×15は100以下か確かめます。', zh: '检查 7×15 是否不超过 100。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'count-multiples',
        explanation: {
          ja: '100÷2＝50。3×33＝99、7×14＝98。次の倍数は100を超えるので、50・33・14個。',
          zh: '100÷2＝50。3×33＝99，7×14＝98。3 和 7 的下一个倍数都超过 100，所以分别有 50、33、14 个。',
        },
      },
      {
        id: 'pair-divisors',
        prompt: {
          ja: '2と3、3と7、7と2のすべての共通倍数を数えるには、それぞれ何の倍数を調べますか。',
          zh: '要数出 2 和 3、3 和 7、7 和 2 的所有公倍数，应分别数哪三个数的倍数？',
        },
        options: ['(5,10,9)', '(6,7,14)', '(6,21,7)', '(6,21,14)'],
        feedback: [
          { ja: '二数の和です。', zh: '这些数是每一对数的和。' },
          { ja: '7自体は3で割れるか確認します。', zh: '检查 7 本身能不能被 3 整除。' },
          { ja: '7自体は2で割れるか確認します。', zh: '检查 7 本身能不能被 2 整除。' },
          null,
        ],
        skillTag: 'law-selection',
        knowledgeTag: 'least-common-multiple',
        explanation: {
          ja: '共通倍数は最小公倍数の倍数。組ごとの最小公倍数は6・21・14。',
          zh: '公倍数都是最小公倍数的倍数。这三对数的最小公倍数分别是 6、21、14。',
        },
      },
      {
        id: 'pair-counts',
        prompt: {
          ja: '6、21、14の倍数は、それぞれ何個ありますか。',
          zh: '6、21、14 的倍数分别有多少个？',
        },
        options: ['(16,4,7)', '(17,4,7)', '(16,5,7)', '(16,4,8)'],
        feedback: [
          null,
          { ja: '6×17が100以下か確認します。', zh: '检查 6×17 是否不超过 100。' },
          { ja: '21×5が100以下か確認します。', zh: '检查 21×5 是否不超过 100。' },
          { ja: '14×8が100以下か確認します。', zh: '检查 14×8 是否不超过 100。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'count-multiples',
        explanation: {
          ja: '6×16＝96、21×4＝84、14×7＝98。どれも次の倍数は100を超える。',
          zh: '6×16＝96，21×4＝84，14×7＝98。三者的下一个倍数都超过 100。',
        },
      },
      {
        id: 'triple-count',
        prompt: {
          ja: '2、3、7のすべてで割り切れる数は何個ありますか。',
          zh: '既能被 2 整除，又能被 3 和 7 整除的数有多少个？',
        },
        options: ['1', '4', '2', '7'],
        feedback: [
          { ja: '42の次の倍数を確認。', zh: '检查 42 的下一个倍数。' },
          { ja: '4は3と7で割れる個数です。', zh: '4 是能同时被 3 和 7 整除的数的个数。' },
          null,
          { ja: '7は2と7で割れる個数です。', zh: '7 是能同时被 2 和 7 整除的数的个数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'intersection-cardinality',
        explanation: {
          ja: '最小公倍数は42。100以下には42と84の2個がある。',
          zh: '2、3、7 的最小公倍数是 42。不超过 100 的正倍数只有 42 和 84，共 2 个。',
        },
      },
      {
        id: 'triple-correction',
        prompt: {
          ja: '三つの集合の個数を足し、二つずつの共通部分をすべて引きました。三つすべてに入る数は、この時点で何回数えられていますか。',
          zh: '已经将三个集合的元素个数相加，再减去三个两两交集的元素个数。此时，同时属于三个集合的数被数了几次？',
        },
        options: [{ ja: '0回', zh: '0 次' }, { ja: '1回', zh: '1 次' }, { ja: '2回', zh: '2 次' }, { ja: '3回', zh: '3 次' }],
        feedback: [
          null,
          { ja: '二つの共通部分を引いたところで止まっています。', zh: '这是只减去了两个两两交集时的次数。' },
          { ja: '一つだけ引いたところです。', zh: '这是只减去了一个两两交集时的次数。' },
          { ja: '最初に足した直後です。', zh: '这是刚把三个集合的元素个数相加时的次数。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'inclusion-exclusion',
        explanation: {
          ja: '三つの輪で3回足し、二つずつの重なりで3回引いた。0回になった中央を1回加え直す。',
          zh: '这个数原先随三个集合被加了 3 次，又随三个两两交集被减了 3 次。交集中心现在被数了 0 次，所以要加回 1 次。',
        },
      },
      {
        id: 'union-total',
        prompt: {
          ja: '少なくとも一つの条件を満たす数は何個ですか。',
          zh: '满足至少一个条件的数有多少个？',
        },
        options: ['70', '68', '97', '72'],
        feedback: [
          { ja: '中央が0回のまま。', zh: '三重交集仍然被数了 0 次。' },
          { ja: '中央をさらに引いています。', zh: '这样又减了一次三重交集。' },
          { ja: '重なりをまだ調整していません。', zh: '还没有调整重叠部分的次数。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'inclusion-exclusion',
        explanation: {
          ja: '50＋33＋14−16−4−7＋2＝72個。',
          zh: '50＋33＋14−16−4−7＋2＝72，共 72 个。',
        },
      },
      {
        id: 'excluded-region',
        prompt: {
          ja: 'Aの中から、どの範囲を取り除きますか。',
          zh: '应从 A 中去掉哪一部分？',
        },
        options: [{ ja: 'BとCの両方に入る部分だけ', zh: '只去掉同时属于 B 和 C 的部分' }, { ja: 'BとCの少なくとも一方に入る部分', zh: '属于 B 或 C 中至少一个集合的部分' }, { ja: 'BにもCにも入らない部分', zh: '既不属于 B 也不属于 C 的部分' }, { ja: 'Bに入る部分だけ', zh: '只去掉属于 B 的部分' }],
        feedback: [
          { ja: '片方にしか入らない場合が残ります。', zh: '只属于 B 或只属于 C 的数还会留下。' },
          null,
          { ja: '求めたい部分です。', zh: '这正是题目要保留的部分。' },
          { ja: 'Cに入る数が残ります。', zh: '还有属于 C 的数会留下。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'set-difference-cardinality',
        explanation: {
          ja: 'Aの中でBまたはCに入る部分を除く。中央は除く範囲に含まれる。',
          zh: '从 A 中去掉属于 B 或 C 的数。三重交集也在要去掉的范围内。',
        },
      },
      {
        id: 'remaining-total',
        prompt: {
          ja: '2で割り切れ、3でも7でも割り切れない数は何個ですか。',
          zh: '能被 2 整除，但既不能被 3 整除也不能被 7 整除的数有多少个？',
        },
        options: ['27', '34', '29', '43'],
        feedback: [
          { ja: '中央を二度除いています。', zh: '把三重交集去掉了两次。' },
          { ja: 'AとBの共通部分しか除いていません。', zh: '只去掉了 A 和 B 的交集。' },
          null,
          { ja: 'AとCの共通部分しか除いていません。', zh: '只去掉了 A 和 C 的交集。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'set-difference-cardinality',
        explanation: {
          ja: '除く数は16＋7−2＝21個。50−21＝29個。',
          zh: '要去掉的数有 16＋7−2＝21 个，所以剩下 50−21＝29 个。',
        },
      },
    ],
    summary: {
      ja: '2、3、7の倍数は50・33・14個。2と3、3と7、7と2の共通部分は16・4・7個、三つの共通部分は2個です。少なくとも一つで割り切れる数は50＋33＋14−16−4−7＋2＝72個。2で割り切れ、3でも7でも割り切れない数は50−(16＋7−2)＝29個です。',
      zh: '2、3、7 的倍数分别有 50、33、14 个。2 和 3、3 和 7、7 和 2 的倍数集合的交集分别有 16、4、7 个，三重交集有 2 个。至少能被其中一个数整除的有 50＋33＋14−16−4−7＋2＝72 个。能被 2 整除，但既不能被 3 整除也不能被 7 整除的有 50−(16＋7−2)＝29 个。',
    },
  },
  {
    problemNo: 21,
    title: { ja: '三つの都市への旅行', zh: '三个城市的旅行经历' },
    estimatedSeconds: 500,
    stem: {
      ja: '調べた68人は全員、A・B・Cのうち少なくとも一つの都市を訪れた。BとCは両方21人、少なくとも一方59人。CとAは両方19人、少なくとも一方56人。AとBは両方25人、少なくとも一方60人。',
      zh: '参加调查的 68 人都至少去过 A、B、C 三座城市中的一座。B 和 C 都去过的有 21 人，至少去过其中一座的有 59 人。C 和 A 都去过的有 19 人，至少去过其中一座的有 56 人。A 和 B 都去过的有 25 人，至少去过其中一座的有 60 人。',
    },
    subproblems: [
      { ja: '(1) 各都市を訪れた人数を求める。', zh: '(1) 求去过各座城市的人数。' },
      { ja: '(2) 全都市を訪れた人数を求める。', zh: '(2) 求三座城市都去过的人数。' },
    ],
    decisions: [
      {
        id: 'pair-sum-rule',
        prompt: {
          ja: 'Bを訪れた人数とCを訪れた人数を足すとき、両方を訪れた人は何回数えますか。',
          zh: '把去过 B 的人数和去过 C 的人数相加，同时去过这两座城市的人被数了几次？',
        },
        options: [{ ja: '0回', zh: '0 次' }, { ja: '1回', zh: '1 次' }, { ja: '2回', zh: '2 次' }, { ja: '3回', zh: '3 次' }],
        feedback: [
          { ja: 'どちらの人数にも入れない数え方。', zh: '这样会让这类人在两个集合里都没被数到。' },
          { ja: '和集合の数え方。', zh: '这是按并集计数的次数。' },
          null,
          { ja: '今回足す都市数を確認します。', zh: '检查这次相加涉及几座城市。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'intersection-cardinality',
        explanation: {
          ja: '両方を訪れた人は、BとCの人数にそれぞれ1回ずつ入る。',
          zh: '两座城市都去过的人，在去过 B 的人数和去过 C 的人数中各出现 1 次。',
        },
      },
      {
        id: 'pair-sum-values',
        prompt: {
          ja: 'b＋c、c＋a、a＋bは、それぞれ何人ですか。a・b・cはA・B・Cを訪れた人数です。',
          zh: '设去过 A、B、C 的人数分别为 a、b、c。b＋c、c＋a、a＋b 分别等于多少？',
        },
        options: ['(80,75,85)', '(59,56,60)', '(38,37,35)', '(85,75,80)'],
        feedback: [
          null,
          { ja: '少なくとも一方の人数。', zh: '这是至少去过其中一座城市的人数。' },
          { ja: '共通部分を引いています。', zh: '这样把交集的人数减掉了。' },
          { ja: 'B・CとA・Bの対応を確認します。', zh: '检查数值分别对应 B 和 C，还是 A 和 B。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'union-cardinality',
        explanation: {
          ja: 'b＋c＝59＋21＝80、c＋a＝56＋19＝75、a＋b＝60＋25＝85。',
          zh: 'b＋c＝59＋21＝80，c＋a＝56＋19＝75，a＋b＝60＋25＝85。',
        },
      },
      {
        id: 'total-repetitions',
        prompt: {
          ja: 'できた三つの式の左辺をすべて足すと、a、b、cはそれぞれ何回ずつ現れますか。',
          zh: '把这三个等式的左边全部相加，a、b、c 各出现几次？',
        },
        options: [{ ja: '1回', zh: '1 次' }, { ja: '3回', zh: '3 次' }, { ja: '0回', zh: '0 次' }, { ja: '2回', zh: '2 次' }],
        feedback: [
          { ja: '各文字が出る式をたどります。', zh: '逐一检查每个字母出现在哪些等式中。' },
          { ja: '式の本数です。', zh: '这是等式的个数。' },
          { ja: '例えばaが出る式を探します。', zh: '例如，找出左边有 a 的等式。' },
          null,
        ],
        skillTag: 'equation-building',
        knowledgeTag: 'equation-building',
        explanation: {
          ja: '左辺は(a＋b)＋(b＋c)＋(c＋a)＝2(a＋b＋c)。',
          zh: '左边的和是 (a＋b)＋(b＋c)＋(c＋a)＝2(a＋b＋c)。',
        },
      },
      {
        id: 'visit-count-total',
        prompt: {
          ja: 'a＋b＋cは何人分ですか。',
          zh: 'a＋b＋c 是多少人次？',
        },
        options: ['240', '120', '68', '80'],
        feedback: [
          { ja: '式を足した値。', zh: '这是把三个等式相加得到的数。' },
          null,
          { ja: '調査した人の人数。', zh: '这是参与调查的总人数。' },
          { ja: 'BとCの和だけです。', zh: '这只是去过 B 的人数和去过 C 的人数之和。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'union-cardinality',
        explanation: {
          ja: '(80＋75＋85)÷2＝120人分。同じ人を訪れた都市ごとに数える。',
          zh: '(80＋75＋85)÷2＝120 人次。同一个人每去过一座城市，就记 1 人次。',
        },
      },
      {
        id: 'city-counts',
        prompt: {
          ja: 'A、B、Cを訪れた人数は、それぞれ何人ですか。',
          zh: '去过 A、B、C 的分别有多少人？',
        },
        options: ['(45,40,35)', '(35,45,40)', '(40,45,35)', '(40,35,45)'],
        feedback: [
          { ja: 'aを求めるときに除く都市を確認。', zh: '求 a 时，检查应减去另外哪两座城市的人数之和。' },
          { ja: 'AとCを確認。', zh: '检查 A 和 C 各自对应的人数。' },
          null,
          { ja: 'BとCを確認します。', zh: '检查 B 和 C 各自对应的人数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'equation-building',
        explanation: {
          ja: 'a＝120−80＝40、b＝120−75＝45、c＝120−85＝35人。',
          zh: 'a＝120−80＝40，b＝120−75＝45，c＝120−85＝35，单位都是人。',
        },
      },
      {
        id: 'union-people',
        prompt: {
          ja: '三つの都市の少なくとも一つを訪れた人数は何人ですか。',
          zh: '三座城市中至少去过一座的有多少人？',
        },
        options: ['120', '59', '65', '68'],
        feedback: [
          { ja: '都市別人数を足した値。', zh: '这是把各城市的人数相加得到的人次。' },
          { ja: 'B・Cだけの和集合。', zh: '这只是 B 和 C 两个集合的并集人数。' },
          { ja: '二都市の共通部分三つの合計です。', zh: '这是三个两两交集的人数之和。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'union-cardinality',
        explanation: {
          ja: '調査した68人全員が、少なくとも一つの都市を訪れた。',
          zh: '参加调查的 68 人，每个人都至少去过这三座城市中的一座。',
        },
      },
      {
        id: 'triple-equation',
        prompt: {
          ja: '三都市すべてを訪れた人数をtとします。和集合の人数を表す式はどれですか。',
          zh: '设三座城市都去过的有 t 人。表示并集人数的等式是哪一个？',
        },
        options: ['68＝120−(21＋19＋25)＋t', '68＝120−(21＋19＋25)−t', '68＝120＋(21＋19＋25)−t', '68＝120−t'],
        feedback: [
          null,
          { ja: '共通部分を引いた後、中央が何回残るか確認。', zh: '减去两两交集后，检查三重交集还被数了几次。' },
          { ja: '二都市の重複を増やしています。', zh: '这样会增加对去过两座城市的人的重复计数。' },
          { ja: 'ちょうど二都市を訪れた人の重複を残しています。', zh: '恰好去过两座城市的人仍然被重复计算了。' },
        ],
        skillTag: 'equation-building',
        knowledgeTag: 'inclusion-exclusion',
        explanation: {
          ja: '120から二都市の重なりを三つ引く。そのとき中央は0回になるので、tを足す。',
          zh: '从 120 人次减去三个两两交集的人数。此时三重交集被数了 0 次，所以要加回 t。',
        },
      },
      {
        id: 'triple-people',
        prompt: {
          ja: '三つの都市すべてを訪れた人は何人ですか。',
          zh: '三座城市都去过的有多少人？',
        },
        options: ['55', '13', '68', '65'],
        feedback: [
          { ja: 'tを足す前の値。', zh: '这是加上 t 之前的数。' },
          null,
          { ja: '少なくとも一都市を訪れた人数です。', zh: '这是至少去过一座城市的人数。' },
          { ja: '二都市の共通部分の人数を三つ足した値です。', zh: '这是三个两两交集的人数之和。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'inclusion-exclusion',
        explanation: {
          ja: '68＝55＋t。よってt＝13人。',
          zh: '68＝55＋t，所以 t＝13，共 13 人。',
        },
      },
    ],
    summary: {
      ja: '都市別の人数をa、b、cとすると、b＋c＝80、c＋a＝75、a＋b＝85。三つの式を足して2で割るとa＋b＋c＝120人分。各都市を訪れたのはAが40人、Bが45人、Cが35人です。三都市をすべて訪れた人数をtとすると、68＝120−(21＋19＋25)＋tなのでt＝13人です。',
      zh: '设去过各城市的人数分别为 a、b、c，则 b＋c＝80，c＋a＝75，a＋b＝85。三个等式相加再除以 2，得 a＋b＋c＝120 人次。所以去过 A、B、C 的分别有 40、45、35 人。设三座城市都去过的有 t 人，则 68＝120−(21＋19＋25)＋t，所以 t＝13 人。',
    },
  },
]

function buildBlank(decision: Decision, locale: Locale): MathPracticeSourceBlank {
  const choices = optionIds.map<MathPracticeSourceChoice>((id, index) => {
    const label = decision.options[index]
    const localizedLabel = typeof label === 'string' ? label : label[locale]
    const feedback = decision.feedback[index]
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
    sectionTitle: locale === 'ja' ? '3つの集合の和集合の要素の個数' : '三个集合的并集元素个数',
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

export const mathPracticeCountingResearchSource = buildSource('ja')
export const mathPracticeCountingResearchSourceZh = buildSource('zh')
