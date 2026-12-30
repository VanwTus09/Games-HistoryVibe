import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:process.env.CHANNEL||'chrome'})
const p=await b.newPage({viewport:{width:1280,height:760},offline:true})
const errors=[]
const report={browser:b.version(),offline:true,sha256:createHash('sha256').update(readFileSync('play/Su-Viet-3D.html')).digest('hex'),sequence:[]}
const capture=!process.env.CHANNEL
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external request')})
const state=async()=>p.evaluate(()=>window.observe())
async function snap(name){
  await p.waitForTimeout(250)
  const {player,s,mode}=await state()
  console.log(name,[player.x.toFixed(2),player.z.toFixed(2)],s.mask,s.caught,mode)
  report.sequence.push({name,mode,mask:s.mask,caught:s.caught})
  if(capture)await p.screenshot({path:'media/3d/'+name+'.jpg',quality:91})
}
async function walk(key,axis,to){
  const dir=(await state()).player[axis]<to?1:-1
  await p.keyboard.down(key)
  await p.waitForFunction(([axis,to,dir])=>observe().player[axis]*dir>=dir*to,[axis,to,dir],{timeout:9500})
  await p.keyboard.up(key)
}
const press=key=>p.keyboard.press(key)

try{
  await p.goto(pathToFileURL('play/Su-Viet-3D.html').href+'#test')
  await p.waitForFunction(()=>window.observe)
  await snap('01-bridge')
  await press('Tab');assert.equal((await state()).mode,'log');await press('Escape')
  await p.keyboard.down('Shift')
  await walk('w','z',13.4);await snap('02-pond')
  await walk('w','z',6.69);await snap('03-seal')
  await press('e')
  await walk('w','z',3.94)
  await walk('a','x',-13.76);await snap('04-courtyard')
  await walk('w','z',-4.25);await snap('05-west')
  await press('e')
  await walk('s','z',3.62)
  await walk('d','x',13.79)
  await walk('w','z',-4.25);await snap('06-east')
  await press('e')
  assert.equal((await state()).s.mask,7)
  await walk('s','z',3.7)
  await walk('a','x',.19)
  await walk('w','z',-8.59)
  await snap('07-gate')
  await press('e');await p.waitForTimeout(1000)
  await snap('08-lock')
  await press('e')
  assert.equal((await state()).mode,'lock')
  for(const k of ['Space','Space','d','Space','d','Space','Space'])await press(k)
  await snap('09-solved')
  await press('e')
  await p.waitForFunction(()=>observe().door===1)
  await snap('10-open')
  await walk('w','z',-11.94);await snap('11-letter')
  await press('e');assert.ok((await state()).s.returning)
  await p.waitForTimeout(1850)
  await snap('12-night')
  await walk('w','z',3.77)
  await walk('d','x',-14.83)
  await walk('w','z',9.58);await snap('13-escape')
  await p.keyboard.up('Shift')
  await walk('w','z',19.21)
  await p.keyboard.down('Shift')
  await walk('a','x',-.29)
  await walk('w','z',23.35)
  await snap('14-south')
  await press('e');await snap('15-finish')
  assert.equal((await state()).s.done,true)
  await p.reload()
  await p.waitForFunction(()=>window.observe)
  assert.equal((await state()).mode,'won')
  await p.locator('[data-act=reset]').click()
  assert.equal((await state()).s.mask,0)
  await p.mouse.move(780,363)
  await p.mouse.down()
  await p.mouse.move(560,420,{steps:10})
  await p.mouse.up()
  assert.ok((await state()).yaw>1)
  await press('c')
  await press('Space')
  await p.waitForFunction(()=>observe().player.z<19,null,{timeout:4000})
  assert.ok((await state()).player.z<19)
  await press('Escape');const frozen=await state()
  await p.waitForTimeout(260)
  assert.equal(frozen.clock,(await state()).clock)
  assert.deepEqual(errors,[])
  report.passed=true
  writeFileSync('media/3d/'+(capture?'chrome':'edge')+'.json',JSON.stringify(report,null,2)+'\n')
  console.log('PASS complete playthrough, persistence, reset, camera, dash, pause',b.version())
}catch(e){
  console.log(e.message,(await state()).player,(await state()).s)
  await p.screenshot({path:'media/3d/error.jpg'});process.exitCode=1
}finally{await b.close()}
