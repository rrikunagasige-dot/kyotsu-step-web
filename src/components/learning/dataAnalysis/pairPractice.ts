export const pairKey = 'juku.da.transfer.349.pairs.1'
export type Round = { stage:number; words:string[]; paper:boolean[]; numbers:string[]; notes:string }
type History = { rounds:Round[]; status:'ok'|'protected'|'unsaved' }
export const emptyRound=():Round=>({stage:0,words:['','',''],paper:[false,false,false],numbers:Array(6).fill(''),notes:''})
export const answered=(r:Round,i:number)=>r.paper[i] || !!r.words[i].trim()
const strings=(a:string[],n:number,max:number)=>Array.isArray(a)&&a.length===n&&a.every(x=>typeof x==='string'&&x.length<=max)
function valid(r:Round,last:boolean){
   return r&&[0,1,2,3,4].includes(r.stage)&&(last||r.stage===4)&&strings(r.words,3,2400)&&
  Array.isArray(r.paper)&&r.paper.length===3&&r.paper.every(x=>typeof x==='boolean')&&
  strings(r.numbers,6,20)&&typeof r.notes==='string'&&r.notes.length<=1200&&
  r.words.every((s,i)=>i>=r.stage||r.paper[i]||!!s.trim())&&
  r.words.every((s,i)=>i<=r.stage||(!s&&!r.paper[i]))&&
  (r.stage>=3||!r.numbers.some(Boolean))&&(r.stage===4||!r.notes)
}

export function readPairs():History {
  try {
    const raw=sessionStorage.getItem(pairKey)
    if (raw===null) return {rounds:[emptyRound()],status:'ok'}
    const a:Round[]=JSON.parse(raw)
    if (Array.isArray(a)&&a.length&&a.every((r,i)=>valid(r,i===a.length-1))) return {rounds:a,status:'ok'}
  } catch { /* Do not overwrite a record we cannot read. */ }
  return {rounds:[emptyRound()],status:'protected'}
}

export function savePairs(history:History,rounds:Round[]):History {
  if (history.status==='protected') return {rounds,status:'protected'}
  try {
    sessionStorage.setItem(pairKey,JSON.stringify(rounds))
    return {rounds,status:'ok'}
  } catch {
    return {rounds,status:'unsaved'}
  }
}

