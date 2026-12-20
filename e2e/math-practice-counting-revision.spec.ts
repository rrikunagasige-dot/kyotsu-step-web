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
      const startsWithLead = lang === "ja" && process.env.COUNTING_TEST_REVISION !== "4" ? [12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 35, 37, 39, 40, 42, 43, 44, 45, 46, 49, 51, 54, 55, 56, 57, 58, 59, 61, 62, 63, 65, 66, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 80, 81].includes(no) : [12,13,14,15,16,17,18,19,20,22,23,24,25,26,27,28,29,30,31,32,33,35,37,39,40,42,43,44,45,46,49,51,54,55,56,57,58,59,61,62,63,65,66,69,70,71,72,73,74,75,76,77,78,80,81].includes(no)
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
const leadKeys: Record<string, string> = {"12-two-count": "02", "12-common-step": "1011", "12-common-count": "102", "12-derive-1-union-count": "2", "13-eight-count": "002", "13-twelve-count": "21", "13-derive-1-non-eight-count": "0", "13-non-eight-count": "1", "13-common-step": "10010", "13-common-count": "12", "13-eight-only-count": "2", "13-union-region": "1", "13-derive-1-neither-count": "1", "13-common-region": "2", "13-derive-1-not-both-count": "0", "14-derive-1-union-count": "01", "14-union-count": "1", "14-derive-1-neither-count": "0", "14-neither-count": "0", "14-derive-1-a-only-count": "00", "15-derive-1-neither-count": "12", "15-neither-count": "0", "15-derive-1-a-only-count": "12", "15-a-only-count": "0", "15-derive-1-a-count": "1", "15-a-count": "2", "16-range-total": "20", "16-derive-1-multiples-eleven": "0", "16-multiples-eleven": "01", "16-common-step": "221", "16-derive-1-multiples-both": "2", "16-multiples-both": "2", "16-eleven-only": "0", "17-union-count": "20", "17-both-count": "1", "17-derive-1-math-only": "02", "17-math-only": "2", "18-derive-1-a-only-percent": "10", "18-derive-1-neither-percent": "2", "18-derive-2-neither-percent": "0", "18-neither-percent": "1", "18-derive-1-household-total": "1", "18-household-total": "21", "19-both-max": "1021", "19-derive-1-both-min": "01", "19-both-min": "2", "19-neither-expression": "21", "19-neither-max": "21", "19-neither-min": "1", "20-single-counts": "1", "20-pair-divisors": "01", "20-triple-count": "22", "20-triple-correction": "0", "20-union-total": "2", "20-derive-1-remaining-total": "2", "20-remaining-total": "2", "21-pair-sum-values": "1", "21-visit-count-total": "2", "21-city-counts": "0", "21-triple-equation": "1", "21-triple-people": "2", "22-prefix-aa": "002", "22-prefix-bb": "0", "23-stop-length": "2", "23-four-throws": "2", "23-five-throws": "21", "23-stop-total": "21", "24-two-total": "002", "24-remaining-sum": "00", "24-derive-1-three-total": "0", "24-three-total": "1", "25-derive-1-sum-five-six": "11", "25-sum-five-six": "1", "25-sum-multiples": "2", "25-sum-multiples-total": "02", "25-derive-1-sum-at-most": "01", "25-sum-at-most": "1", "25-derive-1-product-at-least": "20", "25-product-at-least": "0", "26-derive-1-route-repeat": "2", "26-route-repeat": "00", "26-derive-1-route-distinct": "1", "26-route-distinct": "0", "27-derive-1-book-pairs": "1", "27-book-pairs": "2", "27-derive-1-expand-terms": "0", "27-expand-terms": "2", "28-exponent-zero": "2", "28-derive-1-count-one": "2", "28-derive-2-count-one": "2", "28-count-one": "0", "28-derive-1-sum-one": "1", "28-sum-one": "20", "28-factor-two": "0", "28-derive-1-count-two": "0", "28-count-two": "1", "28-derive-1-sum-two": "1", "28-sum-two": "01", "28-derive-1-factor-three": "0", "28-factor-three": "1", "28-derive-1-count-three": "0", "28-count-three": "1222", "28-sum-three": "00", "29-odd-complement": "12", "29-derive-1-even-product": "1", "29-even-product": "0", "30-derive-1-distinct-rolls": "12", "30-distinct-rolls": "0", "30-repeat-complement": "2", "30-repeated-rolls": "0", "30-product-complement": "1", "30-derive-1-product-three": "2", "30-product-three": "1", "30-odd-sum-patterns": "2", "30-derive-1-odd-sum-total": "0", "30-odd-sum-total": "02", "31-next-edges": "22", "31-rolling-paths": "20", "31-derive-1-position-total": "00", "31-position-total": "00", "32-fruit-complement": "2", "32-fruit-total": "00", "33-loop-junction": "2", "33-loop-order": "0", "33-loop-total": "01", "34-derive-1-amount-one": "01302", "34-amount-one": "2", "34-fifty-exchange": "10", "34-derive-1-amount-two": "00", "34-amount-three": "010", "35-coin-equation": "0", "35-hundred-choices": "2", "35-derive-1-payment-combinations": "2", "35-payment-combinations": "20", "36-derive-1-permutation-five-three": "12", "36-permutation-one": "1", "36-derive-1-permutation-all": "1", "36-permutation-all": "2", "36-derive-1-factorial-five": "0", "36-derive-1-permutation-variable": "11", "36-permutation-variable": "1", "37-number-slots": "1", "37-number-order-total": "11", "37-derive-1-word-total": "02", "37-word-total": "2", "38-derive-1-role-total": "10", "38-derive-1-seat-total": "1", "38-seat-total": "1", "39-derive-1-driver-all": "00", "39-driver-restricted": "0", "39-derive-1-driver-restricted-total": "1", "40-leading-digit": "1", "40-derive-1-six-digit-total": "3", "40-six-digit-total": "0", "40-last-digit-five": "1", "40-derive-1-six-digit-multiples": "2202", "41-derive-1-three-digit-evens": "202", "41-multiple-three-groups": "00", "41-derive-1-three-digit-multiples": "2", "41-three-digit-multiples": "2", "42-threshold-prefix": "22", "42-derive-1-threshold-total": "12", "42-even-endings": "21", "42-derive-1-even-threshold-total": "2", "43-derive-1-adult-block": "1", "43-adult-block": "01", "43-derive-1-two-blocks-total": "10", "43-derive-1-children-at-ends": "0", "43-ends-total": "221", "43-child-gaps": "20", "43-nonadjacent-children": "01", "44-alternate-start": "2", "44-alternate-total": "11", "45-consonant-complement": "0", "45-derive-1-consonant-ends-total": "022", "45-two-between-span": "2", "45-derive-1-two-between-total": "000", "46-first-letter-block": "1", "46-second-letter-block": "0", "46-third-letter-block": "21", "46-lex-row": "1", "46-lex-before": "130212", "46-derive-1-lex-rank": "0", "47-derive-1-hexagon-total": "0", "47-hexagon-total": "2", "48-circle-total": "01", "49-repeat-digit": "0", "49-repeat-digit-total": "11", "50-derive-1-hands-total": "0", "50-hands-total": "0", "51-derive-1-fixed-length-total": "11", "51-length-combine": "1", "51-derive-1-variable-length-total": "2", "52-derive-1-room-groups-total": "11", "53-derive-1-subset-total": "12", "54-neighbor-block": "2", "54-derive-1-neighbor-total": "21", "54-opposite-place": "11", "54-derive-1-opposite-total": "1", "55-child-block-count": "00", "55-derive-1-child-block-total": "0", "55-adult-circle-gaps": "12", "55-derive-1-alternating-circle-total": "02", "56-choose-ordered-line": "20", "56-choose-circle-total": "1", "57-rotate-necklace": "2", "57-necklace-reversal": "2", "57-derive-1-necklace-total": "0", "58-cube-opposite-choice": "12", "58-cube-side-orbit": "20", "58-cube-total": "0", "59-prism-ordered-bases": "0", "59-prism-flip-coupling": "22", "59-derive-1-prism-total": "1", "60-derive-1-three-digit-repeat": "1", "60-three-digit-repeat": "2", "60-derive-1-up-to-three": "12", "60-up-to-three": "1", "60-threshold-three": "2", "60-threshold-tens": "220", "60-derive-1-under-123": "2", "61-derive-1-all-subsets": "00", "61-derive-1-fixed-elements": "1", "61-fixed-elements": "1", "61-fixed-subsets": "2", "62-derive-1-rooms-allowed-empty": "01", "62-named-empty-cases": "1", "62-named-groups-total": "1", "62-derive-1-unnamed-groups-total": "22", "63-derive-1-three-rooms-total": "311", "63-derive-1-exactly-one-empty": "0211", "63-exactly-two-empty": "0", "63-named-three-total": "2", "64-derive-1-choose-six-three": "2", "64-choose-six-three": "0", "64-choose-all-seven": "2", "64-choose-one-seven": "0", "64-choose-zero-five": "00", "64-choose-complement": "0", "64-choose-large-value": "10", "64-derive-1-choose-symbolic": "1", "64-choose-symbolic": "2", "65-derive-1-postcards-total": "22", "65-postcards-total": "2", "65-heads-total": "120", "66-derive-1-heptagon-triangles": "11", "66-heptagon-triangles": "1", "66-derive-1-heptagon-quadrilaterals": "12", "66-heptagon-quadrilaterals": "2", "66-derive-1-diagonal-total": "0", "66-diagonal-total": "2", "67-parallelogram-total": "0112", "68-derive-1-multiset-seven-total": "012", "68-multiset-seven-total": "0", "68-derive-1-kumamoto-total": "21", "68-kumamoto-total": "0", "69-derive-1-all-four-total": "2", "69-all-four-total": "1", "69-derive-1-two-of-each-total": "20", "69-two-of-each-total": "0", "69-derive-1-at-least-one-total": "2", "69-at-least-one-total": "13", "69-both-fixed-count": "2", "69-both-fixed-total": "11", "69-one-in-one-out": "2", "69-one-in-one-out-total": "0", "70-one-edge-third": "22", "70-one-edge-total": "2", "70-shared-edge-types": "2", "70-two-shared-edges": "0", "70-no-shared-edges": "02", "71-derive-1-odd-only": "2", "71-odd-only": "1", "71-derive-1-mixed-total": "2", "71-mixed-total": "1", "71-odd-sum-types": "2", "71-derive-1-odd-sum-total": "3", "71-odd-sum-total": "100", "72-derive-1-unequal-two-groups": "00", "72-unequal-two-groups": "0", "72-derive-1-unequal-three-groups": "12", "72-unequal-three-groups": "10", "72-derive-1-named-six-six": "11", "72-named-six-six": "1", "72-derive-1-unnamed-six-six": "0", "72-unnamed-six-six": "1", "72-eight-two-two-swap": "0", "72-derive-1-eight-two-two-total": "0", "72-eight-two-two-total": "0", "72-derive-1-four-triples-labels": "021", "72-four-triples-total": "2", "73-direction-count": "02", "73-derive-1-all-paths": "2", "73-all-paths": "1", "73-via-r-unit": "1", "73-derive-1-via-r-total": "2", "73-via-r-total": "0", "73-derive-1-via-both-total": "2", "73-via-both-total": "02", "73-forbidden-edge-unit": "0", "73-derive-1-avoid-edge-total": "0", "73-avoid-edge-total": "132", "74-even-positions": "0", "74-derive-1-even-positions-total": "22", "74-even-positions-total": "1", "74-relative-slots": "2", "74-derive-1-relative-order-total": "1", "74-relative-order-total": "1", "75-strict-order": "1", "75-derive-1-strict-total": "2", "75-strict-total": "0", "75-equality-case": "2", "75-derive-1-weak-total": "1", "75-weak-total": "02", "76-three-e-sets": "0", "76-derive-1-three-e-orders": "00", "76-three-e-orders": "0", "76-two-e-sets": "00", "76-derive-1-two-e-orders": "0", "76-two-e-orders": "0", "76-derive-1-distinct-sets": "1", "76-distinct-sets": "1", "76-distinct-orders": "1", "76-all-letter-sets": "22", "76-derive-1-all-letter-orders": "0", "77-oriented-necklaces": "02", "77-derive-1-paired-necklaces": "222", "77-all-necklaces": "21", "77-red-gaps": "0", "77-gap-oriented": "1", "77-center-gap": "20", "77-gap-symmetric": "2", "77-gap-necklace-total": "0", "78-apple-separators": "00", "78-apple-empty-total": "02", "78-derive-1-apple-remaining": "2", "78-apple-positive-total": "02", "79-vote-model": "2", "79-vote-total": "2031", "80-nonnegative-model": "22", "80-derive-1-nonnegative-solutions": "1", "80-nonnegative-solutions": "2", "80-derive-1-positive-transform": "00", "80-positive-solutions": "11", "81-strict-order-unique": "2", "81-strict-die-total": "0", "81-die-separators": "20", "81-weak-die-total": "00"}
const oneHint = new Set(["13-eight-count/1", "13-twelve-count/0", "13-twelve-count/1", "13-common-step/0", "13-common-step/1", "13-common-step/3", "13-common-region/0", "13-derive-1-not-both-count/0", "14-derive-1-union-count/1", "14-derive-1-neither-count/0", "15-derive-1-neither-count/0", "15-derive-1-a-only-count/1", "16-range-total/0", "16-multiples-eleven/1", "16-multiples-both/0", "17-both-count/0", "17-derive-1-math-only/1", "21-triple-people/0", "23-stop-length/0", "24-derive-1-three-total/0", "25-derive-1-sum-five-six/0", "25-derive-1-sum-at-most/1", "26-derive-1-route-repeat/0", "26-derive-1-route-distinct/0", "30-derive-1-distinct-rolls/0", "30-derive-1-odd-sum-total/0", "30-odd-sum-total/0", "31-rolling-paths/0", "34-derive-1-amount-one/1", "35-payment-combinations/0", "36-permutation-variable/0", "37-number-order-total/0", "37-derive-1-word-total/1", "40-last-digit-five/0", "40-derive-1-six-digit-multiples/2", "41-derive-1-three-digit-evens/1", "41-derive-1-three-digit-multiples/0", "42-threshold-prefix/0", "43-adult-block/0", "43-adult-block/1", "45-derive-1-two-between-total/1", "45-derive-1-two-between-total/2", "46-second-letter-block/0", "46-third-letter-block/1", "46-lex-before/2", "46-lex-before/3", "46-lex-before/4", "49-repeat-digit/0", "53-derive-1-subset-total/1", "54-derive-1-neighbor-total/1", "55-child-block-count/1", "55-derive-1-child-block-total/0", "57-rotate-necklace/0", "57-necklace-reversal/0", "58-cube-side-orbit/0", "60-threshold-tens/0", "60-threshold-tens/1", "61-derive-1-fixed-elements/0", "62-derive-1-rooms-allowed-empty/1", "62-derive-1-unnamed-groups-total/1", "63-derive-1-exactly-one-empty/0", "63-derive-1-exactly-one-empty/1", "63-derive-1-exactly-one-empty/2", "63-derive-1-exactly-one-empty/3", "64-choose-large-value/0", "66-derive-1-heptagon-quadrilaterals/1", "67-parallelogram-total/0", "67-parallelogram-total/1", "67-parallelogram-total/2", "67-parallelogram-total/3", "68-derive-1-multiset-seven-total/1", "68-derive-1-multiset-seven-total/2", "69-derive-1-at-least-one-total/0", "70-one-edge-third/0", "70-one-edge-third/1", "71-derive-1-odd-only/0", "71-odd-sum-total/2", "72-unequal-three-groups/0", "72-named-six-six/0", "72-eight-two-two-total/0", "73-direction-count/1", "73-via-both-total/0", "73-via-both-total/1", "77-derive-1-paired-necklaces/0", "77-derive-1-paired-necklaces/2", "77-all-necklaces/0", "77-center-gap/0", "77-center-gap/1", "79-vote-model/0", "79-vote-total/3", "81-strict-die-total/0", "R1-derive-1-answer/0"])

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

