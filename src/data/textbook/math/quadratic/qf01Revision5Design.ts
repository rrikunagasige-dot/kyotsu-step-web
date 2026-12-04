import { mathQuadraticQF01Revision3Unit } from './qf01Lesson'
import { qf01Replacements, type QF01RepairStep } from './qf01Revision4Design'

// P-005: preserve unchanged revision-4 items; changed learning actions have new IDs.
// Keys remain the revision-3 canonical interactions consumed by the reading plan.
type Display = Pick<QF01RepairStep, 'before' | 'template' | 'after'>

function step(
  id: string,
  prompt: string,
  answer: string,
  choices: string[],
  hints: [string, string],
  wrongReasons: Record<string, string>,
  display: Display,
): QF01RepairStep {
  return {
    item: {
      id, label: prompt, prompt, answer, acceptedAnswers: [], answerType: 'formula', choices,
      purpose: 'representation-link', scaffoldLevel: 'medium', hints,
    },
    prompt, wrongReasons, ...display,
  }
}

function retained(id: string, index = 0, display?: Display): QF01RepairStep {
  const original = qf01Replacements[id]?.[index]
  if (!original) throw new Error('QF01_REVISION5_MISSING_REVISION4_STEP')
  // The item, grading contract and reasons remain the original objects.
  return display ? { ...original, ...display } : original
}

const firstProduct = mathQuadraticQF01Revision3Unit.sections.flatMap(section => section.items)
  .find(item => item.id === 'qf01-n01-answer')
if (!firstProduct) throw new Error('QF01_REVISION5_MISSING_FIRST_PRODUCT')

