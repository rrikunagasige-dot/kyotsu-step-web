import type {
  MathPracticeSourceBlank,
  MathPracticeSourceChoice,
  MathPracticeSourceQuestion,
} from './source'

type Locale = 'ja' | 'zh'
type Localized = Record<Locale, string>
type ChoiceLabel = string | Localized
type DecisionId = 'answer' | 'reason' | 'check'

type CountingCrossTopicReviewSourceQuestion = Omit<MathPracticeSourceQuestion, 'section'> & {
  section: 'counting-review'
}

type Decision = {
  id: DecisionId
  prompt: Localized
  choices: readonly [ChoiceLabel, ChoiceLabel, ChoiceLabel, ChoiceLabel]
  feedback: readonly [Localized | null, Localized | null, Localized | null, Localized | null]
  explanation: Localized
}

type Problem = {
  problemNo: number
  stem: Localized
  decisions: readonly [Decision, Decision, Decision]
}

const optionIds = ['a', 'b', 'c', 'd'] as const
const knowledgeTag = 'counting-cross-topic-review'
const skillByDecision: Record<DecisionId, MathPracticeSourceBlank['skillTag']> = {
  answer: 'calculation',
  reason: 'condition-reading',
  check: 'calculation',
}

// Feedback follows the A–D order. The single null marks the correct choice.
const problems: Problem[] = [
  {
    problemNo: 1,
    stem: {
      ja: '36人のうち、工作に参加した人は20人、実験に参加した人は18人。両方に参加した人は8人だった。どちらか一方だけに参加した人は何人か。',
      zh: '36人中，有20人参加了手工活动，18人参加了实验活动，8人两项都参加。只参加其中一项的有多少人？',
    },
    decisions: [
      {
        id: 'answer',
        prompt: { ja: '一方だけに参加した人数を選ぶ。', zh: '请选择只参加其中一项的人数。' },
        choices: ['30', '8', '22', '6'],
        feedback: [
          { ja: 'Aは両方に参加した人も含んでいないか確認。', zh: '选项A把两项都参加的人也算进去了。' },
          { ja: 'Bは両方に参加した人数。', zh: '选项B是两项都参加的人数。' },
          null,
          { ja: 'Dはどちらにも参加しなかった人数です。', zh: '选项D是两项都没参加的人数。' },
        ],
        explanation: { ja: '22人。', zh: '22人。' },
      },
      {
        id: 'reason',
        prompt: { ja: '一方だけに参加した人をどう数えるか。', zh: '怎样统计只参加一项活动的人数？' },
        choices: [
          { ja: '各活動から両方の人を除いて足す', zh: '分别去掉两项都参加的人再相加' },
          { ja: '両方の人を一度だけ数えて足す', zh: '两项都参加的人只算一次' },
          { ja: '全員から参加者全体を引く', zh: '从全体中减去参加过活动的人数' },
          { ja: '二つの活動の人数の差を取る', zh: '求两项活动的人数差' },
        ],
        feedback: [
          null,
          { ja: 'Bには両方参加した人が一度含まれます。', zh: '选项B把两项都参加的人算了一次。' },
          { ja: 'Cはどちらにも参加しなかった人です。', zh: '选项C算的是两项都没参加的人数。' },
          { ja: 'Dは参加人数の差です。', zh: '选项D算的是两项活动参加人数之差。' },
        ],
        explanation: { ja: '工作だけの人と実験だけの人に分けると、同じ人を二度数えずにすむ。', zh: '分成只参加手工和只参加实验的两类，就不会重复计数。' },
      },
      {
        id: 'check',
        prompt: {
          ja: '工作だけ12人、実験だけ10人、両方8人、どちらにも参加しなかった人をu人とする。全員に対応する式はどれか。',
          zh: '只参加手工活动的有12人，只参加实验活动的有10人，两项都参加的有8人。设两项都没参加的有u人。哪个等式表示全体人数？',
        },
        choices: ['12＋10＋8＋8＋u＝36', '12＋10＋8＝36＋u', '12＋10＋u＝36', '12＋10＋8＋u＝36'],
        feedback: [
          { ja: 'Aは両方の人を二度数えています。', zh: '选项A把两项都参加的人算了两次。' },
          { ja: 'Bは不参加も参加者側に足すと全体になります。', zh: '选项B应把两项都没参加的人数加在参加活动的人数这一边，才得到总人数。' },
          { ja: 'Cは両方参加した人が抜けています。', zh: '选项C漏掉了两项都参加的人。' },
          null,
        ],
        explanation: { ja: '四つの区分に人が一回ずつ入り、12＋10＋8＋6＝36となる。', zh: '每人恰好属于四类中的一类，所以12＋10＋8＋6＝36。' },
      },
    ],
  },
  {
    problemNo: 2,
    stem: {
      ja: '0〜4の数字を使って3桁の番号を作る。同じ数字を使ってよいが、先頭は0にできない。0を少なくとも一つ含む番号はいくつ作れるか。',
      zh: '用数字0至4组成三位编号。数字可以重复使用，但首位不能是0。至少含有一个0的编号有多少个？',
    },
    decisions: [
      {
        id: 'answer',
        prompt: { ja: '条件を満たす番号の個数を選ぶ。', zh: '请选择符合条件的编号个数。' },
        choices: ['100', '36', '64', '32'],
        feedback: [
          { ja: 'Aは0を含まない番号も数えています。', zh: '选项A也算入了不含0的编号。' },
          null,
          { ja: 'Cは0が一つもない番号です。', zh: '选项C是不含任何0的编号个数。' },
          { ja: 'Dは0が二つの場合も確認します。', zh: '选项D还需要考虑含有两个0的情况。' },
        ],
        explanation: { ja: '36個。', zh: '36个。' },
      },
      {
        id: 'reason',
        prompt: { ja: '番号をどう数えるか。', zh: '怎样统计这些编号？' },
        choices: [
          { ja: '先頭が0の番号だけを数える', zh: '只数首位为0的编号' },
          { ja: '後ろの両方の桁を0にする', zh: '只数末两位都是0的编号' },
          { ja: '全体から0を含まない番号を除く', zh: '从全部合法编号中去掉不含0的编号' },
          { ja: '0が一つだけの番号を数える', zh: '只数恰好含一个0的编号' },
        ],
        feedback: [
          { ja: '先頭に0は置けない。最初に数える範囲を見直そう。', zh: '首位不能为0。检查最初统计的范围。' },
          { ja: '後ろの片方だけが0の番号も条件を満たす。', zh: '末两位中只有一位是0也符合条件。' },
          null,
          { ja: '後ろの両方が0の番号を数え落としている。', zh: '漏掉了末两位都是0的编号。' },
        ],
        explanation: { ja: '先頭の条件を守って作れる番号は、0を含むものと含まないものに分かれる。', zh: '符合首位要求的编号可分为含0和不含0两类。' },
      },
      {
        id: 'check',
        prompt: { ja: '別の数え方で、0を含む場合を重ならない二つに分ける式はどれか。', zh: '换一种数法，把含0的情况分成两类且不重复，应该用哪个算式？' },
        choices: ['4×4×2＋4', '4×5×2', '4×4＋4', '4×5×5−5×5'],
        feedback: [
          null,
          { ja: 'Bは0を二度使う番号を重複して数えます。', zh: '选项B把含有两个0的编号算了两次。' },
          { ja: 'Cは0が一つのとき、後ろ二桁のどちらかも選びます。', zh: '选项C在只有一个0时还需要选择后两位中的哪一位放0。' },
          { ja: 'Dは0を含まない場合も各桁に4候補あるので、5×5を引けません。', zh: '选项D中，不含0时每一位也各有4种选择，因此不能减去5×5。' },
        ],
        explanation: {
          ja: '0が一つなら、後ろ二桁のどちらか2通りと、非零の数字を置く各4通り。0が二つなら先頭だけ4通り。32＋4＝36。',
          zh: '如果只有一个0，后两位中放0的位置有2种选法，两个非零位置各有4种选法。如果有两个0，只有首位可选，共4种。32＋4＝36。',
        },
      },
    ],
  },
  {
    problemNo: 3,
    stem: {
      ja: '7人から司会・記録・案内を1人ずつ選ぶ。一人で二役はできない。Aさんは司会以外なら担当できる。決め方は何通りか。',
      zh: '从7人中选出主持、记录和引导人员各一人。同一个人不能兼任两项工作。A可以担任主持以外的工作。有多少种安排方式？',
    },
    decisions: [
      {
        id: 'answer',
        prompt: { ja: '条件を満たす担当の決め方を選ぶ。', zh: '请选择符合条件的人员安排数。' },
        choices: ['210', '120', '35', '180'],
        feedback: [
          { ja: 'AはAさんを司会にする場合を含みます。', zh: '选项A包括了由A担任主持的情况。' },
          { ja: 'BはAさんを他の役に使えるか確認します。', zh: '选项B需要检查A能否担任其他工作。' },
          { ja: 'Cは3人の役割を区別していません。', zh: '选项C没有区分三个人的职责。' },
          null,
        ],
        explanation: { ja: '180通り。', zh: '180种。' },
      },
      {
        id: 'reason',
        prompt: { ja: '役ごとの条件をどのように扱うか。', zh: '怎样处理不同职务的限制？' },
        choices: [
          { ja: '全員を司会の候補にする', zh: '所有人都可以主持' },
          { ja: '司会を先に決め、他の役ではAさんも候補にする', zh: '先选主持人，其他职务仍可选A' },
          { ja: 'どの役からもAさんを外す', zh: '所有职务都排除A' },
          { ja: '役ごとの候補数を足す', zh: '把各职务的候选人数相加' },
        ],
        feedback: [
          { ja: 'Aは司会候補にAさんを含みます。', zh: '选项A把A也列为主持候选人。' },
          null,
          { ja: 'CはAさんを残りの二役からも除いています。', zh: '选项C在另外两项工作中也排除了A。' },
          { ja: 'Dは一つの司会の選択に複数の組合せが対応します。', zh: '选项D中，每选定一名主持人，另外两项工作还对应多种安排。' },
        ],
        explanation: { ja: '司会を決めるたびに、残った人から記録と案内を順に決められる。', zh: '每选定一名主持人，都可以再从其余人员中依次选出记录和引导人员。' },
      },
      {
        id: 'check',
        prompt: { ja: '別の数え方で全ての配置から引くとき、引く数はどれか。', zh: '换一种数法，从所有安排中排除不符合条件的情况，应该减去多少？' },
        choices: ['6×5', '7×6', '6×6×5', '3×6×5'],
        feedback: [
          null,
          { ja: 'Bは司会をAさんに固定するので、残る二役だけを数えます。', zh: '选项B：已经指定A担任主持，只需数剩下两个角色的安排。' },
          { ja: 'Cは条件を満たす数です。', zh: '选项C是符合条件的安排数。' },
          { ja: 'DはAさんが他の二役のときも除いています。', zh: '选项D把A担任另两项工作的情况也排除了。' },
        ],
        explanation: {
          ja: 'Aさんが司会の場合だけ、残る役を6×5通りに決める。210−30＝180。',
          zh: '只排除由A担任主持的安排。这时另外两项工作有6×5种安排，210−30＝180。',
        },
      },
    ],
  },
  {
    problemNo: 4,
    stem: {
      ja: '異なる5人が輪になる。回転して一致する配置を同じとし、反転だけで一致する配置は別とする。AさんとBさんが隣り合わない配置は何通りか。',
      zh: '5个不同的人围成一圈。旋转后能重合的排列视为同一种，仅通过镜像反转才能重合的排列视为不同。A和B不相邻的排列有多少种？',
    },
    decisions: [
      {
        id: 'answer',
        prompt: { ja: 'AさんとBさんが隣り合わない配置の数を選ぶ。', zh: '请选择A和B不相邻的排列数。' },
        choices: ['24', '6', '12', '18'],
        feedback: [
          { ja: 'Aは隣り合う配置も含めています。', zh: '选项A也包含A和B相邻的排列。' },
          { ja: 'BはBさんが座れる位置が一つだけか確認します。', zh: '选项B请检查B是否只有一个位置可坐。' },
          null,
          { ja: 'Dは隣り合う二人の順序も区別します。', zh: '选项D还要区分相邻两人按AB还是按BA排列。' },
        ],
        explanation: { ja: '12通り。', zh: '12种。' },
      },
      {
        id: 'reason',
        prompt: { ja: '隣り合わない座り方をどう数えるか。', zh: '怎样统计两人不相邻的坐法？' },
        choices: [
          { ja: '一列に並べて隣り合う場合を除く', zh: '排成一列后去掉相邻的排法' },
          { ja: '輪からAのすぐ右にBがいる場合だけを除く', zh: '只去掉B紧靠在A右边的圆形排法' },
          { ja: '輪全体から隣り合う場合を除く', zh: '从所有围坐方式中去掉相邻的情况' },
          { ja: '輪全体から向かい合う場合を除く', zh: '从所有围坐方式中去掉正对面的情况' },
        ],
        feedback: [
          { ja: '一列の両端は、輪にすると隣り合う。', zh: '排成圆圈后，原来一列的两端会相邻。' },
          { ja: 'BがAの左隣に座る場合も考えよう。', zh: '也要考虑B坐在A左边的情况。' },
          null,
          { ja: '向かい合うことと隣り合うことは違う。除きたいのはどんな席か。', zh: '相对和相邻不同。要排除哪种座位关系？' },
        ],
        explanation: { ja: '全員の輪を数え、隣り合った二人をひとまとまりにして数えた分を引く。', zh: '先数所有围坐方式，再把相邻两人看作一个整体，扣去这些坐法。' },
      },
      {
        id: 'check',
        prompt: {
          ja: 'Aさんの位置を固定して直接数えるとき、Bさんの候補と残り3人の並べ方の積はどれか。',
          zh: '固定A的位置直接计数时，B的可选位置数与其余3人的排列数的乘积是什么？',
        },
        choices: ['1×3！', '2×3！', '3×3！', '4×3！'],
        feedback: [
          { ja: 'Aは両隣以外に二つの位置があります。', zh: '选项A中，除了与A相邻的两个位置，还有两个位置可选。' },
          null,
          { ja: 'Cは両隣の二つを除きます。', zh: '选项C需要排除与A相邻的两个位置。' },
          { ja: 'DはBさんを置けない場所も含みます。', zh: '选项D也计入了B不能坐的位置。' },
        ],
        explanation: {
          ja: 'Bさんの候補は2か所。その一つごとに残る3人は3！通りなので12。',
          zh: 'B有2个位置可选。每选定一个位置，剩下3人有3！种排法，共12种。',
        },
      },
    ],
  },
  {
    problemNo: 5,
    stem: {
      ja: '異なる数学の本5冊と物理の本3冊がある。両方の科目から少なくとも1冊ずつ含めて3冊を借りる。借りる本の組は何通りか。',
      zh: '有5本不同的数学书和3本不同的物理书。要借3本书，两个科目各至少借1本。有多少种不同的借法？',
    },
    decisions: [
      {
        id: 'answer',
        prompt: { ja: '条件を満たす本の組の数を選ぶ。', zh: '请选择符合条件的借书组合数。' },
        choices: ['56', '30', '15', '45'],
        feedback: [
          { ja: 'Aは一方の科目だけの場合も含めています。', zh: '选项A也包含只借一个科目的情况。' },
          { ja: 'Bは数学2冊の組だけです。', zh: '选项B只算了借2本数学书的组合。' },
          { ja: 'Cは物理2冊の組だけです。', zh: '选项C只算了借2本物理书的组合。' },
          null,
        ],
        explanation: { ja: '45通り。', zh: '45种。' },
      },
      {
        id: 'reason',
        prompt: { ja: '両方の科目を含めるには、どう数えるか。', zh: '要让两门学科都有书入选，应怎样计数？' },
        choices: [
          { ja: '両科目を含む内訳ごとに選んで足す', zh: '按两科都有的各类册数分配分别选书后相加' },
          { ja: '両科目を同じ冊数ずつ選ぶ', zh: '两科各选相同册数' },
          { ja: '同じ科目だけでそろえる', zh: '只选同一学科' },
          { ja: '数学を一冊選ぶ場合だけ数える', zh: '只数选一本数学书的情况' },
        ],
        feedback: [
          null,
          { ja: 'Bは合計冊数が3になりません。', zh: '选项B中，两种情况下的总本数都不是3。' },
          { ja: 'Cは一方を全く含みません。', zh: '选项C的两种情况都缺少一个科目。' },
          { ja: '数学の冊数がもっと多くても、物理を含められるか考えよう。', zh: '多选一些数学书，还能同时选物理书吗？' },
        ],
        explanation: { ja: '数学の冊数を決めると物理の冊数も決まる。数学の冊数が違う組は重ならない。', zh: '确定数学书的册数后，物理书的册数也就确定了。数学书册数不同的组合互不重复。' },
      },
      {
        id: 'check',
        prompt: { ja: '全ての3冊の組から除いて検算する式はどれか。', zh: '从所有选3本书的组合中减去不符合条件的组合，哪个算式能验算结果？' },
        choices: ['₈C₃−₅C₃', '₈C₃−₃C₃', '₈C₃−₅C₃−₃C₃', '₈C₃−₅C₁−₃C₁'],
        feedback: [
          { ja: 'Aは物理だけの組も除きます。', zh: '选项A还要排除只借物理书的组合。' },
          { ja: 'Bは数学だけの組も除きます。', zh: '选项B还要排除只借数学书的组合。' },
          null,
          {
            ja: 'Dは各科目だけで3冊を選んだ組を除くので右下は1ではなく3です。',
            zh: '选项D要排除的是从单个科目选出3本书的组合，所以右下角应是3，而不是1。',
          },
        ],
        explanation: {
          ja: '56−10−1＝45。片方の科目だけから借りる二つの場合は互いに重ならない。',
          zh: '56−10−1＝45。只借数学书与只借物理书的两类组合互不重叠。',
        },
      },
    ],
  },
  {
    problemNo: 6,
    stem: {
      ja: '同じ種類の引換券7枚を、名前の付いたA・B・Cの箱にすべて入れる。Cには少なくとも2枚入れ、AとBは0枚でもよい。箱ごとの枚数の組は何通りか。',
      zh: '把同一种兑换券7张全部放进分别标为A、B、C的盒子。C中至少放2张，A和B可以放0张。按每个盒子中的张数统计，有多少种放法？',
    },
    decisions: [
      {
        id: 'answer',
        prompt: { ja: '条件を満たす枚数の組の数を選ぶ。', zh: '请选择符合条件的张数组合数。' },
        choices: ['36', '21', '10', '243'],
        feedback: [
          { ja: 'AはCが0枚または1枚の場合も数えています。', zh: '选项A也算了C放0张或1张的情况。' },
          null,
          { ja: 'CはA・Bにも最低枚数を課しています。', zh: '选项C给A和B也规定了最低张数。' },
          { ja: 'Dは一部を先にCへ入れた後、残りの券を一枚ずつ区別して配った数です。', zh: '选项D先向C放入一部分券，再把剩余的券逐张区分来分配。' },
        ],
        explanation: { ja: '21通り。', zh: '21种。' },
      },
      {
        id: 'reason',
        prompt: { ja: '箱Cの条件をどう扱うか。', zh: '怎样处理盒子C的要求？' },
        choices: [
          { ja: '先に確保した券も含めて全て配り直す', zh: '把预留的券也一起重新分配' },
          { ja: 'Cには最低枚数だけ入れ、残りをAとBに配る', zh: 'C只放最低张数，剩下的分给A和B' },
          { ja: '全ての箱に最低枚数を確保する', zh: '每个盒子都预留最低张数' },
          { ja: 'Cに最低枚数を確保し、残りを全ての箱に配る', zh: '先给C预留最低张数，其余的可放入任意盒子' },
        ],
        feedback: [
          { ja: '配り直すと、Cに最低枚数が残るとは限らない。', zh: '重新分配可能使C达不到最低张数。' },
          { ja: 'Cが最低枚数を超える場合も含めよう。', zh: 'C超过最低张数也符合要求。' },
          { ja: 'CはA・Bに確保する必要はありません。', zh: '选项C不必给A和B预留券。' },
          null,
        ],
        explanation: { ja: 'Cには最低枚数を入れた後も券を追加できる。AとBは空でもよい。', zh: 'C达到最低张数后仍可继续放券。A和B都允许为空。' },
      },
      {
        id: 'check',
        prompt: {
          ja: 'Cの枚数を2、3、4、5、6、7枚と順に固定したとき、AとBへの分け方はそれぞれ何通りか。',
          zh: '依次固定C中的张数为2、3、4、5、6、7时，剩余兑换券分给A和B分别有多少种方法？',
        },
        choices: ['6・5・4・3・2・1', '5・4・3・2・1・0', '7・6・5・4・3・2', '6・6・6・6・6・6'],
        feedback: [
          null,
          { ja: 'BはAかBが0枚でもよい条件です。', zh: '选项B要考虑A或B可以是0张。' },
          {
            ja: 'CはCに入れた後の残りをr枚とすると、Aの候補は0〜r枚のr＋1通りです。各項が1通りずつ多くなっています。',
            zh: '选项C设给C后还剩r张，A可以分到0至r张，共r＋1种。这个选项的每一项都多算了一种。',
          },
          { ja: 'DはCへ入れる枚数ごとに残りが変わります。', zh: '选项D中，C放的张数变化时，剩余张数也会变化。' },
        ],
        explanation: {
          ja: '例えばCが2枚なら残り5枚。Aに0〜5枚を入れればBは一意。各場合を足すと21。',
          zh: '例如，C放2张时还剩5张。A可以放0至5张，B的张数随之唯一确定。各情况相加得21种。',
        },
      },
    ],
  },
  {
    problemNo: 7,
    stem: {
      ja: 'Aの札2枚、Bの札2枚、Cの札1枚を一列に並べる。同じ文字の札は区別しない。Cがどちらの端にも来ない文字列は何通りか。',
      zh: '把2张写着A的卡片、2张写着B的卡片和1张写着C的卡片排成一行。写着相同字母的卡片不作区分。C不在任一端的字母序列有多少种？',
    },
    decisions: [
      {
        id: 'answer',
        prompt: { ja: '条件を満たす文字列の数を選ぶ。', zh: '请选择符合条件的字母序列数。' },
        choices: ['30', '6', '18', '72'],
        feedback: [
          { ja: 'AはCが端に来る場合も含めています。', zh: '选项A也包含C在一端的情况。' },
          { ja: 'BはCの位置を一か所に固定しています。', zh: '选项B只把C固定在一个位置上。' },
          null,
          { ja: 'Dは同じ文字の札の交換も数えています。', zh: '选项D也把写着相同字母的卡片互换算成了新序列。' },
        ],
        explanation: { ja: '18通り。', zh: '18种。' },
      },
      {
        id: 'reason',
        prompt: { ja: '同じ文字の札を重複なく数えるにはどうするか。', zh: '怎样避免重复计算相同字母的牌？' },
        choices: [
          { ja: 'Cを両端も含めてどこにでも置く', zh: 'C可放在包括两端在内的任意位置' },
          { ja: '内側にCを置き、Aの位置だけを選ぶ', zh: '把C放在内侧，再选出放A的位置' },
          { ja: '内側にCを置き、Aの札に番号を付けて並べる', zh: '把C放在内侧，再给A牌编号排列' },
          { ja: 'Cの置き方と残りの並べ方を足す', zh: '把C的放法数与其余牌的排法数相加' },
        ],
        feedback: [
          { ja: 'Aは両端もCの候補にしています。', zh: '选项A把两端也作为C的可选位置。' },
          null,
          { ja: 'CはAの二つの位置を選ぶ順も数えています。', zh: '选项C也区分了选出两个A的位置时的先后顺序。' },
          { ja: 'DはCの位置ごとに複数の並び方があります。', zh: '选项D中，每个C的位置对应多种排法。' },
        ],
        explanation: { ja: 'Cを内側に置いた後、Aの場所を決めれば残りはすべてBになる。', zh: '把C放在内侧后，只要确定A的位置，其他位置就全是B。' },
      },
      {
        id: 'check',
        prompt: { ja: '全30列から条件に合わないものを除いて検算する式はどれか。', zh: '从全部30个序列中排除不符合条件的序列，哪个算式能验算结果？' },
        choices: ['30−6', '30−3×6', '30−2', '30−2×6'],
        feedback: [
          { ja: 'AはCが片端に来る場合だけ除いています。', zh: '选项A只排除了C在一端的情况。' },
          { ja: 'BはCが端に来る位置は二つです。', zh: '选项B中，C位于端点时只有两个位置可选。' },
          { ja: 'Cは端ごとのA・Bの並べ方を数えます。', zh: '选项C需要算出C在每个端点时A和B的排法数。' },
          null,
        ],
        explanation: { ja: 'Cが左端の6列と右端の6列は重ならない。30−12＝18。', zh: 'C在最左端的6个序列和在最右端的6个序列互不重叠。30−12＝18。' },
      },
    ],
  },
]

