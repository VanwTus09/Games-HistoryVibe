import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({hasTouch:true,isMobile:true,offline:true,viewport:{width:844,height:390}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL('play/Hoi-An.html').href+'#test')
 await p.waitForFunction(()=>window.observe)
 const send=await p.context().newCDPSession(p)
 const event=(type,touchPoints=[])=>send.send('Input.dispatchTouchEvent',{type,touchPoints})
 const stick=await p.locator('#stick').boundingBox()
 const center={id:1,x:stick.x+stick.width/2,y:stick.y+stick.height/2}
 const tap=selector=>p.locator(selector).tap({timeout:6000})
 const walk=async dir=>{
  await event('touchStart',[center])
  await event('touchMove',[{...center,y:center.y+dir*42}])
  await p.waitForFunction(d=>d===-1?observe().player.z<5.8:observe().player.z>14.3,dir)
  await event('touchEnd')
 }
 await walk(-1)
 await tap('#use')
 assert.equal(await p.evaluate(()=>observe().mode),'story')
 await tap('[data-act=river]')
 await walk(1)
 await tap('#use')
 await tap('#race')
 await p.waitForFunction(()=>!!observe().race)
 await tap('#race')
 await tap('#use')
 assert.equal(await p.evaluate(()=>observe().player.boat),false)
 await p.setViewportSize({width:390,height:844})
 await tap('#tools [data-act=map]')
 assert.ok(await p.locator('#atlas').isVisible())
 await tap('.row [data-act=close]')
 assert.equal(await p.evaluate(()=>observe().mode),'play')
 assert.deepEqual(errors,[])
 console.log('PASS emulated touch walk, quiz, embark, race start and stop, landing and portrait map')
}finally{await b.close()}
