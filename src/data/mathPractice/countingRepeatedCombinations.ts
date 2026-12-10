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

// Feedback is in the fixed A–D order. The single null marks the correct choice.
const problems: Problem[] = [
  {
    problemNo: 78,
    title: { ja: 'りんごを配る', zh: '分苹果' },
    estimatedSeconds: 200,
    stem: {
      ja: '同じものとして扱うりんご5個を、区別できる3人にすべて配る。次の場合は、それぞれ何通りか。',
      zh: '将5个相同的苹果全部分给3个不同的人。下列情况各有多少种分法？',
    },
    subproblems: [
      { ja: '(1) りんごを1個も受け取らない人がいてもよい。', zh: '(1) 允许有人一个苹果也分不到。' },
      { ja: '(2) 全員がりんごを1個以上受け取る。', zh: '(2) 每个人至少分到一个苹果。' },
    ],
    decisions: [
      {
        id: 'apple-separators',
        prompt: {
          ja: '(1) 3人分に区切るための仕切りは何本か。',
          zh: '(1) 要分成对应3个人的三个区间，需要几条隔线？',
        },
        options: ['1', '3', '5', '2'],
        feedback: [
          { ja: '二つの区画しか作れません。', zh: '一条隔线只能分出两个区间。' },
          { ja: '仕切りの本数は人の数より一つ少なくなります。', zh: '隔线比人数少一条。' },
          { ja: 'りんごの数です。', zh: '5是苹果的个数。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'repeated-combinations',
        explanation: {
          ja: '3人分を順に区切る仕切りは2本。',
          zh: '要按顺序分成对应3个人的三个区间，需要两条隔线。',
        },
      },
      {
        id: 'zero-share-example',
        prompt: {
          ja: '(1) 仕切りで3人分を区切るとき、二つの仕切りが隣り合った部分は何を表すか。',
          zh: '(1) 用隔线划分三个人的区间时，两条隔线紧挨在一起代表什么？',
        },
        options: [
          { ja: 'その人が2個受け取る', zh: '这个人分到两个苹果' },
          { ja: 'その人が0個受け取る', zh: '这个人分到零个苹果' },
          { ja: 'その人を人数から外す', zh: '这个人不计入人数' },
          { ja: '成立しない配置になる', zh: '这种排法不成立' },
        ],
        feedback: [
          { ja: '仕切りをりんごとして数えています。', zh: '隔线不是苹果。' },
          null,
          { ja: '受け取る個数が0でも人は区別します。', zh: '即使分到零个苹果，也仍要区分每个人。' },
          { ja: '0個の人がいてよい条件です。', zh: '题目允许有人分不到苹果。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'zero-allocation',
        explanation: {
          ja: '二つの仕切りの間にりんごがなければ、中央の人は0個。',
          zh: '两条隔线之间没有苹果，表示中间的那个人分到零个苹果。',
        },
      },
      {
        id: 'apple-empty-total',
        prompt: {
          ja: '(1) 0個の人がいてよい分け方は何通りか。',
          zh: '(1) 允许有人分不到苹果时，有多少种分法？',
        },
        options: ['21', '10', '42', '243'],
        feedback: [
          null,
          { ja: '仕切りも合わせて位置を数えます。', zh: '位置的总数要同时包括苹果和隔线。' },
          { ja: '二つの仕切りを区別して入れ替えています。', zh: '这个结果把两条隔线当成不同的隔线，区分了交换后的排法。' },
          { ja: 'りんご一つ一つを別の物として配った数です。', zh: '这是把每个苹果都当成不同的物品分配时的结果。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'zero-allocation',
        explanation: {
          ja: 'りんご5個と仕切り2本の計7位置から、仕切りの2位置を選ぶ。${}_{7}\\mathrm{C}_{2}$＝21。',
          zh: '5个苹果和两条隔线总共占7个位置。从中选出两条隔线的位置，${}_{7}\\mathrm{C}_{2}$＝21。',
        },
      },
      {
        id: 'apple-remaining',
        prompt: {
          ja: '(2) 先に3人に一つずつ配ると、何個のりんごが残るか。',
          zh: '(2) 先给3个人每人一个苹果，还剩几个苹果？',
        },
        options: ['1', '3', '2', '5'],
        feedback: [
          { ja: '5個から一人ずつに計3個を渡します。', zh: '从5个苹果中先拿出3个，每人给一个。' },
          { ja: '先に渡した数です。', zh: '3是已经分出去的苹果数。' },
          null,
          { ja: '先に渡す3個を引きます。', zh: '要减去先分出去的3个苹果。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'positive-allocation',
        explanation: {
          ja: '5−3＝2個が残る。残りを0個受け取る人がいてもよい。',
          zh: '5−3＝2，还剩两个苹果。剩下的苹果可以有一部分人一个也分不到。',
        },
      },
      {
        id: 'apple-positive-total',
        prompt: {
          ja: '(2) 全員が1個以上受け取る分け方は何通りか。',
          zh: '(2) 每个人至少分到一个苹果时，有多少种分法？',
        },
        options: ['21', '6', '12', '3'],
        feedback: [
          { ja: '最初から5個を0個可で配っています。', zh: '这是把全部5个苹果直接按允许有人分到零个来分的数量。' },
          null,
          { ja: '同じ仕切り同士の交換を区別しています。', zh: '这个结果还区分了两条相同的隔线互换后的排列。' },
          { ja: '二人が残りを1個ずつ取る配り方もあります。', zh: '剩下的两个苹果也可以由两个人各分一个。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'positive-allocation',
        explanation: {
          ja: '残り2個と仕切り2本で4位置。${}_{4}\\mathrm{C}_{2}$＝6。',
          zh: '2个剩余的苹果与两条隔线共占4个位置，${}_{4}\\mathrm{C}_{2}$＝6。',
        },
      },
    ],
    summary: {
      ja: '(1) りんご5個に仕切り2本を入れる。連続する仕切りの間や端の空の区画は0個を表す。${}_{7}\\mathrm{C}_{2}$＝21通り。(2) 一人に1個ずつ配り、残る2個を仕切り2本で分ける。${}_{4}\\mathrm{C}_{2}$＝6通り。',
      zh: '(1) 把5个苹果和两条隔线排成一列。相邻隔线之间或两端的空区间代表分到0个，有${}_{7}\\mathrm{C}_{2}$＝21种。(2) 先给每人一个，再用两条隔线分配剩下的两个苹果，有${}_{4}\\mathrm{C}_{2}$＝6种。',
    },
  },
  {
    problemNo: 79,
    title: { ja: '無記名投票で得票数を数える', zh: '统计不记名投票的得票数' },
    estimatedSeconds: 150,
    stem: {
      ja: '候補者は3人で、候補者とは別の8人の投票者が無記名で1票ずつ投じる。候補者は投票しない。',
      zh: '有三位候选人，另有8名投票人各投一张不记名选票。候选人不投票。',
    },
    subproblems: [
      { ja: '候補者ごとの得票数の組は何通りか。', zh: '按候选人区分，三位候选人的得票数有多少种组合？' },
    ],
    decisions: [
      {
        id: 'ballot-unit',
        prompt: {
          ja: '数える対象はどれか。',
          zh: '要数的对象是什么？',
        },
        options: [
          { ja: '投票した人ごとの候補者', zh: '每个投票人选了哪位候选人' },
          { ja: '得票数だけを大きい順にした列', zh: '把得票数从大到小排列所得的数列' },
          { ja: '候補者ごとの得票数の組', zh: '每位候选人分别得到多少票的数组' },
          { ja: '得票の最多だけ', zh: '只有最高得票数' },
        ],
        feedback: [
          { ja: '無記名で誰の票かは数えません。', zh: '投票不记名，因此不区分票是谁投的。' },
          { ja: '候補者を区別します。', zh: '要区分每位候选人。' },
          null,
          { ja: '3候補それぞれの票数を見ます。', zh: '要看三位候选人各得多少票。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'ballot-counts',
        explanation: {
          ja: '例えば候補者Aが3票、Bが2票、Cが3票という組。投票者の割当ては区別しない。',
          zh: '例如，候选人A得3票，B得2票，C得3票，这就是一个结果。不区分这些票是谁投的。',
        },
      },
      {
        id: 'vote-model',
        prompt: {
          ja: '仕切りで表すとき、丸と仕切りはそれぞれいくつか。',
          zh: '用隔线来表示时，需要几个圆和几条隔线？',
        },
        options: [
          { ja: '丸3・仕切り8', zh: '3个圆、8条隔线' },
          { ja: '丸8・仕切り3', zh: '8个圆、3条隔线' },
          { ja: '丸11・仕切り2', zh: '11个圆、2条隔线' },
          { ja: '丸8・仕切り2', zh: '8个圆、2条隔线' },
        ],
        feedback: [
          { ja: '丸が票、区画が候補者です。', zh: '圆代表选票，区间代表候选人。' },
          { ja: '3区画には仕切り2本です。', zh: '分成三个区间只需要两条隔线。' },
          { ja: '候補者の3人は投票者に含めません。', zh: '三位候选人不参加投票。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'ballot-counts',
        explanation: {
          ja: '1票を丸一つとして丸8個。候補者3人分の区切りは2本。',
          zh: '每票用一个圆表示，共8个圆。分成对应三位候选人的三个区间，要用两条隔线。',
        },
      },
      {
        id: 'vote-total',
        prompt: {
          ja: '3候補の得票数の組は何通りか。',
          zh: '三位候选人的得票数一共有多少种组合？',
        },
        options: ['45', '165', '90', '6561'],
        feedback: [
          null,
          { ja: '仕切りを3本としています。', zh: '这个结果用了三条隔线。' },
          { ja: '2本の仕切りを順序ありで選んでいます。', zh: '这个结果区分了选取两条隔线位置的先后顺序。' },
          { ja: '8人の投票先を個人ごとに区別しています。', zh: '这个结果区分了8位投票人各自投给谁。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'ballot-counts',
        explanation: {
          ja: '10位置から仕切り2位置を選んで${}_{10}\\mathrm{C}_{2}$＝45。',
          zh: '从10个位置选出两条隔线的位置，${}_{10}\\mathrm{C}_{2}$＝45。',
        },
      },
    ],
    summary: {
      ja: '候補者を区別し、8票を三区画に分ける。投票者の割当ては区別しない。丸8個と仕切り2本で${}_{10}\\mathrm{C}_{2}$＝45通り。',
      zh: '区分候选人，把8张选票分到三个对应的区间。不区分每张票是谁投的。用8个圆和两条隔线表示，有${}_{10}\\mathrm{C}_{2}$＝45种。',
    },
  },
  {
    problemNo: 80,
    title: { ja: '非負整数解と正整数解', zh: '非负整数解与正整数解' },
    estimatedSeconds: 180,
    stem: {
      ja: '次の条件を満たす整数の組 $(x,y,z)$ は、それぞれ何個か。変数 $x$、$y$、$z$ は区別する。',
      zh: '满足下列各条件的整数三元组 $(x,y,z)$ 各有多少个？变量 $x$、$y$、$z$ 彼此有别。',
    },
    subproblems: [
      { ja: '(1) $x+y+z=7$ を満たす非負整数の組。', zh: '(1) 满足 $x+y+z=7$ 的非负整数三元组。' },
      { ja: '(2) $x+y+z=9$ を満たす正整数の組。', zh: '(2) 满足 $x+y+z=9$ 的正整数三元组。' },
    ],
    decisions: [
      {
        id: 'nonnegative-model',
        prompt: {
          ja: '(1) 各変数の値を仕切りで表すのに必要な丸と仕切りはどれか。',
          zh: '(1) 用隔线表示各变量的值，需要多少个圆和多少条隔线？',
        },
        options: [
          { ja: '丸7・仕切り2', zh: '7个圆、2条隔线' },
          { ja: '丸7・仕切り3', zh: '7个圆、3条隔线' },
          { ja: '丸4・仕切り2', zh: '4个圆、2条隔线' },
          { ja: '丸9・仕切り2', zh: '9个圆、2条隔线' },
        ],
        feedback: [
          null,
          { ja: '区画が三つなら境界は二つです。', zh: '三个区间之间只有两条分界线。' },
          { ja: '各変数から1を先に引く必要はありません。', zh: '不需要事先从每个变量减去1。' },
          { ja: '(1)の合計は7です。', zh: '第(1)问的总和是7。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'nonnegative-solutions',
        explanation: {
          ja: '合計7を丸7個で表し、x、y、zの三区画に仕切り2本で分ける。',
          zh: '总和7用7个圆表示，用两条隔线分成分别对应 x、y、z 的三个区间。',
        },
      },
      {
        id: 'nonnegative-solutions',
        prompt: {
          ja: '(1) 非負整数の組は何個か。',
          zh: '(1) 非负整数三元组有多少组？',
        },
        options: ['21', '72', '36', '84'],
        feedback: [
          { ja: '丸と仕切りを合わせた位置を数えます。', zh: '总位置数要同时计入圆和隔线。' },
          { ja: '同じ仕切り2本の交換も区別しています。', zh: '这个结果还把两条相同的隔线互换算作不同的排法。' },
          null,
          { ja: '置く仕切りは二つです。', zh: '只需要放两条隔线。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'nonnegative-solutions',
        explanation: {
          ja: '丸7と仕切り2の計9位置で、${}_{9}\\mathrm{C}_{2}$＝36。',
          zh: '7个圆和两条隔线共占9个位置，所以有${}_{9}\\mathrm{C}_{2}$＝36组。',
        },
      },
      {
        id: 'positive-transform',
        prompt: {
          ja: '(2) x、y、zが全て1以上。各変数から1を引いた後の条件はどれか。',
          zh: '(2) x、y、z 都至少为1。从每个变量减去1后，满足什么条件？',
        },
        options: [
          { ja: '合計9の非負整数', zh: '总和为9的非负整数' },
          { ja: '合計8の非負整数', zh: '总和为8的非负整数' },
          { ja: '合計6の正整数', zh: '总和为6的正整数' },
          { ja: '合計6の非負整数', zh: '总和为6的非负整数' },
        ],
        feedback: [
          { ja: '合計から3を引きます。', zh: '总和需要减去3。' },
          { ja: '三つ全てから1を引きます。', zh: '三个变量都要减去1。' },
          { ja: '元が1なら引いた後に0になります。', zh: '原来的值如果是1，减去1后就变成0。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'positive-transform',
        explanation: {
          ja: 'x−1、y−1、z−1は非負整数で合計9−3＝6。',
          zh: 'x−1、y−1、z−1 都是非负整数，且总和为9−3＝6。',
        },
      },
      {
        id: 'positive-solutions',
        prompt: {
          ja: '(2) 正整数の組は何個か。',
          zh: '(2) 正整数三元组有多少组？',
        },
        options: ['55', '28', '15', '56'],
        feedback: [
          { ja: '合計9を0可のまま配る数です。', zh: '这是将总和为9的三个数直接按允许0来计算的数量。' },
          null,
          { ja: '丸と仕切りを合わせて位置を数えます。', zh: '总位置数要同时计入圆和隔线。' },
          { ja: '仕切り2本の順を区別しています。', zh: '这个结果区分了两条隔线的先后顺序。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'positive-transform',
        explanation: {
          ja: '丸6個と仕切り2本で8位置。${}_{8}\\mathrm{C}_{2}$＝28。',
          zh: '6个圆和两条隔线共占8个位置，所以有${}_{8}\\mathrm{C}_{2}$＝28组。',
        },
      },
    ],
    summary: {
      ja: '(1) 丸7個と仕切り2本を並べる。${}_{9}\\mathrm{C}_{2}$＝36個。(2) x、y、zから1ずつ引くと、引いた後の数は0以上で $(x-1)+(y-1)+(z-1)=9-(1+1+1)=6$ を満たす。丸6個と仕切り2本で${}_{8}\\mathrm{C}_{2}$＝28個。',
      zh: '(1) 排列7个圆和两条隔线，有${}_{9}\\mathrm{C}_{2}$＝36组。(2) 从 x、y、z 各减去1，所得的数都不小于0，且满足 $(x-1)+(y-1)+(z-1)=9-(1+1+1)=6$。用6个圆和两条隔线表示，有${}_{8}\\mathrm{C}_{2}$＝28组。',
    },
  },
  {
    problemNo: 81,
    title: { ja: 'さいころの目が増える順番', zh: '骰子点数的递增顺序' },
    estimatedSeconds: 220,
    stem: {
      ja: '1個のさいころを3回投げ、実際に出た順に $a$、$b$、$c$ とする。それぞれの条件を満たす出方は何通りか。',
      zh: '将一颗骰子掷3次，按实际出现的顺序把点数记为 $a$、$b$、$c$。满足下列各条件的出现顺序有多少种？',
    },
    subproblems: [
      { ja: '(1) $a<b<c$。', zh: '(1) $a<b<c$。' },
      { ja: '(2) $a\\le b\\le c$。', zh: '(2) $a\\le b\\le c$。' },
    ],
    decisions: [
      {
        id: 'strict-order-unique',
        prompt: {
          ja: '(1) 異なる3種類の目を選ぶと、その3種類で条件を満たす出た順は何通りか。',
          zh: '(1) 选定三个不同的点数后，满足条件的实际出现顺序有几种？',
        },
        options: ['3', '6', '0', '1'],
        feedback: [
          { ja: '最小を最初にし、次の順も決まります。', zh: '先取最小的点数，余下两个点数的先后顺序也就确定了。' },
          { ja: '大小の条件がない場合です。', zh: '这是不限制点数大小关系时的排列数。' },
          { ja: '小さい順に出れば条件を満たします。', zh: '点数按从小到大的顺序出现时就满足条件。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'strict-die-order',
        explanation: {
          ja: '三つの目が小さい順に出る列が一つだけ。',
          zh: '三个点数按照从小到大的顺序出现，只有一种结果。',
        },
      },
      {
        id: 'strict-die-total',
        prompt: {
          ja: '(1) a＜b＜c を満たす出方は何通りか。',
          zh: '(1) 满足 a＜b＜c 的实际出现顺序有多少种？',
        },
        options: ['20', '120', '216', '15'],
        feedback: [
          null,
          { ja: '選んだ3目の全ての出る順を含めています。', zh: '这个结果把三个点数的所有出现顺序都算进去了。' },
          { ja: '大小や重複の条件がありません。', zh: '这个结果没有限制点数的大小顺序，也允许重复。' },
          { ja: '1〜6から3種類を選びます。', zh: '要从1至6中选3个不同的点数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'strict-die-order',
        explanation: {
          ja: '6種類から異なる3目を選ぶと、増加する順は一意。${}_{6}\\mathrm{C}_{3}$＝20。',
          zh: '从6种点数中选3种不同的点数后，严格递增的实际出现顺序有且只有一种。${}_{6}\\mathrm{C}_{3}$＝20。',
        },
      },
      {
        id: 'repeated-die-case',
        prompt: {
          ja: '(2) a≦b≦c では、条件を満たす出方としてどれが可能か。',
          zh: '(2) 在 a≦b≦c 的条件下，哪个实际出现顺序有可能？',
        },
        options: ['2、1、3', '1、1、2', '2、2、1', '3、2、1'],
        feedback: [
          { ja: '最初の2回で大きい目から小さい目へ変わります。', zh: '前两次的点数由大变小。' },
          null,
          { ja: '最後に目が下がります。', zh: '最后一次的点数变小了。' },
          { ja: '条件とは逆順です。', zh: '这是与条件相反的顺序。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'nondecreasing-die-order',
        explanation: {
          ja: '同じ目が続いてもよい。出た順で小さくならないことを確認する。',
          zh: '相同点数可以连续出现。要检查点数在实际出现的顺序中是否从未变小。',
        },
      },
      {
        id: 'die-separators',
        prompt: {
          ja: '(2) 目の種類ごとに出現数を仕切りで区切る。丸と仕切りはそれぞれいくつか。',
          zh: '(2) 用隔线划分不同点数的出现次数，需要几个圆和几条隔线？',
        },
        options: [
          { ja: '丸6・仕切り2', zh: '6个圆、2条隔线' },
          { ja: '丸3・仕切り2', zh: '3个圆、2条隔线' },
          { ja: '丸3・仕切り5', zh: '3个圆、5条隔线' },
          { ja: '丸6・仕切り5', zh: '6个圆、5条隔线' },
        ],
        feedback: [
          { ja: '丸は投げた3回です。', zh: '圆的个数是投掷次数，也就是3。' },
          { ja: '出る目の種類は6種類です。', zh: '共有6种不同的点数。' },
          null,
          { ja: '目の種類は区画の数で、丸は投げた回数です。', zh: '点数的种数对应区间数，圆的个数对应投掷次数。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'die-occurrence-counts',
        explanation: {
          ja: '投げた3回で丸3個。1〜6の6区画を仕切り5本で分ける。',
          zh: '投掷3次，用3个圆。把对应点数1至6的六个区间用5条隔线隔开。',
        },
      },
      {
        id: 'weak-die-total',
        prompt: {
          ja: '(2) a≦b≦c を満たす出方は何通りか。',
          zh: '(2) 满足 a≦b≦c 的实际出现顺序有多少种？',
        },
        options: ['20', '216', '84', '56'],
        feedback: [
          { ja: '同じ目が出る場合を除いています。', zh: '这个结果排除了出现相同点数的情况。' },
          { ja: '出た順が小さくならない条件を入れていません。', zh: '这个结果没有要求点数按实际出现顺序不变小。' },
          { ja: '目が6種類でも仕切りは5本です。', zh: '虽然有6种点数，但只需要5条隔线。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'die-occurrence-counts',
        explanation: {
          ja: '丸3と仕切り5の計8位置から丸3位置を選び、${}_{8}\\mathrm{C}_{3}$＝56。各目をその出現数だけ小さい目から並べると、非減少で実際に出る順が一つだけ定まる。実際に出た順を後から並べ替えて数えるわけではない。',
          zh: '3个圆和5条隔线共占8个位置，选出放圆的3个位置，有${}_{8}\\mathrm{C}_{3}$＝56种。按点数从小到大的顺序写出，每种点数写它出现的次数。这样就唯一确定一个实际出现顺序不下降的结果。这里不是把实际掷出的顺序事后重新排序再计数。',
        },
      },
    ],
    summary: {
      ja: '(1) 異なる3種類の目を選ぶと、狭義増加の出た順が一つ決まり、${}_{6}\\mathrm{C}_{3}$＝20通り。(2) 出た順1→1→2なら、目1〜6の出現数は(2,1,0,0,0,0)。非減少の出た順は出現数から一つに決まるので、丸3個と仕切り5本で${}_{8}\\mathrm{C}_{3}$＝56通り。',
      zh: '(1) 选出三种不同的点数后，严格递增的实际出现顺序只有一种，${}_{6}\\mathrm{C}_{3}$＝20种。(2) 例如，实际出现的顺序为1→1→2，点数1至6的出现次数依次为(2,1,0,0,0,0)。每组出现次数唯一对应一个非递减的实际出现顺序，因此用3个圆和5条隔线表示，有${}_{8}\\mathrm{C}_{3}$＝56种。',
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
    sectionTitle: locale === 'ja' ? '研究｜重複を許す選び方' : '研究｜允许重复的选法',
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

export const mathPracticeCountingRepeatedCombinationsSource = buildSource('ja')
export const mathPracticeCountingRepeatedCombinationsSourceZh = buildSource('zh')
