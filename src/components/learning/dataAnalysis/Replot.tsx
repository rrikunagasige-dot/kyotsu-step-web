import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { setupPath, type Exercise } from '../../../data/mathPractice/dataAnalysis/catalog'
import { renderPaper } from './paper'
import { resumePaper, usePageWidth, usePaperFocus } from './usePaperFocus'
import { headings } from './blankText'
import './paper.css'
import './lesson.css'
import './replot.css'

const pairs = [[13,7],[17,14],[20,12],[23,15],[28,20],[34,25],[36,25],[40,13],[44,40],[45,38]]
const ticks = Array.from({length:51},(_,i)=>i)
export function ReplotSource({source}:{source:string}) {
  // Replace only the original figure in this separate drill, before creating any DOM nodes.
  const parts = source.split(/<figure[^>]*><button [^>]*data-fig="A35"[^>]*>.*?<\/button><\/figure>/s)
  if (parts.length !== 2) return <p role="alert">再作図の位置を確認できません。第5章へ戻ってください。</p>
  return <div className="da-statement">
    <div dangerouslySetInnerHTML={{__html:parts[0].replace('<span class="var">x</span>、','<span class="keep"><span class="var">x</span>、</span>')}}/>
    <figure className="da-ten">
      <svg role="img" aria-label="10人の散布図。横は読み、縦は書き取り。各1目盛は1点。得点の組は下で確認できます。" viewBox="0 0 360 366">
        {ticks.map(i=><g key={i}>
          <path d={'M'+(37+6*i)+' 26v300M37 '+(326-6*i)+'h300'} fill="none"
            stroke={!i?'#1c344d':i%5?'#d9e4ec':'#91a9bb'} strokeWidth={!i?2:i%5?0.6:1}/>
          {i%5===0 && <><text x={37+6*i} y="345" textAnchor="middle">{i}</text>
            <text x="30" y={331-6*i} textAnchor="end">{i}</text></>}
        </g>)}
        <text x="16" y="17">書き取り y（点）</text><text x="347" y="363" textAnchor="end">読み x（点）</text>
        {pairs.map(([x,y])=><circle key={x} cx={37+6*x} cy={326-6*y} r="4" fill="#143953"/>)}
      </svg>
      <figcaption>転記した10人の得点&emsp;小さい1目盛は1点</figcaption>
      <details><summary>得点の組を文字で確認する</summary>
        <p>（読み，書き取り）&emsp;単位は点</p>
        {pairs.map(([x,y])=><span key={x} className="keep">（{x}，{y}）</span>)}
      </details>
    </figure>
    <div dangerouslySetInnerHTML={{__html:parts[1]}}/>
  </div>
}

type History = { runs:number[][]; protected:boolean; unsaved?:boolean }
function read(key:string,ex:Exercise):History {
  try {
    const raw = sessionStorage.getItem(key)
    if(raw===null) return {runs:[[]],protected:false}
    const runs:number[][] = JSON.parse(raw)
    if(Array.isArray(runs) && runs.length && runs.every((run,i)=>{
      if(!Array.isArray(run)) return false
      let k=0
      for(const choice of run) {
        const node=ex.nodes[k]
        if(!Number.isInteger(choice) || !node?.options[choice]) return false
        if(node.options[choice].value===node.correct) k++
      }
      return i===runs.length-1 || k===ex.nodes.length
    })) return {runs,protected:false}
  } catch { /* Preserve invalid or inaccessible records. */ }
  return {runs:[[]],protected:true}
}

