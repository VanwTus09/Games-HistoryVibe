import * as T from 'three'
import {shadow} from '../3d/world.js'
import {enamel,foodCarts} from './market.js'
import {poles,roads,across} from './drive.js'
import {parked} from './rider.js'
import {buildings,pi} from '../port/game.js'

const canvas=new T.BoxGeometry()
const names=['ẢNH MÀU','GỐM THANH HÀ','LỤA HỘI AN','BẢO TÍN','MAY LAN','MINH TÂM','ĐÔNG Y','ÁO DÀI','BƯU ĐIỆN','GỐM SỨ','VẢI TƠ','HIỆU SÁCH','TRÀ SEN','XE ĐẠP']
function board(scene,x,y,z,i,across=false){
 const colors=[['#ebd6aa','#882b23'],['#245565','#e5dcb9'],['#7e3024','#f1d989'],['#e9e1cf','#213856']][i%4]
 const name=names[i%names.length]
 enamel(scene,x,y,z,across?1.33:1.64,across?.554:.432,name,...colors,'HỘI AN    •    ĐT  86 '+(1500+i*17),across?-pi/2:0)
}
export const district=scene=>({b,piece,rod,panel,pole,orb,rnd,sign,jar})=>{
 foodCarts(scene,{b,piece,pole,orb,rod,jar,rnd})
 for(const x of [13.5,23.6,45])for(const k of [-1,1]){
  const contact=shadow(scene,1.52)
  contact.position.set(k*x,.021,-2)
  contact.scale.x=3.92
 }
 const bounce=new T.DirectionalLight(0xffebd3,.75)
 bounce.position.set(-.77,.42,.69)
 scene.add(bounce)
 // Thin, folded leaves and bracts catch light at different angles.
 const sprig=new T.BufferGeometry()
 sprig.setAttribute('position',new T.Float32BufferAttribute([
  0,0,0,-.44,.45,.175,0,.43,.04,0,1,0,.44,.45,.175
 ],3))
 sprig.setIndex([0,2,1,1,2,3,0,4,2,2,4,3,1,2,0,3,2,1,2,4,0,3,4,2])
 const normals=[]
 for(let j=0;j<5;j++)normals.push(j===1?.51:j===4?-.51:0,.23,.81)
 sprig.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 function vine(x,z,side){
  const greens=[0x254126,0x486333,0x6a883d,0x3f5525]
  const pinks=[0xbc2453,0xea517a,0xad214d,0xee7486]
  let prev=[x,.04,z]
  for(let i=0;i<30;i++){
   const p=[x+Math.sin(i*.78)*.081+side*Math.max(i-15,0)*.144,Math.min(3.21,.22*i+.18)+.136*Math.sin(i*.582),z+.018*i]
   rod(0x533624,prev,p,.047-i*.001)
   prev=p
   if(i<6)continue
   const n=i>14?14:4
   for(let j=0;j<n;j++){
    const a=j*2.398+i
    const dx=p[0]+.21*Math.sin(a),dy=p[1]+rnd()*.43-.18,dz=p[2]+.237*Math.cos(a)
    piece(sprig,greens[j%4],dx,dy,dz,.113,.153,.11,1+rnd()*2,a,.81)
    if(j%3===1){
     for(let k=0;k<3;k++)piece(sprig,pinks[(i+j+k)%4],dx,dy,dz+.068,.077,.085,.089,.9,a+k*2.1,.47)
    }
   }
  }
 }
 const grey=0x737267,wire=0x302d29
 // Three roads parallel to the river, joined by narrower lanes.
 for(const z of roads){
  panel('asphalt',0xe7dfce,0,.003,z,118,.052,5.86)
  for(const k of [-1,1])for(let x=-57;x<58;x+=1.41){
   if(across.some(a=>Math.abs(a-x)<3.54))continue
   panel('street',0xadaba1,x,.03,z+3.01*k,1.385,.113,.16)
   if(z!==-35||k===1)panel('street',0xc3b9a7,x,.017,z+k*3.69,1.386,.116,1.21)
  }
 }
 for(const x of across)panel('asphalt',0xe9e5dc,x,.006,-18.6,5.74,.057,41.1)
 for(const z of [6.03,-14.62,-31.63]){
  let last
  for(const x of poles){
   piece(pole,0x999487,x,3.53,z,.106,7.07,.106)
   piece(pole,0xe5dbbc,x,.649,z,.124,1.3,.124)
   for(const h of [5.83,6.62,6.94]){
    b(grey,x,h,z,.11,.086,1.33)
    for(const k of [-.56,.54])piece(pole,wire,x,h+.117,z+k,.054,.17,.054)
   }
   rod(grey,[x,5.31,z],[x,5.964,z-1.29],.026)
   piece(orb,0x677165,x,5.931,z-1.28,.13,.058,.29,-.37)
   if(last!==undefined)for(let j=0;j<5;j++){
    let tail
    for(let k=0;k<=12;k++){
     const t=k/12
     const q=[last+(x-last)*t,(j<2?7.064:j===4?5.98:6.737)-(.47+j*.096)*Math.sin(t*pi),z+(j%2?.54:-.56)]
     if(tail)rod(wire,tail,q,j===4?.024:.012)
     tail=q
    }
   }
   last=x
  }
 }
 for(const [i,{x,z}] of buildings.entries()){
  const y=z+4.26
  if(i%4===0||i===2)vine(x-2.558,y+.098,1)
  board(scene,x,2.757,y,i)
  enamel(scene,x-2.84,1.996,z+3.976,.217,.148,String(16+i*2),'#284b5b','#f9edce')
  // Two vermilion paper strips on the central doorposts.
  if(i%3!==1)for(const side of [-1,1]){
   b(0x922d20,x+side*.894,1.47,z+4.118,.107,1.15,.015)
   for(let k=0;k<6;k++){
    b(0xe6b052,x+side*.894,1.92-.177*k,z+4.13,.058,.058,.009,0,0,pi/4)
    b(0x8d2b1e,x+side*.894,1.92-.177*k,z+4.138,.022,.022,.008)
   }
  }
  if(i%3!==2){
   const side=x+2.23
   rod(wire,[side,3.02,y],[side,3.02,y+1.85],.031)
   board(scene,side,2.641,y+1.003,i,true)
  }
  if(i%2===0&&i!==0){
   // Textile sunshades and clothes rails under the eaves.
   for(let j=-7;j<=7;j++){
    const tint=j%2?0xe1d2af:(i%4?0x456877:0xa5674d)
    const xx=x+.317*j
    piece(canvas,tint,xx,3.015,y+.912,.319,.032,2.247,.227)
    piece(canvas,tint,xx,2.683,y+2.005,.318,.161,.019)
   }
   for(const k of [-1,1])rod(grey,[x+2.25*k,2.683,y+2],[x+2.25*k,1.717,y],.024)
  }
  if(i%4===0){
   for(const k of [-1,1]){
    b(0xbb4230,x+1.7*k,.28,y+.66,.419,.065,.41)
    for(const t of [-1,1])for(const f of [-1,1])piece(pole,0x8b2314,x+1.7*k+t*.162,.145,y+.66+f*.164,.021,.29,.021)
   }
  }
  if(i%3===0)parked(scene,x+1.86,y+1.04,-1.28)
  if(i%4===1){
   piece(jar,0x9b6040,x+1.71,0,y+.617,.65,.86,.65)
   for(let j=0;j<18;j++){
    const a=pi*j/9
    piece(sprig,rnd()>.5?0x435c34:0x7b8937,x+1.71+.174*Math.sin(a),.706,y+.617+.174*Math.cos(a),.16,.42+rnd()*.25,.11,.57,a,0)
   }
  }
 }
 sign(0,4.79,-9.44,'PHỐ HỘI',3.78,.89)
}
