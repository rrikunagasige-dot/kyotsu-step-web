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
    problemNo: 22,
    title: { ja: '文字カードから取り出した3文字を1列にする', zh: '排列三个字母' },
    estimatedSeconds: 430,
    stem: {
      ja: 'aが3枚、bが2枚、cが1枚ある。',
      zh: '有 3 张 a、2 张 b 和 1 张 c 的字母卡片。',
    },
    subproblems: [
      { ja: '3枚を取り出して一列に並べたときにできる文字列をすべて挙げよ。', zh: '取出 3 张卡片排成一列，列出所有能组成的字母串。' },
    ],
    decisions: [
      {
        id: 'prefix-aa',
        prompt: {
          ja: '最初の2文字がaaのとき、3文字目に使える文字をすべて選んだ組はどれか。',
          zh: '前两个字母是 aa 时，第三个位置可用的所有字母是哪一组？',
        },
        options: ['a,b', 'b,c', 'a,b,c', 'a,c'],
        feedback: [
          { ja: 'cを見落としています。', zh: '漏掉了 c。' },
          { ja: '残ったaを見落としています。', zh: '漏掉了剩下的 a。' },
          null,
          { ja: 'bを見落としています。', zh: '漏掉了 b。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'available-letters',
        explanation: {
          ja: 'aaa、aab、aacを確定。',
          zh: '可以组成 aaa、aab、aac。',
        },
      },
      {
        id: 'prefix-ab',
        prompt: {
          ja: 'abの後ろに使える文字をすべて選んだ組はどれか。',
          zh: '可以接在 ab 后面的所有字母是哪一组？',
        },
        options: ['a,b,c', 'a,c', 'b,c', 'a,b'],
        feedback: [
          null,
          { ja: '残ったbを見落としています。', zh: '漏掉了剩下的 b。' },
          { ja: '残ったaを見落としています。', zh: '漏掉了剩下的 a。' },
          { ja: 'cを見落としています。', zh: '漏掉了 c。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'available-letters',
        explanation: {
          ja: 'aba、abb、abcを確定。',
          zh: '可以组成 aba、abb、abc。',
        },
      },
      {
        id: 'prefix-ac',
        prompt: {
          ja: 'acの後ろに使える文字をすべて選んだ組はどれか。',
          zh: '可以接在 ac 后面的所有字母是哪一组？',
        },
        options: ['a,b,c', 'a,b', 'a,c', 'b,c'],
        feedback: [
          { ja: '使い切ったcを含みます。', zh: '把已经用完的 c 算进去了。' },
          null,
          { ja: 'cを含み、bがありません。', zh: '把 c 算进去了，却漏掉了 b。' },
          { ja: 'cを含み、aがありません。', zh: '把 c 算进去了，却漏掉了 a。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'available-letters',
        explanation: {
          ja: 'aca、acbを確定。',
          zh: '可以组成 aca、acb。',
        },
      },
      {
        id: 'prefix-ba',
        prompt: {
          ja: 'baの後ろに使える文字をすべて選んだ組はどれか。',
          zh: '可以接在 ba 后面的所有字母是哪一组？',
        },
        options: ['a,c', 'b,c', 'a,b', 'a,b,c'],
        feedback: [
          { ja: '残ったbを見落としています。', zh: '漏掉了剩下的 b。' },
          { ja: '残ったaを見落としています。', zh: '漏掉了剩下的 a。' },
          { ja: 'cを見落としています。', zh: '漏掉了 c。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'available-letters',
        explanation: {
          ja: 'baa、bab、bacを確定。',
          zh: '可以组成 baa、bab、bac。',
        },
      },
      {
        id: 'prefix-bb',
        prompt: {
          ja: 'bbの後ろに使える文字をすべて選んだ組はどれか。',
          zh: '可以接在 bb 后面的所有字母是哪一组？',
        },
        options: ['a,c', 'a,b', 'b,c', 'a,b,c'],
        feedback: [
          null,
          { ja: 'bを使い切り、cが残る点を確認。', zh: 'b 已经用完了，检查是否还有 c。' },
          { ja: 'bを使い切り、aが残る点を確認。', zh: 'b 已经用完了，检查是否还有 a。' },
          { ja: 'bを使い切っています。', zh: 'b 已经用完了。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'available-letters',
        explanation: {
          ja: 'bba、bbcを確定。',
          zh: '可以组成 bba、bbc。',
        },
      },
      {
        id: 'prefix-bc',
        prompt: {
          ja: 'bcの後ろに使える文字をすべて選んだ組はどれか。',
          zh: '可以接在 bc 后面的所有字母是哪一组？',
        },
        options: ['a,c', 'a,b,c', 'a,b', 'b,c'],
        feedback: [
          { ja: 'cを使い切っておりbが残ります。', zh: 'c 已经用完了，b 还有剩余。' },
          { ja: 'cを使い切っています。', zh: 'c 已经用完了。' },
          null,
          { ja: 'cを使い切っておりaが残ります。', zh: 'c 已经用完了，a 还有剩余。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'available-letters',
        explanation: {
          ja: 'bca、bcbを確定。',
          zh: '可以组成 bca、bcb。',
        },
      },
      {
        id: 'prefix-ca',
        prompt: {
          ja: 'caの後ろに使える文字をすべて選んだ組はどれか。',
          zh: '可以接在 ca 后面的所有字母是哪一组？',
        },
        options: ['a,b,c', 'a,b', 'b,c', 'a,c'],
        feedback: [
          { ja: '使い切ったcを含みます。', zh: '把已经用完的 c 算进去了。' },
          null,
          { ja: 'aが残ります。', zh: '还有 a 没用完。' },
          { ja: 'bが残ります。', zh: '还有 b 没用完。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'available-letters',
        explanation: {
          ja: 'caa、cabを確定。',
          zh: '可以组成 caa、cab。',
        },
      },
      {
        id: 'prefix-cb',
        prompt: {
          ja: 'cbの後ろに使える文字をすべて選んだ組はどれか。',
          zh: '可以接在 cb 后面的所有字母是哪一组？',
        },
        options: ['b,c', 'a,c', 'a,b,c', 'a,b'],
        feedback: [
          { ja: 'aが残ります。', zh: '还有 a 没用完。' },
          { ja: 'bが残ります。', zh: '还有 b 没用完。' },
          { ja: 'cを使い切っています。', zh: 'c 已经用完了。' },
          null,
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'available-letters',
        explanation: {
          ja: 'cba、cbbを確定。3文字の列が19個揃った。',
          zh: '可以组成 cba、cbb。长度为 3 的字母串全部列完，共 19 个。',
        },
      },
    ],
    summary: {
      ja: 'できる19列は、aaa・aab・aac・aba・abb・abc・aca・acb・baa・bab・bac・bba・bbc・bca・bcb・caa・cab・cba・cbb。',
      zh: '共有 19 个字母串：aaa、aab、aac、aba、abb、abc、aca、acb、baa、bab、bac、bba、bbc、bca、bcb、caa、cab、cba、cbb。',
    },
  },
  {
    problemNo: 23,
    title: { ja: '表か裏が3回出たら終わる', zh: '硬币投掷的停止条件' },
    estimatedSeconds: 330,
    stem: {
      ja: '1枚の硬貨を繰り返し投げ、表か裏のどちらかが通算3回出た時点で止める。',
      zh: '反复投掷一枚硬币，正面或反面中任一面累计出现 3 次时就停止。',
    },
    subproblems: [
      { ja: '止めるまでの表と裏の出方は何通りか。', zh: '从开始到停止，一共有多少种正反面序列？' },
    ],
    decisions: [
      {
        id: 'stop-length',
        prompt: {
          ja: 'この決まりで終了するのは、何投目か。可能な長さをすべて選んだ組はどれか。',
          zh: '按这个规则，会在第几次投掷时停止？哪一组选项列全了可能的次数？',
        },
        options: [{ ja: '3投目だけ', zh: '只有第 3 次' }, { ja: '3・4・5投目のいずれか', zh: '第 3、4、5 次' }, { ja: '4・5・6投目のいずれか', zh: '第 4、5、6 次' }, { ja: '1・2・3投目のいずれか', zh: '第 1、2、3 次' }],
        feedback: [
          { ja: '途中で表裏が混ざる場合を確認。', zh: '想一想，中途可能既出现正面又出现反面。' },
          null,
          { ja: '5投した時点で片方が3回以上になります。', zh: '掷完第 5 次时，总有一面至少出现 3 次。' },
          { ja: '3回に達するのに最低何投か確認。', zh: '检查要让同一面出现 3 次，至少需要掷几次。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'stopping-rule',
        explanation: {
          ja: '3投から5投の間で必ず片方の面が3回出る。',
          zh: '从第 3 次到第 5 次投掷之间，一定会有一面累计出现 3 次。',
        },
      },
      {
        id: 'four-throws',
        prompt: {
          ja: '4投目の表で終わるとき、最初の3投で裏が出る位置の選び方は何通りか。',
          zh: '如果第 4 次掷出正面时停止，前 3 次中反面的位置有几种选法？',
        },
        options: ['1', '2', '4', '3'],
        feedback: [
          { ja: '裏の位置を1か所に固定しています。', zh: '这里只让反面出现在一个固定位置。' },
          { ja: '真ん中も確認。', zh: '也检查一下中间的位置。' },
          { ja: '最後が表に決まっています。', zh: '最后一次已经确定是正面。' },
          null,
        ],
        skillTag: 'case-classification',
        knowledgeTag: 'count-result-positions',
        explanation: {
          ja: '最初の3投に裏が1回。その位置は1・2・3投目のどれでもよい。',
          zh: '前 3 次中有 1 次反面，它可以出现在第 1、2、3 次中的任何一次。',
        },
      },
      {
        id: 'five-throws',
        prompt: {
          ja: '5投目の表で終わるとき、最初の4投のうち裏が出る2か所を選ぶ。最初の裏が1、2、3投目の場合に分けると、合わせて何通りか。',
          zh: '第5次以正面结束，选出前4次中两次反面的位置。按第一次反面在第1、2、3次分类，共有多少种？',
        },
        options: ['6', '4', '8', '12'],
        feedback: [
          null,
          { ja: '裏の位置が1か所の数です。', zh: '这是只选一个反面位置时的数量。' },
          { ja: '2つの位置を重複なく書き出します。', zh: '把两个位置的组合不重复地列出来。' },
          { ja: '同じ2位置を逆順で二度数えています。', zh: '同一对位置换个顺序被数了两次。' },
        ],
        skillTag: 'case-classification',
        knowledgeTag: 'count-result-positions',
        explanation: {
          ja: '裏の位置の組は12・13・14・23・24・34の6組。3投目の表で終わる列は表が3回の1組。',
          zh: '两次反面的位置共有 6 组：第 1 和 2 次、第 1 和 3 次、第 1 和 4 次、第 2 和 3 次、第 2 和 4 次、第 3 和 4 次。如果第 3 次掷出正面时停止，只有连续 3 次都是正面这一种。',
        },
      },
      {
        id: 'stop-total',
        prompt: {
          ja: '表で終わる列が1＋3＋6通り。裏で終わる列も含めると、何通りか。',
          zh: '以正面结束的序列有 1＋3＋6 种。如果也算上以反面结束的序列，一共有多少种？',
        },
        options: ['10', '12', '20', '30'],
        feedback: [
          { ja: '表で終わる列だけ。', zh: '只数了以正面结束的序列。' },
          { ja: '3投と4投で終わる列も足します。', zh: '还要加上第 3 次和第 4 次结束的序列。' },
          null,
          { ja: '最後に出る面が2種類です。', zh: '最后掷出的一面有两种可能。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'sum-rule',
        explanation: {
          ja: '最後が表か裏かで別々に数え、2×(1＋3＋6)＝20通り。',
          zh: '按最后一次是正面还是反面分别计数，一共 2×(1＋3＋6)＝20 种。',
        },
      },
    ],
    summary: {
      ja: '表で終わる列は3・4・5投目でそれぞれ1・3・6通り。裏で終わる列も同じ数なので、2×(1＋3＋6)＝20通り。',
      zh: '以正面结束的序列，分别在第 3、4、5 次时有 1、3、6 种；以反面结束时的数量相同，合计 2×(1＋3＋6)＝20 种。',
    },
  },
  {
    problemNo: 24,
    title: { ja: '区別できるさいころと目の和', zh: '区分骰子与点数之和' },
    estimatedSeconds: 210,
    stem: {
      ja: '大きさで区別できるさいころを投げる。さいころの目は1〜6とする。',
      zh: '投掷大小不同、可以区分的骰子。骰子的点数为 1 到 6。',
    },
    subproblems: [
      { ja: '(1) 大小2個のさいころで、目の和が6になる出方は何通りか。', zh: '(1) 同时投掷大、小两个骰子，点数之和为 6 的结果有多少种？' },
      { ja: '(2) 大中小3個のさいころで、目の和が7になる出方は何通りか。', zh: '(2) 同时投掷大、中、小三个骰子，点数之和为 7 的结果有多少种？' },
    ],
    decisions: [
      {
        id: 'two-total',
        prompt: {
          ja: '(1) 大の目ごとに小の目を決めると、何通りか。',
          zh: '(1) 根据大骰子的点数确定小骰子的点数，一共有多少种结果？',
        },
        options: ['3', '6', '4', '5'],
        feedback: [
          { ja: '大が1、小が5の場合と、その逆の場合を別々に数えます。', zh: '大骰子是 1、小骰子是 5，与大骰子是 5、小骰子是 1，是两种不同的结果。' },
          { ja: '大が6のとき小の目が0になります。', zh: '大骰子为 6 时，小骰子就得为 0。' },
          { ja: '両方の目が3の場合も含めます。', zh: '两个骰子都是 3 的结果也要算上。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'distinguishable-dice',
        explanation: {
          ja: '大は1〜5。小はそれぞれ5〜1に決まるので5通り。',
          zh: '大骰子可以为 1 到 5，小骰子依次只能为 5 到 1，因此有 5 种。',
        },
      },
      {
        id: 'remaining-sum',
        prompt: {
          ja: '(2) 大の目を1と決めると、中と小の目の和は何か。',
          zh: '(2) 如果大骰子掷出 1，中骰子和小骰子的点数之和是多少？',
        },
        options: ['5', '6', '7', '8'],
        feedback: [
          { ja: '決めた大の目を一度だけ引きます。', zh: '只减一次大骰子已经确定的点数。' },
          null,
          { ja: '大の目をまだ除いていません。', zh: '还没有减去大骰子的点数。' },
          { ja: '1を足しています。', zh: '这里把 1 加上去了。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'distinguishable-dice',
        explanation: {
          ja: '全体の和7から大の目1を引いて6。',
          zh: '总和为 7，减去大骰子的点数 1，剩下 6。',
        },
      },
      {
        id: 'three-total',
        prompt: {
          ja: '(2) 大の目を一つずつ固定して数えると、全部で何通りか。',
          zh: '(2) 逐一固定大骰子的点数，一共有多少种结果？',
        },
        options: ['15', '5', '10', '18'],
        feedback: [
          null,
          { ja: '大が1のときだけ。', zh: '这里只数了大骰子为 1 的情况。' },
          { ja: '大が1のときの5通りが含まれていません。', zh: '漏掉了大骰子为 1 时的 5 种结果。' },
          { ja: '和7と最小の目1を確認します。', zh: '检查总和 7 与骰子的最小点数 1。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'sum-rule',
        explanation: {
          ja: '大が1〜5の順に中と小の組は5・4・3・2・1通り。合計15通り。',
          zh: '大骰子依次为 1 到 5 时，中骰子和小骰子的结果依次有 5、4、3、2、1 种，合计 15 种。',
        },
      },
    ],
    summary: {
      ja: '大小2個で和6は、大の目1〜5につき1通りずつで5通り。大中小3個で和7は、大の目1〜5につき順に5・4・3・2・1通り、計15通り。',
      zh: '大、小两个骰子的和为 6 时，大骰子为 1 到 5，每个点数对应 1 种结果，合计 5 种。大、中、小三个骰子的和为 7 时，大骰子依次为 1 到 5，分别对应 5、4、3、2、1 种结果，合计 15 种。',
    },
  },
  {
    problemNo: 25,
    title: { ja: 'さいころの和と積', zh: '骰子点数的和与积' },
    estimatedSeconds: 350,
    stem: {
      ja: '大・小で区別できる2個のさいころを投げる。次の出方はそれぞれ何通りか。',
      zh: '同时投掷大、小两个可以区分的骰子。下列结果各有多少种？',
    },
    subproblems: [
      { ja: '(1) 目の和が5または6になる出方。', zh: '(1) 点数之和为 5 或 6。' },
      { ja: '(2) 目の和が3の倍数になる出方。', zh: '(2) 点数之和是 3 的倍数。' },
      { ja: '(3) 目の和が5以下になる出方。', zh: '(3) 点数之和不超过 5。' },
      { ja: '(4) 目の積が20以上になる出方。', zh: '(4) 点数之积不小于 20。' },
    ],
    decisions: [
      {
        id: 'sum-five-six',
        prompt: {
          ja: '(1) 和5と和6の組を足すと、何通りか。',
          zh: '(1) 把点数之和为 5 和为 6 的结果加起来，一共有多少种？',
        },
        options: ['4', '5', '9', '10'],
        feedback: [
          { ja: '和5だけです。', zh: '只数了点数之和为 5 的情况。' },
          { ja: '和6だけです。', zh: '只数了点数之和为 6 的情况。' },
          null,
          { ja: '和5の組数を確認します。', zh: '检查点数之和为 5 的结果有几种。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'sum-rule',
        explanation: {
          ja: '和5が4通り、和6が5通り。二つの場合は重ならないので9通り。',
          zh: '和为 5 的有 4 种，和为 6 的有 5 种。两种情况互不重叠，共 9 种。',
        },
      },
      {
        id: 'sum-multiples',
        prompt: {
          ja: '(2) 二つの目の和としてあり得る3の倍数はどれか。',
          zh: '(2) 两个骰子的点数之和可能是哪些 3 的倍数？',
        },
        options: ['3・6・9', '3・6・9・12', '0・3・6・9', '6・9・12'],
        feedback: [
          { ja: '最大の和を確認。', zh: '检查点数之和的最大值。' },
          null,
          { ja: '和が0にはなりません。', zh: '点数之和不可能为 0。' },
          { ja: '1と2の組を確認。', zh: '检查点数为 1 和 2 的情况。' },
        ],
        skillTag: 'condition-reading',
        knowledgeTag: 'dice-sum',
        explanation: {
          ja: '最小2、最大12なので3・6・9・12。',
          zh: '最小的和是 2，最大的和是 12，因此可能的 3 的倍数是 3、6、9、12。',
        },
      },
      {
        id: 'sum-multiples-total',
        prompt: {
          ja: '(2) 和が3の倍数になる出方は何通りか。',
          zh: '(2) 点数之和是 3 的倍数的结果有多少种？',
        },
        options: ['11', '4', '13', '12'],
        feedback: [
          { ja: '和12の(6,6)を含めます。', zh: '也要包括点数之和为 12 的 (6,6)。' },
          { ja: '和の種類の数です。', zh: '这是符合条件的和值的种数。' },
          { ja: '和が3になる目の組を、大小を区別して挙げます。', zh: '区分大、小骰子，列出点数之和为 3 的各种结果。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'sum-rule',
        explanation: {
          ja: '和が3・6・9・12の場合はそれぞれ2・5・4・1通りで12。',
          zh: '点数之和为 3、6、9、12 时，分别有 2、5、4、1 种结果，合计 12 种。',
        },
      },
      {
        id: 'sum-at-most',
        prompt: {
          ja: '(3) 和が5以下になるのは何通りか。',
          zh: '(3) 点数之和不超过 5 的结果有多少种？',
        },
        options: ['10', '6', '15', '4'],
        feedback: [
          null,
          { ja: '和が5の組を除いています。', zh: '漏掉了点数之和等于 5 的结果。' },
          { ja: '和6も含めています。', zh: '把点数之和为 6 的结果也数了进去。' },
          { ja: '和5だけです。', zh: '只数了点数之和为 5 的结果。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'sum-rule',
        explanation: {
          ja: '和2・3・4・5の場合は1・2・3・4通り。合計10。',
          zh: '点数之和为 2、3、4、5 时，分别有 1、2、3、4 种结果，合计 10 种。',
        },
      },
      {
        id: 'product-at-least',
        prompt: {
          ja: '(4) 積が20以上になるのは何通りか。',
          zh: '(4) 点数之积不小于 20 的结果有多少种？',
        },
        options: ['6', '10', '8', '5'],
        feedback: [
          { ja: '4と5を組にした積20も含めます。', zh: '点数为 4 和 5 时，积等于 20，也要算上。' },
          { ja: '3と6を組にした積18を除きます。', zh: '点数为 3 和 6 时，积为 18，应排除。' },
          null,
          { ja: '大小を入れ替えた組を一つと数えています。二つのさいころは区別します。', zh: '这里把大、小骰子点数互换后的结果合并了。两个骰子应当区分。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'dice-product',
        explanation: {
          ja: '大が1〜6の場合、小の候補は順に0・0・0・2・3・3個。合計8。',
          zh: '大骰子依次为 1 到 6 时，小骰子分别有 0、0、0、2、3、3 个可选点数，合计 8 种。',
        },
      },
    ],
    summary: {
      ja: '和5または6は4＋5＝9通り。和が3の倍数なら2＋5＋4＋1＝12通り。和5以下なら1＋2＋3＋4＝10通り。積20以上なら大の目が4・5・6のときの2＋3＋3＝8通り。',
      zh: '和为 5 或 6 时有 4＋5＝9 种。和为 3 的倍数时有 2＋5＋4＋1＝12 种。和不超过 5 时有 1＋2＋3＋4＝10 种。积不小于 20 时，大骰子只能为 4、5、6，合计 2＋3＋3＝8 种。',
    },
  },
  {
    problemNo: 26,
    title: { ja: '行きと帰りに使う鉄道', zh: '往返时所用的铁路线' },
    estimatedSeconds: 120,
    stem: {
      ja: 'A市とB市は異なる5つの鉄道路線で結ばれている。A市からB市まで行き、A市へ帰る。',
      zh: 'A 市与 B 市之间有 5 条不同的铁路线。从 A 市到 B 市，再返回 A 市。',
    },
    subproblems: [
      { ja: '(1) 行きと帰りに同じ路線を使ってよいとき、路線の選び方は何通りか。', zh: '(1) 如果往返可以使用同一条路线，选法有多少种？' },
      { ja: '(2) 行きと帰りに同じ路線を使わないとき、路線の選び方は何通りか。', zh: '(2) 如果往返不能使用同一条路线，选法有多少种？' },
    ],
    decisions: [
      {
        id: 'route-repeat',
        prompt: {
          ja: '(1) 行きに5本から1本選ぶ。帰りも5本から選べるとき、何通りか。',
          zh: '(1) 去程从 5 条路线中选择 1 条，回程也从 5 条路线中选择。一共有多少种选法？',
        },
        options: ['10', '25', '20', '5'],
        feedback: [
          { ja: '1本選ぶ決定が二段あるので組を数えます。', zh: '要做两次选择，数一数两次选择组成的所有组合。' },
          null,
          { ja: '帰りにも行きと同じ路線を使えることを確認します。行きを決めた後、帰りの候補は何本ですか。', zh: '回程可以走与去程相同的路线。选好去程后，回程有几条路线可选？' },
          { ja: '行きだけです。', zh: '只数了去程的选择。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'product-rule',
        explanation: {
          ja: '行きの1通りにつき帰りが5通り。5×5＝25通り。',
          zh: '每种去程选择都对应 5 种回程选择，因此有 5×5＝25 种。',
        },
      },
      {
        id: 'route-distinct',
        prompt: {
          ja: '(2) 往路で使った1本を帰りに使えない場合、往復の選び方は何通りか。',
          zh: '(2) 回程不能走去程的路线。往返路线有多少种选法？',
        },
        options: ['25', '9', '16', '20'],
        feedback: [
          { ja: '帰りに同じ路線も含めています。', zh: '把回程走同一路线的情况也算了进去。' },
          { ja: '行きと帰りの候補を足しています。', zh: '只是把去程和回程的路线数相加了。' },
          { ja: '行きはまだ5本から選べます。', zh: '去程仍然可以从 5 条路线中选择。' },
          null,
        ],
        skillTag: 'calculation',
        knowledgeTag: 'product-rule',
        explanation: {
          ja: '行きは5通り。行きの1通りごとに帰りは4通り。5×4＝20通り。',
          zh: '去程有 5 种选择。每种去程选择对应 4 种回程选择，因此有 5×4＝20 种。',
        },
      },
    ],
    summary: {
      ja: '行きはどちらも5通り。同じ路線を使ってよい場合は5×5＝25通り、同じ路線を使わない場合は5×4＝20通り。',
      zh: '去程都有 5 种选法。如果可以使用同一条路线，共 5×5＝25 种；如果不能使用同一条路线，共 5×4＝20 种。',
    },
  },
  {
    problemNo: 27,
    title: { ja: '異なる種類から一つずつ選ぶ', zh: '从不同种类中各选一个' },
    estimatedSeconds: 190,
    stem: {
      ja: 'それぞれの場合に、選び方または項の個数を求めよ。',
      zh: '分别求选法的种数或展开后的项数。',
    },
    subproblems: [
      { ja: '(1) 数学の参考書a、b、c、d、eの5冊から1冊、英語の参考書p、q、rの3冊から1冊を選ぶ。何通りか。', zh: '(1) 从数学参考书 a、b、c、d、e 中选一本，再从英语参考书 p、q、r 中选一本。有多少种选法？' },
      { ja: '(2) (a+b)(p+q)(x+y+z+u) を展開した式の項は何個か。', zh: '(2) (a+b)(p+q)(x+y+z+u) 展开后共有多少项？' },
    ],
    decisions: [
      {
        id: 'book-pairs',
        prompt: {
          ja: '(1) 数学と英語を1冊ずつ選ぶには何通りあるか。',
          zh: '(1) 数学和英语参考书各选一本，有多少种选法？',
        },
        options: ['15', '8', '16', '3'],
        feedback: [
          null,
          { ja: '一方の教科だけを選ぶときの足し方です。', zh: '这是只选其中一科时的相加方法。' },
          { ja: '各教科の冊数を確認。', zh: '检查两科各有多少本参考书。' },
          { ja: '英語の選び方だけです。', zh: '只数了选英语参考书的方法。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'product-rule',
        explanation: {
          ja: '数学1冊につき英語3通りなので5×3＝15通り。',
          zh: '每选一本数学参考书，就有 3 种英语参考书可选，因此有 5×3＝15 种。',
        },
      },
      {
        id: 'expand-selection',
        prompt: {
          ja: '(2) 展開した式の一つの項を作るには、どの文字を選び、選んだ文字をどう計算するか。',
          zh: '(2) 要组成展开式中的一项，应怎样取字母，又怎样计算选出的字母？',
        },
        options: [{ ja: '一つの括弧から一つ選んでそのまま使う', zh: '只从一个括号中选一个字母，直接使用' }, { ja: '前二つの括弧から一つずつ選んで掛ける', zh: '从前两个括号中各选一个字母相乘' }, { ja: '三つの括弧から一つずつ選んで掛ける', zh: '从三个括号中各选一个字母相乘' }, { ja: '三つの括弧から一つずつ選んで足す', zh: '从三个括号中各选一个字母相加' }],
        feedback: [
          { ja: '残る括弧からの因子も必要です。', zh: '还需要从其他括号中取因子。' },
          { ja: '三つ目も掛けます。', zh: '也要乘上第三个括号中选出的一项。' },
          null,
          { ja: '取り出した文字を掛け合わせます。', zh: '应把取出的字母相乘。' },
        ],
        skillTag: 'equation-building',
        knowledgeTag: 'expansion',
        explanation: {
          ja: '各括弧から一つずつ選んで掛ける。例はapx。',
          zh: '从每个括号中各选一个字母相乘。例如 apx。',
        },
      },
      {
        id: 'expand-terms',
        prompt: {
          ja: '(2) 同類項がないことを確かめると、何項になるか。',
          zh: '(2) 确认没有同类项后，展开式共有多少项？',
        },
        options: ['8', '16', '12', '4'],
        feedback: [
          { ja: '選び方を足しています。', zh: '这里只把各个括号的选择数相加。' },
          null,
          { ja: '各括弧に2・2・4個の候補があります。', zh: '三个括号中分别有 2、2、4 个选择。' },
          { ja: '三つ目の括弧の選択数だけです。', zh: '只数了第三个括号的选择。' },
        ],
        skillTag: 'calculation',
        knowledgeTag: 'expansion',
        explanation: {
          ja: '因子ごとに異なる文字から選ぶため、選んだ組が違えば異なる項になる。2×2×4＝16項。',
          zh: '各个因子中的字母都不同，因此不同的选法会得到不同的项。一共有 2×2×4＝16 项。',
        },
      },
    ],
    summary: {
      ja: '参考書は各教科1冊ずつ選ぶので5×3＝15通り。展開では各因子から1項ずつ取り出して掛け、同類項はないので2×2×4＝16項。',
      zh: '两科参考书各选一本，共 5×3＝15 种。展开时从每个因子中各取一项相乘，不会出现同类项，所以共有 2×2×4＝16 项。',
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

export const mathPracticeCountingSumProductSource = buildSource('ja')
export const mathPracticeCountingSumProductSourceZh = buildSource('zh')
