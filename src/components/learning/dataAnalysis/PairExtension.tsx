import { useLayoutEffect, useRef, useState } from 'react'
import { formatMath } from './paper'
import { answered, emptyRound, examples, feedback, given, questions, readPairs, savePairs, labels, records, type Round } from './pairPractice'
import './coin.css'
import './pair.css'

const fields=['偏差の積の和','相関係数（小数第2位まで）']
const titles=['問い1　練習と本番','問い2　記録係の提案','問い3　得点への換算','自分の計算を点検する','自分の記述と比べる']
const replace=<T,>(a:T[],j:number,x:T)=>a.map((v,i)=>i===j?x:v)

// Only the fixed question and solution use the chapter's math markup.
function Text({text}:{text:string}) {
  return <p>{text.split('|').map((term,i)=>term && <span key={i} className={i%2?'keep pair-equation':undefined}
    dangerouslySetInnerHTML={{__html:formatMath(term)}}/>)}</p>
}

function Original() {
  return <table className="sourceTable pair-records" aria-label="元の5人の記録">
    <caption>元の5人の記録</caption>
    <thead><tr><th scope="col">生徒</th>{records.map(([id])=><th scope="col" key={id}>{id}</th>)}</tr></thead>
    <tbody>{['追加（回）','時間（秒）'].map((label,i)=><tr key={label}>
      <th scope="row">{label}</th>
      {records.map(row=><td key={row[0]}><span className="num">{row[i+1]}</span></td>)}
    </tr>)}</tbody>
  </table>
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
    {r.numbers.map((x,j)=>x.trim()&&<p key={j}>{labels[Math.floor(j/2)]}&emsp;{fields[j%2]}&emsp;{x}</p>)}
  </details>
}

