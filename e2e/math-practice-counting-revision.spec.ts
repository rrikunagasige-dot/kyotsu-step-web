import { test, expect } from '@playwright/test'
import { appRoute } from './helpers'

const topics: [string, number, number][] = [
  ['foundation',12,19], ['research',20,21], ['sum-product',22,35],
  ['permutations',36,46], ['circular-repeated',47,63], ['combinations',64,77],
  ['repeated-combinations',78,81], ['review',1,7], ['review-optional',6,6],
]

for (const lang of ['ja','zh']) test('counting revision layout ' + lang, async ({page}) => {
  test.setTimeout(210000)
  const storage = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
  await page.addInitScript(({key, language}) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({state:{settings:{language}},version:1}))
  }, {key: storage, language: lang})
  const below:number[] = []
  const overflow:string[] = []
  let checked = 0
  for (const [topic,start,end] of topics) {
    await page.goto(appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-' + topic))
    const nav = page.getByTestId('math-topic-question-nav')
    for (let no=start; no<=end; no++) {
      if (topic==='review' && no===6) continue
      await expect(nav.locator('[aria-expanded]')).toHaveText(new RegExp('^' + no + ' '),{timeout:25000})
      const startsWithLead = [12,14,15,16,17,18,19,22,23,24,25,27,29,31,32,35,37,39,42,43,49,51,54,55,56,58,59,62,63,65,66,70,72,73,74,78,80].includes(no)
      const first = startsWithLead ? page.getByTestId('lead-toggle') : page.locator('.reading-inline-blank').first()
      if (startsWithLead) {
        await expect(page.locator('.reading-inline-blank')).toHaveCount(0)
        await expect(page.getByTestId('counting-rule')).toHaveCount(0)
      }
      await expect(first).toBeVisible()
      await expect(page.locator('.counting-progress')).toContainText(lang === 'ja' ? '空欄の進み具合' : '填空进度')
      if (no<10) {
        await expect(page.getByTestId('counting-rule')).toHaveCount(0)
        await expect(page.locator('[data-testid$="-reason-a"]')).toHaveCount(0)
        await first.press('Enter')
        await expect(page.locator('[data-testid$="-reason-a"]')).toHaveCount(1)
        await first.press('Enter')
      }
      await expect(page.locator('article.textbook-reading-flow.counting-reading > .reading-subheading')).toHaveCount(1)
      for (const width of [320,390,430,1440]) {
        await page.setViewportSize({width,height:844})
        await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
        await expect(page.locator('#root > main h1'), no + '/' + width).toHaveCount(0)
        const box = await first.boundingBox({ timeout: 5000 })
        if (width===390 && box && box.y >= 844) below.push(no)
        const extra = await page.evaluate(() => document.documentElement.scrollWidth-document.documentElement.clientWidth)
        if (extra>1) overflow.push(no + '/' + width + ':' + extra)
        checked++
      }
      if (no!==end) await nav.locator('button').nth(2).click({timeout:10000})
    }
  }
  console.log(lang, checked, 'below', JSON.stringify(below), 'overflow', JSON.stringify(overflow))
  expect(checked).toBe(308)
  expect(overflow).toEqual([])
})

