import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try {
 const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},offline:true,deviceScaleFactor:1,isMobile:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL('play/Su-Viet-3D.html').href+'#test')
 await page.waitForFunction(()=>window.observe)
 await page.locator('#cin-skip').tap()
 await page.waitForSelector('#opening',{state:'hidden'})
 const cdp=await page.context().newCDPSession(page)
 const event=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 const snapshot=()=>page.evaluate(()=>observe())
 const shot=async name=>{await page.waitForTimeout(360);await page.screenshot({path:'media/3d/'+name+'.jpg',quality:88})}
 await shot('touch-tall')
 await page.setViewportSize({width:844,height:390})
 await shot('touch-wide')
 const b=await page.locator('#stick').boundingBox()
 assert.ok(b.width>60)
 const forward={x:b.x+b.width/2,y:b.y,id:1}
 await event('touchStart',[{...forward,y:b.y+b.height/2}])
 await event('touchMove',[forward])
 await page.waitForFunction(()=>observe().player.z<18)
 const run=await page.locator('[data-act=dodge]').boundingBox()
 await event('touchStart',[forward,{x:run.x+run.width/2,y:run.y+run.height/2,id:2}])
 await page.waitForFunction(()=>!document.getElementById('stamina').hidden,null,{timeout:3000})
 await event('touchEnd',[])
 await page.waitForFunction(()=>document.getElementById('stamina').hidden)
 const before=await snapshot()
 await event('touchStart',[{x:587,y:207}])
 await event('touchMove',[{x:461,y:235}])
 await event('touchEnd',[])
 await page.waitForTimeout(150)
 assert.ok((await snapshot()).yaw>.45)
 await page.locator('[data-act=dodge]').tap()
 await page.waitForFunction(z=>observe().player.z<z-1,before.player.z,{timeout:4000})
 assert.ok((await snapshot()).player.z<before.player.z-1)
 await page.locator('[data-act=pause]').tap()
 await page.locator('[data-act=quality]').tap()
 await page.locator('[data-act=resume]').tap()
 assert.equal((await snapshot()).mode,'play')
 assert.deepEqual(errors,[])
 writeFileSync('media/3d/touch.json',JSON.stringify({version:browser.version(),offline:true,sha256:createHash('sha256').update(readFileSync('play/Su-Viet-3D.html')).digest('hex'),tested:['joystick','simultaneous move and dash','rotate','dash','pause','quality'],emulated:true},null,2))
 console.log('PASS Chrome emulated touch',browser.version())
}finally{await browser.close()}
