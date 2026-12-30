import {quizFor} from '../../src/3d/history.js'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const file='play/Su-Viet-3D.html'
const base=process.env.SITE_URL ? new URL('/tu-phuc/',process.env.SITE_URL).href : pathToFileURL(file).href
const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome'})
const errors=[]
const report={browser:browser.version(),offline:!process.env.SITE_URL,passed:[]}
if(report.offline)report.sha256=createHash('sha256').update(readFileSync(file)).digest('hex')
else report.url=base
try{
  const p=await browser.newPage({offline:report.offline,viewport:{width:1280,height:720},reducedMotion:'no-preference'})
  p.setDefaultTimeout(45000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error'&&/WebGL|shader|THREE|ReferenceError/i.test(m.text()))errors.push(m.text().slice(0,275))})
  const visit=async(query='')=>{
    const url=base+query+'#test'
    const response=p.url()===url ? await p.reload() : await p.goto(url)
    assert.equal(response.status(),200)
    await p.waitForFunction(()=>window.observe && document.body.dataset.loaded==='yes')
  }
  const read=()=>p.evaluate(()=>window.observe())
  const phase=name=>p.waitForFunction(name=>document.body.dataset.intro===name,name)
  const end=()=>p.waitForSelector('#opening',{state:'hidden'})
  await visit()
  await phase('city')
  const initial=await read()
  assert.equal(initial.clock,0)
  assert.equal(await p.locator('#hud').isVisible(),false)
  await p.keyboard.press('e')
  await p.waitForFunction(()=>Number(document.querySelector('.cin-title').style.opacity)>.97)
  const mark=await p.locator('.cin-title i').evaluate(el=>{
    const style=getComputedStyle(el)
    return [style.maskMode,style.maskImage.startsWith('url('),el.getBoundingClientRect().width]
  })
  assert.ok(mark[0]==='luminance' && mark[1] && mark[2]>270)
  await phase('temple')
  const aerial=await read()
  assert.deepEqual(aerial.player,initial.player)
  assert.deepEqual(aerial.s,initial.s)
  assert.equal(aerial.clock,0)
  await end()
  assert.equal(await p.locator('#hud').isVisible(),true)
  assert.equal((await read()).player.z,20.5)
  report.passed.push('city, logo, temple, handoff with frozen mission')
  console.log('PASS automatic camera and control handoff',base.split('/').pop()||'web')
  await p.keyboard.down('w')
  await p.waitForFunction(()=>observe().player.z<19.2)
  await p.keyboard.up('w')
  await p.keyboard.press('Escape')
  const before=await read()
  await p.locator('[data-act=film]').click()
  await phase('city')
  await p.keyboard.press('Escape')
  await end()
  assert.deepEqual((await read()).s,before.s)
  assert.deepEqual((await read()).player,before.player)
  assert.equal((await read()).mode,'pause')
  report.passed.push('move, pause, replay and skip without position or save changes')
  await visit()
  assert.equal(await p.locator('#opening').isVisible(),false)
  await p.evaluate(()=>sessionStorage.clear())
  await p.emulateMedia({reducedMotion:'reduce'})
  await visit()
  assert.equal(await p.locator('#opening').isVisible(),false)
  report.passed.push('same tab return and reduced motion')
  await p.emulateMedia({reducedMotion:'no-preference'})
  // Let the game write the checkpoint, including its visibilitychange save on navigation.
  await p.keyboard.down('w')
  await p.waitForFunction(()=>observe().player.z<6.9)
  await p.keyboard.up('w')
  await p.keyboard.press('e')
  const question=await read()
  assert.equal(question.mode,'quiz')
  await p.keyboard.press(String(quizFor(question.s.seed,0).correct+1))
  await p.keyboard.press('Escape')
  const checkpoint=(await read()).s
  assert.equal(checkpoint.mask,1)
  await p.evaluate(()=>sessionStorage.clear())
  await visit()
  assert.equal(await p.locator('#opening').isVisible(),false)
  assert.deepEqual((await read()).s,checkpoint)
  await visit('?intro=1')
  await phase('city')
  await p.keyboard.press('Space')
  await end()
  assert.deepEqual((await read()).s,checkpoint)
  report.passed.push('resume and explicit replay with a checkpoint')
  assert.deepEqual(errors,[])
  if(report.offline && !process.env.CHANNEL)writeFileSync('media/3d/opening.json',JSON.stringify(report,null,2)+'\n')
  console.log('PASS',report.browser,report.passed)
}finally{await browser.close()}
