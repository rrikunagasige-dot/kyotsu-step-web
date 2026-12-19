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
    problemNo: 36,
    title: { ja: '順列と階乗', zh: '排列与阶乘' },
    estimatedSeconds: 280,
    stem: {
      ja: '次の値を求めよ。',
      zh: '求下列各式的值。',
    },
    subproblems: [
      { ja: '(1) ${}_{5}\\mathrm{P}_{3}$', zh: '(1) ${}_{5}\\mathrm{P}_{3}$' },
      { ja: '(2) ${}_{4}\\mathrm{P}_{1}$', zh: '(2) ${}_{4}\\mathrm{P}_{1}$' },
      { ja: '(3) ${}_{7}\\mathrm{P}_{7}$', zh: '(3) ${}_{7}\\mathrm{P}_{7}$' },
      { ja: '(4) $5!$', zh: '(4) $5!$' },
      { ja: '(5) ${}_{n}\\mathrm{P}_{3}$。ただし、$n$ は3以上の整数とする。', zh: '(5) ${}_{n}\\mathrm{P}_{3}$，其中 $n$ 是大于或等于3的整数。' },
    ],
    decisions: [
      {
        id: 'permutation-meaning',
        prompt: {
          ja: '(1) ${}_{5}\\mathrm{P}_{3}$ では、何個からいくつの枠を順に埋めるか。',
          zh: '(1) ${}_{5}\\mathrm{P}_{3}$ 表示从几个候选对象中，依次填满几个位置？',
        },
        options: [
          { ja: '3個から3枠', zh: '从3个候选中填3个位置' },
          { ja: '5個から3枠', zh: '从5个候选中填3个位置' },
          { ja: '5個から5枠', zh: '从5个候选中填5个位置' },
          { ja: '3個から5枠', zh: '从3个候选中填5个位置' },
        ],
        feedback: [
          { ja: '候補が5個です。', zh: '有5个候选。' },
          null,
          { ja: '枠が3つです。', zh: '一共有3个位置。' },
          { ja: '二つの数の役割が逆です。', zh: '这两个数的作用弄反了。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'permutation',
        explanation: {
          ja: '5個から異なる3個を順に選ぶ。使ったものを候補から外しながら、左の枠から埋めていこう。',
          zh: '从5个候选中依次选出3个不同的对象。每填好一个位置，就从候选中去掉已选的对象。',
        },
      },
      {
        id: 'permutation-five-three',
        prompt: {
          ja: '(1) ${}_{5}\\mathrm{P}_{3}$ の値はいくつか。',
          zh: '(1) ${}_{5}\\mathrm{P}_{3}$ 的值是多少？',
        },
        options: ['15', '20', '10', '60'],
        feedback: [
          { ja: '各段で候補が減ります。', zh: '每填一个位置，剩下的候选就会减少。' },
          { ja: '3枠目も掛けます。', zh: '还要乘上第三个位置的候选数。' },
          { ja: '選んだものを並べる順序を区別します。', zh: '选出的对象还要区分排列顺序。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'permutation',
        explanation: {
          ja: '5×4×3＝60。',
          zh: '5×4×3＝60。',
        },
      },
      {
        id: 'permutation-one',
        prompt: {
          ja: '(2) ${}_{4}\\mathrm{P}_{1}$ の値はいくつか。',
          zh: '(2) ${}_{4}\\mathrm{P}_{1}$ 的值是多少？',
        },
        options: ['4', '1', '12', '24'],
        feedback: [
          null,
          { ja: '枠の数です。', zh: '1是位置的个数。' },
          { ja: '2枠分を掛けています。', zh: '这个结果乘了两个位置的候选数。' },
          { ja: '4枠分です。', zh: '这个结果用了4个位置。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'permutation',
        explanation: {
          ja: '4個から1個を選ぶので4。',
          zh: '从4个候选中选一个，有4种选法。',
        },
      },
      {
        id: 'permutation-all',
        prompt: {
          ja: '(3) ${}_{7}\\mathrm{P}_{7}$ の値はいくつか。',
          zh: '(3) ${}_{7}\\mathrm{P}_{7}$ 的值是多少？',
        },
        options: ['343', '720', '5040', '49'],
        feedback: [
          { ja: '3枠を毎回7候補にしています。', zh: '这个结果只填了3个位置，而且每次都按7个候选计算。' },
          { ja: '6！です。', zh: '这是6的阶乘。' },
          null,
          { ja: '使うたびに候補を一つずつ減らします。', zh: '每用掉一个候选对象，下一步的候选数就减少1。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'permutation',
        explanation: {
          ja: '7×6×5×4×3×2×1＝5040。',
          zh: '7×6×5×4×3×2×1＝5040。',
        },
      },
      {
        id: 'factorial-five',
        prompt: {
          ja: '(4) 5! の値はいくつか。',
          zh: '(4) $5!$ 的值是多少？',
        },
        options: ['25', '120', '60', '24'],
        feedback: [
          { ja: '5を二度掛けています。', zh: '这个结果把5乘了两次。' },
          null,
          { ja: '2も掛けます。', zh: '还要乘以2。' },
          { ja: '5の因子も含めます。', zh: '还要乘以因数5。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'factorial',
        explanation: {
          ja: '5×4×3×2×1＝120。',
          zh: '5×4×3×2×1＝120。',
        },
      },
      {
        id: 'permutation-variable',
        prompt: {
          ja: '(5) 3以上のすべての整数 n について、${}_{n}\\mathrm{P}_{3}$ を表す式はどれか。',
          zh: '(5) 对所有大于或等于3的整数 n，哪个式子表示 ${}_{n}\\mathrm{P}_{3}$？',
        },
        options: ['$3n$', '$n^3$', '$n(n-1)(n-2)(n-3)$', '$n(n-1)(n-2)$'],
        feedback: [
          { ja: '三つの枠の候補数を掛けます。', zh: '应当把三个位置各自的候选数相乘。' },
          { ja: '候補が減ることを忘れています。', zh: '每选出一个对象，后续的候选数就会减少。' },
          { ja: '4枠分です。', zh: '这个式子乘了4个位置的候选数。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'permutation',
        explanation: {
          ja: '最初はn個、次はn−1個、最後はn−2個なので n(n−1)(n−2)。',
          zh: '第一个位置有 n 个候选，第二个有 n−1 个，第三个有 n−2 个，因此是 $n(n-1)(n-2)$。',
        },
      },
    ],
    summary: {
      ja: '順に選ぶ位置が一つ増えるごとに、残っている候補は一つ減る。各位置の候補数を掛けると、順に60、4、5040、120、$n(n-1)(n-2)$ となる。',
      zh: '每填一个位置，剩下的候选就减少一个。把各位置的候选数相乘，各题的值依次为60、4、5040、120、$n(n-1)(n-2)$。',
    },
  },
  {
    problemNo: 37,
    title: { ja: '数字・文字を一列に並べる', zh: '把数字或字母排成一列' },
    estimatedSeconds: 170,
    stem: {
      ja: '次のものの総数を求めよ。',
      zh: '求下列各题中的总数。',
    },
    subproblems: [
      { ja: '(1) 1から7までの7個の数字から異なる5個を選んで作る5桁の整数。', zh: '(1) 从1至7这7个数字中选出互不相同的5个，组成五位整数。' },
      { ja: '(2) triangle という単語の8文字をすべて使ってできる文字列。', zh: '(2) 使用单词 triangle 的全部8个字母排成的字符串。' },
    ],
    decisions: [
      {
        id: 'number-slots',
        prompt: {
          ja: '(1) 使える数字と埋める枠はどれか。',
          zh: '(1) 一开始有几个可用数字，需要填几个位置？',
        },
        options: [
          { ja: '7数字・5枠', zh: '7个数字、5个位置' },
          { ja: '5数字・5枠', zh: '5个数字、5个位置' },
          { ja: '7数字・7枠', zh: '7个数字、7个位置' },
          { ja: '5数字・7枠', zh: '5个数字、7个位置' },
        ],
        feedback: [
          null,
          { ja: '選ぶ前に7数字あります。', zh: '选之前有7个候选数字。' },
          { ja: '5桁です。', zh: '要组成的是五位数。' },
          { ja: '元の候補数と桁数を取り違えています。', zh: '原来的候选数和位数弄反了。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'permutation',
        explanation: {
          ja: '7つの候補から5枠に異なる数字を置く。',
          zh: '从7个候选数字中选出互不相同的数字，填入5个位置。',
        },
      },
      {
        id: 'number-order-total',
        prompt: {
          ja: '(1) 5桁の整数は何個か。',
          zh: '(1) 可以组成多少个五位整数？',
        },
        options: ['120', '16807', '2520', '5040'],
        feedback: [
          { ja: '使う5数字が決まった場合です。', zh: '这是用哪5个数字已经确定时的排列数。' },
          { ja: '同じ数字を繰り返しています。', zh: '这个结果允许重复使用同一个数字。' },
          null,
          { ja: '残り2個の並びも数えています。', zh: '这个结果还数了剩下两个数字的排列。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'permutation',
        explanation: {
          ja: '7×6×5×4×3＝2520。',
          zh: '7×6×5×4×3＝2520。',
        },
      },
      {
        id: 'word-total',
        prompt: {
          ja: '(2) triangle の文字を一つずつ並べた列は何通りか。',
          zh: '(2) 将 triangle 的每个字母各用一次，可以排出多少个字符串？',
        },
        options: ['5040', '8', '20160', '40320'],
        feedback: [
          { ja: '7文字分です。', zh: '这是7个字母的排列数。' },
          { ja: '最初の文字の候補数です。', zh: '这是第一个位置的候选数。' },
          { ja: '同じ文字を含む場合のように2で割っています。', zh: '除以2相当于把两个字母当作相同的字母。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'factorial',
        explanation: {
          ja: '8文字はすべて異なるので8！＝40320。',
          zh: '8个字母互不相同，所以有 $8!=40320$ 种。',
        },
      },
    ],
    summary: {
      ja: '(1) 7個から異なる5個を順に選ぶので、7×6×5×4×3＝2520個。(2) 異なる8文字すべてを並べるので、$8!=40320$ 通り。',
      zh: '(1) 从7个数字中依次选5个不同的数字，得到7×6×5×4×3＝2520个。(2) 将8个不同的字母全部排列，有 $8!=40320$ 种。',
    },
  },
  {
    problemNo: 38,
    title: { ja: '役職を決める・番号付きの席に座る', zh: '安排职务与编号座位' },
    estimatedSeconds: 240,
    stem: {
      ja: '次の方法はそれぞれ何通りか。',
      zh: '下列各题各有多少种安排方法？',
    },
    subproblems: [
      { ja: '(1) 20人から議長、副議長、書記を1人ずつ選ぶ。兼任は認めない。', zh: '(1) 从20人中各选一人担任主席、副主席和书记。一个人不能兼任。' },
      { ja: '(2) 番号の付いた8席に、異なる6人が座る。', zh: '(2) 将6个不同的人安排在8个有编号的座位上。' },
    ],
    decisions: [
      {
        id: 'role-order',
        prompt: {
          ja: '(1) 同じ3人で、議長と副議長だけを入れ替えた場合はどう数えるか。',
          zh: '(1) 选的是同样三个人，只互换主席和副主席时，应怎样计数？',
        },
        options: [
          { ja: '同じ3人なので1通りになる', zh: '担任职务的还是同样的人，算一种' },
          { ja: '役割が変わるので別の配置になる', zh: '两人的职务变了，算另一种安排' },
          { ja: '書記が同じなので1通りになる', zh: '书记没变，算一种' },
          { ja: '2人が兼任するので数えない', zh: '两人同时兼任，不计入' },
        ],
        feedback: [
          { ja: '各人が就く役職を区別します。', zh: '需要区分每个人担任的职务。' },
          null,
          { ja: '入れ替えた二人の役職が変わります。', zh: '互换的两个人担任的职务变了。' },
          { ja: '一人が二役を受け持つ配置ではありません。', zh: '这个安排没有让同一个人担任两项职务。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'roles',
        explanation: {
          ja: '同じ3人を選んでも、どの役職に就くかで配置は異なる。',
          zh: '同样三个人担任不同的职务时，算作不同的安排。',
        },
      },
      {
        id: 'role-total',
        prompt: {
          ja: '(1) 役職の決め方は何通りか。',
          zh: '(1) 安排职务的方法有多少种？',
        },
        options: ['8000', '1140', '6840', '380'],
        feedback: [
          { ja: '同じ人を再度選べる数え方です。', zh: '这个结果允许再次选到同一个人。' },
          { ja: '選んだ3人の役割を区別していません。', zh: '这个结果选了三人，却没有区分各自的职务。' },
          null,
          { ja: '書記の選択を含めます。', zh: '还要选出书记。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'roles',
        explanation: {
          ja: '議長20通り、副議長19通り、書記18通り。20×19×18＝6840。',
          zh: '主席有20种选法，副主席有19种，书记有18种。20×19×18＝6840。',
        },
      },
      {
        id: 'seat-unit',
        prompt: {
          ja: '(2) 6人を固定した順に取り上げる。一人ずつ何を決めるか。',
          zh: '(2) 按固定顺序逐个安排这6个人。每次需要确定什么？',
        },
        options: [
          { ja: 'まだ空いている番号付きの席', zh: '一个还空着的有编号座位' },
          { ja: '空席の番号を並べる順序', zh: '空座位编号的排列顺序' },
          { ja: '次に取り上げる人', zh: '下一个要安排的人' },
          { ja: '座る人と空席を合わせた8人の順序', zh: '把6个人和两个空位当成8个人排列' },
        ],
        feedback: [
          null,
          { ja: '空席の順序を数える必要がありません。', zh: '不需要排列空座位。' },
          { ja: '人を取り上げる順を固定済みです。', zh: '安排人的顺序已经固定。' },
          { ja: '空席を架空の人のように区別しています。', zh: '这个选法把空座位当成不同的虚拟人物。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'numbered-seats',
        explanation: {
          ja: '取り上げた人が座る空席を選ぶ。6人とも座った時点で配置は決まる。',
          zh: '为当前的人选一个还空着的座位。6个人都坐下后，座位安排就确定了。',
        },
      },
      {
        id: 'seat-total',
        prompt: {
          ja: '(2) 座り方は何通りか。',
          zh: '(2) 座位安排有多少种？',
        },
        options: ['40320', '28', '720', '20160'],
        feedback: [
          { ja: '最後の空席2席に順序を付けています。', zh: '这个结果还给最后两个空座位排了顺序。' },
          { ja: '空席を選んだだけです。', zh: '这个结果只选出了哪两个座位空着。' },
          { ja: '6席が決まった場合です。', zh: '这是6个有人坐的座位已经确定时的排列数。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'numbered-seats',
        explanation: {
          ja: '8×7×6×5×4×3＝20160。',
          zh: '8×7×6×5×4×3＝20160。',
        },
      },
    ],
    summary: {
      ja: '(1) 三つの役職に就く人を順に選んで20×19×18＝6840通り。(2) 6人の座席を順に決めて8×7×6×5×4×3＝20160通り。',
      zh: '(1) 依次选出担任三个职务的人，有20×19×18＝6840种。(2) 依次为6个人选座位，有8×7×6×5×4×3＝20160种。',
    },
  },
  {
    problemNo: 39,
    title: { ja: '5人乗りの車の座席', zh: '五座汽车的座位安排' },
    estimatedSeconds: 165,
    stem: {
      ja: '5人が5人乗りの車に乗る。各座席は区別し、運転席に座る人は免許を持つ。座り方はそれぞれ何通りか。',
      zh: '5个人乘坐一辆五座汽车。各座位彼此不同，坐在驾驶座上的人必须有驾照。下列情况各有多少种坐法？',
    },
    subproblems: [
      { ja: '(1) 5人全員が運転免許を持つ。', zh: '(1) 5个人都有驾照。' },
      { ja: '(2) 免許を持つのは5人のうち3人だけである。', zh: '(2) 5个人中只有3个人有驾照。' },
    ],
    decisions: [
      {
        id: 'driver-all',
        prompt: {
          ja: '(1) 全員が運転できるとき、座り方は何通りか。',
          zh: '(1) 所有人都可以开车时，座位安排有多少种？',
        },
        options: ['120', '24', '5', '60'],
        feedback: [
          null,
          { ja: '運転者を決めた後の座り方だけ。', zh: '这只数了司机确定后的座位安排。' },
          { ja: '運転者だけを選んでいます。', zh: '这个结果只选出了司机。' },
          { ja: '5席のうち残り4席をすべて区別します。', zh: '除了驾驶座，另外4个座位也各不相同。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'driver-seat',
        explanation: {
          ja: '運転席は5通り、残り4人は4！通り。5×4！＝120。',
          zh: '司机有5种选法，另外4个人有 $4!$ 种坐法。$5\\times4!=120$。',
        },
      },
      {
        id: 'driver-restricted',
        prompt: {
          ja: '(2) 免許がある人が3人の場合、運転者が決まった後に座席を決めるのは何人か。',
          zh: '(2) 只有3个人有驾照。司机确定后，还有几个人需要安排座位？',
        },
        options: [
          '2人',
          '3人',
          '4人',
          '5人',
        ],
        feedback: [
          { ja: 'ほかの免許保持者だけです。', zh: '这里只算了另外两个有驾照的人。' },
          { ja: '免許のない人も残りの席に座れます。', zh: '没有驾照的人也可以坐剩下的座位。' },
          null,
          { ja: '運転者の席が決まっています。', zh: '司机的座位已经确定了。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'driver-seat',
        explanation: {
          ja: '運転者以外の4人が残る。',
          zh: '司机以外还剩4个人。',
        },
      },
      {
        id: 'driver-restricted-total',
        prompt: {
          ja: '(2) 座り方は何通りか。',
          zh: '(2) 座位安排有多少种？',
        },
        options: ['120', '72', '24', '18'],
        feedback: [
          { ja: '免許のない人も運転席に含めています。', zh: '这个结果把没有驾照的人也算作司机候选。' },
          null,
          { ja: '運転者の3通りが抜けています。', zh: '这个结果漏乘了选司机的3种方法。' },
          { ja: '残り4人を並べるので4！を使います。', zh: '剩下4个人需要排列，要用 $4!$。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'driver-seat',
        explanation: {
          ja: '運転者3通りごとに他の4人の並びが4！通り。3×4！＝72。',
          zh: '司机有3种选法，每种选法下另外4个人有 $4!$ 种坐法。$3\\times4!=72$。',
        },
      },
    ],
    summary: {
      ja: '運転者が決まると残り4人の座り方は $4!$ 通り。(1) 運転者を5人から選ぶので $5\\times4!=120$ 通り。(2) 免許のある3人から選ぶので $3\\times4!=72$ 通り。',
      zh: '司机确定后，另外4个人有 $4!$ 种坐法。(1) 可从5个人中选司机，有 $5\\times4!=120$ 种。(2) 只能从3个有驾照的人中选司机，有 $3\\times4!=72$ 种。',
    },
  },
  {
    problemNo: 40,
    title: { ja: '0〜5で作る6桁の整数', zh: '用0至5组成六位整数' },
    estimatedSeconds: 235,
    stem: {
      ja: '0〜5の6数字を一度ずつ使う。次の条件を満たすものは、それぞれ何個か。',
      zh: '将0至5这6个数字各用一次。满足下列条件的数各有多少个？',
    },
    subproblems: [
      { ja: '(1) 6桁の整数。', zh: '(1) 六位整数。' },
      { ja: '(2) 6桁で5の倍数となる整数。', zh: '(2) 是5的倍数的六位整数。' },
    ],
    decisions: [
      {
        id: 'leading-digit',
        prompt: {
          ja: '(1) 6桁の整数の先頭に置ける数字をすべて挙げた組はどれか。',
          zh: '(1) 哪一组选出了所有可以放在六位数首位的数字？',
        },
        options: ['0〜5', '0・5', '1〜4', '1〜5'],
        feedback: [
          { ja: '先頭が0だと6桁になりません。', zh: '首位为0就不是六位数。' },
          { ja: '0を除き、1〜4も先頭に置けるか確認します。', zh: '去掉0，再检查1至4能不能放在首位。' },
          { ja: '先頭に5も使えます。', zh: '5也可以放在首位。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'leading-zero',
        explanation: {
          ja: '先頭は1〜5の5通り。残る5数字を残りの枠に置く。',
          zh: '首位可以用1至5，共5种。将剩下的5个数字放入其余位置。',
        },
      },
      {
        id: 'six-digit-total',
        prompt: {
          ja: '(1) 6桁の整数は何個か。',
          zh: '(1) 可以组成多少个六位整数？',
        },
        options: ['600', '720', '120', '500'],
        feedback: [
          null,
          { ja: '先頭0も数えています。', zh: '这个结果包含首位是0的排列。' },
          { ja: '先頭を1種類に固定した数です。', zh: '这是首位固定成某个数字时的排列数。' },
          { ja: '残り5数字を並べる順を数えます。', zh: '还要考虑剩下5个数字的排列顺序。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'leading-zero',
        explanation: {
          ja: '5×5！＝600。',
          zh: '$5\\times5!=600$。',
        },
      },
      {
        id: 'last-digit-five',
        prompt: {
          ja: '(2) 5の倍数にするなら一の位の候補はどれか。',
          zh: '(2) 要组成5的倍数，个位上可以放哪些数字？',
        },
        options: [
          { ja: '5だけ', zh: '只有5' },
          { ja: '0だけ', zh: '只有0' },
          '0・5',
          '1・5',
        ],
        feedback: [
          { ja: '末尾0も5の倍数です。', zh: '个位为0的整数也是5的倍数。' },
          { ja: '末尾5も5の倍数です。', zh: '个位为5的整数也是5的倍数。' },
          null,
          { ja: '末尾1は5で割り切れません。', zh: '个位为1的整数不能被5整除。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'divisible-by-five',
        explanation: {
          ja: '一の位が0または5になる。',
          zh: '个位可以是0或5。',
        },
      },
      {
        id: 'six-digit-multiples',
        prompt: {
          ja: '(2) 5の倍数は何個か。',
          zh: '(2) 是5的倍数的六位数有多少个？',
        },
        options: ['240', '216', '120', '192'],
        feedback: [
          { ja: '一の位5の場合に先頭0を除いていません。', zh: '个位是5时，这个结果没有排除首位为0的排列。' },
          null,
          { ja: '一の位0の場合だけです。', zh: '这个结果只算了个位是0的情况。' },
          { ja: '一の位0なら残りはすべて非零です。', zh: '个位是0时，剩下的数字都不是0。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'divisible-by-five',
        explanation: {
          ja: '一の位0なら5！＝120、一の位5なら4×4！＝96。計216。',
          zh: '个位是0时有 $5!=120$ 种。个位是5时有 $4\\times4!=96$ 种。共216个。',
        },
      },
    ],
    summary: {
      ja: '(1) 先頭に置ける数字は1〜5なので、$5\\times5!=600$ 個。(2) 末尾が0なら120個、5なら先頭が0の並びを除いて96個。計216個。',
      zh: '(1) 首位可以用1至5，共 $5\\times5!=600$ 个。(2) 个位为0时有120个，个位为5时排除首位为0的排列，有96个。共216个。',
    },
  },
  {
    problemNo: 41,
    title: { ja: '3桁の偶数と3の倍数', zh: '三位偶数与3的倍数' },
    estimatedSeconds: 275,
    stem: {
      ja: '0〜4から異なる3数字を使って3桁の整数を作る。次の条件を満たすものは、それぞれ何個か。',
      zh: '从0至4选3个不同的数字组成三位整数。满足下列条件的数各有多少个？',
    },
    subproblems: [
      { ja: '(1) 偶数。', zh: '(1) 偶数。' },
      { ja: '(2) 3の倍数。', zh: '(2) 3的倍数。' },
    ],
    decisions: [
      {
        id: 'parity-last',
        prompt: {
          ja: '(1) 偶数の一の位に置ける数字をすべて挙げた組はどれか。',
          zh: '(1) 哪一组列出了偶数个位的所有可能数字？',
        },
        options: [
          '0・2・4',
          '2・4',
          '1・3',
          { ja: '0〜4のすべて', zh: '0至4的所有数字' },
        ],
        feedback: [
          null,
          { ja: '一の位に0も置けます。', zh: '0也可以放在个位。' },
          { ja: '奇数の一の位です。', zh: '这些数字放在个位会得到奇数。' },
          { ja: '一の位が偶数のときだけです。', zh: '只有个位是偶数时，整个数才是偶数。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'even-integer',
        explanation: {
          ja: '一の位は0・2・4。先頭に0を置けないため、一の位が0の場合と残る二つの場合を分ける。',
          zh: '个位是0、2或4。首位不能是0，要把个位为0的情况与另外两种情况分开计数。',
        },
      },
      {
        id: 'three-digit-evens',
        prompt: {
          ja: '(1) 偶数は何個か。',
          zh: '(1) 可以组成多少个偶数？',
        },
        options: ['36', '18', '30', '24'],
        feedback: [
          { ja: '一の位が2か4のとき先頭0を除きます。', zh: '当个位为2或4时，要排除首位为0的排列。' },
          { ja: '一の位0の場合も数えます。', zh: '个位为0的情况也要数进去。' },
          null,
          { ja: '一の位0なら百の位に4つの候補があります。', zh: '个位为0时，百位有4个候选数字。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'even-integer',
        explanation: {
          ja: '一の位0は4×3＝12。2・4はそれぞれ3×3＝9。合計30。',
          zh: '个位为0时有4×3＝12个；个位为2、4时各有3×3＝9个。共30个。',
        },
      },
      {
        id: 'multiple-three-rule',
        prompt: {
          ja: '(2) 3の倍数かどうかは、どこを確かめるか。',
          zh: '(2) 要判断一个数是不是3的倍数，应检查什么？',
        },
        options: [
          { ja: '一の位だけ', zh: '只看个位' },
          { ja: '各位の数字の和', zh: '各位数字的和' },
          { ja: '各位の数字の積', zh: '各位数字的积' },
          { ja: '百の位だけ', zh: '只看百位' },
        ],
        feedback: [
          { ja: '2や5の倍数で使える方法です。', zh: '仅看个位可用于判断是不是2或5的倍数。' },
          null,
          { ja: '0が入るだけで積が0になってしまいます。', zh: '只要含有0，各位数字的积就会等于0。' },
          { ja: '残り二桁も関わります。', zh: '十位和个位的数字也有关。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'divisible-by-three',
        explanation: {
          ja: '各位の和が3の倍数なら、その整数は3の倍数になる。',
          zh: '各位数字的和是3的倍数时，这个整数就是3的倍数。',
        },
      },
      {
        id: 'multiple-three-groups',
        prompt: {
          ja: '(2) 並べる前の数字の組として条件を満たすものをすべて挙げた選択肢はどれか。数字を小さい順に並べた表記は、選んだ3個の組を表す。',
          zh: '(2) 在排列之前，哪一个选项列出了所有满足条件的数字组合？按从小到大的顺序写出的数字表示选出的三个数字。',
        },
        options: ['012・024', '123・234', '012・023・123・234', '012・024・123・234'],
        feedback: [
          { ja: '0を含む組だけです。', zh: '这个选项只列出了含0的组合。' },
          { ja: '0を含む組を除いています。0は一の位や十の位なら使えます。', zh: '这个选项排除了含0的组合。0可以放在个位或十位。' },
          { ja: '0＋2＋3が3の倍数か確認します。', zh: '检查0＋2＋3是不是3的倍数。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'divisible-by-three',
        explanation: {
          ja: '和が3・6・6・9となる4組。並べ方は次の判断で数える。',
          zh: '四组数字的和依次为3、6、6、9。接下来数每组的排列方法。',
        },
      },
      {
        id: 'three-digit-multiples',
        prompt: {
          ja: '(2) 3の倍数は何個か。',
          zh: '(2) 可以组成多少个3的倍数？',
        },
        options: ['20', '24', '16', '12'],
        feedback: [
          null,
          { ja: '数字の組に0があるとき先頭0の並びを除きます。', zh: '数字组合含0时，排除首位为0的排列。' },
          { ja: '0がない組なら6通りずつです。', zh: '不含0的组合各有6种排列。' },
          { ja: '0を含む組も数えます。', zh: '含0的组合也要数进去。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'divisible-by-three',
        explanation: {
          ja: '0を含む2組は各4通り、残り2組は各6通り。計20個。',
          zh: '含0的两组各有4种，不含0的两组各有6种，所以共有20个。',
        },
      },
    ],
    summary: {
      ja: '(1) 末尾が0・2・4のとき、順に12・9・9個で計30個。(2) 数字の組は012・024・123・234。先頭に0を置けないので順に4・4・6・6個、計20個。',
      zh: '(1) 个位是0、2、4时依次有12、9、9个，共30个。(2) 数字组合是012、024、123、234。首位不能是0，所以四组依次有4、4、6、6个，共20个。',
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

export const mathPracticeCountingPermutationsSource = buildSource('ja')
export const mathPracticeCountingPermutationsSourceZh = buildSource('zh')
