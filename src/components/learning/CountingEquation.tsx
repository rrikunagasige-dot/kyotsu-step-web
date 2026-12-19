import { type ReactNode } from 'react'
import { InlineMath } from 'react-katex'
import { TypesetFormula } from '../textbook/TypesetFormula'

const exponents: Record<string,string> = {
  '⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9',
  'ᵃ':'a','ᵇ':'b','ᶜ':'c','ⁱ':'i','ʲ':'j','ⁿ':'n','ʳ':'r','ᵏ':'k','⁻':'-',
}

// Convert the authored notation only. Explicit LaTeX remains intact.
function countingLatex(value: string) {
  return value
    .replace(/([PC])\(([^,()]+),([^,()]+)\)/g, (_, letter, n, r) => {
      const left = n === '□' ? n : '{}_{' + n + '}'
      const right = r === '□' ? r : '_{' + r + '}'
      return left + letter + right
    })
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ᵃᵇᶜⁱʲⁿʳᵏ⁻]+/g, run => '^{'+[...run].map(c=>exponents[c]).join('')+'}')
    .replace(/\^\(([^()]+)\)/g, '^{$1}')
    .replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, run=>'_{'+run.normalize('NFKC')+'}')
    .replace(/s(AB|BC|CA)/g,'s_{$1}').replace(/ⱼ/g,'_{j}').replace(/ᵥ/g,'_{v}')
    .replace(/Σ\[([a-z])[=＝]([^…\]]+)…([^\]]+)\]/g,'Σ_{$1=$2}^{$3}')
    .replace(/Σ\[([^\]]+)\]/g,'Σ_{$1}')
    .replace(/∈/g,'\\in ').replace(/∣/g,'\\mid ')
    .replace(/Ā/g,'\\bar{A}').replace(/([ABC])̄/g,'\\bar{$1}')
    .replace(/＋/g,'+').replace(/−/g,'-').replace(/＝/g,'=')
    .replace(/×/g,'\\times ').replace(/·/g,'\\cdot ').replace(/÷/g,'\\div ')
    .replace(/n!\/\[r!\(n-r\)!\]/g,'\\frac{n!}{r!(n-r)!}')
    .replace(/\(T-ey-fz\)\/d/g,'\\frac{T-ey-fz}{d}')
    .replace(/\(T-F\)\/2/g,'\\frac{T-F}{2}')
    .replace(/%/g,'\\%').replace(/…/g,'\\ldots ').replace(/→/g,'\\to ')
    .replace(/∖/g,'\\setminus ').replace(/∩/g,'\\cap ').replace(/∪/g,'\\cup ')
    .replace(/≦|≤/g,'\\le ').replace(/≧|≥/g,'\\ge ').replace(/Σ/g,'\\sum ')
    .replace(/⌊([A-Za-z0-9]+)\/([A-Za-z0-9]+)⌋/g,'\\lfloor\\frac{$1}{$2}\\rfloor')
    .replace(/⌈([A-Za-z0-9]+)\/([A-Za-z0-9]+)⌉/g,'\\lceil\\frac{$1}{$2}\\rceil')
    .replace(/\b(lcm|max|min)\(/g,'\\operatorname{$1}(')
    .replace(/([CP])\(/g,'\\mathrm{$1}(')
    .replace(/！/g,'!').replace(/・/g,'\\text{・}')
}

export function CountingText({ value }: { value: string }) {
  return <>{value.split(/(\$[^$]+\$|[\u0304a-zA-Z0-9Āⱼᵥ₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹ᵃᵇᶜⁱʲⁿʳᵏ⁻＋−＝×÷…∩∪∖Σ∈∣⌊⌋⌈⌉^≦≧≤≥→!%！|()[\],;/.+·-]+)/g)
    .map((part,i) => {
      if (i%2===0 || !part) return part
      const latex = part.startsWith('$') ? part.slice(1,-1) : countingLatex(part)
      return <span className="counting-inline" key={i}><InlineMath math={latex} /></span>
    })}</>
}

type EquationProps = { id: string; expression: string; children?: ReactNode; answer?: string; unit?: string; rule?: boolean }

export function CountingEquation({ id, expression, children, answer, unit = '', rule }: EquationProps) {
  const group = id.replace('-derive-1-', '-').replace('-derive-2-', '-')
  // Reserve space for the row with its live 44px control even after it becomes a digit.
  const chainWidth = group.includes('-028-count-') ? (group.endsWith('three') ? 365 : 305)
    : group.includes('-028-sum-') ? (group.endsWith('three') ? 610 : 460) : undefined
  const exponent = expression.includes('^□')
  const subscript = /[PC]\((?:□,|[^,()]+,□)/.test(expression)
  const canJoin = answer && !/[ぁ-ヿ一-龥、。]/.test(answer)
  const value = canJoin ? expression.replace('□',answer) : expression
  const segments = value.split(/→(?=\s*\S)/)
  return <div className={rule ? 'counting-equation' : 'counting-calculation'} data-equation={value}
    data-testid={rule ? undefined : 'counting-calculation'} data-chain={group} data-chain-width={chainWidth}>
    {segments.map((segment,i) => {
      const formula = segment.split(/(\$[^$]+\$)/g).map((part,j)=>j%2 ? part.slice(1,-1) : countingLatex(part)).join('')
        .replace(/^(正の約数の個数|正の約数の総和|正因数的个数|正因数之和)/,'\\text{$1}').replace('^□','§0§').replace('□','§0§') + (unit && i===segments.length-1 ? '\\text{'+unit+'}' : '')
      return <TypesetFormula key={i} source={formula} sourceId={id+(rule?'-rule':'')+'-'+i}
        unitId="counting-practice" alignmentGroup={group}
        parts={[exponent ? <sup className="counting-power">{children}</sup> : subscript ? <sub className="counting-index">{children}</sub> : children]} />
    })}
  </div>
}

export function DivisorNotes({ id, ja, answered }: { id: string; ja: boolean; answered: boolean }) {
  if (id === 'exponent-zero') return <>
    <p className="reading-paragraph">
      <CountingText value="40＝5×2³" />
      {ja ? ' です。40の正の約数は、2と5をそれぞれ何個使うかで決まります。' : '。40的正因数由2和5各使用几次决定。'}
    </p>
    <figure className="reading-figure">
      <div className="counting-position-figure">
        <ol>
          <li>{ja ? '2の指数' : '2的指数'}<span className="counting-position-count">{answered ? '0' : '？'}</span></li>
          <li>{ja ? '5の指数' : '5的指数'}<span className="counting-position-count">1</span></li>
        </ol>
      </div>
      <figcaption>{ja ? '約数5を作る指数の組' : '组成因数5的指数对'}</figcaption>
    </figure>
  </>
  if (id === 'derive-2-count-one') return <div className="counting-map">
    <CountingEquation id="factor-one" expression={answered ? '40＝5×2³＝2³×5¹' : '40＝5×2³＝2³×5'} />
    <div><CountingText value="p＝2、q＝5" /></div>
    {answered && <div><CountingText value="a＝3、b＝1" /></div>}
  </div>
  if (id === 'derive-1-count-two') return <div className="counting-map">
    <div><CountingText value="p＝2、q＝3" /></div>{answered && <div><CountingText value="a＝2、b＝3" /></div>}
  </div>
  if (id === 'derive-1-count-three') return <div className="counting-map">
    <div><CountingText value="p＝2、q＝3、r＝7" /></div>{answered && <div><CountingText value="a＝3、b＝1、c＝2" /></div>}
  </div>
  if (id !== 'derive-1-sum-one') return null
  return <div className="counting-map">
    <p>{ja ? '40の正の約数を、5を含まないものと含むものに分ける。縦に並んだ数を比べよう。' : '把40的正因数按是否含因数5分成两行，比较同一列的两个数。'}</p>
    <table>
      <tbody>
        <tr><th scope="row">×1</th><td>1</td><td>2</td><td>4</td><td>8</td></tr>
        <tr><th scope="row">{answered ? '×5' : '×？'}</th><td>5</td><td>10</td><td>20</td><td>40</td></tr>
      </tbody>
    </table>
    <p>{ja ? '上の行の和をTとする。下の行の和はTの何倍になるだろう。' : '设第一行的和为T。第二行的和是T的几倍？'}</p>
    <div><CountingText value="T＝1＋2＋4＋8" /></div>
    {answered && <>
      <p>{ja ? '下の行は各数が上の5倍なので、和も5倍になる。共通因数Tでくくる。' : '下排每个数都是上方的5倍，和也是5倍。提取公因式T。'}</p>
      <div><CountingText value="T＋5T＝T(1＋5)" /></div>
    </>}
  </div>
}
