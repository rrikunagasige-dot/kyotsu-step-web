export const varianceKey = 'juku.da.transfer.336.2.variance.1'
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

export function readVariance():History {
  try {
    const raw=sessionStorage.getItem(varianceKey)
    if (raw===null) return {rounds:[emptyRound()],status:'ok'}
    const a:Round[]=JSON.parse(raw)
    if (Array.isArray(a)&&a.length&&a.every((r,i)=>valid(r,i===a.length-1))) return {rounds:a,status:'ok'}
  } catch { /* Do not overwrite a record we cannot read. */ }
  return {rounds:[emptyRound()],status:'protected'}
}

export function saveVariance(history:History,rounds:Round[]):History {
  if (history.status==='protected') return {rounds,status:'protected'}
  try {
    sessionStorage.setItem(varianceKey,JSON.stringify(rounds))
    return {rounds,status:'ok'}
  } catch {
    return {rounds,status:'unsaved'}
  }
}

// Counts, group means and population variances. Question 3 transforms the original measurements.
export const records = [
  [[12,3,4],[8,8,9]],
  [[8,3,4],[12,3,9]],
] as const
export const labels=['最初の集計','別の日の集計','補正後の記録']
export const given='測定した長さを二組に分けて集計した。表は組ごとの記録を示している。'
export const questions=[
  '二組を合わせた全記録の平均値と分散を求めよう。組ごとの値をどう使ったか、式と理由を単位とともに書こう。',
  '表は別の日の集計である。この日だけの全記録の平均値と分散を求めよう。二組の分散を個数に応じて平均する方法は、問い1と問い2でそれぞれ使えるか。理由も書こう。',
  '問い1で使った測定器は、すべての長さを実際より|1 cm|長く示していた。表は補正前の記録である。正しい長さに直した後の全体の平均値と分散を求め、各記録と平均の関係から理由を説明しよう。',
]
export const examples=[
  [
    '全体の平均には各組の合計が必要だ。個数が違うので、二つの平均をそのまま足して2で割ると、各記録を同じ重さで扱えない。',
    '個数は |12＋8＝20|。合計は |12×3＋8×8＝100 cm|。平均値は |100÷20＝5 cm|。',
    '組ごとの分散は、異なる平均を基準にしている。そこで、二組でそのまま足せる長さの2乗の和に戻す。',
    '分散は、2乗の平均から平均値の2乗を引いた値。逆に、分散に平均値の2乗を足すと2乗の平均になる。',
    'Aは |4＋3²＝13 cm²|、Bは |9＋8²＝73 cm²|。個数を掛けるとAの2乗和は |12×13＝156 cm²|、Bは |8×73＝584 cm²|。',
    '合わせた2乗の平均は |（156＋584）÷20＝37 cm²|。全体の平均値を使い、分散は |37−5²＝12 cm²|。',
    '分散を単純に足した |4＋9＝13| とは異なる。Aの2乗の平均が13でも、全体の分散とは意味が違う。'
  ],
  [
    '両組で平均が|3 cm|なので、全体の平均も |（8×3＋12×3）÷20＝3 cm|。',
    '今回は各組の平均と全体の平均が同じ。偏差の基準がそろっている。分散に個数を掛けると、全体の平均からの偏差の平方和を組ごとに出せる。',
    'Aは |8×4＝32 cm²|、Bは |12×9＝108 cm²|。全体の分散は |（32＋108）÷20＝7 cm²|。',
    '問い1で同じ計算をすると |（12×4＋8×9）÷20＝6 cm²|。組の平均が全体の平均から離れている分を数えていない。',
    '問い1を別の方法で確かめる。全体の平均からの偏差は、組内の偏差と、組の平均から全体の平均を引いた差の和。2乗して組内で平均すると、二つの積の項は組内の偏差の和が0なので消える。',
    'Aでは |4＋（3−5）²＝8 cm²|、Bでは |9＋（8−5）²＝18 cm²|。偏差の平方和は |12×8＋8×18＝240 cm²|。全体では |240÷20＝12 cm²|となり、問い1と一致する。'
  ],
  [
    'すべての記録から|1 cm|ずつ引く。合計は|20 cm|減るため、平均値は |（100−20）÷20＝4 cm|。',
    '補正前の一つの長さを |x cm|とする。補正後の偏差は |（x−1）−4＝x−5 cm|。どの記録でも補正前と同じになる。偏差の平方も個数も変わらないので、分散は|12 cm²|のまま。',
    '検算すると、補正後の組の平均値はAが|2 cm|、Bが|7 cm|。各組の分散も変わらない。2乗の平均はAが |4＋2²＝8 cm²|、Bが |9＋7²＝58 cm²|。',
    '全体の2乗和は |12×8＋8×58＝560 cm²|。2乗の平均は |560÷20＝28 cm²|。ここから |4² cm²|を引いても分散は |28−16＝12 cm²|となる。'
  ]
]

