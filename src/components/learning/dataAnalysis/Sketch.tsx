import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { paperContent } from '../../../data/mathPractice/dataAnalysis/catalog'
import { boxes } from './sketchChecks'
import { climate, coordinates, type Sketch, type Plot } from './sketchModel'
import './sketch.css'

type Save = (s:Sketch)=>void
const replace=<T,>(a:T[],i:number,x:T)=>a.map((y,j)=>j===i?x:y)
function location(g:SVGSVGElement,e:MouseEvent) {
  const m=g.getScreenCTM()
  if (m) return new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse())
}
function Field({label,text,set,invalid}:{label:string;text:string;set?:(v:string)=>void;invalid?:boolean}) {
  return <label>{label}{set?<input inputMode="decimal" maxLength={10} value={text} aria-invalid={invalid}
    onChange={e=>set(e.target.value)}/>:<span>{text||'未記入'}</span>}</label>
}
function Scatter({s,save,single=false}:{s:Plot;save?:Save;single?:boolean}) {
  const {base,rows,a,valid,n,feedback}=coordinates(s)
  const messageRef=useVisibleMessage(single && s.checked)
  const lo=Math.min(Math.max(1,n),8)
  const edit=save && n<10
  const set=(pair:string[])=>save?.({...s,pair,checked:false})
  const check=()=>save?.(single||feedback()?{...s,checked:true}:{...s,points:[...s.points,a],pair:['',''],checked:false})
  const x=(v:number)=>35+59*(v-base)
  const y=(v:number)=>330-59*(v-base-2)
  const last=n?'第'+n+'列の点（'+s.points[n-1].join('，')+'）を記入しました。':''
  return <>
    {edit && <>
      <strong>第{n+1}列の点を打つ</strong>
      <table aria-label="元の表の一部"><tbody>{[['列'],...rows].map((r,i)=><tr key={i}>
        <th scope="row">{r[0]}</th>{[lo,lo+1,lo+2].map(j=><td key={j} className={j===n+1?'current':''}>{i?r[j]:j}</td>)}
      </tr>)}</tbody></table>
      <p className="small">方眼を押すか値を入力しよう。矢印で0.1ずつ動かせます。白丸は仮の点です。</p>
    </>}
    <svg viewBox="0 0 365 363" role="img" tabIndex={edit?0:undefined}
      aria-label={'散布図。記入済み'+n+'点。'+s.points.map(p=>'（'+p.join('，')+'）').join('')+(valid?'。仮の点（'+a.join('，')+'）':'')}
      onClick={e=>{
        if(!edit)return
        const p=location(e.currentTarget,e)
        if(!p)return
        const u=Math.round((p.x-35)/5.9),v=Math.round((330-p.y)/5.9)
        if(u>=0&&v>=0&&u<=50&&v<=50)set([String((10*base+u)/10),String((10*base+20+v)/10)])
      }} onKeyDown={e=>{
        if(!edit)return
        if(e.key==='Enter'){check();return}
        const delta=({ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]} as Record<string,number[]>)[e.key]
        if(!delta)return
        e.preventDefault()
        set(a.map((v,i)=>{
          const min=base+2*i
          const prev=v>=min&&v<=min+5?v:min
          return String(Math.min(min+5,Math.max(min,(Math.round(prev*10)+delta[i])/10)))
        }))
      }}>
      {Array.from({length:51},(_,i)=>{
        const u=35+i*5.9,v=330-i*5.9
        return <g key={i}><path d={'M'+u+' 35V330 M35 '+v+'H330'} stroke={i%10?'#d9e6eb':'#648198'} strokeWidth={i%10?0.65:1.4}/>
          {i%10===0&&<><text textAnchor="middle" x={u} y={351}>{base+i/10}</text><text textAnchor="end" x={27} y={v+5}>{base+2+i/10}</text></>}
        </g>
      })}
      <text x={345} y={334}>x</text><text x={30} y={23}>y</text>
      {s.points.map(([u,v],i)=><circle data-point={i} key={i} cx={x(u)} cy={y(v)} r={4.5} fill="#005951"/>)}
      {valid&&<g fill="none" stroke="#aa3a0a"><path d={'M35 '+y(a[1])+'H'+x(a[0])+'V330'} strokeDasharray="4 3"/>
        <circle data-draft="" cx={x(a[0])} cy={y(a[1])} r={6} strokeWidth={3}/></g>}
    </svg>
    {(edit||s.pair.some(Boolean))&&<div className="sk-fields">{s.pair.map((text,i)=>
      <Field key={i} label={i?'縦 y':'横 x'} text={text} set={edit?v=>set(replace(s.pair,i,v)):undefined}/>)}</div>}
    {edit&&<button data-check onClick={check}>点を確かめる</button>}
    <p role="status" ref={messageRef}>{single ? (s.checked ? feedback() || '点の位置が合っています。横と縦をどう読んだか説明しよう。' : valid ? '仮の点（'+a.join('，')+'）' : '') : <>{n} / 10 点&emsp;{save?(n===10||s.checked?feedback():valid?'仮の点（'+a.join('，')+'）':last):s.pair.some(Boolean)?'仮入力あり':''}</>}</p>
  </>
}

