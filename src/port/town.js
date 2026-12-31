import * as T from 'three'
import {glow} from '../3d/world.js'
import {docks,markets,buildings,pi} from './game.js'

import {shops} from './shops.js'
import {surfaces,weather,canopy} from './materials.js'
const scanned=surfaces()
const timber=0x673426,dark=0x391f22,red=0xad311e,gold=0xefad47,stone=0x928073
const hill=new T.SphereGeometry(1,36,24)
const box=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,8),orb=new T.SphereGeometry(1,10,6)
const matte=new T.MeshStandardMaterial({roughness:.92})
const lit=new T.MeshBasicMaterial()
// Silk panels bow between dark ribs, with a warm light diffusing through the centre.
const shade=new T.LatheGeometry([[.078,-.289],[.158,-.246],[.222,-.135],[.245,0],[.222,.135],[.158,.246],[.078,.289]].map(v=>new T.Vector2(...v)),80)
const fabric=[]
for(let i=0;i<shade.attributes.position.count;i++){
 const a=shade.attributes.position
 const rib=Math.abs(Math.sin(Math.atan2(a.getX(i),a.getZ(i))*8))
 const k=(rib<.09?.49:1)*(.98-.65*Math.abs(a.getY(i))/.29)
 fabric.push(k,k*(1.12+rib*.36),k)
}
shade.setAttribute('color',new T.Float32BufferAttribute(fabric,3))
const silk=new T.MeshBasicMaterial({vertexColors:true})
const ribs=new T.LatheGeometry([[.22,0],[.275,.036],[.372,.39],[.39,.555],[.41,.587],[.40,.62],[.36,.623],[.31,.43]].map(v=>new T.Vector2(...v)),48)
const weave=[]
for(let i=0;i<ribs.attributes.position.count;i++){
 const k=Math.floor(i/8)%2?.64:1
 weave.push(k,k,k)
}
ribs.setAttribute('color',new T.Float32BufferAttribute(weave,3))
const awning=new T.LatheGeometry([[1.68,-.15],[1.72,0],[1.59,.086],[.89,.284],[.41,.47],[.08,.562],[0,.612]].map(v=>new T.Vector2(...v)),96)
const stripe=[]
for(let i=0;i<awning.attributes.position.count;i++){
 const rib=Math.sin(Math.floor(i/7)*Math.PI/6)
 const a=awning.attributes.position
 a.setY(i,a.getY(i)-Math.abs(rib)*.093*(1-(i%7)/6))
 const k=Math.abs(rib)<.01?.58:.88+.09*rib
 stripe.push(k,k,k)
}
awning.computeVertexNormals()
awning.setAttribute('color',new T.Float32BufferAttribute(stripe,3))
const woven=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide})
const band=new T.CylinderGeometry(1,1,1,36,1,true)
function batch(root){
 const groups=new Map(),dummy=new T.Object3D()
 function piece(geo,colour,x,y,z,w,h,d,rx=0,ry=0,rz=0,bright=false,kind){
  const mat=geo===shade?silk:geo===awning||geo===ribs?woven:kind?scanned[kind]:bright?lit:geo===box&&Math.max(w,h,d)>.38?scanned.planks:matte
  const id=geo.id+"-"+mat.id
  if(!groups.has(id))groups.set(id,{geo,mat,bright,items:[]})
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d)
  dummy.updateMatrix()
  groups.get(id).items.push([dummy.matrix.clone(),new T.Color(colour).multiplyScalar(!kind&&mat===scanned.planks?3.1:bright?.92:1)])
 }
 const b=(...args)=>piece(box,...args)
 function rod(c,a,z,r=.028){
  const u=new T.Vector3(...a),v=new T.Vector3(...z),dir=v.clone().sub(u)
  const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize()))
  u.lerp(v,.5);piece(pole,c,u.x,u.y,u.z,r,dir.length(),r,rot.x,rot.y,rot.z)
 }
 function lamp(x,y,z,size=1,c=0xe34c27){
  const s=size
  piece(shade,c,x,y,z,s,s,s,0,0,0,true)
  for(const k of [-1,1]){
   piece(pole,dark,x,y+.29*k*s,z,.086*s,.058*s,.086*s)
   piece(pole,gold,x,y+.264*k*s,z,.112*s,.018*s,.112*s)
  }
  piece(pole,red,x,y-.476*s,z,.027*s,.312*s,.027*s)
  piece(pole,gold,x,y-.39*s,z,.041*s,.048*s,.041*s)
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
export function town(scene,houses,modern){
 let seed=1618
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const pick=list=>list[Math.floor(rnd()*list.length)]
 const {b,rod,piece,lamp,finish}=batch(scene)
 const panel=(kind,c,x,y,z,w,h,d,r=0)=>piece(box,c,x,y,z,w,h,d,r,0,0,false,kind)
 scene.background=new T.Color(0xc4b3a3)
 scene.fog=new T.FogExp2(modern?0xc5bbad:0xd4b796,modern?.015:.012)
 const skyTick=weather(scene),foliage=canopy(scene,rnd)
 b(stone,0,-.72,-15.5,120,1.36,49)
 for(let i=-40;i<=40;i++)b(pick([stone,0xa0947e,0x797768]),i*1.49,-.39,8.8,1.47,.78,.4)
 panel('street',0xe2d4c5,0,-.061,-15.55,119,.12,48.7)
 function sign(x,y,z,text,w,h,background='#552b1d'){
  const sheet=document.createElement('canvas')
  sheet.width=512;sheet.height=152
  const ctx=sheet.getContext('2d')
  ctx.fillStyle=background;ctx.fillRect(0,0,512,152)
  ctx.strokeStyle=ctx.fillStyle='#ffda89';ctx.lineWidth=6;ctx.strokeRect(6,6,500,140)
  ctx.lineWidth=2;ctx.strokeRect(15,15,482,122)
  ctx.font='700 80px Lora,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,80,435)
  const texture=new T.CanvasTexture(sheet);texture.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}))
  mesh.position.set(x,y,z);scene.add(mesh)
 }
 if(!modern)sign(0,4.78,-9.48,'HỘI AN',3.88,1.03)
 if(!modern)for(const [x,text] of [[-9,'Tơ Lụa'],[9,'Trầm Hương'],[-21,'Trà Quán'],[21,'Gốm Mộc'],[40,'Kho Đông'],[-40,'Bến Tây']]){
  sign(x,2.483,-4.26,text,1.85,.433,x<0?'#613627':'#1b4142')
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
 const pot=new T.LatheGeometry([[0,0],[.151,0],[.218,.246],[.163,.385],[.182,.423],[.14,.432],[.11,.35],[0,.35]].map(v=>new T.Vector2(...v)),14)
 const leaf=new T.SphereGeometry(1,6,4)
 const sites=[]
 function house(x,z,type){
  const h=type==='Kiln'?.99:1+rnd()*.056
  sites.push({x,z,h,type,tint:pick([0xffedcc,0xffecd9,0xfff9e4,0xffe9c0,0xfffbec])})
  const side=x>0?1:-1
  for(const k of [-1,1]){
   if(modern&&x%3===0)continue
   const a=x+2.42*k,f=z+4.54
   rod(timber,[a,2.98*h,f],[a,2.57,f],.013)
   lamp(a,2.227,f,1.03,pick([0xdf311e,0xe79434,0xd03524]))
  }
  // Ceramic planters sit against the door jambs, inside the collision margin.
  for(const k of [-1,1]){
   const u=x+1.19*k,v=z+4.014
   piece(pot,pick([0x366361,0x8b472a,0x925838]),u,.04,v,.86,.86,.86)
   for(let j=0;j<12;j++){
    const a=j*2.4
    piece(leaf,pick([0x466129,0x678034,0x364c23]),u+.133*Math.cos(a),.54+rnd()*.154,v+.133*Math.sin(a),.047,.28,.025,.84*Math.sin(a),a,.8*Math.cos(a))
   }
  }
  if(type==='Silk'){
   for(let j=0;j<4;j++){
    const px=x+side*(.61+j*.434)
    piece(pot,0xb9633c,px,3.145*h,z+4.53,.72,.86,.72)
    for(let k=0;k<6;k++){
     const a=k*2.4
     const tx=px+.178*Math.sin(a),ty=3.645*h+rnd()*.22,tz=z+4.69+.19*Math.cos(a)
     rod(0x495324,[px,3.47*h,z+4.53],[tx,ty,tz],.012)
     for(let v=0;v<7;v++){
      const phase=v*2.36
      piece(leaf,pick([0x365031,0x6f812e,0x4c6b2c]),tx+Math.sin(phase)*.077,ty-.066+rnd()*.1,tz+Math.cos(phase)*.077,.047,.08,.015,.96,phase,.093)
     }
     for(let v=0;v<4;v++){
      const phase=v*1.57
      piece(leaf,pick([0xeb5e91,0x992245,0xd92d62]),tx+.031*Math.sin(phase),ty+.043,tz+.032*Math.cos(phase),.037,.057,.012,1.02,phase,.082)
     }
    }
   }
  }
 }
 for(const {x,z} of buildings){
  const index=[9,15,21,27,40,46,52].indexOf(Math.abs(x))
  const variants=(x>0)===(z===-9)?['Silk','Tea','Kiln','Silk','Tea','Kiln','Tea']:['Tea','Kiln','Silk','Tea','Silk','Tea','Kiln']
  house(x,z,variants[index])
 }
 for(let i=-10;i<=10;i++)sites.push({x:i*6,z:-44,type:i%3?'Tea':'Kiln',h:.97,tint:0xffedcf})
 if(modern){
  for(const side of [-1,1]){
   for(let i=0;i<9;i++)sites.push({x:side*63,z:5-i*6,type:i%3?'Kiln':'Tea',h:.97,tint:0xeddfc9,rotation:-side*pi/2})
  }
 }
 shops(scene,houses,scanned,sites)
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
 if(!modern)for(const z of [-33,-23,-13,-3,7]){
  let last
  const cord=(z===-3||z===-23)
  for(let i=-9;i<=9;i++){
   const x=i*1.29,y=4.75+(cord?.0072:.013)*x*x+.16*Math.sin(z+x)
   const v=[x,y,z+.08*x]
   if(last)rod(timber,last,v,.019)
   if(i!==0&&i%2===0)lamp(x,y-.31,v[2],1.1,pick([0xe6311e,0xffaa27,0xff6439]))
   last=v
  }
  if(!cord)for(const s of [-1,1])piece(pole,timber,11.6*s,3.31,z+s*.93,.08,6.62,.08)
  else for(const s of [-1,1]){
   const x=11.61*s,y=4.75+.0072*x*x+.16*Math.sin(z+x)
   rod(timber,[x,y,z+.08*x],[x,5.64,z-2.15],.022)
  }
 }
 function tree(x,z){
  const h=3.64+rnd()*1.91
  piece(pole,0x6b4833,x,h*.35,z,.173,h*.7,.173)
  for(const k of [-1,1])rod(0x94744b,[x+k*.52,0,z],[x,h*.376,z],.046)
  for(let i=0;i<12;i++){
   const a=i*2.4,r=rnd()*2.4
   const dx=x+r*Math.cos(a),dz=z+r*Math.sin(a)
   const bend=[x+(dx-x)*.45,h*.786,dz*.35+z*.65]
   rod(0x654533,[x,h*.64,z],bend,.075)
   rod(0x684a36,bend,[dx,h+.45,dz],.039)
   foliage(dx,h+.52,dz)
  }
 }
 for(const s of [-1,1]){
  // Silk pennants, woven baskets and fruit vendors on both sides of the central pier.
  if(!modern)for(const x of [5.65,25,46]){
   piece(pole,timber,s*x,2.4,7.7,.056,4.9,.056)
   b(timber,s*x,4.58,7.7,1.24,.069,.075)
   b(s<0?0x9b2618:0x1e6265,s*x,3.35,7.7,.95,2.4,.045)
   for(const h of [2.27,4.44])b(0xfcb54a,s*x,h,7.7,.95,.073,.067)
   piece(pole,gold,s*x,3.35,7.75,.315,.04,.315,pi/2)
   b(red,s*x,3.35,7.8,.31,.31,.032,0,0,pi/4)
  }
  for(const x of modern?[13.5,23.6,45]:[6.61,13.5,23.6,45]){
   const z=modern?-2:x===6.61?3.85:1.6
   piece(pole,timber,s*x,1.36,z,.062,2.86,.062)
   const hue=pick([0xbc5823,0xc39754,0x34716e,0xa63e24])
   piece(awning,hue,s*x,2.52,z,1,1,1)
   piece(pole,timber,s*x,3.14,z,.052,.24,.052)
   for(let j=0;j<12;j++){
    const a=pi*j/6
    rod(0x88572f,[s*x,2.78,z],[s*x+1.67*Math.sin(a),2.486,z+1.67*Math.cos(a)],.021)
   }
   for(const k of [-1,0,1]){
    const mx=s*x+k*.83
    if(modern)for(let j=0;j<24;j++){
     const a=j*pi/12,dx=Math.cos(a),dz=Math.sin(a)
     rod(0x754b28,[mx+.263*dx,.06,z+.263*dz],[mx+.408*dx,.61,z+.408*dz],.007)
    }
    piece(ribs,0xb87c3a,mx,.014,z,1,1,1)
    for(const t of [.194,.218,.435,.47,.588]){
     const radius=t>.57?.412:t>.4?.39:t*.26+.273
     piece(band,0x74482b,mx,t,z,radius,.021,radius)
    }
    for(let j=0;j<19;j++){
     const r=Math.sqrt(j)*.071
     if(modern&&j%3===0)piece(leaf,0x435728,mx+Math.cos(j*2.4)*r+.042,.876-j*.009,z+Math.sin(j*2.4)*r,.03,.011,.075,.34,j,0)
     piece(orb,(modern?[0xda821c,0x789341,0xac3a26]:[0xea8d21,0x91a242,0xb9351c])[k+1],mx+Math.cos(j*2.4)*r,.792-j*.009,z+Math.sin(j*2.4)*r,.099,.089,.099)
    }
   }
  }
  for(const x of [7,28,49])tree(s*x,7.35)
  for(const z of [-34,-17,6])tree(57*s,z)
  for(const x of [10,23,44])tree(s*x,-33)
 }
 const jar=new T.LatheGeometry([[0,0],[.27,0],[.36,.14],[.439,.61],[.421,.762],[.335,.881],[.254,.92],[.267,.984],[.193,.984],[.182,.888],[0,.866]].map(v=>new T.Vector2(...v)),28)
 for(const x of docks){
  for(let j=0;j<20;j++)panel('planks',pick([0xedd0a9,0xcdc2aa,0xffeace,0xceb7a2]),x,-.13,9+j*.39,4.85,.255,.377)
  for(const k of [-1,1]){
   for(const z of [9.2,12.9,16.4]){
    piece(pole,timber,x+k*2.36,-.52,z,.14,2.48,.14)
    for(let i=0;i<3;i++)piece(pole,0xcf9955,x+k*2.36,.28+i*.087,z,.16,.058,.16)
   }
   for(const j of [0,1,2]){
    const u=x+k*(3.25+j*.677),v=7+(j===1?.34:-.16),w=[.788,1.041,.66][j]
    piece(jar,[0x336357,0x824530,0xa66a36][j],u,0,v,w,w,w)
    for(const t of [.176,.705,.779])piece(pole,0xe3b277,u,t*w,v,(t>.5?.445:.384)*w,.023*w,(t>.5?.433:.371)*w)
   }
   piece(pole,timber,x+k*2.47,1.8,9,.115,3.85,.115)
   b(dark,x+k*2.47,3.64,9,1.06,.13,.16)
   lamp(x+k*2.14,3.09,9,1.42);glow(scene,x+k*2.14,3.09,9,2.15,0xff7c23,.39)
  }
 }
 if(!modern)for(const [i,{x,z}] of markets.entries()){
  const y=z-1.38,c=[0xb52521,0x147373,0xb57328][i]
  for(const s of [-1,1])for(const k of [-1,1])b(timber,x+2*s,1.35,y+.78*k,.1,2.7,.1)
  b(timber,x,.45,y,4.14,.88,1.533)
  b(0x99633b,x,.9,y,4.3,.083,1.676)
  for(let k=-5;k<=5;k++)b(0x90523b,x+.386*k,.45,y+.781,.068,.88,.064)
  for(const k of [.141,.773])b(0x9b5f38,x,k,y+.793,4.17,.087,.072)
  for(let j=-4;j<=4;j++){
   b(j%2===0?c:0xffdf9c,x+j*.5,2.76,y,.5,.11,2.48,.22)
   b(j%2===0?c:0xffdf9c,x+j*.5,2.33,y+1.18,.5,.36,.066)
   if(!i)piece(pole,pick([red,0xdb842b,0x439184]),x+j*.42,1.12,y,.165,.88,.165,pi/2)
   else piece(jar,i===1?pick([0x82b4ac,0x386b73,0xceb485]):0xc99d57,x+j*.42,.94,y,.46,j%2?.645:.49,.46)
  }
 }
 for(let i=0;i<67;i++){
  const a=i*.43,r=(modern?117:76)+rnd()*34
  piece(hill,pick([0x557b77,0x427376,0x41667a]),Math.cos(a)*r,0,Math.sin(a)*r,17+rnd()*16,(modern?2:6)+rnd()*9,17+rnd()*9)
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
  if(modern||i%3!==0){
   rod(timber,[x,0,50],[x+.4,4.7,49.8],.173)
   for(const k of [-1,0,1])foliage(x+k,3.74+rnd()*1.65,50)
  }
 }
 const bloomLeaf=new T.SphereGeometry(1,19,6)
 for(const x of [-3.7,3.7,-6,6,-37,38]){
  for(let i=0;i<7;i++){
   const u=x+rnd()*1.56,v=9.4+rnd()*2.4
   piece(bloomLeaf,0x426344,u,-.53,v,.244,.013,.226)
   if(i%3===0){
    for(let j=0;j<9;j++){
     const a=j*2.4
     piece(leaf,j%2?0xfab7c6:0xd76d91,u+.063*Math.sin(a),-.464,v+.063*Math.cos(a),.045,.103,.029,.69,a,0)
    }
    piece(orb,0xe6b845,u,-.417,v,.046,.051,.046)
   }
  }
 }
 if(modern)modern({b,piece,rod,panel,pole,orb,tree,rnd,sign,jar})
 finish()
 const ships=[]
 for(const [x,z,k] of [[-20,41,1],[27,43,1],[-61,23,1],[61,33,1],[-10,13,0],[14,14,0],[-30,13,0],[31,13,0]]){
  if(modern&&k)continue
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
  spray.visible=!!p.boat&&speed>0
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
  boat.visible=!!p.boat
  moored.forEach(o=>o.visible=!p.boat||Math.abs(o.position.x-p.x)>5||p.z>24)
  boat.position.set(p.x,-.41+.036*Math.sin(t*3),p.z)
  boat.rotation.y=p.boat?p.yaw:-pi/2;boat.rotation.z=.046*Math.sin(t*2.6)
  birds.position.x=Math.sin(t*.08)*44-14
  birds.children.forEach((g,i)=>{g.children[0].rotation.z=-(g.children[1].rotation.z=.52*Math.sin(t*4+i))})
 }
}
