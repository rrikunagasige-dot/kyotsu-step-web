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
    problemNo: 64,
    title: { ja: '組合せの式と選ぶ数', zh: '组合式与选取的个数' },
    estimatedSeconds: 370,
    stem: {
      ja: '次の値を求めよ。',
      zh: '求下列各式的值。',
    },
    subproblems: [
      { ja: '(1) ${}_{6}\\mathrm{C}_{3}$', zh: '(1) ${}_{6}\\mathrm{C}_{3}$' },
      { ja: '(2) ${}_{7}\\mathrm{C}_{7}$', zh: '(2) ${}_{7}\\mathrm{C}_{7}$' },
      { ja: '(3) ${}_{7}\\mathrm{C}_{1}$', zh: '(3) ${}_{7}\\mathrm{C}_{1}$' },
      { ja: '(4) ${}_{5}\\mathrm{C}_{0}$', zh: '(4) ${}_{5}\\mathrm{C}_{0}$' },
      { ja: '(5) ${}_{50}\\mathrm{C}_{47}$', zh: '(5) ${}_{50}\\mathrm{C}_{47}$' },
      { ja: '(6) ${}_{n+1}\\mathrm{C}_{n-1}$。ただし n は正の整数とする。', zh: '(6) ${}_{n+1}\\mathrm{C}_{n-1}$，其中 n 是正整数。' },
    ],
    decisions: [
      {
        id: 'order-equivalence',
        prompt: {
          ja: '(1) 同じ3個を別の順で取った場合、組合せではどう数えるか。',
          zh: '(1) 以不同的顺序选出相同的3个对象时，在组合中怎样计数？',
        },
        options: [
          { ja: '選んだ順ごとに別々に数えます', zh: '每种顺序分别计数' },
          { ja: '同じ組として1通りと数えます', zh: '视为同一组，只算一种' },
          { ja: '最初の1個だけで区別します', zh: '只按第一个对象计数' },
          { ja: '最後の1個だけで区別します', zh: '只按最后一个对象计数' },
        ],
        feedback: [
          { ja: '順列の考え方です。', zh: '这是排列的计数方式。' },
          null,
          { ja: '選んだ3個すべてで組が決まります。', zh: '要用选出的全部3个对象确定组合。' },
          { ja: '残る2個が同じか確かめます。', zh: '还要检查其余两个对象是否相同。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'combination-order',
        explanation: {
          ja: '同じ3個なら、一つの組合せ。順序を付けた数では各組が3！回ずつ数えられている。',
          zh: '选出的3个对象相同，就算作同一个组合。区分顺序计数时，每个组合会被算3！次。',
        },
      },
      {
        id: 'choose-six-three',
        prompt: {
          ja: '(1) ${}_{6}\\mathrm{C}_{3}$の値はいくつか。',
          zh: '(1) ${}_{6}\\mathrm{C}_{3}$ 的值是多少？',
        },
        options: ['120', '18', '10', '20'],
        feedback: [
          { ja: '選んだ順も数えています。', zh: '这个结果还数了选取的顺序。' },
          { ja: '並べた数を3！で割ります。', zh: '排列数要除以3！。' },
          { ja: '元の候補が6個です。', zh: '一开始有6个候选对象。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'combination-count',
        explanation: {
          ja: '6×5×4÷(3×2×1)＝20。',
          zh: '6×5×4÷(3×2×1)＝20。',
        },
      },
      {
        id: 'choose-all-seven',
        prompt: {
          ja: '(2) ${}_{7}\\mathrm{C}_{7}$の値はいくつか。',
          zh: '(2) ${}_{7}\\mathrm{C}_{7}$ 的值是多少？',
        },
        options: ['1', '7', '0', '5040'],
        feedback: [
          null,
          { ja: '7個とも取ります。', zh: '要把7个对象全部选入。' },
          { ja: '全部を選んだ後、手元にどんな組が残るか考えよう。', zh: '想一想，全部选取后得到了怎样的组合。' },
          { ja: '7個を並べる順も数えています。', zh: '这个结果还数了7个对象的排列顺序。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'choose-all',
        explanation: {
          ja: '7個全部を取った一つの組だけ。',
          zh: '只有把7个对象全部选入的那一个组合。',
        },
      },
      {
        id: 'choose-one-seven',
        prompt: {
          ja: '(3) ${}_{7}\\mathrm{C}_{1}$の値はいくつか。',
          zh: '(3) ${}_{7}\\mathrm{C}_{1}$ 的值是多少？',
        },
        options: ['1', '6', '7', '0'],
        feedback: [
          { ja: '選ぶ個数と、選べる相手の数を区別しよう。', zh: '区分选取的数量与可选对象的数量。' },
          { ja: '7個の中から選べます。', zh: '可以从7个对象中任选一个。' },
          null,
          { ja: '各候補を一つ取れます。', zh: '每个候选对象都可以单独选入。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'choose-one',
        explanation: {
          ja: 'どの一つを取るかで7通り。',
          zh: '根据选入哪一个对象，共有7种选法。',
        },
      },
      {
        id: 'choose-zero-five',
        prompt: {
          ja: '(4) ${}_{5}\\mathrm{C}_{0}$の値はいくつか。',
          zh: '(4) ${}_{5}\\mathrm{C}_{0}$ 的值是多少？',
        },
        options: ['0', '1', '5', '120'],
        feedback: [
          { ja: '何も取らずにできる空集合も、選んだ結果に含めよう。', zh: '一个也不选时得到的空集也应计入。' },
          null,
          { ja: 'いずれか一つを取る数です。', zh: '这是任选一个对象的选法数。' },
          { ja: '5個を並べる数です。', zh: '这是5个对象的排列数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'choose-zero',
        explanation: {
          ja: '空の組を一つ数える。',
          zh: '空的组合只数一次。',
        },
      },
      {
        id: 'choose-complement',
        prompt: {
          ja: '(5) 50個のうち47個を選ぶ。Cの右下の添字を、選ばずに残る個数にした式はどれか。',
          zh: '(5) 从50个对象中选47个。若把 C 的右下标改为未选对象的个数，应写成哪个式子？',
        },
        options: ['${}_{50}\\mathrm{C}_{47}$', '${}_{47}\\mathrm{C}_{3}$', '${}_{50}\\mathrm{C}_{2}$', '${}_{50}\\mathrm{C}_{3}$'],
        feedback: [
          { ja: '取る方の数を右下に置いています。', zh: '这个式子的右下标仍是选入的个数。' },
          { ja: '元の候補が50個。', zh: '一开始的候选对象有50个。' },
          { ja: '50から47を引きます。', zh: '用50减去47。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'complement-choice',
        explanation: {
          ja: '取る47個を決めることと、残す3個を決めることが対応する。',
          zh: '确定选入的47个对象，与确定留下的3个对象一一对应。',
        },
      },
      {
        id: 'choose-large-value',
        prompt: {
          ja: '(5) ${}_{50}\\mathrm{C}_{47}$の値はいくつか。',
          zh: '(5) ${}_{50}\\mathrm{C}_{47}$ 的值是多少？',
        },
        options: ['19600', '117600', '1225', '14190'],
        feedback: [
          null,
          { ja: '残る3個を並べた順も数えています。', zh: '这个结果还区分了剩下3个对象的排列顺序。' },
          { ja: '残る2個を選んだ数です。', zh: '这是选择留下两个对象的选法数。' },
          { ja: '残す3個を50個から選びます。', zh: '要从50个对象中选出留下的3个。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'complement-choice',
        explanation: {
          ja: '${}_{50}\\mathrm{C}_{3}$＝50×49×48÷6＝19600。',
          zh: '${}_{50}\\mathrm{C}_{3}$＝50×49×48÷6＝19600。',
        },
      },
      {
        id: 'choose-symbolic',
        prompt: {
          ja: '(6) すべての正の整数nについて、${}_{n+1}\\mathrm{C}_{n-1}$を表す式はどれか。',
          zh: '(6) 对所有正整数 n，哪个式子表示 ${}_{n+1}\\mathrm{C}_{n-1}$？',
        },
        options: ['$n(n+1)$', '$\\frac{n(n-1)}{2}$', '$\\frac{n(n+1)}{2}$', '$\\frac{(n+1)(n+2)}{2}$'],
        feedback: [
          { ja: '残る二つの順も数えています。', zh: '这个式子还考虑了剩下两个对象的次序。' },
          { ja: '元の候補がn＋1個です。', zh: '一开始有 n＋1 个候选对象。' },
          null,
          { ja: '候補をn＋2個としています。', zh: '这个式子把候选数当成了 n＋2。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'complement-choice',
        explanation: {
          ja: '残る数は(n＋1)−(n−1)＝2。候補n＋1個から2個を選ぶので$\\frac{n(n+1)}{2}$。',
          zh: '剩余的个数为(n＋1)−(n−1)＝2。从 n＋1 个候选对象中选2个，得到 $\\frac{n(n+1)}{2}$。',
        },
      },
    ],
    summary: {
      ja: '組合せでは選ぶ順を区別しない。(1)〜(5)は順に20、1、7、1、19600。(6)は取らずに残す2個を決めると、候補n＋1個から2個を選ぶので$\\frac{n(n+1)}{2}$。',
      zh: '组合不区分选取的顺序。(1)至(5)依次为20、1、7、1、19600。(6)可以从 n＋1 个候选对象中选出不取的2个，得到 $\\frac{n(n+1)}{2}$。',
    },
  },
  {
    problemNo: 65,
    title: { ja: '選ぶ物と選ぶ位置', zh: '选取物品和位置' },
    estimatedSeconds: 175,
    stem: {
      ja: '次の場合は、それぞれ何通りか。',
      zh: '下列各题有多少种情况？',
    },
    subproblems: [
      { ja: '(1) 異なる絵はがき8枚から5枚を選ぶ。', zh: '(1) 从8张不同的明信片中选5张。' },
      { ja: '(2) 一枚の硬貨を10回投げ、表がちょうど3回出る。', zh: '(2) 抛掷同一枚硬币10次，恰好出现3次正面。' },
    ],
    decisions: [
      {
        id: 'postcards-total',
        prompt: {
          ja: '(1) 絵はがきの選び方は何通りか。',
          zh: '(1) 选明信片的方法有多少种？',
        },
        options: ['6720', '56', '40', '28'],
        feedback: [
          { ja: '選んだ5枚の順も数えています。', zh: '这个结果还数了选出5张明信片的顺序。' },
          null,
          { ja: 'どの5枚が入るかを選びます。', zh: '要决定选入的是哪5张。' },
          { ja: '残る枚数は3枚です。', zh: '会留下3张明信片。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'combination-count',
        explanation: {
          ja: '8枚から5枚を順序なしで選び、${}_{8}\\mathrm{C}_{5}$＝56。',
          zh: '从8张明信片中不计顺序地选择5张，有${}_{8}\\mathrm{C}_{5}$＝56种。',
        },
      },
      {
        id: 'heads-positions',
        prompt: {
          ja: '(2) 表が3回の列を作るには、何を選ぶと残りも決まるか。',
          zh: '(2) 要得到恰好有3次正面的结果序列，选定什么之后就能确定其余位置？',
        },
        options: [
          { ja: '表と裏のどちらを使うか', zh: '正反面中的一种' },
          { ja: '裏が出る3回', zh: '出现反面的3次是哪几次' },
          { ja: '表が出た3回を並べ替える順序', zh: '出现正面的3次之间的排列顺序' },
          { ja: '表が出る3回', zh: '出现正面的3次是哪几次' },
        ],
        feedback: [
          { ja: 'どの回に出たかを区別します。', zh: '要区分哪几次投出了正面。' },
          { ja: '表が3回で裏は7回です。', zh: '正面有3次，反面有7次。' },
          { ja: '選んだ位置に表を置くだけで列が決まります。', zh: '在选定的位置放正面，整个序列就确定了。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'select-positions',
        explanation: {
          ja: '表になる3位置を選び、残る7位置を裏にする。',
          zh: '选出3个正面的位置，其余7个位置都为反面。',
        },
      },
      {
        id: 'heads-total',
        prompt: {
          ja: '(2) 表がちょうど3回になる列は何通りか。',
          zh: '(2) 恰好3次正面的结果序列有多少种？',
        },
        options: ['120', '720', '1024', '30'],
        feedback: [
          null,
          { ja: '同じ表の3位置を選ぶ順も数えています。', zh: '这个结果还计入了选择相同3个正面位置的不同顺序。' },
          { ja: '表が3回以外の場合も含めています。', zh: '这个结果也计入了正面不是3次的情况。' },
          { ja: '3位置の組を数えます。', zh: '要数三个位置组成的组合。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'select-positions',
        explanation: {
          ja: '10位置から表の3位置を選び、${}_{10}\\mathrm{C}_{3}$＝120通り。',
          zh: '从10个位置中选3个作为正面的位置，共${}_{10}\\mathrm{C}_{3}$＝120种。',
        },
      },
    ],
    summary: {
      ja: '(1) 8枚から順序を区別せずに5枚選ぶので${}_{8}\\mathrm{C}_{5}$＝56通り。(2) 10回のうち表が出る3回の位置を選ぶと、ほかはすべて裏に決まる。${}_{10}\\mathrm{C}_{3}$＝120通り。',
      zh: '(1) 从8张明信片中不计顺序地选5张，有${}_{8}\\mathrm{C}_{5}$＝56种。(2) 从10次中选出正面朝上的3个位置，其余位置都是反面。有${}_{10}\\mathrm{C}_{3}$＝120种。',
    },
  },
  {
    problemNo: 66,
    title: { ja: '正七角形の頂点から図形を選ぶ', zh: '从正七边形的顶点构成图形' },
    estimatedSeconds: 230,
    stem: {
      ja: '正七角形について、次の数を求めよ。',
      zh: '对一个正七边形，求下列数量。',
    },
    subproblems: [
      { ja: '(1) 3個の頂点を結んだ三角形の個数。', zh: '(1) 连接3个顶点所成三角形的个数。' },
      { ja: '(2) 4個の頂点を周の順に結んだ四角形の個数。', zh: '(2) 沿多边形周边顺序连接4个顶点所成四边形的个数。' },
      { ja: '(3) 対角線の本数。', zh: '(3) 对角线的条数。' },
    ],
    decisions: [
      {
        id: 'heptagon-triangles',
        prompt: {
          ja: '(1) 三角形は何個か。',
          zh: '(1) 有多少个三角形？',
        },
        options: ['210', '21', '35', '7'],
        feedback: [
          { ja: '同じ3頂点の選び順を区別しています。', zh: '这个结果区分了选择同样3个顶点的顺序。' },
          { ja: '2頂点を選ぶ場合です。', zh: '这是选择2个顶点的情况。' },
          null,
          { ja: '隣接する3頂点以外でも作れます。', zh: '不是只有相邻的三个顶点才能组成三角形。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'vertex-selection',
        explanation: {
          ja: '頂点の3個を決めると三角形が一つ定まり、${}_{7}\\mathrm{C}_{3}$＝35個。',
          zh: '确定3个顶点即可确定一个三角形，有${}_{7}\\mathrm{C}_{3}$＝35个。',
        },
      },
      {
        id: 'heptagon-quadrilaterals',
        prompt: {
          ja: '(2) 四角形は何個か。',
          zh: '(2) 有多少个四边形？',
        },
        options: ['840', '35', '21', '7'],
        feedback: [
          { ja: '選んだ4頂点の順を別に数えています。', zh: '这个结果把同样4个顶点的不同顺序分别计数了。' },
          null,
          { ja: '4頂点必要です。', zh: '要选出4个顶点。' },
          { ja: '連続する4頂点に限りません。', zh: '所选的4个顶点不必连续。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'vertex-selection',
        explanation: {
          ja: '選んだ4頂点を周の順に結ぶので${}_{7}\\mathrm{C}_{4}$＝35個。',
          zh: '沿着正七边形的周边顺序连接选出的4个顶点，有${}_{7}\\mathrm{C}_{4}$＝35个四边形。',
        },
      },
      {
        id: 'diagonal-omit',
        prompt: {
          ja: '(3) 頂点を二つ選んで結んだ線分のうち、どれを除くと対角線だけになるか。',
          zh: '(3) 从连接两个顶点得到的线段中去掉哪一类，剩下的才全是对角线？',
        },
        options: [
          { ja: '全ての線分', zh: '所有线段' },
          { ja: '一つの頂点を始点とする線分', zh: '从某一个顶点出发的线段' },
          { ja: '一番長い線分', zh: '最长的线段' },
          { ja: '隣り合う頂点を結ぶ線分', zh: '连接相邻顶点的线段' },
        ],
        feedback: [
          { ja: '隣り合わない頂点を結ぶ線分は残します。', zh: '连接不相邻顶点的线段要保留。' },
          { ja: '対角線も除くことになります。', zh: '这样也会去掉一些对角线。' },
          { ja: '頂点が隣り合うかで判定します。', zh: '要根据两个顶点是否相邻来判断。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'diagonal-count',
        explanation: {
          ja: '隣り合う頂点を結ぶ線分は多角形の辺なので除く。',
          zh: '连接相邻顶点的线段是多边形的边，要去掉。',
        },
      },
      {
        id: 'diagonal-total',
        prompt: {
          ja: '(3) 対角線は何本か。',
          zh: '(3) 有多少条对角线？',
        },
        options: ['14', '21', '28', '7'],
        feedback: [
          null,
          { ja: '辺7本を含みます。', zh: '这个结果也计入了7条边。' },
          { ja: '同じ対角線を二つの端それぞれから数えています。', zh: '这个结果从每条对角线的两个端点各数了一次。' },
          { ja: '辺の本数です。', zh: '7是边的条数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'diagonal-count',
        explanation: {
          ja: '頂点二つの組は${}_{7}\\mathrm{C}_{2}$＝21個。辺7本を除いて14本。',
          zh: '选两个顶点有${}_{7}\\mathrm{C}_{2}$＝21种。去掉7条边，剩14条对角线。',
        },
      },
    ],
    summary: {
      ja: '(1) 頂点を3個選ぶので${}_{7}\\mathrm{C}_{3}$＝35個。(2) 頂点を4個選ぶので${}_{7}\\mathrm{C}_{4}$＝35個。(3) 頂点2個を結んでできる線分21本から辺7本を引き、14本。',
      zh: '(1) 选3个顶点，有${}_{7}\\mathrm{C}_{3}$＝35个。(2) 选4个顶点，有${}_{7}\\mathrm{C}_{4}$＝35个。(3) 从连接两顶点得到的21条线段中去掉7条边，剩14条对角线。',
    },
  },
  {
    problemNo: 67,
    title: { ja: '二方向の平行線で平行四辺形を作る', zh: '用两个方向的平行线构成平行四边形' },
    estimatedSeconds: 135,
    stem: {
      ja: '6本の平行線と、それらと交わる4本の平行線がある。',
      zh: '有6条互相平行的直线，另有4条互相平行且与这6条直线相交的直线。',
    },
    subproblems: [
      { ja: 'これらの線でできる平行四辺形は何個か。', zh: '这些直线可以构成多少个平行四边形？' },
    ],
    decisions: [
      {
        id: 'parallel-selection',
        prompt: {
          ja: '一つの平行四辺形は、二方向からそれぞれ何本を選ぶと決まるか。',
          zh: '从两个方向分别选几条直线，就能确定一个平行四边形？',
        },
        options: [
          { ja: '一方から4本・もう一方から0本', zh: '一个方向选4条，另一个选0条' },
          { ja: '一方から3本・もう一方から1本', zh: '一个方向选3条，另一个选1条' },
          { ja: '各方向から2本', zh: '每个方向各选2条' },
          { ja: '各方向から1本', zh: '每个方向各选1条' },
        ],
        feedback: [
          { ja: '四つの辺が互いに平行になり閉じません。', zh: '四条边都平行，无法围成四边形。' },
          { ja: '向かい合う辺を二組用意します。', zh: '需要两组互相平行的对边。' },
          null,
          { ja: '交点一つしか定まりません。', zh: '只能确定一个交点。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'parallel-line-selection',
        explanation: {
          ja: '各方向から2本ずつ選ぶと、向かい合う辺が二組できる。',
          zh: '每个方向各选2条，就得到两组对边。',
        },
      },
      {
        id: 'parallelogram-total',
        prompt: {
          ja: 'できる平行四辺形は何個か。',
          zh: '可以组成多少个平行四边形？',
        },
        options: ['360', '90', '21', '15'],
        feedback: [
          { ja: '各方向で同じ2本を選ぶ順まで数えています。', zh: '这个结果还区分了在每个方向选取相同两条直线的顺序。' },
          null,
          { ja: '各方向の候補を足しています。', zh: '这个结果把两个方向的选法数相加了。' },
          { ja: '4本ある方向からも2本選びます。', zh: '还要从另一个方向的4条直线中选2条。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'parallel-line-selection',
        explanation: {
          ja: '${}_{6}\\mathrm{C}_{2}$×${}_{4}\\mathrm{C}_{2}$＝15×6＝90個。',
          zh: '${}_{6}\\mathrm{C}_{2}$×${}_{4}\\mathrm{C}_{2}$＝15×6＝90个。',
        },
      },
    ],
    summary: {
      ja: '向かい合う辺を作る二本をそれぞれの方向から選ぶ。${}_{6}\\mathrm{C}_{2}$×${}_{4}\\mathrm{C}_{2}$＝15×6＝90個。',
      zh: '在每个方向各选两条直线作为对边，有${}_{6}\\mathrm{C}_{2}$×${}_{4}\\mathrm{C}_{2}$＝15×6＝90个。',
    },
  },
  {
    problemNo: 68,
    title: { ja: '同じ文字を含む列', zh: '含重复字母的排列' },
    estimatedSeconds: 185,
    stem: {
      ja: '次の文字をすべて使って一列に並べる方法は、それぞれ何通りか。',
      zh: '将下列各题中的所有字母排成一列，各有多少种排法？',
    },
    subproblems: [
      { ja: '(1) a、b、b、b、c、c、d の7文字。', zh: '(1) a、b、b、b、c、c、d 这7个字母。' },
      { ja: '(2) KUMAMOTO の8文字。', zh: '(2) KUMAMOTO 的8个字母。' },
    ],
    decisions: [
      {
        id: 'letters-identical',
        prompt: {
          ja: '(1) bのカード同士だけを入れ替えた場合、文字列としてどう扱うか。',
          zh: '(1) 只互换写着 b 的卡片时，应怎样计算得到的字符串？',
        },
        options: [
          { ja: 'すべて別の文字列と数えます', zh: '分别算作不同的字符串' },
          { ja: '1枚だけを選び直した列とみなします', zh: '算作只重新选择了一张卡片的字符串' },
          { ja: 'bの枚数が変わります', zh: 'b 的张数会改变' },
          { ja: '同じ文字列として一つに数えます', zh: '视为同一个字符串，只算一次' },
        ],
        feedback: [
          { ja: 'カードの個体ではなく表面の文字を比べます。', zh: '要比较卡片上的字母。' },
          { ja: '同じbが同じ位置を占めます。', zh: '同样的 b 仍占据同样的位置。' },
          { ja: '入れ替えても枚数は変わりません。', zh: '交换卡片不会改变 b 的张数。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'identical-letters',
        explanation: {
          ja: '同じ文字どうしの交換で、文字列は変わらない。',
          zh: '互换相同字母的位置不会改变字符串。',
        },
      },
      {
        id: 'multiset-seven-total',
        prompt: {
          ja: '(1) 異なる文字列は何通りか。',
          zh: '(1) 可以得到多少种不同的字符串？',
        },
        options: ['420', '5040', '840', '2520'],
        feedback: [
          null,
          { ja: '全カードを異なるものとして並べています。', zh: '这个结果把所有卡片都当成不同的字母排列了。' },
          { ja: 'c同士の交換もまとめます。', zh: '互换两个 c 的排列也要合并。' },
          { ja: 'b三つの交換もまとめます。', zh: '互换三个 b 的排列也要合并。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'multiset-permutation',
        explanation: {
          ja: 'bの3！通りとcの2！通りの重複を除いて、$\\frac{7!}{3!\\times 2!}$＝420。',
          zh: '去掉三个 b 的3！次和两个 c 的2！次重复，有$\\frac{7!}{3!\\times 2!}$＝420种。',
        },
      },
      {
        id: 'kumamoto-total',
        prompt: {
          ja: '(2) KUMAMOTOの文字から作る列は何通りか。',
          zh: '(2) 用 KUMAMOTO 的字母可以得到多少种字符串？',
        },
        options: ['20160', '40320', '10080', '1680'],
        feedback: [
          { ja: 'MとOの両方の入れ替えをまとめます。', zh: '互换 M 的排列和互换 O 的排列都要合并。' },
          { ja: '8文字を全部異なるとして数えています。', zh: '这个结果把8个字母都当成不同的字母。' },
          null,
          { ja: 'M同士・O同士の交換をそれぞれまとめます。', zh: '两个 M 的交换和两个 O 的交换要分别处理。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'multiset-permutation',
        explanation: {
          ja: 'Mが2回、Oが2回。他は1回ずつなので$\\frac{8!}{2!\\times 2!}$＝10080。',
          zh: 'M 出现两次，O 出现两次，其他字母各出现一次，因此有$\\frac{8!}{2!\\times 2!}$＝10080种。',
        },
      },
    ],
    summary: {
      ja: '(1) bが3個、cが2個なので$\\frac{7!}{3!\\times 2!}$＝420通り。(2) MとOが各2個なので$\\frac{8!}{2!\\times 2!}$＝10080通り。',
      zh: '(1) b 有3个，c 有2个，因此有$\\frac{7!}{3!\\times 2!}$＝420种。(2) M 和 O 各有2个，因此有$\\frac{8!}{2!\\times 2!}$＝10080种。',
    },
  },
  {
    problemNo: 69,
    title: { ja: '条件に合う4人を選ぶ', zh: '选出符合条件的4个人' },
    estimatedSeconds: 430,
    stem: {
      ja: '大人6人、子ども4人から4人を選ぶ。次の選び方はそれぞれ何通りか。',
      zh: '从6名成人、4名孩子中选4人。下列条件下各有多少种选法？',
    },
    subproblems: [
      { ja: '(1) すべての選び方。', zh: '(1) 所有选法。' },
      { ja: '(2) 大人2人と子ども2人を選ぶ。', zh: '(2) 选2名成人和2名孩子。' },
      { ja: '(3) 子どもが少なくとも一人選ばれる。', zh: '(3) 至少选到一名孩子。' },
      { ja: '(4) 指定された a、b の二人をともに選ぶ。', zh: '(4) 选出的4人同时包含指定的两人 a 和 b。' },
      { ja: '(5) 指定された a、b について、a を選ぶが b は選ばない。', zh: '(5) 对指定的两人 a、b，选入 a 而不选 b。' },
    ],
    decisions: [
      {
        id: 'all-four-total',
        prompt: {
          ja: '(1) 4人の選び方は何通りか。',
          zh: '(1) 选出4个人有多少种选法？',
        },
        options: ['5040', '210', '90', '15'],
        feedback: [
          { ja: '選んだ人を並べる順を区別しています。', zh: '这个结果区分了所选人员的排列顺序。' },
          null,
          { ja: '人数の内訳を固定する条件がありません。', zh: '这题没有固定成人和孩子的人数。' },
          { ja: '10人全体から選びます。', zh: '从全部10个人中选择。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'combination-count',
        explanation: {
          ja: '10人から4人を順序なしで選び、${}_{10}\\mathrm{C}_{4}$＝210。',
          zh: '从10个人中不计顺序地选择4人，有${}_{10}\\mathrm{C}_{4}$＝210种。',
        },
      },
      {
        id: 'two-of-each-total',
        prompt: {
          ja: '(2) 大人2人と子ども2人を選ぶのは何通りか。',
          zh: '(2) 选2名成人和2个孩子，有多少种选法？',
        },
        options: ['210', '21', '15', '90'],
        feedback: [
          { ja: '大人・子どもの内訳を固定していません。', zh: '这个结果没有固定成人和孩子的人数。' },
          { ja: '大人の選び方と子どもの選び方を掛けます。', zh: '把选成人的选法数与选孩子的选法数相乘。' },
          { ja: '子どもの選択も数えます。', zh: '也要数选孩子的方法。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'group-selection',
        explanation: {
          ja: '大人の${}_{6}\\mathrm{C}_{2}$と子どもの${}_{4}\\mathrm{C}_{2}$の積で15×6＝90。',
          zh: '把成人的${}_{6}\\mathrm{C}_{2}$种选法与孩子的${}_{4}\\mathrm{C}_{2}$种选法相乘，15×6＝90。',
        },
      },
      {
        id: 'at-least-one-complement',
        prompt: {
          ja: '(3) 子どもが少なくとも一人いる選び方を全体から除くと、何が残るか。',
          zh: '(3) 从所有选法中去掉至少选到一个孩子的情况，剩下的是什么？',
        },
        options: [
          { ja: '大人だけの選び方', zh: '只选成人的情况' },
          { ja: '子どもがちょうど一人', zh: '恰好选到一个孩子的情况' },
          { ja: '子どもだけの選び方', zh: '只选孩子的情况' },
          { ja: '大人と子どもを各二人選ぶ場合', zh: '成人和孩子各选两人的情况' },
        ],
        feedback: [
          null,
          { ja: 'この組には子どもが一人いるので、除く側に入ります。', zh: '这一组有一个孩子，属于被排除的情况。' },
          { ja: 'この組にも子どもがいるので、除く側に入ります。', zh: '这一组也有孩子，属于被排除的情况。' },
          { ja: 'この組には子どもが二人いるので、除く側に入ります。', zh: '这一组有两个孩子，属于被排除的情况。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'complement-choice',
        explanation: {
          ja: '子どもが0人で、大人4人を選ぶ場合だけが残る。',
          zh: '只剩选到0个孩子、选了4名成人的情况。',
        },
      },
      {
        id: 'at-least-one-total',
        prompt: {
          ja: '(3) 子どもが少なくとも一人いる選び方は何通りか。',
          zh: '(3) 至少选到一个孩子的选法有多少种？',
        },
        options: ['15', '80', '195', '209'],
        feedback: [
          { ja: '大人だけの選び方です。', zh: '这是只选成人的选法数。' },
          { ja: '子どもがちょうど一人の場合だけです。', zh: '这个结果只计入了恰好选到一个孩子的情况。' },
          null,
          { ja: '全員大人の組も複数あります。', zh: '四个人全是成人的组也有多种。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'complement-choice',
        explanation: {
          ja: '全210から大人だけの${}_{6}\\mathrm{C}_{4}$＝15を引いて195。',
          zh: '从全部210种中，减去只选成人的${}_{6}\\mathrm{C}_{4}$＝15种，得到195种。',
        },
      },
      {
        id: 'both-fixed-count',
        prompt: {
          ja: '(4) aとbをどちらも含めると決めたあと、あと何人を選ぶか。',
          zh: '(4) 确定把 a 和 b 都选入后，还需要选几个人？',
        },
        options: ['1', '2', '3', '4'],
        feedback: [
          { ja: 'あと一人だけ選ぶとaとbを含めて3人です。', zh: '如果只再选一人，加上 a 和 b 总共只有3人。' },
          null,
          { ja: '二人が確定済みです。', zh: '已经确定了两个人。' },
          { ja: '残りの枠だけを数えます。', zh: '只数尚未确定的位置。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'fixed-selection',
        explanation: {
          ja: '4枠のうち2枠が確定し、残り8人から2人を選ぶ。',
          zh: '4个位置中已有2个确定了。因此从余下8人中再选2人。',
        },
      },
      {
        id: 'both-fixed-total',
        prompt: {
          ja: '(4) aとbをどちらも含めるのは何通りか。',
          zh: '(4) 选出的4人中同时包含 a 和 b 的选法有多少种？',
        },
        options: ['8', '56', '45', '28'],
        feedback: [
          { ja: '残り一人だけを選んでいます。', zh: '这个结果只从余下的人中选了一人。' },
          { ja: '残り3枠ではありません。', zh: '还没确定的位置不是3个。' },
          { ja: 'aとbを候補から外して8人です。', zh: '把 a 和 b 从候选名单中去掉后，还剩8个人。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'fixed-selection',
        explanation: {
          ja: '${}_{8}\\mathrm{C}_{2}$＝28通り。',
          zh: '${}_{8}\\mathrm{C}_{2}$＝28种。',
        },
      },
      {
        id: 'one-in-one-out',
        prompt: {
          ja: '(5) aを入れ、bは入れないと確定したあと、残る候補と枠はどれか。',
          zh: '(5) 确定选入 a、不选 b 后，还剩多少候选人和多少待选位置？',
        },
        options: [
          { ja: '8人から3人', zh: '从8人中选3人' },
          { ja: '9人から3人', zh: '从9人中选3人' },
          { ja: '8人から2人', zh: '从8人中选2人' },
          { ja: '9人から4人', zh: '从9人中选4人' },
        ],
        feedback: [
          null,
          { ja: 'bも候補から外します。', zh: '也要把 b 从候选人中去掉。' },
          { ja: 'bを入れる枠はありません。', zh: 'b 不占用所选的4个位置。' },
          { ja: 'aの分の枠がすでに決まっています。', zh: '给 a 的位置已经确定。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'fixed-selection',
        explanation: {
          ja: 'aとbを候補から除いて8人。4枠のうちaの分を除き、残り3枠。',
          zh: '把 a 和 b 从候选名单中去掉，还剩8个人。4个位置已经给了 a 一个，还剩3个。',
        },
      },
      {
        id: 'one-in-one-out-total',
        prompt: {
          ja: '(5) aを含みbを含まないのは何通りか。',
          zh: '(5) 选入 a 而不选 b 的选法有多少种？',
        },
        options: ['84', '28', '56', '336'],
        feedback: [
          { ja: 'bを候補に含んでいます。', zh: '这个结果把 b 也算作候选人。' },
          { ja: 'bまで選んだものとして枠を減らしています。', zh: '这个结果把 b 当成已经选入的人，又减少了一个位置。' },
          null,
          { ja: '残り3人の選び順を区別しています。', zh: '这个结果区分了所余3人的选取顺序。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'fixed-selection',
        explanation: {
          ja: '${}_{8}\\mathrm{C}_{3}$＝56通り。',
          zh: '${}_{8}\\mathrm{C}_{3}$＝56种。',
        },
      },
    ],
    summary: {
      ja: '(1) ${}_{10}\\mathrm{C}_{4}$＝210通り。(2) ${}_{6}\\mathrm{C}_{2}$×${}_{4}\\mathrm{C}_{2}$＝90通り。(3) 大人だけの${}_{6}\\mathrm{C}_{4}$＝15通りを除き195通り。(4) a、bを入れ、残り8人から2人で${}_{8}\\mathrm{C}_{2}$＝28通り。(5) aを入れてbを除き、残り8人から3人で${}_{8}\\mathrm{C}_{3}$＝56通り。',
      zh: '(1) ${}_{10}\\mathrm{C}_{4}$＝210种。(2) ${}_{6}\\mathrm{C}_{2}$×${}_{4}\\mathrm{C}_{2}$＝90种。(3) 去掉只选成人的${}_{6}\\mathrm{C}_{4}$＝15种，剩195种。(4) 选入 a、b，再从余下8人中选2人，${}_{8}\\mathrm{C}_{2}$＝28种。(5) 选入 a、排除 b，再从余下8人中选3人，${}_{8}\\mathrm{C}_{3}$＝56种。',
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

export const mathPracticeCountingCombinationsSource = buildSource('ja')
export const mathPracticeCountingCombinationsSourceZh = buildSource('zh')
