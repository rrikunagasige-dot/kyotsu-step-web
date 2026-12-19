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
    problemNo: 54,
    title: { ja: '二人の先生の席', zh: '两位老师的座位' },
    estimatedSeconds: 230,
    stem: {
      ja: '異なる先生2人と生徒8人が円形テーブルに座る。輪を回して一致する並びは同じとする。次の座り方はそれぞれ何通りか。',
      zh: '两位不同的老师和8名不同的学生围坐在圆桌旁。旋转后相同的排列算作同一种。下列坐法各有多少种？',
    },
    subproblems: [
      { ja: '(1) 先生二人が隣り合う。', zh: '(1) 两位老师相邻而坐。' },
      { ja: '(2) 先生二人が向かい合う。', zh: '(2) 两位老师相对而坐。' },
    ],
    decisions: [
      {
        id: 'neighbor-block',
        prompt: {
          ja: '(1) 隣り合う先生二人を一まとまりにすると、円に並べる単位は何個か。',
          zh: '(1) 把相邻的两位老师看作一组，围成一圈时一共有几个单位？',
        },
        options: ['8', '9', '10', '2'],
        feedback: [
          { ja: '生徒だけです。', zh: '这里只数了学生。' },
          null,
          { ja: '先生二人を一まとまりにします。', zh: '把两位老师合成一个单位。' },
          { ja: '先生の人数です。', zh: '2是老师的人数。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'teacher-block',
        explanation: {
          ja: '先生のまとまり1個と、生徒8人で9単位。',
          zh: '两位老师组成的1个单位，加上8名学生，共9个单位。',
        },
      },
      {
        id: 'neighbor-total',
        prompt: {
          ja: '(1) 先生二人が隣り合うのは何通りか。',
          zh: '(1) 两位老师相邻的坐法有多少种？',
        },
        options: ['40320', '725760', '362880', '80640'],
        feedback: [
          { ja: '二人の内部順を数えます。', zh: '还要数两位老师在组内的排列顺序。' },
          { ja: '9単位の全てに固定席を付けています。', zh: '这个结果为9个单位都指定了固定座位。' },
          { ja: '隣り合う条件がない全配置です。', zh: '这是不要求相邻时的全部坐法。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'teacher-block',
        explanation: {
          ja: '9単位の円順列8！に先生二人の内部順2を掛け、80640通り。',
          zh: '9个单位的圆排列有8！种，再乘上两位老师在组内的2种顺序，得到80640种。',
        },
      },
      {
        id: 'opposite-place',
        prompt: {
          ja: '(2) 一人目の先生を基準の席に置くと、もう一人が座れる席は何か所か。',
          zh: '(2) 把一位老师放在基准座位后，另一位老师能坐的位置有几个？',
        },
        options: ['1', '2', '8', '9'],
        feedback: [
          null,
          { ja: '円の左右どちらから半周しても同じ席に着きます。', zh: '沿圆周从左或右走半圈，都会到达同一个座位。' },
          { ja: '斜めの席も含めています。', zh: '这个结果包含了斜对面的位置。' },
          { ja: '空席の全てを数えています。', zh: '这个结果数了所有空座位。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'opposite-seats',
        explanation: {
          ja: '10席の円で基準席の向かいは一か所だけ。',
          zh: '一圈有10个座位，基准座位的正对面只有一个座位。',
        },
      },
      {
        id: 'opposite-total',
        prompt: {
          ja: '(2) 先生二人が向かい合うのは何通りか。',
          zh: '(2) 两位老师相对而坐的坐法有多少种？',
        },
        options: ['80640', '5040', '40320', '362880'],
        feedback: [
          { ja: '基準の先生と向かいの先生を改めて入れ替えています。', zh: '这个结果又把基准座位和正对面座位的两位老师交换了一次。' },
          { ja: '確定した先生の席を除いた後も、8人の生徒を並べます。', zh: '确定两位老师的座位后，仍要排列8名学生。' },
          null,
          { ja: '向かい合う条件を使っていません。', zh: '这个结果没有使用两位老师相对而坐的条件。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'opposite-seats',
        explanation: {
          ja: '先生の位置関係は決まったので、残り8席に生徒を置く8！＝40320通り。',
          zh: '两位老师的位置关系已确定。把8名学生安排到其余8个座位，有8！＝40320种。',
        },
      },
    ],
    summary: {
      ja: '(1) 先生二人を一まとまりにすると、9単位の円順列は8！通り。先生の内部順も区別し、8！×2＝80640通り。(2) 一人を基準にすると、もう一人の席は向かいの一か所。残る8席に生徒を並べ、8！＝40320通り。',
      zh: '(1) 两位老师组成一组，9个单位的圆排列有8！种，再区分组内两位老师的顺序，有8！×2＝80640种。(2) 固定一位老师，另一位老师只能坐正对面。把8名学生排到余下座位，有8！＝40320种。',
    },
  },
  {
    problemNo: 55,
    title: { ja: '大人と子どもの輪', zh: '成人和孩子围成一圈' },
    estimatedSeconds: 235,
    stem: {
      ja: '大人4人と子ども4人が手をつないで輪を作る。全員を区別し、回転して一致する並びは同じとする。次の並び方はそれぞれ何通りか。',
      zh: '4名成人和4个孩子手拉手围成一圈。每个人都不同，旋转后相同的排列算作同一种。下列排法各有多少种？',
    },
    subproblems: [
      { ja: '(1) 子ども4人が連続する。', zh: '(1) 4个孩子连续排列。' },
      { ja: '(2) 大人と子どもが交互に並ぶ。', zh: '(2) 成人和孩子交替排列。' },
    ],
    decisions: [
      {
        id: 'child-block-count',
        prompt: {
          ja: '(1) 連続する子どもを一まとまりにすると、円に並べる単位は何個か。',
          zh: '(1) 把相邻的4个孩子看作一组，围成一圈时一共有几个单位？',
        },
        options: ['5', '4', '8', '2'],
        feedback: [
          null,
          { ja: '子どものまとまりがまだ入っていません。', zh: '这个结果还没有计入孩子组成的那一组。' },
          { ja: '子ども一人ずつを別々の単位にしています。', zh: '这个结果把每个孩子都算成了单独的单位。' },
          { ja: '大人全員を一まとまりにする条件はありません。', zh: '题目没有要求把所有成人合成一组。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'child-block',
        explanation: {
          ja: '大人4人と子どものまとまり1個で計5単位。',
          zh: '4名成人加上孩子组成的1个单位，共5个单位。',
        },
      },
      {
        id: 'child-block-total',
        prompt: {
          ja: '(1) 子ども4人が連続するのは何通りか。',
          zh: '(1) 4个孩子连续排列的方法有多少种？',
        },
        options: ['24', '288', '2880', '576'],
        feedback: [
          { ja: 'まとまりの中の子どもも並べます。', zh: '还要计算这组孩子内部的排列方法。' },
          { ja: '子どもの並びを逆向きまでまとめる条件がありません。', zh: '题目没有要求把孩子顺序相反的排列合并。' },
          { ja: '5単位を固定席に置いています。', zh: '这个结果把5个单位安排到了固定座位上。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'child-block',
        explanation: {
          ja: '5単位を円に並べる4！と、子どもの内部順4！を掛けて576通り。',
          zh: '5个单位的圆排列有4！种，4个孩子组内的排列也有4！种。相乘得到576种。',
        },
      },
      {
        id: 'adult-circle-gaps',
        prompt: {
          ja: '(2) 大人4人を先に輪に並べたとき、大人と大人の間は何か所あるか。',
          zh: '(2) 先让4名成人围成一圈，相邻成人之间有几个空隙？',
        },
        options: ['3', '4', '5', '8'],
        feedback: [
          { ja: '輪の最後と最初の間を見落としています。', zh: '还要数一圈中最后一人与第一人之间的空隙。' },
          null,
          { ja: '一列に並べて両端も数えた場合です。', zh: '这是排成一列时把两端也算进去的结果。' },
          { ja: '全員を置いたときの人数です。', zh: '8是所有人都就位时的总人数。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'circle-gaps',
        explanation: {
          ja: '輪を一周すると、大人と次の大人の間が4か所ある。',
          zh: '绕一圈时，每名成人与下一名成人之间都有一个空隙，共4个。',
        },
      },
      {
        id: 'alternating-circle-total',
        prompt: {
          ja: '(2) 大人と子どもが交互に並ぶのは何通りか。',
          zh: '(2) 成人和孩子交替排列的方法有多少种？',
        },
        options: ['288', '576', '144', '24'],
        feedback: [
          { ja: '大人始まりと子ども始まりを別にしています。', zh: '这个结果把成人开头与孩子开头分别计算了。' },
          { ja: '大人の輪全体の回転をまとめていません。', zh: '这个结果没有合并旋转后相同的成人圆排列。' },
          null,
          { ja: '大人4人自体の円順列も数えます。', zh: '还要计算4名成人本身的圆排列。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'circle-gaps',
        explanation: {
          ja: '大人の円順列が3！、4か所への子どもの並べ方が4！。3！×4！＝144。',
          zh: '4名成人的圆排列有3！种，把4个孩子安排在4个空隙中的方法有4！种。3！×4！＝144。',
        },
      },
    ],
    summary: {
      ja: '(1) 子どものまとまりと大人4人を円に並べ、内部で子どもを並べる。4！×4！＝576通り。(2) 大人4人を円に並べて3！通り。円の4か所の間に子どもを入れる4！通りを掛け、144通り。',
      zh: '(1) 先排列成人和孩子组成的一组，再排列组内的孩子。4！×4！＝576种。(2) 成人的圆排列有3！种，4个孩子填入4个空隙有4！种。相乘得到144种。',
    },
  },
  {
    problemNo: 56,
    title: { ja: '8人から5人を選び、輪に並べる', zh: '从8人中选5人围成一圈' },
    estimatedSeconds: 175,
    stem: {
      ja: '8人から5人を選び、その5人が円形に並ぶ。回転して一致する配置は同じとする。',
      zh: '从8人中选出5人围成一圈。旋转后重合的排列算作同一种。',
    },
    subproblems: [
      { ja: 'どの5人を選ぶかも含めると、何通りあるか。', zh: '把选出哪5个人也考虑在内，共有多少种排法？' },
    ],
    decisions: [
      {
        id: 'choose-ordered-line',
        prompt: {
          ja: 'まず8人から5人を選んで一列に並べる方法は何通りか。',
          zh: '先从8人中选5人排成一列，有多少种方法？',
        },
        options: ['6720', '56', '120', '40320'],
        feedback: [
          null,
          { ja: '誰を選ぶかだけを数えています。', zh: '这个结果只选了人，还没有排列。' },
          { ja: '選ぶ5人が決まっている場合です。', zh: '这是5个人已选定时的排列数。' },
          { ja: '8人全員を並べています。', zh: '这个结果排列了全部8个人。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'ordered-selection',
        explanation: {
          ja: '先頭から候補が8、7、6、5、4通り。積は6720。',
          zh: '从首位开始，可选人数依次是8、7、6、5、4。乘积为6720。',
        },
      },
      {
        id: 'circle-duplicate-count',
        prompt: {
          ja: '同じ輪は、列の最初に置く人を変えると何通りの列に対応するか。',
          zh: '改变排在第一个位置的人，同一个圆排列可以对应多少种直线排列？',
        },
        options: ['8', '10', '5', '2'],
        feedback: [
          { ja: '候補者の人数です。', zh: '8是所有候选人的人数。' },
          { ja: '逆向きの並びまで含めています。', zh: '这个结果还算了反向排列。' },
          null,
          { ja: '輪にいる一人ずつを列の最初にできます。', zh: '圈中的每个人都可以作为直线排列的第一人。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'rotation-equivalence',
        explanation: {
          ja: '輪に並んだ5人がそれぞれ先頭になれるので5列。',
          zh: '围成一圈的5个人都可以作为首位，因此对应5种直线排列。',
        },
      },
      {
        id: 'choose-circle-total',
        prompt: {
          ja: '8人から選んだ5人を円形に並べるのは何通りか。',
          zh: '从8人中选5人围成一圈，有多少种排法？',
        },
        options: ['6720', '1344', '840', '24'],
        feedback: [
          { ja: '回転で重複した列も含みます。', zh: '这个结果还包含旋转后重复的直线排列。' },
          null,
          { ja: '8人ではなく実際に輪にいる5人から始点を選べます。', zh: '起点从已经在圈里的5个人中选，不是从8个人中选。' },
          { ja: '5人がすでに決まった場合の円順列です。', zh: '这是已经选定5人之后的圆排列数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'circular-permutation',
        explanation: {
          ja: '6720÷5＝1344通り。',
          zh: '6720÷5＝1344种。',
        },
      },
    ],
    summary: {
      ja: '8人から5人を選んで一列に並べると8×7×6×5×4＝6720通り。同じ輪は5通りの始点に対応するので、6720÷5＝1344通り。',
      zh: '从8人中选5人排成一列，有8×7×6×5×4＝6720种。同一个圆排列对应5个起点，所以6720÷5＝1344种。',
    },
  },
  {
    problemNo: 57,
    title: { ja: '7色の玉を首飾りにする', zh: '用7种颜色的珠子做项链' },
    estimatedSeconds: 180,
    stem: {
      ja: '色の異なる玉7個をすべて使い、糸でつないで輪の首飾りを作る。回転や裏返しで重なる首飾りを同じとする。',
      zh: '用线把7颗不同颜色的珠子全部串起来做成环形项链。旋转或翻面后能重合的项链算作同一种。',
    },
    subproblems: [
      { ja: '首飾りの作り方は何通りか。', zh: '有多少种做项链的方法？' },
    ],
    decisions: [
      {
        id: 'rotate-necklace',
        prompt: {
          ja: '一つの色を基準にして回転の重複をまとめた段階で、並び方は何通りか。',
          zh: '选定一种颜色作基准，只合并旋转后相同的排列，有多少种排列？',
        },
        options: ['5040', '360', '720', '120'],
        feedback: [
          { ja: '回転の重複が残っています。', zh: '这个结果仍包含旋转后相同的排列。' },
          { ja: '裏返しまでまとめた場合です。', zh: '这是再合并翻面后相同的排列所得的数量。' },
          null,
          { ja: '基準以外の6色をすべて並べます。', zh: '要排列基准色以外全部6种颜色。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'rotation-equivalence',
        explanation: {
          ja: '基準以外の6色を並べるので6！＝720通り。',
          zh: '排列基准色以外的6种颜色，有6！＝720种。',
        },
      },
      {
        id: 'necklace-reversal',
        prompt: {
          ja: '基準色をそろえたまま首飾りを裏返したとき、残る6色の時計回りの順序はどうなるか。',
          zh: '翻转项链后，让基准色仍处于同一位置，其余6种颜色的顺时针顺序会怎样变化？',
        },
        options: [
          { ja: '逆になります', zh: '变成相反的顺序' },
          { ja: '一色おきに入れ替わります', zh: '隔一个颜色交换一次' },
          { ja: '変わりません', zh: '顺序保持不变' },
          { ja: '先頭の色だけが一つ後ろにずれます', zh: '只有排在最前的一种颜色移到下一个位置' },
        ],
        feedback: [
          null,
          { ja: '全体の向きを反対にします。', zh: '整圈的方向都会反过来。' },
          { ja: '基準の両隣を比べます。', zh: '比较基准色左右相邻的颜色。' },
          { ja: '回転のずれと裏返しを区別します。', zh: '要区分旋转造成的位置偏移和翻面。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'necklace-reversal',
        explanation: {
          ja: '基準の両隣が入れ替わり、残り6色を読む順序は全体が逆になる。',
          zh: '基准色两侧相邻的颜色互换了，其余6种颜色的读取顺序也全部反过来。',
        },
      },
      {
        id: 'necklace-total',
        prompt: {
          ja: '首飾りの作り方は何通りか。',
          zh: '可以做出多少种项链？',
        },
        options: ['720', '2520', '180', '360'],
        feedback: [
          { ja: '裏返して一致する並びをまとめていません。', zh: '这个结果未合并翻面后相同的排列。' },
          { ja: '回転の分が残っています。', zh: '这个结果仍包含旋转后相同的排列。' },
          { ja: '裏返しによる対応を二重に除いています。', zh: '这个结果把翻面造成的重复排除了两次。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'necklace-permutation',
        explanation: {
          ja: '全て異なる色なので、残る並びが逆順と同じにはならない。720通りを二つずつ組にして360通り。',
          zh: '所有颜色都不同，余下的排列和它的逆序一定不同。把720种排列两两配成一组，得到360种。',
        },
      },
    ],
    summary: {
      ja: '基準色を固定した円順列は6！＝720通り。残り6色の順とその逆順を一組にすると、720÷2＝360通り。',
      zh: '固定基准色后，圆排列有6！＝720种。把余下6种颜色的顺序及其逆序配对，得到720÷2＝360种。',
    },
  },
  {
    problemNo: 58,
    title: { ja: '立方体の6面を異なる色で塗る', zh: '给立方体的6个面涂不同的颜色' },
    estimatedSeconds: 180,
    stem: {
      ja: '立方体の6面を赤・青・黄・緑・紫・白で一面ずつ塗る。立方体を回転して一致する配色は同じとする。',
      zh: '将立方体的6个面分别涂成红、蓝、黄、绿、紫、白，每种颜色各用一次。旋转后重合的配色算作同一种。',
    },
    subproblems: [
      { ja: '立方体の塗り方は何通りか。', zh: '立方体共有多少种涂法？' },
    ],
    decisions: [
      {
        id: 'cube-opposite-choice',
        prompt: {
          ja: '決めた1色を上面に固定した。下面の色は何通りか。',
          zh: '选定一种颜色固定在上面。下面有几种颜色可选？',
        },
        options: ['4', '5', '6', '1'],
        feedback: [
          { ja: '側面の枚数です。', zh: '4是侧面的个数。' },
          null,
          { ja: '上面に使った色も含めています。', zh: '这个结果还包含上面已经用过的颜色。' },
          { ja: '下面の位置は一つでも、使える色は一つには決まりません。', zh: '下面虽然只有一个位置，但可以选不同的颜色。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'cube-opposite-face',
        explanation: {
          ja: '上面の色以外の5色が下面の候補。',
          zh: '除了上面用过的颜色，其余5种颜色都可以用在下面。',
        },
      },
      {
        id: 'cube-side-orbit',
        prompt: {
          ja: '下面の色まで決めた。上面・下面を保って鉛直軸のまわりに回すと一致する配色を同じとして、側面4色の並べ方は何通りか。',
          zh: '下面的颜色也确定了。保持上、下面不变，绕竖直轴旋转后相同的配色算作同一种。四个侧面的颜色有多少种排法？',
        },
        options: ['24', '12', '6', '3'],
        feedback: [
          { ja: '四つの側面を固定した位置として区別した数です。回転で一致する並びをまとめます。', zh: '这是把四个侧面当成四个固定位置时的排列数。还要合并旋转后相同的排列。' },
          { ja: '180度のほか、90度や270度の回転も同じとします。', zh: '除了180度旋转，也要合并旋转90度或270度后相同的配色。' },
          null,
          { ja: '回転と鏡映を区別します。', zh: '应当区分旋转和镜像。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'cube-side-rotation',
        explanation: {
          ja: '残り4色は円順列。側面の一色を基準にそろえると3！＝6通り。',
          zh: '余下4种颜色作圆排列。把其中一种侧面颜色放在基准位置，有3！＝6种排法。',
        },
      },
      {
        id: 'cube-total',
        prompt: {
          ja: '立方体の塗り方は何通りか。',
          zh: '立方体有多少种涂法？',
        },
        options: ['30', '120', '15', '180'],
        feedback: [
          null,
          { ja: '上下面を決めた後の側面を固定席のように数えています。', zh: '这个结果在确定上、下面之后，又把侧面当成固定座位来排列。' },
          { ja: '鏡映まで同じとしています。', zh: '这个结果也把镜像算成了同一种涂法。' },
          { ja: '上面の固定色を選び直しています。', zh: '这个结果又重新选择了已经固定在上面的颜色。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'cube-colors',
        explanation: {
          ja: '下面は5色のいずれか、各々で側面は6通り。5×6＝30。',
          zh: '下面有5种颜色可选，每种情况下侧面有6种排列。5×6＝30。',
        },
      },
    ],
    summary: {
      ja: '上面の色を一つに固定すると下面は残り5色から選べる。4側面は鉛直軸回りの回転で一致するものをまとめて3！＝6通り。したがって5×6＝30通り。',
      zh: '固定上面的一种颜色后，下面有5种颜色可选。四个侧面绕竖直轴旋转后相同的配色只计一次，所以有3！＝6种。共5×6＝30种。',
    },
  },
  {
    problemNo: 59,
    title: { ja: '正三角柱を回すと変わる面の順序', zh: '正三棱柱旋转后各面的顺序' },
    estimatedSeconds: 225,
    stem: {
      ja: '正三角柱の5面を青・白・赤・黄・緑で一面ずつ塗る。回転して重なる配色は同じとし、上下を返して重なる置き方も数え直さない。',
      zh: '将正三棱柱的5个面分别涂成蓝、白、红、黄、绿，每种颜色各用一次。旋转后能重合的配色算作同一种，上下翻转后重合的摆放方式也只计一次。',
    },
    subproblems: [
      { ja: '正三角柱の塗り方は何通りか。', zh: '正三棱柱共有多少种涂法？' },
    ],
    decisions: [
      {
        id: 'prism-ordered-bases',
        prompt: {
          ja: '仮に上と下を区別して、二つの底面へ異なる色を置く方法は何通りか。',
          zh: '暂时区分上、下两个底面，给两个底面涂上不同颜色，有多少种涂法？',
        },
        options: ['10', '25', '40', '20'],
        feedback: [
          { ja: '上と下を区別せずに選んでいます。', zh: '这个结果只选了两种颜色，没有区分上面和下面。' },
          { ja: '同じ色を両方に使っています。', zh: '这个结果允许两个底面用相同的颜色。' },
          { ja: '側面の並べ方まで含みます。', zh: '这个结果还数了侧面颜色的排列。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'prism-ordered-bases',
        explanation: {
          ja: '上面5通り、下面4通り。順を区別した二つの底面は20通り。',
          zh: '上面的底面有5种颜色可选，下面的底面有4种。区分上、下两个底面的颜色选择共有20种。',
        },
      },
      {
        id: 'prism-flip-coupling',
        prompt: {
          ja: '立体の中心を通り、三角形の底面の対称軸に平行な横向きの軸で半回転させて上下を返す。同じ上からの視点で比べると、底面と側面はどうなるか。',
          zh: '沿一条经过棱柱中心、平行于底面三角形对称轴的横轴旋转半周，使上下翻转。从同样的上方视角比较，两个底面和侧面有怎样的变化？',
        },
        options: [
          { ja: '底面だけが入れ替わり、側面の周回順は同じです', zh: '两个底面互换，侧面的环绕顺序不变' },
          { ja: '底面が入れ替わり、側面の周回順も逆になります', zh: '两个底面互换，侧面的环绕顺序也反过来' },
          { ja: '底面は変わらず、側面の周回順だけが逆になります', zh: '两个底面不变，只有侧面的环绕顺序反过来' },
          { ja: '底面も側面の周回順も変わりません', zh: '两个底面与侧面的环绕顺序都不变' },
        ],
        feedback: [
          { ja: '上から見た側面の順序も確かめます。', zh: '还要检查从上方看到的侧面顺序。' },
          null,
          { ja: '上下を返すので二つの底面が入れ替わります。', zh: '由于上下翻转，两个底面互换了。' },
          { ja: '上下の位置を比べます。', zh: '比较上下两个底面的位置。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'prism-half-turn',
        explanation: {
          ja: '上下の入れ替えと側面の逆順が同じ半回転で起こる。',
          zh: '在同一次半周旋转中，上、下两个底面互换，侧面的环绕顺序也随之反过来。',
        },
      },
      {
        id: 'prism-total',
        prompt: {
          ja: '正三角柱の塗り方は何通りか。',
          zh: '正三棱柱有多少种涂法？',
        },
        options: ['40', '10', '20', '60'],
        feedback: [
          { ja: '上下を返して重なる配色が残っています。', zh: '这个结果还包含上下翻转后重合的配色。' },
          { ja: '上と下の入れ替えと側面の反転を別々に除いています。', zh: '这个结果把底面互换和侧面顺序反转的重复分别排除了一次。' },
          null,
          { ja: '上下を返す操作に加え、縦軸回りの120度刻みの回転もまとめます。', zh: '除了上下翻转，还要合并绕竖直轴每转120度后相同的配色。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'prism-colors',
        explanation: {
          ja: '上・下を区別した底面20通りに側面の円順列2！を掛ける。上下を返す一操作で2つずつ組になるため20×2÷2＝20。',
          zh: '区分上、下两个底面时有20种选色方法，再乘上侧面的2！种圆排列。一次上下翻转就会把这些配色两两配成一组，得到20×2÷2＝20种涂法。',
        },
      },
    ],
    summary: {
      ja: '上・下を区別した底面の選び方は5×4＝20通り。固定した上下の組ごとに3側面の円順列は2！通り。横向きの軸で半回転すると上下の底面と側面の順が同時に入れ替わるので、回転で重なる配色をまとめた塗り方は20×2÷2＝20通り。',
      zh: '区分上、下两个底面时，底面颜色的选择有5×4＝20种。每种底面选择下，三个侧面的圆排列有2！种。绕横轴旋转半周时，两个底面交换，侧面顺序也同时反过来。合并旋转后相同的配色后，涂法共有20×2÷2＝20种。',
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

export const mathPracticeCountingCircularSolidsSource = buildSource('ja')
export const mathPracticeCountingCircularSolidsSourceZh = buildSource('zh')
