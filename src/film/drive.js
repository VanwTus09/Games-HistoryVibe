import {buildings,clamp,dist,pi} from '../port/game.js'
export const stops=[
 {x:28,z:2.7,name:'Bến sông',view:[33.1,2.05,8.1,30.9,.59,14.1],line:'Chuyến đò đầu tiên ba chở má đi chợ.'},
 {x:33.5,z:-18,name:'Ngõ thợ may',view:[33.7,2.45,-15,25,2.4,-23],line:'Má nhận may chiếc áo đầu tiên ngay đầu ngõ này.'},
 {x:-17,z:-18,name:'Phố cũ',view:[-10,2.7,-20,-21,2,-12.4],line:'Ngày mai con đi xa. Ba giữ giúp con cuộn phim này nhé.'}
]
export const poles=[-52,-29,-10,10,29,52]
export const roads=[2.6,-18,-35]
export const across=[-33.5,0,33.5]
export const jumpSeconds=1.12
export function jumpHeight(t){
 const f=clamp((t-.028)/.626,0,1)
 return 4*.34*f*(1-f)
}
export const surfaceHeight=(x,z)=>{
 const lane=roads.some(k=>Math.abs(z-k)<2.94)
 if(across.some(k=>Math.abs(x-k)<2.87)&&z<2)return .035
 if(lane)return .03
 if(roads.some(k=>Math.abs(z-k)<4.29)&&!across.some(k=>Math.abs(x-k)<3.54))return .077
 return .008
}
export function jump(p){
 if(p.riding||p.jump)return false
 p.jump=.001
 return true
}
export function start(riding=false){
 const bike={x:-22,z:3.43,yaw:-pi/2}
 const p={...bike,riding,park:null,v:0,lean:0,roll:0,jump:0,actual:0}
 if(!riding)Object.assign(p,{park:bike,x:bike.x+.83,z:bike.z-1.24})
 return p
}

// Walk the two sides of a pavement at a steady speed, turning around on
// semicircles. The imported skinned mesh faces local +Z.
const lanes=[5.07,-.56,-15.43,-20.95,-37]
const r=.23,half=102+pi*r
const walkOffsets={1:half+69.47,5:half+65,6:72,11:133}
export function pedestrianPath(i,time){
 const offset=walkOffsets[i]??i*39.73+4
 const distance=time*(1.18+.083*(i%5))+offset
 const s=distance%(2*half),side=s<half?1:-1
 const u=s%half,turn=Math.max(0,u-102)/r
 return {
  x:side*(Math.min(u,102)-51+r*Math.sin(turn)),
  z:lanes[i%lanes.length]-side*r*Math.cos(turn),
  yaw:side*pi/2-turn,
  distance
 }
}
export function blocked(x,z,r=.3){
 if(Math.abs(x)>55.8-r||z< -38.8+r||z>8.48-r)return true
 const u=Math.abs(x)
 if(buildings.some(m=>Math.abs(x-m.x)<3.19+r&&Math.abs(z-m.z)<4.27+r))return true
 if(poles.some(px=>Math.abs(x-px)<.21+r)&&[6.03,-14.62,-31.63].some(y=>Math.abs(y-z)<.21+r))return true
 if(Math.abs(u-4.4)<.41+r&&Math.abs(z+10)<.4+r)return true
 if(Math.abs(z+22.1)<.95+r&&u<2.28+r)return true
 if(Math.abs(z+2.33)<1.19+r&&[13.5,19,23.6,45].some(a=>Math.abs(u-a)<(a===19?2.3:1.37)+r))return true
 if(z>6.21-r&&[7,28,49,4].some(a=>Math.abs(u-a)<1.19+r))return true
 if(Math.abs(z+33)<.49+r&&[10,23,44].some(a=>Math.abs(u-a)<.62+r))return true
 return false
}
export const near=(p,o,r=5.6)=>o&&dist(p,o)<r
export function mount(p){
 if(p.jump)return false
 if(!p.riding){
  if(!near(p,p.park,2.7))return false
  Object.assign(p,p.park,{park:null,riding:true,v:0,lean:0,actual:0})
  return true
 }
 if(Math.abs(p.v)>1)return false
 for(const delta of [0,pi,pi/2,-pi/2]){
  const x=p.x+.88*Math.cos(p.yaw+delta),z=p.z-.88*Math.sin(p.yaw+delta)
  if(!blocked(x,z)){
   p.park={x:p.x,z:p.z,yaw:p.yaw}
   Object.assign(p,{x,z,v:0,lean:0,riding:false})
   return true
  }
 }
 return false
}
export const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function drive(p,gas,turn,brake,look,dt,sprint=false,tuned=false){
 const oldX=p.x,oldZ=p.z
 if(p.jump){
  p.jump+=dt
  if(p.jump>=jumpSeconds)p.jump=0
 }
 let dx,dz
 if(p.riding){
  const friction=brake?(tuned?29:21):gas*p.v<0?14:!gas?4.7:0
  if(friction)p.v=Math.sign(p.v)*Math.max(0,Math.abs(p.v)-friction*dt)
  else p.v=clamp(p.v+gas*dt*(tuned?9.4:7),-3.2,tuned?15.6:12.8)
  const spin=turn*(p.v<-.12?-1:1)*clamp(Math.abs(p.v)*.6+.64,.64,2.32)
  p.yaw-=dt*spin
  // Help keyboard riders settle onto a straight lane after a turn.
  const aligned=Math.round(p.yaw/(pi/2))*(pi/2)-p.yaw
  if(!turn&&Math.abs(aligned)<.15)p.yaw+=aligned*(1-Math.exp(-dt*14))
  p.lean+=(-spin*Math.abs(p.v)*.013-p.lean)*(1-Math.exp(-dt*7))
  dx=-Math.sin(p.yaw)*p.v*dt;dz=-Math.cos(p.yaw)*p.v*dt
 }else{
  const mag=Math.hypot(gas,turn)
  const desired=Math.min(1,mag)*(sprint?5.85:brake?3.26:1.52)
  const rate=p.jump?2.8:desired>p.v?38:52
  p.v+=(desired-p.v)*(1-Math.exp(-dt*rate))
  if(p.v<.025)p.v=0
  // Translation follows input immediately. Only the visual facing eases into a turn.
  const heading=mag?look+Math.atan2(-turn,gas):p.yaw
  p.yaw+=angle(heading-p.yaw)*(1-Math.exp(-32*dt))
  dx=-Math.sin(heading)*p.v*dt;dz=-Math.cos(heading)*p.v*dt
 }
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14)),r=p.riding?.64:.27
 for(let i=0;i<steps;i++){
  const x=p.x+dx/steps,z=p.z+dz/steps
  if(blocked(x,z,r)){
   if(p.riding){p.v=0;return}
   if(!blocked(x,p.z,r))p.x=x
   else if(!blocked(p.x,z,r))p.z=z
  }else{p.x=x;p.z=z}
  p.roll+=p.v*dt/steps
 }
 p.actual=p.riding||!dt?0:Math.hypot(p.x-oldX,p.z-oldZ)/dt
}
