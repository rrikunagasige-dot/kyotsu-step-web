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
    problemNo: 70,
    title: { ja: '八角形と辺を共有する三角形', zh: '与八边形共用边的三角形' },
    estimatedSeconds: 235,
    stem: {
      ja: '円に内接する八角形の頂点を3個結んで三角形を作る。次の三角形は、それぞれ何個あるか。',
      zh: '在一个圆内接八边形中，连接它的3个顶点构成三角形。下列三角形各有多少个？',
    },
    subproblems: [
      { ja: '(1) 八角形と辺をちょうど1本共有する三角形。', zh: '(1) 恰好与八边形共用一条边的三角形。' },
      { ja: '(2) 八角形と辺を共有しない三角形。', zh: '(2) 不与八边形共用边的三角形。' },
    ],
    decisions: [
      {
        id: 'one-edge-third',
        prompt: {
          ja: '(1) 共有する辺を1本決めた。第三頂点として使えるのは何個か。',
          zh: '(1) 已确定一条共用边。有几个顶点可以作为三角形的第三个顶点？',
        },
        options: ['6', '4', '2', '8'],
        feedback: [
          { ja: 'その辺の両隣の頂点も含めています。', zh: '这个结果还计入了与共用边两端各自相邻的外侧顶点。' },
          null,
          { ja: '除く両隣だけを数えています。', zh: '这个结果只数了应该排除的两个外侧顶点。' },
          { ja: '既に使った両端も含めています。', zh: '这个结果连共用边的两个端点也算进去了。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'shared-edge',
        explanation: {
          ja: '8頂点から、選んだ辺の両端とそのすぐ外側の両隣を除く。第三頂点は4個。',
          zh: '从8个顶点中去掉所选边的两个端点和紧邻这条边的两个外侧顶点。还剩4个顶点可选。',
        },
      },
      {
        id: 'one-edge-total',
        prompt: {
          ja: '(1) 辺をちょうど1本共有する三角形は何個か。',
          zh: '(1) 恰好共用一条边的三角形有多少个？',
        },
        options: ['64', '48', '16', '32'],
        feedback: [
          { ja: '一つの辺あたりの第三頂点が8個ではありません。', zh: '对每条共用边来说，可选的第三个顶点不到8个。' },
          { ja: '2辺を共有する三角形をそれぞれの辺から数えています。', zh: '这个结果对共用两条边的三角形按两条边分别计数。' },
          { ja: '共有する辺を8辺から選びます。', zh: '共用边应当从全部8条边中选择。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'shared-edge',
        explanation: {
          ja: '共有する辺8通り、第三頂点4通り。共有する辺は一意なので32個。',
          zh: '共用边有8种选法，第三个顶点有4种选法。每个三角形只有一条共用边，因此有32个。',
        },
      },
      {
        id: 'shared-edge-types',
        prompt: {
          ja: '(2) 辺を共有しない三角形を数えるために、全体から除く三角形はどれか。',
          zh: '(2) 要数不共用边的三角形，应从全部三角形中去掉哪一类？',
        },
        options: [
          { ja: '辺を1本だけか2本共有する三角形', zh: '恰好共用一条边或共用两条边的三角形' },
          { ja: '辺を1本だけ共有する三角形', zh: '只去掉共用一条边的三角形' },
          { ja: '辺を2本共有する三角形だけ', zh: '只去掉共用两条边的三角形' },
          { ja: '八角形と辺を共有しない三角形', zh: '不与八边形共用边的三角形' },
        ],
        feedback: [
          null,
          { ja: '2辺を共有する場合も除きます。', zh: '还要去掉共用两条边的情况。' },
          { ja: '1辺だけ共有する場合も除きます。', zh: '还要去掉只共用一条边的情况。' },
          { ja: '求めたい三角形を除いています。', zh: '这个选项去掉了本题要数的三角形。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'complement-choice',
        explanation: {
          ja: '共有する場合は1辺と2辺の二種類。連続する3頂点を選ぶと2辺を共有する。',
          zh: '有共用边时，可能共用一条，也可能共用两条。选取连续的3个顶点时会共用两条边。',
        },
      },
      {
        id: 'two-shared-edges',
        prompt: {
          ja: '(2) 辺を2本共有する三角形は何個か。',
          zh: '(2) 共用两条边的三角形有多少个？',
        },
        options: ['16', '4', '8', '32'],
        feedback: [
          { ja: '連続3頂点を逆向きでも数えています。', zh: '这个结果又按相反方向数了一次相同的三个连续顶点。' },
          { ja: '中央の頂点を8個から選びます。', zh: '中间的顶点可从8个顶点中选。' },
          null,
          { ja: '中央が決まれば両隣は決まります。', zh: '选定中间的顶点后，两旁的顶点也就确定了。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'shared-edge',
        explanation: {
          ja: '連続する3頂点の真ん中はどの頂点でもよい。8個。',
          zh: '任何一个顶点都可作为三个连续顶点中的中间顶点。有8个三角形。',
        },
      },
      {
        id: 'no-shared-edges',
        prompt: {
          ja: '(2) 八角形と辺を共有しない三角形は何個か。',
          zh: '(2) 不与八边形共用边的三角形有多少个？',
        },
        options: ['24', '16', '48', '56'],
        feedback: [
          { ja: '2辺を共有する場合も除きます。', zh: '还要去掉共用两条边的三角形。' },
          null,
          { ja: '1辺だけ共有する場合も除きます。', zh: '还要去掉只共用一条边的三角形。' },
          { ja: '全ての三角形です。', zh: '这是所有三角形的个数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'complement-choice',
        explanation: {
          ja: '全${}_{8}\\mathrm{C}_{3}$＝56から、1辺を共有する32と2辺を共有する8を除いて16個。',
          zh: '共有${}_{8}\\mathrm{C}_{3}$＝56个三角形。去掉共用一条边的32个和共用两条边的8个，剩16个。',
        },
      },
    ],
    summary: {
      ja: '(1) 共有する辺8通りと第三頂点4通りを組み合わせ、8×4＝32個。(2) 全${}_{8}\\mathrm{C}_{3}$＝56個から、1辺だけ共有する32個と連続3頂点で2辺を共有する8個を除き、16個。',
      zh: '(1) 共用边有8种选法，第三个顶点有4种选法，8×4＝32个。(2) 从全部${}_{8}\\mathrm{C}_{3}$＝56个中，去掉只共用一条边的32个和由连续3个顶点构成、共用两条边的8个，剩16个。',
    },
  },
  {
    problemNo: 71,
    title: { ja: '奇数・偶数の3個の組', zh: '由三个奇数或偶数组成的组合' },
    estimatedSeconds: 240,
    stem: {
      ja: '1〜20の整数から異なる3個を選んで組を作る。次の場合は、それぞれ何組あるか。',
      zh: '从1至20的整数中选出3个不同的数。满足下列各条件的组合分别有多少组？',
    },
    subproblems: [
      { ja: '(1) 奇数だけを含む。', zh: '(1) 只含奇数。' },
      { ja: '(2) 奇数と偶数の両方を含む。', zh: '(2) 同时含有奇数和偶数。' },
      { ja: '(3) 3個の和が奇数。', zh: '(3) 三个数的和为奇数。' },
    ],
    decisions: [
      {
        id: 'odd-only',
        prompt: {
          ja: '(1) 奇数だけの組は何組か。',
          zh: '(1) 三个数都是奇数的组合有多少组？',
        },
        options: ['720', '1140', '120', '45'],
        feedback: [
          { ja: '選び順も区別しています。', zh: '这个结果区分了选取顺序。' },
          { ja: '奇数・偶数の区別なしで選んだ数です。', zh: '这个结果没有限制所选数字的奇偶。' },
          null,
          { ja: '奇数を3個選びます。', zh: '要选出3个奇数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'odd-choices',
        explanation: {
          ja: '奇数は10個。${}_{10}\\mathrm{C}_{3}$＝120。',
          zh: '共有10个奇数。${}_{10}\\mathrm{C}_{3}$＝120。',
        },
      },
      {
        id: 'mixed-complement',
        prompt: {
          ja: '(2) 奇数と偶数の両方を含む組を全組から除くと、何が残るか。',
          zh: '(2) 从所有组合中去掉同时含奇数和偶数的组合，剩下什么？',
        },
        options: [
          { ja: '奇数だけと偶数だけ', zh: '全是奇数的组合和全是偶数的组合' },
          { ja: '奇数だけ', zh: '只有全是奇数的组合' },
          { ja: '偶数だけ', zh: '只有全是偶数的组合' },
          { ja: '奇数が一つだけ', zh: '只有含一个奇数的组合' },
        ],
        feedback: [
          null,
          { ja: '偶数だけの場合も残ります。', zh: '全是偶数的组合也会留下。' },
          { ja: '奇数だけの場合も残ります。', zh: '全是奇数的组合也会留下。' },
          { ja: '奇数と偶数の両方を含んでいます。', zh: '含一个奇数的组合也含偶数。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'parity-complement',
        explanation: {
          ja: '三つとも奇数、または三つとも偶数の組だけが残る。',
          zh: '只剩三个数全是奇数或三个数全是偶数的组合。',
        },
      },
      {
        id: 'mixed-total',
        prompt: {
          ja: '(2) 奇数と偶数の両方を含む組は何組か。',
          zh: '(2) 同时包含奇数和偶数的组合有多少组？',
        },
        options: ['1020', '240', '450', '900'],
        feedback: [
          { ja: '片方の種類だけの組を一方しか除いていません。', zh: '这个结果只排除了全奇数、全偶数两类中的一类。' },
          { ja: '両方を含まない方の数です。', zh: '这是不同时含有这两类数的组合数。' },
          { ja: '奇数1個の場合と奇数2個の場合の両方を数えます。', zh: '奇数只有1个和奇数有2个的情况都要数。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'parity-complement',
        explanation: {
          ja: '${}_{20}\\mathrm{C}_{3}$から奇数だけの120と偶数だけの120を引き、900組。',
          zh: '从${}_{20}\\mathrm{C}_{3}$中减去全是奇数的120组和全是偶数的120组，得到900组。',
        },
      },
      {
        id: 'odd-sum-types',
        prompt: {
          ja: '(3) 和が奇数になる場合、奇数はいくつ含まれるか。',
          zh: '(3) 三个数的和为奇数时，组合中含有几个奇数？',
        },
        options: [
          { ja: '0個か2個', zh: '0个或2个' },
          { ja: '1個か3個', zh: '1个或3个' },
          { ja: '1個だけ', zh: '只有1个' },
          { ja: '3個だけ', zh: '只有3个' },
        ],
        feedback: [
          { ja: '和が偶数になります。', zh: '含0个或2个奇数时，和是偶数。' },
          null,
          { ja: '奇数3個の和も奇数です。', zh: '3个奇数的和也是奇数。' },
          { ja: '偶数2個と奇数1個でも和は奇数です。', zh: '两个偶数与一个奇数相加，和也是奇数。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'odd-sum',
        explanation: {
          ja: '奇数を1個または3個含む場合。',
          zh: '组合中有1个奇数或3个奇数。',
        },
      },
      {
        id: 'odd-sum-total',
        prompt: {
          ja: '(3) 3個の和が奇数となる組は何組か。',
          zh: '(3) 三个数的和是奇数的组合有多少组？',
        },
        options: ['570', '450', '120', '900'],
        feedback: [
          null,
          { ja: '奇数3個の場合も数えます。', zh: '三个数全是奇数时也要计入。' },
          { ja: '奇数1個の場合も数えます。', zh: '恰好有一个奇数的情况也要计入。' },
          { ja: '奇数と偶数を両方含むことで和の奇偶は決まりません。', zh: '只知道同时有奇数和偶数，还不能确定和的奇偶。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'odd-sum',
        explanation: {
          ja: '奇数1個は${}_{10}\\mathrm{C}_{1}$×${}_{10}\\mathrm{C}_{2}$＝450。奇数3個は120。計570。',
          zh: '恰好有1个奇数的组合有${}_{10}\\mathrm{C}_{1}$×${}_{10}\\mathrm{C}_{2}$＝450组，三个数全是奇数的有120组。共570组。',
        },
      },
    ],
    summary: {
      ja: '奇数と偶数は各10個。(1) 奇数だけなら${}_{10}\\mathrm{C}_{3}$＝120組。(2) 全${}_{20}\\mathrm{C}_{3}$から全部奇数と全部偶数を各120組除き、900組。(3) 奇数1個が450組、奇数3個が120組で、570組。',
      zh: '奇数和偶数各有10个。(1) 只含奇数的有${}_{10}\\mathrm{C}_{3}$＝120组。(2) 从全部${}_{20}\\mathrm{C}_{3}$中分别减去全是奇数的120组和全是偶数的120组，得900组。(3) 有1个奇数的有450组，有3个奇数的有120组，共570组。',
    },
  },
  {
    problemNo: 72,
    title: { ja: '部屋名と人数で組を区別する', zh: '按房间名称和人数区分小组' },
    estimatedSeconds: 440,
    stem: {
      ja: '異なる12人を次のように分ける。部屋以外に組の名前はない。分け方は、それぞれ何通りか。',
      zh: '将12个不同的人按下列条件分配。只有房间有名称，普通小组没有名称。每种情况下有多少种分法？',
    },
    subproblems: [
      { ja: '(1) 7人と5人の2組に分ける。', zh: '(1) 分成7人和5人的两组。' },
      { ja: '(2) 6人・4人・2人の3組に分ける。', zh: '(2) 分成6人、4人、2人的三组。' },
      { ja: '(3) 部屋A・Bに6人ずつ入れる。', zh: '(3) A、B 两个房间各分6人。' },
      { ja: '(4) 6人ずつ2組に分ける。', zh: '(4) 分成两个各6人的无名小组。' },
      { ja: '(5) 8人・2人・2人の3組に分ける。', zh: '(5) 分成8人、2人、2人的三个无名小组。' },
      { ja: '(6) 3人ずつ4組に分ける。', zh: '(6) 分成四个各3人的无名小组。' },
    ],
    decisions: [
      {
        id: 'unequal-two-groups',
        prompt: {
          ja: '(1) 7人と5人の2組に分ける方法は何通りか。',
          zh: '(1) 分成7人组和5人组，有多少种分法？',
        },
        options: ['396', '1584', '792', '12'],
        feedback: [
          { ja: '人数の異なる二組を入れ替えた重複として割っています。', zh: '这个结果把人数不同的两组交换也当成了重复，因此又除了一次。' },
          { ja: '7人組を決めれば5人組も決まります。', zh: '确定7人组后，5人组也就确定了。' },
          null,
          { ja: '一人を選ぶだけでは組が決まりません。', zh: '只选一个人，还不能确定整个分组。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'unequal-groups',
        explanation: {
          ja: '7人組が決まれば残りは5人組なので${}_{12}\\mathrm{C}_{7}$＝792。',
          zh: '确定7人组后，其余人就是5人组，所以有${}_{12}\\mathrm{C}_{7}$＝792种。',
        },
      },
      {
        id: 'unequal-three-groups',
        prompt: {
          ja: '(2) 6人・4人・2人の3組へ分ける方法は何通りか。',
          zh: '(2) 分成6人、4人、2人的三组，有多少种分法？',
        },
        options: ['13860', '2310', '924', '27720'],
        feedback: [
          null,
          { ja: '人数で区別できる三組の順で6で割っています。', zh: '这三组可以用人数区分，这个结果却把组的顺序当成重复，除以6了。' },
          { ja: '残る6人から4人組を選びます。', zh: '还要从剩下的6人中选4人组。' },
          { ja: '残りの2人が自動的に決まります。', zh: '最后剩下的两人会自动组成一组。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'unequal-groups',
        explanation: {
          ja: '${}_{12}\\mathrm{C}_{6}$×${}_{6}\\mathrm{C}_{4}$＝924×15＝13860。',
          zh: '${}_{12}\\mathrm{C}_{6}$×${}_{6}\\mathrm{C}_{4}$＝924×15＝13860。',
        },
      },
      {
        id: 'named-six-six',
        prompt: {
          ja: '(3) 6人ずつを名前付きの部屋A・Bへ入れる方法は何通りか。',
          zh: '(3) 将12人分到有名称的 A、B 两个房间，每个房间6人，有多少种分法？',
        },
        options: ['1', '1848', '792', '924'],
        feedback: [
          { ja: 'Aへ入る6人の選び方が複数あります。', zh: '可以用多种方式选出进 A 房间的6人。' },
          { ja: 'Aの6人を選べばBも決まります。', zh: '选出 A 房间的6人后，B 房间的人也就确定了。' },
          { ja: '7人と5人に分けた数です。', zh: '这是分成7人组和5人组的数量。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'named-groups',
        explanation: {
          ja: 'Aの6人を選べば残りはB。${}_{12}\\mathrm{C}_{6}$＝924通り。',
          zh: '选出进入 A 房间的6人，其余人进入 B 房间。${}_{12}\\mathrm{C}_{6}$＝924种。',
        },
      },
      {
        id: 'unnamed-swap',
        prompt: {
          ja: '(4) 6人ずつの無名2組を数える際、AとBの仮ラベルだけが逆の配置はどう扱うか。',
          zh: '(4) 将12人分成两个各6人的无名小组，只交换临时标签 A、B 的两种分配，应如何计数？',
        },
        options: [
          { ja: '入る人が異なるので二つ', zh: '房间里的人不同，算两种' },
          { ja: '中身が同じ二組なので一つ', zh: '两个小组的成员没变，算一种' },
          { ja: '人数が同じため全配置を一つ', zh: '因为两组人数相同，所有分组都算一种' },
          { ja: '片方を空にする', zh: '让其中一个组留空' },
        ],
        feedback: [
          { ja: '各組の構成員が同じ二組かを比べます。', zh: '要比较交换前后，是否仍然是由相同成员组成的两个组。' },
          null,
          { ja: '人数に加え実際の構成員を確認します。', zh: '除了人数，也要检查各组实际有哪些成员。' },
          { ja: '双方6人です。', zh: '两组都要有6人。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'unlabeled-groups',
        explanation: {
          ja: '名前のない二組では、ラベルを交換した二配置が同じ組分けになる。',
          zh: '两个组没有名称时，只交换标签得到的两种分配属于同一种分组。',
        },
      },
      {
        id: 'unnamed-six-six',
        prompt: {
          ja: '(4) 6人ずつ無名の2組に分ける方法は何通りか。',
          zh: '(4) 分成两个各6人的无名小组，有多少种分法？',
        },
        options: ['462', '924', '231', '396'],
        feedback: [
          null,
          { ja: '仮ラベルを入れ替えた重複をまとめていません。', zh: '这个结果没有合并交换临时标签后的重复分组。' },
          { ja: '仮ラベルA・Bを交換した二配置を一組にします。4で割りません。', zh: '交换临时标签 A、B 得到的两个分配只算一种分组。不需要除以4。' },
          { ja: '7人と5人ではありません。', zh: '这题不是分成7人组和5人组。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'unlabeled-groups',
        explanation: {
          ja: '名前付きの数924を2で割り、462通り。',
          zh: '区分组名时有924种，把它除以2，得到462种。',
        },
      },
      {
        id: 'eight-two-two-swap',
        prompt: {
          ja: '(5) 8人・2人・2人では仮ラベルのどの入替えが重複するか。',
          zh: '(5) 分成8人、2人、2人的三组时，交换哪些组的临时标签会产生重复？',
        },
        options: [
          { ja: '8人組と片方の2人組', zh: '交换8人组和其中一个2人组' },
          { ja: '全組の6通りの並べ替え', zh: '把三组按任意次序排列的6种方式' },
          { ja: '2人組どうしだけ', zh: '只交换两个2人组' },
          { ja: 'どの入替えも重複しない', zh: '任何交换都不会产生重复' },
        ],
        feedback: [
          { ja: '異なる人数の組は人数で見分けられます。', zh: '人数不同的组可以用人数识别。' },
          { ja: '同じ人数の組だけが交換対象です。', zh: '只需要考虑交换人数相同的组。' },
          null,
          { ja: '2人組が二つあります。', zh: '一共有两个2人组。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'equal-size-groups',
        explanation: {
          ja: '8人組は人数で一意に指せる。2人組どうしの二通りの対応を一つにまとめる。',
          zh: '8人组能用人数唯一识别。两个2人组的标签有两种分配方式，合起来只算一种。',
        },
      },
      {
        id: 'eight-two-two-total',
        prompt: {
          ja: '(5) 8人・2人・2人の組分けは何通りか。',
          zh: '(5) 分成8人、2人、2人的三组，有多少种分法？',
        },
        options: ['2970', '495', '990', '1485'],
        feedback: [
          { ja: '2人組どうしの重複をまとめていません。', zh: '这个结果没有合并交换两个2人组产生的重复。' },
          { ja: '残り4人の2人組も決めます。', zh: '还要把剩下4个人分成两个2人组。' },
          { ja: '残り4人から片方の2人を選び、二組の交換だけをまとめます。', zh: '从剩下4人中选2人组成其中一组，只合并交换这两个2人组的情况。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'equal-size-groups',
        explanation: {
          ja: '${}_{12}\\mathrm{C}_{8}$×${}_{4}\\mathrm{C}_{2}$÷2＝1485。',
          zh: '${}_{12}\\mathrm{C}_{8}$×${}_{4}\\mathrm{C}_{2}$÷2＝1485。',
        },
      },
      {
        id: 'four-triples-labels',
        prompt: {
          ja: '(6) 四つの3人組に一時的に違う組名を付けた。同じ無名の組分けから何通りの名前付き配置ができるか。',
          zh: '(6) 给四个3人组分别临时指定不同的组名。同一种无名分组对应多少种有名分组？',
        },
        options: ['24', '4', '6', '12'],
        feedback: [
          null,
          { ja: '四つの組全てに名前を付けます。', zh: '四个组都要指定组名。' },
          { ja: '三つの名前を並べる数です。', zh: '这是排列三个组名的数量。' },
          { ja: '4×3の後にもう一組の名前も選びます。', zh: '完成4×3之后，还要为下一组选择组名。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'equal-size-groups',
        explanation: {
          ja: '四つの名前の付け方は4！＝24通り。',
          zh: '四个组名有4！＝24种分配方法。',
        },
      },
      {
        id: 'four-triples-total',
        prompt: {
          ja: '(6) 3人ずつ無名の4組に分ける方法は何通りか。',
          zh: '(6) 分成四个各3人的无名小组，有多少种分法？',
        },
        options: ['369600', '15400', '220', '61600'],
        feedback: [
          { ja: '仮ラベルの重複を除いていません。', zh: '这个结果没有去掉临时标签产生的重复。' },
          null,
          { ja: '一組だけを選んでいます。', zh: '这个结果只选了其中一个组。' },
          { ja: '四つの名前の並べ替え全てをまとめます。', zh: '要合并对四个组名进行排列得到的全部分配。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'equal-size-groups',
        explanation: {
          ja: '${}_{12}\\mathrm{C}_{3}$×${}_{9}\\mathrm{C}_{3}$×${}_{6}\\mathrm{C}_{3}$×${}_{3}\\mathrm{C}_{3}$を4！で割り、15400通り。',
          zh: '用${}_{12}\\mathrm{C}_{3}$×${}_{9}\\mathrm{C}_{3}$×${}_{6}\\mathrm{C}_{3}$×${}_{3}\\mathrm{C}_{3}$除以4！，得到15400种。',
        },
      },
    ],
    summary: {
      ja: '人数の異なる組は人数で、部屋は名前で区別できる。(1) ${}_{12}\\mathrm{C}_{7}$＝792。(2) ${}_{12}\\mathrm{C}_{6}$×${}_{6}\\mathrm{C}_{4}$＝13860。(3) ${}_{12}\\mathrm{C}_{6}$＝924。同じ人数の無名の組を交換した重複だけをまとめ、(4) 924÷2＝462、(5) ${}_{12}\\mathrm{C}_{8}$×${}_{4}\\mathrm{C}_{2}$÷2＝1485、(6) ${}_{12}\\mathrm{C}_{3}$×${}_{9}\\mathrm{C}_{3}$×${}_{6}\\mathrm{C}_{3}$×${}_{3}\\mathrm{C}_{3}$÷4！＝15400。',
      zh: '人数不同的小组可按人数区分，房间可按名称区分。(1) ${}_{12}\\mathrm{C}_{7}$＝792。(2) ${}_{12}\\mathrm{C}_{6}$×${}_{6}\\mathrm{C}_{4}$＝13860。(3) ${}_{12}\\mathrm{C}_{6}$＝924。只合并交换人数相同的无名小组所产生的重复，得到(4) 924÷2＝462、(5) ${}_{12}\\mathrm{C}_{8}$×${}_{4}\\mathrm{C}_{2}$÷2＝1485、(6) ${}_{12}\\mathrm{C}_{3}$×${}_{9}\\mathrm{C}_{3}$×${}_{6}\\mathrm{C}_{3}$×${}_{3}\\mathrm{C}_{3}$÷4！＝15400。',
    },
  },
  {
    problemNo: 73,
    title: { ja: '格子の最短経路と×印の区間', zh: '方格道路的最短路线与标有×的路段' },
    estimatedSeconds: 365,
    stem: {
      ja: '横7区画・縦5区画の格子状の道路がある。Pは左下、Qは右上。Pを原点とし、右と上を正とするとRは(3,2)、Sは(4,4)。×は(4,3)と(5,3)を結ぶ横の道路1区間にある。×の道路を通らない条件は(4)だけに用いる。',
      zh: '格子道路横向有7格，纵向有5格。P 在左下，Q 在右上。以 P 为原点，向右和向上为正方向，则 R 在(3,2)，S 在(4,4)。×标在连接(4,3)和(5,3)的水平路段上。禁止经过×所在路段的条件只用于(4)。',
    },
    subproblems: [
      { ja: '(1) PからQへの最短経路の総数を求めよ。×の区間も通れる。', zh: '(1) 求从 P 到 Q 的最短路线总数。可以经过×所在的路段。' },
      { ja: '(2) Rを通る最短経路は何通りか。×の区間も通れる。', zh: '(2) 经过 R 的最短路线有多少条？可以经过×所在的路段。' },
      { ja: '(3) RとSを両方通る最短経路は何通りか。×の区間も通れる。', zh: '(3) 同时经过 R 和 S 的最短路线有多少条？可以经过×所在的路段。' },
      { ja: '(4) ×の区間を通らない最短経路は何通りか。', zh: '(4) 不经过×所在路段的最短路线有多少条？' },
    ],
    decisions: [
      {
        id: 'direction-count',
        prompt: {
          ja: '(1) 最短でPからQへ行くとき、右と上へ何回進むか。',
          zh: '(1) 从 P 到 Q 走最短路线时，需要向右和向上分别走几段？',
        },
        options: [
          { ja: '右5・上7', zh: '向右5段、向上7段' },
          { ja: '右7・上5', zh: '向右7段、向上5段' },
          { ja: '右7・上7', zh: '向右7段、向上7段' },
          { ja: '右5・上5', zh: '向右5段、向上5段' },
        ],
        feedback: [
          { ja: '右の区画数と上の区画数が逆です。', zh: '横向段数和纵向段数写反了。' },
          null,
          { ja: '上は5区画です。', zh: '向上只需走5段。' },
          { ja: '右に7区画進みます。', zh: '向右需要走7段。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'shortest-grid-path',
        explanation: {
          ja: '右7回・上5回。後戻りせず順序だけを選ぶ。',
          zh: '向右走7段，向上走5段。只需决定每段的方向顺序。',
        },
      },
      {
        id: 'all-paths',
        prompt: {
          ja: '(1) 最短経路は全部で何通りか。',
          zh: '(1) 一共有多少条最短路线？',
        },
        options: ['60', '95040', '792', '35'],
        feedback: [
          { ja: '12回のうち上へ進む5位置の組を数えます。', zh: '要数12步中选取5个向上位置的方法数。' },
          { ja: '上へ進む5回を位置ごとの別の種類として数えています。', zh: '这个结果把5次向上移动当成彼此不同的移动来排列。' },
          null,
          { ja: 'PからQまで12区間進みます。', zh: '从 P 到 Q 需要走12段路。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'shortest-grid-path',
        explanation: {
          ja: '12回のうち上に進む5回の位置を選び、${}_{12}\\mathrm{C}_{5}$＝792。',
          zh: '从12步中选出向上的5个位置，有${}_{12}\\mathrm{C}_{5}$＝792条最短路线。',
        },
      },
      {
        id: 'via-r-unit',
        prompt: {
          ja: '(2) Rを通る最短経路の数はどう求めるか。',
          zh: '(2) 怎样计算经过 R 的最短路线数？',
        },
        options: [
          { ja: 'P→RとR→Qの経路数を掛ける', zh: '将 P→R 和 R→Q 的路线数相乘' },
          { ja: 'P→RとR→Qの経路数を足す', zh: '将 P→R 和 R→Q 的路线数相加' },
          { ja: 'R→Qだけ数える', zh: '只数 R→Q 的路线' },
          { ja: 'Rを通らない経路を足す', zh: '加上不经过 R 的路线数' },
        ],
        feedback: [
          null,
          { ja: '一つの前半ごとにそれぞれの後半をつなぎます。', zh: '每一条前半段路线都可以接上任意一条后半段路线。' },
          { ja: '前半を選ぶ必要があります。', zh: '前半段路线也需要选择。' },
          { ja: 'Rを通る条件です。', zh: '题目要求经过 R。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'path-segments',
        explanation: {
          ja: 'Rで分割した前半と後半の組から、一つの経路を作れる。',
          zh: '以 R 为分界，每选定一条前半段路线和一条后半段路线，就组成一条完整路线。',
        },
      },
      {
        id: 'via-r-total',
        prompt: {
          ja: '(2) Rを通る最短経路は何通りか。',
          zh: '(2) 经过 R 的最短路线有多少条？',
        },
        options: ['45', '792', '35', '350'],
        feedback: [
          { ja: '区間の経路数を足しています。', zh: '这个结果把两个区间的路线数相加了。' },
          { ja: 'Rを通らない経路も含みます。', zh: '这个结果还包含了不经过 R 的路线。' },
          { ja: 'R→Qしか数えていません。', zh: '这个结果只数了 R→Q 的路线。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'path-segments',
        explanation: {
          ja: 'P→Rは右3・上2で10通り。R→Qは右4・上3で35通り。計350。',
          zh: 'P→R 向右3段、向上2段，有10条路线；R→Q 向右4段、向上3段，有35条路线。共350条。',
        },
      },
      {
        id: 'through-order',
        prompt: {
          ja: '(3) RとSを両方通る最短経路では、どの順で通ることになるか。',
          zh: '(3) 在同时经过 R、S 的最短路线中，经过这两点的顺序是什么？',
        },
        options: [
          { ja: 'S→Rだけ', zh: '只能先 S 后 R' },
          { ja: 'R→Sだけ', zh: '只能先 R 后 S' },
          { ja: 'R→SとS→Rの両方', zh: '先 R 后 S、先 S 后 R 都可以' },
          { ja: 'どちらの順も不可', zh: '两种顺序都不可能' },
        ],
        feedback: [
          { ja: 'SからRへは左か下に戻る必要があります。', zh: '从 S 到 R 必须向左或向下走。' },
          null,
          { ja: '左や下に進むと距離が増えます。', zh: '向左或向下走会使路线变长。' },
          { ja: 'RからSには右と上で進めます。', zh: '只向右和向上就能从 R 走到 S。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'path-segments',
        explanation: {
          ja: '右・上への移動だけなのでP→R→S→Qになる。',
          zh: '最短路线只向右和向上走，所以顺序是 P→R→S→Q。',
        },
      },
      {
        id: 'via-both-total',
        prompt: {
          ja: '(3) RとSを両方通る最短経路は何通りか。',
          zh: '(3) 同时经过 R 和 S 的最短路线有多少条？',
        },
        options: ['120', '350', '17', '40'],
        feedback: [
          null,
          { ja: 'Sを通る条件も入れます。', zh: '还要加上经过 S 的要求。' },
          { ja: '三つの区間を組み合わせるので掛けます。', zh: '要把三个区间的路线组合起来，所以应相乘。' },
          { ja: 'R→Sの選び方も掛けます。', zh: '还要乘上 R→S 的路线数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'path-segments',
        explanation: {
          ja: 'P→Rは10、R→Sは3、S→Qは4通り。10×3×4＝120。',
          zh: 'P→R 有10条路线，R→S 有3条，S→Q 有4条。10×3×4＝120。',
        },
      },
      {
        id: 'forbidden-edge-unit',
        prompt: {
          ja: '(4) 全体から×の道路を使う経路を除く。×の道路を使うとき、前半と後半をどこで区切るか。',
          zh: '(4) 从全部路线中去掉经过×所在路段的路线。计算经过该路段的路线时，前半段到哪里为止，后半段从哪里开始？',
        },
        options: [
          { ja: '×印を一つの交差点とみなす', zh: '把×当作一个路口来划分' },
          { ja: 'RとSの間で区切る', zh: '在 R、S 之间划分' },
          { ja: '×の道路の左端までと、同じ道路の右端からで区切る', zh: '前半段到×所在路段的左端，后半段从同一路段的右端开始' },
          { ja: '×の道路の右端までと、同じ道路の左端からで区切る', zh: '前半段到×所在路段的右端，后半段从同一路段的左端开始' },
        ],
        feedback: [
          { ja: '×印は道路の途中にあるため交差点ではありません。', zh: '×标在路段中间，不是路口。' },
          { ja: 'R・Sの通過条件はありません。', zh: '题目没有要求经过 R 或 S。' },
          null,
          { ja: '最短経路でこの道路を左から右へ通ります。', zh: '最短路线由左向右通过这一段。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'forbidden-road',
        explanation: {
          ja: '左端(4,3)までの経路と、×の区間を右へ渡った後の右端(5,3)からの経路をつなぐ。',
          zh: '先走到左端(4,3)，向右走完画有×的这段路，再从右端(5,3)继续走到终点。',
        },
      },
      {
        id: 'avoid-edge-total',
        prompt: {
          ja: '(4) ×の道路を通らない最短経路は何通りか。',
          zh: '(4) 不经过×所在路段的最短路线有多少条？',
        },
        options: ['210', '792', '751', '582'],
        feedback: [
          { ja: '×の道路を通る経路の数です。', zh: '这是经过×所在路段的路线数。' },
          { ja: '全経路です。', zh: '这是所有最短路线的数量。' },
          { ja: '前後の区間の組合せを足さずに掛けます。', zh: '前、后两段路线的选法数应相乘。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'forbidden-road',
        explanation: {
          ja: '×を通る経路は、左端まで35通り、右端から6通りの積210。792−210＝582。',
          zh: '经过×所在路段时，到左端有35条路线，从右端出发有6条路线，相乘得210条。792−210＝582。',
        },
      },
    ],
    summary: {
      ja: '(1) 右7回と上5回を並べ、${}_{12}\\mathrm{C}_{5}$＝792通り。(2) P→RとR→Qに分けて10×35＝350通り。(3) P→R→S→Qに分けて10×3×4＝120通り。(4) ×の左端まで35通り、右端から6通りなので、×を通る210通りを全体から除き582通り。',
      zh: '(1) 排列向右7步和向上5步，${}_{12}\\mathrm{C}_{5}$＝792条。(2) 按 P→R、R→Q 分段，10×35＝350条。(3) 按 P→R→S→Q 分段，10×3×4＝120条。(4) 到×所在路段的左端有35条路线，从右端出发有6条路线。从全部路线中排除经过该路段的210条，得到582条。',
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

export const mathPracticeCountingCombinationGroupsRoutesSource = buildSource('ja')
export const mathPracticeCountingCombinationGroupsRoutesSourceZh = buildSource('zh')
