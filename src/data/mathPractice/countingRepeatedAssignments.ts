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
    problemNo: 60,
    title: { ja: '0を含む数字を重ねて自然数を作る', zh: '用含0的数字重复组成自然数' },
    estimatedSeconds: 380,
    stem: {
      ja: '0・1・2・3を重複して使い、次の自然数を作る。それぞれの個数を求めよ。ここで自然数は1以上の整数とする。',
      zh: '用0、1、2、3组成下列自然数，数字可以重复使用。分别求其个数。这里的自然数指大于或等于1的整数。',
    },
    subproblems: [
      { ja: '(1) 3桁の自然数。', zh: '(1) 三位自然数。' },
      { ja: '(2) 3桁以下の自然数。', zh: '(2) 不超过三位的自然数。' },
      { ja: '(3) 123より小さい自然数。', zh: '(3) 小于123的自然数。' },
    ],
    decisions: [
      {
        id: 'first-digit-rules',
        prompt: {
          ja: '(1) 百の位の候補と、十・一の位の候補の組はどれか。',
          zh: '(1) 百位可选的数字，与十位和个位可选的数字，分别是哪一组？',
        },
        options: [
          { ja: '全ての位が0〜3', zh: '各位都可选0至3' },
          { ja: '百の位は1〜3、残る二つの位は0〜3', zh: '百位可选1至3，其余两位可选0至3' },
          { ja: '全ての位が1〜3', zh: '各位都可选1至3' },
          { ja: '百・十は1〜3、一だけ0〜3', zh: '百位和十位可选1至3，只有个位可选0至3' },
        ],
        feedback: [
          { ja: '先頭0だと3桁になりません。', zh: '首位是0就不是三位数。' },
          null,
          { ja: '先頭以外に0を置けます。', zh: '0可以放在首位以外的位置。' },
          { ja: '十の位にも0を置けます。', zh: '十位也可以是0。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'leading-zero',
        explanation: {
          ja: '百の位は3通り、十と一の位はそれぞれ4通り。',
          zh: '百位有3种选法，十位和个位各有4种选法。',
        },
      },
      {
        id: 'three-digit-repeat',
        prompt: {
          ja: '(1) 3桁の自然数は何個か。',
          zh: '(1) 可以组成多少个三位自然数？',
        },
        options: ['64', '27', '36', '48'],
        feedback: [
          { ja: '先頭0を含めています。', zh: '这个结果计入了首位为0的排列。' },
          { ja: '十・一の位にも0を置けます。', zh: '十位和个位也可以用0。' },
          { ja: '十の位でも0を選べます。', zh: '十位也可以用0。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'repeated-permutation',
        explanation: {
          ja: '3×4×4＝48個。',
          zh: '3×4×4＝48个。',
        },
      },
      {
        id: 'short-lengths',
        prompt: {
          ja: '(2) 3桁以下の自然数を、何桁の場合に分ければよいか。',
          zh: '(2) 不超过三位的自然数，应当按哪些位数分类？',
        },
        options: [
          { ja: '1・2・3桁', zh: '一位、两位、三位' },
          { ja: '0・1・2・3桁', zh: '零位、一位、两位、三位' },
          { ja: '2・3桁', zh: '两位、三位' },
          { ja: '3桁だけ', zh: '只有三位' },
        ],
        feedback: [
          null,
          { ja: '0桁はありません。', zh: '没有零位数。' },
          { ja: '1桁も含めます。', zh: '也要计入一位数。' },
          { ja: '2桁以下も含めます。', zh: '也要计入不超过两位的数。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'sequence-length',
        explanation: {
          ja: '1桁、2桁、3桁は互いに別の場合。',
          zh: '一位数、两位数、三位数是彼此分开的情况。',
        },
      },
      {
        id: 'up-to-three',
        prompt: {
          ja: '(2) 3桁以下の自然数は何個か。',
          zh: '(2) 不超过三位的自然数有多少个？',
        },
        options: ['48', '64', '63', '60'],
        feedback: [
          { ja: '3桁だけです。', zh: '这个结果只计入了三位数。' },
          { ja: '数0を自然数として含めています。', zh: '这个结果把0也算成了自然数。' },
          null,
          { ja: '1桁の自然数もあります。', zh: '一位自然数也要计入。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'sequence-length',
        explanation: {
          ja: '1桁は3個、2桁は3×4＝12個、3桁は48個。計63個。',
          zh: '一位数有3个，两位数有3×4＝12个，三位数有48个。共63个。',
        },
      },
      {
        id: 'threshold-three',
        prompt: {
          ja: '(3) 123より小さい3桁の数を作るには、百の位に何を置くか。',
          zh: '(3) 要组成小于123的三位数，百位可以用哪些数字？',
        },
        options: [
          { ja: '0または1', zh: '0或1' },
          { ja: '1のみ', zh: '只有1' },
          { ja: '1または2', zh: '1或2' },
          { ja: '0・1・2', zh: '0、1、2' },
        ],
        feedback: [
          { ja: '先頭0だと3桁になりません。', zh: '首位是0就不是三位数。' },
          null,
          { ja: '先頭2なら200以上です。', zh: '百位是2时，最小也是200。' },
          { ja: '先頭0と2をそれぞれ確かめます。', zh: '分别检查首位是0和是2的情况。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'number-bound',
        explanation: {
          ja: '123未満の3桁の自然数なので、百の位は1のみ。',
          zh: '这里数小于123的三位自然数，所以百位只能是1。',
        },
      },
      {
        id: 'threshold-tens',
        prompt: {
          ja: '(3) 百の位が1のとき、十の位が2なら一の位に置ける数字はどれか。',
          zh: '(3) 百位是1、十位是2时，个位可以用哪些数字？',
        },
        options: ['0・1・2・3', '1・2・3', '1・2', '0・1・2'],
        feedback: [
          { ja: '123自身を含めています。', zh: '这个选项包含了123本身。' },
          { ja: '120も作れます。', zh: '120也满足条件。' },
          { ja: '一の位に0が来ても3桁です。', zh: '个位是0时仍然是三位数。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'number-bound',
        explanation: {
          ja: '一の位は0・1・2。十の位が0または1の場合は一の位の4候補をすべて使える。',
          zh: '个位可以是0、1、2。十位是0或1时，个位的4个候选数字都可用。',
        },
      },
      {
        id: 'under-123',
        prompt: {
          ja: '(3) 123より小さい自然数は何個か。',
          zh: '(3) 可以组成多少个小于123的自然数？',
        },
        options: ['26', '27', '11', '15'],
        feedback: [
          null,
          { ja: '123を含めていないか確認します。', zh: '检查是否把123也算进去了。' },
          { ja: '1・2桁も含めます。', zh: '还要计入一位数和两位数。' },
          { ja: '3桁の場合もあります。', zh: '三位数中也有符合条件的数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'number-bound',
        explanation: {
          ja: '1・2桁は3＋12＝15個。3桁は4＋4＋3＝11個。計26個。',
          zh: '一位数和两位数共3＋12＝15个。三位数有4＋4＋3＝11个。共26个。',
        },
      },
    ],
    summary: {
      ja: '(1) 百の位は3通り、十の位と一の位は各4通り。3×4×4＝48個。(2) 1・2・3桁に分け、3＋12＋48＝63個。(3) 1・2桁は15個。3桁のうち123未満は4＋4＋3＝11個で、合計26個。',
      zh: '(1) 百位有3种选法，十位和个位各有4种，共3×4×4＝48个。(2) 分成一位、两位和三位，3＋12＋48＝63个。(3) 一位和两位数有15个；小于123的三位数有4＋4＋3＝11个。共26个。',
    },
  },
  {
    problemNo: 61,
    title: { ja: '指定された要素を含む部分集合', zh: '含指定元素的子集' },
    estimatedSeconds: 180,
    stem: {
      ja: '集合Aは異なる要素を9個もつ。',
      zh: '集合 A 有9个不同的元素。',
    },
    subproblems: [
      { ja: 'Aの部分集合の総数を求めよ。', zh: '求 A 的子集总数。' },
      { ja: 'Aの特定の2要素を必ず含む部分集合の総数を求めよ。', zh: '求一定包含 A 中两个指定元素的子集总数。' },
    ],
    decisions: [
      {
        id: 'all-subsets',
        prompt: {
          ja: 'Aの部分集合は全部で何個あるか。',
          zh: '集合 A 一共有多少个子集？',
        },
        options: ['36', '18', '512', '511'],
        feedback: [
          { ja: 'ちょうど2要素を選ぶ数です。', zh: '这是恰好选取两个元素的选法数。' },
          { ja: '要素ごとの二択を足しています。', zh: '这个结果把各元素的两种选法相加了。' },
          null,
          { ja: '空集合も含めます。', zh: '还要计入空集。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'subset-count',
        explanation: {
          ja: '9要素それぞれで入れるか入れないかを決める。2^9＝512個。',
          zh: '对9个元素分别决定放入或不放入，共2^9＝512个子集。',
        },
      },
      {
        id: 'fixed-elements',
        prompt: {
          ja: '指定された二つを必ず入れると、残り何要素について入れるかどうかを決めるか。',
          zh: '必须放入指定的两个元素后，还有几个元素需要决定是否放入？',
        },
        options: ['2', '7', '9', '0'],
        feedback: [
          { ja: '必ず入れる要素の数です。', zh: '2是必须放入的元素个数。' },
          null,
          { ja: '指定された二つはすでに決まっています。', zh: '指定的两个元素已经确定要放入了。' },
          { ja: '指定外の要素も入れてよい条件です。', zh: '指定元素以外的元素也可以放入。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'fixed-elements',
        explanation: {
          ja: '9−2＝7要素は自由に選べる。',
          zh: '还可以自由选择9−2＝7个元素是否放入。',
        },
      },
      {
        id: 'fixed-subsets',
        prompt: {
          ja: '指定された2要素を含む部分集合は何個あるか。',
          zh: '包含指定两个元素的子集有多少个？',
        },
        options: ['1', '36', '127', '128'],
        feedback: [
          { ja: '指定した2要素以外を全て除いた場合だけです。', zh: '这个结果只数了排除所有其他元素的情况。' },
          { ja: '9個から任意の2個を選ぶ数です。ここで入れる2要素は指定されています。', zh: '这是从9个元素中任意选2个的选法数。这里必须放入的两个元素已经指定。' },
          { ja: '残りを一つも入れない場合も含めます。', zh: '也要计入其余元素都不放入的情况。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'subset-count',
        explanation: {
          ja: '固定した2要素に、残り7要素から自由に入れる。2^7＝128個。',
          zh: '包含指定的2个元素，其余7个元素可自由选择是否放入，共2^7＝128个子集。',
        },
      },
    ],
    summary: {
      ja: '9要素のどれも自由に選べるときは $2^9=512$ 個。特定の2要素が必ず入るときは、残り7要素だけ自由に選べるので $2^7=128$ 個。',
      zh: '9个元素都可以自由选择是否放入时，有 $2^9=512$ 个子集。两个指定元素必须放入时，只有其余7个元素可以自由选择，因此有 $2^7=128$ 个子集。',
    },
  },
  {
    problemNo: 62,
    title: { ja: '名前の付いた部屋と、名前のない組', zh: '有名称的房间与不区分名称的小组' },
    estimatedSeconds: 285,
    stem: {
      ja: '異なる10人を二つの部屋または組に分ける。次の場合はそれぞれ何通りか。',
      zh: '把10个不同的人分到两个房间，或分成两个小组。下列情况各有多少种分法？',
    },
    subproblems: [
      { ja: '(1) 部屋A・Bに入れる。空室ができてもよい。', zh: '(1) 分到 A、B 两个房间。允许有空房间。' },
      { ja: '(2) 組A・Bに分ける。どちらの組も1人以上とする。', zh: '(2) 分到 A、B 两个小组，每组至少有1个人。' },
      { ja: '(3) 名前を区別しない2組に分ける。どちらの組も1人以上とする。', zh: '(3) 分成两个不区分名称的小组，每组至少有1个人。' },
    ],
    decisions: [
      {
        id: 'rooms-allowed-empty',
        prompt: {
          ja: '(1) 空室があってもよいとき、部屋への入れ方は何通りか。',
          zh: '(1) 允许有空房间时，有多少种分配方法？',
        },
        options: ['1024', '1023', '512', '20'],
        feedback: [
          null,
          { ja: '全員がAに入る場合と全員がBに入る場合の両方を数えます。', zh: '所有人进A和所有人进B的两种情况都要计入。' },
          { ja: '部屋AとBを区別します。', zh: 'A 房间和 B 房间要区分。' },
          { ja: '10人の二択を一人ずつ掛けます。', zh: '要把10个人各自的两种选择相乘。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'empty-room',
        explanation: {
          ja: 'AとBは名前付きで、各人に2通りの選択がある。2^10＝1024。',
          zh: 'A 和 B 是有名称的房间，每个人各有两种选择。2^10＝1024。',
        },
      },
      {
        id: 'named-empty-cases',
        prompt: {
          ja: '(2) どちらの組にも1人以上が必要になった。空の組ができる配置は何通りか。',
          zh: '(2) 每组现在都至少需要1个人。会产生空组的分配有多少种？',
        },
        options: ['1', '10', '2', '0'],
        feedback: [
          { ja: 'Aが空の場合とBが空の場合があります。', zh: 'A 组为空和 B 组为空是两种情况。' },
          { ja: '誰か一人だけを移す場合ではありません。', zh: '这里数的不是只移动一个人的情况。' },
          null,
          { ja: '全員が片方の組に入る場合があります。', zh: '可能所有人都进同一个组。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'empty-group',
        explanation: {
          ja: '全員Aの場合と全員Bの場合の2通り。',
          zh: '所有人都进 A 组和所有人都进 B 组，共2种。',
        },
      },
      {
        id: 'named-groups-total',
        prompt: {
          ja: '(2) 名前付きで、双方に1人以上いる組分けは何通りか。',
          zh: '(2) 两个组都有名称且各至少有1个人，有多少种分组方法？',
        },
        options: ['1024', '1022', '1020', '1023'],
        feedback: [
          { ja: '空の組を含みます。', zh: '这个结果包含了有空组的分配。' },
          null,
          { ja: '空の組ができる二つの配置を一度ずつ除きます。', zh: '产生空组的两种分配各减去一次。' },
          { ja: 'Aが空の場合とBが空の場合の両方を除きます。', zh: 'A 组为空和 B 组为空的分配都要减去。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'labeled-groups',
        explanation: {
          ja: '空の組を作る2通りを除き、1024−2＝1022通り。',
          zh: '减去产生空组的两种分配，1024−2＝1022种。',
        },
      },
      {
        id: 'unnamed-group-pair',
        prompt: {
          ja: '(3) 元の名前付き配置と、A・Bの名前を交換した配置をどう扱うか。',
          zh: '(3) 原来的有名分组与交换 A、B 名称后的分组，应怎样计数？',
        },
        options: [
          { ja: 'どちらも別の組分け', zh: '算成两种不同的分组' },
          { ja: 'どちらも条件外', zh: '两种都不符合条件' },
          { ja: '両組の人数が等しい場合だけ同じ', zh: '只有两组人数相等时才算同一种' },
          { ja: '同じ1通りの組分け', zh: '算成同一种分组' },
        ],
        feedback: [
          { ja: '組名を見ないので構成員の組を比べます。', zh: '不区分组名时，只比较组成两组的是哪些人。' },
          { ja: '入れ替えても両方に1人以上います。', zh: '对调后两组仍各有至少1个人。' },
          { ja: '両組の人数が違っても名前しか変わりません。', zh: '两组人数不同的情况下，交换名称也不会改变组员。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'unlabeled-groups',
        explanation: {
          ja: '名前を区別しない場合は、交換した二つの配置を一つにまとめる。',
          zh: '不区分组名时，把交换组名得到的两种有名分组算成一种。',
        },
      },
      {
        id: 'unnamed-groups-total',
        prompt: {
          ja: '(3) 名前を区別しない2組への分け方は何通りか。',
          zh: '(3) 将人分成两个不区分名称的小组，有多少种方法？',
        },
        options: ['511', '512', '1022', '510'],
        feedback: [
          null,
          { ja: '空の組を含んだまま半分にしています。', zh: '这个结果在除以2前没有去掉空组。' },
          { ja: '名前付きの数です。', zh: '这是区分组名时的数量。' },
          { ja: '空の組を除いた1022を2で割ります。', zh: '先去掉有空组的分配，再把1022除以2。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'unlabeled-groups',
        explanation: {
          ja: '名前付きの1022通りを二つずつまとめ、1022÷2＝511通り。',
          zh: '把1022种有名分组两两合并，1022÷2＝511种。',
        },
      },
    ],
    summary: {
      ja: '(1) 各人に2通りの選択があり、$2^{10}=1024$ 通り。(2) 全員A・全員Bの2通りを除き、1022通り。(3) 両方1人以上の条件のまま、AとBを交換した配置を同じとし、1022÷2＝511通り。',
      zh: '(1) 每个人有两种选择，$2^{10}=1024$ 种。(2) 排除所有人都进 A 或都进 B 的两种分配，剩1022种。(3) 保持每组至少1人，把交换 A、B 名称所得的两种分配合并，得到1022÷2＝511种。',
    },
  },
  {
    problemNo: 63,
    title: { ja: '発展｜名前付きの3組をすべて使う', zh: '拓展｜使用三个有名称的小组' },
    estimatedSeconds: 280,
    stem: {
      ja: '異なる5人を三つの部屋または組に分ける。A・B・Cの名前を区別する。次の場合はそれぞれ何通りか。',
      zh: '把5个不同的人分到三个房间，或分成三个小组。区分 A、B、C 的名称。下列情况各有多少种分法？',
    },
    subproblems: [
      { ja: '(1) 部屋A・B・Cに入れる。空室ができてもよい。', zh: '(1) 分到 A、B、C 三个房间。允许有空房间。' },
      { ja: '(2) 組A・B・Cに分ける。どの組も1人以上とする。', zh: '(2) 分到 A、B、C 三个小组，每组至少有1个人。' },
    ],
    decisions: [
      {
        id: 'three-rooms-total',
        prompt: {
          ja: '(1) 3つの部屋への入れ方は何通りか。',
          zh: '(1) 分到三个房间的方法有多少种？',
        },
        options: ['125', '15', '243', '81'],
        feedback: [
          { ja: '一人あたり3室から選びます。', zh: '每个人都从3个房间中选一个。' },
          { ja: '5人の選び方を掛け合わせます。', zh: '要把5个人各自的选择数相乘。' },
          null,
          { ja: '5人目の部屋も選びます。', zh: '第5个人也要选房间。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'person-assignment',
        explanation: {
          ja: '5人それぞれにA・B・Cの選択があり、3^5＝243通り。',
          zh: '5个人各自从 A、B、C 中选一个房间，共3^5＝243种。',
        },
      },
      {
        id: 'empty-categories',
        prompt: {
          ja: '(2) 空の組ができる配置は、空の組の個数でどう分ければよいか。',
          zh: '(2) 按空组的个数，可以把出现空组的分配分成哪几类？',
        },
        options: [
          { ja: '1個の場合と2個の場合', zh: '1个空组和2个空组' },
          { ja: '1個の場合だけ', zh: '只有1个空组' },
          { ja: '1個・2個・3個の場合', zh: '1个、2个或3个空组' },
          { ja: '0個の場合と1個の場合', zh: '0个空组和1个空组' },
        ],
        feedback: [
          null,
          { ja: '全員が一つだけの組に入る場合もあります。', zh: '还可能所有人都进同一个组。' },
          { ja: '5人全員を振り分けるので三つとも空にはなりません。', zh: '5个人都要分组，所以三个组不可能全空。' },
          { ja: '0個の配置は残したい場合です。', zh: '没有空组的分配是要保留的情况。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'empty-group-cases',
        explanation: {
          ja: '空の組がちょうど1個の場合と、ちょうど2個の場合を別に数える。',
          zh: '分别计数恰好有1个空组和恰好有2个空组的情况。',
        },
      },
      {
        id: 'exactly-one-empty',
        prompt: {
          ja: '空の組がちょうど1個ある配置は何通りか。',
          zh: '恰好有1个空组的分配有多少种？',
        },
        options: ['96', '30', '93', '90'],
        feedback: [
          { ja: '残る2組の片方も空の配置を重ねて数えています。', zh: '这个结果重复计入了其余两组中还有一组为空的分配。' },
          { ja: 'どの組を空にするかも選びます。', zh: '还要选择哪个组为空。' },
          { ja: '残る二つの組にはどちらにも人が必要です。この条件で数え直します。', zh: '另外两个组都必须有人。请按这个条件重新计数。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'empty-group-cases',
        explanation: {
          ja: '空にする組が3通り。残る名前付き2組への32通りから全員が片方に入る2通りを除く。3×(32−2)＝90。',
          zh: '要空出的组有3种选法。把5个人分到其余两个有名小组的32种分配中，去掉所有人都进同一组的两种。3×(32−2)＝90。',
        },
      },
      {
        id: 'exactly-two-empty',
        prompt: {
          ja: '空の組がちょうど2個ある配置は何通りか。',
          zh: '恰好有2个空组的分配有多少种？',
        },
        options: ['1', '3', '6', '30'],
        feedback: [
          { ja: '全員が入る組の名前を区別します。', zh: '要区分所有人进入的那个组的名称。' },
          null,
          { ja: '空の二つの組を並べ替える必要はありません。', zh: '不用给两个空组再排顺序。' },
          { ja: '二つの組に人が入っている場合を数えています。', zh: '这个结果数的是有两个组有人的情况。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'empty-group-cases',
        explanation: {
          ja: '全員が入る組をA・B・Cから選ぶので3通り。',
          zh: '从 A、B、C 中选出所有人进入的那个组，共3种。',
        },
      },
      {
        id: 'named-three-total',
        prompt: {
          ja: '(2) どの組も1人以上になる、名前付きの組分けは何通りか。',
          zh: '(2) 三个组各至少有1个人，并区分组名，有多少种分组方法？',
        },
        options: ['153', '25', '150', '240'],
        feedback: [
          { ja: '空の組が2個の配置も除きます。', zh: '还要排除有两个空组的分配。' },
          { ja: 'A・B・Cの名前を区別するので6で割る必要がありません。', zh: 'A、B、C 的组名要区分，所以不用除以6。' },
          null,
          { ja: '空の組が1個の配置も除きます。', zh: '还要排除有一个空组的分配。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'labeled-groups',
        explanation: {
          ja: '243−90−3＝150通り。空の組の個数で分類した二つの場合は重ならない。',
          zh: '243−90−3＝150种。按空组个数分出的两类情况互不重叠。',
        },
      },
    ],
    summary: {
      ja: '(1) 各人に3通りの選択があり、$3^5=243$ 通り。(2) 空の組が一つの配置は3×(32−2)＝90通り、空の組が二つの配置は3通り。重ならない二つを除き、243−90−3＝150通り。',
      zh: '(1) 每个人有三种选择，$3^5=243$ 种。(2) 恰好有一个空组的分配有3×(32−2)＝90种，恰好有两个空组的有3种。去掉这两类互不重叠的分配，得到243−90−3＝150种。',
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
    sectionTitle: locale === 'ja' ? '円順列・重複順列' : '圆排列与可重复排列',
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

export const mathPracticeCountingRepeatedAssignmentsSource = buildSource('ja')
export const mathPracticeCountingRepeatedAssignmentsSourceZh = buildSource('zh')