function Board({s,save}:{s:Sketch;save?:Save}) {
  const check=(name:string,result:string)=>save&&<>
    <button data-check onClick={()=>save({...s,checked:true})}>{name}</button>
    <p role="status">{s.checked?result:''}</p>
  </>
  switch(s.code) {
    case '316.1': {
      const {raw}=paperContent.book
      const {intervals,endpoint,review}=climate(s)
      const assigned=s.rows.filter(x=>x>=0).length
      const day=(j:number)=>(j+1)+'日目　'+raw[j]+'℃'
      const assign=(row:number)=>{
        const rows=replace(s.rows,s.day,row)
        const next=rows.findIndex((v,i)=>i>s.day&&v===-1)
        const left=next<0?rows.indexOf(-1):next
        save?.({...s,rows,day:row<0||left<0?s.day:left,checked:false})
      }
      if(!s.built)return <>
        <Field label="最後の階級の上端（℃）" text={s.end} set={save?v=>save({...s,end:v,checked:false}):undefined}/>
        {save&&<><button data-check onClick={()=>save({...s,built:!endpoint(),checked:!!endpoint()})}>区切りを確かめる</button>
          <p role="status">{s.checked?endpoint():''}</p></>}
      </>
      return <>
        {save&&<p aria-live="polite"><strong>{day(s.day)}</strong> の行を押そう。日を選び直すと分類を変更できます。</p>}
        <table><thead><tr><th>階級（℃）</th><th>度数（日）</th></tr></thead>
          <tbody>{intervals.map((label,j)=><tr key={j}><td>{save?<button data-row={j} aria-pressed={s.rows[s.day]===j} onClick={()=>assign(j)}>{label}</button>:label}</td>
            <td>{s.rows.filter(x=>x===j).length}</td></tr>)}</tbody><tfoot><tr><th>計</th><td>{assigned}</td></tr></tfoot>
        </table>
        {save&&<button data-unset disabled={s.rows[s.day]<0} onClick={()=>assign(-1)}>この日を未分類に戻す</button>}
        {check('分類を確かめる',review())}
        <details open={!save||undefined}><summary>日ごとの分類&emsp;{assigned} / 30 日</summary>
          <div className="sk-days">{s.rows.map((r,i)=>{
            const text=<>{day(i)}<small>{r<0?'未分類':intervals[r]}</small></>
            return save?<button key={i} data-day={i} aria-pressed={s.day===i} onClick={()=>save({...s,day:i,checked:false})}>{text}</button>:<span key={i}>{text}</span>
          })}</div>
        </details>
        {save&&<p className="small">30日分を分類したら表だけでも次へ進めます。</p>}
      </>
    }
    case '316.2': {
      const {intervals,chart,examine}=climate(s)
      const change=(i:number,v:string)=>save?.({...s,bars:replace(s.bars,i,v),checked:false})
      return <>
        <div onClick={e=>{
          const g=e.currentTarget.querySelector('svg')
          if(!save||!g)return
          const p=location(g,e)
          if(p&&p.x>=36&&p.x<356&&p.y>=30&&p.y<=210)change(Math.floor((p.x-36)/40),String(Math.round((210-p.y)/18)))
        }} dangerouslySetInnerHTML={{__html:chart(!!save)}}/>
        <strong>階級（℃）ごとの高さ（日）</strong>
        <div className="sk-fields">{intervals.map((label,i)=><Field key={i} label={label} text={s.bars[i]} set={save?v=>change(i,v):undefined}/>)}</div>
        {check('柱を確かめる',examine())}
        {save&&<p className="small">8本の高さを図の範囲で決めたら、図だけでも次へ進めます。</p>}
      </>
    }
    case '330': case 'A38': {
      const two=s.code==='A38'
      const {figure,bands,labels,bad,text}=boxes(two,s.entries)
      const change=(i:number,j:number,v:string)=>save?.({...s,entries:replace(s.entries,i,replace(s.entries[i],j,v)),checked:false})
      return <>
        {save&&<p className="small">値を入力すると図に反映されます。白丸で表す記録がないと考えたら「外れ値なし」を押そう。</p>}
        <div dangerouslySetInnerHTML={{__html:figure()}}/>
        {bands.map((name,i)=><fieldset key={i}><legend>{name}{two?'（人）':''}</legend>
          <div className="sk-fields">{labels.map((label,j)=><Field key={j} label={label} text={s.entries[i][j]}
            invalid={!!(s.checked&&bad&&bad.i===i&&bad.j===j)} set={save?v=>change(i,j,v):undefined}/>)}</div>
          {save&&<button data-none={i} onClick={()=>change(i,5,'なし')}>外れ値なし</button>}
        </fieldset>)}
        {check('図を確かめる',text)}
      </>
    }
    default: return <Scatter s={s} save={save}/>
  }
}

