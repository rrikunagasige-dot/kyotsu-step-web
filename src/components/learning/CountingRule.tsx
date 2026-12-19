import { CountingEquation, CountingText } from './CountingEquation'
import { countingRulesFirst } from '../../data/mathPractice/countingRulesFirst'
import { countingRulesLast } from '../../data/mathPractice/countingRulesLast'

const rules = { ...countingRulesFirst, ...countingRulesLast }

export function CountingRule({ no, index, language, resolved }: {
  no: number; index: number; language: 'ja' | 'zh'; resolved: Set<string>
}) {
  const offset = language === 'ja' ? 0 : 1
  const row = rules[no][index]
  const special = no === 64 && index >= 1 && index <= 3
    && !resolved.has(['choose-all-seven', 'choose-one-seven', 'choose-zero-five'][index - 1])
  const rule = special
    ? (offset ? 'C(n,r)表示从n个不同的对象中选出r个得到的不同集合数。' : 'C(n,r)＝異なるn個からr個を選んでできる集合の数。')
    : row[offset]
  const explanation = row[2 + offset]
  const ja = !offset
  const divisors = no === 28
  const showReason = !special && !(no === 77 && index === 1 && !resolved.has('center-gap'))
  // The first example introduces the rule above substitution. Recall it before factoring
  // later examples, and introduce the sum only when the sum step opens.
  const formulas = !divisors ? [rule] : index === 0 ? [] : [rule.split(/[、，]/)[0]]
  return <section className="counting-rule" data-testid="counting-rule">
    {divisors && <p className="reading-paragraph"><CountingText value={index === 2 ? 'N＝pᵃqᵇrᶜ' : 'N＝pᵃqᵇ'} />{ja ? ' とします。底には互いに異なる素数を使います。' : '，各底数为互不相同的质数。'}</p>}
    {showReason && <p className="reading-paragraph"><CountingText value={explanation} /></p>}
    {formulas.map((formula, i) => {
      const id = 'rule-' + no + '-' + index + '-' + i
      if (divisors) {
        const label = ja ? '正の約数の個数' : '正因数的个数'
        return <CountingEquation key={id} rule id={id} expression={label + '＝' + formula.replace(/^D\(N\)＝/, '')} />
      }
      if (!/[ぁ-ヿ一-龥、，。]/.test(formula) && formula.includes('＝')) {
        return <CountingEquation key={id} rule id={id} expression={formula} />
      }
      return <div key={id} className="counting-equation"><CountingText value={formula} /></div>
    })}
  </section>
}
