import * as T from 'three'
import {clamp} from '../port/game.js'
import {blocked,jumpHeight} from './drive.js'

export function followCamera(camera){
 const focus=new T.Vector3(),goal=new T.Vector3()
 let arm=0,shoulder=0,zoom=2.57,tilt=.22
 addEventListener('wheel',e=>{
  if(e.target===document.querySelector('body>canvas'))zoom=clamp(zoom+e.deltaY*.002,1.05,4.4)
 },{passive:true})
 return (p,yaw,pitch,dt)=>{
  const landing=jumpHeight(p.jump)*.58
  const near=clamp((2.5-zoom)/1.48,0,1)
  const height=p.riding?1.41:1.35+.23*near+landing
  goal.set(p.x,height,p.z)
  const cut=!arm||goal.distanceTo(focus)>3
  const ease=rate=>cut?1:1-Math.exp(-rate*dt)
  focus.lerp(goal,ease(p.riding?15:13))
  const a=Math.sin(yaw),b=Math.cos(yaw)
  const back=p.riding?4.38+.046*Math.abs(p.v):zoom
  const offset=p.riding?.26:.42-.26*near
  shoulder+=(offset-shoulder)*ease(9)
  tilt+=(pitch+(p.riding?.046:.128-.126*near)-tilt)*ease(17)
  const x=a*back+b*shoulder,z=b*back-a*shoulder
  let max=back
  for(let d=.13;d<back;d+=.12){
   const tx=focus.x+x*d/back,tz=focus.z+z*d/back
   if(tz<7&&Math.abs(tx)<54&&blocked(tx,tz,.14)){
    max=Math.max(.57,d-.14);break
   }
  }
  arm=Math.min(max,arm+(max-arm)*ease(7))
  camera.position.set(focus.x+x*arm/back,focus.y+arm*Math.tan(pitch),focus.z+z*arm/back)
  camera.rotation.set(-tilt,yaw,0,'YXZ')
  camera.updateMatrixWorld()
 }
}