function PairDialog({close}:{close:()=>void}) {
  const modal=useRef<HTMLDialogElement>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  const words=useRef<HTMLTextAreaElement>(null)
  const [book,setBook]=useState(readPairs)
  const [missing,setMissing]=useState(false)
  const [checks,setChecks]=useState<string[]>([])
  const rounds=book.rounds
  const r=rounds[rounds.length-1]
  const j=r.stage
  const save=(list:Round[])=>setBook(savePairs(book,list))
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
    const error=results.findIndex(x=>x && x!=='この数値は合っています。')
    const first=error<0?results.findIndex(Boolean):error
    const el=modal.current?.querySelector<HTMLInputElement>('[data-number="'+Math.max(0,first)+'"]')
    el?.focus({preventScroll:true})
    el?.scrollIntoView?.({block:'center'})
  }
  return <dialog ref={modal} className="da-coins da-pairs" data-stage={j} aria-label="記録を読み解く" onCancel={e=>{e.preventDefault();close()}}>
    <div className="dtop"><strong>記録を読み解く</strong><button data-close-pair onClick={close}>閉じる</button></div>
    <div className="meta">{rounds.length===1?'初回':'解き直し　'+rounds.length+'回目'}</div>
    <h3 tabIndex={-1} ref={heading}>{titles[j]}</h3>
    <p className="small" role="status" data-saved={book.status}>{book.status==='ok'?'このタブだけに一時保存します。元の練習の成績には入りません。':
      book.status==='protected'?'以前の記録を保護しています。今回は保存できません。閉じる前に紙に残してください。':'保存できません。閉じる前に紙に残してください。'}</p>
    <div key={j}>
      {j<3?<>{j===0&&<Text text={given}/>}
        <Original/>
        <Text text={questions[j]}/>
        <p className="small">指標は小数第3位を四捨五入しよう。</p>
        {j>0&&<details><summary>最初の問いと自分の記述</summary>
          <Text text={given}/><Text text={questions[0]}/><Written r={r} i={0}/>
        </details>}
        <label htmlFor="pair-text">考え方と答え</label>
        <textarea id="pair-text" rows={6} maxLength={2400} ref={words} value={r.words[j]}
          onChange={e=>edit({words:replace(r.words,j,e.target.value)})}/>
        <label className="cd-paper"><input type="checkbox" checked={r.paper[j]}
          onChange={e=>edit({paper:replace(r.paper,j,e.target.checked)})}/>紙に解答を書いた</label>
        {missing&&<p role="alert">記述を入力するか、紙に解答を書いたら印を付けよう。</p>}
        <p className="small">次へ進むと、この記述が固定されます。</p>
        <button className="solid" data-lock-pair onClick={lock}>{j<2?'記述を残して次の問いへ':'記述を残して点検へ'}</button>
      </>:<>
        <details><summary>問題と元の記録</summary><Text text={given}/><Original/>
          {questions.map((x,i)=><section key={x}><h4>{titles[i]}</h4><Text text={x}/></section>)}
          <p>指標は小数第3位を四捨五入しよう。</p>
        </details>
        {j===3?<><details><summary>書いた解答を確認</summary>
          {labels.map((label,i)=><Written key={label} r={r} i={i}/>)}
        </details>
          <p>確かめたい欄だけ数を入れよう。記述は解答例と自分で比べます。</p>
          <div className="cd-fields">{labels.map((id,i)=><fieldset key={id}><legend>問い{i+1}&emsp;{id}</legend>
            {fields.map((title,k)=>{
              const idx=2*i+k
              return <div key={k}>
                <label htmlFor={'pair-n'+idx}>{title}</label>
                <input id={'pair-n'+idx} data-number={idx} inputMode="text" maxLength={20} aria-describedby={'pair-msg'+idx}
                  value={r.numbers[idx]} onChange={e=>{
                    edit({numbers:replace(r.numbers,idx,e.target.value)})
                    setChecks(replace(checks,idx,''))
                  }}/>
                <div id={'pair-msg'+idx} role="status" className="cd-hint">{checks[idx]}</div>
              </div>
            })}
          </fieldset>)}</div>
          <div className="cd-actions">
            <button data-check-pair onClick={inspect}>数値を確かめる</button>
            <button className="solid" data-solution-pair onClick={()=>edit({stage:4})}>解答例を見る</button>
          </div>
          {checks.length>0&&!r.numbers.some(x=>x.trim())&&<p role="status">確かめたい数値を入力しよう。</p>}
        </>:<>
          <Numbers r={r}/>
          <p>問いごとに解答例を開き、考え方と結論を照らし合わせよう。</p>
          {examples.map((lines,i)=><section key={i} className="cd-example">
            <h3>{titles[i]}</h3>
            <Written r={r} i={i}/>
            <details data-example={i}><summary>問い{i+1}の解答例</summary>
              {lines.map(line=><Text text={line} key={line}/>)}
            </details>
          </section>)}
          <label htmlFor="pair-notes">自分の記述を振り返ろう</label>
          <p>どの値を一組にしたか、符号が変わった理由をどう説明したか。次に気を付けたいことを残そう。</p>
          <textarea id="pair-notes" rows={4} maxLength={1200} value={r.notes} onChange={e=>edit({notes:e.target.value})}/>
          {rounds.length>1&&<details data-pair-past><summary>前の記述と振り返り</summary>
            {rounds.slice(0,-1).map((past,i)=><section key={i}><h3>{i+1}回目</h3>
              <Written r={past} i={0}/><Written r={past} i={1}/><Written r={past} i={2}/><Numbers r={past}/><p className="cd-words">{past.notes}</p>
            </section>)}
          </details>}
          <button data-again-pair onClick={()=>{setChecks([]);save([...rounds,emptyRound()])}}>白紙でもう一度解く</button>
        </>}
      </>}
    </div>
  </dialog>
}

export function PairExtension(){
  const [open,setOpen]=useState(false)
  return <>
    <button data-pairs aria-haspopup="dialog" onClick={()=>setOpen(true)}>別の条件で解く</button>
    {open&&<PairDialog close={()=>setOpen(false)}/>}
  </>
}
