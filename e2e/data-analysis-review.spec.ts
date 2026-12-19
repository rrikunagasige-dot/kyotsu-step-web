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
  for (const [i,code] of ['345','342','A35.3'].entries()) {
    test('write first '+code+' '+width, async ({page}) => {
      await page.setViewportSize({...size,height:width===1440?1100:code==='A35.3'?1350:1010})
      await page.goto(route(code)+'?paper=1'+(code==='A35.3'?'&replot=1':''))
      await expect(page.locator('.da-blank')).toHaveAttribute('data-stage','0')
      const box = page.locator('.da-source')
      await expect(box.locator('.listItem,[data-fig="342"],.da-model')).toHaveCount(0)
      const target = code==='345'?box.locator('[data-fig="345"]'):code==='342'?box.locator('table').first():box.locator('.da-ten').first()
      if(code==='A35.3')await expect(box.locator('.da-ten circle')).toHaveCount(10)
      if(code==='342')await expect(box.locator('img')).toHaveCount(0)
      if(code==='345')await expect(target.locator('img')).toHaveAttribute('src',/345\.png$/)
      await capture(page,target,'確認'+'①②③'[i], 'fig-'+code+'-'+width)
    })
  }
  if (revised) for(const [i,[code,at,bad]]of ([['342',5,'5だけ'],['344',2,'例外なく短くなる'],['B39',5,'少なくとも一つある']] as const).entries()){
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
          await capture(page,retry,'確認'+'①②③'[i],'hint-'+code+'-'+width)
        }
      }
    })
  }
}