const answers=['5','12','3','7','4','12']
export function feedback(index:number,raw:string){
  const input=raw.normalize('NFKC').trim().replace(/^−/,'-')
  if(!input)return ''
  if(!/^[+-]?(?:[0-9]+(?:[.][0-9]+)?|[.][0-9]+)$/.test(input))return '単位を除き、整数か小数を入れよう。'
  const abs=input.replace(/^[+-]/,'').replace(/^0+(?=\d)/,'').replace(/^[.]/,'0.').replace(/([.]\d*?)0+$/,'$1').replace(/[.]$/,'')
  const value=(input.startsWith('-')&&abs!=='0'?'-':'')+abs
  if(value===answers[index])return 'この数値は合っています。'
  const n=Number(value)
  if(String(n)!==value)return '桁数と小数点の位置を確かめよう。'
  if(n<0)return index%2?'偏差を2乗した値の平均が負になるかな。':'補正前も補正後も、二つの組の平均を確かめてから全体の平均の範囲を考えよう。'
  if(index===4){
    if(n===6)return '測定器の方が長く示していたね。正しい長さに直すには足すかな、引くかな。'
    return '問い1の各記録を直すと、合計は何個分変わるかな。'
  }
  if(index%2===0){
    if(n===5.5)return index===0?'二つの平均をそのまま足して2で割れるのは、組の個数がどういうときかな。':'今日の二組の平均を表で読み直そう。'
    if(n===(index===0?100:60))return '長さの合計から、一つあたりの長さに戻そう。'
    return index===0?'組ごとの個数と平均を使って、長さの合計を二組分求めよう。':'どちらの組でも、同じ長さを基準にすると偏差の合計が0になるね。'
  }
  if(n===13&&index===5)return '補正前の分散を確かめ、長さと平均の両方を直すと偏差がどうなるか調べよう。'
  if(n===13)return '二組の分散を足した値や、問い1のAの2乗の平均と、全体の分散を区別しよう。'
  if(n===[37,16,28][(index-1)/2])return '2乗の平均から、どの平均の2乗を引くかな。'
  if(index===5){
    if(n===11)return '長さを一定量直すと、平均からの差もその分変わるかな。'
    return '問い1の一つの値と全体の平均を両方直し、その差を取ろう。'
  }
  if(n===6.5)return '分散を足して2で割る前に、各組の個数と偏差の基準を確認しよう。'
  if(index===1&&n===6)return '各組の分散を個数で重み付けした値に、組の平均と全体の平均との差は含まれるかな。'
  if(index===1&&n===7)return '問い1の個数はどちらの組が多いかな。組ごとに偏差の基準も見直そう。'
  if(index===3&&n===140)return '偏差の平方の合計を、記録の個数で割ったかな。'
  return index===1?'各組の分散から、それぞれの2乗の合計に戻してみよう。':'各組の平均が同じとき、偏差の平方の和はそのまま足せるかな。'
}
