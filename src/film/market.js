import * as T from 'three'
import {shadow} from '../3d/world.js'

// Distressed enamel and hand lettering for carts, lintels and street numbers.
export function enamel(scene,x,y,z,w,h,text,ground,ink,subtitle='',rotation=0){
 const sheet=document.createElement('canvas')
 sheet.width=w<.5?144:640;sheet.height=Math.round(sheet.width*h/w)
 const g=sheet.getContext('2d'),W=sheet.width,H=sheet.height
 g.fillStyle=ground;g.fillRect(0,0,W,H)
 g.strokeStyle=g.fillStyle=ink;g.lineWidth=H*.025
 g.strokeRect(5,5,W-10,H-10);g.lineWidth=1.4;g.strokeRect(11,11,W-22,H-22)
 g.textAlign='center';g.textBaseline='middle'
 g.font='bold '+Math.floor(H*(subtitle?.48:.59))+'px "Lora",serif'
 g.fillText(text,W*.5,H*(subtitle?.386:.54),W*.87)
 if(subtitle){
  g.font='600 '+Math.floor(H*.153)+'px "Be Vietnam Pro",sans-serif'
  g.fillText(subtitle,W*.5,H*.764,W*.83)
 }
 // Wear gathers at the perimeter and around the fasteners.
 let seed=337+text.charCodeAt(0)
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let j=0;j<W*5;j++){
  const u=rnd()*W,v=rnd()*H
  g.fillStyle=j%2?'#3f291c':'#fff1c0'
  g.globalAlpha=Math.min(u,v,W-u,H-v)<12?.39:.095
  g.fillRect(u,v,1+6*rnd(),1+rnd()*3)
 }
 g.globalAlpha=.78;g.fillStyle='#392719'
 for(const u of [17,W-17])for(const v of [17,H-17]){g.beginPath();g.arc(u,v,3,0,Math.PI*2);g.fill()}
 const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const label=new T.Mesh(new T.BoxGeometry(w,h,.037),new T.MeshStandardMaterial({map:tex,roughness:.76}))
 label.position.set(x,y,z);label.rotation.y=rotation
 label.castShadow=label.receiveShadow=true;scene.add(label)
 return label
}

