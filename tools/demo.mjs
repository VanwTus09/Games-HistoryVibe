// Capture the standalone game with a 24 fps animation clock. No game state is injected.
import {chromium} from 'playwright-core'
import {quizFor} from '../src/3d/history.js'
import {pathToFileURL} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

mkdirSync('media',{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
let encoder
try{
  const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
  const cd=await p.context().newCDPSession(p)
  await p.addInitScript(()=>{
    const pending=[]
    let now
    window.requestAnimationFrame=fn=>pending.push(fn)
    window.advanceFrame=()=>{
      now=(now??performance.now())+1000/24
      pending.splice(0).forEach(fn=>fn(now))
      return observe()
    }
  })
  await p.goto(pathToFileURL('play/Su-Viet-3D.html').href+'#test')
  await p.waitForFunction(()=>document.body.dataset.loaded==='yes',null,{polling:100})
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const opening=process.argv.includes('--opening')
  if(!opening)await p.keyboard.press('Space')
  const file=opening?'media/Thang-Long.mp4':'media/Gameplay.mp4'
  encoder=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-an','-vf','format=yuv420p','-vcodec','libx264','-preset','veryfast','-threads','3','-crf','17','-movflags','+faststart',file],{windowsHide:true,stdio:['pipe','ignore','inherit']})
  const closed=once(encoder,'close')
  let count=0
  async function run(n,...keys){
    for(const k of keys)await p.keyboard.down(k)
    let state
    for(let i=0;i<n;i++){
      state=await p.evaluate(()=>advanceFrame())
      const {data}=await cd.send('Page.captureScreenshot',{format:'jpeg',quality:94})
      if(!encoder.stdin.write(Buffer.from(data,'base64')))await once(encoder.stdin,'drain')
      count++
    }
    for(const k of keys)await p.keyboard.up(k)
    console.log(count,state.player.x.toFixed(2),state.player.z.toFixed(2),state.s.mask,state.s.caught)
    return state
  }
  if(opening){
    await run(24)
    await p.screenshot({path:'media/3d/thang-long.jpg',quality:94})
    await run(94)
    await p.screenshot({path:'media/3d/su-viet.jpg',quality:94})
    const landing=await run(164)
    assert.equal(landing.player.z,20.5)
    assert.equal(await p.locator('#opening').isVisible(),false)
    await run(30,'w')
  }else{
    await run(24)
    await run(54,'Shift','w')
    await run(5,'w')
    await p.keyboard.press('e')
    const question=await run(52)
    assert.equal(question.mode,'quiz')
    await p.keyboard.press(String(quizFor(question.s.seed,0).correct+1))
    const approach=await run(58)
    assert.equal(approach.s.mask,1)
    await run(14,'j')
    await run(14,'j')
    const victory=await run(27,'j')
    assert.equal(victory.s.wave,1)
    await run(15,'w')
    await run(20,'q')
    await run(29,'Shift','w')
  }
  encoder.stdin.end()
  const [code]=await closed
  assert.equal(code,0)
  console.log(file,count,'frames')
}finally{
  if(encoder?.exitCode===null)encoder.kill()
  await browser.close()
}