export const qf01Revision5Replacements: Record<string, QF01RepairStep[]> = {
  ...qf01Replacements,

  'qf01-n01-answer': [
    {
      item: firstProduct,
      prompt: '規則の最初の計算を、入力2を使った積で表そう。',
      template: '\\text{出てくる数}=§0§-6',
      wrongReasons: {
        '4+2': '最初の操作は4を足すことではなく、入力を4倍することです。',
        '2−4': '入力2から4を引くのではありません。まず入力を4倍し、その後で6を引きます。',
      },
    },
    step(
      'qf01-r5-n01-product-value-answer',
      '選んだ積4×2の値を求めよう。', '8', ['8', '6', '2'],
      ['まだ最後の引き算は行わず、積の部分だけを計算します。', '入力2を4個分にした値を求めます。'],
      {
        '6': '6はこの後に引く数です。ここでは4×2の積を求めます。',
        '2': '2は入力そのものです。4倍する操作を反映します。',
      },
      { template: '=§0§-6' },
    ),
  ],

  'qf01-n03-answer': [
    retained('qf01-n03-answer'),
    step(
      'qf01-r5-n03-negative-product-sign-answer',
      '4×(−1)の積の符号を選ぼう。', '-', ['-', '+'],
      ['掛ける二つの数の符号を確かめます。', '正の数と負の数を掛けたときの符号を使います。'],
      { '+': '4は正、−1は負なので、積は負です。+では入力の負号を反映できません。' },
      { template: 'f(-1)=§0§4-6' },
    ),
  ],

  'qf01-n06-answer': [
    retained('qf01-n06-answer'),
    retained('qf01-n06-answer', 1, {
      // Keep the sign decision, but do not finish the next magnitude calculation.
      template: 'f(a-1)=4a\\;§0§\\;(4\\times1)-6',
    }),
    step(
      'qf01-r5-n06-negative-product-magnitude-answer',
      '負号を残し、4×1の値を入れよう。', '4', ['4', '1', '6'],
      ['前の判断で決めた負号は変えず、積の大きさを計算します。', '4を1倍した値を、元の規則の−6と区別します。'],
      {
        '1': '1は掛ける相手です。外側の4も使って積を求めます。',
        '6': '6は元の規則で最後に引く数です。分配でできた4×1の値ではありません。',
      },
      { template: 'f(a-1)=4a-§0§-6' },
    ),
  ],

  'qf01-n08-answer': [
    retained('qf01-n08-answer'),
    step(
      'qf01-r5-n08-square-second-factor-answer',
      '−1の二乗を、同じ数二つの積に戻そう。', '-1', ['-1', '1', '2'],
      ['括弧内の負号も含めて、二乗の対象を確認します。', '二乗では、同じ基底を二つの因数として掛けます。'],
      {
        '1': '二つ目の因数も−1です。1では基底に含まれる負号が落ちています。',
        '2': '二乗は基底を二つ掛ける操作です。指数の2を因数として掛けるのではありません。',
      },
      { template: '(-1)^2=(-1)\\times(§0§)' },
    ),
    retained('qf01-n08-answer', 1, { template: '=§0§' }),
  ],

  'qf01-r3-n10-operation-order-answer': [
    step(
      'qf01-r5-n10-square-exponent-answer',
      '今の規則で、入力2に付く指数を選ぼう。', '2', ['2', '1', '3'],
      ['使っている規則f(x)=x²−1へ戻ります。', '入力を替えても、規則が指定する指数は変えません。'],
      {
        '1': '指数1では入力をそのまま使うことになり、規則の二乗を反映しません。',
        '3': '今の規則は三乗ではなく二乗です。',
      },
      { template: 'f(2)=2^{§0§}-1' },
    ),
  ],

  'qf01-n12a-answer': [
    retained('qf01-n12a-answer', 0, {
      before: ['(a-1)^2=(a-1)(a-1)'],
      template: '(a-1)^2=a(a-1)+(§0§)(a-1)',
    }),
  ],

  'qf01-n12b-answer': [
    step(
      'qf01-r5-n12b-square-exponent-answer',
      'aを二つ掛けた積を、指数で表そう。', '2', ['2', '1', '3'],
      ['同じ因数aを何回掛けているかを数えます。', '積a×aを、同じ底aの累乗で表します。'],
      {
        '1': 'aは一つだけではありません。同じaを二つ掛けています。',
        '3': '因数aを三つ掛けた式ではありません。',
      },
      {
        before: ['a(a-1)=a\\times a+a\\times(-1)'],
        template: 'a\\times a=a^{§0§}',
      },
    ),
    retained('qf01-n12b-answer', 0, { before: [], after: [] }),
  ],

  'qf01-n12c-answer': [
    step(
      'qf01-r5-n12c-negative-linear-operand-answer',
      '−1を掛けた文字の項を完成させよう。', 'a', ['a', '1', 'a^2'],
      ['−1を掛けることと、文字aを別の数に置き換えることを区別します。', 'aの値の正負を仮定せず、−1倍した式として表します。'],
      {
        '1': '文字aを定数1に替えています。一般のaに対する積を表す式にはなりません。',
        'a^2': '掛けている相手は−1です。aをもう一つ掛ける操作ではありません。',
      },
      {
        before: ['(-1)(a-1)=(-1)\\times a+(-1)\\times(-1)'],
        template: '(-1)\\times a=-§0§',
        after: ['(-1)(a-1)=-a+(-1)\\times(-1)'],
      },
    ),
    retained('qf01-n12c-answer', 0, { before: [], after: ['(a-1)^2=a^2-a-a+1'] }),
  ],

  'qf01-r3-n14-perimeter-expression-answer': [
    step(
      'qf01-r5-n14-perimeter-x-coefficient-answer',
      '四辺の和で、xの辺は何本分あるだろう。', '2', ['2', '1', '4'],
      ['縦と横を同じ長さとはみなさず、同じ文字の辺をまとめます。', 'x+y+x+yの中で、xの項を数えます。'],
      {
        '1': '四辺の和にはxが二回現れます。反対側のxも数えます。',
        '4': '四辺すべてがxではありません。横の二辺はyとして残します。',
      },
      { before: ['x+y+x+y=(x+x)+(y+y)'], template: 'x+y+x+y=§0§x+2y' },
    ),
  ],

  'qf01-r3-n15-same-operation-answer': [
    step(
      'qf01-r5-n15-common-divisor-answer',
      '共通係数をなくすため、両辺を同じどの数で割ろう。', '2', ['2', '4', '20'],
      ['左右へ同じ操作をするだけでなく、左の共通係数を1にする目的を確認します。', '2xと2yの両方の係数をなくせる除数を考えます。'],
      {
        '4': '両辺を4で割っても等式は保てますが、左辺はx/2+y/2となり、共通係数2を取り除く今回の形にはなりません。',
        '20': '両辺を20で割っても等式は保てますが、左辺の係数が1になりません。共通係数をなくす目的と照合します。',
      },
      { template: '(2x+2y)\\div§0§=40\\div§0§' },
    ),
  ],

  'qf01-n16-answer': [
    step(
      'qf01-r5-n16-subtract-x-sign-answer',
      '左辺にyだけを残すため、両辺のxに付ける符号を選ぼう。', '-', ['-', '+'],
      ['左辺で打ち消したいのはxです。', '等号の両側へ同じ項を加えるか引き、左のxが消える方を選びます。'],
      { '+': '両辺へxを足せば等式は保てますが、左辺は2x+yになり、yだけを残せません。' },
      { template: 'x+y§0§x=20§0§x' },
    ),
    step(
      'qf01-r5-n16-remaining-x-answer',
      '左のxを消した後、右辺で20から引く項を入れよう。', 'x', ['x', 'y', '20'],
      ['いま両辺から引いた項を、同じまま右辺にも残します。', '残したいyと、両辺から引いたxを区別します。'],
      {
        'y': '両辺から引いたのはxです。右辺だけyを引く式へ替えてはいけません。',
        '20': '右辺の20は元の定数です。いま両辺から引いた項は20ではありません。',
      },
      { template: 'y=20-§0§' },
    ),
  ],

  'qf01-n18-answer': [
    step(
      'qf01-r5-n18-add-x-answer',
      '左の−xを打ち消すため、両辺へ同じ項を足そう。', 'x', ['x', '-x', '20'],
      ['20−x>0の左辺で、消したい項を確認します。', '−xと足して0になる項を、両辺へ同じように加えます。'],
      {
        '-x': '−xをさらに足すと左辺は20−2xです。消したい項が打ち消されません。',
        '20': '両辺へ20を足しても左辺の−xが残ります。今回の目的は−xを消すことです。',
      },
      { template: '20-x+§0§>0+§0§', after: ['20>x'] },
    ),
    retained('qf01-n18-answer', 0, { before: [] }),
  ],

  'qf01-r3-n19-endpoints-answer': [
    step(
      'qf01-r5-n19-zero-height-answer',
      '縦xに0を入れると、縦の長さはいくつになるだろう。', '0', ['0', '20', '40'],
      ['いま求めているのは横ではなく、入力で表す縦の長さです。', '縦の長さを表すxへ、端点0を入れます。'],
      {
        '20': '20はx=0のときの横の長さです。ここで尋ねているのは縦xの長さです。',
        '40': '40は周の長さです。縦一辺の長さとは区別します。',
      },
      { template: 'x=0:\\quad\\text{縦}=§0§\\,\\mathrm{cm}' },
    ),
    step(
      'qf01-r5-n19-zero-width-answer',
      '縦xに20を入れると、横yはいくつになるだろう。', '0', ['0', '20', '40'],
      ['横の長さは、既に得たy=20−xで求めます。', 'xを20に替え、右辺の引き算を計算します。'],
      {
        '20': '20は入れた縦の長さです。横は20−20を計算して求めます。',
        '40': '40は周の長さです。横yには20−xの式を使います。',
      },
      { template: 'x=20:\\quad y=20-20=§0§\\,\\mathrm{cm}' },
    ),
  ],

  'qf01-n21-answer': [
    step(
      'qf01-r5-n21-upper-bound-relation-answer',
      '正のxを20から引いた横yと、20を比べよう。', '<', ['<', '=', '>'],
      ['入力の範囲と、横の関係式y=20−xを使います。', '正の数を引いた結果を、引く前の数と比べます。'],
      {
        '=': 'xは0ではなく正です。20から正のxを引くので、20と等しくはなりません。',
        '>': '20から正の数を引いています。結果が20より大きくなる関係ではありません。',
      },
      { template: 'y§0§20' },
    ),
  ],

  'qf01-r3-n22-inverse-answer': [
    step(
      'qf01-r5-n22-remove-negative-x-sign-answer',
      '右辺の−xを消すため、両辺へ行う操作の符号を選ぼう。', '+', ['+', '-'],
      ['y=20−xの右辺で、打ち消したい項を確認します。', '右の−xと打ち消し合う項を、左にも同じように加えます。'],
      { '-': '両辺からxを引くと右辺は20−2xです。右の−xを消す目的を満たしません。' },
      { before: ['y=20-x'], template: 'y§0§x=20-x§0§x', after: ['y+x=20'] },
    ),
    step(
      'qf01-r5-n22-subtract-y-answer',
      '左辺にxだけを残すため、両辺から同じ項を引こう。', 'y', ['y', 'x', '20'],
      ['y+x=20の左辺で、残す項と消す項を分けます。', '左辺のyが打ち消される項を、右辺からも同じように引きます。'],
      {
        'x': 'xを引くと左辺に残るのはyです。今はxを残すことが目的です。',
        '20': '20を引いても左辺のyは消えません。消したい項に対応する操作を選びます。',
      },
      { template: 'y+x-§0§=20-§0§', after: ['x=20-y'] },
    ),
    step(
      'qf01-r5-n22-inverse-return-sign-answer',
      '作った入力20−yを元の関数へ戻し、括弧を外そう。', '+', ['+', '-'],
      ['括弧の前の負号は、20−y全体に掛かります。', '括弧内の−yにも−1を掛けたときの符号を考えます。'],
      { '-': '−(20−y)=−20+yです。−yのままでは、括弧内の第二項へ外側の負号を分配していません。' },
      {
        template: '20-(20-y)=20-20§0§y',
        after: ['=y'],
      },
    ),
  ],
}
