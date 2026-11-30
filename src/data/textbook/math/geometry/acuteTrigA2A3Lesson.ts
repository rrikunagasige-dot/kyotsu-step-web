import { validateTextbookUnits } from '../../../../domain/textbookSchema'
import { acuteTrigA1ChapterId } from './acuteTrigA1Lesson'

export const acuteTrigA2A3UnitId = 'math-geometry-acute-trig-9-13'

type Choice = { value: string; hint?: string; latex?: string }

export type RatioTable = {
  caption: string
  headers: readonly string[]
  rows: readonly (readonly string[])[]
  correct?: readonly [row: number, column: number]
}

export type AcuteTrigDecision = {
  id: string
  screen: 9 | 10 | 11 | 12 | 13
  title: string
  prompt: string
  choices: readonly Choice[]
  answer: string
  explanation: readonly string[]
  table?: RatioTable
  revealedTable?: RatioTable
}

const ratioHeaders = ['角', '正弦 sin', '余弦 cos', '正接 tan']
const gradeAngleTable: RatioTable = {
  caption: '0.20に近い正接を探す',
  headers: ['角', '正接 tan'],
  rows: [['10°', '0.1763'], ['11°', '0.1944'], ['12°', '0.2126']],
  correct: [1, 1],
}

export const specialAngleRatios: RatioTable = {
  caption: '30°・45°・60°の三角比',
  headers: ratioHeaders,
  rows: [
    ['30°', '1/2', '√3/2', '1/√3'],
    ['45°', '1/√2', '1/√2', '1'],
    ['60°', '√3/2', '1/2', '√3'],
  ],
}

