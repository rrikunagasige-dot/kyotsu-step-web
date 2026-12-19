import { useLayoutEffect, useRef, useState } from 'react'
import { formatMath } from './paper'
import { usePageWidth } from './usePaperFocus'
import { answered, emptyRound, experiments, feedback, given, prompts, readCoins, saveCoins, solution, type Round } from './coinPractice'
import './coin.css'

const fields=['条件に合うセット数','実験での割合（％）','実際に表が出た割合（％）']
const titles=['問い1　判断と根拠','問い2　条件を変える','途中の数値を点検する','自分の記述と比べる']
const replace=<T,>(a:T[],j:number,x:T)=>a.map((v,i)=>i===j?x:v)

// Only the fixed question and solution use the chapter's math markup.
function Text({text}:{text:string}) {
  const terms=text.split(/(（\d+−\d+）÷\d+＝\d+\.\d+％|\d+÷\d+＝\d+\.\d+％|\d+(?:＋\d+)+＝\d+)/g)
  return <p>{terms.map((term,i)=>term && <span key={i} className={i%2?'keep cd-equation':undefined}
    dangerouslySetInnerHTML={{__html:formatMath(term)}}/>)}</p>
}

function Tables() {
  const width=usePageWidth()
  const max=width<380?5:width<510?6:8
  return <div className="cd-tables">{experiments.map(({rows,n,total},i)=>{
    const cols=rows[0].length-1
    const size=Math.ceil(cols/Math.ceil(cols/max))
    return <section key={i} data-tosses={n}>
      <h4>{n}回投げる実験&emsp;{total}セット</h4>
      {Array.from({length:Math.ceil(cols/size)},(_,j)=>
        <table className="sourceTable" aria-label={n+'回投げる実験の度数表 '+(j+1)} key={j}>
          <tbody>{rows.map((r,k)=><tr key={k}>
            <th scope="row">{r[0]}</th>{r.slice(1+j*size,1+(j+1)*size).map((v,l)=><td key={l}><span className="num">{v}</span></td>)}
          </tr>)}</tbody>
        </table>)}
    </section>
  })}</div>
}

function Written({r,i}:{r:Round;i:number}) {
  return <section data-written={i}>
    <h4>問い{i+1}の記述</h4>
    {r.paper[i]&&<p className="small">紙に記入</p>}
    {r.words[i]&&<p className="cd-words">{r.words[i]}</p>}
  </section>
}

function Numbers({r}:{r:Round}) {
  return r.numbers.some(x=>x.trim())&&<details><summary>入力した数値を確認</summary>
    {r.numbers.map((x,j)=>x.trim()&&<p key={j}>{j<3?'C':'D'}&emsp;{fields[j%3]}&emsp;{x}</p>)}
  </details>
}