// These checks precede, and must not change, the original graded sequence.
const leadKeys: Record<string, string> = {"34-derive-1-amount-one": "1302","46-lex-before": "13021","69-at-least-one-total": "13","71-derive-1-odd-sum-total": "30","79-vote-total": "203","28-derive-2-count-one": "2","36-derive-1-permutation-five-three": "2","18-derive-1-household-total": "1","37-derive-1-word-total": "2","39-derive-1-driver-all": "0","40-derive-1-six-digit-total": "3","51-derive-1-fixed-length-total": "1","55-derive-1-alternating-circle-total": "2","62-derive-1-rooms-allowed-empty": "0","63-derive-1-three-rooms-total": "3","66-derive-1-heptagon-triangles": "1","75-derive-1-strict-total": "2","73-forbidden-edge-unit": "0","73-avoid-edge-total": "13","12-two-count": "02","12-common-step": "1011","12-common-count": "102","12-derive-1-union-count": "2","13-derive-1-non-eight-count": "0","13-common-step": "10","14-derive-1-union-count": "1","14-derive-1-neither-count": "0","14-derive-1-a-only-count": "0","15-derive-1-neither-count": "2","15-derive-1-a-only-count": "1","16-range-total": "2","16-derive-1-multiples-eleven": "0","16-common-step": "22","17-union-count": "0","17-derive-1-math-only": "2","18-derive-1-a-only-percent": "1","18-derive-1-neither-percent": "2","18-household-total": "1","19-both-max": "2","19-derive-1-both-min": "1","19-neither-expression": "2","20-pair-divisors": "0","20-triple-count": "2","21-city-counts": "0","22-prefix-aa": "0","23-stop-length": "2","23-five-throws": "2","24-two-total": "0","24-remaining-sum": "0","25-derive-1-sum-five-six": "1","25-derive-1-sum-at-most": "0","26-route-repeat": "0","27-derive-1-book-pairs": "1","28-sum-one": "0","28-derive-1-count-two": "0","28-derive-1-count-three": "0","29-odd-complement": "2","30-derive-1-odd-sum-total": "0","31-next-edges": "2","31-derive-1-position-total": "0","32-fruit-complement": "2","33-loop-total": "0","34-fifty-exchange": "1","34-derive-1-amount-three": "0","35-coin-equation": "0","35-derive-1-payment-combinations": "2","37-number-slots": "1","40-derive-1-six-digit-multiples": "0","41-derive-1-three-digit-evens": "0","42-threshold-prefix": "2","43-derive-1-adult-block": "1","43-child-gaps": "2","44-alternate-total": "1","45-two-between-span": "2","46-third-letter-block": "1","49-repeat-digit": "0","54-neighbor-block": "2","54-opposite-place": "1","55-child-block-count": "0","56-choose-ordered-line": "2","57-necklace-reversal": "2","58-cube-opposite-choice": "2","59-prism-ordered-bases": "0","60-threshold-tens": "2","61-derive-1-fixed-elements": "1","63-derive-1-exactly-one-empty": "1","64-choose-zero-five": "0","64-choose-complement": "0","65-derive-1-postcards-total": "2","66-derive-1-heptagon-quadrilaterals": "1","67-parallelogram-total": "0","68-derive-1-multiset-seven-total": "1","69-derive-1-two-of-each-total": "0","69-both-fixed-count": "2","70-one-edge-third": "2","70-two-shared-edges": "0","72-derive-1-unequal-two-groups": "0","72-derive-1-unequal-three-groups": "1","72-derive-1-named-six-six": "1","72-derive-1-four-triples-labels": "1","73-direction-count": "0","74-even-positions": "0","75-derive-1-weak-total": "1","76-derive-1-three-e-orders": "0","76-two-e-sets": "0","76-all-letter-sets": "2","77-derive-1-paired-necklaces": "2","77-all-necklaces": "2","77-center-gap": "0","78-apple-separators": "0","78-derive-1-apple-remaining": "2","80-nonnegative-model": "2","80-derive-1-positive-transform": "0","81-die-separators": "2","R4-derive-1-answer": "1","R5-derive-1-answer": "1"}

// Expected answer positions, indexed by the printed problem number.
const keys: Record<number,string> = {
  '12': 'bcadab',
  '13': 'dbbcadbcaadcb',
  '14': 'cdbaac',
  '15': 'bbacda',
  '16': 'ddbcaadb',
  '17': 'cabd',
  '18': 'ccbabaa',
  '19': 'dabcda',
  '20': 'bdacaddbbc',
  '21': 'cadbcdaab',
  '22': 'cabdacbd',
  '23': 'bdac',
  '24': 'dbca',
  '25': 'dcbdaadc',
  '26': 'cbbd',
  '27': 'bacdb',
  '28': 'bdcdcacabddcabcab',
  '29': 'dca',
  '30': 'ccaabccdaab',
  '31': 'cabcd',
  '32': 'cd',
  '33': 'abd',
  '34': 'bbcddabbc',
  '35': 'dadb',
  '36': 'bddabcabdd',
  '37': 'acbd',
  '38': 'bbcadd',
  '39': 'bacdb',
  '40': 'ddacbb',
  '41': 'accbdda',
  '42': 'bbdadc',
  '43': 'babdccbbdac',
  '44': 'bd',
  '45': 'accdab',
  '46': 'acbdabc',
  '47': 'cadd',
  '48': 'bda',
  '49': 'cb',
  '50': 'dba',
  '51': 'bcdacb',
  '52': 'accb',
  '53': 'cdba',
  '54': 'bbdadc',
  '55': 'aadbcc',
  '56': 'acb',
  '57': 'cabd',
  '58': 'bca',
  '59': 'dbdc',
  '60': 'bddabcbdca',
  '61': 'dccbd',
  '62': 'cacbdca',
  '63': 'bcaddbc',
  '64': 'bddacbdabc',
  '65': 'dbda',
  '66': 'ccbbdda',
  '67': 'cb',
  '68': 'ddacc',
  '69': 'dbcdaacbdac',
  '70': 'bdacb',
  '71': 'bcaddbba',
  '72': 'acdacdbaaccdbab',
  '73': 'bccaadbcacad',
  '74': 'bbdadc',
  '75': 'dabacc',
  '76': 'bddabcabdabc',
  '77': 'accbdacbbd',
  '78': 'dbadcb',
  '79': 'cda',
  '80': 'adccdb',
  '81': 'dcabcd'
}

