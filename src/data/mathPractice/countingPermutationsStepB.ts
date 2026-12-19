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
    problemNo: 42,
    title: { ja: '4300・5000との大小と末尾', zh: '与4300、5000比较大小和确定个位' },
    estimatedSeconds: 230,
    stem: {
      ja: '1〜6から異なる4数字を並べて4桁の整数を作る。次の整数はそれぞれ何個か。',
      zh: '从1至6选4个互不相同的数字，排列成四位整数。符合下列条件的整数各有多少个？',
    },
    subproblems: [
      { ja: '(1) 4300より大きい整数。', zh: '(1) 大于4300的整数。' },
      { ja: '(2) 5000より大きい偶数。', zh: '(2) 大于5000的偶数。' },
    ],
    decisions: [
      {
        id: 'threshold-prefix',
        prompt: {
          ja: '(1) 千の位が4の場合、百の位の候補をすべて挙げた組はどれか。',
          zh: '(1) 千位是4时，哪一组列出了百位上所有可能的数字？',
        },
        options: ['5・6', '3・5・6', '3・4・5・6', '1・2・3'],
        feedback: [
          { ja: '43で始まる数も4300を超えます。', zh: '以43开头的数也大于4300。' },
          null,
          { ja: '同じ数字を使えません。', zh: '同一个数字不能重复使用。' },
          { ja: '41または42で始まると4300より小さくなります。', zh: '以41或42开头的数小于4300。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'threshold-prefix',
        explanation: {
          ja: '百の位が3なら、下二桁は1〜6の異なる数字なので00にはならない。百の位は3・5・6。',
          zh: '百位是3时，后两位由1至6中两个不同的数字组成，不会是00。百位可以是3、5、6。',
        },
      },
      {
        id: 'threshold-total',
        prompt: {
          ja: '(1) 4300より大きい整数は何個か。',
          zh: '(1) 大于4300的整数有多少个？',
        },
        options: ['144', '120', '180', '156'],
        feedback: [
          { ja: '43で始まる整数も含めます。', zh: '也要包括以43开头的整数。' },
          { ja: '4で始まる一部も条件を満たします。', zh: '有些以4开头的数也满足条件。' },
          { ja: '4で始まる場合すべては使えません。', zh: '以4开头的数只有一部分满足条件。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'threshold-count',
        explanation: {
          ja: '千の位4では3×4×3＝36。千の位5・6では2×5×4×3＝120。合計156。',
          zh: '千位是4时，有3×4×3＝36个。千位是5或6时，有2×5×4×3＝120个。共156个。',
        },
      },
      {
        id: 'even-endings',
        prompt: {
          ja: '(2) 千の位が5、6の場合の一の位の候補の組合せはどれか。',
          zh: '(2) 千位是5和千位是6时，个位可选数字分别是哪一组？',
        },
        options: [
          { ja: '5のとき2・4・6、6のとき2・4', zh: '千位是5时为2、4、6，千位是6时为2、4' },
          { ja: 'どちらも2・4・6', zh: '两种情况都是2、4、6' },
          { ja: 'どちらも2・4', zh: '两种情况都是2、4' },
          { ja: '5のとき2・4、6のとき2・4・6', zh: '千位是5时为2、4，千位是6时为2、4、6' },
        ],
        feedback: [
          null,
          { ja: '千の位と一の位に6を重ねられません。', zh: '千位和个位不能同时是6。' },
          { ja: '千の位5なら末尾6を使えます。', zh: '千位是5时，个位可以是6。' },
          { ja: '6を使える場合が逆です。', zh: '把个位可以用6的情况弄反了。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'even-threshold',
        explanation: {
          ja: '両方とも偶数の末尾が必要。千の位6の場合だけ、末尾6を除く。',
          zh: '两种情况下个位都必须是偶数。只有千位是6时，个位要排除6。',
        },
      },
      {
        id: 'even-threshold-total',
        prompt: {
          ja: '(2) 5000より大きい偶数は何個か。',
          zh: '(2) 大于5000的偶数有多少个？',
        },
        options: ['72', '48', '60', '36'],
        feedback: [
          { ja: '千の位6の場合に末尾6を含めています。', zh: '这个结果把千位和个位都为6的情况也算进去了。' },
          { ja: '千の位5の場合に末尾6が使えます。', zh: '千位是5时，个位可以是6。' },
          null,
          { ja: '千の位5の分だけです。', zh: '这个结果只数了千位是5的情况。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'even-threshold',
        explanation: {
          ja: '千の位5は末尾3通り、千の位6は末尾2通り。各末尾の選択ごとに中二桁は4×3。計60。',
          zh: '千位是5时，个位有3种选法；千位是6时，个位有2种选法。每种选法下，中间两位有4×3种排法。共60个。',
        },
      },
    ],
    summary: {
      ja: '(1) 千の位4のとき36個、5または6のとき120個。計156個。(2) 千の位5では末尾3通り、6では2通り。中2桁の4×3通りをそれぞれ掛け、36＋24＝60個。',
      zh: '(1) 千位是4时有36个，千位是5或6时有120个，共156个。(2) 千位是5时个位有3种选法，千位是6时有2种选法。分别乘上中间两位的4×3种排法，得到36＋24＝60个。',
    },
  },
  {
    problemNo: 43,
    title: { ja: 'まとまり・両端・隙間', zh: '分组、两端与空隙' },
    estimatedSeconds: 410,
    stem: {
      ja: '異なる大人5人と子ども3人が一列に並ぶ。次の並び方はそれぞれ何通りか。',
      zh: '5名成人和3名孩子排成一列，每个人都不同。下列排法各有多少种？',
    },
    subproblems: [
      { ja: '(1) 大人5人が連続する。', zh: '(1) 5名成人连续排列。' },
      { ja: '(2) 大人5人と子ども3人がそれぞれ連続する。', zh: '(2) 5名成人连续排列，3名孩子也连续排列。' },
      { ja: '(3) 両端が子ども。', zh: '(3) 两端都是孩子。' },
      { ja: '(4) 子どもどうしが隣り合わない。', zh: '(4) 任意两个孩子都不相邻。' },
    ],
    decisions: [
      {
        id: 'adult-block',
        prompt: {
          ja: '(1) 大人のまとまりと子どもを並べるとき、外側で並べる単位は何個か。',
          zh: '(1) 将全体成人视为一组，与孩子们一起排列。一共要排列几个单位？',
        },
        options: ['4', '5', '2', '8'],
        feedback: [
          null,
          { ja: '大人の人数です。', zh: '5是成人的人数。' },
          { ja: '子ども全体を一まとまりにする条件はありません。', zh: '题目没有要求所有孩子站在一起。' },
          { ja: '大人5人を一まとまりにします。', zh: '把5名成人视为一组。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'adjacent-blocks',
        explanation: {
          ja: '大人のまとまり1個と、子ども一人ずつ3個で4個。',
          zh: '成人合成一个单位，3个孩子各是一个单位，共4个单位。',
        },
      },
      {
        id: 'adult-block-total',
        prompt: {
          ja: '(1) 大人が連続する並び方は何通りか。',
          zh: '(1) 5名成人连续排列的方法有多少种？',
        },
        options: ['24', '2880', '120', '1440'],
        feedback: [
          { ja: '外側の4単位だけです。まとまりの中の大人の順も数えます。', zh: '这个结果只排了外面的4个单位。还要排列组内的5名成人。' },
          null,
          { ja: '外側の4単位も並べます。', zh: '外面的4个单位也要排列。' },
          { ja: '子どもが連続しなくてもよい条件です。', zh: '题目允许孩子们分开站。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'adjacent-blocks',
        explanation: {
          ja: '外側4！、大人の内部5！。4！×5！＝2880。',
          zh: '外面的4个单位有4！种排法，成人组内有5！种排法。4！×5！＝2880。',
        },
      },
      {
        id: 'two-blocks',
        prompt: {
          ja: '(2) 大人、子どもがそれぞれ連続するとき、外側では何を並べるか。',
          zh: '(2) 成人和孩子各自连续排列时，要把哪些单位作为整体来排列？',
        },
        options: [
          { ja: '8人それぞれ', zh: '8个人一个个单独排列' },
          { ja: '大人のまとまりと子ども一人ずつ', zh: '成人作为一组，每个孩子单独排列' },
          { ja: '子どものまとまりと大人一人ずつ', zh: '孩子作为一组，每个成人单独排列' },
          { ja: '大人と子どもの二つのまとまり', zh: '成人一组，孩子一组' },
        ],
        feedback: [
          { ja: 'それぞれが連続する条件を使います。', zh: '要用到两类人各自连续的条件。' },
          { ja: '子どもも一まとまりです。', zh: '孩子也要合成一组。' },
          { ja: '大人も一まとまりです。', zh: '成人也要合成一组。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'adjacent-blocks',
        explanation: {
          ja: '大人全体・子ども全体を二つのまとまりとして並べる。',
          zh: '把全体成人视为一个单位，全体孩子视为另一个单位，排列这两个单位。',
        },
      },
      {
        id: 'two-blocks-total',
        prompt: {
          ja: '(2) 二つのまとまりがそれぞれ連続する並び方は何通りか。',
          zh: '(2) 成人和孩子各自连续排列的方法有多少种？',
        },
        options: ['720', '2880', '1440', '240'],
        feedback: [
          { ja: '二つのまとまりの左右を入れ替えます。', zh: '两组的左右位置可以互换。' },
          { ja: '大人だけが連続する条件の数です。', zh: '这个结果对应只要求成人连续的情况。' },
          null,
          { ja: '子ども側の内部順も数えます。', zh: '还要计算孩子组内的排列。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'adjacent-blocks',
        explanation: {
          ja: 'まとまりの順2！、大人5！、子ども3！。積は1440。',
          zh: '两个组有2！种排法，组内成人有5！种排法，孩子有3！种排法。乘积为1440。',
        },
      },
      {
        id: 'children-at-ends',
        prompt: {
          ja: '(3) 左右の端に置く子どもを決める方法は何通りか。',
          zh: '(3) 安排站在队伍左右两端的孩子，有多少种方法？',
        },
        options: ['3', '6', '2', '9'],
        feedback: [
          { ja: '左右どちらの端に立つかも区別します。', zh: '左右两端不同，要区分两个孩子分别站哪一端。' },
          null,
          { ja: '左端に立つ人の候補から考えます。', zh: '先考虑可以站在左端的孩子有哪些。' },
          { ja: '同じ子を両端に置けません。', zh: '不能让同一个孩子同时站在两端。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'fixed-ends',
        explanation: {
          ja: '左端を3人から、右端を残る2人から選んで6通り。',
          zh: '左端从3名孩子中选一人，右端从剩下的2名孩子中选一人，共6种。',
        },
      },
      {
        id: 'ends-total',
        prompt: {
          ja: '(3) 両端が子どもの並び方は何通りか。',
          zh: '(3) 两端都是孩子的排法有多少种？',
        },
        options: ['2160', '15120', '720', '4320'],
        feedback: [
          { ja: '左右の端を入れ替えた場合も数えます。', zh: '还要数左右两端互换后的情况。' },
          { ja: '左端だけを子どもに限定した数です。', zh: '这个结果只要求左端是孩子。' },
          { ja: '両端の選択も掛けます。', zh: '还要乘上安排两端孩子的方法数。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'fixed-ends',
        explanation: {
          ja: '両端の6通りごとに残る6人を並べ、6×6！＝4320。',
          zh: '两端有6种安排。每种安排下再排列剩下的6个人，有6×6！＝4320种。',
        },
      },
      {
        id: 'child-gaps',
        prompt: {
          ja: '(4) 大人5人を並べた後で子どもを置ける場所は、列の両端を含めて何か所か。',
          zh: '(4) 排好5名成人后，连同队伍两端在内，可以安排孩子的位置有几个？',
        },
        options: ['6', '4', '5', '8'],
        feedback: [
          null,
          { ja: '大人の間だけの数です。', zh: '这个结果只数了成人之间的空隙。' },
          { ja: 'もう一方の端も確認します。', zh: '别漏掉队伍的另一端。' },
          { ja: '人の数です。', zh: '8是所有人的人数。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'nonadjacent-gaps',
        explanation: {
          ja: '大人の間に4か所、列の両端に2か所。計6か所。',
          zh: '成人之间有4个空隙，两端各有1个位置，共6个位置。',
        },
      },
      {
        id: 'nonadjacent-children',
        prompt: {
          ja: '(4) どの子どもも隣り合わない並び方は何通りか。',
          zh: '(4) 任意两个孩子都不相邻的排法有多少种？',
        },
        options: ['2400', '720', '14400', '7200'],
        feedback: [
          { ja: '選んだ隙間での子どもの順を区別します。', zh: '要区分选定空隙中3名孩子的排列顺序。' },
          { ja: '子どもを割り当てる3か所も、6か所から選びます。', zh: '还要从6个位置中选出给3名孩子的位置。' },
          null,
          { ja: '両端を含む6か所に置けます。', zh: '包括两端在内，共有6个位置可用。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'nonadjacent-gaps',
        explanation: {
          ja: '大人は5！。子ども3人は異なる隙間へ順に6×5×4通り。積は14400。',
          zh: '成人有5！种排法。3名孩子依次选不同的位置，有6×5×4种选法。乘积为14400。',
        },
      },
    ],
    summary: {
      ja: '(1) 外側の4単位と大人の内部を並べ、4！×5！＝2880通り。(2) 二つのまとまりの順も数え、2！×5！×3！＝1440通り。(3) 左右の端を決め、3×2×6！＝4320通り。(4) 大人を並べてから子どもを6か所に割り当て、5！×6×5×4＝14400通り。',
      zh: '(1) 排列外面的4个单位和组内的成人，有4！×5！＝2880种。(2) 还要计算两个组的顺序，有2！×5！×3！＝1440种。(3) 先安排左右两端，有3×2×6！＝4320种。(4) 先排成人，再从6个位置中为孩子逐个选位置，有5！×6×5×4＝14400种。',
    },
  },
  {
    problemNo: 44,
    title: { ja: '男女が交互に並ぶ', zh: '男女交替排列' },
    estimatedSeconds: 120,
    stem: {
      ja: '異なる男子4人と女子4人が一列に並ぶ。',
      zh: '4名男生和4名女生排成一列，每个人都不同。',
    },
    subproblems: [
      { ja: '男女が交互に並ぶ方法は何通りか。', zh: '男女交替排列的方法有多少种？' },
    ],
    decisions: [
      {
        id: 'alternate-start',
        prompt: {
          ja: '最初に並ぶ人の性別で分けると、交互に並ぶ型は何種類か。',
          zh: '如果按第一个人的性别来分，男女交替排列有几种类型？',
        },
        options: ['1', '2', '4', '8'],
        feedback: [
          { ja: '女子始まりと男子始まりがあります。', zh: '可以由女生开头，也可以由男生开头。' },
          null,
          { ja: '片方の人数です。', zh: '4是男生或女生的人数。' },
          { ja: '列の長さです。', zh: '8是队伍的总人数。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'alternating-pattern',
        explanation: {
          ja: '男子・女子のどちらから始めるかの2型。最初が決まると残りの性別の順序が決まる。',
          zh: '男生开头和女生开头，共2种类型。第一个人的性别确定后，其余各位置的性别也就确定了。',
        },
      },
      {
        id: 'alternate-total',
        prompt: {
          ja: '男女が交互に並ぶ方法は何通りか。',
          zh: '男女交替排列的方法有多少种？',
        },
        options: ['576', '96', '40320', '1152'],
        feedback: [
          { ja: '最初の性別を一方に固定した数です。', zh: '这个结果只数了某一种性别开头的排法。' },
          { ja: '男子の並びと女子の並びを掛けます。', zh: '男生与女生的排列数要相乘。' },
          { ja: '交互の条件を使っていません。', zh: '这个结果没有用到男女交替的条件。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'alternating-pattern',
        explanation: {
          ja: '2型ごとに男子4！、女子4！。2×4！×4！＝1152。',
          zh: '每种类型下，男生有4！种排法，女生也有4！种排法。2×4！×4！＝1152。',
        },
      },
    ],
    summary: {
      ja: '男子始まり・女子始まりの2型に分ける。各型の中で男子と女子をそれぞれ並べ、2×4！×4！＝1152通り。',
      zh: '分为男生开头和女生开头两种类型。在每种类型中分别排列男生和女生，共2×4！×4！＝1152种。',
    },
  },
  {
    problemNo: 45,
    title: { ja: '文字の両端と間隔', zh: '字母的两端位置与间隔' },
    estimatedSeconds: 255,
    stem: {
      ja: 'equations の9文字を一つずつ並べる。母音は a・e・i・o・u とする。次の並び方は、それぞれ何通りか。',
      zh: '用 equations 的9个字母排列，每个字母只用一次。元音是 a、e、i、o、u。下列排法各有多少种？',
    },
    subproblems: [
      { ja: '(1) 少なくとも一端が子音。', zh: '(1) 至少有一端是辅音。' },
      { ja: '(2) e と a の間にちょうど2文字ある。', zh: '(2) e 和 a 之间恰好有两个字母。' },
    ],
    decisions: [
      {
        id: 'consonant-complement',
        prompt: {
          ja: '(1) 少なくとも一端が子音である場合を除くと、何が残るか。',
          zh: '(1) 排除至少有一端是辅音的排列后，还剩哪种情况？',
        },
        options: [
          { ja: '両端が母音', zh: '两端都是元音' },
          { ja: '両端が子音', zh: '两端都是辅音' },
          { ja: '片端が母音で他端が子音', zh: '一端是元音，另一端是辅音' },
          { ja: '少なくとも一端が母音', zh: '至少有一端是元音' },
        ],
        feedback: [
          null,
          { ja: '両端が子音なので除く側です。', zh: '两端都是辅音的排列属于被排除的情况。' },
          { ja: '一端が子音なので除く側です。', zh: '一端是辅音的排列属于被排除的情况。' },
          { ja: '片端が子音の場合が含まれます。', zh: '这个选项包含一端是辅音的排列。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'complement',
        explanation: {
          ja: '両端とも母音の並びだけが残る。',
          zh: '只剩两端都是元音的排列。',
        },
      },
      {
        id: 'consonant-ends-total',
        prompt: {
          ja: '(1) 少なくとも一端が子音の並び方は何通りか。',
          zh: '(1) 至少有一端是辅音的排列有多少种？',
        },
        options: ['100800', '362880', '262080', '236880'],
        feedback: [
          { ja: '両端が母音の数です。', zh: '这是两端都是元音的排列数。' },
          { ja: '全配置です。', zh: '这是所有排列的数量。' },
          null,
          { ja: '両端が母音のとき同じ母音を重ねられません。', zh: '两端都是元音时，也不能重复使用同一个元音。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'complement',
        explanation: {
          ja: '全9！から、両端が母音の5×4×7！を引く。262080通り。',
          zh: '从全部9！种排列中减去两端都是元音的5×4×7！种。得到262080种。',
        },
      },
      {
        id: 'two-between-span',
        prompt: {
          ja: '(2) e と a を両端にして一まとまりにすると、何文字のまとまりになるか。',
          zh: '(2) 把 e 和 a 放在一组的两端，这一组共有几个字母？',
        },
        options: ['2', '3', '5', '4'],
        feedback: [
          { ja: 'eとaだけを数えています。', zh: '这里只数了 e 和 a。' },
          { ja: '間に2文字あることを確認。', zh: '别漏掉 e 和 a 之间的两个字母。' },
          { ja: 'e・aとその間の文字だけをまとめます。', zh: '这一组只包括 e、a 和它们之间的字母。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'letter-spacing',
        explanation: {
          ja: 'e、間の2文字、aの4文字。aが先に来てもよい。',
          zh: 'e、中间两个字母和 a，共4个字母。a 也可以在前面。',
        },
      },
      {
        id: 'two-between-total',
        prompt: {
          ja: '(2) eとaの間にちょうど2文字あるのは何通りか。',
          zh: '(2) e 和 a 之间恰好有两个字母的排列有多少种？',
        },
        options: ['30240', '60480', '1440', '120960'],
        feedback: [
          { ja: 'eとaの左右の向きと、間の2文字の順序をそれぞれ区別します。', zh: 'e 和 a 的左右顺序以及中间两个字母的次序都要区分。' },
          null,
          { ja: '間の2文字の選び方と順序も数えます。', zh: '还要计算中间两个字母的选法和排列。' },
          { ja: '左右の向きは2通りです。', zh: 'e 和 a 的左右顺序只有2种。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'letter-spacing',
        explanation: {
          ja: '間の2字は7×6通り、eとaの向きは2通り。4文字のまとまりと残り5文字を6！通りに並べ、60480。',
          zh: '中间两个字母有7×6种排法，e 和 a 的左右顺序有2种。将这个含4个字母的组与剩下5个字母一起排列，有6！种排法。共60480种。',
        },
      },
    ],
    summary: {
      ja: '(1) 全9！から両端が母音の5×4×7！を除き、262080通り。(2) 4文字のまとまりの向きが2通り、間が7×6通り。まとまりと残り5文字の順が6！通りなので、2×7×6×6！＝60480通り。',
      zh: '(1) 从全部9！种排列中减去两端都是元音的5×4×7！种，得到262080种。(2) 4字母组中两端的顺序有2种，中间两个字母有7×6种排法。将这一组与其余5个字母排列，有6！种排法。相乘得到60480种。',
    },
  },
  {
    problemNo: 46,
    title: { ja: '辞書式の順序で順位を求める', zh: '求字典序中的位置' },
    estimatedSeconds: 315,
    stem: {
      ja: 'A〜Fの6文字をすべて使う列を辞書式に並べ、ABCDEFを1番目とする。',
      zh: '将使用 A 至 F 全部6个字母的字符串按字典序排列，以 ABCDEF 为第一个。',
    },
    subproblems: [
      { ja: '(1) 140番目の列を求めよ。', zh: '(1) 求排在第140个的字符串。' },
      { ja: '(2) FBCDAEは何番目か。', zh: '(2) FBCDAE 排第几？' },
    ],
    decisions: [
      {
        id: 'first-letter-block',
        prompt: {
          ja: '(1) Aで始まる列は何個あり、140番目は次の先頭の組の何番目か。',
          zh: '(1) 以 A 开头的字符串有多少个？第140个字符串在下一个首字母分组中排第几？',
        },
        options: [
          { ja: '120個、20番目', zh: '120个，第20个' },
          { ja: '120個、21番目', zh: '120个，第21个' },
          { ja: '24個、116番目', zh: '24个，第116个' },
          { ja: '720個、組の中は未確定', zh: '720个，组内位置尚未确定' },
        ],
        feedback: [
          null,
          { ja: '141番目の組内順位です。', zh: '这个组内位置对应总序列的第141个。' },
          { ja: '先頭以外の5文字をすべて並べます。', zh: '首字母确定后，要排列其余5个字母。' },
          { ja: '先頭がA以外の列も数えています。', zh: '这个结果还数了首字母不是 A 的字符串。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'lexicographic-order',
        explanation: {
          ja: 'Aで始まる列は5！＝120。次はBで始まり、140−120＝20番目。',
          zh: '以 A 开头的字符串有5！＝120个。下一个分组以 B 开头，140−120＝20，因此目标字符串在这一组排第20。',
        },
      },
      {
        id: 'second-letter-block',
        prompt: {
          ja: '(1) Bで始まる20番目の列の最初の2文字はどれか。',
          zh: '(1) 以 B 开头的第20个字符串，最前面两个字母是什么？',
        },
        options: ['BC', 'BD', 'BA', 'BF'],
        feedback: [
          { ja: 'BAで始まる列が先にあります。', zh: '以 BA 开头的字符串排在前面。' },
          { ja: 'BAの中に20番目が入るか確かめます。', zh: '先检查第20个字符串是否属于以 BA 开头的一组。' },
          null,
          { ja: '最初の組が何件か確認します。', zh: '先确认第一个分组中有多少个字符串。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'lexicographic-order',
        explanation: {
          ja: '2文字を決めると残4文字で4！＝24。Bの中の最初の24列はBAで始まる。',
          zh: '确定前两个字母后，剩下4个字母有4！＝24种排列。在以 B 开头的字符串中，最前面的24个以 BA 开头。',
        },
      },
      {
        id: 'third-letter-block',
        prompt: {
          ja: '(1) BAで始まる20番目の列は、最初の3文字が同じ組のどこにあるか。',
          zh: '(1) 以 BA 开头的第20个字符串在哪个前三字母相同的分组中？它在组内排第几？',
        },
        options: [
          { ja: 'BAEの2番目', zh: 'BAE 组的第2个' },
          { ja: 'BAFの2番目', zh: 'BAF 组的第2个' },
          { ja: 'BAFの3番目', zh: 'BAF 组的第3个' },
          { ja: 'BADの6番目', zh: 'BAD 组的第6个' },
        ],
        feedback: [
          { ja: 'BAEまでで18列です。', zh: '数到 BAE 组末尾为止，一共18个。' },
          null,
          { ja: '21番目に対応します。', zh: '这个位置对应以 BA 开头的第21个。' },
          { ja: 'BADまでで12列です。', zh: '数到 BAD 组末尾为止，一共12个。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'lexicographic-order',
        explanation: {
          ja: 'BAC、BAD、BAEは各3！＝6列。18列を飛ばし、BAFで始まる2番目。',
          zh: '以 BAC、BAD、BAE 开头的每组各有3！＝6个。跳过18个，得到以 BAF 开头的第2个。',
        },
      },
      {
        id: 'lex-row',
        prompt: {
          ja: '(1) 140番目の列はどれか。',
          zh: '(1) 排在第140个的字符串是什么？',
        },
        options: ['BAFCDE', 'BAFDCE', 'BAFDEC', 'BAFCED'],
        feedback: [
          { ja: 'BAFで始まる1番目。', zh: '这个是以 BAF 开头的第1个。' },
          { ja: '3番目。', zh: '这个是该组的第3个。' },
          { ja: '4番目です。', zh: '这个是该组的第4个。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'lexicographic-order',
        explanation: {
          ja: '残りC・D・Eの1番目はCDE、2番目がCED。よってBAFCED。',
          zh: '余下的 C、D、E 按字典序排列，第1个是 CDE，第2个是 CED。所以答案是 BAFCED。',
        },
      },
      {
        id: 'lex-before',
        prompt: {
          ja: '(2) FBCDAEより前に並ぶ列は何個か。',
          zh: '(2) 排在 FBCDAE 前面的字符串有多少个？',
        },
        options: ['632', '633', '630', '634'],
        feedback: [
          null,
          { ja: 'この列自体も含めています。', zh: '这个结果还包括 FBCDAE 本身。' },
          { ja: 'FBCの中で残りの最初がAの2列も加えます。', zh: '还要加上以 FBC 开头且第四个字母为 A 的两个字符串。' },
          { ja: 'FBCの中で先に来る列を確認します。', zh: '检查以 FBC 开头的字符串中哪些排在 FBCDAE 前面。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'lexicographic-order',
        explanation: {
          ja: 'Fより前の先頭で600、FAで24、FBAで6、FBCADE・FBCAEDで2。計632。',
          zh: '首字母在 F 之前的有600个，以 FA 开头的有24个，以 FBA 开头的有6个，再加上 FBCADE 和 FBCAED 两个。共632个。',
        },
      },
      {
        id: 'lex-rank',
        prompt: {
          ja: '(2) FBCDAEは何番目か。',
          zh: '(2) FBCDAE 排第几？',
        },
        options: [
          { ja: '632番目', zh: '第632个' },
          { ja: '631番目', zh: '第631个' },
          { ja: '633番目', zh: '第633个' },
          { ja: '634番目', zh: '第634个' },
        ],
        feedback: [
          { ja: '前に並ぶ列の数。', zh: '这是排在它前面的字符串数量。' },
          { ja: '前に並ぶ列の数から1を引いています。順位は前に並ぶ列の数より1大きくなります。', zh: '这个结果从排在它前面的字符串数量中减去了1。排名比前面的字符串数量大1。' },
          null,
          { ja: '当該の列を一度だけ加えます。', zh: '这个字符串本身只加一次。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'lexicographic-order',
        explanation: {
          ja: '前に632列があるので、その次が633番目。',
          zh: '它前面有632个字符串，所以下一个位置是第633个。',
        },
      },
    ],
    summary: {
      ja: '(1) Aで始まる120列を飛ばすとBの20番目。BAの最初の18列を飛ばすとBAFの2番目なので、BAFCED。(2) FBCDAEより前には600＋24＋6＋2＝632列あり、順位は633番目。',
      zh: '(1) 跳过以 A 开头的120个字符串，得到以 B 开头的第20个。再跳过以 BA 开头的前18个，得到以 BAF 开头的第2个，即 BAFCED。(2) FBCDAE 前面有600＋24＋6＋2＝632个字符串，因此它排第633。',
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
    sectionTitle: locale === 'ja' ? '順列' : '排列',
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

export const mathPracticeCountingPermutationsStepBSource = buildSource('ja')
export const mathPracticeCountingPermutationsStepBSourceZh = buildSource('zh')
