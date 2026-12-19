import { paperContent } from '../../../data/mathPractice/dataAnalysis/catalog'

export const coinKey = 'juku.da.transfer.352.cd.1'
export type Round = { stage:number; words:string[]; paper:boolean[]; numbers:string[]; notes:string }
type History = { rounds:Round[]; status:'ok'|'protected'|'unsaved' }
export const emptyRound=():Round=>({stage:0,words:['',''],paper:[false,false],numbers:Array(6).fill(''),notes:''})
export const answered=(r:Round,i:number)=>r.paper[i] || !!r.words[i].trim()
const strings=(a:string[],n:number,max:number)=>Array.isArray(a)&&a.length===n&&a.every(x=>typeof x==='string'&&x.length<=max)
function valid(r:Round,last:boolean){
   return r&&[0,1,2,3].includes(r.stage)&&(last||r.stage===3)&&strings(r.words,2,2400)&&
  Array.isArray(r.paper)&&r.paper.length===2&&r.paper.every(x=>typeof x==='boolean')&&
  strings(r.numbers,6,20)&&typeof r.notes==='string'&&r.notes.length<=1200&&
  r.words.every((s,i)=>i>=r.stage||r.paper[i]||!!s.trim())&&(r.stage>=1||!r.words[1]&&!r.paper[1])&&
  (r.stage>=2||!r.numbers.some(Boolean))&&(r.stage===3||!r.notes)
}

export function readCoins():History {
  try {
    const raw=sessionStorage.getItem(coinKey)
    if (raw===null) return {rounds:[emptyRound()],status:'ok'}
    const a:Round[]=JSON.parse(raw)
    if (Array.isArray(a)&&a.length&&a.every((r,i)=>valid(r,i===a.length-1))) return {rounds:a,status:'ok'}
  } catch { /* Do not overwrite a record we cannot read. */ }
  return {rounds:[emptyRound()],status:'protected'}
}

export function saveCoins(history:History,rounds:Round[]):History {
  if (history.status==='protected') return {rounds,status:'protected'}
  try {
    sessionStorage.setItem(coinKey,JSON.stringify(rounds))
    return {rounds,status:'ok'}
  } catch {
    return {rounds,status:'unsaved'}
  }
}

export const given='コインCを80回投げると50回、コインDを40回投げると25回、表が出た。公正なコインを80回または40回投げる実験をそれぞれ1000セット行った。表にはその結果を示す。';
export const prompts=['この実験結果を使い、C、Dそれぞれについて表が出やすいと判断してよいか。5％を基準に、考え方と計算を含めて説明しよう。','実際に表が出た割合をC、Dそれぞれで求めよう。その割合だけで先ほどの判断ができるだろうか。基準を1％に変えた場合の結論も、理由とともに書こう。'];

export const solution = [
    ['仮定と数え方','表が出る確率を 1/2 と仮定する。表が出やすいかを調べるので、観測した回数と同じか、それより多く表が出たセットを数える。'],
    ['C　80回中50回','50回以上は 8＋3＋3＋2＋1＝17 セット。全1000セットのうち 17÷1000＝1.7％ で、5％を下回る。Cは表が出やすいと判断してよい。'],
    ['D　40回中25回','25回以上は 43＋17＋14＋2＋2＝78 セット。全1000セットのうち 78÷1000＝7.8％ で、5％を上回る。Dは表が出やすいとまでは判断できない。公正だと証明されたわけでもない。'],
    ['実際に表が出た割合','Cは 50÷80＝62.5％、Dは 25÷40＝62.5％。観測した割合は同じでも、公正なコインで表が62.5％以上となったセットの割合は、80回と40回の実験で異なる。観測した割合だけでは判断できない。'],
    ['基準を1％に変えると','1.7％も7.8％も1％を上回る。したがって、どちらも表が出やすいとまでは判断できない。変わったのは判断の基準で、数えたセット数は変わらない。']
]

// Use the same two full experimental distributions, in the order of C and D.
const tables=paperContent.tables.coins
export const experiments=[tables.slice(2),tables.slice(0,2)].map((blocks,i)=>{
  const rows=blocks[0].rows.map((r,j)=>[r[0],...blocks.flatMap(t=>t.rows[j].slice(1))])
  const n=i?40:80,obs=i?25:50
  const values=rows[0].slice(1).map(Number)
  const counts=rows[1].slice(1).map(Number)
  const at=values.indexOf(obs)
  const total=counts.reduce((s,x)=>s+x,0)
  if(at===-1||total!==1000)throw Error('352の実験表を確認してください。')
  return {rows,n,obs,exact:counts[at],sum:counts.slice(at).reduce((s,x)=>s+x,0),total}
})

export function feedback(j:number,raw:string){
   const z=raw.normalize('NFKC').trim(),i=Math.floor(j/3),type=j%3;
   if(!z)return '';
   if(!/^(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)\s*%?$/.test(z)||type===0&&z.endsWith('%'))return 'この欄の単位に合わせて、数を入力しよう。';
   const num=z.replace(/%$/,'').trim(),x=Number(num);
   const canon=num.replace(/^0+(?=\d)/,'').replace(/^\./,'0.').replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');
   const {n,obs,exact,sum,total}=experiments[i],other=experiments[1-i].sum
   const expected=[sum,sum*100/total,obs*100/n][type];
   if(canon===String(expected))return 'この数値は合っています。';
   if(String(x)!==canon)return '入力の桁数と小数点の位置を確かめよう。';
   if(!type){
    if(x===sum-exact)return '観測と同じ回数の列を含めたかな。「以上」と「より多い」の境目を確認しよう。';
    if(x===exact)return '観測と同じ回数の列だけを読んでいないかな。さらに多く表が出たセットも考えよう。';
    if(i&&x===other)return 'もう一方の合計や、26回の列だけを読んでいないかな。投数と、数え始める列を確かめよう。';
    if(x===other)return 'もう一方の実験表を使っていないかな。1セットの投数を確認しよう。';
    if(x===n||x===1000||x===obs)return '投げた回数、表が出た回数、条件に合うセット数を区別しよう。';
    if(!Number.isInteger(x)||x>1000)return 'セット数は0から1000までの整数で書こう。';
    return '観測回数の列を探して、表が多い側の度数をもう一度足そう。'
   }
   if(canon===String([0,i?0.078:0.017,0.625][type]))return '小数で求めた割合を百分率で書くには、何倍にすればよいかな。';
   if(type===1){
    if(x===62.5)return '実際に投げた結果を使っていないかな。今比べたいのは実験のセットの割合だよ。';
    if(x===(sum-exact)/10)return '観測と同じ回数も含めて数えたか、どの列から数えたか見直そう。';
    if(x===exact/10)return '観測と同じ回数だけでなく、さらに多い場合も含めてみよう。';
    if(x===other/10)return 'もう一方の実験の割合かもしれない。1セットの投数を確かめよう。';
    if(x===sum/n*100||x===sum*100/n)return '投げた回数で割っていないかな。実験は全部で何セットだったかな。';
    return '該当するセット数を全セット数で割り、百分率に直そう。'
   }
   if(x===1.7||x===7.8||x===obs/10)return '実験のセット数と、実際の投数を区別しよう。';
   if(x===50)return '仮定した確率と、実際に観測した割合は同じだろうか。';
   return '実際に表が出た回数をそのコインの投数で割り、百分率に直そう。'
}
