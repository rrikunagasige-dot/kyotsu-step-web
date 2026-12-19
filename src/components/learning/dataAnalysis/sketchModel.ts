import { byCode, paperContent } from '../../../data/mathPractice/dataAnalysis/catalog'
import { temperature } from './sketchChecks'

type Work =
  | { code:'316.1'; end:string; built:boolean; day:number; rows:number[] }
  | { code:'316.2'; bars:string[] }
  | { code:'330'|'A38'; entries:string[][] }
  | { code:'343.1'|'343.2'; points:number[][]; pair:string[] }

export type Sketch = Work & { open:boolean; checked:boolean }
export type Plot = Extract<Sketch,{code:'343.1'|'343.2'}>
export function startSketch(code:string): Sketch|undefined {
  const flags = {open:false, checked:false}
  switch(code) {
    case '316.1': return {...flags,code,end:'',built:false,day:0,rows:Array(30).fill(-1)}
    case '316.2': return {...flags,code,bars:Array(8).fill('')}
    case '330': case 'A38': return {...flags,code,entries:Array.from({length:code==='330'?1:2},()=>Array(6).fill(''))}
    case '343.1': case '343.2': return {...flags,code,points:[],pair:['','']}
  }
}
export const climate = (s:Sketch) => temperature({
  rows:s.code==='316.1'?s.rows:[], end:s.code==='316.1'?s.end:'', bars:s.code==='316.2'?s.bars:[]
})
export function sheetFilled(s?:Sketch) {
  if (s?.code==='316.1') return s.built && !s.rows.includes(-1)
  if (s?.code==='316.2') {
    const {value}=climate(s)
    return s.bars.every(x=>value(x)<=10)
  }
  return false
}

export function coordinates(s:Plot) {
  const base=s.code==='343.1'?1:2
  const rows=paperContent.tables[base===1?'s1':'s2'][0].rows
  const a=s.pair.map(x=>{
    const v=x.normalize('NFKC').trim()
    return /^\d+(?:\.\d0*)?$/.test(v)?Number(v):NaN
  })
  const valid=a.every((x,i)=>x>=base+2*i && x<=base+2*i+5)
  const n=s.points.length
  function feedback() {
    if (n===10) return '10点を記入しました。点の並びから何が言えるか、理由と一緒に書こう。'
    if (s.pair.some(x=>!x.trim())) return '横と縦の値を両方入れよう。'
    const b=rows.map(row=>Number(row[n+1]))
    if (valid && a.every((x,i)=>x===b[i])) return ''
    const range='横は'+base+'〜'+(base+5)+'、縦は'+(base+2)+'〜'+(base+7)+'の範囲で、0.1刻みにしよう。'
    if (a[0]===b[1] && a[1]===b[0]) return '横軸と縦軸を取り違えていないか、表の行を確かめよう。'+(valid?'':range)
    if (!valid) return range
    const node=byCode.get(s.code)!.nodes[n+2]
    const m=node.coord!.findIndex(c=>c.every((v,i)=>(v===b[i])===(a[i]===b[i])))
    return node.options[m].ifWrong
  }
  return {base,rows,a,valid,n,feedback}
}

const integer=(x:number,lo:number,hi:number)=>Number.isInteger(x)&&x>=lo&&x<=hi
const fields=(a:string[],n:number)=>Array.isArray(a)&&a.length===n&&a.every(x=>typeof x==='string'&&x.length<=10)
export function validSketch(s:Sketch, code:string) {
  const init=startSketch(code)
  if (!s || !init || s.code!==code || typeof s.open!=='boolean' || typeof s.checked!=='boolean' ||
      Object.keys(s).some(k=>!Object.hasOwn(init,k))) return false
  switch(s.code) {
    case '316.1': return fields([s.end],1)&&integer(s.day,0,29)&&Array.isArray(s.rows)&&s.rows.length===30&&
      s.rows.every(x=>integer(x,-1,7))&&(s.built===true?!climate(s).endpoint():s.built===false&&s.rows.every(x=>x===-1))
    case '316.2': return fields(s.bars,8)
    case '330': case 'A38': return Array.isArray(s.entries)&&s.entries.length===(s.code==='330'?1:2)&&s.entries.every(x=>fields(x,6))
    case '343.1': case '343.2': {
      if (!fields(s.pair,2)||!Array.isArray(s.points)||s.points.length>10||(s.points.length===10&&s.pair.some(Boolean))) return false
      const {rows}=coordinates(s)
      return s.points.every((p,j)=>Array.isArray(p)&&p.length===2&&p.every((x,i)=>x===Number(rows[i][j+1])))
    }
  }
}
