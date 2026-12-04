import { InlineMath } from 'react-katex'

const stageResults = [
  'f(2)=2',
  'f(-1)=-10',
  'f(a-1)=4a-10',
  'f(-1)=0',
  'f(2)=3',
  'f(a-1)=a^2-2a',
  'y=20-x',
  '0<x<20',
  '0<y<20',
]

export function QF01Revision4Result({ stageIndex }: { stageIndex: number }) {
  return <InlineMath math={stageResults[stageIndex]} />
}

type NavigationProps = {
  stageIndex: number
  stageCount: number
  complete: boolean
  disabled: boolean
  onMove: (index: number) => void
}

/** The caller places this after the current stage and owns progress and focus. */
export function QF01Revision4Navigation({ stageIndex, stageCount, complete, disabled, onMove }: NavigationProps) {
  if (!complete || stageIndex < 0 || stageIndex >= stageCount - 1) return null

  return <nav className="math-textbook-next-stage-panel" aria-label="学習段階の移動">
    <button
      type="button"
      className="math-textbook-next-stage"
      data-testid="math-textbook-next-stage"
      disabled={disabled}
      onClick={() => onMove(stageIndex + 1)}
    >次へ</button>
  </nav>
}

export function QF01Revision4BlankInstruction() {
  return <p className="first-theme-blank-guide">式や文章の「選択」を押すと、空欄に入る候補が表示されます。</p>
}