export const records = [
  ['A',3,20],['B',1,22],['C',5,18],['D',2,23],['E',4,17],
] as const
export const given='5人が同じ課題に取り組んだ。全員で1回練習した後、追加で何回練習するかは各自が決めた。表は追加の回数と、本番で課題を終えるまでの時間を示している。'
export const labels=['元の記録','時間だけを並べ替えた表','回数と得点に換算した記録']
export const questions=[
  '追加の練習回数と本番の時間にどんな関係があるか。直線的な関係の向きと強さを、単位に左右されない一つの数で表そう。使う指標を選んだ理由と計算を書き、この表だけで練習の効果を言い切れるか説明しよう。',
  '記録係は、時間の行だけを左から小さい順に並べ直した。「それぞれの平均は同じだから、この表でも元の関係が分かる」と言う。並べ直した表で同じ指標を求め、この考えをどう評価するか説明しよう。',
  '元の5人の記録に戻ろう。共通の練習も含めた回数を使い、本番の時間を得点に換算する。得点は60から秒数の2倍を引いた値とする。回数と得点について同じ指標を求め、関係の向きと強さがどうなったか、理由も説明しよう。'
]
// Pairs of vertical bars delimit short expressions that belong on one line.
export const examples=[
  [
    '同じ人の追加回数と秒数を一組にする。単位を変えても直線的な関係の向きと強さを比べたい。共分散を二つの標準偏差の積で割ると単位が消えるので、相関係数を使う。',
    '回数の合計は15回、時間の合計は100秒。5人で割ると平均は3回と20秒。各人の値からそれぞれの平均を引くと、Aから順に次の偏差が得られる。',
    '回数の偏差　|0，−2，2，−1，1|',
    '時間の偏差　|0，2，−2，3，−3|',
    '偏差を2乗して足すと、回数は|0＋4＋4＋1＋1＝10|、時間は|0＋4＋4＋9＋9＝26|。各人の二つの偏差をかけて足すと、|0−4−4−3−3＝−14|。',
    '共分散は|−14÷5＝−2.8|。二つの分散は|10÷5＝2| と |26÷5＝5.2|。標準偏差の積はその積の平方根だから |√10.4|。分子と分母の両方を5倍すれば、分子は偏差の積の和、分母は二つの偏差平方和をかけた値の平方根になる。',
    '分母は |5×√10.4＝√260|。',
    '|−14÷√260＝−0.868…|',
    '小数第3位が8なので、四捨五入して |−0.87|。この5人には、追加の練習回数が多いほど時間が短い傾向がある。ただし、練習回数は自分で選んでいる。課題への慣れなどが両方に関わる可能性があり、練習が原因とは断定できない。'
  ],
  [
    '時間だけを小さい順にすると、Aから順に17、18、20、22、23秒。たとえばBの追加練習は1回のままなのに、22秒だった記録が別の人の18秒になる。',
    '各行に含まれる数とその個数は変わらない。平均と偏差平方和は変わらず、分母には同じ |√260| を使える。',
    '回数の偏差　|0，−2，2，−1，1|',
    '時間の偏差　|−3，−2，0，2，3|',
    '偏差の積の和は |0＋4＋0−2＋3＝5|。',
    '|5÷√260＝0.310…|',
    '四捨五入すると |0.31|。符号まで変わった。元の5人の関係はこの表では調べられない。組が崩れても偶然同じ値になる場合があるので、数値だけで判断せず、生徒ごとに組を保って並べ替える。'
  ],
  [
    '元の表で回数に1を足すと平均も1増えて4回になる。各人の値から平均を引けば、足した1は消える。回数の偏差は元と同じ。',
    '得点はAから順に20、16、24、14、26点。平均は |60−2×20＝20| 点。秒数が平均より1秒多いと得点は平均より2点低い。得点の偏差は時間の偏差の−2倍になる。',
    '得点の偏差　|0，−4，4，−6，6|',
    '偏差の積の和は |−14×（−2）＝28|。得点の偏差平方和は |26×4＝104|。分母は10と104の積の平方根。平方根をとると分母は元の2倍になる。',
    '|28÷√1040＝0.868…|',
    '四捨五入して |0.87|。時間が短いほど点は高いので向きが逆になった。分子は−2倍、分母は2倍だから、強さを表す絶対値は変わらない。ここでは同じ人の記録の対応も保たれている。'
  ]
]

const answers=['-14','-0.87','5','0.31','28','0.87']
export function feedback(index:number,raw:string){
  const input=raw.normalize('NFKC').trim().replace(/^−/,'-')
  if(!input)return ''
  if(!/^[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)$/.test(input))return '数だけを入力しよう。負の数は先頭にマイナスを付けよう。'
  const abs=input.replace(/^[+-]/,'').replace(/^0+(?=\d)/,'').replace(/^\./,'0.').replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'')
  const value=(input.startsWith('-')&&abs!=='0'?'-':'')+abs
  if(value===answers[index])return 'この数値は合っています。'
  const n=Number(value)
  if(String(n)!==value)return '桁数と小数点の位置を確かめよう。'
  if(index%2 && Math.abs(n)>1)return '相関係数の絶対値は1以下。偏差の積の和と、割った後の値を区別しよう。'
  if(index%2===0){
    if(n*5===Number(answers[index]))return '5人で割った値は共分散。この欄には、割る前の和を書こう。'
  }
  if(n===-Number(answers[index]))return index>=4?'秒数が大きい人ほど得点は高いかな。平均との差の符号を確かめよう。':'片方だけが平均より小さい組で、偏差の積はどんな符号になるかな。'
  if(answers.includes(value)&&answers.indexOf(value)%2===index%2)return ['元の表で、同じ生徒の回数と時間を使ったかな。','時間の行だけを小さい順にしたとき、Bの列に何秒が入るかな。','並べ替える前の表で、各人の時間を得点に換算したかな。'][Math.floor(index/2)]
  if(index%2){
    if(Math.abs(n*100-Math.round(n*100))>1e-10||index!==3&&Math.abs(n)===0.86)return '小数第3位に注目しよう。負の数も、絶対値を四捨五入してから符号を戻そう。'
    return '分母は二つの偏差平方和の積の平方根。分子と分母を両方とも5で割るか、両方とも割らずに比べよう。'
  }
  return 'それぞれの値からその行の平均を引き、同じ列の偏差をかけて、5人分を足そう。'
}
