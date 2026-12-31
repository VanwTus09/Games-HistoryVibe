import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {shadow} from '../3d/world.js'
import {surfaceHeight,angle} from './drive.js'
import {enamel} from './market.js'
import {places} from './life.js'
import {dist} from '../port/game.js'

// Reuse the same props as timed incidents move between stalls.
function streetProps(scene){
 const items=[new T.Group(),new T.Group(),new T.Group()]
 scene.add(...items)
 const leather=new T.MeshStandardMaterial({color:0x713d24,roughness:.85})
 const orange=new T.MeshStandardMaterial({color:0xf39520,roughness:.72})
 const cane=new T.MeshStandardMaterial({color:0xac6532,roughness:.9})
 const fruit=new T.SphereGeometry(.074,12,9)
 function part(parent,shape,mat,x,y,z){
  const m=new T.Mesh(shape,mat)
  m.castShadow=true;m.receiveShadow=true;m.position.set(x,y,z)
  parent.add(m);return m
 }
 const fold=new T.BoxGeometry(.245,.027,.157)
 part(items[0],fold,leather,0,.018,0).rotation.y=.4
 part(items[0],fold,leather,0,.043,.021).rotation.y=.24
 part(items[0],new T.BoxGeometry(.158,.007,.119),new T.MeshStandardMaterial({color:0xf2e6b2}),.101,.03,0)
 for(let i=0;i<2;i++){
  const tray=items[i+1]
  for(let j=0;j<7;j++){
   const ring=new T.TorusGeometry(.244+.014*j,.019,5,24)
   part(tray,ring,cane,0,.036+j*.031,0).rotation.x=Math.PI/2
  }
  for(let j=0;j<17;j++){
   const t=j*2.4,r=i?.061*Math.sqrt(j):.135+j*.062
   part(tray,fruit,orange,Math.cos(t)*r,i?.39-r*.55:.076,Math.sin(t)*r)
  }
 }
 return event=>{
  items.forEach((m,i)=>{m.visible=event?.kind===i})
  if(!event)return
  const {x,z}=places[event.at]
  items[event.kind].position.set(x,surfaceHeight(x,z)+.009,z)
 }
}

export function locals(scene,asset,seller){
 const showEvent=streetProps(scene)
 const mai=seller(6,false)
 const regulars=[[20.76,-.59,4],[46.5,5.9,0]].map(([x,z,color],i)=>{
  const root=clone(asset.root),mixer=new T.AnimationMixer(root)
  const start=i?Math.PI:0,y=surfaceHeight(x,z)
  root.getObjectByName('Body').material=asset.clothes[color]
  root.position.set(x,y+.008,z)
  root.rotation.y=start
  root.scale.setScalar(.96+i*.043)
  scene.add(root)
  shadow(scene,.94).position.set(x,y+.005,z)
  mixer.clipAction(asset.clips['idle-subtle']).play()
  return (time,p)=>{
   const facing=dist(root.position,p)<5?Math.atan2(p.x-x,p.z-z):start
   root.rotation.y+=angle(facing-root.rotation.y)*.12
   mixer.setTime(time*(1+i*.05)+i*.57)
  }
 })
 enamel(scene,20.75,1.57,-2.15,1.08,.32,'SỬA XE','#214241','#fff7d5','VÁ ÉP   •   THAY NHỚT')
 return (time,p,life)=>{
  showEvent(life.event)
  mai({x:-31.75,z:-37.57,yaw:.16},time)
  regulars.forEach(fn=>fn(time,p))
 }
}
