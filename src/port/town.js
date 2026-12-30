import * as T from 'three'
import {glow} from '../3d/world.js'
import {docks,markets,buildings,pi} from './game.js'

const timber=0x673426,dark=0x391f22,red=0xad311e,gold=0xefad47,stone=0x928073
const box=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,8),orb=new T.SphereGeometry(1,10,6),cone=new T.ConeGeometry(1,1,9)
const matte=new T.MeshStandardMaterial({roughness:.92,flatShading:true})
const lit=new T.MeshBasicMaterial()
function batch(root){
 const groups=new Map(),dummy=new T.Object3D()
 function piece(geo,colour,x,y,z,w,h,d,rx=0,ry=0,rz=0,bright=false){
  const id=geo.id*2+Number(bright)
  if(!groups.has(id))groups.set(id,{geo,bright,items:[]})
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d)
  dummy.updateMatrix()
  groups.get(id).items.push([dummy.matrix.clone(),new T.Color(colour)])
 }
 const b=(...args)=>piece(box,...args)
 function rod(c,a,z,r=.028){
  const u=new T.Vector3(...a),v=new T.Vector3(...z),dir=v.clone().sub(u)
  const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize()))
  u.lerp(v,.5);piece(pole,c,u.x,u.y,u.z,r,dir.length(),r,rot.x,rot.y,rot.z)
 }
 function lamp(x,y,z,size=1,c=0xff4727){
  const s=size
  piece(orb,c,x,y,z,.235*s,.315*s,.235*s,0,0,0,true)
  for(const k of [-1,1]){
   piece(pole,timber,x,y+.31*k*s,z,.102*s,.06*s,.102*s)
   piece(pole,0xffc35a,x,y+.18*k*s,z,.202*s,.027*s,.202*s,0,0,0,true)
  }
  piece(pole,red,x,y-.46*s,z,.028*s,.27*s,.028*s)
 }
 function finish(){
  for(const {geo,bright,items} of groups.values()){
   const obj=new T.InstancedMesh(geo,bright?lit:matte,items.length)
   items.forEach(([matrix,c],i)=>{obj.setMatrixAt(i,matrix);obj.setColorAt(i,c)})
   obj.castShadow=!bright;obj.receiveShadow=!bright;root.add(obj)
  }
 }
 return {b,rod,piece,lamp,finish}
}
function vessel(scene,junk){
 const root=new T.Group();scene.add(root)
 const {b,piece,rod,lamp,finish}=batch(root)
 for(let i=-5;i<=5;i++){
  const w=.86-i*i*.021
  b(timber,0,.09+i*i*.014,i*.45,w*2,.28,.47)
  for(const k of [-1,1]){
   b(dark,k*w,.22+i*i*.014,i*.45,.13,.48,.47)
   b(gold,k*w,.46+i*i*.014,i*.45,.14,.064,.47)
  }
  if(junk){
   for(const k of [-1,1]){
    b(0x93462e,k*w,.18+i*i*.014,i*.45,.15,.19,.48)
    piece(pole,gold,k*w,.68+i*i*.014,i*.45,.026,.42,.026)
    b(timber,k*w,.88+i*i*.014,i*.45,.075,.052,.48)
   }
  }
  if(i%2===0)b(0x9f5931,0,.29+i*i*.014,i*.45,w*2,.09,.32)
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
 scene.background=new T.Color(0xffd8a2)
 scene.fog=new T.FogExp2(0xf2b88b,.0136)
 const sky=new T.Mesh(new T.SphereGeometry(180,36,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v; void main(){
   vec3 d=normalize(v);float f=length(d-normalize(vec3(-.44,.286,-1.)));
   vec3 c=mix(vec3(1.,.63,.36),vec3(.12,.5,.66),smoothstep(.02,.56,d.y));
   c+=vec3(1.,.49,.18)*.18/(f+.1)+vec3(.65)*(1.-smoothstep(.053,.061,f));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`}))
 scene.add(sky)
 const sun=new T.DirectionalLight(0xffdeb0,2.42)
 sun.position.set(-32,43,-24)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:156})
 sun.shadow.normalBias=.035;sun.shadow.bias=-.00022
 scene.add(sun,sun.target,new T.HemisphereLight(0xfff2df,0xc6a8a6,1.63))
 const water=new T.Mesh(new T.PlaneGeometry(171,45),new T.ShaderMaterial({
  uniforms:{time:{value:0}},
  vertexShader:`varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float time; varying vec2 p;
  float noise(vec2 p){return fract(sin(dot(p,vec2(52.37,12.77)))*44562.32);}
  void main(){
    float x=p.x,z=p.y,t=time;
    float wave=sin(z*7.+sin(x*1.9+t)+t)+.62*sin(z*12.-t*1.8+x*.63)+.24*sin(z*24.+t*2.9-x*2.);
    float light=pow(max(.0,wave*.5),8.);
    light*=smoothstep(.35,.85,noise(floor(vec2(x*2.8+sin(z*5.),z*14.+t*1.8))));
    light+=.12*sin(z*31.+x*4.+sin(x*12.+t*4.))*wave;
    vec3 a=mix(vec3(.024,.19,.22),vec3(.105,.46,.39),.43+.25*wave);
    float sheen=pow(.5+.5*cos(x*.54+wave*.41),5.)*smoothstep(2.,20.,z);
    a*=1.-.42*smoothstep(10.,20.,z)-.18*smoothstep(8.,19.,-z);
    light=max(light,.0);
    gl_FragColor=vec4(a+vec3(1.,.51,.15)*sheen*.68+vec3(1.,.85,.49)*light*.9,1.);
    #include <colorspace_fragment>
  }`
 }))
 water.rotation.x=-pi/2;water.position.set(0,-.57,30);scene.add(water)
 b(stone,0,-.72,-15.5,120,1.36,49)
 for(let i=-40;i<=40;i++)b(pick([stone,0xa0947e,0x797768]),i*1.49,-.39,8.8,1.47,.78,.4)
 // Staggered stone courses with fine lime joints on the waterfront.
 for(let j=0;j<65;j++){
  const z=8.4-j*.74
  for(let i=-33;i<=33;i++){
   const x=i*1.72+j%2*.86
   if((z<-5&&z>-13||z<-23&&z>-31)&&Math.abs(x)>7&&Math.abs(x)<29)continue
   b(pick([0xcfa67e,0xd0ad86,0xd9b997,0xd6b18d,0xc8a47c]),x,-.036,z,1.707,.072,.728)
  }
 }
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
   b(c,x,y+d*.155,z+s*d*.25,w,.15,d*.59,s*a)
   b(timber,x,y-.05,z+s*d*.5,w+.1,.18,.17)
   for(let j=-w/2;j<=w/2;j+=.22)b(0x7e5141,x+j,y+d*.155+.086,z+s*d*.25,.052,.065,d*.59,s*a)
  }
  b(0x592d26,x,y+d*.31+.11,z,w+.42,.23,.21)
  for(const s of [-1,1])b(0x613526,x+s*w*.49,y+d*.31+.22,z,.76,.14,.24,0,0,s*.42)
 }
 function house(x,z,high){
  const h=high?5.84:3.28,c=pick([0xe8a039,0xeba63a,0xffce7b,0xe49945,0xd58445,0xf2c064,0x92ad99])
  b(c,x,h/2,z,5.98,h,7.72)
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
   if(i%2===0)for(let j=0;j<6;j++)piece(orb,pick([0xbe4268,0xe46372,0xff9791]),dx+rnd()-.5,h+.14+rnd()*.53,dz+rnd()*1.35,.29,.34,.34)
   piece(orb,pick([0x688641,0x526b3d,0x345f48,0x849334]),dx,h+rnd()*1.45,dz,1+rnd(),.9+rnd(),1.46)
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
  for(let j=0;j<20;j++)b(pick([0xb37343,0xa06434,0xcd8951,0x935534]),x,-.13,9+j*.39,4.85,.255,.377)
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
  piece(orb,pick([0x557b77,0x427376,0x41667a]),Math.cos(a)*r,0,Math.sin(a)*r,14+rnd()*18,10+rnd()*17,15+rnd()*10)
 }
 b(0x668457,0,-.86,55,170,2,10)
 for(let i=-15;i<=15;i++){
  piece(orb,0x405f4d,i*5,1.05,53,5.5,1.9+rnd()*3,3)
  roof(i*5,3.1,54,5.4,6,0x77574b)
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
  sky.position.set(p.x,0,p.z)
  sun.target.position.set(p.x,0,p.z);sun.position.set(p.x-32,43,p.z-24)
  water.material.uniforms.time.value=t
  ships.forEach((o,i)=>{o.position.y=-.49+.08*Math.sin(t+i);o.rotation.z=.03*Math.sin(t*1.2+i)})
  boat.visible=p.boat
  moored.forEach(o=>o.visible=!p.boat||Math.abs(o.position.x-p.x)>5||p.z>24)
  boat.position.set(p.x,-.41+.036*Math.sin(t*3),p.z)
  boat.rotation.y=p.boat?p.yaw:-pi/2;boat.rotation.z=.046*Math.sin(t*2.6)
  birds.position.x=Math.sin(t*.08)*44-14
  birds.children.forEach((g,i)=>{g.children[0].rotation.z=-(g.children[1].rotation.z=.52*Math.sin(t*4+i))})
 }
}
