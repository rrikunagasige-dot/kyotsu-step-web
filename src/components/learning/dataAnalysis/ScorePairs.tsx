import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { setupPath } from '../../../data/mathPractice/dataAnalysis/catalog'
import { ExerciseList } from './ExerciseList'
import { answer, fresh, hint, label, missing, names, others, plots, pointOf, read, scores, write, type Attempt, type Point } from './scorePairModel'
import './paper.css'
import './scorePairs.css'

const titles=['10人の得点を打つ','表と合う図を選ぶ','合わない図の根拠を書く','自分の記述と比べる']
const at=(el:HTMLElement|null)=>{
  el?.focus({preventScroll:true})
  el?.scrollIntoView?.({block:'start'})
}
function Table({current}:{current:number}){
  return <div className="sp-tables">{[0,5].map(start=>
    <table key={start} aria-label={start+1+'番から'+(start+5)+'番の得点'}>
      <tbody>{['番号','漢字','英単語'].map((name,i)=><tr key={name}><th scope="row">{name}</th>
        {scores.slice(start,start+5).map((p,k)=>{
          const n=k+start
          return <td key={n} className={current===n?'sp-column':''}>{i?p[i-1]:n+1}</td>
        })}
      </tr>)}</tbody>
    </table>)}</div>
}
const x=(a:number)=>36+a*24
const y=(a:number)=>270-a*24
type GridProps={title:string; points:Point[]; draft?:Point; set?:(p:Point)=>void; confirm?:()=>void}
function Grid({title,points,draft,set,confirm}:GridProps){
  const description=points.map(label).join('、')
  return <figure className="sp-grid">
    <svg viewBox="0 0 304 320" role="img" aria-label={title+'。横は漢字、縦は英単語。'+points.length+'点。'+description+(draft?'。仮の点'+label(draft):'')}
      tabIndex={set?0:undefined}
      onClick={e=>{
        if(!set)return
        const m=e.currentTarget.getScreenCTM()
        if(!m)return
        const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse())
        const u=Math.round((pos.x-36)/24),v=Math.round((270-pos.y)/24)
        if(u>=0&&u<=10&&v>=0&&v<=10)set([u,v])
      }}
      onKeyDown={e=>{
        if(!set)return
        if(e.key==='Enter'){e.preventDefault();confirm?.();return}
        const delta=({ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]} as Record<string,number[]>)[e.key]
        if(!delta)return
        e.preventDefault()
        const move=(i:number)=>Math.min(10,Math.max(0,(draft?.[i]||0)+delta[i]))
        set([move(0),move(1)])
      }}>
      {Array.from({length:11},(_,i)=><g key={i}>
        <path d={'M'+x(i)+' 30V270 M36 '+y(i)+'H276'} fill="none" stroke={i===0?'#18364d':i===5?'#8ca5b6':'#ccdbe2'} strokeWidth={i===0?1.6:1}/>
        <text x={x(i)} y={289} textAnchor="middle">{i}</text><text x={26} y={y(i)+5} textAnchor="end">{i}</text>
      </g>)}
      <text x={36} y={18}>英単語（点）</text><text x={276} y={311} textAnchor="end">漢字（点）</text>
      {points.map(([u,v],i)=><circle key={i} data-point={i} cx={x(u)} cy={y(v)} r={5.6} fill="#00665c"/>)}
      {draft&&<g fill="none" stroke="#ae420c">
        <path d={'M36 '+y(draft[1])+'H'+x(draft[0])+'V270'} strokeDasharray="4 3" strokeWidth={1.7}/>
        <circle data-draft="" cx={x(draft[0])} cy={y(draft[1])} r={8.5} strokeWidth={2.5}/>
      </g>}
    </svg>
    {points.length>0&&<details><summary>座標を文字で読む</summary>
      <p>{points.map((p,i)=><span className="sp-coord" key={i}>{label(p)}</span>)}</p></details>}
  </figure>
}

function Summary({a}:{a:Attempt}){
  return <div className="sp-record">
    {others.map((k,i)=><p key={k}>{names[k]}で挙げた生徒&emsp;{a.evidence[i]}番</p>)}
    {a.paper&&<p>理由は紙に記入</p>}{a.words&&<p className="sp-words">{a.words}</p>}
  </div>
}

