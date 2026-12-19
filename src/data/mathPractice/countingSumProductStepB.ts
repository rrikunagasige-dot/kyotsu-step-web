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
    problemNo: 28,
    title: { ja: '正の約数の個数と総和', zh: '正因数的个数与总和' },
    estimatedSeconds: 410,
    stem: {
      ja: '次の数の正の約数の個数と、その約数をすべて足した値を求めよ。',
      zh: '求下列各数的正因数个数及其总和。',
    },
    subproblems: [
      { ja: '(1) 5×2³', zh: '(1) 5×2³' },
      { ja: '(2) 108', zh: '(2) 108' },
      { ja: '(3) 1176', zh: '(3) 1176' },
    ],
    decisions: [
      {
        id: 'exponent-zero',
        prompt: {
          ja: '(1) その約数を作るとき、ある素数を因子として使わない場合、その素数の指数はいくつか。',
          zh: '(1) 构成某个因数时，如果不使用某个质因子，该质因子的指数是多少？',
        },
        options: ['1', '0', '2', '3'],
        feedback: [
          { ja: '素数を1個使っています。', zh: '把这个质因子用了 1 次。' },
          null,
          { ja: '2個使う場合です。', zh: '这是把质因子用了 2 次的情况。' },
          { ja: '3個使う場合です。', zh: '这是把质因子用了 3 次的情况。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'factor-exponents',
        explanation: {
          ja: '指数0では素数の累乗が1となり、他の素数の因子だけで約数を作れる。',
          zh: '指数为 0 时，质数的幂等于 1，可以只用其他质因子构成因数。',
        },
      },
      {
        id: 'count-one',
        prompt: {
          ja: '(1) 正の約数は何個か。',
          zh: '(1) 正因数有多少个？',
        },
        options: ['6', '4', '7', '8'],
        feedback: [
          { ja: '2の指数3まで含めます。', zh: '2 的指数可以取到 3。' },
          { ja: '2の指数だけを数えています。', zh: '这里只数了 2 的指数取法。' },
          { ja: '1も約数に含まれます。', zh: '1 也是正因数。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'divisor-count',
        explanation: {
          ja: '2の指数は0〜3、5の指数は0〜1。どの組も異なる約数を表す。',
          zh: '2的指数可取0到3，5的指数可取0到1。每一组指数都对应不同的因数。',
        },
      },
      {
        id: 'sum-one',
        prompt: {
          ja: '(1) 正の約数をすべて足すといくつか。',
          zh: '(1) 所有正因数的和是多少？',
        },
        options: ['90', '75', '42', '40'],
        feedback: [
          null,
          { ja: '5を含む約数しか足していません。', zh: '只加了含有质因子 5 的因数。' },
          { ja: '2³を選ぶ場合も含めます。', zh: '也要包括选取 2³ 的情况。' },
          { ja: '元の数で、約数全体の和を求めます。', zh: '这是原数，题目要求所有正因数的和。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'divisor-sum',
        explanation: {
          ja: '8個の約数を表の上下の列に分けたときの和と一致する。',
          zh: '这与表中两行共8个因数的和相等。',
        },
      },
      {
        id: 'factor-two',
        prompt: {
          ja: '(2) 108の素因数分解はどれか。',
          zh: '(2) 108 的质因数分解是哪一个？',
        },
        options: ['2³×3²', '2²×3²', '2²×3³', '2×3⁴'],
        feedback: [
          { ja: '72になります。', zh: '这个式子的值是 72。' },
          { ja: '36になります。', zh: '这个式子的值是 36。' },
          null,
          { ja: '162になります。', zh: '这个式子的值是 162。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'prime-factorization',
        explanation: {
          ja: '108＝4×27＝2²×3³。',
          zh: '108＝4×27＝2²×3³。',
        },
      },
      {
        id: 'count-two',
        prompt: {
          ja: '(2) 正の約数は何個か。',
          zh: '(2) 正因数有多少个？',
        },
        options: ['6', '12', '7', '9'],
        feedback: [
          { ja: '両方の素数の指数0も選べます。', zh: '两个质因子的指数都可以取 0。' },
          null,
          { ja: '候補数を足しています。', zh: '只是把两个质因子各自的指数取法相加了。' },
          { ja: '3の指数3を含めます。', zh: '3 的指数可以取到 3。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'divisor-count',
        explanation: {
          ja: '2の指数がどれでも、3の指数は0〜3から選べる。',
          zh: '无论2的指数取哪个值，3的指数都可以从0到3中任意选择。',
        },
      },
      {
        id: 'sum-two',
        prompt: {
          ja: '(2) 正の約数をすべて足すといくつか。',
          zh: '(2) 所有正因数的和是多少？',
        },
        options: ['273', '108', '270', '280'],
        feedback: [
          { ja: '3の指数0に対応する1も足します。', zh: '还要加上 3 的指数为 0 时得到的 1。' },
          { ja: '元の数です。', zh: '这是原数。' },
          { ja: '2の冪の和と3の冪の和を確かめます。', zh: '检查 2 的各次幂之和与 3 的各次幂之和。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'divisor-sum',
        explanation: {
          ja: '最初の括弧から1項、次の括弧から1項を選んで掛ける。展開すると12個の約数が1回ずつ現れる。',
          zh: '从每个括号各取一项相乘，展开后12个因数各出现一次。',
        },
      },
      {
        id: 'factor-three',
        prompt: {
          ja: '(3) 1176の素因数分解はどれか。',
          zh: '(3) 1176 的质因数分解是哪一个？',
        },
        options: ['2³×3×7²', '2⁴×3×7', '2²×3²×7', '2³×7²'],
        feedback: [
          null,
          { ja: '7の指数を見直します。', zh: '重新检查 7 的指数。' },
          { ja: '1176を8で割った商が147です。', zh: '1176 除以 8，商是 147。' },
          { ja: '147を7²で割ると3が残ります。', zh: '147 除以 7²，还剩一个因子 3。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'prime-factorization',
        explanation: {
          ja: '147を3で割ると49。さらに7で2回割ると1になるので、これで素因数がすべてそろう。',
          zh: '147除以3得到49，再连续除两次7得到1，质因数已全部分解完。',
        },
      },
      {
        id: 'count-three',
        prompt: {
          ja: '(3) 正の約数は何個か。',
          zh: '(3) 正因数有多少个？',
        },
        options: ['12', '9', '24', '18'],
        feedback: [
          { ja: '3を使う場合と使わない場合を確認。', zh: '检查使用质因子 3 和不使用质因子 3 的两种情况。' },
          { ja: '候補の数を足しています。', zh: '这里只把各个质因子的指数取法相加了。' },
          null,
          { ja: '2の指数3まで選べます。', zh: '2 的指数可以取到 3。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'divisor-count',
        explanation: {
          ja: '2の指数は0〜3、3の指数は0〜1、7の指数は0〜2。この三つを決めると約数が一つ決まる。',
          zh: '2、3、7的指数分别为0到3、0到1、0到2。确定这三个指数就唯一确定一个因数。',
        },
      },
      {
        id: 'sum-three',
        prompt: {
          ja: '(3) 正の約数をすべて足すといくつか。',
          zh: '(3) 所有正因数的和是多少？',
        },
        options: ['2940', '3420', '2565', '1176'],
        feedback: [
          { ja: '7の指数0と1にも対応する項を足します。', zh: '还要加上 7 的指数为 0 和 1 时对应的项。' },
          null,
          { ja: '3の指数0の項も足します。', zh: '还要加上 3 的指数为 0 时对应的项。' },
          { ja: '元の数です。', zh: '这是原数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'divisor-sum',
        explanation: {
          ja: '各括弧の1は、その素数を使わない場合を表す。展開すると1も1176も含む24個の約数が1回ずつ現れる。',
          zh: '每个括号中的1表示不选该质因子。展开后包括1和1176在内的24个因数各出现一次。',
        },
      },
    ],
    summary: {
      ja: '5×2³の正の約数は8個で総和90。108＝2²×3³の正の約数は12個で総和280。1176＝2³×3×7²の正の約数は24個で総和3420です。',
      zh: '5×2³ 有 8 个正因数，总和为 90；108＝2²×3³ 有 12 个正因数，总和为 280；1176＝2³×3×7² 有 24 个正因数，总和为 3420。',
    },
  },
  {
    problemNo: 29,
    title: { ja: '2桁の数と各位の積', zh: '两位数与各位数字的积' },
    estimatedSeconds: 140,
    stem: {
      ja: '2桁の自然数について、十の位と一の位の数字を掛ける。',
      zh: '将两位自然数的十位数字与个位数字相乘。',
    },
    subproblems: [
      { ja: '積が偶数になる自然数は何個あるか。', zh: '乘积为偶数的两位自然数有多少个？' },
    ],
    decisions: [
      {
        id: 'odd-complement',
        prompt: {
          ja: '積が偶数にならないのはどんな場合か。',
          zh: '在哪种情况下，两个数位上数字的积不是偶数？',
        },
        options: [{ ja: 'どちらかが奇数', zh: '其中一个数字是奇数' }, { ja: 'どちらも偶数', zh: '两个数字都是偶数' }, { ja: '一の位が0', zh: '个位数字是 0' }, { ja: '両方とも奇数', zh: '两个数字都是奇数' }],
        feedback: [
          { ja: 'もう片方が偶数なら積は偶数。', zh: '如果另一个数字是偶数，乘积就是偶数。' },
          { ja: '積も偶数。', zh: '这时的乘积也是偶数。' },
          { ja: '積が0で偶数です。', zh: '乘积为 0，0 是偶数。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'complement-rule',
        explanation: {
          ja: '両方が奇数の場合だけ積が奇数になる。',
          zh: '只有两个数字都是奇数时，乘积才是奇数。',
        },
      },
      {
        id: 'even-product',
        prompt: {
          ja: '積が偶数になる数はいくつか。',
          zh: '两个数位上数字的积为偶数的两位数有多少个？',
        },
        options: ['65', '25', '75', '55'],
        feedback: [
          null,
          { ja: '積が奇数の個数です。', zh: '这是乘积为奇数的个数。' },
          { ja: '十の位に0を入れません。', zh: '十位上不能放 0。' },
          { ja: '一の位0の数も条件を満たします。', zh: '个位为 0 的数也符合条件。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'complement-rule',
        explanation: {
          ja: '2桁の整数は90個。両方奇数は5×5＝25個。90−25＝65個。',
          zh: '两位数共有 90 个。两个数位都是奇数的有 5×5＝25 个。剩下 90−25＝65 个。',
        },
      },
    ],
    summary: {
      ja: '2桁の自然数90個のうち積が奇数なのは、十の位・一の位がともに奇数の5×5＝25個。残る90−25＝65個です。',
      zh: '90 个两位自然数中，只有十位和个位都是奇数时，乘积才是奇数。这种数有 5×5＝25 个，所以符合条件的有 90−25＝65 个。',
    },
  },
  {
    problemNo: 30,
    title: { ja: '3個のさいころの出方', zh: '三个骰子的点数' },
    estimatedSeconds: 375,
    stem: {
      ja: '大中小のさいころを投げる。それぞれのさいころの目を区別し、次の出方は何通りか。',
      zh: '投掷大、中、小三个骰子，分别记录每个骰子的点数。下列结果各有多少种？',
    },
    subproblems: [
      { ja: '(1) 目が全て異なる。', zh: '(1) 三个点数都不同。' },
      { ja: '(2) 少なくとも2個が同じ目になる。', zh: '(2) 至少有两个骰子的点数相同。' },
      { ja: '(3) 目の積が3の倍数になる。', zh: '(3) 三个点数的积是 3 的倍数。' },
      { ja: '(4) 目の和が奇数になる。', zh: '(4) 三个点数的和是奇数。' },
    ],
    decisions: [
      {
        id: 'distinct-rolls',
        prompt: {
          ja: '(1) 大・中・小の順に決めると、全て異なる出方は何通りか。',
          zh: '(1) 按大、中、小的顺序确定骰子的点数，三个点数都不相同的结果有多少种？',
        },
        options: ['20', '216', '120', '150'],
        feedback: [
          { ja: 'さいころの区別を確認。', zh: '再检查一下，三个骰子是可以区分的。' },
          { ja: '重複する目も含みます。', zh: '把出现相同点数的情况也算进去了。' },
          null,
          { ja: '小の目が先に出た2種を避けます。', zh: '小骰子要避开已经出现的两个点数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'product-rule',
        explanation: {
          ja: '6×5×4＝120通り。',
          zh: '6×5×4＝120 种。',
        },
      },
      {
        id: 'repeat-complement',
        prompt: {
          ja: '(2) 少なくとも2個が同じ目になる場合を除くと、どの出方が残るか。',
          zh: '(2) 去掉至少两个骰子点数相同的结果后，还剩什么结果？',
        },
        options: [{ ja: '3個とも異なる', zh: '三个点数都不同' }, { ja: 'ちょうど2個が同じ', zh: '恰有两个点数相同' }, { ja: '3個とも同じ', zh: '三个点数都相同' }, { ja: '3個とも奇数', zh: '三个点数都是奇数' }],
        feedback: [
          null,
          { ja: '少なくとも2個が同じです。', zh: '这仍是至少两个点数相同的情况。' },
          { ja: '少なくとも2個が同じです。', zh: '这仍是至少两个点数相同的情况。' },
          { ja: '目の偶奇と一致の有無は別です。', zh: '点数的奇偶与点数是否相同是两回事。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'complement-rule',
        explanation: {
          ja: '全て異なる場合だけが残る。',
          zh: '只剩三个骰子的点数各不相同的结果。',
        },
      },
      {
        id: 'repeated-rolls',
        prompt: {
          ja: '(2) 少なくとも2個が同じ目になるのは何通りか。',
          zh: '(2) 至少两个骰子的点数相同的结果有多少种？',
        },
        options: ['90', '96', '6', '120'],
        feedback: [
          { ja: '3個とも同じ場合も含めます。', zh: '也要包括三个骰子的点数都相同的情况。' },
          null,
          { ja: '3個が同じ場合だけ。', zh: '这里只数了三个点数都相同的情况。' },
          { ja: '全て異なる場合です。', zh: '这是三个点数都不同的结果数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'complement-rule',
        explanation: {
          ja: '全216から(1)の120を引いて96通り。',
          zh: '从全部 216 种中减去第 (1) 小题的 120 种，剩下 96 种。',
        },
      },
      {
        id: 'product-complement',
        prompt: {
          ja: '(3) 積が3の倍数にならないのはどんな場合か。',
          zh: '(3) 在什么情况下，三个点数的积不是 3 的倍数？',
        },
        options: [{ ja: '3の目だけが出ない', zh: '只避开点数 3' }, { ja: '3個のうち2個は3の倍数でない', zh: '三个骰子中有两个点数不是 3 的倍数' }, { ja: '3と6の目がどれにも出ない', zh: '没有任何一个骰子掷出 3 或 6' }, { ja: '3の倍数の目が一つだけ出る', zh: '恰有一个骰子的点数是 3 的倍数' }],
        feedback: [
          { ja: '6も3の倍数です。', zh: '6 也是 3 的倍数。' },
          { ja: '残る1個も確認。', zh: '还要检查剩下的那个骰子。' },
          null,
          { ja: '一つでも3の倍数なら積も3の倍数です。', zh: '只要有一个点数是 3 的倍数，乘积就是 3 的倍数。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'complement-rule',
        explanation: {
          ja: '3と6を避け、各さいころで1・2・4・5を出す場合。',
          zh: '避开 3 和 6，每个骰子只能掷出 1、2、4、5。',
        },
      },
      {
        id: 'product-three',
        prompt: {
          ja: '(3) 積が3の倍数になるのは何通りか。',
          zh: '(3) 三个点数的积为 3 的倍数的结果有多少种？',
        },
        options: ['64', '8', '96', '152'],
        feedback: [
          { ja: '条件を満たさない場合。', zh: '这是不满足条件的结果数。' },
          { ja: '3個とも3の倍数です。', zh: '这里只数了三个点数都是 3 的倍数的情况。' },
          { ja: '3の倍数がちょうど1個の場合だけです。', zh: '这里只数了恰有一个点数是 3 的倍数的情况。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'complement-rule',
        explanation: {
          ja: '216−4³＝152通り。',
          zh: '216−4³＝152 种。',
        },
      },
      {
        id: 'odd-sum-patterns',
        prompt: {
          ja: '(4) 和が奇数になるとき、奇数の目の個数としてあり得るのはどれか。',
          zh: '(4) 点数之和是奇数时，奇数点数可能有几个？',
        },
        options: [{ ja: '1個または3個', zh: '1 个或 3 个' }, { ja: '1個だけ', zh: '只有 1 个' }, { ja: '0個または2個', zh: '0 个或 2 个' }, { ja: '3個だけ', zh: '只有 3 个' }],
        feedback: [
          null,
          { ja: '奇数3個の和も確認。', zh: '也检查三个奇数相加的奇偶性。' },
          { ja: '和が偶数です。', zh: '这些情况下的和都是偶数。' },
          { ja: '偶数2個と奇数1個の和も確認。', zh: '两个偶数加一个奇数，和也是奇数。' },
        ],
        skillTag: 'case-classification',
        knowledgeTag: 'parity',
        explanation: {
          ja: '奇数の目が1個か3個。奇数の目が1個の場合、その目を出すさいころの選び方が3通りある。',
          zh: '奇数点数可以有 1 个或 3 个。只有 1 个奇数点数时，可以从 3 个骰子中选出掷出这个点数的骰子。',
        },
      },
      {
        id: 'odd-sum-total',
        prompt: {
          ja: '(4) 和が奇数になるのは何通りか。',
          zh: '(4) 三个点数之和为奇数的结果有多少种？',
        },
        options: ['81', '108', '27', '54'],
        feedback: [
          { ja: '奇数3個の場合を足します。', zh: '也要算上三个点数都是奇数的情况。' },
          null,
          { ja: '奇数3個の場合だけです。', zh: '这里只数了三个点数都是奇数的情况。' },
          { ja: '奇数1個のさいころが3通りあります。', zh: '只有一个奇数点数时，有 3 个骰子可选来掷出这个点数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'parity',
        explanation: {
          ja: '偶奇の型は3＋1種類。各型に3³通りあるので108通り。',
          zh: '奇偶分布共有 3＋1 种。每种分布有 3³ 种结果，合计 108 种。',
        },
      },
    ],
    summary: {
      ja: '全て異なる出方は6×5×4＝120通り。少なくとも2個が同じ出方は216−120＝96通り。積が3の倍数の出方は216−4³＝152通り。和が奇数の出方は(3＋1)×3³＝108通りです。',
      zh: '三个点数都不同的有 6×5×4＝120 种，至少两个相同的有 216−120＝96 种，积为 3 的倍数的有 216−4³＝152 种，和为奇数的有 (3＋1)×3³＝108 种。',
    },
  },
  {
    problemNo: 31,
    title: { ja: '正四面体の転がし方と到達位置', zh: '正四面体的滚动路线与到达位置' },
    estimatedSeconds: 290,
    stem: {
      ja: '正四面体の一つの面を下にして置き、下の面の辺を軸に3回転がす。2回目以降、直前にいた場所には戻らないものとする。',
      zh: '把正四面体的一面朝下放在地面上，每次以朝下的面的某一条棱为轴滚动，共滚动 3 次。从第 2 次起，不得滚回上一个位置。',
    },
    subproblems: [
      { ja: '(1) 転がし方は全部で何通りか。', zh: '(1) 一共有多少种滚动路线？' },
      { ja: '(2) 3回転がした後の位置は全部で何か所か。', zh: '(2) 滚动 3 次后，一共能到达多少个不同位置？' },
    ],
    decisions: [
      {
        id: 'next-edges',
        prompt: {
          ja: '(1) 最初の1回は3辺から選べる。2回目以降、1回ごとに何辺から選ぶか。',
          zh: '(1) 第一次可以从 3 条棱中选一条。第二次起，每次可从几条棱中选择？',
        },
        options: ['1', '3', '2', '4'],
        feedback: [
          { ja: '戻る辺を1本除いた後を数えます。', zh: '去掉让正四面体滚回去的那条棱，再数剩下的棱。' },
          { ja: '直前に戻る辺を含めています。', zh: '把滚回上一个位置的那条棱也算进去了。' },
          null,
          { ja: '下の面が三角形のため辺は3本です。', zh: '朝下的面是三角形，有 3 条棱。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'non-backtracking',
        explanation: {
          ja: '3辺のうち、直前の位置へ戻る辺を除くと2本。',
          zh: '3 条棱中要去掉会滚回上一个位置的那一条，所以还剩 2 条。',
        },
      },
      {
        id: 'rolling-paths',
        prompt: {
          ja: '(1) 転がし方は何通りか。',
          zh: '(1) 正四面体一共有多少种滚动路线？',
        },
        options: ['12', '7', '27', '6'],
        feedback: [
          null,
          { ja: '各段の辺の数を足しています。', zh: '把每一步的棱数相加了。' },
          { ja: '2回目と3回目に戻る辺も含めています。', zh: '把第二步和第三步会滚回去的棱也算进去了。' },
          { ja: '3回目の選択も掛けます。', zh: '还要乘上第三步的选择数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'product-rule',
        explanation: {
          ja: '3×2×2＝12経路。',
          zh: '3×2×2＝12 条路线。',
        },
      },
      {
        id: 'position-unit',
        prompt: {
          ja: '(2) 二つの経路が終わったとき、同じ位置としてまとめる条件はどれか。',
          zh: '(2) 两条路线都走完后，判断是否到达同一位置的条件是什么？',
        },
        options: [{ ja: '経路が始めから終わりまで同じ', zh: '路线从头到尾相同' }, { ja: '最後に床で接する三角形が同じ', zh: '最后在地面上接触的三角形相同' }, { ja: '最後に下になる面の番号が同じ', zh: '最后朝下的面编号相同' }, { ja: '転がした回数が同じ', zh: '滚动次数相同' }],
        feedback: [
          { ja: '経路の数です。', zh: '这是在比较路线。' },
          null,
          { ja: '床上の三角形を比べます。', zh: '要比较地面上的三角形。' },
          { ja: 'どの経路も3回です。', zh: '每条路线都滚动了 3 次。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'route-endpoint',
        explanation: {
          ja: '終点の三角形でまとめる。開始三角形の各頂点を回る経路には、左右から同じ終点に着く組がある。',
          zh: '按最终接触地面的三角形归类。绕起始三角形的每个顶点，从两侧出发，有两条路线会到达同一位置。',
        },
      },
      {
        id: 'position-total',
        prompt: {
          ja: '(2) 左右から同じ場所に着く経路の組は、開始三角形の各頂点につき1組。この3組以外に到達位置の重なりはない。到達位置は何か所か。',
          zh: '(2) 对起始三角形的每个顶点，都有一对路线从两侧到达同一位置。除此之外没有重合的到达位置。一共能到达多少个位置？',
        },
        options: ['12', '6', '3', '9'],
        feedback: [
          { ja: '経路をまとめていません。', zh: '还没有把到达同一位置的路线合并。' },
          { ja: '重なった位置も1か所として残します。', zh: '重合的位置也要保留为一个位置。' },
          { ja: '2経路で着く位置だけです。', zh: '这里只数了两条路线能到达的位置。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'route-endpoint',
        explanation: {
          ja: '3頂点それぞれについて一つずつ、2経路で着く位置がある。残りの6経路は互いに異なる位置へ着く。6＋3＝9か所。',
          zh: '三个顶点各对应一个可由两条路线到达的位置。其余 6 条路线各自到达不同的位置。所以有 6＋3＝9 个位置。',
        },
      },
    ],
    summary: {
      ja: '転がし方は3×2×2＝12経路。開始位置の各頂点の周りを左右から回って同じ位置に着く3組と、それぞれ別の位置へ着く6経路があるので、到達位置は3＋6＝9か所です。',
      zh: '滚动路线有 3×2×2＝12 条。绕起始位置的三个顶点，每个顶点各对应一对到达同一位置的路线；其余 6 条路线各自到达不同位置。因此一共有 3＋6＝9 个到达位置。',
    },
  },
  {
    problemNo: 32,
    title: { ja: '同じ種類の果物を取り分ける', zh: '按种类取水果' },
    estimatedSeconds: 130,
    stem: {
      ja: '梨4個、柿2個、桃2個がある。取り出さない種類があってもよく、同じ種類の中で個体は区別しない。',
      zh: '有 4 个梨、2 个柿子、2 个桃。某一种水果可以一个都不取，同种水果的个体不作区分。',
    },
    subproblems: [
      { ja: '合計6個を取り出す方法は何通りか。', zh: '一共取出 6 个水果，有多少种取法？' },
    ],
    decisions: [
      {
        id: 'fruit-complement',
        prompt: {
          ja: '取る6個が決まると、何を残すかが決まる。残す個数はいくつか。',
          zh: '取走的 6 个水果确定后，留下的水果也随之确定。一共留下几个水果？',
        },
        options: ['6', '1', '2', '3'],
        feedback: [
          { ja: '取る個数です。', zh: '这是取走的个数。' },
          { ja: '全8個から取る6個を引きます。', zh: '从全部 8 个里减去取走的 6 个。' },
          null,
          { ja: '種類の数です。', zh: '这是水果的种类数。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'complement-rule',
        explanation: {
          ja: '全8個から6個を取ると2個残る。残す種類と個数が決まれば取る分も決まる。',
          zh: '从 8 个中取走 6 个，还剩 2 个。确定留下的水果种类和个数，就能确定取走的部分。',
        },
      },
      {
        id: 'fruit-total',
        prompt: {
          ja: '残す2個を同種の場合と異種の場合に分けると、何通りか。',
          zh: '把留下的 2 个水果按同种或不同种分类，一共有多少种选法？',
        },
        options: ['3', '9', '28', '6'],
        feedback: [
          { ja: 'どちらか一方の分類だけです。', zh: '只数了其中一类。' },
          { ja: '異種を順番を変えて重複して数えています。', zh: '两个不同种类换个顺序又被数了一次。' },
          { ja: '果物一つ一つを区別しています。', zh: '把每一个水果都当作独立个体来区分了。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'sum-rule',
        explanation: {
          ja: '同種3通りと異種3通りで合計6通り。',
          zh: '留下两个同种水果有 3 种，留下两个不同种类的水果也有 3 种，合计 6 种。',
        },
      },
    ],
    summary: {
      ja: '残す2個で考える。同じ種類を2個残すのが3通り、異なる種類を1個ずつ残すのが3通り。3＋3＝6通りです。',
      zh: '按留下的 2 个水果来数。留下同种水果有 3 种，留下不同种类的水果也有 3 种，因此共有 3＋3＝6 种。',
    },
  },
  {
    problemNo: 33,
    title: { ja: 'Aからたどる三つの輪', zh: '从A出发一笔画出三个环' },
    estimatedSeconds: 190,
    stem: {
      ja: '図では三つの輪が点Aだけでつながっている。',
      zh: '如图，三个环仅在 A 点相连。',
    },
    subproblems: [
      { ja: 'Aを出発点とし、各線を一度ずつ通る一筆書きは何通りあるか。', zh: '从 A 点出发，每条线只经过一次，一笔画完整个图形有多少种方法？' },
    ],
    decisions: [
      {
        id: 'loop-junction',
        prompt: {
          ja: 'ある輪を描き始めたあと、次の輪へ移れるのはいつか。',
          zh: '开始画一个环之后，什么时候才能转去画下一个环？',
        },
        options: [{ ja: 'Aに戻ったとき', zh: '回到 A 点时' }, { ja: '輪の途中ならどこでも', zh: '在环的中途任意位置' }, { ja: 'A以外で二つの輪が交わったとき', zh: '在 A 以外两个环相交时' }, { ja: '最初の輪を半周したとき', zh: '绕第一个环半圈时' }],
        feedback: [
          null,
          { ja: '別の輪に通じる点を探します。', zh: '找一找能通往另一个环的点。' },
          { ja: '輪が交わる点はAだけです。', zh: '各个环只在 A 点相交。' },
          { ja: '半周の位置に別の輪への接続がありません。', zh: '绕到一半的位置没有通往其他环的连接。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'loop-traversal',
        explanation: {
          ja: '輪どうしはAだけでつながるので、ひとつの輪を描き切ってから次へ移る。',
          zh: '各个环只在 A 点连在一起，所以要画完一个环，才能转到下一个。',
        },
      },
      {
        id: 'loop-order',
        prompt: {
          ja: '3つの輪を描く順序は何通りか。',
          zh: '三个环的绘制顺序有多少种？',
        },
        options: ['3', '6', '9', '2'],
        feedback: [
          { ja: '最初の輪だけ。', zh: '只选了最先画的那个环。' },
          null,
          { ja: '同じ輪を再び選べません。', zh: '不能再次选择同一个环。' },
          { ja: '一つの輪の回り方の数です。', zh: '这是绕一个环的方向数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'product-rule',
        explanation: {
          ja: '最初から3・2・1通りずつ。順序は6通り。',
          zh: '从前到后依次有 3、2、1 种选择，所以有 6 种顺序。',
        },
      },
      {
        id: 'loop-total',
        prompt: {
          ja: '各輪の回り方は反対向きも別に数える。Aから一筆書きする方法は何通りか。',
          zh: '每个环的相反绘制方向也要分开计数。从 A 出发一笔画完整个图形有多少种方法？',
        },
        options: ['6', '12', '24', '48'],
        feedback: [
          { ja: '輪の順序だけ。', zh: '只数了三个环的绘制顺序。' },
          { ja: '回り方の選択を一つの輪に限っています。', zh: '只为其中一个环选择了方向。' },
          { ja: '3つ全ての輪で方向を選びます。', zh: '三个环都要各自选择一个方向。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'product-rule',
        explanation: {
          ja: '輪を回る順序6通りと、3輪それぞれの方向2通りを掛けて48通り。',
          zh: '三个环有 6 种绘制顺序，每个环都有两种方向，合计 48 种。',
        },
      },
    ],
    summary: {
      ja: '輪を移るにはAに戻る必要がある。3つの輪を描く順序が3×2×1＝6通り。そのそれぞれで各輪の方向が2通りずつなので、6×2³＝48通りです。',
      zh: '要换到另一个环，必须先回到 A 点。画三个环有 3×2×1＝6 种顺序，每个环都有两种方向，因此共有 6×2³＝48 种。',
    },
  },
  {
    problemNo: 34,
    title: { ja: '硬貨で作れる異なる金額', zh: '硬币能支付的不同金额' },
    estimatedSeconds: 375,
    stem: {
      ja: '10円、50円、100円の硬貨の一部または全部を使う。各場合で支払える異なる正の金額の数を求めよ。',
      zh: '使用一部分或全部 10、50、100 日元硬币。求在下列各情况下可以支付多少种不同的正金额。',
    },
    subproblems: [
      { ja: '(1) 10円硬貨4枚、50円硬貨1枚、100円硬貨3枚。', zh: '(1) 4 枚 10 日元硬币、1 枚 50 日元硬币、3 枚 100 日元硬币。' },
      { ja: '(2) 10円硬貨2枚、50円硬貨3枚、100円硬貨3枚。', zh: '(2) 2 枚 10 日元硬币、3 枚 50 日元硬币、3 枚 100 日元硬币。' },
      { ja: '(3) 10円硬貨7枚、50円硬貨1枚、100円硬貨3枚。', zh: '(3) 7 枚 10 日元硬币、1 枚 50 日元硬币、3 枚 100 日元硬币。' },
    ],
    decisions: [
      {
        id: 'amount-unit',
        prompt: {
          ja: '硬貨の枚数が足りる場合の例として、100円硬貨1枚でも50円硬貨2枚でも同じ100円を払える。この100円は何種類と数えるか。',
          zh: '如果硬币数量充足，1 枚 100 日元硬币和 2 枚 50 日元硬币都能支付同样的 100 日元。这个金额应数作几种？',
        },
        options: [{ ja: '2種類', zh: '2 种' }, { ja: '1種類', zh: '1 种' }, { ja: '0種類', zh: '0 种' }, { ja: '3種類', zh: '3 种' }],
        feedback: [
          { ja: '硬貨の組を別々に数えています。', zh: '把用不同硬币凑出的同一金额分开数了。' },
          null,
          { ja: '支払える金額です。', zh: '这个金额可以付出来。' },
          { ja: '金額ではなく硬貨の枚数を数えています。', zh: '这里数的是硬币枚数，而不是不同金额。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'distinct-payment-amounts',
        explanation: {
          ja: '支払う金額が同じなら1種類。100円は一度だけ数える。',
          zh: '只要付出的金额相同，就算一种。100 日元只数一次。',
        },
      },
      {
        id: 'amount-one',
        prompt: {
          ja: '(1) 支払える金額は何種類か。',
          zh: '(1) 可以支付多少种不同的金额？',
        },
        options: ['40', '24', '39', '42'],
        feedback: [
          { ja: '0円を含めています。', zh: '把 0 日元也数进去了。' },
          { ja: '各硬貨を0枚使う場合も考えます。', zh: '也要考虑某种硬币一枚都不用的情况。' },
          null,
          { ja: '10円硬貨を4枚までしか使えません。', zh: '10 日元硬币最多只能用 4 枚。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'distinct-payment-amounts',
        explanation: {
          ja: '50・100円硬貨で0〜350円を50円刻みで8通り。各々に0〜40円を足せる。金額は重ならず、0円を除いて39種類。',
          zh: '用 50 和 100 日元硬币，能从 0 到 350 日元每隔 50 日元凑出一种金额，共 8 种。每种再加 0 到 40 日元，不会产生重复金额。去掉 0 日元，有 39 种。',
        },
      },
      {
        id: 'fifty-exchange',
        prompt: {
          ja: '(2) 50円・100円硬貨だけの金額を50円単位で表すと、0からいくつまで連続するか。',
          zh: '(2) 只使用 50 与 100 日元硬币，把金额用 50 日元为单位表示，可以从 0 连续凑到几？',
        },
        options: ['7', '6', '12', '9'],
        feedback: [
          { ja: '50円硬貨が3枚まであることを確認。', zh: '检查 50 日元硬币最多可以用几枚。' },
          { ja: '100円硬貨だけの上限です。', zh: '这是只使用 100 日元硬币时的上限。' },
          { ja: '100円硬貨1枚を50円単位で2と数えます。', zh: '1 枚 100 日元硬币相当于 2 个 50 日元单位。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'distinct-payment-amounts',
        explanation: {
          ja: '50円硬貨がy枚、100円硬貨がz枚ならy＋2z。0〜9の全整数を作れる。',
          zh: '设有 y 枚 50 日元硬币、z 枚 100 日元硬币，金额为 y＋2z 个单位。0 到 9 的每个整数都能凑出。',
        },
      },
      {
        id: 'amount-two',
        prompt: {
          ja: '(2) 支払える金額は何種類か。',
          zh: '(2) 可以支付多少种不同的金额？',
        },
        options: ['29', '30', '47', '19'],
        feedback: [
          null,
          { ja: '0円を含めています。', zh: '把 0 日元也数进去了。' },
          { ja: '同額となる50・100円硬貨の組を別々に数えています。', zh: '把 50 和 100 日元硬币凑出相同金额的配法分别数了进去。' },
          { ja: '10円硬貨2枚を使う場合を含めます。', zh: '也要算上使用 2 枚 10 日元硬币的情况。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'distinct-payment-amounts',
        explanation: {
          ja: '0〜9の各50円単位に0・10・20円を足す。10×3−1＝29種類。',
          zh: '0 到 9 个 50 日元单位的每种金额都可以再加 0、10 或 20 日元。10×3−1＝29 种。',
        },
      },
      {
        id: 'overlap-example',
        prompt: {
          ja: '(3) 10円だけで作った50円と、50円硬貨1枚の金額はどう扱うか。',
          zh: '(3) 只用 10 日元硬币凑出的 50 日元，与使用 1 枚 50 日元硬币付出的金额，应怎样计数？',
        },
        options: [{ ja: '二つを足して100円として扱う', zh: '把两种付法的金额相加，当作 100 日元' }, { ja: '同じ金額としてまとめる', zh: '合并为同一种金额' }, { ja: '硬貨の枚数が違うので2種類と数える', zh: '硬币枚数不同，因此算两种' }, { ja: '一部だけ使う例は除く', zh: '只用部分硬币的付法不算' }],
        feedback: [
          { ja: '別々の支払い例の金額を足しています。', zh: '把两种不同付法的金额相加了。' },
          null,
          { ja: '枚数の組を数えています。', zh: '这里在数硬币枚数的组合。' },
          { ja: '一部を使う場合も含みます。', zh: '也可以只用一部分硬币。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'distinct-payment-amounts',
        explanation: {
          ja: '金額を数えるのでどちらも50円で1種類。',
          zh: '这里数不同的金额，两种付法都是 50 日元，因此只算一种。',
        },
      },
      {
        id: 'amount-three',
        prompt: {
          ja: '(3) 支払える金額は何種類か。',
          zh: '(3) 可以支付多少种不同的金额？',
        },
        options: ['63', '43', '42', '39'],
        feedback: [
          { ja: '重なる金額を別々に数えています。', zh: '把重复的金额分开数了。' },
          { ja: '0円を除きます。', zh: '要去掉 0 日元。' },
          null,
          { ja: '10円硬貨が7枚まであります。', zh: '10 日元硬币最多有 7 枚。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'distinct-payment-amounts',
        explanation: {
          ja: '50円ごとの基準額0〜350円に0〜70円を10円刻みで足す。隣の範囲と重なり、10〜420円が全て作れるので42種類。',
          zh: '对于从 0 到 350 日元每隔 50 日元的各个金额，每次再加 10 日元，最多可加 70 日元。相邻的范围相互重叠，所以从 10 到 420 日元每隔 10 日元的金额都能付出，共 42 种。',
        },
      },
    ],
    summary: {
      ja: '(1) 50円刻みの8基準額に0〜40円を足し、0円を除いて39種類。(2) 10基準額に0・10・20円を足し、0円を除いて29種類。(3) 8基準額に0〜70円を足すと範囲が連なり、0円を除いて42種類です。',
      zh: '(1) 从 8 个间隔 50 日元的基本金额出发，各加 0 到 40 日元，去掉 0 日元，有 39 种。(2) 从 10 个基本金额出发，各加 0、10 或 20 日元，去掉 0 日元，有 29 种。(3) 从 8 个基本金额出发，各加 0 到 70 日元，各段金额连在一起，去掉 0 日元，有 42 种。',
    },
  },
  {
    problemNo: 35,
    title: { ja: '250円になる硬貨の枚数', zh: '合计250日元的硬币枚数组合' },
    estimatedSeconds: 200,
    stem: {
      ja: '10円、50円、100円の硬貨が十分な枚数ある。使わない硬貨があってもよい。',
      zh: '有足够多的 10、50、100 日元硬币。某种硬币可以一枚也不用。',
    },
    subproblems: [
      { ja: 'ちょうど250円になる硬貨の種類別の枚数の組は何通りか。', zh: '恰好支付 250 日元时，各种硬币的枚数组合有多少种？' },
    ],
    decisions: [
      {
        id: 'coin-equation',
        prompt: {
          ja: '10円、50円、100円の硬貨の枚数をx、y、zとする。10円を単位にした式はどれか。',
          zh: '设 10、50、100 日元硬币的枚数分别为 x、y、z。以 10 日元为单位的等式是哪一个？',
        },
        options: ['x＋y＋z＝25', 'x＋5y＋10z＝250', '10x＋50y＋100z＝25', 'x＋5y＋10z＝25'],
        feedback: [
          { ja: '硬貨の価値がすべて等しい扱いです。', zh: '把各种硬币当成价值相同了。' },
          { ja: '右辺も10円で割ります。', zh: '等式右边也要除以 10。' },
          { ja: '左辺も10円で割ります。', zh: '等式左边也要除以 10。' },
          null,
        ],
        skillTag: 'equation-building',
        knowledgeTag: 'payment-combinations',
        explanation: {
          ja: '10x＋50y＋100z＝250を10で割るとx＋5y＋10z＝25。',
          zh: '把 10x＋50y＋100z＝250 的两边同时除以 10，得到 x＋5y＋10z＝25。',
        },
      },
      {
        id: 'hundred-choices',
        prompt: {
          ja: '100円硬貨の枚数としてあり得る値はどれか。',
          zh: '100 日元硬币的枚数有哪些可能？',
        },
        options: ['0・1・2', '1・2', '0・1・2・3', '0・1'],
        feedback: [
          null,
          { ja: '使わない場合も含めます。', zh: '也要包括完全不使用 100 日元硬币的情况。' },
          { ja: '3枚で250円を超えます。', zh: '3 枚就超过 250 日元了。' },
          { ja: '2枚ならまだ250円以下です。', zh: '2 枚还没有超过 250 日元。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'payment-combinations',
        explanation: {
          ja: '100円硬貨の枚数は0・1・2。各場合で50円硬貨の枚数を数える。',
          zh: '100 日元硬币可以用 0、1、2 枚。下面分别数出每种情况下 50 日元硬币可能的枚数。',
        },
      },
      {
        id: 'payment-combinations',
        prompt: {
          ja: '100円硬貨を0・1・2枚とした場合を合わせると、枚数の組は何通りか。',
          zh: '把使用 0、1、2 枚 100 日元硬币的情况合在一起，枚数的组合有多少种？',
        },
        options: ['9', '12', '6', '24'],
        feedback: [
          { ja: '各場合で50円硬貨を0枚使う組も含めます。', zh: '每种情况下都要包括 50 日元硬币用 0 枚的组合。' },
          null,
          { ja: '100円硬貨が0枚の場合だけ。', zh: '这里只数了 100 日元硬币用 0 枚的情况。' },
          { ja: '50円と100円の枚数が決まれば10円の枚数は一意です。', zh: '50 与 100 日元硬币的枚数一旦确定，10 日元硬币的枚数也就唯一确定了。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'payment-combinations',
        explanation: {
          ja: '50円硬貨は順に0〜5、0〜3、0〜1枚。10円硬貨は残りの金額から決まるので、6＋4＋2＝12通り。',
          zh: '50 日元硬币的可用枚数依次为 0 到 5、0 到 3、0 到 1。10 日元硬币的枚数由剩余金额决定，因此有 6＋4＋2＝12 种。',
        },
      },
    ],
    summary: {
      ja: '10円、50円、100円の枚数をx、y、zとするとx＋5y＋10z＝25。z＝0、1、2に対してyはそれぞれ0〜5、0〜3、0〜1を選べる。xは残額で決まるので6＋4＋2＝12通りです。',
      zh: '设 10、50、100 日元硬币的枚数分别为 x、y、z，则 x＋5y＋10z＝25。当 z 为 0、1、2 时，y 分别可取 0 到 5、0 到 3、0 到 1。x 由剩余金额唯一确定，因此共有 6＋4＋2＝12 种。',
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
    sectionTitle: locale === 'ja' ? '数え上げと和・積の法則' : '枚举与加法、乘法原理',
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

export const mathPracticeCountingSumProductStepBSource = buildSource('ja')
export const mathPracticeCountingSumProductStepBSourceZh = buildSource('zh')