function CoinDialog({close}:{close:()=>void}) {
  const modal=useRef<HTMLDialogElement>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  const words=useRef<HTMLTextAreaElement>(null)
  const [book,setBook]=useState(readCoins)
  const [missing,setMissing]=useState(false)
  const [checks,setChecks]=useState<string[]>([])
  const rounds=book.rounds
  const r=rounds[rounds.length-1]
  const j=r.stage
  const save=(list:Round[])=>setBook(saveCoins(book,list))
  const edit=(values:Partial<Round>)=>{
    setMissing(false)
    save([...rounds.slice(0,-1),{...r,...values}])
  }
  const lock=()=>{
    if(!answered(r,j)){setMissing(true);words.current?.focus();return}
    edit({stage:j+1})
  }
  useLayoutEffect(()=>{
    const dialog=modal.current!
    dialog.showModal()
    return ()=>dialog.close()
  },[])
  useLayoutEffect(()=>{
    modal.current!.scrollTop=0
    heading.current?.focus({preventScroll:true})
  },[j])
  const inspect=()=>{
    const results=r.numbers.map((x,i)=>feedback(i,x))
    setChecks(results)
    const first=results.findIndex(Boolean)
    const el=modal.current?.querySelector<HTMLInputElement>('[data-number="'+Math.max(0,first)+'"]')
    el?.focus({preventScroll:true})
    el?.scrollIntoView?.({block:'center'})
  }
  return <dialog ref={modal} className="da-coins" data-stage={j} aria-label="352の追加問題" onCancel={e=>{e.preventDefault();close()}}>
    <div className="dtop"><strong>352の追加問題</strong><button data-close-cd onClick={close}>閉じる</button></div>
    <div className="meta">{rounds.length===1?'初回':'解き直し　'+rounds.length+'回目'}</div>
    <h3 tabIndex={-1} ref={heading}>{titles[j]}</h3>
    <p className="small" role="status" data-saved={book.status}>{book.status==='ok'?'このタブだけに一時保存します。元の練習の成績には入りません。':
      book.status==='protected'?'以前の記録を保護しています。今回は保存できません。閉じる前に紙に残してください。':'保存できません。閉じる前に紙に残してください。'}</p>
    <div key={j}>
      {j===0&&<><Text text={given}/><Text text={prompts[0]}/><Tables/></>}
      {j===1&&<>
        <Text text={prompts[1]}/>
        {experiments.map(({n,obs},i)=><p key={n}><b>コイン{i?'D':'C'}</b>&emsp;{n}回中{obs}回が表</p>)}
        <details><summary>実験表と最初の記述</summary><Written r={r} i={0}/><Text text={given}/><Tables/></details>
      </>}
      {j<2?<><label htmlFor="cd-text">考え方と答え</label>
        <textarea id="cd-text" rows={6} maxLength={2400} ref={words} value={r.words[j]}
          onChange={e=>edit({words:replace(r.words,j,e.target.value)})}/>
        <label className="cd-paper"><input type="checkbox" checked={r.paper[j]}
          onChange={e=>edit({paper:replace(r.paper,j,e.target.checked)})}/>紙に解答を書いた</label>
        {missing&&<p role="alert">記述を入力するか、紙に解答を書いたら印を付けよう。</p>}
        <p className="small">次へ進むと、この記述が固定されます。</p>
        <button className="solid" data-lock-cd onClick={lock}>{j===0?'記述を残して次の問いへ':'記述を残して点検へ'}</button>
      </>:<>
        <details><summary>問題と実験表</summary><Text text={given}/>{prompts.map(x=><Text key={x} text={x}/>)}<Tables/></details>
        <Written r={r} i={0}/><Written r={r} i={1}/>
        {j===2?<>
          <p>数値の点検は任意です。必要な欄だけ入力できます。記述は解答例と比べて自分で確かめましょう。</p>
          <div className="cd-fields">{['C','D'].map((id,i)=><fieldset key={id}><legend>コイン{id}</legend>
            {fields.map((title,k)=>{
              const idx=3*i+k
              return <div key={k}>
                <label htmlFor={'cd-n'+idx}>{title}</label>
                <input id={'cd-n'+idx} data-number={idx} inputMode="decimal" maxLength={20} aria-describedby={'cd-msg'+idx}
                  value={r.numbers[idx]} onChange={e=>{
                    edit({numbers:replace(r.numbers,idx,e.target.value)})
                    setChecks(replace(checks,idx,''))
                  }}/>
                <div id={'cd-msg'+idx} role="status" className="cd-hint">{checks[idx]}</div>
              </div>
            })}
          </fieldset>)}</div>
          <div className="cd-actions">
            <button data-check-cd onClick={inspect}>数値を確かめる</button>
            <button className="solid" data-solution-cd onClick={()=>edit({stage:3})}>解答例を見る</button>
          </div>
          {checks.length>0&&!r.numbers.some(x=>x.trim())&&<p role="status">確かめたい数値を入力しよう。</p>}
        </>:<>
          <Numbers r={r}/>
          <section className="cd-example"><h3>解答例</h3>
            {solution.map(([title,text])=><section key={title}><h4>{title}</h4><Text text={text}/></section>)}
          </section>
          <details data-boundary><summary>同じ回数を数え忘れると、どの判断が変わるか</summary>
            <p>観測と同じだけ表が出たセットも、観測と同じ程度に珍しい結果です。これを除くと、実際よりも珍しく見えます。</p>
            <Text text="Cでちょうど50回の8セットを除くと、（17−8）÷1000＝0.9％。1％を下回り、表が出やすいと誤って判断してしまいます。"/>
            <Text text="Dでちょうど25回の43セットを除くと、（78−43）÷1000＝3.5％。5％を下回り、こちらも判断が逆になります。"/>
          </details>
          <label htmlFor="cd-notes">自分の記述を振り返ろう</label>
          <p>どの表を使い、何で割ったか。どこまで判断できると書いたか。書き足したい点を残そう。</p>
          <textarea id="cd-notes" rows={4} maxLength={1200} value={r.notes} onChange={e=>edit({notes:e.target.value})}/>
          {rounds.length>1&&<details data-cd-past><summary>前の記述と振り返り</summary>
            {rounds.slice(0,-1).map((past,i)=><section key={i}><h3>{i+1}回目</h3>
              <Written r={past} i={0}/><Written r={past} i={1}/><Numbers r={past}/><p className="cd-words">{past.notes}</p>
            </section>)}
          </details>}
          <button data-again-cd onClick={()=>{setChecks([]);save([...rounds,emptyRound()])}}>白紙でもう一度解く</button>
        </>}
      </>}
    </div>
  </dialog>
}

export function CoinExtension(){
  const [open,setOpen]=useState(false)
  return <>
    <button data-coins aria-haspopup="dialog" onClick={()=>setOpen(true)}>別の条件で解く</button>
    {open&&<CoinDialog close={()=>setOpen(false)}/>}
  </>
}
