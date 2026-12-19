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
    problemNo: 47,
    title: { ja: '六角形を6色に塗り分ける', zh: '用6种颜色给正六边形涂色' },
    estimatedSeconds: 200,
    stem: {
      ja: '正六角形を中心と各頂点を結ぶ線で6等分する。回転して一致する塗り方は同じとする。',
      zh: '用连接中心和各顶点的线把正六边形分成6个全等的区域。旋转后能完全重合的配色算作同一种。',
    },
    subproblems: [
      { ja: '異なる6色を一度ずつ使って塗り分ける方法は何通りか。', zh: '6种不同的颜色各用一次，有多少种涂法？' },
    ],
    decisions: [
      {
        id: 'rotation-rule',
        prompt: {
          ja: '二つの配色を同じ塗り方とみなすのはどんなときか。',
          zh: '两种配色在什么情况下算作同一种涂法？',
        },
        options: [
          { ja: '使った色の数が同じである', zh: '使用的颜色种数相同' },
          { ja: '裏返したときだけ一致する', zh: '只有翻面后能完全重合' },
          { ja: '回転させてすべての位置の色が一致する', zh: '旋转后每个位置上的颜色都相同' },
          { ja: '隣り合う一組の色だけが一致する', zh: '只有一对相邻区域的颜色相同' },
        ],
        feedback: [
          { ja: '色を置く位置の関係も比べます。', zh: '还要比较各颜色所处位置的关系。' },
          { ja: '原題で指定された回転を考えます。', zh: '按原题指定的方式，考虑旋转。' },
          null,
          { ja: '一組だけでなく全ての位置を比べます。', zh: '要比较所有位置，只比较一对相邻区域还不够。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'rotation-equivalence',
        explanation: {
          ja: '図形を回して、6色全てが対応する配色を一つに数える。',
          zh: '旋转图形后，如果6种颜色在对应位置完全一致，就算作同一种配色。',
        },
      },
      {
        id: 'anchor-color',
        prompt: {
          ja: '回転で重複する数え方を避けるため、最初に何を一か所へ固定するか。',
          zh: '为了避免重复计算旋转后相同的配色，首先要把什么固定在一个位置上？',
        },
        options: [
          { ja: '特定の1色を一か所に固定する', zh: '固定某一种指定的颜色' },
          { ja: '特定の2色を隣り合わせて固定する', zh: '把两种指定的颜色相邻固定' },
          { ja: '好きな配色を選んで6色すべてを固定する', zh: '任选一种配色，把6种颜色都固定' },
          { ja: '各色を一度ずつ別々に固定して全て足す', zh: '分别固定每一种颜色，再把结果全部相加' },
        ],
        feedback: [
          null,
          { ja: '二色が隣り合わない配置を落とします。', zh: '这样会漏掉这两种颜色不相邻的配色。' },
          { ja: '一つの配色しか残りません。', zh: '这样只剩一种配色。' },
          { ja: '同じ配色を固定色の選び方ごとに重ねて数えます。', zh: '每种配色会在不同基准颜色下重复计算。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'rotation-anchor',
        explanation: {
          ja: '例えば赤を決めて右上の一区画にそろえる。どの配色も回転でこの位置に赤を置ける。',
          zh: '例如选定红色，把它统一放在右上方的一个区域。任意配色都能旋转到红色位于这里。',
        },
      },
      {
        id: 'hexagon-total',
        prompt: {
          ja: 'この方法で数えると、塗り方は何通りか。',
          zh: '按这个方法，有多少种涂法？',
        },
        options: ['720', '60', '240', '120'],
        feedback: [
          { ja: '回転で一致するものをまとめていません。', zh: '这个结果没有把旋转后相同的配色合并。' },
          { ja: '鏡映までまとめています。', zh: '这个结果还合并了镜像配色。' },
          { ja: '120度ずつ回して一致する3姿勢だけでまとめています。60度ずつ回して一致する6姿勢すべてをまとめます。', zh: '这个结果只合并每次旋转120度得到的3种摆放方式。应把每次旋转60度得到的全部6种摆放方式合并。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'circular-permutation',
        explanation: {
          ja: '固定した1色のほかは時計回りに5色を並べる。5！＝120通り。',
          zh: '固定一种颜色后，其余5种颜色按顺时针排列。有5！＝120种。',
        },
      },
    ],
    summary: {
      ja: '特定の1色を一つの位置にそろえると、回転で一致する配色を一度ずつ数えられる。残る5色を時計回りに並べて5！＝120通り。',
      zh: '把指定的一种颜色统一放在一个位置，就能把旋转后相同的配色各数一次。剩下5种颜色按顺时针排列，有5！＝120种。',
    },
  },
  {
    problemNo: 48,
    title: { ja: '8人が輪を作る', zh: '8个人围成一圈' },
    estimatedSeconds: 130,
    stem: {
      ja: '異なる8人が手をつないで輪を作る。輪全体の回転で一致する配置を同じとする。',
      zh: '8个不同的人手拉手围成一圈。旋转整圈后完全相同的排列算作同一种。',
    },
    subproblems: [
      { ja: '輪を作る方法は何通りか。', zh: '围成一圈有多少种排法？' },
    ],
    decisions: [
      {
        id: 'circle-anchor',
        prompt: {
          ja: '輪を回すと一致する並びを1回だけ数えるには、どのように基準を決めるか。',
          zh: '为了把旋转后相同的排列只数一次，应怎样确定基准？',
        },
        options: [
          { ja: '空席を一つ決める', zh: '指定一个空位' },
          { ja: '特定の一人を一定の位置に置く', zh: '把某个指定的人放在固定位置' },
          { ja: '右隣の人まで決めてしまう', zh: '连基准人物右边的人也指定' },
          { ja: '一人でなく全員の位置を先に決める', zh: '事先确定所有人的位置' },
        ],
        feedback: [
          { ja: '8人全員が輪に入ります。', zh: '8个人都要围成一圈。' },
          null,
          { ja: '右隣が別の人になる配置も必要です。', zh: '还要考虑右边站着其他人的排列。' },
          { ja: '残りの人を並べ替えて数えます。', zh: '需要排列其余的人，再数这些排列。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'rotation-anchor',
        explanation: {
          ja: '特定の一人を基準に、残る7人の時計回りの順序を数える。',
          zh: '以指定的一人为基准，数其余7个人按顺时针排列的方式。',
        },
      },
      {
        id: 'circle-total',
        prompt: {
          ja: '8人の輪は何通りか。',
          zh: '8个人围成一圈，有多少种排法？',
        },
        options: ['5040', '40320', '2520', '720'],
        feedback: [
          null,
          { ja: '始点の8通りを区別しています。', zh: '这个结果把8个起点区分开来。' },
          { ja: '逆向きまでまとめています。', zh: '这个结果还把相反方向的排列合并了。' },
          { ja: '残る7人を並べます。', zh: '要排列余下的7个人。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'circular-permutation',
        explanation: {
          ja: '特定の一人を固定して7！＝5040通り。',
          zh: '固定一人，其余7个人有7！＝5040种排法。',
        },
      },
    ],
    summary: {
      ja: '特定の一人を基準にすると、残る7人の時計回りの並びを数えればよい。7！＝5040通り。',
      zh: '以指定的一人为基准，只需数其余7个人按顺时针排列的方式。有7！＝5040种。',
    },
  },
  {
    problemNo: 49,
    title: { ja: '同じ数字を繰り返して3桁を作る', zh: '允许数字重复的三位整数' },
    estimatedSeconds: 120,
    stem: {
      ja: '1〜6の数字を使う。同じ数字を繰り返し使ってもよい。',
      zh: '使用1至6这6个数字。同一个数字可以重复使用。',
    },
    subproblems: [
      { ja: '3桁の整数は何個できるか。', zh: '可以组成多少个三位整数？' },
    ],
    decisions: [
      {
        id: 'repeat-digit',
        prompt: {
          ja: '百の位に1を置いた後、十の位に置ける数字はいくつあるか。',
          zh: '百位放1后，十位上可以用几个不同的数字？',
        },
        options: ['1', '5', '6', '4'],
        feedback: [
          { ja: '1も使えますが、ほかの数字も選べます。', zh: '十位可以再用1，也可以用其他数字。' },
          { ja: '1を除いています。', zh: '这个结果把1排除了。' },
          null,
          { ja: '選んだ数字も使える条件です。', zh: '题目允许再次使用已经用过的数字。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'repetition-allowed',
        explanation: {
          ja: '使った1も、使っていない2〜6も置ける。6候補。',
          zh: '已经用过的1和还没用过的2至6都能放在十位，共6个候选数字。',
        },
      },
      {
        id: 'repeat-digit-total',
        prompt: {
          ja: '3桁の整数は何個か。',
          zh: '可以组成多少个三位整数？',
        },
        options: ['120', '216', '18', '36'],
        feedback: [
          { ja: '同じ数字を繰り返さないときの数です。', zh: '这是不允许重复数字时的数量。' },
          null,
          { ja: '3桁の候補を足しています。', zh: '这个结果把各位的候选数相加了。' },
          { ja: '3桁目の選択を含めます。', zh: '还要考虑第三个数位的选法。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'repeated-permutation',
        explanation: {
          ja: '各桁が6通りなので6×6×6＝216個。',
          zh: '每个数位都有6种选法，所以有6×6×6＝216个。',
        },
      },
    ],
    summary: {
      ja: '数字を繰り返し使えるので、各桁で独立に6個から選べる。6×6×6＝216個。',
      zh: '数字可以重复使用，每个数位都能独立地从6个数字中选择。有6×6×6＝216个。',
    },
  },
  {
    problemNo: 50,
    title: { ja: '5人のじゃんけん', zh: '5个人猜拳' },
    estimatedSeconds: 120,
    stem: {
      ja: '異なる5人が1回ずつじゃんけんをする。',
      zh: '5个不同的人各猜拳一次。',
    },
    subproblems: [
      { ja: '誰がどの手を出すかで区別すると、何通りか。', zh: '按每个人所出的手势来区分，有多少种出法？' },
    ],
    decisions: [
      {
        id: 'hand-unit',
        prompt: {
          ja: '異なる手を出した二人の手を交換した場合はどう数えるか。',
          zh: '如果交换两个出了不同手势的人所出的手势，应怎样计数？',
        },
        options: [
          { ja: '人数が同じなら同じ出し方になる', zh: '只要人数相同，就总算同一种出法' },
          { ja: '勝敗が同じなら同じ出し方になる', zh: '只要胜负相同，就算同一种出法' },
          { ja: '交換した出し方はすべて除く', zh: '只要交换过手势，就一律不计入' },
          { ja: '誰がどの手を出したかが変わるので、別の出し方になる', zh: '交换两个不同手势后，算另一种出法' },
        ],
        feedback: [
          { ja: '誰がどの手を出したかを比べます。', zh: '要比较每个人各出了什么手势。' },
          { ja: '勝敗を求めていません。', zh: '题目不要求计算胜负。' },
          { ja: '交換後も全員が出せる手です。', zh: '交换后的手势也都是每个人可以出的。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'person-assignment',
        explanation: {
          ja: '出した人と手の組を比べる。例えばPがグー、Qがパーの場合と、Pがパー、Qがグーの場合は別。',
          zh: '要比较人与手势的对应关系。例如，P 出石头、Q 出布，与 P 出布、Q 出石头，是两种不同的出法。',
        },
      },
      {
        id: 'hands-total',
        prompt: {
          ja: '5人が出す手の組は何通りか。',
          zh: '5个人各自所出的手势共有多少种搭配？',
        },
        options: ['243', '15', '125', '81'],
        feedback: [
          null,
          { ja: '5人の候補数を足しています。', zh: '这个结果把5个人各自的候选数相加了。' },
          { ja: '1人あたり3種類の手から選びます。', zh: '每个人都从3种手势中选择。' },
          { ja: '5人目も3通りから選びます。', zh: '第5个人也有3种手势可选。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'repeated-permutation',
        explanation: {
          ja: '人ごとに3通りを選び、3^5＝243通り。',
          zh: '每个人有3种选法，共3^5＝243种。',
        },
      },
    ],
    summary: {
      ja: '5人のそれぞれがグー・チョキ・パーの3種類から一つ選ぶ。$3^5=243$ 通り。',
      zh: '5个人各从石头、剪刀、布三种手势中选一种。共有 $3^5=243$ 种。',
    },
  },
  {
    problemNo: 51,
    title: { ja: '○と×で作る記号列', zh: '用○与×组成符号串' },
    estimatedSeconds: 240,
    stem: {
      ja: '○（丸）と×（ばつ）の2種類の記号を、重複を許して並べる。次の並べ方はそれぞれ何通りか。',
      zh: '用○（圆圈）和×（叉号）两种符号排列，允许重复使用。下列情况各有多少种排法？',
    },
    subproblems: [
      { ja: '(1) 記号を6個並べる。', zh: '(1) 排列6个符号。' },
      { ja: '(2) 記号を1個以上6個以下並べる。', zh: '(2) 排列1个至6个符号。' },
    ],
    decisions: [
      {
        id: 'fixed-length-total',
        prompt: {
          ja: '(1) 長さ6の記号列は何通りか。',
          zh: '(1) 长度为6的符号串有多少种？',
        },
        options: ['12', '36', '64', '32'],
        feedback: [
          { ja: '各位置の候補を足しています。', zh: '这个结果把各位置的候选数相加了。' },
          { ja: '2種類が6位置なので6²ではありません。', zh: '有6个位置，每个位置有2种选法，所以不是6²。' },
          null,
          { ja: '6番目の選択も掛けます。', zh: '还要乘上第6个位置的选法数。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'symbol-sequence',
        explanation: {
          ja: '6か所で○・×を選ぶので2^6＝64通り。',
          zh: '每个位置选圆圈或叉号，共有6个位置，所以是2^6＝64种。',
        },
      },
      {
        id: 'length-range',
        prompt: {
          ja: '(2) 数える長さの範囲はどれか。',
          zh: '(2) 应计入哪些长度？',
        },
        options: [
          { ja: '0〜6', zh: '0至6' },
          { ja: '1〜5', zh: '1至5' },
          { ja: '長さ6だけ', zh: '只有长度6' },
          { ja: '1〜6', zh: '1至6' },
        ],
        feedback: [
          { ja: '長さ0を含めています。', zh: '这个选项包含了长度0。' },
          { ja: '6個の場合も含めます。', zh: '长度为6的情况也要计入。' },
          { ja: '6個より短くてもかまいません。', zh: '长度也可以小于6。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'sequence-length',
        explanation: {
          ja: '長さは1・2・3・4・5・6。それぞれ異なる記号列として数える。',
          zh: '长度可以是1、2、3、4、5或6。不同长度的符号串分别计数。',
        },
      },
      {
        id: 'length-combine',
        prompt: {
          ja: '(2) 異なる長さごとに求めた通り数をどうまとめるか。',
          zh: '(2) 怎样合并按不同长度分别得到的数量？',
        },
        options: [
          { ja: '長さごとの通り数を足す', zh: '把每种长度的数量相加' },
          { ja: '長さごとの通り数を掛ける', zh: '把每种长度的数量相乘' },
          { ja: '長さ6の通り数だけを使う', zh: '只取长度为6的数量' },
          { ja: '長さを区別せず同じ記号数ならまとめる', zh: '不区分长度，只要相同符号的个数相同就合并' },
        ],
        feedback: [
          null,
          { ja: '長さごとに記号列を1つずつ選んだ組を数えています。ここで数えるのは記号列1つです。', zh: '相乘数的是从每种长度各选一个符号串得到的组合。这里每次只数一个符号串。' },
          { ja: '短い列も含めます。', zh: '较短的符号串也要计入。' },
          { ja: '並びの長さや順序も区別します。', zh: '要区分符号串的长度和符号的排列顺序。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'sum-rule',
        explanation: {
          ja: '一つの列に長さは一つだけ。長さが異なる場合は重ならないので足す。',
          zh: '每个符号串只有一个长度。不同长度的情况互不重叠，因此要相加。',
        },
      },
      {
        id: 'variable-length-total',
        prompt: {
          ja: '(2) 記号列は全部で何通りか。',
          zh: '(2) 符号串一共有多少种？',
        },
        options: ['127', '126', '64', '62'],
        feedback: [
          { ja: '空の列を含めています。', zh: '这个结果把空串也算进去了。' },
          null,
          { ja: '長さ6だけです。', zh: '这个结果只数了长度为6的符号串。' },
          { ja: '長さ6の64も加えます。', zh: '还要加上长度为6的64种。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'symbol-sequence',
        explanation: {
          ja: '2＋4＋8＋16＋32＋64＝126通り。',
          zh: '2＋4＋8＋16＋32＋64＝126种。',
        },
      },
    ],
    summary: {
      ja: '(1) 6か所で丸・ばつのどちらかを選ぶので $2^6=64$ 通り。(2) 長さ1〜6の記号列の通り数を足す。2＋4＋8＋16＋32＋64＝126通り。',
      zh: '(1) 6个位置各选圆圈或叉号，因此有 $2^6=64$ 种。(2) 把长度为1至6的符号串数量相加，2＋4＋8＋16＋32＋64＝126种。',
    },
  },
  {
    problemNo: 52,
    title: { ja: '7人を部屋A・Bに入れる', zh: '把7个人分到A、B房间' },
    estimatedSeconds: 170,
    stem: {
      ja: '異なる7人を名前の付いた部屋A・Bに入れる。空室ができてもよい。',
      zh: '将7个不同的人分到 A、B 两个房间，允许有空房间。',
    },
    subproblems: [
      { ja: '7人の入れ方は何通りか。', zh: '分配这7个人的方法有多少种？' },
    ],
    decisions: [
      {
        id: 'empty-room',
        prompt: {
          ja: '全員がAに入り、Bが空になる場合をどう扱うか。',
          zh: '所有人都进入 A 房间、B 房间为空时，应怎样计数？',
        },
        options: [
          { ja: '入れ方に含める', zh: '计入这种分配' },
          { ja: '空室があるので除く', zh: '有空房间，所以排除' },
          { ja: '2部屋とも空になる場合にだけ含める', zh: '只有两个房间都没人时才计入' },
          { ja: '少なくとも一人をBへ移した後で含める', zh: '至少把一个人移入 B 房间后才计入' },
        ],
        feedback: [
          null,
          { ja: '空室があってよい条件です。', zh: '题目允许有空房间。' },
          { ja: '7人を全員どこかへ入れる条件です。', zh: '7个人都必须分配到某个房间。' },
          { ja: 'Bに誰も入らなくてもかまいません。', zh: 'B 房间可以一个人也没有。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'empty-room',
        explanation: {
          ja: '全員がAに入る配置も、空室を許す条件を満たす。',
          zh: '所有人都进 A 房间，这种分配也满足允许空房间的条件。',
        },
      },
      {
        id: 'named-room-unit',
        prompt: {
          ja: '全員の入る部屋をAとBで入れ替えた配置は、元の配置とどう数えるか。',
          zh: '把每个人所在的房间在 A 与 B 之间对调后，与原来的分配相比，应怎样计数？',
        },
        options: [
          { ja: '同じ人がいるので同じ配置になる', zh: '还是同样的人，所以算同一种' },
          { ja: '両室に人がいるなら同じ配置になる', zh: '如果两个房间都有人，就算同一种' },
          { ja: '一人ずつの部屋が変わるので別の配置になる', zh: '每个人的房间变了，算另一种' },
          { ja: '空室がある場合だけ別の配置になる', zh: '只有出现空房间时才算另一种' },
        ],
        feedback: [
          { ja: '部屋に名前が付いています。', zh: '两个房间各有名称。' },
          { ja: '両室に人がいても入る人が入れ替わります。', zh: '两个房间都有人时，对调也会改变每个房间里的人。' },
          null,
          { ja: '空室の有無とは別の判断です。', zh: '是否算另一种与有没有空房间无关。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'labeled-room',
        explanation: {
          ja: '部屋名があるので、人ごとにAとBの二択を区別する。',
          zh: '房间的名称不同，因此对每个人都要区分选 A 和选 B。',
        },
      },
      {
        id: 'room-groups-total',
        prompt: {
          ja: '7人の入れ方は何通りか。',
          zh: '分配这7个人的方法有多少种？',
        },
        options: ['126', '128', '64', '14'],
        feedback: [
          { ja: '空室のある2通りを除いています。', zh: '这个结果排除了有空房间的两种分配。' },
          null,
          { ja: 'AとBを交換した配置をまとめています。', zh: '这个结果把对调 A 和 B 的分配合并了。' },
          { ja: '人ごとの二択を掛け合わせます。', zh: '要把每个人的两种选法相乘。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'person-assignment',
        explanation: {
          ja: '2^7＝128通り。',
          zh: '2^7＝128种。',
        },
      },
    ],
    summary: {
      ja: '部屋名を区別し、7人それぞれについてAとBの二択をする。全員が一つの部屋に入る場合を含めて $2^7=128$ 通り。',
      zh: '区分 A、B 两个房间，每个人有两种选择。所有人都去同一个房间的分配也要计入，共 $2^7=128$ 种。',
    },
  },
  {
    problemNo: 53,
    title: { ja: '6要素の集合の部分集合', zh: '含6个元素的集合的子集' },
    estimatedSeconds: 150,
    stem: {
      ja: '集合 {1,2,3,4,5,6} を考える。',
      zh: '考虑集合 {1,2,3,4,5,6}。',
    },
    subproblems: [
      { ja: 'この集合の部分集合は何個か。', zh: '这个集合有多少个子集？' },
    ],
    decisions: [
      {
        id: 'subset-element-choice',
        prompt: {
          ja: 'ある1要素に対して、何を決めればよいか。',
          zh: '对某一个元素，需要作出什么决定？',
        },
        options: [
          { ja: '並べる位置', zh: '把它放在什么位置' },
          { ja: '選ぶ順番', zh: '按什么顺序选它' },
          { ja: '部分集合に入れるか、入れないか', zh: '把它放入子集还是不放入子集' },
          { ja: '他の要素と交換するか', zh: '是否与其他元素交换' },
        ],
        feedback: [
          { ja: '集合には位置がありません。', zh: '集合中的元素没有固定位置。' },
          { ja: '入れた後に順を区別しません。', zh: '放入集合后，不区分元素的顺序。' },
          null,
          { ja: '各要素について含めるかを決めます。', zh: '需要对每个元素决定是否将它放入子集。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'subset-membership',
        explanation: {
          ja: '要素ごとに入れる・入れないの二択。',
          zh: '每个元素都有两种选择：放入或不放入。',
        },
      },
      {
        id: 'subset-empty',
        prompt: {
          ja: '全要素を「入れない」にした場合、どの部分集合になるか。',
          zh: '如果所有元素都选“不放入”，会得到哪个子集？',
        },
        options: [
          { ja: '元の集合になります', zh: '原来的集合' },
          { ja: '要素0だけを含む集合になります', zh: '只含元素0的集合' },
          { ja: 'どの部分集合にもなりません', zh: '不会得到任何子集' },
          { ja: '空集合になります', zh: '空集' },
        ],
        feedback: [
          { ja: '全部を「入れる」にした場合です。', zh: '这是把所有元素都放入时得到的集合。' },
          { ja: 'もとの集合に0はありません。', zh: '原来的集合不包含0。' },
          { ja: '全て入れない場合も部分集合です。', zh: '一个元素也不放入，得到的仍是子集。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'empty-set',
        explanation: {
          ja: '要素が一つもない空集合ができる。',
          zh: '得到不含任何元素的空集。',
        },
      },
      {
        id: 'subset-total',
        prompt: {
          ja: '部分集合は全部で何個か。',
          zh: '一共有多少个子集？',
        },
        options: ['64', '63', '12', '720'],
        feedback: [
          null,
          { ja: '空集合も含めます。', zh: '还要计入空集。' },
          { ja: '各要素の二択を掛けます。', zh: '要把每个元素的两种选法相乘。' },
          { ja: '720は6要素の並べ替えで、部分集合では順を区別しません。', zh: '720是6个元素的排列数，子集不区分元素顺序。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'subset-count',
        explanation: {
          ja: '6要素それぞれで二択をし、2^6＝64個。',
          zh: '每个元素各有两种选择，因此有2^6＝64个。',
        },
      },
    ],
    summary: {
      ja: '各要素を入れるか入れないかの二択。全部入れない場合も全部入れる場合も含めて $2^6=64$ 個。',
      zh: '对每个元素选择放入或不放入。一个元素也不放入、把所有元素都放入，这两种情况都要计入，共 $2^6=64$ 个。',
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

export const mathPracticeCountingCircularRepeatedSource = buildSource('ja')
export const mathPracticeCountingCircularRepeatedSourceZh = buildSource('zh')