function buildBlank(decision: Decision, locale: Locale): MathPracticeSourceBlank {
  const choices = optionIds.map<MathPracticeSourceChoice>((id, index) => {
    const choice = decision.choices[index]
    const label = typeof choice === 'string' ? choice : choice[locale]
    const feedback = decision.feedback[index]
    return feedback === null
      ? { id, label, correct: true }
      : { id, label, wrongReason: feedback[locale] }
  })

  return {
    id: decision.id,
    prompt: decision.prompt[locale],
    choices,
    skillTag: skillByDecision[decision.id],
    knowledgeTags: [knowledgeTag],
    explanation: decision.explanation[locale],
  }
}

function buildSource(locale: Locale): CountingCrossTopicReviewSourceQuestion[] {
  return problems.map(({ problemNo, stem, decisions }) => ({
    problemNo,
    section: 'counting-review',
    sectionTitle: locale === 'ja' ? '章内確認' : '章节检查',
    title: locale === 'ja' ? `問題${problemNo}` : `第${problemNo}题`,
    estimatedSeconds: 240,
    knowledgeTags: [knowledgeTag],
    skillTags: ['calculation', 'condition-reading'],
    problem: [{ type: 'text', text: stem[locale] }],
    guide: decisions.map(({ id }) => ({ type: 'blank', blankId: id })),
    blanks: decisions.map((decision) => buildBlank(decision, locale)),
    simulation: [],
    fullExplanation: decisions.map((decision) => decision.explanation[locale]).join('\n'),
  }))
}

