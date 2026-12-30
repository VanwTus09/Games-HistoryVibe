import * as T from 'three'
import {poles,roads,across} from './drive.js'
import {parked} from './rider.js'
import {buildings,pi} from '../port/game.js'

const names=['ẢNH MÀU','MAY LAN','CÀ PHÊ','BAO TÍN','CƠM GÀ','MINH TÂM','MÌ QUẢNG','ĐỒNG HỒ','BƯU ĐIỆN','CAO LẦU','ÁO DÀI','HIỆU SÁCH','ĐÔNG Y','XE ĐẠP']
function board(scene,x,y,z,i,across=false){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=204
 const g=canvas.getContext('2d')
 const colors=[['#e2cd97','#932b23'],['#31596a','#efe7cb'],['#942f29','#f4d78d'],['#e9e1cf','#213856']][i%4]
 g.fillStyle=colors[0];g.fillRect(0,0,512,204)
 g.strokeStyle=g.fillStyle=colors[1];g.lineWidth=6;g.strokeRect(10,10,492,184)
 g.textAlign='center';g.font='bold 81px "Be Vietnam Pro",sans-serif'
 g.fillText(names[i%names.length],256,105,447)
 g.fillRect(80,128,352,3);g.font='600 28px "Be Vietnam Pro",sans-serif'
 g.fillText('HỘI AN   •   ĐT  86 '+(1500+i*17),256,170)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const label=new T.Mesh(new T.BoxGeometry(1.78,.674,.046),new T.MeshStandardMaterial({map:tex}))
 label.position.set(x,y,z);if(across)label.rotation.y=-pi/2
 label.castShadow=label.receiveShadow=true;scene.add(label)
}
export const district=scene=>({b,piece,rod,panel,pole,orb,rnd,sign,jar})=>{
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
  board(scene,x,2.468,y,i)
  if(i%3!==2){
   const side=x+2.23
   rod(wire,[side,3.02,y],[side,3.02,y+1.85],.031)
   board(scene,side,2.641,y+1.003,i,true)
  }
  if(i%2===0){
   // Textile sunshades and clothes rails under the eaves.
   for(let j=-7;j<=7;j++)b(j%2?0xeee6c8:(i%4?0x325467:0xa2603a),x+.317*j,2.976,y+.912,.319,.044,2.247,.227)
   for(const k of [-1,1])rod(grey,[x+2.25*k,2.683,y+2],[x+2.25*k,1.717,y],.024)
  }
  if(i%4===0){
   for(const k of [-1,1]){
    b(0xbb4230,x+1.7*k,.28,y+.66,.419,.065,.41)
    for(const t of [-1,1])for(const f of [-1,1])piece(pole,0x8b2314,x+1.7*k+t*.162,.145,y+.66+f*.164,.021,.29,.021)
   }
  }
  if(i%3===0)parked(scene,x+.67,y+1.04,-1.28)
  if(i%4===1){
   piece(jar,0x9b6040,x+1.71,0,y+.617,.65,.86,.65)
   for(let j=0;j<18;j++){
    const a=pi*j/9
    piece(orb,rnd()>.5?0x435c34:0x7b8937,x+1.71+.174*Math.sin(a),1+rnd()*.3,y+.617+.174*Math.cos(a),.069,.32,.049,.72,a,0)
   }
  }
 }
 sign(0,4.79,-9.44,'PHỐ HỘI',3.78,.89)
}