export const acuteTrigDecisions: readonly AcuteTrigDecision[] = [
  {
    id: 'a2-09a', screen: 9, title: '特殊角の比をつくる',
    prompt: '一辺2の正三角形を、高さで半分に分けました。できた直角三角形の底辺は1、斜辺は2です。高さはいくつでしょうか。',
    choices: [
      { value: '√3', latex: String.raw`\sqrt{3}` },
      { value: '1', hint: '底辺と高さが等しい三角形なら、二つの鋭角は何度になるかな。' },
      { value: '3', hint: '差で出た値は高さの二乗です。二乗して3になる正の長さを考えよう。' },
    ],
    answer: '√3',
    explanation: ['三平方の定理で、高さの二乗は2²−1²＝3です。高さは正なので√3です。'],
  },
  {
    id: 'a2-09b', screen: 9, title: '30°の対辺を選ぶ',
    prompt: '30°を基準にしたとき、対辺はどちら？',
    choices: [
      { value: '長さ1' },
      { value: '長さ√3', hint: '30°の頂点に高さの辺が接しているか見よう。' },
      { value: '長さ2', hint: '直角の向かいは斜辺。今は30°の向かいを見よう。' },
    ],
    answer: '長さ1',
    explanation: [
      '30°の対辺は長さ1です。同じ図で60°を基準にすると、対辺と底辺が入れ替わります。',
      '45°の図では直角辺は1と1です。三平方の定理で斜辺は√2です。三つの角の比を表で確かめましょう。',
    ],
  },
  {
    id: 'a2-10a', screen: 10, title: '三角比の表を二方向で読む',
    prompt: '角の行と三角比の列を交差させます。表の値は小数第4位までの近似です。表の20°の行で、cos 20°の値はいくつ？',
    choices: [
      { value: '0.3420', hint: 'それは正弦の列。式の記号と列を照合しよう。' },
      { value: '0.9397' },
      { value: '0.3640', hint: 'その列にはtanとあります。cosの列を探そう。' },
    ],
    answer: '0.9397',
    explanation: ['20°の行と余弦の列の交点から、cos 20°≈0.9397です。'],
    table: { caption: '角から比を読む', headers: ratioHeaders, rows: [['20°', '0.3420', '0.9397', '0.3640']], correct: [0, 2] },
  },
  {
    id: 'a2-10b', screen: 10, title: '正弦から近い角を選ぶ',
    prompt: '正弦の表の値が0.39に最も近い角は？',
    choices: [
      { value: '22°', hint: '0.39より小さい値と大きい値の両方で、差を比べよう。' },
      { value: '23°' },
      { value: '24°', hint: '0.39との差を、隣の行でも計算してみよう。' },
    ],
    answer: '23°',
    explanation: ['0.39との差は順に0.0154、0.0007、0.0167です。最も近いのは0.3907なので、角は約23°です。24°の行は比較のための補助値です。'],
    table: { caption: '比から近い角を選ぶ', headers: ['角', '正弦 sin'], rows: [['22°', '0.3746'], ['23°', '0.3907'], ['24°', '0.4067']], correct: [1, 1] },
  },
  {
    id: 'a2-10c', screen: 10, title: '63°の正弦を表で読む',
    prompt: '表から sin 63° の値を読もう。',
    choices: [
      { value: '0.8910' },
      { value: '0.4540', hint: '選んだ値は余弦の列です。sinの列を探そう。' },
      { value: '1.9626', hint: '選んだ値は正接の列です。sinの列を探そう。' },
    ],
    answer: '0.8910',
    explanation: ['63°の行と正弦の列の交点から、sin 63°≈0.8910です。'],
    table: { caption: '角から比を読む', headers: ratioHeaders, rows: [['63°', '0.8910', '0.4540', '1.9626']], correct: [0, 1] },
  },
  {
    id: 'a2-10d', screen: 10, title: '50°の正接を表で読む',
    prompt: '表から tan 50° の値を読もう。',
    choices: [
      { value: '0.7660', hint: '選んだ値の列見出しを確かめて、正接の列を探そう。' },
      { value: '1.1918' },
      { value: '0.6428', hint: '選んだ値の列見出しを確かめて、正接の列を探そう。' },
    ],
    answer: '1.1918',
    explanation: ['50°の行と正接の列の交点から、tan 50°≈1.1918です。'],
    table: { caption: '角から比を読む', headers: ratioHeaders, rows: [['50°', '0.7660', '0.6428', '1.1918']], correct: [0, 3] },
  },
  {
    id: 'a2-10e', screen: 10, title: '余弦から近い角を選ぶ',
    prompt: '余弦の表の値が0.53に最も近い角は？',
    choices: [
      { value: '57°', hint: '候補の値と0.53との差を比べよう。表の丸め値にぴったりの行は必要ありません。' },
      { value: '58°' },
      { value: '59°', hint: '候補の値と0.53との差を比べよう。表の丸め値にぴったりの行は必要ありません。' },
    ],
    answer: '58°',
    explanation: ['0.53との差は順に0.0146、0.0001、0.0150です。最も近いのは0.5299なので、角は約58°です。'],
    table: { caption: '比から近い角を選ぶ', headers: ['角', '余弦 cos'], rows: [['57°', '0.5446'], ['58°', '0.5299'], ['59°', '0.5150']], correct: [1, 1] },
  },
  {
    id: 'a2-10f', screen: 10, title: '正接から近い角を選ぶ',
    prompt: '正接の表の値が0.14に最も近い角は？',
    choices: [
      { value: '7°', hint: '0.14の上下にかかわらず、距離が小さい値を選ぼう。' },
      { value: '8°' },
      { value: '9°', hint: '0.14の上下にかかわらず、距離が小さい値を選ぼう。' },
    ],
    answer: '8°',
    explanation: ['0.14との差は順に0.0172、0.0005、0.0184です。最も近いのは0.1405なので、角は約8°です。'],
    table: { caption: '比から近い角を選ぶ', headers: ['角', '正接 tan'], rows: [['7°', '0.1228'], ['8°', '0.1405'], ['9°', '0.1584']], correct: [1, 1] },
  },
  {
    id: 'a3-11a', screen: 11, title: 'ケーブルカーの水平距離',
    prompt: '傾き10°の斜面を100 m進みます。水平距離を x m とします。x を表す式を選ぼう。距離は1 m未満を四捨五入します。',
    choices: [
      { value: '100 sin10°', latex: String.raw`100\sin 10^\circ`, hint: 'x の辺は角Aの向かい側かな。角Aと同じ頂点を持つ辺を探そう。' },
      { value: '100 tan10°', latex: String.raw`100\tan 10^\circ`, hint: '分かっている100 mの辺を含む比を探そう。Cの直角の向かいにある辺はどれかな。' },
      { value: '100 cos10°', latex: String.raw`100\cos 10^\circ` },
    ],
    answer: '100 cos10°',
    explanation: ['cos 10°＝x/100 なので、x≈100×0.9848＝98.48 mです。1 m未満を四捨五入して98 mです。'],
  },
  {
    id: 'a3-12a', screen: 12, title: '俯角と地面の距離',
    prompt: '高さ15 mの屋上Bから地面のAを見下ろします。屋上を通る水平線から視線までの角は14°です。この角を俯角といいます。校舎の真下をC、地面の距離CAを x m とします。地面の水平線と視線の間の鋭角は？',
    choices: [
      { value: '14°' },
      { value: '76°', hint: '視線と高さの辺の間を見ていないかな。Aでは地面の辺から測ります。' },
      { value: '90°', hint: '直角があるのは地面と高さの交点Cです。視線と地面が交わる点を見よう。' },
    ],
    answer: '14°',
    explanation: ['平行な二本の水平線を視線が横切るので、錯角が等しくなります。地面側の角も14°です。'],
  },
  {
    id: 'a3-12b', screen: 12, title: '俯角から距離を表す',
    prompt: '地面の14°を使い、x を求める式を選ぼう。距離は小数第1位まで求めます。',
    choices: [
      { value: 'tan14°=x/15', latex: String.raw`\tan 14^\circ=\frac{x}{15}`, hint: 'Aを基準に、高さの辺はAの向かいか、Aに接しているかを見よう。' },
      { value: 'tan14°=15/x', latex: String.raw`\tan 14^\circ=\frac{15}{x}` },
      { value: 'sin14°=15/x', latex: String.raw`\sin 14^\circ=\frac{15}{x}`, hint: 'x の辺と視線のうち、Cの直角の向かいにあるのはどれかな。' },
    ],
    answer: 'tan14°=15/x',
    explanation: ['x＝15/tan 14° なので、地面の距離は約60.2 mです。AからBを見上げたときの14°を仰角と呼びます。'],
  },
  {
    id: 'a3-13a', screen: 13, title: '勾配20%を角に直す',
    prompt: '勾配20%の坂では、水平に100 m進むごとに20 m上がります。地面と坂の角Aを調べるには、表のどの列で0.20に近い値を探しますか。',
    choices: [
      { value: '正弦', hint: '100 mは地面に沿う距離。斜辺を分母にする比で、100 mを使えるかな。' },
      { value: '余弦', hint: '分かっている高さ20 mは角Aのどちら側かな。高さと水平距離を両方使う比を探そう。' },
      { value: '正接' },
    ],
    answer: '正接',
    explanation: ['高さ20 mを水平距離100 mで割るので、tan A＝20/100＝0.20です。正接の表で近い値を探します。'],
    revealedTable: gradeAngleTable,
  },
  {
    id: 'a3-13b', screen: 13, title: '勾配から近い角を選ぶ',
    prompt: '正接の値が0.20に最も近いのは何度？',
    choices: [
      { value: '10°', hint: '0.20との差を他の二つでも比べよう。' },
      { value: '11°' },
      { value: '12°', hint: '0.20より小さい表の値でも、差が小さければ近いといえます。' },
    ],
    answer: '11°',
    explanation: ['0.20との差は順に0.0237、0.0056、0.0126です。最も近いのは0.1944なので、角Aは約11°です。正接の分母は水平距離です。'],
    table: gradeAngleTable,
  },
]

export const [acuteTrigA2A3Unit] = validateTextbookUnits([{
  schemaVersion: '1.1',
  unitId: acuteTrigA2A3UnitId,
  revision: 1,
  status: 'published',
  subject: 'math-1a',
  title: '特殊角・三角比表・測量',
  chapter: {
    chapterId: acuteTrigA1ChapterId,
    chapterNumber: '4',
    chapterTitle: '図形と計量',
    unitCode: '4A2-A3',
    orderInChapter: 2,
    sourcePages: [107, 108, 109, 110],
  },
  source: { type: 'reference', label: '啓林館 深進数学Ⅰ 第4章 図形と計量', rightsNote: '教科書ガイド p.133–135。学習用の図は描き起こし。' },
  objectives: ['特殊角の三角比を求め、三角比の表を測量に使う。'],
  sections: [{
    id: 'acute-trig-9-13', number: '1', title: '特殊角・三角比表・測量', role: 'concept',
    items: acuteTrigDecisions.map(decision => ({
      id: decision.id,
      label: decision.title,
      prompt: decision.prompt,
      answer: decision.answer,
      answerType: 'text',
      choices: decision.choices.map(choice => choice.value),
    })),
  }],
}])
