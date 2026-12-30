import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {shadow} from '../3d/world.js'
import {pi} from '../port/game.js'

const chrome=0xabb3b5,black=0x181c20,red=0x8b2027,cream=0xf4e7ca,skin=0xb47c58,denim=0x37445a
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.53,side:T.DoubleSide})
// A pebbled finish on the saddle and fabric keeps the rider readable in shade.
const fabric=paint.clone()
fabric.roughness=.89
fabric.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 seam;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n seam=position;')
 shader.fragmentShader='varying vec3 seam;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec3 cell=floor(seam*320.);
  float grain=fract(sin(dot(cell,vec3(12.9898,78.233,32.66)))*43758.54);
  float drape=sin(seam.x*76.+sin(seam.y*17.)+.5*sin(seam.z*58.));
  diffuseColor.rgb*=.94+grain*.125+drape*.071;
 `)
}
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
function chassis(cycle){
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
function person(parent,cycle){
 const root=new T.Group();parent.add(root)
 const {box,bar,part,ball,mesh}=group()
 const shirt=cycle?0xece4d3:0x3c696e
 // Cloth rings follow the waist and shoulders, with a loose hem and small folds.
 const profile=[[.211,-.093],[.212,-.066],[.184,.08],[.197,.19],[.229,.35],[.251,.453],[.214,.491],[.109,.544],[.074,.564]]
 const body=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),48).scale(1,1,.68)
 const pos=body.attributes.position
 for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)+.006*Math.cos(i*1.51+pos.getY(i)*5))
 body.computeVertexNormals();part(body,shirt)
 ball(denim,0,-.01,0,.205,.146,.143)
 bar(skin,[0,.48,0],[0,.657,-.023],.073,.081)
 ball(skin,0,.699,-.02,.122,.155,.134)
 ball(0x231c19,0,.76,.006,.138,.139,.145)
 ball(skin,0,.68,-.149,.019,.033,.023)
 for(const k of [-1,1]){
  ball(black,.052*k,.709,-.136,.016,.005,.008)
  ball(skin,.119*k,.689,0,.016,.035,.021)
 }
 if(cycle){
  part(new T.ConeGeometry(.363,.236,32),0xd2af71,0,.911,-.014)
 }else{
  part(new T.SphereGeometry(.169,28,16,0,2*pi,0,1.91).scale(1,1.05,1.12),cream,0,.77,-.018)
  part(new T.CylinderGeometry(.162,.162,.018,32).scale(1,1,1.12),black,0,.715,-.018)
  part(new T.CylinderGeometry(.17,.17,.019,32).scale(1,1,1.12),red,0,.765,-.018)
  ball(black,0,.777,-.161,.141,.017,.104)
  bar(0x30211b,[-.179,.486,.088],[-.08,.364,.161],.025)
  bar(0x30211b,[-.08,.364,.161],[.116,.108,.182],.025)
  bar(0xc69f72,[-.074,.363,.189],[.076,.17,.203],.004)
  box(0x583224,.085,.104,.164,.351,.24,.105,.035,.05,0,.11)
  box(0x975833,.082,.158,.229,.352,.134,.029,.013,.05,0,.11)
  box(0xccaa6d,.087,.102,.246,.04,.039,.015)
  ball(0x2d504f,0,.524,.066,.116,.046,.055)
 }
 const torso=mesh(root);torso.material=fabric
 const limbs=[]
 for(const k of [-1,1]){
  const pieces=[]
  for(const [c,r,r2] of [[denim,.104,.079],[denim,.075,.054],[shirt,.093,.072],[skin,.052,.034]]){
   bar(c,[0,0,0],[0,1,0],r,r2,14)
   ball(c,0,0,0,r,r*1.9,r)
   ball(c,0,1,0,r2,r2*1.73,r2)
   pieces.push(mesh(root))
  }
  ball(black,0,0,-.045,.068,.057,.144)
  box(0xc2ad90,0,-.036,-.05,.138,.026,.257,.011)
  const foot=mesh(root)
  ball(skin,0,0,0,.043,.044,.062)
  const hand=mesh(root)
  limbs.push({k,pieces,foot,hand})
 }
 const up=vec(0,1,0),delta=vec()
 function link(m,a,b){
  m.position.copy(a);delta.subVectors(b,a)
  m.scale.y=delta.length();m.quaternion.setFromUnitVectors(up,delta.normalize())
 }
 return (ride,phase,pace)=>{
  const y=ride?(cycle?.915:.852):.912+Math.abs(Math.sin(phase))*.03*pace
  torso.position.y=y;torso.rotation.x=ride?-.194:-.05
  for(const {k,pieces,foot,hand} of limbs){
   const step=Math.sin(phase)*k*pace,lift=Math.max(0,k*Math.cos(phase))*pace
   const hip=vec(k*.106,y,ride?.13:0),shoulder=vec(k*.207,y+.442,ride?-.079:-.02)
   const ankle=ride?(cycle?vec(.146*k,.328+.14*step,-.025+.14*k*Math.cos(phase)):vec(k*.183,.314,-.062)):vec(.119*k,.092+.123*lift,-.325*step)
   const knee=ride?vec(k*.186,y-.172,-.219):vec(k*.122,.487+.052*lift,-.042-step*.172-.1*lift)
   const fist=ride?vec(k*.284,1,-.373):vec(.292*k,y-.149,.23*step-.072)
   const elbow=ride?vec(k*.307,y+.201,-.192):vec(k*.269,y+.142,.147*step)
   link(pieces[0],hip,knee);link(pieces[1],knee,ankle)
   link(pieces[2],shoulder,elbow);link(pieces[3],elbow,fist)
   foot.position.copy(ankle);hand.position.copy(fist)
  }
 }
}

export function vehicle(scene,cycle=false){
 const bike=chassis(cycle),carrier=new T.Group(),pose=person(carrier,cycle)
 const shade=shadow(scene,2.26),foot=shadow(scene,1.15)
 const wheels=['front','rear'].map(name=>bike.getObjectByName(name))
 scene.add(bike,carrier)
 function update(p){
  const parked=p.riding?p:p.park
  if(p.riding)for(const wheel of wheels)wheel.rotation.x=-p.roll/.31
  bike.position.set(parked.x,.032,parked.z)
  bike.rotation.set(0,parked.yaw,p.riding?p.lean:-.124,'YXZ')
  shade.position.set(parked.x,.061,parked.z)
  carrier.position.set(p.x,.04,p.z)
  carrier.rotation.set(0,p.yaw,p.riding?p.lean:0,'YXZ')
  foot.visible=!p.riding;foot.position.set(p.x,.064,p.z)
  pose(p.riding,p.roll*(cycle?2.9:3.95),cycle?1:Math.min(1,p.v/2.5))
 }
 update.hide=()=>{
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