export function SketchBoard({s,change}:{s:Sketch;change?:Save}) {
  const name=s.code==='316.1'?'度数分布表':s.code==='316.2'?'ヒストグラム':'entries' in s?'箱ひげ図':'散布図'
  return <section className="da-sketch" aria-label={'自分の'+name}>
    {change?<button data-sketch aria-expanded={s.open} onClick={()=>change({...s,open:!s.open})}>
      {s.open?'作業欄を閉じる':'画面で'+name+'を作る'}</button>:<strong>自分の{name}</strong>}
    {(!change||s.open)&&<Board s={s} save={change}/>}
  </section>
}

// A retry lives only until the selected decision changes. It never opens a blank book.
function useVisibleMessage(checked: boolean) {
  const ref = useRef<HTMLParagraphElement>(null)
  useLayoutEffect(() => {
    if (!checked || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    if (rect.bottom > window.innerHeight - 84 || rect.top < 64) {
      ref.current.scrollIntoView?.({block:'end',behavior:'instant'})
    }
  }, [checked])
  return ref
}

function RetryBar({ index }: { index: number }) {
  const [left, setLeft] = useState('')
  const [height, setHeight] = useState('')
  const [checked, setChecked] = useState(false)
  const messageRef = useVisibleMessage(checked)
  const { classes, freq } = paperContent.book
  const values = (bars: string[]) => climate({code:'316.2', bars, open:true, checked})
  const { value } = values([])
  const x = value(left), y = value(height)
  const slot = (x - 4) / 2
  const inRange = Number.isInteger(slot) && slot >= 0 && slot < freq.length
  const valid = inRange && y <= 10
  const bars = freq.map((_, i) => valid && i === slot ? height : '')
  const change = (l:string,h:string) => {setLeft(l);setHeight(h);setChecked(false)}
  const message = () => {
    if (!inRange) return '横軸は4℃から2℃刻みです。柱の左端になる目盛りを確かめよう。'
    if (slot !== index) return '階級が違います。横軸で、求める区間の左端と右端を確かめよう。'
    if (!valid) return '高さは縦軸の範囲で、0から10までの整数を入れよう。'
    if (y === freq[index]) return '階級も高さも合っています。縦の何目盛り分になったか説明しよう。'
    // Check only this height. No other columns are drawn.
    return values(freq.map((v,i)=>i===index ? height : String(v))).examine()
  }
  return <>
    <strong>{classes[index]}の柱を描こう。</strong>
    <p>「問題と資料」の表を読み、柱の上端を置く場所を押そう。下の欄からも入力できます。</p>
    <div onClick={e=>{
      const g=e.currentTarget.querySelector('svg')
      if (!g) return
      const p=location(g,e)
      if (p && p.x>=36 && p.x<356 && p.y>=30 && p.y<=210) {
        change(String(4+2*Math.floor((p.x-36)/40)),String(Math.round((210-p.y)/18)))
      }
    }} dangerouslySetInnerHTML={{__html:values(bars).chart(false)}} />
    <div className="sk-fields">
      <Field label="柱の左端（℃）" text={left} set={v=>change(v,height)} />
      <Field label="高さ（日）" text={height} set={v=>change(left,v)} />
    </div>
    <button data-check onClick={()=>setChecked(true)}>柱を確かめる</button>
    <p role="status" ref={messageRef}>{checked?message():valid?classes[slot]+'に高さ'+y+'日の柱を置きました。':''}</p>
  </>
}

function RetryPoint({code,index}:{code:Plot['code'];index:number}) {
  const [s,set] = useState<Plot>(()=>{
    const rows=paperContent.tables[code==='343.1'?'s1':'s2'][0].rows
    const points=Array.from({length:index},(_,j)=>rows.map(row=>Number(row[j+1])))
    return {code,points,pair:['',''],checked:false,open:true}
  })
  return <>
    {index>0 && <p>緑は前の列までの見本です。今回の点は白丸です。</p>}
    <Scatter s={s} save={v=>{if ('points' in v) set(v)}} single />
  </>
}

export function RetryPlot({code,index}:{code:'316.2'|Plot['code'];index:number}) {
  return <section className="da-sketch da-replot" aria-label="図を描き直す">
    {code==='316.2'?<RetryBar index={index}/>:<RetryPoint index={index} code={code}/>}
    <p className="small">紙に描いてもかまいません。ここでの入力は次の画面には残りません。</p>
  </section>
}