// Retain the revision 4 release assertions for replays against the archived build.
if (process.env.COUNTING_TEST_REVISION === '4') {
for (const width of [320,390,430,1440]) for (const [topic,start,end] of topics.slice(0,7)) test('solve all steps ' + topic + ' at ' + width, async ({page}) => {
  test.setTimeout(780000)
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
        const guide = await lead.getAttribute('data-for') ?? ''
        const expected = leadKeys[guide]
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
          if (oneHint.has(guide + '/' + i)) expect((await hint.innerText()).trim()).toBe(initial)
          else expect((await hint.innerText()).trim().length).toBeGreaterThan(initial.length)
          if (guide === '28-count-three' && i <= 2) {
            await expect(page.locator('.counting-map .katex-html')).not.toHaveText(['a=3、b=1、c=2'])
            expect(await page.locator('.counting-map .katex-html').allTextContents()).not.toContain('a=3、b=1、c=2')
          }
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
      if (id.endsWith('036-permutation-variable')) await expect(current).toHaveAccessibleName('先頭の札を決めたまま、残りの2枠を埋める方法は何通りですか。')

      if (/^math-a-counting-028-(count|sum)-(one|two|three)$/.test(id)) {
        const block = page.locator('.math-practice-reading-block').filter({has:current})
        const three = id.endsWith('-three')
        const expected = id.includes('-sum-')
          ? '正の約数の総和＝(1＋p＋…＋pᵃ)(1＋q＋…＋qᵇ)' + (three ? '(1＋r＋…＋rᶜ)' : '')
          : '正の約数の個数＝(a＋1)(b＋1)' + (three ? '(c＋1)' : '')
        await expect(block.locator('.counting-equation[data-equation="' + expected + '"]')).toBeVisible()
      }
      if (id.endsWith('derive-1-count-three')) {
        await expect(page.getByTestId('counting-rule')).toHaveCount(0)
        const block = page.locator('.math-practice-reading-block').filter({has:current})
        await expect(block.locator('.counting-equation')).toHaveCount(0)
        await expect(block.locator('.counting-sentence')).toContainText('指数')
        await expect(block).not.toContainText('a＋1')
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
        const text = await page.locator('.counting-sentence').filter({has:current}).evaluate(element => {
          const copy = element.cloneNode(true) as HTMLElement
          copy.querySelectorAll('.katex-mathml, annotation, style').forEach(node => node.remove())
          return copy.textContent?.replace(/\s/g, '')
        })
        expect(text).toBe('大人5人の列を1枚の札で表します。この札と子どもを合わせた数は、式で表すと選択です。')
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
      if (deferred) {
        if (no === 29 || no === 40 || no === 75) await expect(page.getByTestId('counting-rule')).toHaveCount(0)
        else await expect(page.getByTestId('counting-rule')).toBeVisible()
      }
      if (id.endsWith('-029-even-product') || id.endsWith('-040-six-digit-total')) {
        await expect(page.getByTestId('counting-rule')).toBeVisible()
      }
      if (id.endsWith('-028-derive-1-count-three')) {
        await expect(page.getByTestId('counting-rule')).toHaveCount(0)
        await expect(page.getByTestId('counting-lead')).toHaveAttribute('data-for','28-count-three')
      }
      if (id.endsWith('-075-strict-total')) await expect(page.getByTestId('counting-rule')).toBeVisible()
      if (id.endsWith('-028-count-three')) {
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
        await expect(page.getByTestId('counting-lead')).toHaveAttribute('data-for','28-sum-one')
        await expect(page.locator('.counting-map .katex-html').last()).toHaveText('T=1+2+4+8')
      }
      if (id.endsWith('-028-sum-one')) {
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
      if (id.endsWith('-075-strict-total')) await expect(page.getByTestId('counting-rule')).toBeVisible()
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
} else {
  // Fixed expected routes from the approved revision, independent of runtime data.
  const routes: Record<string, string> = {
    "12-two-count": "0022",
    "12-nine-count": "1",
    "12-common-step": "11011",
    "12-common-count": "102",
    "12-derive-1-union-count": "022",
    "13-eight-count": "0022",
    "13-twelve-count": "210",
    "13-derive-1-non-eight-count": "02",
    "13-non-eight-count": "1",
    "13-common-step": "10010",
    "13-common-count": "12",
    "13-eight-only-count": "22",
    "13-union-region": "1",
    "13-derive-1-neither-count": "012",
    "13-common-region": "2",
    "13-derive-1-not-both-count": "20",
    "14-derive-1-union-count": "010",
    "14-union-count": "1",
    "14-derive-1-neither-count": "01",
    "14-neither-count": "0",
    "14-derive-1-a-only-count": "002",
    "15-derive-1-neither-count": "122",
    "15-neither-count": "0",
    "15-derive-1-a-only-count": "120",
    "15-a-only-count": "0",
    "15-derive-1-a-count": "11",
    "15-a-count": "2",
    "16-range-total": "200",
    "16-derive-1-multiples-eleven": "0",
    "16-multiples-eleven": "01",
    "16-non-eleven": "1",
    "16-common-step": "221",
    "16-derive-1-multiples-both": "2",
    "16-multiples-both": "2",
    "16-eleven-only": "00",
    "17-union-count": "200",
    "17-both-count": "12",
    "17-derive-1-math-only": "021",
    "17-math-only": "2",
    "18-derive-1-a-only-percent": "1002",
    "18-derive-1-neither-percent": "2",
    "18-derive-2-neither-percent": "0",
    "18-neither-percent": "21",
    "18-derive-1-household-total": "1",
    "18-household-total": "210",
    "19-both-max": "120",
    "19-derive-1-both-min": "021200120",
    "19-both-min": "21",
    "19-neither-expression": "2021",
    "19-neither-max": "12",
    "19-neither-min": "2",
    "20-single-counts": "1",
    "20-pair-divisors": "01",
    "20-triple-count": "122",
    "20-triple-correction": "0",
    "20-derive-1-union-total": "0",
    "20-union-total": "2",
    "20-derive-1-remaining-total": "02",
    "20-remaining-total": "22",
    "21-pair-sum-values": "01",
    "21-visit-count-total": "2",
    "21-city-counts": "00",
    "21-triple-equation": "212",
    "21-triple-people": "2",
    "22-prefix-aa": "0002",
    "22-prefix-bb": "0",
    "23-stop-length": "0",
    "23-four-throws": "2",
    "23-five-throws": "211",
    "23-stop-total": "21",
    "24-two-total": "000",
    "24-remaining-sum": "00",
    "24-derive-1-three-total": "22",
    "24-three-total": "1",
    "25-derive-1-sum-five-six": "12",
    "25-sum-five-six": "0",
    "25-sum-multiples": "2",
    "25-sum-multiples-total": "212",
    "25-derive-1-sum-at-most": "01",
    "25-sum-at-most": "0",
    "25-derive-1-product-at-least": "202",
    "25-product-at-least": "10",
    "26-derive-1-route-repeat": "2",
    "26-route-repeat": "00",
    "26-derive-1-route-distinct": "1",
    "26-route-distinct": "2",
    "27-derive-1-book-pairs": "1",
    "27-book-pairs": "1",
    "27-derive-1-expand-terms": "00",
    "27-expand-terms": "20",
    "28-exponent-zero": "2",
    "28-derive-1-count-one": "2",
    "28-derive-2-count-one": "2",
    "28-count-one": "00",
    "28-derive-1-sum-one": "1",
    "28-sum-one": "220",
    "28-factor-two": "0",
    "28-derive-1-count-two": "0",
    "28-count-two": "1",
    "28-derive-1-sum-two": "1",
    "28-sum-two": "011",
    "28-derive-1-factor-three": "0",
    "28-factor-three": "1",
    "28-derive-1-count-three": "00",
    "28-count-three": "1121",
    "28-sum-three": "020",
    "29-odd-complement": "122",
    "29-derive-1-even-product": "12",
    "29-even-product": "0",
    "30-derive-1-distinct-rolls": "12",
    "30-distinct-rolls": "0",
    "30-repeat-complement": "2",
    "30-derive-1-repeated-rolls": "1",
    "30-repeated-rolls": "1",
    "30-product-complement": "1",
    "30-derive-1-product-three": "2",
    "30-product-three": "01",
    "30-odd-sum-patterns": "2",
    "30-derive-1-odd-sum-total": "02",
    "30-odd-sum-total": "01",
    "31-next-edges": "22",
    "31-rolling-paths": "22",
    "31-derive-1-position-total": "00",
    "31-position-total": "012",
    "32-fruit-complement": "2",
    "32-fruit-total": "000",
    "33-loop-junction": "2",
    "33-loop-order": "0",
    "33-loop-total": "021",
    "34-derive-1-amount-one": "021302",
    "34-amount-one": "1",
    "34-fifty-exchange": "100",
    "34-derive-1-amount-two": "000",
    "34-amount-three": "022",
    "35-coin-equation": "0",
    "35-hundred-choices": "2",
    "35-derive-1-payment-combinations": "0",
    "35-payment-combinations": "200",
    "36-derive-1-permutation-five-three": "121",
    "36-permutation-one": "12",
    "36-derive-1-permutation-all": "2",
    "36-permutation-all": "21",
    "36-derive-1-factorial-five": "1",
    "36-derive-1-permutation-variable": "11",
    "36-permutation-variable": "1",
    "37-number-slots": "1",
    "37-number-order-total": "100",
    "37-derive-1-word-total": "02",
    "37-word-total": "0",
    "38-derive-1-role-total": "12",
    "38-derive-1-seat-total": "1",
    "38-seat-total": "10",
    "39-derive-1-driver-all": "00",
    "39-driver-all": "0",
    "39-driver-restricted": "0",
    "39-derive-1-driver-restricted-total": "1",
    "40-leading-digit": "1",
    "40-derive-1-six-digit-total": "3",
    "40-six-digit-total": "1",
    "40-last-digit-five": "1",
    "40-derive-1-six-digit-multiples": "22020",
    "41-derive-1-three-digit-evens": "202",
    "41-three-digit-evens": "1",
    "41-multiple-three-groups": "2001",
    "41-derive-1-three-digit-multiples": "2",
    "41-three-digit-multiples": "2",
    "42-threshold-prefix": "22",
    "42-derive-1-threshold-total": "12",
    "42-threshold-total": "0",
    "42-even-endings": "21",
    "42-derive-1-even-threshold-total": "2",
    "42-even-threshold-total": "0",
    "43-derive-1-adult-block": "1",
    "43-adult-block": "012",
    "43-adult-block-total": "2",
    "43-derive-1-two-blocks-total": "12",
    "43-two-blocks-total": "2",
    "43-derive-1-children-at-ends": "0",
    "43-ends-total": "2210",
    "43-child-gaps": "200",
    "43-nonadjacent-children": "010",
    "44-alternate-start": "2",
    "44-alternate-total": "111",
    "45-consonant-complement": "0",
    "45-derive-1-consonant-ends-total": "022",
    "45-consonant-ends-total": "12",
    "45-two-between-span": "2",
    "45-derive-1-two-between-total": "0000",
    "45-two-between-total": "1",
    "46-first-letter-block": "1",
    "46-second-letter-block": "0",
    "46-third-letter-block": "220",
    "46-lex-row": "1",
    "46-lex-before": "13102120",
    "46-derive-1-lex-rank": "0",
    "47-derive-1-hexagon-total": "0",
    "47-hexagon-total": "01",
    "48-circle-total": "01",
    "49-repeat-digit": "0",
    "49-repeat-digit-total": "12",
    "50-derive-1-hands-total": "0",
    "50-hands-total": "0",
    "51-derive-1-fixed-length-total": "12",
    "51-length-combine": "1",
    "51-derive-1-variable-length-total": "0",
    "52-derive-1-room-groups-total": "111",
    "53-derive-1-subset-total": "122",
    "54-neighbor-block": "2",
    "54-derive-1-neighbor-total": "22",
    "54-opposite-place": "12",
    "54-derive-1-opposite-total": "1",
    "55-child-block-count": "00",
    "55-derive-1-child-block-total": "2",
    "55-adult-circle-gaps": "12",
    "55-derive-1-alternating-circle-total": "22",
    "56-choose-ordered-line": "22",
    "56-choose-circle-total": "1",
    "57-rotate-necklace": "1",
    "57-necklace-reversal": "2",
    "57-derive-1-necklace-total": "0",
    "58-cube-opposite-choice": "12",
    "58-cube-side-orbit": "22",
    "58-cube-total": "0",
    "59-prism-ordered-bases": "0",
    "59-prism-flip-coupling": "21",
    "59-derive-1-prism-total": "11",
    "60-derive-1-three-digit-repeat": "1",
    "60-three-digit-repeat": "2",
    "60-derive-1-up-to-three": "12",
    "60-up-to-three": "0",
    "60-threshold-three": "2",
    "60-threshold-tens": "220",
    "60-derive-1-under-123": "0",
    "61-derive-1-all-subsets": "002",
    "61-derive-1-fixed-elements": "1",
    "61-fixed-elements": "1",
    "61-fixed-subsets": "0",
    "62-derive-1-rooms-allowed-empty": "02",
    "62-named-empty-cases": "1",
    "62-named-groups-total": "0",
    "62-derive-1-unnamed-groups-total": "22",
    "62-unnamed-groups-total": "2",
    "63-derive-1-three-rooms-total": "311",
    "63-derive-1-exactly-one-empty": "0211",
    "63-exactly-one-empty": "2",
    "63-exactly-two-empty": "0",
    "63-named-three-total": "0",
    "64-derive-1-choose-six-three": "1",
    "64-choose-six-three": "0",
    "64-choose-all-seven": "20",
    "64-choose-one-seven": "00",
    "64-choose-zero-five": "00",
    "64-choose-complement": "2",
    "64-choose-large-value": "10",
    "64-derive-1-choose-symbolic": "1",
    "64-choose-symbolic": "1",
    "65-derive-1-postcards-total": "22",
    "65-postcards-total": "2",
    "65-heads-total": "110",
    "66-derive-1-heptagon-triangles": "01",
    "66-heptagon-triangles": "0",
    "66-derive-1-heptagon-quadrilaterals": "10",
    "66-heptagon-quadrilaterals": "2",
    "66-derive-1-diagonal-total": "0",
    "66-diagonal-total": "1",
    "67-parallelogram-total": "0112",
    "68-derive-1-multiset-seven-total": "010",
    "68-multiset-seven-total": "0",
    "68-derive-1-kumamoto-total": "21",
    "68-kumamoto-total": "0",
    "69-derive-1-all-four-total": "2",
    "69-all-four-total": "0",
    "69-derive-1-two-of-each-total": "20",
    "69-two-of-each-total": "1",
    "69-derive-1-at-least-one-total": "2",
    "69-at-least-one-total": "23",
    "69-both-fixed-count": "2",
    "69-both-fixed-total": "01",
    "69-one-in-one-out": "2",
    "69-one-in-one-out-total": "1",
    "70-one-edge-third": "22",
    "70-one-edge-total": "22",
    "70-shared-edge-types": "2",
    "70-two-shared-edges": "0",
    "70-no-shared-edges": "20",
    "71-derive-1-odd-only": "2",
    "71-odd-only": "2",
    "71-derive-1-mixed-total": "2",
    "71-mixed-total": "12",
    "71-odd-sum-types": "2",
    "71-derive-1-odd-sum-total": "3",
    "71-odd-sum-total": "100",
    "72-derive-1-unequal-two-groups": "00",
    "72-unequal-two-groups": "1",
    "72-derive-1-unequal-three-groups": "112",
    "72-unequal-three-groups": "10",
    "72-derive-1-named-six-six": "11",
    "72-named-six-six": "1",
    "72-derive-1-unnamed-six-six": "0",
    "72-unnamed-six-six": "2",
    "72-eight-two-two-swap": "02",
    "72-derive-1-eight-two-two-total": "0",
    "72-eight-two-two-total": "0",
    "72-derive-1-four-triples-labels": "02111",
    "72-four-triples-total": "2",
    "73-direction-count": "02",
    "73-derive-1-all-paths": "2",
    "73-all-paths": "1",
    "73-via-r-unit": "1",
    "73-derive-1-via-r-total": "2",
    "73-via-r-total": "1",
    "73-derive-1-via-both-total": "22",
    "73-via-both-total": "01",
    "73-forbidden-edge-unit": "0",
    "73-derive-1-avoid-edge-total": "0",
    "73-avoid-edge-total": "0130",
    "74-even-positions": "0",
    "74-derive-1-even-positions-total": "22",
    "74-even-positions-total": "2",
    "74-relative-slots": "2",
    "74-derive-1-relative-order-total": "1",
    "74-relative-order-total": "01",
    "75-strict-order": "1",
    "75-derive-1-strict-total": "2",
    "75-strict-total": "1",
    "75-equality-case": "2",
    "75-derive-1-weak-total": "1",
    "75-weak-total": "02",
    "76-three-e-sets": "02",
    "76-derive-1-three-e-orders": "00",
    "76-three-e-orders": "2",
    "76-two-e-sets": "000",
    "76-derive-1-two-e-orders": "0",
    "76-two-e-orders": "2",
    "76-derive-1-distinct-sets": "1",
    "76-distinct-sets": "1",
    "76-distinct-orders": "1",
    "76-all-letter-sets": "21",
    "76-derive-1-all-letter-orders": "0",
    "77-oriented-necklaces": "02",
    "77-derive-1-paired-necklaces": "222",
    "77-paired-necklaces": "1",
    "77-all-necklaces": "22",
    "77-red-gaps": "0",
    "77-gap-oriented": "1",
    "77-center-gap": "20",
    "77-gap-symmetric": "1",
    "77-gap-necklace-total": "1",
    "78-apple-separators": "00",
    "78-apple-empty-total": "02",
    "78-derive-1-apple-remaining": "2",
    "78-apple-positive-total": "01",
    "79-vote-model": "1",
    "79-vote-total": "2030",
    "80-nonnegative-model": "22",
    "80-derive-1-nonnegative-solutions": "1",
    "80-nonnegative-solutions": "00",
    "80-derive-1-positive-transform": "02",
    "80-positive-solutions": "11",
    "81-strict-order-unique": "2",
    "81-strict-die-total": "1",
    "81-die-separators": "20",
    "81-weak-die-total": "02",
    "R1-derive-1-answer": "0",
    "R1-answer": "21",
    "R2-derive-1-answer": "10",
    "R2-answer": "2",
    "R3-derive-1-answer": "1",
    "R3-answer": "010",
    "R4-derive-1-answer": "21",
    "R4-answer": "21",
    "R5-derive-1-answer": "10",
    "R5-answer": "22",
    "R6-derive-1-answer": "1",
    "R6-answer": "0221",
    "R7-derive-1-answer": "1",
    "R7-answer": "111"
}
  const choices = { ...keys, 19: 'bbaaab' } as Record<number,string>
  for (const width of [320,390,430,1440]) for (const [topic,start,end] of topics.slice(0,7)) test('solve all steps ' + topic + ' at ' + width, async ({page}) => {
    test.setTimeout(780000)
    await page.setViewportSize({width,height:844})
    await page.goto(appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-' + topic))
    const by = (id:string) => page.getByTestId(id)
    for (let no=start;no<=end;no++) {
      await expect(by('math-topic-question-nav').locator('[aria-expanded]')).toHaveText(new RegExp('^'+no+' '))
      await expect(page.locator('article.counting-workbook')).toBeVisible()
      for (const key of choices[no]) {
        if (await by('counting-next-subproblem').count()) await by('counting-next-subproblem').press('Enter')
        const take = page.locator('[data-testid^="blank-math-a-counting-"]').first()
        const leads = by('counting-lead')
        const guide = await leads.count() ? await leads.getAttribute('data-for') : null
        if (guide) {
          for (const digit of routes[guide]) {
            await expect(take).toHaveCount(0)
            await expect(by('counting-rule')).toHaveCount(0)
            await by('lead-toggle').press('Enter')
            const count = await leads.locator('[data-testid^="lead-choice-"]').count()
            await by('lead-choice-'+((Number(digit)+1)%count)).press('Enter')
            await expect(by('lead-first-hint')).toBeVisible()
            await by('lead-choice-'+digit).press('Enter')
          }
        }
        await expect(take).toBeVisible()
        const id = (await take.getAttribute('data-testid'))!.slice(6)
        const code = id.replace(/^math-a-counting-0/,'')
        expect(guide).toBe(routes[code] ? code : null)
        if (!(await by('option-'+id+'-'+key).count())) await take.press('Enter')
        const wrong = key === 'a' ? 'b' : 'a'
        await by('option-'+id+'-'+wrong).press('Enter')
        await expect(by('answer-'+id)).toHaveCount(0)
        await by('option-'+id+'-'+key).press('Enter')
        await expect(by('answer-'+id)).toBeVisible()
        await expect(page.locator('.katex-error')).toHaveCount(0)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1),id).toBe(true)
      }
      await expect(by('counting-model')).toBeVisible()
      await expect(by('math-practice-complete')).toBeVisible()
      if (no<end) await by('math-practice-next-question').click()
    }
  })
}