export function foodCarts(scene,{b,piece,pole,orb,rod,jar,rnd}){
 const bowl=new T.LatheGeometry([[0,0],[.47,0],[.61,.12],[.94,.59],[1,.77],[.91,.81],[.81,.58],[.41,.19],[0,.17]].map(a=>new T.Vector2(...a)),18)
 const rim=new T.TorusGeometry(1,.059,6,32)
 const linen=new T.BoxGeometry(),cream=0xe8d6b0,metal=0x828179
 for(const [x,z,title,detail,hue] of [
  [-19,-2.06,'CAO LẦU','MÌ QUẢNG    •    NƯỚC CHÈ',0x95352a],
  [19,-2.06,'BÁNH MÌ','THỊT NGUỘI    •    PA TÊ',0x326264],
  [0,-21.68,'CHÈ BẮP','CHÈ ĐẬU    •    CHÈ SEN',0x91502c]
 ]){
  const base=shadow(scene,1.7)
  base.position.set(x,.017,z)
  base.scale.x=3.51
  base.material.opacity=.83
  // Two wheels, narrow axle, front cabinet and a separate serving shelf.
  for(const k of [-1,1]){
   const side=x+k*.814
   piece(rim,0x24211d,side,.341,z,.317,.317,.317,0,Math.PI/2)
   piece(pole,metal,side,.34,z,.056,.147,.056,0,0,Math.PI/2)
   for(let j=0;j<16;j++)rod(0xb9b4a1,[side,.34,z],[side,.34+.311*Math.cos(j*.393),z+.311*Math.sin(j*.393)],.006)
   piece(pole,0x693828,x+k*1.245,1.23,z-.33,.041,2.46,.041)
   rod(metal,[x+k*1.245,1.845,z-.33],[x+k*1.245,2.258,z+.598],.015)
  }
  b(0x713924,x,.564,z,2.242,.62,.723)
  for(let j=-6;j<=6;j++)b(j%2?0x9e6345:0x865039,x+j*.166,.572,z+.376,.16,.55,.049)
  for(const h of [.325,.823])b(0xc69762,x,h,z+.406,2.31,.059,.043)
  b(0x95603c,x,.891,z,2.419,.084,.943)
  enamel(scene,x,.58,z+.452,1.46,.39,title,'#e4c280','#732316',detail)
  for(let i=-6;i<=6;i++){
   const xx=x+i*.223
   piece(linen,i%2?hue:cream,xx,2.382,z-.11,.225,.042,1.801,.179)
   piece(linen,i%2?hue:cream,xx,2.119,z+.766,.224,.21,.031,.046)
  }
  for(let i=0;i<3;i++){
   const xx=x+.217+i*.197
   for(let j=0;j<4+i;j++){
    piece(bowl,0xf4e7ce,xx,.937+j*.026,z+.294,.089,.091,.089)
    piece(rim,0x36556d,xx,.996+j*.026,z+.294,.081,.081,.081,Math.PI/2)
   }
  }
  for(let i=0;i<3;i++){
   const xx=x-.38+i*.186
   piece(jar,[0x774427,0xa5391b,0x597546][i],xx,.936,z+.305,.128,.174,.128)
   piece(pole,cream,xx,1.115,z+.305,.042,.024,.042)
  }
  piece(pole,0xba9663,x+.972,1.063,z+.236,.086,.256,.086)
  for(let j=0;j<17;j++){
   const a=j*2.4
   rod(0x753e1e,[x+.97,1.069,z+.23],[x+.97+.125*Math.sin(a),1.388+rnd()*.08,z+.23+.125*Math.cos(a)],.006)
  }
  if(x===19){
   for(let j=0;j<13;j++)piece(orb,0xdd9a42,x-.727+.104*(j%4),.992+Math.floor(j/4)*.073,z+.067,.063,.06,.299,0,.15,0)
  }else{
   piece(pole,metal,x-.727,1.12,z,.264,.363,.264)
   for(const h of [.969,1.289,1.314])piece(pole,0xbfb9ab,x-.727,h,z,.279,.022,.279)
   piece(orb,0x35332e,x-.727,1.354,z,.062,.043,.046)
   for(const s of [-1,1])piece(rim,0x393631,x-.727+.28*s,1.228,z,.079,.053,.067,0,0,0)
  }
  for(const s of [-1,1]){
   const u=x+s*1.734
   shadow(scene,.747).position.set(u,.021,z)
   piece(bowl,0xb38a4e,u,.024,z,.33,.34,.33)
   for(let j=0;j<26;j++){
    const a=j*2.39,r=.045*Math.sqrt(j)
    piece(orb,j%3?0x688340:0x395427,u+r*Math.sin(a),.373+rnd()*.11,z+r*Math.cos(a),.027,.113,.056,.91,a,.35)
   }
  }
 }
}

// A single bank of translucent motes above the soup and sweet-soup pots.
export function steam(scene){
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=64
 const g=sheet.getContext('2d'),fade=g.createRadialGradient(32,32,0,32,32,32)
 fade.addColorStop(0,'#fff');fade.addColorStop(1,'#ffffff00')
 g.fillStyle=fade;g.fillRect(0,0,64,64)
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
  map:new T.CanvasTexture(sheet),color:0xfff5df,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.086
 }),40)
 mesh.frustumCulled=false
 scene.add(mesh)
 const o=new T.Object3D()
 return time=>{
  for(let i=0;i<mesh.count;i++){
   const f=(time*.71+i*.347)%1,t=i*73+time
   const width=.27*Math.sin(Math.PI*f)
   o.position.set((i%2?-19:0)-.727+.18*Math.sin(t)+f*f*.13,1.28+f*.62,(i%2?-2.06:-21.68)+.174*Math.cos(t))
   o.scale.set(width,width*1.61,1)
   o.rotation.set(0,i*2.4,.23*Math.cos(t))
   o.updateMatrix()
   mesh.setMatrixAt(i,o.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
}