export default function ScorePairs({blank}:{blank:boolean}){
  const [book,setBook]=useState(read)
  const [browse,setBrowse]=useState(false)
  const title=useRef<HTMLHeadingElement>(null)
  const source=useRef<HTMLHeadingElement>(null)
  const feedback=useRef<HTMLParagraphElement>(null)
  const rounds=book.rounds
  const a=rounds[rounds.length-1]
  const {count,step}=a
  const drawing=step===0&&count<10
  const update=(changes:Partial<Attempt>)=>{
    setPlace(null)
    setBook(write(book,[...rounds.slice(0,-1),{...a,checked:false,...changes}]))
  }
  const commit=()=>{
    if(hint(a)){update({checked:true});return}
    if(drawing)update({count:count+1,draft:['','']})
    else update({step:step+1})
  }
  const host=useRef<HTMLDivElement>(null)
  const nav=useRef<HTMLDivElement>(null)
  const [place,setPlace]=useState<{node:HTMLElement;offset:number;y:number;width:number;height:number}|null>(null)
  const showTable=()=>{
    const work=host.current!.querySelector<HTMLElement>('.sp-work')!
    const top=nav.current!.getBoundingClientRect().bottom
    const nodes=Array.from(work.querySelectorAll<HTMLElement>('h2,h3,svg,input,textarea,button,[role=alert]'))
    const visible=nodes.filter(t=>t.getBoundingClientRect().height>0 && t.getBoundingClientRect().bottom>top)
    const node=visible[0]
    if(!place&&node&&node.getBoundingClientRect().top<innerHeight-78){
      setPlace({node,offset:node.getBoundingClientRect().top-top,y:window.scrollY,width:innerWidth,height:innerHeight})
    }
    at(source.current)
  }
  const back=()=>{
    if(!place?.node.isConnected){at(title.current);return}
    place.node.focus({preventScroll:true})
    if(place.width===innerWidth&&place.height===innerHeight){
      window.scrollTo({top:place.y,behavior:'instant'})
      setPlace(null)
      return
    }
    const top=nav.current!.getBoundingClientRect().bottom
    const box=place.node.getBoundingClientRect()
    const offset=Math.max(10-box.height,Math.min(innerHeight-top-92,place.offset))
    window.scrollBy?.({top:box.top-top-offset,behavior:'instant'})
    setPlace(null)
  }
  useLayoutEffect(()=>{
    const header=document.querySelector<HTMLElement>('.top-header')
    const updateSize=()=>{
      const h=header?.getBoundingClientRect().height??0
      const y=nav.current?.getBoundingClientRect().height??0
      host.current?.style.setProperty('--sp-top',Math.ceil(h)+'px')
      host.current?.style.setProperty('--sp-cover',Math.ceil(h+y+10)+'px')
    }
    updateSize()
    if(!window.ResizeObserver)return
    const observer=new ResizeObserver(updateSize)
    if(header)observer.observe(header)
    if(nav.current)observer.observe(nav.current)
    return ()=>observer.disconnect()
  },[])
  const initial=useRef(true)
  useLayoutEffect(()=>{
    if(initial.current){initial.current=false;return}
    at(title.current)
  },[step,count]) // reset the reading position after advancing
  useLayoutEffect(()=>{
    if(a.checked)at(feedback.current)
  },[a])
  const setPoint=(p:Point)=>update({draft:p.map(String)})
  return <div ref={host} className="da-paper sp-page" lang="ja" data-pairs342="" data-stage={step} data-count={count}>
    <div className="sp-top">
      <Link to={setupPath+(blank?'&paper=1':'')}>第5章へ</Link>
      <span>342 別問・採点外</span>
      <button onClick={()=>setBrowse(true)}>問題一覧</button>
    </div>
    <div className="sp-head">
      <h1>同じ生徒の得点を一組に</h1>
      <div className="meta">転記表を使った別問・原図と照合済み</div>
      <p className="small" role="status" data-saved={book.status}>{book.status==='ok'?'このタブに一時保存します。元の成績には入りません。':book.status==='protected'?'以前の記録を保護しています。今回は保存されません。移動前に紙に残してください。':'保存できません。移動前に解答を紙に残してください。'}</p>
    </div>
    <div className="sp-nav" ref={nav}>
      <span>{rounds.length}回目&emsp;{step+1} / 4</span>
      <button data-table-jump onClick={showTable}>得点表へ</button>
      <button data-work-jump onClick={back}>{place?'元の位置へ':'解答へ'}</button>
    </div>
    <div className="sp-layout">
      <article className="sp-source">
        <h2 tabIndex={-1} ref={source}>10人の得点（点）</h2>
        <Table current={drawing?count:-1}/>
        {step>0&&<><h3>自分の散布図</h3><Grid title="自分の散布図" points={scores}/></>}
      </article>
      <article className="sp-work">
        <h2 tabIndex={-1} ref={title}>{titles[step]}</h2>
        {step===0&&<>
          {drawing?<><p className="sp-current"><b>{count+1}番</b>&emsp;漢字 {scores[count][0]}点&emsp;英単語 {scores[count][1]}点</p>
            <p className="small">方眼を押すか、下の欄に入力しよう。矢印キーでも白丸を動かせます。</p></>
            :<p>10人分の点をかき終えた。表と図をもう一度見比べよう。</p>}
          <Grid title="自分の散布図" points={scores.slice(0,count)} draft={pointOf(a.draft)} set={drawing?setPoint:undefined} confirm={commit}/>
          {drawing&&<div className="sp-fields">{['横の値','縦の値'].map((name,i)=>
            <label key={i}>{name}<input data-axis={i} inputMode="numeric" maxLength={8} value={a.draft[i]}
              onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing)commit()}}
              onChange={e=>update({draft:a.draft.map((s,j)=>i===j?e.target.value:s)})}/></label>)}</div>}
        </>}
        {step===1&&<>
          <p>表の全員の点がそろっている散布図を一つ選ぼう。三つとも、この別問のために作った図です。</p>
          <div className="sp-figures">{plots.map((points,i)=><section key={i}>
            <h3 tabIndex={-1}>図{names[i]}</h3><Grid title={'図'+names[i]} points={points}/>
            <button data-select={i} aria-pressed={a.choice===i} onClick={()=>{
              update({choice:i})
              const confirm=host.current?.querySelector<HTMLButtonElement>('[data-confirm]')
              if(confirm)at(confirm)
            }}>{'図'+names[i]+(a.choice===i?'を選択中':'を選ぶ')}</button>
          </section>)}</div>
          <p role="status">{a.choice<0?'図を選んでから確かめよう。':'選んだ図　'+names[a.choice]}</p>
        </>}
        {step===2&&<>
          <p>表と合うのは図{names[answer]}。ほかの図では、表にあるはずの点がどこで欠けているか。該当する生徒を一人ずつ挙げよう。</p>
          <div className="sp-figures">{others.map((k,i)=><section key={k}>
            <h3>図{names[k]}</h3><Grid title={'図'+names[k]} points={plots[k]}/>
            <label>図{names[k]}に点がない生徒の番号<input data-evidence={k} value={a.evidence[i]} inputMode="numeric" maxLength={8}
              onChange={e=>update({evidence:a.evidence.map((v,j)=>j===i?e.target.value:v)})}/></label>
          </section>)}</div>
          <label className="sp-reason">教科ごとに各得点の人数だけを調べれば、正しい図を選べるだろうか。挙げた点を使って理由を書こう。
            <textarea rows={5} maxLength={2400} value={a.words} onChange={e=>update({words:e.target.value})}/>
          </label>
          <label className="sp-check"><input type="checkbox" checked={a.paper} onChange={e=>update({paper:e.target.checked})}/>理由を紙に書いた</label>
        </>}
        {step<3?<div className="sp-actions">
          {a.checked&&<p role="alert" ref={feedback} tabIndex={-1}>{hint(a)}</p>}
          {a.checked&&step===1&&a.choice>=0&&<button data-recheck onClick={()=>{
            const selected=host.current?.querySelector<HTMLElement>('[data-select][aria-pressed=true]')
            at(selected?.parentElement?.querySelector('h3')??null)
          }}>選んだ図に戻る</button>}
          <button className="solid" data-confirm onClick={commit}>{drawing?'この点を確かめる':step===0?'三つの図と比べる':step===1?'選んだ図を確かめる':'番号を確かめて説明と比べる'}</button>
          {step===0&&count>0&&<button data-undo onClick={()=>update({count:count-1,draft:['','']})}>一つ前の点を打ち直す</button>}
          {step===1&&<button data-undo onClick={()=>update({step:0,choice:-1})}>自分の図に戻る</button>}
        </div>:<>
          <h3>自分の記述</h3>
          <Summary a={a}/>
          <h3>解答の一例</h3>
          <p>横に漢字、縦に英単語の得点をとる。同じ列から一人ずつ点を打つと、図乙の10点とすべて一致する。</p>
          {others.map(k=><section key={k}>
            <h3>図{names[k]}で合わない点</h3>
            <p>{missing[k].map(n=>n+'番'+label(scores[n-1])).join('と')}の点がない。この二人の英単語の得点が入れ替わっている。</p>
            <p>例えば{missing[k][0]}番の横の値は{scores[missing[k][0]-1][0]}。縦は{scores[missing[k][0]-1][1]}のはずが、代わりに{scores[missing[k][1]-1][1]}の位置に点がある。{k===2&&'同じ横の位置にある縦4の点は8番のもの。'}</p>
            <details><summary>図{names[k]}を見直す</summary><Grid title={'図'+names[k]} points={plots[k]}/></details>
          </section>)}
          <p className="sp-current">教科ごとの人数は三図で同じ。誰のどの得点どうしが一組かは、人数だけでは分からない。表の一列を一つの点にして比べる必要がある。</p>
          <details><summary>図乙の全10点と表を照合する</summary>
            <Grid title="図乙" points={plots[answer]}/>
            {scores.map((p,i)=><span className="sp-coord" key={i}>{i+1}番{label(p)}</span>)}
          </details>
          {rounds.length>1&&<details data-past><summary>前の記述を見る</summary>
            {rounds.slice(0,-1).map((r,i)=><section key={i}><h3>{i+1}回目</h3><Summary a={r}/></section>)}
          </details>}
          <button className="solid" data-retry onClick={()=>{setPlace(null);setBook(write(book,[...rounds,fresh()]))}}>もう一度かく</button>
        </>}
      </article>
    </div>
    {browse&&<ExerciseList current="342" blank={blank} bookOrder onClose={()=>setBrowse(false)}/>}
  </div>
}