for (const width of [320,390,430,1440]) for (const [topic,start,end] of topics.slice(0,7)) test('solve all steps ' + topic + ' at ' + width, async ({page}) => {
  test.setTimeout(420000)
  await page.setViewportSize({width,height:844})
  await page.goto(appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-' + topic))
  for (let no=start; no<=end; no++) {
    await expect(page.getByRole('heading',{level:1})).toHaveText(new RegExp('^'+no+'｜'),{timeout:25000})
    for (const key of keys[no]) {
      const advance = page.getByTestId('counting-next-subproblem')
      if (await advance.isVisible()) {
        await expect(page.getByTestId('counting-rule')).toBeVisible()
        if (no === 46) {
          const visibleRule = await page.getByTestId('counting-rule').evaluate(element => {
            const view = element.cloneNode(true) as HTMLElement
            view.querySelectorAll('.katex-mathml').forEach(node => node.remove())
            return view.textContent
          })
          expect(visibleRule).toContain('今の組での順位をkとする')
          expect(visibleRule).toContain('固定した後に残る文字数をm')
          expect(visibleRule?.replaceAll('−','-')).toContain('k-1=q×m!+r')
          await expect(page.getByTestId('counting-model')).toContainText('BAFCED')
          await expect(page.getByTestId('counting-model')).toBeVisible()
        }
        await advance.click()
      }
      const lead = page.getByTestId('counting-lead')
      const current = page.locator('.reading-inline-blank')
      if (await lead.count()) {
        const expected = leadKeys[await lead.getAttribute('data-for') ?? '']
        expect(expected).toBeTruthy()
        for (const [i, correct] of [...expected].entries()) {
          await expect(current).toHaveCount(0)
          await expect(lead).toHaveAttribute('data-step', String(i))
          const toggle = page.getByTestId('lead-toggle')
          await expect(toggle).toHaveAttribute('aria-expanded','false')
          await toggle.click()
          const wrong = page.getByTestId('lead-choice-' + ((Number(correct) + 1) % await lead.getByRole('group').getByRole('button').count()))
          await wrong.click()
          const hint = lead.getByRole('status')
          const firstHint = hint.getByTestId('lead-first-hint')
          await expect(firstHint).toBeVisible()
          // Text and embedded math must share one grid cell.
          await expect(firstHint.locator('..').locator(':scope > *')).toHaveCount(2)
          expect((await firstHint.innerText()).trim().length).toBeGreaterThan(0)
          const initial = (await hint.innerText()).trim()
          expect(initial.length).toBeGreaterThan(0)
          await toggle.click()
          await expect(wrong).toBeHidden()
          await toggle.click()
          expect((await hint.innerText()).trim()).toBe(initial)
          await wrong.click()
          expect((await hint.innerText()).trim().length).toBeGreaterThan(initial.length)
          await page.getByTestId('lead-choice-' + correct).press('Enter')
        }
        await expect(lead).toHaveCount(0)
      }
      await expect(current).toHaveCount(1)
      if (no === 28 && key === 'b' && await page.locator('[data-testid$="-exponent-zero"]').count() === 1 && await page.locator('[data-testid^="answer-"]').count() === 0) {
        await expect(page.getByTestId('counting-rule')).toHaveCount(0)
      }
      const id = (await current.getAttribute('data-testid'))!.slice(6)
      const deferred = ["37-derive-1-word-total","39-derive-1-driver-all","40-derive-1-six-digit-total","51-derive-1-fixed-length-total","55-derive-1-alternating-circle-total","62-derive-1-rooms-allowed-empty","63-derive-1-three-rooms-total","66-derive-1-heptagon-triangles","75-derive-1-strict-total","29-derive-1-even-product"].includes(id.slice('math-a-counting-0'.length))
      if (deferred) await expect(page.getByTestId('counting-rule')).toHaveCount(0)
      const keepPrompt = [
        'math-a-counting-025-derive-1-product-at-least',
        'math-a-counting-034-amount-unit',
        'math-a-counting-036-permutation-variable',
        'math-a-counting-074-even-positions',
        'math-a-counting-079-ballot-unit',
      ].includes(id)
      const context = page.locator('.math-practice-reading-block').filter({has:current}).locator('.counting-intent')
      const beforePrompt = keepPrompt ? await context.innerText() : ''

      if (id.endsWith('046-lex-row')) await expect(page.getByTestId('counting-rule')).toHaveCount(0)
      if (id.endsWith('071-derive-1-odd-sum-total')) {
        await expect(page.getByTestId('counting-combination-groups-routes-odd-sum-types')).toHaveCount(0)
        await expect(page.getByTestId('standard-guide')).not.toContainText('1個含む組と3個')
      }
      if (id.endsWith('070-one-edge-third')) {
        await expect(current).toHaveAccessibleName(/除く/)
        await expect(page.getByTestId('counting-calculation')).toHaveAttribute('data-equation','8×(8−□)')
      }
      if (id.endsWith('036-permutation-variable')) await expect(current).toHaveAccessibleName(/固定/)

      if (id.endsWith('derive-1-count-three')) {
        await expect(page.getByTestId('counting-rule')).toHaveCount(0)
        const block = page.locator('.math-practice-reading-block').filter({has:current})
        await expect(block.locator('.counting-equation')).toHaveAttribute('data-equation','正の約数の個数＝(a＋1)(b＋1)(c＋1)')
        await expect(block.locator('.counting-calculation')).toHaveAttribute('data-equation','＝(3＋1)(□＋1)(2＋1)')
        await expect(block.locator('.counting-equation + .math-practice-reading-line')).toBeVisible()
      }
      if (id.endsWith('derive-1-sum-one')) {
        await expect(page.locator('.counting-map tr')).toHaveText(['×11248','×？5102040'])
        await expect(page.locator('.counting-map .katex-html').last()).toHaveText('T=1+2+4+8')
      }
      if (id.endsWith('permutation-meaning')) {
        await expect(page.getByTestId('counting-permutation-expression')).toHaveText('nPr')
        await expect(page.locator('.counting-position-source')).toHaveCount(0)
        await expect(page.getByTestId('counting-permutation-ordered-slots')).toHaveCount(0)
      }
      if (id.endsWith('derive-1-permutation-five-three')) {
        await expect(page.locator('.counting-position-source > span')).toHaveCount(5)
        await expect(page.getByTestId('counting-permutation-ordered-slots').locator('li').last()).toHaveText('3番目？')
        await expect(page.getByTestId('standard-guide')).not.toContainText('5・4・3')
      }
      if (id.endsWith('derive-1-subset-total')) {
        await expect(page.getByTestId('counting-calculation').last()).toHaveAttribute('data-equation','2^□')
      }
      if (/choose-(all-seven|one-seven|zero-five)$/.test(id)) {
        await expect(page.getByTestId('counting-rule')).toHaveCount(0)
        await expect(current).not.toHaveAccessibleName(/\\|\$/)
      }
      if (id.endsWith('derive-1-adult-block')) {
        await expect(page.locator('.counting-sentence').filter({has:current})).toContainText('外の単位数')
        await expect(page.getByTestId('standard-guide')).not.toContainText('5!')
      }
      if (id.endsWith('exponent-zero') || id.endsWith('permutation-meaning') || id.endsWith('stop-length')) {
        const line = page.locator('p.counting-sentence').filter({has:current})
        await expect(line).toHaveCount(1)
        await expect(current).toHaveText('選択')
      }
      // A new formula can introduce a KaTeX font. Compare the same rendered
      // glyphs on either side of a wrong answer, after the reader has aligned them.
      await current.evaluate(async slot => {
        if (!slot.closest('[data-chain]')) return
        slot.getBoundingClientRect()
        await document.fonts.ready
        await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
      })
      const hit = (await current.boundingBox())!
      expect(hit.width,id).toBeGreaterThanOrEqual(44)
      expect(hit.height,id).toBeGreaterThanOrEqual(44)
      const axes = () => current.locator('xpath=ancestor::*[@data-chain][1]').locator('.typeset-relation').evaluateAll(items => items.map(x=>x.getBoundingClientRect().left))
      const initialAxes = await axes()
      await current.click()
      const wrong = key==='a'?'b':'a'
      await page.getByTestId('option-'+id+'-'+wrong).click()
      await expect(page.getByTestId('math-practice-hint-'+id)).toBeVisible()
      await expect(page.getByTestId('answer-'+id)).toHaveCount(0)
      expect(Math.abs((await current.boundingBox())!.x - hit.x), id).toBeLessThan(1.5)
      expect(await axes(),id).toEqual(initialAxes)
      if (id.endsWith('derive-1-factor-three')) {
        await expect(page.getByTestId('counting-rule')).toHaveCount(0)
        await expect(page.getByTestId('standard-guide')).not.toContainText('3420')
        await page.reload()
        await current.click()
      }
      await page.getByTestId('option-'+id+'-'+key).click()
      await expect(page.getByTestId('answer-'+id)).toBeVisible()
      if (deferred) await expect(page.getByTestId('counting-rule')).toBeVisible()
      if (id.endsWith('-028-derive-1-count-three')) {
        await expect(page.getByTestId('counting-rule').locator('.counting-equation').first()).toContainText('正の約数の個数')
        await expect(page.getByTestId('counting-rule').locator('.counting-equation .typeset-right .katex-html').first()).toHaveText('(a+1)(b+1)(c+1)')
      }
      if (keepPrompt) {
        const resolved = page.locator('.math-practice-reading-block').filter({has:page.getByTestId('answer-'+id)})
        const retained = resolved.locator('.counting-intent')
        await expect(retained).toBeVisible()
        expect(beforePrompt.trim().length).toBeGreaterThan(0)
        expect(await retained.innerText()).toBe(beforePrompt)
      }
      if (id.endsWith('derive-1-sum-one')) {
        await expect(page.locator('.counting-map .katex-html').last()).toHaveText('T+5T=T(1+5)')
      }
      if (id.endsWith('derive-1-permutation-five-three')) {
        await expect(page.getByTestId('counting-permutation-ordered-slots').locator('li').last()).toHaveText('3番目候補3個')
      }
      if (initialAxes.length && id.includes('-028-') && !id.endsWith('exponent-zero')) {
        const filledAxes = await page.getByTestId('answer-'+id).locator('.typeset-relation').evaluateAll(items=>items.map(x=>x.getBoundingClientRect().left))
        expect.soft(filledAxes,id+' axis after answer').toEqual(initialAxes)
      }
      if (/-(051-fixed-length-total|052-room-groups-total|061-fixed-subsets|062-rooms-allowed-empty|063-three-rooms-total)$/.test(id)) {
        const explanation = page.getByTestId('answer-'+id).locator('..').locator('p.reading-paragraph').last()
        await expect(explanation.locator('.katex-mathml msup').first()).toBeAttached()
        await expect(explanation.locator('.katex-html')).not.toHaveCount(0)
        if (id.endsWith('062-rooms-allowed-empty')) {
          await expect(explanation.locator('msup').first().locator(':scope > :last-child')).toHaveText('10')
        }
      }
      if (id.endsWith('-046-lex-rank')) {
        const rank = page.getByTestId('answer-'+id)
        await expect(rank).toContainText('は何番目か。')
        const value = rank.locator('.reading-inline-answer')
        await expect(value).toHaveCount(1)
        await expect(value).toHaveText('633番目')
        expect((await rank.innerText()).match(/633番目/g)).toHaveLength(1)
        expect(await rank.innerText()).not.toContain('番目番目')
      }
      if (id.endsWith('-028-count-three')) {
        await expect(page.getByTestId('answer-'+id).locator('.typeset-right .katex-html')).toHaveText(['4×2×3','24個'])
      }
      if (id.endsWith('-028-sum-three')) {
        await expect(page.getByTestId('answer-'+id).locator('.typeset-right .katex-html')).toHaveText(['15×4×57','3420'])
      }
      await expect(page.locator('.katex-error')).toHaveCount(0)
      const layout = await page.locator('article.counting-paper').evaluate(root => {
        const axes = new Map<string,number>()
        const issues: string[] = []
        for (const item of Array.from(root.querySelectorAll<HTMLElement>('[data-chain]'))) {
          const key = item.dataset.chain!
          for (const eq of Array.from(item.querySelectorAll('.typeset-relation'))) {
            const x = eq.getBoundingClientRect().left
            if (Math.abs((axes.get(key) ?? x) - x) > 1) issues.push(key+' axis '+axes.get(key)+'/'+x)
            axes.set(key,x)
          }
          for (const part of Array.from(item.querySelectorAll('.typeset-cell-content'))) {
            if (part.getBoundingClientRect().right > root.getBoundingClientRect().right + 1) issues.push(key+' overflow')
          }
        }
        return issues
      })
      expect.soft(layout, id).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth+1), id).toBe(true)
    }
    await expect(page.getByTestId('counting-rule')).toBeVisible()
    await expect(page.getByTestId('math-practice-complete')).toBeVisible()
    if (no<end) await page.getByTestId('math-practice-next-question').click()
  }
})
