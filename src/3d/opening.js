import * as T from 'three'
import {createCapital} from './capital.js'

const seenKey='su-viet.opening.v1'
const ease=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
export const duration=11.2
const cut=7.85

// Lower the lens inside the courtyard before tracking back beneath the gate.
// Its eaves begin at z=22.6, with a lower crossbeam at z=24.26.
export function landing(t){
  const v=1-ease(cut,duration,t)
  return {x:-.93*v,y:5.46*v,z:-7*v,pitch:-.255*v,yaw:-.08*v,fov:5*v}
}

// The drone approaches along the river, climbs above the gate and banks east.
export function flight(t,aspect){
  const p=Math.min(1,t/cut)
  const portrait=1-ease(.6,1.4,aspect)
  return {
    x:-18+29*p+5*Math.sin(p*Math.PI),
    y:13.4+16.4*Math.sin(p*2.37),
    z:94-92*p,
    yaw:-.198+.53*p,
    pitch:-.116-.20*ease(.06,.86,p),
    roll:-.016*Math.sin(p*2*Math.PI),
    fov:50+14*portrait-4*p
  }
}

export function createOpening(renderer,game,isLow){
  const host=document.createElement('section')
  host.id='opening'
  host.hidden=true
  host.setAttribute('aria-label','Phim mở đầu')
  host.innerHTML=`<div class="cin-shade"></div>
    <div class="cin-title">
      <i role="img" aria-label="Sử Việt" style="mask-image:url(${ASSETS.logo})"></i>
      <svg aria-hidden="true" viewBox="0 0 40 40">
        <rect x="1" y="1" width="38" height="38" rx="4" fill="#b5200c" stroke="#e84a25"/>
        <g stroke="#ffd784" fill="none" stroke-width="1.3"><rect x="4" y="4" width="32" height="32" rx="2"/>
          <circle cx="20" cy="20" r="13"/><circle cx="20" cy="20" r="4"/>
          <path d="M20 8 22 14 28 12 26 18 32 20 26 22 28 28 22 26 20 32 18 26 12 28 14 22 8 20 14 18 12 12 18 14Z"/>
        </g>
      </svg>
      <h1>Đêm Tư Phúc</h1>
    </div>
    <div class="cin-place"><span>ĐẠI VIỆT　·　NĂM 1328</span><b>Thăng Long</b></div>
    <button type="button" id="cin-skip">Bỏ qua <kbd>Space</kbd></button>`
  document.body.append(host)
  const skip=host.querySelector('button'),title=host.querySelector('.cin-title')
  const where=host.querySelector('.cin-place')
  const hud=document.querySelector('#hud')
  const camera=new T.PerspectiveCamera(52,1,.14,560)
  const crane=new T.PerspectiveCamera()
  let city=null,time=0,running=false,replay=false,lastFocus=null
  function start(manual=false){
    if(running)return
    city=createCapital(isLow())
    time=0;running=true;replay=manual
    lastFocus=document.activeElement
    hud.inert=true
    host.hidden=false
    document.body.dataset.intro='city'
  }
  function retire(){
    city?.dispose()
    city=null
  }
  function finish(){
    if(!running)return
    running=false
    retire()
    host.hidden=true
    hud.inert=false
    delete document.body.dataset.intro
    try{sessionStorage.setItem(seenKey,'1')}catch{}
    if(replay&&lastFocus?.isConnected)lastFocus.focus({preventScroll:true})
  }
  function bypass(){
    finish()
    game.audioOn()
  }
  skip.addEventListener('click',bypass)
  window.addEventListener('keydown',e=>{
    if(!running||e.altKey||e.metaKey||e.ctrlKey)return
    e.stopImmediatePropagation()
    if(e.code==='Tab')return
    e.preventDefault()
    if(e.repeat)return
    if(['Space','Escape','Enter','KeyW','ArrowUp'].includes(e.code))bypass()
  },true)
  let seen=false
  try{seen=sessionStorage.getItem(seenKey)==='1'}catch{}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  reduced.addEventListener('change',()=>{if(reduced.matches)finish()})
  const requested=new URLSearchParams(location.search).get('intro')==='1'
  if(requested)start(game.hasProgress())
  else if(!seen&&!game.hasProgress()&&!reduced.matches)start()

  function draw(scene,playCamera,dt){
    if(!running)return false
    const t=time
    if(t>=duration){finish();return false}
    const aspect=playCamera.aspect
    const river=t<cut
    const logo=ease(2.3,4.23,t)*(1-ease(7.89,9.05,t))
    const dark=river?ease(7.21,cut,t):1-ease(cut,8.77,t)
    const end=1-ease(9.81,duration,t)
    host.style.setProperty('--ink',dark)
    host.style.setProperty('--bars',end)
    host.style.setProperty('--shade',logo)
    title.style.opacity=logo
    title.style.transform='translate(-50%,-50%) scale('+(1.045-.085*ease(2.3,8.9,t))+')'
    title.lastElementChild.style.opacity=ease(3.55,4.83,t)
    where.style.opacity=ease(-.35,.61,t)*(1-ease(2.55,3.55,t))
    skip.style.opacity=end
    if(river){
      const pose=flight(t,aspect)
      camera.aspect=aspect;camera.fov=pose.fov
      camera.position.set(pose.x,pose.y,pose.z)
      camera.rotation.set(pose.pitch,pose.yaw,pose.roll,'YXZ')
      camera.updateProjectionMatrix()
      city.animate(t,camera)
      renderer.render(city.scene,camera)
    }else{
      if(city){
        retire()
        document.body.dataset.intro='temple'
      }
      crane.copy(playCamera)
      if(!replay){
        const offset=landing(t)
        crane.position.x+=offset.x
        crane.position.y+=offset.y
        crane.position.z+=offset.z
        crane.rotation.x+=offset.pitch
        crane.rotation.y+=offset.yaw
        crane.fov+=offset.fov
        crane.updateProjectionMatrix()
      }
      renderer.render(scene,crane)
    }
    if(!document.hidden)time+=dt
    return true
  }
  return {draw,start,get running(){return running}}
}
