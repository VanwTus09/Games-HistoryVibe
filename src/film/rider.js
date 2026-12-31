import * as T from 'three'
import {human} from './human.js'
import {surfaceHeight} from './drive.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {shadow} from '../3d/world.js'
import {pi} from '../port/game.js'

const chrome=0xabb3b5,black=0x181c20,cream=0xf4e7ca
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.53,side:T.DoubleSide})
const vec=(...a)=>new T.Vector3(...a)
function group(parts=[]){
 function part(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  if(g.index)g=g.toNonIndexed()
  g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)))
  g.translate(x,y,z)
  const a=g.getAttribute('position'),rgb=new T.Color(c),arr=new Float32Array(a.count*3)
  for(let i=0;i<a.count;i++)rgb.toArray(arr,i*3)
  g.setAttribute('color',new T.BufferAttribute(arr,3))
  parts.push(g)
 }
 const box=(c,x,y,z,w,h,d,r=.01,...rot)=>part(new RoundedBoxGeometry(w,h,d,1,r),c,x,y,z,...rot)
 const ball=(c,x,y,z,w,h,d,...rot)=>part(new T.SphereGeometry(1,18,12).scale(w,h,d),c,x,y,z,...rot)
 function bar(c,a,b,r,r2=r,n=10){
  const p=vec(...a),q=vec(...b),dir=q.clone().sub(p)
  const g=new T.CylinderGeometry(r2,r,dir.length(),n)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),dir.normalize()))
  p.lerp(q,.5);part(g,c,p.x,p.y,p.z)
 }
 const ring=(c,x,y,z,r,t)=>part(new T.TorusGeometry(r,t,8,32),c,x,y,z,0,pi/2)
 function mesh(parent){
  const m=new T.Mesh(mergeGeometries(parts),paint)
  m.castShadow=m.receiveShadow=true
  parent.add(m);parts=[];return m
 }
 return {box,part,ball,bar,ring,mesh}
}
function chassis(cycle,patrol=false){
 const red=patrol?0xe7e0ce:0x8b2027
 const root=new T.Group()
 const {ring,box,bar,ball,part,mesh}=group()
 for(const k of [-1,1]){
  const z=k*.581
  const {ring,bar:spoke,mesh:wheelMesh}=group()
  ring(black,0,.31,z,cycle?.293:.267,cycle?.017:.043)
  ring(chrome,0,.31,z,cycle?.274:.217,.012)
  spoke(chrome,[-.068,.31,z],[.068,.31,z],cycle?.036:.079)
  for(let j=0;j<20;j++){
   const a=j*pi/10,r=cycle?.271:.22
   spoke(chrome,[j%2?.031:-.031,.31,z],[0,.31+Math.sin(a)*r,z+Math.cos(a)*r],.004,.004,4)
  }
  const wheel=wheelMesh(root);wheel.position.set(0,.31,z);wheel.geometry.translate(0,-.31,-z)
  wheel.name=k<0?'front':'rear'
  part(new T.TorusGeometry(.338,.021,6,26,2.37).rotateZ(.4),cycle?black:cream,0,.31,z,0,pi/2)
  for(const s of [-1,1]){
   bar(chrome,[s*.057,.31,z],[s*.046,k<0?.974:.692,k<0?-.405:.34],cycle?.014:.023)
   if(!cycle)bar(black,[s*.057,.31,z],[s*.052,.549,k<0?-.519:.442],.031)
   if(k===1)bar(chrome,[s*.075,.31,z],[s*.075,.34,-.054],cycle?.013:.032)
  }
 }
 bar(black,[0,.84,-.42],[0,1.019,-.409],.027)
 bar(chrome,[-.312,1,-.411],[.312,1,-.411],.017)
 for(const k of [-1,1]){
  bar(black,[.205*k,1,-.411],[.342*k,.986,-.367],.024)
  bar(chrome,[k*.11,.99,-.42],[k*.206,1,-.413],.022)
 }
 if(cycle){
  bar(0x365d5c,[0,.84,-.426],[0,.308,.027],.022)
  bar(0x365d5c,[0,.716,-.405],[0,.471,.078],.019)
  bar(black,[0,.292,.023],[0,.856,.18],.021)
  bar(black,[0,.845,.176],[0,.305,.58],.015)
  ball(black,0,.858,.19,.124,.042,.147)
  box(chrome,0,.672,.541,.22,.023,.31)
  ring(black,.031,.307,.031,.097,.012)
 }else{
  ball(red,0,.587,.228,.185,.174,.467,.119)
  box(black,0,.76,.253,.339,.142,.758,.065,-.051)
  box(red,0,.669,.475,.326,.153,.461,.059)
  box(0xf32f14,0,.681,.706,.246,.087,.056,.025)
  box(black,0,.602,.764,.211,.169,.027,.01,.23)
  box(cream,0,.598,.788,.186,.137,.015,.009,.23)
  const card=document.createElement('canvas');card.width=192;card.height=134
  const ink=card.getContext('2d')
  ink.fillStyle='#e2dcc2';ink.fillRect(0,0,192,134)
  ink.fillStyle='#151716';ink.textAlign='center';ink.font='bold 56px sans-serif'
  ink.fillText('92-H1',96,56);ink.fillText('20 00',96,118)
  const plate=new T.Mesh(new T.PlaneGeometry(.176,.125),new T.MeshBasicMaterial({map:new T.CanvasTexture(card)}))
  plate.rotation.x=.23;plate.position.set(0,.598,.803);root.add(plate)
  box(0x8a1017,0,.684,.743,.225,.067,.026,.011)
  for(let i=-4;i<=4;i++)box(0xff4120,i*.023,.69,.759,.012,.047,.015,.002)
  for(const k of [-1,1]){
   box(0xf09824,.164*k,.675,.679,.062,.065,.08,.022)
   bar(chrome,[.132*k,.805,.467],[.164*k,.848,.69],.014)
   bar(chrome,[.201*k,1,-.42],[.311*k,1.232,-.475],.009)
   ball(black,.327*k,1.245,-.47,.074,.049,.025)
   ball(chrome,.327*k,1.245,-.454,.066,.043,.02)
   bar(black,[.072*k,.225,-.09],[.23*k,.225,-.09],.028)
  }
  bar(chrome,[-.164,.848,.69],[.164,.848,.69],.014)
  box(red,0,.965,-.438,.386,.162,.191,.062)
  box(0xfff5ce,0,.97,-.538,.222,.111,.048,.028)
  box(cream,0,.641,-.309,.289,.533,.123,.052,-.42)
  box(red,0,.486,-.114,.155,.42,.133,.064,-.75)
  box(chrome,0,.334,-.026,.238,.213,.283,.052)
  for(let j=0;j<6;j++)box(black,0,.285+j*.022,-.173,.191,.011,.09)
  bar(chrome,[.151,.206,-.15],[.151,.265,.753],.047,.061)
  bar(black,[.151,.265,.75],[.151,.265,.764],.039)
 }
 mesh(root)
 return root
}
export function vehicle(scene,asset,cyclist=0){
 const cycle=cyclist>0
 const bike=chassis(cycle,cyclist<0),carrier=new T.Group()
 const shade=shadow(scene,2.26),foot=shadow(scene,1.15)
 const wheels=['front','rear'].map(name=>bike.getObjectByName(name))
 scene.add(bike,carrier)
 const pose=human(carrier,asset,cyclist)
 function update(p,dt=0){
  const parked=p.riding?p:p.park
  if(p.riding)for(const wheel of wheels)wheel.rotation.x=-p.roll/.31
  bike.position.set(parked.x,.032,parked.z)
  bike.rotation.set(0,parked.yaw,p.riding?p.lean:-.124,'YXZ')
  shade.position.set(parked.x,.061,parked.z)
  carrier.position.set(p.x,p.riding?.032:surfaceHeight(p.x,p.z),p.z)
  carrier.rotation.set(0,p.yaw,p.riding?p.lean:0,'YXZ')
  foot.visible=!p.riding
  foot.position.set(p.x,carrier.position.y+.004,p.z)
  foot.material.opacity=.49*(p.jump?1-.83*Math.sin(p.jump*2.82):1)
  pose(p,dt)
 }
 if(!cyclist){
  const load=group(),rack=group()
  load.box(0xbb8b57,0,.965,.52,.52,.31,.39,.02)
  for(const k of [-1,1]){
   load.box(0x573c25,.16*k,.968,.52,.024,.321,.405)
   rack.bar(0xbd852e,[.182*k,.24,.55],[.182*k,.675,.36],.038)
   rack.bar(chrome,[.17*k,.73,.25],[.17*k,.84,.77],.018)
  }
  rack.bar(chrome,[-.17,.84,.77],[.17,.84,.77],.018)
  const parcel=load.mesh(bike),kit=rack.mesh(bike)
  update.gear=s=>{parcel.visible=!!s.job||s.stock;kit.visible=s.tuned}
 }
 if(cyclist<0){
  const lamp=new T.Mesh(new T.CylinderGeometry(.066,.071,.12,12),new T.MeshBasicMaterial({color:0xff2400}))
  lamp.position.set(.205,1.09,-.4);bike.add(lamp)
  update.flash=t=>lamp.material.color.set(Math.sin(t*12)>0?0xff1a00:0x1555ff)
 }
 update.inspect=pose.inspect
 update.hide=()=>{
  pose.hide?.()
  for(const part of [carrier,bike,foot,shade])part.visible=false
 }
 update.show=p=>{
  for(const part of [carrier,bike,shade])part.visible=true
  update(p)
 }
 return update
}
export function parked(scene,x,z,a){
 const bike=chassis(true)
 bike.position.set(x,.03,z);bike.rotation.set(0,a,.14,'YXZ')
 scene.add(bike)
}