export const mathPracticeCountingCrossTopicReviewSource = buildSource('ja')
export const mathPracticeCountingCrossTopicReviewSourceZh = buildSource('zh')

// The wording and option order belong to completed revision 1 attempts only.
const originalReasons: Decision[] = [
  {
    id: 'reason',
    prompt: { ja: '一方だけの人を重複なく合わせる式はどれか。', zh: '哪个算式能不重复地算出只参加其中一项的人数？' },
    choices: ['(20−8)＋(18−8)', '20＋18−8', '36−(20＋18−8)', '20−18'],
    feedback: [
      null,
      { ja: 'Bには両方参加した人が一度含まれます。', zh: '选项B把两项都参加的人算了一次。' },
      { ja: 'Cはどちらにも参加しなかった人です。', zh: '选项C算的是两项都没参加的人数。' },
      { ja: 'Dは参加人数の差です。', zh: '选项D算的是两项活动参加人数之差。' },
    ],
    explanation: {
      ja: '工作だけと実験だけは重ならないので、それぞれ両方の8人を除いてから足せる。',
      zh: '只参加手工活动的人与只参加实验活动的人没有重叠。分别从两项活动的参加人数中减去两项都参加的8人，再相加。',
    },
  },
  {
    id: 'reason',
    prompt: { ja: '全体からどの番号を除けばよいか。', zh: '应该从全部编号中排除哪些编号？' },
    choices: [
      { ja: '首位が0の番号', zh: '首位为0的编号' },
      { ja: '後ろ二桁が両方0の番号', zh: '后两位都是0的编号' },
      { ja: '0を一つも含まない番号', zh: '一个0都不含的编号' },
      { ja: '0をちょうど一つ含む番号', zh: '恰好含有一个0的编号' },
    ],
    feedback: [
      { ja: 'Aは先頭0は最初から入っていません。', zh: '选项A所说的首位为0的编号一开始就不在其中。' },
      { ja: 'Bは求めたい番号の一部です。', zh: '选项B是所求编号的一部分。' },
      null,
      { ja: 'Dは0が一つの番号も求めたい範囲です。', zh: '选项D所说的含有一个0的编号也符合条件。' },
    ],
    explanation: { ja: '全体4×5×5から、0を一度も使わない4×4×4を除く。', zh: '从全部4×5×5个编号中，减去完全不用0的4×4×4个编号。' },
  },
  {
    id: 'reason',
    prompt: { ja: '候補が異なる役を先に選ぶとき、候補数の積はどれか。', zh: '先选候选人范围不同的那项工作时，各职位候选人数的乘积是什么？' },
    choices: ['7×6×5', '6×6×5', '6×5×4', '6＋6＋5'],
    feedback: [
      { ja: 'Aは司会候補にAさんを含みます。', zh: '选项A把A也列为主持候选人。' },
      null,
      { ja: 'CはAさんを残りの二役からも除いています。', zh: '选项C在另外两项工作中也排除了A。' },
      { ja: 'Dは一つの司会の選択に複数の組合せが対応します。', zh: '选项D中，每选定一名主持人，另外两项工作还对应多种安排。' },
    ],
    explanation: {
      ja: '司会だけAさんを除き、司会を決めた後はAさんを含む残りから二役を決める。',
      zh: '只有主持的候选人不包括A。选定主持人后，从包括A在内的剩余人员中安排另外两项工作。',
    },
  },
  {
    id: 'reason',
    prompt: {
      ja: '全体の配置数と、隣り合う配置数を二つの項にして、後者を引く式はどれか。',
      zh: '用两项分别表示全部排列数和相邻的排列数，并从前者减去后者，应选哪个算式？',
    },
    choices: ['5！−2×4！', '4！−3！', '4！−2×3！', '4！−2×2！'],
    feedback: [
      {
        ja: 'Aの5！と4！は一列に並べたときの数です。輪では全体の回転で一致する配置をまとめます。',
        zh: '选项A的5！和4！是一字排开时的数量。围成一圈时，旋转后能重合的排列视为同一种。',
      },
      { ja: 'BはABとBAの両方を数えます。', zh: '选项B要同时计入AB和BA两种顺序。' },
      null,
      { ja: 'DはA・Bのまとまりと残り3人で円に4単位並びます。', zh: '选项D中，A、B组成的整体加上其余3人，共有4个单位围成一圈。' },
    ],
    explanation: {
      ja: '隣り合う二人を一まとまりとすると4単位の輪で3！通り。まとまりの内部は二通り。',
      zh: '把相邻两人看作一个整体，4个单位围成一圈有3！种排法。整体内部有两种顺序。',
    },
  },
  {
    id: 'reason',
    prompt: { ja: '数学・物理の冊数で分けると、どの二つの場合を足すか。', zh: '按数学书和物理书的本数分类，应该把哪两种情况相加？' },
    choices: [
      { ja: '(1,2)と(2,1)', zh: '(1,2)和(2,1)' },
      { ja: '(1,1)と(2,2)', zh: '(1,1)和(2,2)' },
      { ja: '(3,0)と(0,3)', zh: '(3,0)和(0,3)' },
      { ja: '(1,2)と(3,0)', zh: '(1,2)和(3,0)' },
    ],
    feedback: [
      null,
      { ja: 'Bは合計冊数が3になりません。', zh: '选项B中，两种情况下的总本数都不是3。' },
      { ja: 'Cは一方を全く含みません。', zh: '选项C的两种情况都缺少一个科目。' },
      { ja: 'Dは数学だけの場合を除き、数学2・物理1を含めます。', zh: '选项D要排除全是数学书的情况，并计入数学2本、物理1本的情况。' },
    ],
    explanation: {
      ja: '(数学1,物理2)と(数学2,物理1)は重ならず全条件を満たす。',
      zh: '（数学1本、物理2本）和（数学2本、物理1本）这两类互不重叠，并涵盖所有符合条件的情况。',
    },
  },
  {
    id: 'reason',
    prompt: { ja: 'Cへ先に2枚入れた後、残りを表す丸と仕切りの数はどれか。', zh: '先往C中放2张后，表示剩余分配需要几个圆点和几条隔板？' },
    choices: [
      { ja: '丸7・仕切り2', zh: '7个圆点、2条隔板' },
      { ja: '丸5・仕切り3', zh: '5个圆点、3条隔板' },
      { ja: '丸3・仕切り2', zh: '3个圆点、2条隔板' },
      { ja: '丸5・仕切り2', zh: '5个圆点、2条隔板' },
    ],
    feedback: [
      { ja: 'AはCに確保した2枚を含みます。', zh: '选项A包括了已经给C预留的2张。' },
      { ja: 'Bは三つの箱を仕切り二本で区切ります。', zh: '选项B中，区分三个盒子只需两条隔板。' },
      { ja: 'CはA・Bに確保する必要はありません。', zh: '选项C不必给A和B预留券。' },
      null,
    ],
    explanation: {
      ja: '残り5枚を名前付きの三つの箱へ区切って入れる。計7位置から仕切り2位置を選ぶ。',
      zh: '把剩余5张分配到三个有名称的盒子中。在7个位置中选2个放隔板。',
    },
  },
  {
    id: 'reason',
    prompt: { ja: 'Cを先に置く考え方で、同じ列を重複なく数える式はどれか。', zh: '先放C时，哪个算式能保证同一个序列只数一次？' },
    choices: ['5×₄C₂', '3×₄C₂', '3×₄P₂', '3＋₄C₂'],
    feedback: [
      { ja: 'Aは両端もCの候補にしています。', zh: '选项A把两端也作为C的可选位置。' },
      null,
      { ja: 'CはAの二つの位置を選ぶ順も数えています。', zh: '选项C也区分了选出两个A的位置时的先后顺序。' },
      { ja: 'DはCの位置ごとに複数の並び方があります。', zh: '选项D中，每个C的位置对应多种排法。' },
    ],
    explanation: {
      ja: 'Cには内側の3枠を選べる。その各々で残る4枠のうちAを置く2枠を順序なしで決める。',
      zh: 'C可放在内侧3个位置之一。每次放好C，再从剩余4个位置中选2个放A，不区分选位置的先后顺序。',
    },
  },
]

export function originalCountingReview(source: MathPracticeSourceQuestion, locale: Locale): MathPracticeSourceQuestion {
  const reason = buildBlank(originalReasons[source.problemNo - 1], locale)
  const blanks = source.blanks.map(blank => blank.id === 'reason' ? reason : blank)
  return { ...source, blanks, fullExplanation: blanks.map(blank => blank.explanation).join('\n') }
}
