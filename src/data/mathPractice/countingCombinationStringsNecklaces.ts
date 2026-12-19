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
    problemNo: 74,
    title: { ja: '同じ文字と相対的な順序', zh: '重复字母与相对顺序' },
    estimatedSeconds: 215,
    stem: {
      ja: 'YOKOHAMAの8文字をすべて使って一列に並べる。次の場合は、それぞれ何通りか。',
      zh: '用 YOKOHAMA 的全部8个字母排成一列。满足下列各条件的排法有多少种？',
    },
    subproblems: [
      { ja: '(1) 二つのOと二つのAをすべて偶数番目に置く。', zh: '(1) 两个 O 和两个 A 都放在偶数位置。' },
      { ja: '(2) 左からY、K、H、Mの相対順を保つ。4文字は連続しなくてもよい。', zh: '(2) 从左到右保持 Y、K、H、M 的相对顺序。这四个字母可以不相邻。' },
    ],
    decisions: [
      {
        id: 'even-positions',
        prompt: {
          ja: '(1) 偶数番目の位置に入る文字の組はどれか。',
          zh: '(1) 放在偶数位置的字母是哪一组？',
        },
        options: ['Y、K、H、M', 'O、O、A、A', 'O、A、Y、K', 'O、O、H、M'],
        feedback: [
          { ja: 'OとAを偶数番目に置きます。', zh: 'O 和 A 要放在偶数位置。' },
          null,
          { ja: '二つ目のOとAも入ります。', zh: '另一个 O 和另一个 A 也要放在偶数位置。' },
          { ja: 'Aを偶数番目に置きます。', zh: 'A 也要放在偶数位置。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'even-positions',
        explanation: {
          ja: '偶数位置は2・4・6・8。O二つとA二つでちょうど4枠を使う。',
          zh: '偶数位置是第2、第4、第6、第8位。两个 O 和两个 A 正好占满4个位置。',
        },
      },
      {
        id: 'even-positions-total',
        prompt: {
          ja: '(1) 条件を満たす列は何通りか。',
          zh: '(1) 满足条件的字符串有多少种？',
        },
        options: ['576', '24', '6', '144'],
        feedback: [
          { ja: 'O同士・A同士の交換も数えています。', zh: '这个结果还区分了两个 O 互换和两个 A 互换的排列。' },
          { ja: '偶数位置の割当ても選びます。', zh: '还要决定偶数位置上的字母怎样分配。' },
          { ja: '奇数位置の4文字も並べます。', zh: '奇数位置上的4个字母也要排列。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'even-positions',
        explanation: {
          ja: '偶数4枠からOの位置を二つ選び、奇数4枠に他の文字を並べて${}_{4}\\mathrm{C}_{2}$×4！＝144。',
          zh: '从4个偶数位置中选2个放 O，再把剩余四个不同字母排入奇数位置，${}_{4}\\mathrm{C}_{2}$×4！＝144。',
        },
      },
      {
        id: 'relative-slots',
        prompt: {
          ja: '(2) Y、K、H、Mの相対順を保つには、どの位置を選べばよいか。',
          zh: '(2) 要让 Y、K、H、M 保持给定的相对顺序，应当选哪些位置？',
        },
        options: [
          { ja: '8枠から任意の4枠', zh: '从8个位置中任选4个' },
          { ja: '連続する4枠だけ', zh: '只能选连续的4个位置' },
          { ja: '偶数の4枠だけ', zh: '只能选4个偶数位置' },
          { ja: '8枠のうちYの1枠だけ', zh: '从8个位置中只选 Y 的位置' },
        ],
        feedback: [
          null,
          { ja: '連続する必要はありません。', zh: '这四个位置不必连续。' },
          { ja: '(2)には偶数位置の制約がありません。', zh: '第(2)问对位置的奇偶没有限制。' },
          { ja: '4文字すべての枠を決めます。', zh: '要确定四个字母各自的位置。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'relative-order',
        explanation: {
          ja: '選んだ四つの枠を左から順に見て、指定の順序を守って文字を入れる。',
          zh: '从左到右查看选好的四个位置，按指定顺序填入字母。',
        },
      },
      {
        id: 'relative-order-total',
        prompt: {
          ja: '(2) 条件を満たす列は何通りか。',
          zh: '(2) 满足条件的字符串有多少种？',
        },
        options: ['30', '70', '420', '10080'],
        feedback: [
          { ja: '四つの文字を連続と考えています。', zh: '这个结果把四个指定字母看成必须连续。' },
          { ja: '残った枠へのOとAの配置も数えます。', zh: '还要考虑剩余位置上 O 和 A 的摆放方式。' },
          null,
          { ja: 'Y、K、H、Mの順が指定されています。', zh: 'Y、K、H、M 的顺序已经指定。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'relative-order',
        explanation: {
          ja: '4枠の選択は${}_{8}\\mathrm{C}_{4}$、残り4枠のOとAの置き方は${}_{4}\\mathrm{C}_{2}$。70×6＝420。',
          zh: '4个位置有${}_{8}\\mathrm{C}_{4}$种选法，其余4个位置放 O 和 A 有${}_{4}\\mathrm{C}_{2}$种排法。70×6＝420。',
        },
      },
    ],
    summary: {
      ja: '(1) 偶数4枠からOの位置を選ぶ${}_{4}\\mathrm{C}_{2}$通りと、奇数4枠に異なる4文字を置く4！通りを掛けて144通り。(2) Y、K、H、Mの4枠を${}_{8}\\mathrm{C}_{4}$通りから選び、残りにOとAを${}_{4}\\mathrm{C}_{2}$通りに置いて420通り。',
      zh: '(1) 从4个偶数位置中选两个放 O，有${}_{4}\\mathrm{C}_{2}$种。将其余4个不同的字母排入奇数位置，有4！种。相乘得144种。(2) 选出 Y、K、H、M 的4个位置有${}_{8}\\mathrm{C}_{4}$种，在其余位置摆放 O 和 A 有${}_{4}\\mathrm{C}_{2}$种。共420种。',
    },
  },
  {
    problemNo: 75,
    title: { ja: '大小関係を満たす4桁の自然数', zh: '满足大小关系的四位自然数' },
    estimatedSeconds: 200,
    stem: {
      ja: '4桁の自然数の千・百・十・一の位の数字を、それぞれa、b、c、dとする。次の条件を満たす自然数は、それぞれ何個あるか。',
      zh: '将一个四位自然数的千位、百位、十位和个位数字分别记为 a、b、c、d。满足下列各条件的自然数有多少个？',
    },
    subproblems: [
      { ja: '(1) a＞b＞c＞d。', zh: '(1) a＞b＞c＞d。' },
      { ja: '(2) a≧b＞c＞d。', zh: '(2) a≧b＞c＞d。' },
    ],
    decisions: [
      {
        id: 'strict-order',
        prompt: {
          ja: '(1) 異なる4数字を選ぶと、条件を満たす並びは何通り決まるか。',
          zh: '(1) 选定4个不同的数字后，有多少种排列满足条件？',
        },
        options: ['24', '4', '0', '1'],
        feedback: [
          { ja: '全順列です。', zh: '24是4个数字的全部排列数。' },
          { ja: '千の位に最大の数字を置きます。', zh: '千位必须放最大的数字。' },
          { ja: '大きい順に並べれば条件を満たします。', zh: '从大到小排列便可满足条件。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'descending-digits',
        explanation: {
          ja: '4数字を大きい順に並べる一通り。先頭は最大の数字で0にはならない。',
          zh: '4个数字从大到小只可排成一种。首位是最大的数字，不会是0。',
        },
      },
      {
        id: 'strict-total',
        prompt: {
          ja: '(1) a＞b＞c＞d を満たす4桁の自然数は何個か。',
          zh: '(1) 满足 a＞b＞c＞d 的四位自然数有多少个？',
        },
        options: ['5040', '210', '126', '120'],
        feedback: [
          { ja: '任意の順で並べた場合も含みます。', zh: '这个结果也计入了任意顺序的排列。' },
          null,
          { ja: '一の位に0を使えるので0も候補です。', zh: '个位可以是0，所以0也是候选数字。' },
          { ja: '異なる4数字を選びます。', zh: '要选4个不同的数字。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'descending-digits',
        explanation: {
          ja: '0〜9から4数字を選び、${}_{10}\\mathrm{C}_{4}$＝210個。',
          zh: '从0至9选4个不同的数字，${}_{10}\\mathrm{C}_{4}$＝210个。',
        },
      },
      {
        id: 'equality-case',
        prompt: {
          ja: '(2) (1)の条件に追加される場合はどれか。',
          zh: '(2) 与第(1)问相比，新增哪种情况？',
        },
        options: ['a＝b＞c＞d', 'a＞b＝c＞d', 'a＞b＞c＝d', 'a＝b＝c＞d'],
        feedback: [
          null,
          { ja: 'b＞cなので等しくできません。', zh: '题目要求 b＞c，两者不能相等。' },
          { ja: 'c＞dなので等しくできません。', zh: '题目要求 c＞d，两者不能相等。' },
          { ja: 'b＞cを満たしません。', zh: '这个选项不满足 b＞c。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'equality-case',
        explanation: {
          ja: '等号を使えるのはaとbの間だけ。先頭に置く最大の数字を続けてもう一度使う。',
          zh: '只有a和b之间允许取等号。把最大的数字连续放在前两位。',
        },
      },
      {
        id: 'weak-total',
        prompt: {
          ja: '(2) a≧b＞c＞d を満たす4桁の自然数は何個か。',
          zh: '(2) 满足 a≧b＞c＞d 的四位自然数有多少个？',
        },
        options: ['210', '120', '330', '570'],
        feedback: [
          { ja: 'a＝bの場合を数えていません。', zh: '这个结果没有计入 a＝b 的情况。' },
          { ja: 'a＞bの場合を数えていません。', zh: '这个结果没有计入 a＞b 的情况。' },
          null,
          { ja: 'b＝cやc＝dになる場合を含めません。', zh: 'b＝c 或 c＝d 的情况不符合条件。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'equality-case',
        explanation: {
          ja: 'a＞bは210個。a＝bは${}_{10}\\mathrm{C}_{3}$＝120個。重ならないので330個。',
          zh: 'a＞b 时有210个。a＝b 时有${}_{10}\\mathrm{C}_{3}$＝120个。两种情况不重叠，所以共330个。',
        },
      },
    ],
    summary: {
      ja: '(1) 0〜9から異なる4数字を選び降順に並べると、${}_{10}\\mathrm{C}_{4}$＝210個。(2) a＞bの210個に、a＝bの場合の${}_{10}\\mathrm{C}_{3}$＝120個を足す。全部で330個。',
      zh: '(1) 从0至9中选4个不同的数字，从大到小排列，共${}_{10}\\mathrm{C}_{4}$＝210个。(2) a＞b时有210个，a＝b时有${}_{10}\\mathrm{C}_{3}$＝120个。相加得330个。',
    },
  },
  {
    problemNo: 76,
    title: { ja: '文字の組合せと順列を別々に数える', zh: '分别数出字母的组合与排列' },
    estimatedSeconds: 380,
    stem: {
      ja: 'DEFENSEの7文字から4文字を取り出す。次の場合の、選ぶ順を区別しない組合せの数と、異なる文字列の数を求めよ。',
      zh: '从 DEFENSE 的7个字母中选出4个。分别求下列各情况中，不区分选取顺序的字母组合数和不同的字符串数。',
    },
    subproblems: [
      { ja: '(1) Eを3個含む。', zh: '(1) 含3个 E。' },
      { ja: '(2) Eを2個だけ含む。', zh: '(2) 恰好含2个 E。' },
      { ja: '(3) 4文字がすべて異なる。', zh: '(3) 四个字母互不相同。' },
      { ja: '(4) (1)〜(3)のすべての場合を合わせる。', zh: '(4) 合并第(1)至(3)问的所有情况。' },
    ],
    decisions: [
      {
        id: 'three-e-sets',
        prompt: {
          ja: '(1) Eを3個含む組合せは何通りか。',
          zh: '(1) 含3个 E 的字母组合有多少种？',
        },
        options: ['3', '4', '7', '1'],
        feedback: [
          { ja: 'Eの個数です。', zh: '3是 E 的个数。' },
          null,
          { ja: 'Eを3個取ったあとに残る選択を数えます。', zh: '先取出3个 E，再数其余的选法。' },
          { ja: 'E以外の字を4種類から選びます。', zh: '需要从 E 以外的4种字母中选择。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'letter-combinations',
        explanation: {
          ja: '残る1文字をD、F、N、Sから選ぶ。4組。',
          zh: '余下一个字母可从 D、F、N、S 中选取，所以有4种组合。',
        },
      },
      {
        id: 'three-e-orders',
        prompt: {
          ja: '(1) Eを3個含む順列は何通りか。',
          zh: '(1) 含3个 E 的字符串有多少种？',
        },
        options: ['4', '24', '96', '16'],
        feedback: [
          { ja: '選べる4組と、各組の4通りの並べ方の両方を数えます。', zh: '要同时计入4种字母组合和每组的4种排列。' },
          { ja: 'E以外の4文字すべてを並べる数です。', zh: '这是排列 E 以外全部4种字母的数量。' },
          { ja: 'E3個を異なる文字として並べています。', zh: '这个结果把3个 E 当成不同的字母排列。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'letter-permutations',
        explanation: {
          ja: 'E以外の文字を置く位置が各組4通り。4×4＝16列。',
          zh: '每组中，E 以外的字母有4个位置可放。4×4＝16种字符串。',
        },
      },
      {
        id: 'two-e-sets',
        prompt: {
          ja: '(2) Eを2個だけ含む組合せは何通りか。',
          zh: '(2) 恰好含2个 E 的字母组合有多少种？',
        },
        options: ['6', '12', '4', '15'],
        feedback: [
          null,
          { ja: 'E以外の2文字を選ぶ順を区別しています。', zh: '这个结果区分了 E 以外两种字母的选取次序。' },
          { ja: 'E以外から2文字を選びます。', zh: '要从 E 以外选两个字母。' },
          { ja: 'E以外に選べる文字は4種類です。', zh: 'E 以外可选的字母有4种。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'letter-combinations',
        explanation: {
          ja: 'D、F、N、Sから順序なしで2文字を選び、${}_{4}\\mathrm{C}_{2}$＝6組。',
          zh: '从 D、F、N、S 中不计顺序地选2种，${}_{4}\\mathrm{C}_{2}$＝6种组合。',
        },
      },
      {
        id: 'two-e-orders',
        prompt: {
          ja: '(2) Eを2個だけ含む順列は何通りか。',
          zh: '(2) 恰好含2个 E 的字符串有多少种？',
        },
        options: ['144', '12', '72', '36'],
        feedback: [
          { ja: '二つのEの交換を別にしています。', zh: '这个结果把两个 E 互换后的排列也算作另一种。' },
          { ja: '選んだ文字1組の順列です。', zh: '这是已选定一组字母之后的排列数。' },
          null,
          { ja: 'E二つの交換による重複が2通りずつです。4で割りません。', zh: '交换两个 E 会使同一个字符串被计数2次，因此不用除以4。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'letter-permutations',
        explanation: {
          ja: '各組の順列が4！/2！＝12。6×12＝72列。',
          zh: '每组有4！/2！＝12种排列。6×12＝72种字符串。',
        },
      },
      {
        id: 'distinct-sets',
        prompt: {
          ja: '(3) 4文字がすべて異なる組合せは何通りか。',
          zh: '(3) 4个字母互不相同的组合有多少种？',
        },
        options: ['4', '5', '24', '10'],
        feedback: [
          { ja: 'D、E、F、N、Sの5種類から4種を選びます。', zh: '应从 D、E、F、N、S 这5种字母中选4种。' },
          null,
          { ja: '1組を並べる順序数です。', zh: '24是已选定一组之后的排列数。' },
          { ja: '選ぶ文字は2種類ではなく4種類です。', zh: '要选4种字母。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'letter-combinations',
        explanation: {
          ja: '${}_{5}\\mathrm{C}_{4}$＝5組。',
          zh: '${}_{5}\\mathrm{C}_{4}$＝5种组合。',
        },
      },
      {
        id: 'distinct-orders',
        prompt: {
          ja: '(3) 4文字がすべて異なる順列は何通りか。',
          zh: '(3) 4个字母互不相同的字符串有多少种？',
        },
        options: ['5', '24', '60', '120'],
        feedback: [
          { ja: '組合せだけです。', zh: '这个结果只数了字母组合。' },
          { ja: '1組の中だけです。', zh: '这个结果只数了一组字母内的排列。' },
          { ja: '選んだ4文字がすべて異なり、同じ文字の交換を除く必要がありません。', zh: '所选的四个字母互不相同，不需要把相同字母互换所得的排列合并。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'letter-permutations',
        explanation: {
          ja: '5組ごとに4！通り。5×24＝120列。',
          zh: '5种字母组合各有4！种排列。5×24＝120种字符串。',
        },
      },
      {
        id: 'all-letter-sets',
        prompt: {
          ja: '(4) すべての場合の組合せは何通りか。',
          zh: '(4) 所有情况下的字母组合一共有多少种？',
        },
        options: ['15', '11', '10', '25'],
        feedback: [
          null,
          { ja: 'Eが3個の場合も含めます。', zh: '还要计入有3个 E 的情况。' },
          { ja: '4文字すべて異なる場合も含めます。', zh: '还要计入4个字母互不相同的情况。' },
          { ja: '重ならない3分類の組合せを足します。', zh: '将三类互不重叠的组合数相加。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'letter-combinations',
        explanation: {
          ja: 'E3個、E2個、4文字すべて異なる場合で4＋6＋5＝15組。',
          zh: '分为有3个 E、有2个 E、四个字母互不相同三类。4＋6＋5＝15种组合。',
        },
      },
      {
        id: 'all-letter-orders',
        prompt: {
          ja: '(4) すべての場合の順列は何通りか。',
          zh: '(4) 所有情况下的字符串一共有多少种？',
        },
        options: ['15', '192', '208', '360'],
        feedback: [
          { ja: '組合せの合計です。', zh: '这是字母组合的总数。' },
          { ja: 'Eを3個含む場合が抜けています。', zh: '漏掉了含3个 E 的情况。' },
          null,
          { ja: '同じ文字の交換で変わらない列もあります。', zh: '有些排列在交换相同字母后不会改变字符串。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'letter-permutations',
        explanation: {
          ja: '16＋72＋120＝208列。',
          zh: '16＋72＋120＝208种字符串。',
        },
      },
    ],
    summary: {
      ja: 'E3個は4組・16列、E2個は6組・72列、4文字がすべて異なる場合は5組・120列。三つの場合を合わせると組合せは15通り、順列は208通り。',
      zh: '含3个 E 时有4种组合、16种字符串；恰好含2个 E 时有6种组合、72种字符串；四个字母互不相同时有5种组合、120种字符串。合并后有15种组合、208种字符串。',
    },
  },
  {
    problemNo: 77,
    title: { ja: '発展｜裏返しても変わらない首飾り', zh: '拓展｜翻面后保持不变的项链' },
    estimatedSeconds: 375,
    stem: {
      ja: '白玉1個、赤玉4個、青玉6個をすべて使って環状の首飾りを作る。回転と裏返しで一致する首飾りは同じとし、同色の玉は区別しない。',
      zh: '用1颗白珠、4颗红珠和6颗蓝珠全部串成环形项链。旋转或翻面后能重合的项链算作同一种，相同颜色的珠子不加区分。',
    },
    subproblems: [
      { ja: '(1) 首飾りの作り方は全部で何通りか。', zh: '(1) 一共可以做出多少种项链？' },
      { ja: '(2) どの赤玉どうしも隣り合わない作り方は何通りか。', zh: '(2) 红珠互不相邻的项链有多少种？' },
    ],
    decisions: [
      {
        id: 'oriented-necklaces',
        prompt: {
          ja: '(1) 白玉から時計回りに1〜10の番号を付けます。赤玉を置く4か所の選び方は何通りですか。',
          zh: '(1) 从白珠起按顺时针方向编号1至10。选出4个位置放红珠，有多少种选法？',
        },
        options: ['210', '420', '105', '10'],
        feedback: [
          null,
          { ja: '時計回りに読んだ一列を、読み方を変えて二度数えています。', zh: '这个结果用不同的读取方向把同一个顺时针排列数了两次。' },
          { ja: '裏返した重複を先にまとめようとしています。', zh: '这个结果提前合并了翻面后相同的排列。' },
          { ja: '一つの赤玉の位置だけでなく、赤玉4個の位置を選びます。', zh: '要选出4颗红珠的位置。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'necklace-orientation',
        explanation: {
          ja: '白玉以外の10位置から赤の4位置を選べば、残りは青。${}_{10}\\mathrm{C}_{4}$＝210。',
          zh: '从白珠以外的10个位置中选4个放红珠，其余放蓝珠。${}_{10}\\mathrm{C}_{4}$＝210。',
        },
      },
      {
        id: 'paired-necklaces',
        prompt: {
          ja: '(1) 裏返す前後で同じ列になるのは何通りか。',
          zh: '(1) 翻面前后保持相同排列的情况有多少种？',
        },
        options: ['5', '20', '10', '210'],
        feedback: [
          { ja: '赤を置く位置を2対選びます。', zh: '要选两对放红珠的位置。' },
          { ja: '対を選ぶ順序も区別しています。', zh: '这个结果区分了选取两对位置的顺序。' },
          null,
          { ja: '非対称な配置を含めています。', zh: '这个结果也包含不对称的排列。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'reflection-fixed',
        explanation: {
          ja: '裏返すと1と10、2と9、3と8、4と7、5と6が入れ替わる。同じ配置に戻るには、各対を同じ色にする。赤4個は2対を占めるため${}_{5}\\mathrm{C}_{2}$＝10通り。',
          zh: '白珠所在对称轴的两侧有5对位置。4颗红珠占两对，所以有${}_{5}\\mathrm{C}_{2}$＝10种。',
        },
      },
      {
        id: 'all-necklaces',
        prompt: {
          ja: '(1) 首飾りは何通りか。',
          zh: '(1) 一共可以做出多少种项链？',
        },
        options: ['105', '110', '100', '210'],
        feedback: [
          { ja: '裏返して変わらない配置まで半分にしています。', zh: '这个结果把翻面后不变的排列也减半了。' },
          null,
          { ja: '対称な配置も加えます。', zh: '还要加上对称的排列。' },
          { ja: '裏返しを区別しています。', zh: '这个结果区分了翻面后相同的排列。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'reflection-orbits',
        explanation: {
          ja: '対称な10列はそのまま。残る200列は二つずつ組になり、10＋200÷2＝110。',
          zh: '对称的10种排列各算一次。其余200种两两配对，得到10＋200÷2＝110种。',
        },
      },
      {
        id: 'red-gaps',
        prompt: {
          ja: '(2) 白玉1個と青玉6個を先に輪に並べたとき、赤玉を置く隙間は何か所か。',
          zh: '(2) 先把1颗白珠与6颗蓝珠排成一圈，可以放红珠的空隙有几处？',
        },
        options: ['6', '8', '11', '7'],
        feedback: [
          { ja: '輪を一周して白玉の左右の隙間を確認します。', zh: '顺着圆圈数一周，别漏掉白珠两边的空隙。' },
          { ja: '列にした両端を別に数えています。', zh: '把珠子排成一列后又把两端分开计算了。' },
          { ja: 'まだ赤玉を並べる前です。', zh: '这一步还没有排红珠。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'necklace-gaps',
        explanation: {
          ja: '白と青を合わせた7玉の間に7か所。赤玉が隣り合わないよう各隙間に高々1個入れる。',
          zh: '白珠和蓝珠共7颗，相邻珠子之间共有7处空隙。为避免红珠相邻，每处至多放一颗红珠。',
        },
      },
      {
        id: 'gap-oriented',
        prompt: {
          ja: '(2) 裏返しの重複をまとめる前の配置は何通りか。',
          zh: '(2) 合并翻面后相同的排列之前，有多少种摆法？',
        },
        options: ['35', '840', '210', '7'],
        feedback: [
          null,
          { ja: '同色の赤玉4個を違う玉として並べています。', zh: '这个结果把相同颜色的4颗红珠当成不同的珠子来排列。' },
          { ja: '赤玉が隣り合う配置も含めています。', zh: '这个结果也包含了红珠相邻的排列。' },
          { ja: '7隙間から4か所を選びます。', zh: '要从7处空隙中选4处。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'necklace-gaps',
        explanation: {
          ja: '七つの隙間から4か所を選び、${}_{7}\\mathrm{C}_{4}$＝35。',
          zh: '从7处空隙中选4处，${}_{7}\\mathrm{C}_{4}$＝35。',
        },
      },
      {
        id: 'center-gap',
        prompt: {
          ja: '(2) 裏返しても一致する配置を作るとき、白玉の反対側にある、裏返しても位置が変わらない隙間に赤玉を置けるか。',
          zh: '(2) 要使排列翻面后不变，白珠对面、翻面后位置不变的空隙可以放红珠吗？',
        },
        options: [
          { ja: '必ず置きます', zh: '必须放' },
          { ja: '置いても置かなくてもかまいません', zh: '放或不放都可以' },
          { ja: '置けません', zh: '不能放' },
          { ja: '二つ置けます', zh: '可以放两颗' },
        ],
        feedback: [
          { ja: '残りの隙間は対なので赤を2個ずつ使います。', zh: '其余空隙都是成对的，每选一对就要放两颗红珠。' },
          { ja: '赤玉の総数4の偶奇を確認します。', zh: '检查红珠总数4的奇偶性。' },
          null,
          { ja: '各隙間に高々1個です。', zh: '每处空隙至多放一颗。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'fixed-gap-parity',
        explanation: {
          ja: '固定の隙間に1個置くと、残る赤3個は対にできない。固定の隙間には置けない。',
          zh: '固定空隙如果放一颗，余下3颗红珠无法成对。固定空隙不能放红珠。',
        },
      },
      {
        id: 'gap-symmetric',
        prompt: {
          ja: '(2) 裏返す前後で同じになる配置は何通りか。',
          zh: '(2) 翻面前后相同的排列有多少种？',
        },
        options: ['6', '3', '10', '0'],
        feedback: [
          { ja: '三つの対から二つを選ぶ順を区別しています。', zh: '这个结果区分了从三对中选择两对的先后顺序。' },
          null,
          { ja: '白・青の輪にある対の個数を確認します。', zh: '检查白珠和蓝珠围成的圆圈中有几对空隙。' },
          { ja: '固定の隙間を使わず対を二つ選べます。', zh: '不使用固定空隙也可以选出两对空隙。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'reflection-fixed',
        explanation: {
          ja: '反転で交換する隙間は3対。赤4個分として2対を選び、${}_{3}\\mathrm{C}_{2}$＝3通り。',
          zh: '翻面时对调的空隙有三对。要放4颗红珠，选其中两对，有${}_{3}\\mathrm{C}_{2}$＝3种。',
        },
      },
      {
        id: 'gap-necklace-total',
        prompt: {
          ja: '(2) 赤玉どうしが隣り合わない首飾りは何通りか。',
          zh: '(2) 红珠互不相邻的项链有多少种？',
        },
        options: ['16', '35', '38', '19'],
        feedback: [
          { ja: '非対称な配置を二つずつ組にした数だけです。', zh: '这是只把不对称的排列两两配对所得的数量。' },
          { ja: '裏返しを区別しています。', zh: '这个结果仍区分翻面后相同的排列。' },
          { ja: '非対称な配置をまとめます。', zh: '不对称的排列要两两合并。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'reflection-orbits',
        explanation: {
          ja: '対称な3列と、残り32列を二つずつ組にした16通りを足して19通り。',
          zh: '有3种对称排列，其余32种两两配对得到16种。相加共19种。',
        },
      },
    ],
    summary: {
      ja: '(1) 白玉を固定すると向き付き配置は210通り。反転で変わらない10通りを一つずつ数え、残り200通りは二つずつまとめて110通り。(2) 7隙間から4か所を選ぶと35通り。反転で変わらない3通りを一つずつ数え、残り32通りを二つずつまとめて19通り。',
      zh: '(1) 固定白珠后，区分读取方向时有210种排列。翻面后不变的10种各计一次，其余200种两两合并，共110种。(2) 从7处空隙选4处有35种排列。翻面不变的3种各计一次，其余32种两两合并，共19种。',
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
    sectionTitle: locale === 'ja' ? '組合せと同じものを含む順列' : '组合与含相同元素的排列',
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

export const mathPracticeCountingCombinationStringsNecklacesSource = buildSource('ja')
export const mathPracticeCountingCombinationStringsNecklacesSourceZh = buildSource('zh')
