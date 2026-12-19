import { paperContent } from '../../../data/mathPractice/dataAnalysis/catalog'

export type Point = [number,number]
export const names = ['甲','乙','丙']
const rows=paperContent.tables.kanji[0].rows
export const scores:Point[]=rows[0].slice(1).map((_,i)=>[Number(rows[1][i+1]),Number(rows[2][i+1])])
const equal=(p:Point,q:Point)=>p[0]===q[0] && p[1]===q[1]
export const label=([u,v]:Point)=>'（'+u+'，'+v+'）'
// These are newly drawn comparison figures. Preserve both one-variable distributions.
// Sort all three the same way so the accessible list cannot reveal the matching order.
function figure(a:number,b:number){
  const copy=scores.map((p):Point=>[...p])
  const y=copy[a][1]
  copy[a][1]=copy[b][1]
  copy[b][1]=y
  return copy.sort((x,y)=>x[0]-y[0]||x[1]-y[1])
}
export const plots=[figure(5,7),figure(0,0),figure(1,3)]
export const missing=plots.map(ps=>scores.flatMap((p,i)=>ps.some(q=>equal(q,p))?[]:[i+1]))
export const answer=missing.findIndex(xs=>xs.length===0)
export const others=names.map((_,i)=>i).filter(i=>i!==answer)
export const key='juku.da.ungraded.342.pairs.v1'
export type Attempt={
  step:number; count:number; draft:string[]; choice:number; evidence:string[]
  words:string; paper:boolean; checked:boolean
}
export type Book={rounds:Attempt[]; status:'ok'|'protected'|'unsaved'}
export const fresh=():Attempt=>({step:0,count:0,draft:['',''],choice:-1,evidence:['',''],words:'',paper:false,checked:false})
export const numberOf=(text:string)=>{
  const s=text.normalize('NFKC').trim()
  return /^[0-9]+$/.test(s)?Number(s):NaN
}
export function pointOf(pair:string[]):Point|undefined{
  const [x,y]=pair.map(numberOf)
  if(x>=0&&x<=10&&y>=0&&y<=10)return [x,y]
}
export function pointHint(i:number,pair:string[]){
  const p=pointOf(pair)
  if(!p)return pair.some(t=>!t.trim())?'横と縦の両方に値を入れよう。':'各軸で0から10の整数を使おう。'
  const [x,y]=p,[u,v]=scores[i]
  if(x===u&&y===v)return ''
  if(x===v&&y===u)return '横と縦が逆になっていないかな。方眼の下と左上の教科名を読もう。'
  if(x===u)return '横は合っているよ。同じ番号の列で英単語の得点を読み直そう。'
  if(y===v)return '縦は合っているよ。同じ番号の列で漢字の得点を読み直そう。'
  if(scores.some(q=>equal(q,p)))return '別の生徒の組だよ。表の'+(i+1)+'番の列に戻ろう。'
  if(x===i+1||y===i+1)return '番号は人を見分ける印だよ。二つの軸には何をとるかな。'
  return '同じ列の二つの得点を、方眼の横と縦に対応させよう。'
}
export function evidenceHint(plot:number,text:string){
  const n=numberOf(text)
  if(!(n>=1&&n<=10))return '表の生徒の番号を1から10の整数で書こう。'
  if(missing[plot].includes(n))return ''
  const [x]=scores[n-1]
  return n+'番の点は'+names[plot]+'にもあるよ。横が'+x+'の縦線上で高さを確かめ、別の列も調べよう。'
}
export function hint(a:Attempt){
  if(a.step===0)return a.count===10?'':pointHint(a.count,a.draft)
  if(a.step===1){
    if(a.choice<0)return '表の10人分がそろっている図を選ぼう。'
    if(a.choice===answer)return ''
    return a.choice===0?'横の値が最も小さい人を表で探そう。その人の点がこの図にあるかな。':'横が8点の二人を表で探そう。図の二点の高さはそれぞれ合うかな。'
  }
  if(a.step===2){
    for(const i of others){
      const why=evidenceHint(i,a.evidence[others.indexOf(i)])
      if(why)return names[i]+'　'+why
    }
    if(!a.words.trim()&&!a.paper)return '理由を書き残そう。紙に書いた場合は印を付けよう。'
  }
  return ''
}
const inRange=(n:number,lo:number,hi:number)=>Number.isInteger(n)&&n>=lo&&n<=hi
const fields=(x:string[])=>Array.isArray(x)&&x.length===2&&x.every(s=>typeof s==='string'&&s.length<=8)
function valid(a:Attempt,last:boolean){
  if(!a||!inRange(a.step,0,3)||!inRange(a.count,0,10)||!inRange(a.choice,-1,2)||
    !fields(a.draft)||!fields(a.evidence)||typeof a.words!=='string'||a.words.length>2400||
    typeof a.checked!=='boolean'||typeof a.paper!=='boolean'||(!last&&a.step!==3))return false
  if(Object.keys(a).some(k=>!Object.hasOwn(fresh(),k)))return false
  if(a.count===10&&a.draft.some(Boolean))return false
  if(a.step>0&&a.count!==10)return false
  if((a.step===0&&a.choice!==-1)||(a.step>=2&&a.choice!==answer))return false
  if(a.step<2&&(a.words||a.paper||a.evidence.some(Boolean)))return false
  if(a.checked&&!hint(a))return false
  return a.step!==3||!hint({...a,step:2})
}
export function read():Book {
  try{
    const raw=sessionStorage.getItem(key)
    if(raw===null)return {rounds:[fresh()],status:'ok'}
    const a:Attempt[]=JSON.parse(raw)
    if(Array.isArray(a)&&a.length&&a.every((r,i)=>valid(r,i===a.length-1)))return {rounds:a,status:'ok'}
  }catch{ /* Retain the original bytes. */ }
  return {rounds:[fresh()],status:'protected'}
}
export function write(previous:Book,rounds:Attempt[]):Book{
  if(previous.status==='protected')return {rounds,status:'protected'}
  try{sessionStorage.setItem(key,JSON.stringify(rounds));return {rounds,status:'ok'}}
  catch{return {rounds,status:'unsaved'}}
}
