import { useEffect, useRef } from 'react'
import { currentRevision, exerciseFor, paperContent, questionKey, type Exercise } from '../../../data/mathPractice/dataAnalysis/catalog'
import { renderPaper } from './paper'

export type Material =
  | { kind: 'figure'; key: string }
  | { kind: 'source'; ex: Exercise; at: number }
  | { kind: 'prior'; ex: Exercise }
  | { kind: 'restart'; reset: () => void }

// The saved exercise may be the intermediate edition of a revised question.
function sourceRevision(ex: Exercise) {
  const key = questionKey(ex)
  for (let revision = currentRevision(key); revision >= 1; revision--) {
    if (exerciseFor(key, revision) === ex) return revision
  }
  throw new Error('未対応の教材版です。')
}

export function MaterialDialog({ material, width, onClose, onZoom }: {
  material: Material
  width: number
  onClose: () => void
  onZoom: (key: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const ex = 'ex' in material ? material.ex : null
  const key = material.kind === 'figure' ? material.key : null
  const content = ex ? renderPaper(ex.id, material.kind === 'source' ? material.at : ex.nodes.length,
    width, false, null, [], false, sourceRevision(ex)) : null
  useEffect(() => {
    const modal = dialog.current!
    modal.showModal?.()
    return () => modal.close?.()
  }, [])
  const title = key ? paperContent.labels[key] : material.kind === 'restart' ? 'この小問を初めから解く' :
    ex?.label + (material.kind === 'source' ? '　問題と資料' : '　' + ex?.title)
  return <dialog aria-label={title} ref={dialog} onCancel={e => { e.preventDefault(); onClose() }}>
    <div className="dtop"><strong>{title}</strong><button type="button" onClick={onClose}>閉じる</button></div>
    {key && <><div className="oversize"><img src={paperContent.images[key]} alt={title} /></div>
      <p className="sub">図の中を動かして軸や目盛を見比べられます。</p></>}
    {content && <div className="da-detail" onClick={e => {
      const id = (e.target as Element).closest<HTMLElement>('[data-fig]')?.dataset.fig
      if (id && paperContent.images[id]) onZoom(id)
    }}>
      <div dangerouslySetInnerHTML={{ __html: content.source }} />
      {material.kind === 'prior' && <div className="typeset" dangerouslySetInnerHTML={{ __html: content.solution }} />}
    </div>}
    {material.kind === 'restart' && <>
      <p>今の小問の途中経過を消して、最初の判断に戻ります。完了した記録とほかの小問は残ります。</p>
      <div className="row"><button onClick={onClose}>続ける</button>
        <button className="solid" onClick={material.reset}>初めから解く</button></div>
    </>}
  </dialog>
}
