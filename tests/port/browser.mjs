import {chromium} from 'playwright-core'
import {once} from 'node:events'
import {createPreview} from '../../server/serve.mjs'
import assert from 'node:assert/strict'

let server, browser
try{
 let url=process.env.SITE_URL
 if(!url){
  server=createPreview().listen(0,'127.0.0.1')
  await once(server,'listening');url='http://127.0.0.1:'+server.address().port+'/'
 }
 browser=await chromium.launch({channel:process.env.CHANNEL||'chrome'})
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const rescue=process.env.PORT_ROUTE==='rescue'
 const alternate=process.env.PORT_ROUTE==='steal'
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',msg=>{
  if(msg.type()==='error'&&/WebGLProgram|shader error/i.test(msg.text()))errors.push(msg.text().slice(0,270))
 })
 const state=()=>page.evaluate(()=>observe())
 const press=k=>page.keyboard.press(k)
 const wait=(fn,a,timeout=25000)=>page.waitForFunction(fn,a,{timeout})
 const choose=a=>page.locator('[data-act='+a+']').click({timeout:5000})
 const snap=async name=>{
  if(process.env.PORT_SHOTS)await page.screenshot({path:'.work/'+name+'.jpg',quality:91})
 }
 async function go(key,axis,n){
  const d=['s','d'].includes(key)?1:-1
  await page.keyboard.down('Shift');await page.keyboard.down(key)
  try{await wait(([axis,n,d])=>observe().player[axis]*d>=n*d,[axis,n,d])}
  finally{await page.keyboard.up(key);await page.keyboard.up('Shift')}
 }
 try{
  await page.goto(new URL('/hoi-an/#test',url).href)
  await wait(()=>window.observe)
  await snap('prologue')
  await press('c');await snap('port')
  await page.mouse.move(455,360);await page.mouse.move(620,375,{steps:5})
  assert.ok(Math.abs((await state()).yaw)>.6)
  await press('c');await press('m')
  assert.equal((await state()).mode,'map')
  await press('Escape')
  await go('w','z',5.85);await press('e');await page.getByRole('button',{name:'Sông Hương'}).click({timeout:5000})
  assert.equal((await state()).s.stage,0)
  await choose('river');await go('s','z',14.6);await press('e')
  assert.ok((await state()).player.boat)
  if(rescue){
   await page.keyboard.down('w')
   try{await wait(()=>!document.getElementById('use').hidden&&document.getElementById('use').textContent.includes('Kéo Bảy'))}
   finally{await page.keyboard.up('w')}
   await snap('rescue');await press('e')
   assert.ok((await state()).s.saved)
  }
  await press('t');await wait(()=>!!observe().race)
  await wait(()=>document.getElementById('goal').textContent.includes('Vòng'))
  await snap('race')
  if(alternate){
   for(let i=0;i<6;i++){
    const o=await state(),goal=o.race.path[i]
    const a=Math.atan2(o.player.x-goal.x,o.player.z-goal.z)-o.yaw
    const delta=-Math.atan2(Math.sin(a),Math.cos(a))/.0054
    await page.mouse.move(615,380)
    const d=(await state()).yaw-o.yaw
    await page.mouse.move(615+delta+d/.0054,380,{steps:3})
    await page.keyboard.down('w')
    try{await wait(i=>!observe().race||observe().race.index>i,i,15000)}
    finally{await page.keyboard.up('w')}
   }
   assert.equal((await state()).s.cash,36)
   console.log('PASS full six-gate race')
   await go('w','z',20)
  }else{
   await press('t')
   await press('c')
  }
  if(rescue){
   await go('w','z',20.6)
  }
  await go('d','x',41.4);await press('e')
  assert.ok(!(await state()).player.boat)
  await go('w','z',5.37);await press('e');await choose('accept')
  console.log('PASS quiz, sailing and delivery')
  await wait(()=>observe().fight.guards[1].state==='windup')
  for(let i=0;i<8;i++){
   const o=await state()
   if(!o.fight.guards[1].hp)break
   await press('j');await wait(t=>observe().t>=t,o.t+.54)
  }
  assert.equal((await state()).fight.guards[1].hp,0)
  await wait(()=>!observe().fight.heat)
  if(rescue){
   await go('a','x',34.4);await go('w','z',-17.85)
   await press('e');await choose('testify')
   assert.equal((await state()).fight.heat,0)
   await go('a','x',-33.8);await go('s','z',5.13)
   await go('a','x',-41.8);await press('e')
   await snap('witness');await choose('truth')
   assert.equal((await state()).s.ending,'truth')
   await page.reload();await wait(()=>window.observe)
   assert.equal((await state()).s.ending,'truth')
   assert.equal((await state()).s.cash,20)
   assert.deepEqual(errors,[])
   console.log('PASS river rescue, testimony, truth, reload')
  }else if(alternate){
   await go('a','x',34.4);await go('w','z',-17.85)
   await press('e');await choose('steal')
   assert.equal((await state()).fight.heat,3)
   await go('a','x',-33.8);await go('w','z',-35.8)
   await go('d','x',-.35)
   await wait(()=>!observe().fight.heat)
   assert.ok((await state()).player.z< -33)
   await press('e');await choose('finish')
   assert.equal((await state()).s.ending,'profit')
   assert.equal((await state()).s.cash,124)
   assert.deepEqual(errors,[])
   console.log('PASS stolen ledger, escape, sale')
  }else{
  await go('a','x',19.2);await go('w','z',1.83);await press('e')
  await snap('market')
  for(let i=0;i<3;i++)await choose('buy1')
  await press('Escape');await go('s','z',5.18)
  await go('a','x',-18.85);await go('w','z',1.83);await press('e')
  for(let i=0;i<3;i++)await choose('sell1')
  assert.equal((await state()).s.cash,38)
  await press('Escape');await go('s','z',5.18)
  await go('d','x',33.75);await go('w','z',-17.6);await press('e')
  await choose('pay')
  console.log('PASS ambush, trade and ledger')
  await go('a','x',-33.8)
  await go('s','z',5.13)
  await go('a','x',-41.8);await press('e');await choose('finish')
  assert.equal((await state()).s.ending,'justice')
  await snap('ending')
  await page.reload();await wait(()=>window.observe)
  assert.equal((await state()).s.ending,'justice')
  assert.equal((await state()).s.cash,26)
  await press('Escape');await choose('reset');await choose('restart')
  assert.equal((await state()).s.stage,0)
  assert.deepEqual(errors,[])
  console.log('PASS Hội An full story, reload and reset')
  }
 }catch(e){
  const o=await state().catch(()=>null)
  console.error(e.message.slice(0,200),o?.mode,o?.player,o?.s,o?.fight.heat,errors)
  await page.screenshot({path:'.work/port-error.jpg'})
  throw e
 }
}finally{await browser?.close();server?.close()}
