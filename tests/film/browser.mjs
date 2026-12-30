import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'

const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome'})
try{
 const live=process.env.SITE_URL
 const url=live?new URL('/2000/',live).href:pathToFileURL('play/Hoi-An-2000.html').href
 const page=await browser.newPage({viewport:{width:1280,height:720},offline:!live})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL/i.test(m.text()))errors.push(m.text().slice(0,120))})
 const wait=(fn,a)=>page.waitForFunction(fn,a,{timeout:28000})
 const state=()=>page.evaluate(()=>observe())
 const press=k=>page.keyboard.press(k)
 const capture=async id=>{if(process.env.PORT_SHOTS)await page.screenshot({path:'.work/'+id+'.jpg',quality:92})}
 async function ride(axis,value,sign=1){
  await page.keyboard.down('w')
  try{await wait(([axis,v,s])=>observe().player[axis]*s>=v*s,[axis,value,sign])}
  finally{await page.keyboard.up('w')}
  await page.keyboard.down('Space')
  await wait(()=>observe().player.v===0)
  await page.keyboard.up('Space')
 }
 async function left(target){
  await page.keyboard.down('a')
  try{await wait(a=>observe().player.yaw>=a-.03,target)}
  finally{await page.keyboard.up('a')}
  await wait(a=>Math.abs(observe().player.yaw-a)<.009,target)
 }
 try{
  await page.goto(url+'#test')
  await wait(()=>window.observe)
  await press('m');assert.equal((await state()).mode,'map')
  await press('Escape');await press('e')
  assert.equal((await state()).player.riding,false)
  await press('e');assert.equal((await state()).player.riding,true)
  await press('f');assert.equal((await state()).photos,0)
  await ride('x',26.8)
  await press('f');assert.equal((await state()).photos,1)
  await page.waitForTimeout(570);await capture('stop1')
  await ride('x',32.5)
  await left(0)
  await ride('z',-14,-1)
  await press('f');assert.equal((await state()).photos,2)
  await left(Math.PI/2)
  await ride('x',-13,-1)
  await press('f')
  assert.equal((await state()).photos,3)
  assert.equal(await page.locator('figure img').count(),3)
  await capture('album')
  for(const [i,img] of (await page.locator('figure img').all()).entries()){
   await img.evaluate(el=>el.decode())
   assert.equal(await img.evaluate(el=>el.naturalWidth),960)
   if(process.env.PORT_SHOTS)await img.screenshot({path:'.work/print'+i+'.jpg'})
  }
  await page.reload();await wait(()=>window.observe)
  assert.equal((await state()).photos,3)
  await press('p');await page.locator('[data-action=reset]').click();await page.locator('[data-action=confirm]').click()
  assert.equal((await state()).photos,0)
  assert.deepEqual(errors,[])
  console.log('PASS',live?'public':'offline','mount, ride, brake, turns, all three photos, album reload and reset')
 }catch(e){
  console.error(await state().catch(()=>null),errors)
  await page.screenshot({path:'.work/film-error.jpg'})
  throw e
 }
}finally{await browser.close()}
