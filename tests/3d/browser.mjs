import { chromium } from 'playwright-core'
import {quizFor} from '../../src/3d/history.js'
import { pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:process.env.CHANNEL||'chrome'})
const site=process.env.SITE_URL&&new URL('/tu-phuc/',process.env.SITE_URL).href
const p=await b.newPage({viewport:{width:1280,height:760},offline:!site})
const errors=[]
const report={browser:b.version(),offline:true,sha256:createHash('sha256').update(readFileSync('play/Su-Viet-3D.html')).digest('hex'),sequence:[]}
const capture=!site&&!process.env.CHANNEL
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(!site&&/^https?:/.test(r.url()))errors.push('external request')})
const state=async()=>p.evaluate(()=>window.observe())
async function snap(name){
  await p.waitForTimeout(250)
  const {player,s,mode,fight}=await state()
  console.log(name,[player.x.toFixed(2),player.z.toFixed(2)],s.mask,s.caught,mode)
  report.sequence.push({name,mode,mask:s.mask,caught:s.caught,wave:s.wave,defeated:s.defeated,hp:fight.health})
  if(capture)await p.screenshot({path:'media/3d/'+name+'.jpg',quality:91})
}
async function walk(key,axis,to){
  const dir=(await state()).player[axis]<to?1:-1
  await p.keyboard.down(key)
  await p.waitForFunction(([axis,to,dir])=>observe().player[axis]*dir>=dir*to,[axis,to,dir],{timeout:9500})
  await p.keyboard.up(key)
}
const press=key=>p.keyboard.press(key)
async function duel(wave){
  if(wave===1){
    await p.mouse.move(630,380)
    await p.mouse.down({button:'right'})
    assert.equal((await state()).fight.guarding,true)
    await p.mouse.up({button:'right'})
    assert.equal((await state()).fight.guarding,false)
  }
  await p.waitForFunction(()=>observe().fight.guards[4].state==='windup',null,{timeout:12000})
  await snap(wave===1?'17-duel':'18-captain')
  for(let n=0;n<36;n++){
    const o=await state()
    if(o.s.wave===wave)return
    if(n%2===0){
      await p.mouse.down();await p.mouse.up()
      if(!n)assert.ok((await state()).fight.combo>0,'Left mouse starts a combo')
    }
    else await press('j')
    await p.waitForFunction(t=>observe().clock>=t,o.clock+.51)
  }
  assert.fail('Ambush still active')
}
async function collect(id){
  await p.keyboard.up('Shift')
  await press('e')
  const o=await state()
  assert.equal(o.mode,'quiz')
  const q=quizFor(o.s.seed,id)
  assert.equal(await p.locator('#panel').evaluate(el=>el.clientHeight===innerHeight),true)
  if(!id){
    await press('Escape')
    assert.equal((await state()).s.mask,0)
    await press('e')
    assert.equal((await state()).mode,'quiz')
  }
  const frozen=(await state()).clock
  await press(String((q.correct+1)%3+1))
  assert.equal((await state()).s.mask,o.s.mask)
  assert.equal((await state()).clock,frozen)
  if(!id)await snap('16-question')
  await press(String(q.correct+1))
  assert.equal((await state()).s.mask,o.s.mask|(1<<id))
  if(!id)await duel(1)
  await p.keyboard.down('Shift')
}

try{
  await p.goto((site||pathToFileURL('play/Su-Viet-3D.html').href)+'#test')
  await p.waitForFunction(()=>window.observe)
  await p.waitForSelector('#cin-skip')
  await press('Space')
  await p.waitForSelector('#opening',{state:'hidden'})
  assert.equal((await state()).player.z,20.5)
  await snap('01-bridge')
  await press('Tab');assert.equal((await state()).mode,'log');await press('Escape')
  await p.keyboard.down('Shift')
  await walk('w','z',13.4);await snap('02-pond')
  await walk('w','z',6.69);await snap('03-seal')
  await collect(0)
  await walk('w','z',3.94)
  await walk('a','x',-13.76);await snap('04-courtyard')
  await walk('w','z',-4.25);await snap('05-west')
  await collect(1)
  await walk('s','z',3.62)
  await walk('d','x',13.79)
  await walk('w','z',-4.25);await snap('06-east')
  await collect(2)
  assert.equal((await state()).s.mask,7)
  await walk('s','z',3.7)
  await walk('a','x',.19)
  await walk('w','z',.8)
  await duel(2)
  assert.ok((await state()).s.defeated>=3)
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
  const initialYaw=(await state()).yaw
  await p.mouse.move(560,420,{steps:10})
  assert.ok((await state()).yaw-initialYaw>1,'Move camera without holding a button')
  await press('c')
  await press('Space')
  await p.waitForFunction(()=>observe().player.z<19,null,{timeout:4000})
  assert.ok((await state()).player.z<19)
  await press('Escape');const frozen=await state()
  await p.waitForTimeout(260)
  assert.equal(frozen.clock,(await state()).clock)
  assert.deepEqual(errors,[])
  report.passed=true
  if(!site)writeFileSync('media/3d/'+(capture?'chrome':'edge')+'.json',JSON.stringify(report,null,2)+'\n')
  console.log('PASS quizzes, both battles, mouse controls, escape, persistence, reset, dash, pause',b.version())
}catch(e){
  console.log(e.stack,errors,await state().catch(()=>null))
  await p.screenshot({path:'.work/error.jpg'});process.exitCode=1
}finally{await b.close()}
