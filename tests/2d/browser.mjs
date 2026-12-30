import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { readFileSync,mkdirSync,writeFileSync } from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {readSave} from '../../src/2d/game.js'
import {endings} from '../../src/2d/story.js'
import fixtures from './paths.json' with {type:'json'}

const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true})
const proof={version:'1.0.0',browser:browser.version(),node:process.version,offline:true,
  sha256:createHash('sha256').update(readFileSync('play/Su-Viet.html')).digest('hex'),paths:[],screens:[]}
const errors=[]
mkdirSync('media/2d',{recursive:true})
const capture=process.env.CAPTURE!=='0'
try {
  const desktop={width:1440,height:900},phone={width:390,height:844}
  const page=await browser.newPage({viewport:desktop,offline:true,hasTouch:true,acceptDownloads:true})
  page.setDefaultTimeout(4500)
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('External request')})
  await page.goto(pathToFileURL('play/Su-Viet.html').href)
  const snap=async name=>{
    if(!capture)return
    await page.evaluate(()=>document.fonts.ready)
    await page.mouse.move(1,1)
    await page.waitForTimeout(610)
    await page.screenshot({path:'media/2d/'+name+'.jpg',quality:90,fullPage:true})
    proof.screens.push(name)
  }
  const active=async()=>page.locator('main').getAttribute('data-page')
  const within=async()=>{
    const extra=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    assert.ok(extra<=1,'Horizontal overflow '+extra+' px at '+await active())
  }
  const click=async command=>{
    const locator=page.locator('[data-do="'+command+'"]:visible').last()
    if(page.viewportSize().width<=430)await locator.tap()
    else await locator.click()
    await within()
  }
  const sizes=[[320,568],[375,667],[390,844],[720,1000],[1024,768],[1280,640],[1440,900],[844,390],[640,360],[1920,1080],[800,600],[600,650],[340,640],[430,932]]
  const layout=async()=>{
    const original=page.viewportSize()
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height})
      await within()
      const issues=await page.evaluate(()=>{
        const list=[...document.querySelectorAll('main button')].filter(el=>el.offsetWidth>0)
        const errors=[]
        for(const [index,a] of list.entries()){
          const r=a.getBoundingClientRect()
          if(r.left<0||r.right>innerWidth+1)errors.push(a.dataset.do)
          for(const b of list.slice(index+1)){
            const c=b.getBoundingClientRect()
            if(Math.min(r.bottom,c.bottom)>Math.max(r.top,c.top)+2&&Math.min(r.right,c.right)>Math.max(r.left,c.left)+2)errors.push(a.dataset.do+' overlaps '+b.dataset.do)
          }
        }
        return errors
      })
      assert.deepEqual(issues,[],width+' x '+height+' '+await active()+' '+issues)
    }
    await page.setViewportSize(original)
  }
  async function go(...cmds){for(const cmd of cmds)await click(cmd)}
  const next='step:next'
  const move=async n=>go('step:'+n,next)
  await snap('01-su-viet')
  await page.setViewportSize(phone)
  await snap('02-mobile')
  await go('guide','close','library','history','close','sound','settings','toggle:motion','toggle:large','close')
  await page.setViewportSize({width:320,height:568})
  await within()
  await go('settings','toggle:large','close','sound')
  for (const [index,f] of fixtures.entries()){
    await page.setViewportSize(index%2===0?desktop:phone)
    await go('start',next)
    if(!index)await snap('03-mat-tau')
    for(const key of f.start)await move(key)
    assert.equal(await active(),'map')
    if(!index){
      await snap('04-thang-long')
      await page.reload()
      assert.equal(await active(),'home')
      await layout()
      await go('continue','step:gate','back','journal','log','close')
      assert.equal(await active(),'map')
      await layout()
      await go('settings','toggle:large','close')
      await layout()
      await go('settings','toggle:large','close')
      await page.setViewportSize(phone)
      await snap('05-thang-long-mobile')
      await page.setViewportSize(desktop)
    }
    if(f.seal){
      await go('seal','sample','seal')
      await snap('06-ghep-an')
      for(const [i,n] of Array.from('302130123').entries()){
        for(let k=0;k<Number(n);k++)await click('rotate:'+i)
      }
      await go('recover',next)
      assert.equal(await page.locator('[data-do="seal"]').count(),0)
    }
    for(const [place,choice] of Object.entries(f.sites)){
      await click('step:'+place)
      assert.equal(await active(),place)
      await move(choice)
    }
    if(index===1)await snap('07-hoang-hau')
    await move(f.care)
    assert.equal(await active(),'pair')
    assert.ok(await page.locator('[data-do="combine"]').isDisabled())
    if(!index)await go('hint','close','pick:claim','pick:claim')
    for(const id of f.pair.split('+'))await click('pick:'+id)
    if(!index)await snap('08-doi-chat')
    await click('combine')
    await move(f.question)
    assert.equal(await active(),'verdict')
    if(!index)await go('confirm:'+f.verdict,'close')
    await go('confirm:'+f.verdict,'step:'+f.verdict)
    assert.equal(await active(),'end')
    assert.equal(await page.locator('h1').textContent(),endings[f.name][0])
    const saved=readSave(await page.evaluate(()=>localStorage.getItem('su-viet.1328.v1')))
    assert.equal(saved.current.end,f.name)
    assert.equal(saved.archive.length,index+1)
    await click('compare')
    assert.equal(await page.locator('dialog a').count(),2)
    if(index===0){
      await click('quiz')
      for(const answer of '10101100')await go('answer:'+answer,'more')
      assert.match(await page.locator('dialog h2').textContent(),/8 \/ 8/)
      await go('quiz','answer:0')
      assert.match(await page.locator('dialog').textContent(),/Chưa đúng/)
    }
    await go('close','home')
    proof.paths.push(f.name)
    console.log('PASS',f.name,page.viewportSize())
  }
  await page.reload()
  await click('collection')
  assert.equal(await page.locator('button.ending').count(),7)
  await go('ending:clear','compare:clear','close','settings')
  const waiting=page.waitForEvent('download')
  await click('export')
  const download=await waiting
  const raw=readFileSync(await download.path())
  assert.equal(readSave(raw.toString()).archive.length,7)
  const upload=async buffer=>{
    const waiting=page.waitForEvent('filechooser')
    await click('import')
    await (await waiting).setFiles({name:'save.json',mimeType:'application/json',buffer})
  }
  await upload(Buffer.from('{"version":1}'))
  await page.waitForSelector('#notice:not(:empty)')
  await click('settings')
  await upload(raw)
  await go('restored','rewind')
  assert.equal(await active(),'map')
  await go('home','restart','close','continue')
  assert.equal(await active(),'map')
  assert.deepEqual(errors,[])
  proof.layout=sizes
  proof.at=new Date().toISOString()
  proof.checked=['all endings','resume','export','valid and invalid import','restore','rewind','seal','history','quiz','archive','mobile touch','no external requests']
  if(capture||process.env.CHANNEL==='msedge')writeFileSync('media/2d/'+(capture?'check':'edge')+'.json',JSON.stringify(proof,null,2)+'\n')
  console.log('PASS',proof.checked.join(', '),proof.browser)
}finally{await browser.close()}
