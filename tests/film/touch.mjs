import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'

const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome'})
try{
 const page=await browser.newPage({viewport:{width:844,height:390},offline:true,isMobile:true,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL('play/Hoi-An-2000.html').href+'#test')
 await page.waitForFunction(()=>window.observe)
 const session=await page.context().newCDPSession(page)
 const event=(type,touchPoints=[])=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
 const stick=await page.locator('#stick').boundingBox()
 const point={x:stick.x+stick.width/2,y:stick.y+stick.height/2,id:1}
 const shot=async id=>{if(process.env.PORT_SHOTS)await page.screenshot({path:'.work/mobile-'+id+'.jpg',quality:93})}
 await shot('start')
 assert.equal(await page.evaluate(()=>observe().player.riding),false)
 await page.tap('#mount')
 await page.waitForFunction(()=>observe().player.riding)
 await event('touchStart',[point])
 await event('touchMove',[{...point,y:point.y-38}])
 await page.waitForFunction(()=>observe().player.x>-15)
 await event('touchEnd')
 await page.waitForFunction(()=>observe().player.v===0)
 await page.tap('#mount')
 assert.ok(!await page.evaluate(()=>observe().player.riding))
 await page.waitForSelector('#jump:visible')
 await page.tap('#jump')
 await page.waitForFunction(()=>observe().player.jump>.1)
 await page.tap('#mount')
 assert.ok(!await page.evaluate(()=>observe().player.riding))
 await page.waitForFunction(()=>!observe().player.jump)
 await page.tap('#mount')
 assert.ok(await page.evaluate(()=>observe().player.riding))
 await page.setViewportSize({width:390,height:844})
 await page.waitForFunction(()=>innerWidth===390&&document.querySelector('body>canvas').clientWidth===390)
 await page.waitForTimeout(390)
 await shot('portrait')
 await page.tap('header [data-action=map]')
 assert.ok(await page.locator('#map').isVisible())
 await page.tap('[data-action=close]')
 assert.equal(await page.evaluate(()=>observe().mode),'')
 assert.deepEqual(errors,[])
 console.log('PASS offline mobile emulation, steer, stop, dismount, jump, remount, portrait map')
}finally{await browser.close()}
