import { test, expect, type Locator, type Page } from '@playwright/test'
import { existsSync } from 'node:fs'
import chapter from '../src/data/mathPractice/dataAnalysis/chapter.json' with { type: 'json' }
import { appRoute } from './helpers'

test.skip(process.env.DA_SCREEN_REVIEW !== '1', 'Only for the chapter review branch')
const revised = existsSync('src/data/mathPractice/dataAnalysis/beforeP060.json')
const route = (code: string) => appRoute('/learning/data-analysis/' + code)

async function capture(page: Page, target: Locator, title: string, file: string) {
  await expect(target).toBeVisible()
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(Array.from(document.images, i => i.decode()))
  })
  // Review marker only. The app source and the stored answer stay untouched.
  await target.evaluate((el, label) => {
    const marker = document.createElement('div')
    marker.textContent = label
    marker.style.cssText = 'display:table;padding:3px 9px;background:#583591;color:#fff;font:700 15px/1.5 sans-serif;border-radius:4px;margin:6px 0'
    el.before(marker)
    ;(el as HTMLElement).style.outline = '2px solid #583591'
  }, title)
  await page.waitForTimeout(350)
  if(file.startsWith('fig-')){
    if(file.startsWith('fig-342-'))await page.locator('.da-source table').evaluateAll(tables=>tables.forEach(t=>{(t as HTMLElement).style.outline='2px solid #583591'}))
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
  }else{
    await target.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}))
  }
  await expect(target).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.screenshot({path:'da-review/'+file+'.png',animations:'disabled'})
}

for (const width of [320,390,430,1440]) {
  const size = {width,height:width===1440 ? 1050 : 940}
  test('restore each A35 draft '+width,async({page})=>{
    await page.setViewportSize({...size,height:1300})
    await page.goto(route('A35.3')+'?paper=1')
    const field=page.locator('#da-words')
    const switchTo=async(plot:boolean)=>{
      await page.locator('.da-pick').click()
      await page.locator('.da-index input').fill('A35.3')
      await page.locator(plot?'.da-replot-entry':'[data-question="A35.3"]').click()
      await expect(page.locator(plot?'.da-ten':'.da-source [data-fig="A35"]')).toBeVisible()
      await expect(page.locator('.da-source .listItem')).toHaveCount(0)
    }
    const first='原図のメモ　訂正前の点を確かめる。'
    const second='再作図のメモ　点の動きに注目する。'
    await field.fill(first)
    await switchTo(true)
    await expect(field).toHaveValue('')
    await expect(page.locator('.da-ten circle')).toHaveCount(10)
    await capture(page,page.locator('.da-source .da-ten').first(),'確認①　再作図の初回','switch-empty-'+width)
    await field.fill(second)
    await switchTo(false)
    await expect(field).toHaveValue(first)
    await capture(page,field,'確認②　原図の下書き','switch-main-'+width)
    await switchTo(true)
    await expect(field).toHaveValue(second)
    await field.focus()
    await field.evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(el.value.length,el.value.length))
    await field.press('1')
    await page.reload()
    await expect(field).toHaveValue(second+'1')
    await expect(page.locator('.da-source .listItem')).toHaveCount(0)
    await capture(page,field,'確認③　再作図を再読込','switch-plot-'+width)
    await switchTo(false)
    await expect(field).toHaveValue(first)
  })
  if (revised) for(const [i,[code,at,bad]]of ([['318.2',3,'167'],['342',1,'（英単語，漢字）'],['352',5,'16'],['A35.1',3,'154']] as const).entries()){
    test('specific retry '+code+' '+width,async({page})=>{
      await page.setViewportSize(size)
      await page.goto(route(code))
      const q=chapter.questions.find(x=>x.id===code)!
      for(const [j,n]of q.nodes.slice(0,at).entries()){
        await expect(page.locator('.da-work')).toHaveAttribute('data-node',n.id)
        await page.locator('.da-work [data-slot]').click()
        expect(n.kind).not.toBe('multi')
        const k=n.options.findIndex(o=>o.value===(j===at-1?bad:n.correct))
        expect(k).toBeGreaterThanOrEqual(0)
        await page.locator('[data-choice="'+k+'"]').click()
        if(j===at-1){
          const retry=page.locator('.retry')
          await expect(retry).toContainText(n.options[k].ifWrong)
          await capture(page,retry,'確認'+'①②③④'[i],'hint-'+code+'-'+width)
        }
      }
    })
  }
}
