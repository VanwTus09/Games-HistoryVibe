import {chromium} from 'playwright-core'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createPreview} from '../server/serve.mjs'

let server, browser
try {
  let base=process.env.SITE_URL
  if (!base) {
    server=createPreview().listen(0,'127.0.0.1')
    await once(server,'listening')
    base='http://127.0.0.1:'+server.address().port+'/'
  }
  const root=new URL(base).origin
  browser=await chromium.launch({channel:'chrome'})
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  async function ready(){
    await page.waitForSelector('body[data-loaded=yes] canvas',{timeout:45000})
    assert.equal(await page.title(),'Sử Việt · Đêm Tư Phúc')
  }
  const first=await page.goto(root+'/?intro=1')
  await page.waitForURL(root+'/tu-phuc/?intro=1')
  assert.equal(first.status(),200)
  await ready()
  await page.locator('#cin-skip').click()
  await page.waitForSelector('#opening',{state:'hidden'})
  await page.keyboard.press('w')
  await page.keyboard.press('Escape')
  await page.locator('a.edition').first().click()
  await page.waitForURL(root+'/an-oan/')
  const start=page.locator('[data-do=start]')
  await start.waitFor()
  await page.setViewportSize({width:390,height:844})
  const link=page.locator('a.where')
  assert.equal(await link.getAttribute('href'),root+'/tu-phuc/')
  const rect=await link.boundingBox()
  assert.ok(rect && rect.x>=0 && rect.x+rect.width<=391)
  await link.click()
  await ready()
  assert.equal(await page.locator('#opening').isVisible(),false)
  const fallback=await browser.newPage()
  await fallback.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(name,...args) {
      return name.startsWith('webgl') ? null : get.call(this,name,...args)
    }
  })
  await fallback.goto(root+'/tu-phuc/')
  await fallback.locator('#loading a.edition').click()
  await fallback.locator('[data-do=start]').click()
  await fallback.locator('main[data-page=intro]').waitFor()
  assert.deepEqual(errors,[])
  console.log('PASS',browser.version(),root,'3D / pause / 2D / mobile return / WebGL fallback / story intro')
}finally{
  server?.close()
  await browser?.close()
}
