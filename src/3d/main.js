import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {buildWorld} from './world.js'
import {actor,createRelic} from './actors.js'
import {relics} from './logic.js'
import {play} from './play.js'
import {createOpening} from './opening.js'
import {sparks} from './blade.js'
async function boot(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,innerWidth/innerHeight,.055,195)
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  document.body.append(renderer.domElement)
  const data=Uint8Array.from(atob(ASSETS.file),c=>c.charCodeAt(0))
  const buffer=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const model=(await new GLTFLoader().parseAsync(buffer,'')).scene
  let low=matchMedia('(pointer:coarse)').matches
  const world=buildWorld(scene,model,low)
  const find=name=>model.getObjectByName(name)
  const hero=find('Envoy'),watch=find('Watch'),other=watch.clone()
  scene.add(other)
  const heroTick=actor(scene,hero)
  const extras=Array.from({length:4},()=>watch.clone())
  const clash=sparks(scene)
  scene.add(...extras)
  const guardTicks=[watch,other,...extras].map(o=>actor(scene,o,true))
  const barrier=find('Barricade')
  const items=relics.map((r,i)=>createRelic(scene,r,i))
  function resize(){
    renderer.setPixelRatio(Math.min(devicePixelRatio,low ? .85 : 1.5,Math.sqrt((low?950000:2600000)/(innerWidth*innerHeight))))
    renderer.setSize(innerWidth,innerHeight)
    camera.aspect=innerWidth/innerHeight
    camera.fov=camera.aspect<1?66:54
    camera.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize',resize)
  const game=play({scene,camera,hero,canvas:renderer.domElement,low,replay:()=>opening.start(true),quality:v=>{low=v;world.quality(v);resize()}})
  const opening=createOpening(renderer,game,()=>low)
  let then=performance.now(),timer=0
  const left=find('LeftGate'),right=find('RightGate')
  function loop(now){
    if(timer&&!opening.running&&['pause','log','confirm','won','quiz'].includes(document.body.dataset.mode)&&now-then<100){
      requestAnimationFrame(loop)
      return
    }
    const elapsed=Math.max(0,Math.min(.16,(now-then)*.001));then=now
    const dt=opening.running?0:Math.min(.08,elapsed)
    const {player,speed,clock,guards,mask,door,dash,paused,returning,fight}=game.update(dt)
    barrier.visible=returning
    heroTick(player,speed,paused?0:dt,clock,dash,fight,mask>0)
    guardTicks.forEach((tick,i)=>tick(guards[i],guards[i].speed,paused?0:dt,clock))
    clash(fight.effects)
    left.rotation.y=door*1.51;right.rotation.y=-door*1.51
    items.forEach((tick,i)=>tick(clock,mask&(1<<i)))
    world.tick(clock,camera,returning,paused?0:dt,fight,player)
    if(!opening.draw(scene,camera,elapsed))renderer.render(scene,camera)
    if(!timer++){document.querySelector('#loading').remove();document.body.dataset.loaded='yes'}
    requestAnimationFrame(loop)
  }
  loop(then)
}
boot().catch(e=>{
  console.error(e)
  const box=document.querySelector('#loading')
  box.textContent='Không mở được cảnh 3D. Hãy dùng Chrome hoặc Edge và bật tăng tốc đồ họa.'
  const other=document.querySelector('link[rel=alternate]')
  if(other){
    const link=document.createElement('a')
    link.href=other.href
    link.className='edition'
    link.textContent='Chơi bản 2D · Án oan năm 1328'
    box.append(link)
  }
})