export default function Replot({ex}:{ex:Exercise}) {
  const key='juku.da.replot.v1.'+ex.id
  const [book,setBook]=useState(()=>read(key,ex))
  const [expand,setExpand]=useState<boolean|null>(null)
  const {page:root,next}=usePaperFocus()
  const work=useRef<HTMLDivElement>(null)
  const width=usePageWidth()
  const run=book.runs[book.runs.length-1]
  let k=0, wrong:number|null=null
  for(const choice of run) {
    const n=ex.nodes[k]
    if(n.options[choice].value===n.correct){ k++; wrong=null } else wrong=choice
  }
  const done=k===ex.nodes.length
  const open=expand??(wrong!==null)
  const paper=renderPaper(ex.id,k,width,open,wrong,[],false)
  useEffect(()=>{
    const host=root.current
    if(!host || !host.querySelector('.retry') && host.dataset.step==='0') return
    if(!host.querySelector('[data-slot]')) return
    const timer=window.setTimeout(()=>resumePaper(host),0)
    const cancel=()=>window.clearTimeout(timer)
    const inputs=['pointerdown','keydown','wheel','touchstart'] as const
    for(const event of inputs) window.addEventListener(event,cancel,{once:true,passive:true})
    return ()=>{
      cancel()
      for(const event of inputs) window.removeEventListener(event,cancel)
    }
  },[ex.id,root])
  const toggle=()=>{
    next.current=open?'slot':wrong===null?'open':'hint'
    setExpand(!open)
  }
  function save(runs:number[][]) {
    let unsaved=false
    if(!book.protected) {
      try { sessionStorage.setItem(key,JSON.stringify(runs)) } catch { unsaved=true }
    }
    setBook({runs,protected:book.protected,unsaved})
    setExpand(null)
  }
  const path=(i:number)=>'/learning/data-analysis/A35.'+i+'?replot=1'
  const at=Number(ex.id.at(-1))
  return <div className="da-paper da-replot" lang="ja" data-code={ex.id} data-index={k} data-step={k} ref={root}
    onKeyDown={e=>{if(e.key==='Escape' && open) toggle()}}>
    <div className="da-heading"><Link to={setupPath}>第5章へ</Link><span>再作図・原図と照合済み・採点外</span></div>
    <nav className="da-jump" aria-label="再作図の小問">
      {[1,2,3].map(i=><Link key={i} aria-current={i===at?'page':undefined} to={path(i)}>（{i}）</Link>)}
    </nav>
    <div className="rail">
      <Link to={path(at)+'&paper=1'}>白紙へ</Link>
      <b>{ex.label}</b>
      <button onClick={()=>root.current?.querySelector('.da-ten')?.scrollIntoView({block:'center'})}>図を見る</button>
      <button onClick={()=>work.current?.querySelector('[data-slot],h2')?.scrollIntoView({block:'center'})}>{done?'解答':'穴へ'}</button>
    </div>
    <div className="da-pages">
      <article className="da-source" aria-label="問題と資料">
        <div className="meta">転記座標による再作図・原図と照合済み</div>
        <h1>{ex.label}&emsp;{headings[ex.id]}</h1>
        <ReplotSource source={paper.source}/>
      </article>
      <article className="da-work" data-node={ex.nodes[k]?.id} ref={work} aria-label="再作図で選択練習">
        <p className="small" role="status">{book.protected?'元の記録を保護中。今回の選択は保存されません。':book.unsaved?'保存できません。移動前に紙に残してください。':'採点外・このタブだけに記録'}&emsp;{book.runs.length}回目</p>
        <h2 tabIndex={-1} aria-live="polite">{done?'完成解答':'選択練習 '+(k+1)+' / '+ex.nodes.length}</h2>
        <div className="da-solution" dangerouslySetInnerHTML={{__html:paper.solution}}/>
        {done ? <button className="solid" data-repeat onClick={()=>{next.current='slot';save([...book.runs,[]])}}>もう一度解く</button>
          : <div onClick={e=>{
            const b=(e.target as HTMLElement).closest('button')
            if(!b)return
            if(b.hasAttribute('data-slot')||b.hasAttribute('data-return-slot')){
              toggle()
            } else if(b.dataset.choice!==undefined){
              const i=Number(b.dataset.choice)
              const n=ex.nodes[k]
              next.current=n.options[i].value===n.correct?(k+1===ex.nodes.length?'answer':'slot'):'hint'
              save([...book.runs.slice(0,-1),[...run,i]])
            }
          }} dangerouslySetInnerHTML={{__html:paper.step+paper.drawer}}/>}
      </article>
    </div>
    <div className="controls">{at<3?<Link to={path(at+1)}>次の小問へ</Link>:<Link to={setupPath}>章の入口へ</Link>}</div>
  </div>
}
