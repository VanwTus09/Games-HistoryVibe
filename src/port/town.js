import * as T from 'three'
import {glow} from '../3d/world.js'
import {docks,markets,buildings,pi} from './game.js'

import {surfaces,weather,canopy} from './materials.js'
const scanned=surfaces()
const timber=0x673426,dark=0x391f22,red=0xad311e,gold=0xefad47,stone=0x928073
const hill=new T.SphereGeometry(1,36,24)
const box=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,8),orb=new T.SphereGeometry(1,10,6),cone=new T.ConeGeometry(1,1,9)
const matte=new T.MeshStandardMaterial({roughness:.92})
const lit=new T.MeshBasicMaterial()
function batch(root){
 const groups=new Map(),dummy=new T.Object3D()
 function piece(geo,colour,x,y,z,w,h,d,rx=0,ry=0,rz=0,bright=false,kind){
  const mat=kind?scanned[kind]:bright?lit:geo===box&&Math.max(w,h,d)>.38?scanned.planks:matte
  const id=geo.id+"-"+mat.id
  if(!groups.has(id))groups.set(id,{geo,mat,bright,items:[]})
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d)
  dummy.updateMatrix()
  groups.get(id).items.push([dummy.matrix.clone(),new T.Color(colour).multiplyScalar(!kind&&mat===scanned.planks?3.1:bright?.61:1)])
 }
 const b=(...args)=>piece(box,...args)
 function rod(c,a,z,r=.028){
  const u=new T.Vector3(...a),v=new T.Vector3(...z),dir=v.clone().sub(u)
  const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize()))
  u.lerp(v,.5);piece(pole,c,u.x,u.y,u.z,r,dir.length(),r,rot.x,rot.y,rot.z)
 }
 function lamp(x,y,z,size=1,c=0xe34c27){
  const s=size
  piece(orb,c,x,y,z,.235*s,.315*s,.235*s,0,0,0,true)
  for(const k of [-1,1]){
   piece(pole,timber,x,y+.31*k*s,z,.102*s,.06*s,.102*s)
   piece(pole,0xffc35a,x,y+.18*k*s,z,.202*s,.027*s,.202*s,0,0,0,true)
  }
  piece(pole,red,x,y-.46*s,z,.028*s,.27*s,.028*s)
 }
 function finish(){
  for(const {geo,mat,bright,items} of groups.values()){
   const obj=new T.InstancedMesh(geo,mat,items.length)
   items.forEach(([matrix,c],i)=>{obj.setMatrixAt(i,matrix);obj.setColorAt(i,c)})
   obj.castShadow=!bright;obj.receiveShadow=!bright;root.add(obj)
  }
 }
 return {b,rod,piece,lamp,finish}
}
// Loft the keel and gunwales along a curved waterline. All boats share one hull.
function buildHull(){
 const positions=[],colors=[],uv=[],indices=[]
 function strip(a,b,color){
  const c=new T.Color(color).multiplyScalar(2.65)
  for(let i=0;i<=40;i++){
   const u=i/20-1,w=.87-.56*u*u-.23*u**6,rise=.42*u*u
   const n=positions.length/3
   for(const [x,y] of [a,b]){
    positions.push(x*w,y+rise,u*2.53)
    colors.push(c.r,c.g,c.b);uv.push(u*1.2,y+x*.3)
   }
   if(i)indices.push(n-2,n-1,n,n,n-1,n+1)
  }
 }
 for(const k of [-1,1]){
  const curve=[[0,-.08],[.54,.01],[.86,.17],[.97,.34],[1,.47],[.92,.47],[.77,.22],[0,.22]]
  const paint=[dark,timber,0xac5637,timber,0xeab46a,dark,0xaa6642]
  for(let j=0;j<paint.length;j++){
   const pt=([x,y])=>[x*k,y]
   strip(pt(curve[j]),pt(curve[j+1]),paint[j])
  }
 }
 for(const k of [-1,1]){
  const n=positions.length/3
  positions.push(-.08,.89,2.53*k,.08,.89,2.53*k,0,.34,2.53*k)
  for(let j=0;j<3;j++)colors.push(.52,.26,.14)
  uv.push(0,0,.1,0,.05,.25);indices.push(n,n+1,n+2)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 return new T.Mesh(g,new T.MeshStandardMaterial({map:scanned.planks.map,normalMap:scanned.planks.normalMap,
  vertexColors:true,side:T.DoubleSide,roughness:.92}))
}
const hull=buildHull()
export function vessel(scene,junk){
 const root=new T.Group();scene.add(root)
 const {b,piece,rod,lamp,finish}=batch(root)
 const shell=hull.clone();shell.castShadow=shell.receiveShadow=true;root.add(shell)
 for(let i=-4;i<=4;i++){
  const u=i/5,w=.85-.56*u*u-.23*u**6,h=.42*u*u
  if(junk)for(const k of [-1,1]){
   piece(pole,gold,k*w,.63+h,i*.504,.022,.37,.022)
   if(i<4){
    const v=(i+1)/5
    rod(timber,[k*w,.81+h,i*.504],[k*(.85-.56*v*v-.23*v**6),.81+.42*v*v,(i+1)*.504],.036)
   }
  }
  if(i%2===0)b(0xad7246,0,.29+h,i*.504,w*1.78,.09,.29)
 }
 if(!junk){
  for(const k of [-1,1]){
   const pin=new T.Group()
   pin.position.set(.73*k,.33,.18);root.add(pin);pin.name='paddle'+k
   const handle=new T.Mesh(pole,new T.MeshStandardMaterial({color:timber}))
   handle.scale.set(.047,2.14,.047);handle.rotation.z=k*1.11;handle.position.set(k*.53,-.26,0)
   const blade=new T.Mesh(box,new T.MeshStandardMaterial({color:0xa47349}))
   blade.scale.set(.078,.75,.27);blade.rotation.z=k*1.11;blade.position.set(k*1.34,-.664,0)
   pin.add(handle,blade)
  }
  rod(timber,[0,.3,-2],[0,1.6,-2],.045);lamp(0,1.38,-2,.87)
  b(timber,0,.46,1.54,1.24,.32,.68)
 }else{
  b(timber,0,.67,1.2,1.55,.8,1.6)
  for(const k of [-1,1]){
   for(let j=-2;j<=2;j++)b(0xffc067,k*.781,.87,1.18+j*.28,.04,.22,.15)
   b(0x88251c,0,1.27,1.2+k*.47,2,.08,1,-k*.26)
   rod(timber,[0,3.6,-.7],[k*.87,.8,-.32],.017)
  }
  b(dark,0,1.1,1.2,1.94,.15,1.94)
  for(let i=0;i<2;i++){
   const h=i?3.44:4.45,z=i?1:-.73
   piece(pole,dark,0,h*.5,z,.044,h,.044)
   for(let j=0;j<8;j++){
    const w=1.67-j*j*.014,y=1.27+j*(h-1.43)/8
    b(i?0xf4ba68:0xc34a26,.16*Math.sin(j*.47),y,z-.25,.035,(h-1.43)/8+.03,w)
    b(timber,.16*Math.sin(j*.47),y+.13,z-.25,.045,.032,w+.045)
   }
   rod(dark,[0,h,z],[0,.45,i?2.22:-2.22],.014)
   b(red,0,h,z+.24,.04,.17,.55)
  }
 }
 finish();return root
}
export function town(scene){
 let seed=1618
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const pick=list=>list[Math.floor(rnd()*list.length)]
 const {b,rod,piece,lamp,finish}=batch(scene)
 const panel=(kind,c,x,y,z,w,h,d,r=0)=>piece(box,c,x,y,z,w,h,d,r,0,0,false,kind)
 scene.background=new T.Color(0xc4b3a3)
 scene.fog=new T.FogExp2(0xbda493,.015)
 const skyTick=weather(scene),foliage=canopy(scene,rnd)
 b(stone,0,-.72,-15.5,120,1.36,49)
 for(let i=-40;i<=40;i++)b(pick([stone,0xa0947e,0x797768]),i*1.49,-.39,8.8,1.47,.78,.4)
 panel('street',0xf1d9bd,0,-.061,-15.55,119,.12,48.7)
 function sign(x,y,z,text,w,h,background='#552b1d'){
  const sheet=document.createElement('canvas')
  sheet.width=512;sheet.height=152
  const ctx=sheet.getContext('2d')
  ctx.fillStyle=background;ctx.fillRect(0,0,512,152)
  ctx.strokeStyle=ctx.fillStyle='#ffda89';ctx.lineWidth=6;ctx.strokeRect(6,6,500,140)
  ctx.lineWidth=2;ctx.strokeRect(15,15,482,122)
  ctx.font='bold 85px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,80,435)
  const texture=new T.CanvasTexture(sheet);texture.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}))
  mesh.position.set(x,y,z);scene.add(mesh)
 }
 sign(0,4.78,-9.48,'HỘI AN',3.88,1.03)
 for(const [x,text] of [[-9,'Tơ Lụa'],[9,'Trầm Hương'],[-21,'Trà Quán'],[21,'Gốm Mộc'],[40,'Kho Đông'],[-40,'Bến Tây']]){
  sign(x,2.59,-4.32,text,2.31,.68,x<0?'#613627':'#1b4142')
 }
 function roof(x,y,z,w,d,c){
  const a=Math.atan2(d*.31,d*.5)
  for(const s of [-1,1]){
   panel('tile',0xb9aa9d,x,y+d*.155,z+s*d*.25,w,.15,d*.59,s*a)
   b(timber,x,y-.05,z+s*d*.5,w+.1,.18,.17)
   for(let j=-w/2;j<=w/2;j+=.19)piece(pole,0x664a3b,x+j,y,z+s*d*.5,.078,.21,.078,pi/2+s*a)
  }
  b(0x592d26,x,y+d*.31+.11,z,w+.42,.23,.21)
  for(const s of [-1,1])b(0x613526,x+s*w*.49,y+d*.31+.22,z,.76,.14,.24,0,0,s*.42)
 }
 function house(x,z,high){
  const h=high?5.84:3.28,c=pick([0xe8a039,0xeba63a,0xffce7b,0xe49945,0xd58445,0xf2c064,0x92ad99])
  panel('wall',pick([0xffefdd,0xeee6b6,0xe3cbaa,0xa8caca]),x,h/2,z,5.98,h,7.72)
  roof(x,h,z,6.04,8.76,pick([0x77372e,0x514049,0x903c26]))
  for(const s of [-1,1]){
   const f=z+s*3.89
   b(timber,x,2.93,f,5.94,.18,.22)
   for(const j of [-2.8,-1.4,0,1.4,2.8])b(timber,x+j,1.49,f,.15,3,.19)
   for(const j of [-2.1,-.7,.7,2.1]){
    b(dark,x+j,1.31,f,1.23,2.55,.11)
    const colour=pick([0x673125,0x23454a,0x803d29])
    b(colour,x+j,.49,f+s*.1,1.17,.9,.12)
    b(0xffb855,x+j,1.84,f+s*.1,1.15,1.16,.04)
    for(let k=-2;k<=2;k++)b(colour,x+j+k*.21,1.82,f+s*.17,.061,1.24,.075)
    for(let k=-1;k<=1;k++)b(colour,x+j,1.84+k*.42,f+s*.17,1.22,.064,.09)
    if(high){
     b(0x402c28,x+j,4.45,f,1.08,1.69,.16)
     for(const k of [-1,1])b(0x305054,x+j+k*.285,4.42,f+.12*s,.45,1.48,.12)
    }
   }
   b(0x794434,x,3.09,f+s*.43,5.98,.16,1.26,s*.22)
   if(high){
    b(timber,x,3.36,f+s*.43,5.98,.13,1.27)
    b(timber,x,4.17,f+s,5.98,.12,.12)
    for(let i=-10;i<=10;i++)b(timber,x+i*.28,3.78,f+s,.058,.83,.068)
    for(const j of [-2.79,2.79])b(timber,x+j,4.63,f+s*.89,.12,2.6,.13)
   }
   for(const j of [-2.46,2.46])lamp(x+j,2.39,f+s*.92,1.15,pick([0xe12e17,0xffb630,0xff6029]))
  }
  for(const side of [-1,1]){
   for(const j of [-3.72,0,3.72])b(timber,x+side*2.97,h*.5,z+j,.16,h,.19)
   for(const k of high?[1.68,4.38]:[1.68])for(const j of [-1.74,1.74]){
    b(dark,x+side*3,k,z+j,.14,1.44,1.76)
    for(let v=-3;v<=3;v++)b(0x9f6844,x+side*3.1,k,z+j+v*.24,.06,1.42,.075)
   }
  }
 }
 for(const {x,z} of buildings)house(x,z,rnd()>.33)
 for(let i=-10;i<=10;i++)house(i*6,-44,i%3!==0)
 for(let j=0;j<3;j++){
  const w=13-j*3
  roof(0,6.2+j*3,-45,w,6.4,0x493535)
  b(red,0,7+j*3,-45,w-3,3.3,3)
  for(const s of [-1,1])b(timber,s*w*.37,7+j*3,-45,.2,4,.24)
 }
 for(const s of [-1,1]){
  b(red,4.4*s,2.8,-10,.5,5.6,.5)
  for(const y of [.3,4.5,5.2])b(gold,4.4*s,y,-10,.67,.22,.65)
  lamp(s*3.37,3.8,-9.65,1.68)
 }
 b(red,0,4.88,-10,10.7,.68,.64)
 roof(0,5.32,-10,11.5,3.95,0x403b3a)
 for(const z of [-33,-23,-13,-3,7]){
  let last
  for(let i=-9;i<=9;i++){
   const x=i*1.29,y=4.75+.013*x*x+.16*Math.sin(z+x)
   const v=[x,y,z+.08*x]
   if(last)rod(timber,last,v,.019)
   if(i!==0&&i%2===0)lamp(x,y-.31,v[2],1.1,pick([0xe6311e,0xffaa27,0xff6439]))
   last=v
  }
  for(const s of [-1,1])piece(pole,timber,11.6*s,3.31,z+s*.93,.08,6.62,.08)
 }
 function tree(x,z){
  const h=3.4+rnd()*1.8
  piece(pole,0x653f2a,x,h/2,z,.22,h,.22)
  for(let i=0;i<12;i++){
   const a=i*2.4,r=rnd()*2.4
   const dx=x+r*Math.cos(a),dz=z+r*Math.sin(a)
   rod(0x73412b,[x,h*.5,z],[dx,h,dz],.082)
   foliage(dx,h+.52,dz)
  }
 }
 for(const s of [-1,1]){
  // Silk pennants, woven baskets and fruit vendors on both sides of the central pier.
  for(const x of [5.65,25,46]){
   piece(pole,timber,s*x,2.4,7.7,.056,4.9,.056)
   b(timber,s*x,4.58,7.7,1.24,.069,.075)
   b(s<0?0x9b2618:0x1e6265,s*x,3.35,7.7,.95,2.4,.045)
   for(const h of [2.27,4.44])b(0xfcb54a,s*x,h,7.7,.95,.073,.067)
   piece(pole,gold,s*x,3.35,7.75,.315,.04,.315,pi/2)
   b(red,s*x,3.35,7.8,.31,.31,.032,0,0,pi/4)
  }
  for(const x of [6.61,13.5,23.6,45]){
   const z=x===6.61?3.85:1.6
   piece(pole,timber,s*x,1.36,z,.062,2.86,.062)
   piece(cone,s<0?0xd54b23:0xd68620,s*x,2.66,z,1.78,.72,1.78)
   piece(cone,0xf3b245,s*x,2.9,z,.69,.29,.69)
   piece(pole,timber,s*x,3.03,z,.051,.26,.051)
   for(const k of [-1,0,1]){
    const mx=s*x+k*.83
    piece(pole,0x8a5031,mx,.33,z,.39,.67,.39)
    piece(pole,0xd09241,mx,.65,z,.408,.074,.408)
    for(let j=0;j<14;j++)piece(orb,[0xeb8112,0x93b43d,0xc93816][k+1],mx+Math.cos(j*2.4)*j*.021,.86-j*.014,z+Math.sin(j*2.4)*j*.021,.11,.106,.11)
   }
  }
  for(const x of [7,28,49])tree(s*x,7.35)
  for(const z of [-34,-17,6])tree(57*s,z)
  for(const x of [10,23,44])tree(s*x,-33)
 }
 function crate(x,y,z,w){
  b(0xb17543,x,y+w*.5,z,w,w,w)
  for(const s of [-1,1]){
   b(timber,x,y+w*(s===1?.94:.06),z,w*1.05,w*.092,w*1.054)
   b(0x845028,x+s*w*.36,y+w*.5,z,w*.072,w,w*1.05)
   b(0x79492b,x,y+w*.5,z+s*w*.51,w*1.19,w*.09,.042,0,0,.77)
  }
 }
 for(const x of docks){
  for(let j=0;j<20;j++)panel('planks',pick([0xedd0a9,0xcdc2aa,0xffeace,0xceb7a2]),x,-.13,9+j*.39,4.85,.255,.377)
  for(const k of [-1,1]){
   for(const z of [9.2,12.9,16.4]){
    piece(pole,timber,x+k*2.36,-.52,z,.14,2.48,.14)
    for(let i=0;i<3;i++)piece(pole,0xcf9955,x+k*2.36,.28+i*.087,z,.16,.058,.16)
   }
   crate(x+k*3.3,0,7,1.06);crate(x+k*4.43,0,7,.86)
   if(k<0)crate(x+k*3.32,1.06,7,.75)
   piece(pole,timber,x+k*2.47,1.8,9,.115,3.85,.115)
   b(dark,x+k*2.47,3.64,9,1.06,.13,.16)
   lamp(x+k*2.14,3.09,9,1.42);glow(scene,x+k*2.14,3.09,9,2.15,0xff7c23,.39)
  }
 }
 for(const [i,{x,z}] of markets.entries()){
  const y=z-1.38,c=[0xb52521,0x147373,0xb57328][i]
  for(const s of [-1,1])for(const k of [-1,1])b(timber,x+2*s,1.35,y+.78*k,.1,2.7,.1)
  b(timber,x,.47,y,4.2,.94,1.55)
  for(let j=-4;j<=4;j++){
   b(j%2===0?c:0xffdf9c,x+j*.5,2.76,y,.5,.11,2.48,.22)
   b(j%2===0?c:0xffdf9c,x+j*.5,2.33,y+1.18,.5,.36,.066)
   if(!i)piece(pole,pick([red,0xdb842b,0x439184]),x+j*.42,1.12,y,.165,.88,.165,pi/2)
   else piece(orb,i===1?0x82b4ac:0xd9a869,x+j*.42,1.15,y,.2,.29,.22)
  }
 }
 for(let i=0;i<67;i++){
  const a=i*.43,r=76+rnd()*34
  piece(hill,pick([0x557b77,0x427376,0x41667a]),Math.cos(a)*r,0,Math.sin(a)*r,17+rnd()*16,6+rnd()*9,17+rnd()*9)
 }
 b(0x668457,0,-.86,55,170,2,10)
 for(let i=-15;i<=15;i++){
  const x=i*5,h=i%4===0?5.7:3.2+rnd(),z=54+rnd()*.62
  panel('wall',pick([0xc6986e,0xcda983,0xe3c492]),x,h/2,z,5,h,5.8)
  roof(x,h,z,5.36,6,0x77574b)
  for(const k of [-1,1]){
   b(timber,x+k*2.26,h*.5,z-2.94,.21,h,.24)
   b(dark,x+k*1.12,h*.42,z-2.94,1.7,h*.74,.11)
   if(h>5)b(timber,x+k*1.1,h-.71,z-2.97,1.69,.84,.16)
  }
  if(i%3!==0){
   rod(timber,[x,0,50],[x+.4,4.7,49.8],.173)
   for(const k of [-1,0,1])foliage(x+k,3.74+rnd()*1.65,50)
  }
 }
 for(const x of [-3.7,3.7,-6,6,-37,38]){
  for(let i=0;i<7;i++){
   const u=x+rnd()*1.56,v=9.4+rnd()*2.4
   piece(pole,0x45744b,u,-.53,v,.24,.02,.24)
   if(i%3===0)piece(orb,0xf8a4b7,u,-.44,v,.102,.13,.1)
  }
 }
 finish()
 const ships=[]
 for(const [x,z,k] of [[-20,41,1],[27,43,1],[-61,23,1],[61,33,1],[-10,13,0],[14,14,0],[-30,13,0],[31,13,0]]){
  const s=vessel(scene,k);s.position.set(x,-.57,z);s.rotation.y=1.25+rnd()*.89;s.scale.setScalar(k?4.9:1.6);ships.push(s)
 }
 const boat=vessel(scene,false)
 const moored=docks.map(x=>{
  const o=vessel(scene,false)
  o.position.set(x,-.41,20);o.rotation.y=-pi/2;return o
 })
 const hoop=new T.Mesh(new T.TorusGeometry(2.52,.12,8,48),new T.MeshBasicMaterial({color:0xffcb19}))
 scene.add(hoop)
 glow(hoop,0,2.5,0,2,0xffbc1e,.62)
 const birds=new T.Group()
 for(let i=0;i<14;i++){
  const g=new T.Group(),m=new T.MeshBasicMaterial({color:0x46383b})
  for(const k of [-1,1]){const wing=new T.Mesh(box,m);wing.position.x=k*.34;wing.scale.set(.73,.06,.18);g.add(wing)}
  g.position.set(rnd()*30,12+rnd()*5,rnd()*12-39);birds.add(g)
 }
 scene.add(birds)
 const spray=new T.Group();scene.add(spray)
 const foam=new T.MeshBasicMaterial({color:0xfff3d3,transparent:true,opacity:.69,depthWrite:false})
 for(let i=0;i<38;i++)spray.add(new T.Mesh(orb,foam))
 return (p,t,race,speed)=>{
  spray.visible=p.boat&&speed>0
  if(spray.visible){
   spray.rotation.y=p.yaw;spray.position.set(p.x,-.53,p.z)
   spray.children.forEach((o,i)=>{
    const a=(i*.618+t*.92)%1
    o.position.set((i%2?-1:1)*(.7+1.32*a+.16*Math.sin(i)),0,-1.35+6*a)
    o.scale.set(.1*(1-a),.043,.38*(1-a))
   })
  }
  for(const k of [-1,1]){
   const paddle=boat.getObjectByName('paddle'+k)
   paddle.rotation.y=k*(.38+(spray.visible?.52*Math.sin(t*5.5):0))
   paddle.rotation.z=spray.visible?k*.24*Math.cos(t*5.5):0
  }
  hoop.visible=!!race
  if(race){const v=race.path[race.index];hoop.position.set(v.x,.2,v.z);hoop.rotation.y=Math.atan2(p.x-v.x,p.z-v.z)}
  skyTick(p,t)
  ships.forEach((o,i)=>{o.position.y=-.49+.08*Math.sin(t+i);o.rotation.z=.03*Math.sin(t*1.2+i)})
  boat.visible=p.boat
  moored.forEach(o=>o.visible=!p.boat||Math.abs(o.position.x-p.x)>5||p.z>24)
  boat.position.set(p.x,-.41+.036*Math.sin(t*3),p.z)
  boat.rotation.y=p.boat?p.yaw:-pi/2;boat.rotation.z=.046*Math.sin(t*2.6)
  birds.position.x=Math.sin(t*.08)*44-14
  birds.children.forEach((g,i)=>{g.children[0].rotation.z=-(g.children[1].rotation.z=.52*Math.sin(t*4+i))})
 }
}
