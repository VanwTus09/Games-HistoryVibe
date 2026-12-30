import {quizFor} from './history.js'
export const relics = [
  {x:0,z:5.66,label:'Nhật',symbol:'sun',color:'#ffd262',spot:'Đầu cầu',note:'Lời tố viết rằng Quốc Chẩn mở cửa nam vào canh ba.'},
  {x:-14,z:-5.74,label:'Liên',symbol:'flower-lotus',color:'#ff9072',spot:'Thủy đình Tây',note:'Sổ tụng kinh ghi Quốc Chẩn ở chùa suốt canh ba.'},
  {x:14,z:-5.74,label:'Nguyệt',symbol:'moon',color:'#80efe7',spot:'Thủy đình Đông',note:'Một biên nhận kể việc giao trăm lạng vàng cho Trần Phẫu.'}
]
export const gate={x:0,z:-10,label:'Cửa điện',symbol:'lock-key'}
export const end={x:0,z:-13.6,label:'Trần Quốc Chẩn',symbol:'scroll'}
export const exit={x:0,z:24.8,label:'Cổng Nam',symbol:'key'}
export const bridges=[-15,15].map(x=>({x,z:8,label:'Cầu đá',symbol:'arrow-right',color:'#8cf4f0'}))
export const deadline=45
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const pillars=[]
export const trees=[
  [-6.5,21,1.07,1],[7.33,20,1.35,0],[-11,23,1.45,0],[12.6,21.3,1.24,1],
  [-8.7,6.9,1.26,1],[9,6.6,1.01,0],[-17.7,3.1,1.12,0],[18.2,1,1.57,1],
  [-10,-5.09,.94,0],[10,-5,1.15,1],[-17,-11,1.15,0],[17,-11,1.16,0]
]
for(const s of [-1,1]){
  for(const x of [2.34,5.15])pillars.push([x*s,24.71,.58])
  for(const [x,z] of [[3.82,7.42],[5.42,-5.49],[9,19.9],[16.8,-1.22]])pillars.push([s*x,z,.31])
  for(const z of [-4,1.4,6.55,20.26])pillars.push([s*(z<8?4.91:6.63),z,.76])
  for(const z of [7.43,18.57])pillars.push([s*2.59,z,.58])
  for(const x of [1.93,4.59,7.29])pillars.push([x*s,-8.97,.51])
  for(const dx of [-2.48,2.48])for(const z of [-7.85,-4.15])pillars.push([14*s+dx,z,.51])
}
export const rocks=trees.map(([x,z,s])=>[x,z,s*1.23])
export function height(x,z){
  if(z>=7.68&&z<=18.32){
    if(Math.abs(x)<3)return .16+.95*(1-((z-13)/5.32)**2)
    return .075
  }
  if(Math.abs(x)<9.5&&z<-5.72)return clamp((-5.72-z)/2.88,0,1)*1.1
  if(Math.abs(Math.abs(x)-14)<3.1&&z<-2.03)return clamp((-2.03-z)/1.25,0,1)*.5
  return 0
}
export function valid(x,z,open=false,returning=false){
  const u=Math.abs(x)
  if(u>19.75||z>25.3||z< -12.75)return false
  if(returning&&u<2.56&&z>7.68&&z<9.42)return false
  if(z>7.38&&z<18.62&&u>1.84&&Math.abs(u-15)>1.39)return false
  if(z< -10.04&&(!open||u>1.16))return false
  if(z< -5.65&&u>3.16&&u<10.03)return false
  if(z< -8.18&&u>3.16)return false
  if(z< -2.01&&z> -3.78&&u>10.5&&u<17.39&&Math.abs(u-14)>1.37)return false
  if(z<= -3.78&&Math.abs(u-14)>2.55&&u>10.5&&u<17.39)return false
  if(z< -5.25&&Math.abs(u-14)<1.55)return false
  if(z< -5.25&&u>10.03&&u<=10.5)return false
  for(const [px,pz,r] of obstacles)if((x-px)**2+(z-pz)**2<r*r)return false
  return true
}
export const obstacles=[...pillars,...rocks]
export function move(p,dx,dz,open,returning=false){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.09))
  for(let i=0;i<n;i++){
    const px=p.x,pz=p.z
    if(valid(p.x+dx/n,p.z,open,returning))p.x+=dx/n
    if(valid(p.x,p.z+dz/n,open,returning))p.z+=dz/n
    if(p.x!==px||p.z!==pz)continue
    // Project a glancing impact onto the tangent instead of sticking to a post.
    for(const [x,z,r] of obstacles){
      const a=p.x-x,b=p.z-z,d=Math.hypot(a,b)
      if(d>r+.1)continue
      const v=(a*dz-b*dx)/(n*d*d)
      if(valid(p.x-v*b,p.z+v*a,open,returning)){
        p.x-=v*b;p.z+=v*a;break
      }
    }
  }
}
export function patrol(i,t){
  if(i>=2){
    // Each south walk bends around a different grove. Face its tangent.
    const a=t*.43+2*i,side=i===2?1:-1
    const u=10.45+5.75*Math.cos(a),du=-5.75*Math.sin(a)
    const bend=Math.tanh((u-8.73)*.77)
    const [center,offset]=side>0?[23.07,.65]:[21.85,-1.38]
    const z=center+offset*bend+.53*Math.sin(a)
    const dz=offset*.77*(1-bend*bend)*du+.53*Math.cos(a)
    return {x:side*u,z,yaw:Math.atan2(-side*du,-dz)}
  }
  const a=t*.332+i*2.3, side=i?1:-1
  return {x:side*(8.78+5.7*Math.cos(a)),z:.66+2.56*Math.sin(a),yaw:Math.atan2(side*5.7*Math.sin(a),-2.56*Math.cos(a))}
}
export function visible(g,p){
  const d=dist(g,p)
  if(d>5.3||height(p.x,p.z)>.34)return false
  return d<1.08||(-(p.x-g.x)*Math.sin(g.yaw)-(p.z-g.z)*Math.cos(g.yaw))>d*.82
}
export function targets(s){
  if(s.returning)return [exit]
  return s.mask===7?[s.open?end:gate]:relics.filter((r,i)=>!(s.mask&(1<<i)))
}
export const near=(s,p)=>targets(s).find(r=>dist(r,p)<(r===gate||r===end||r===exit?2.32:1.83))
export const newSeed=()=>Math.floor(Math.random()*81)
export function fresh(seed=0){return {mask:0,open:false,returning:false,done:false,caught:0,time:0,locks:[1,0,0],seed,wave:0,defeated:0}}
export function restore(raw){
  try{
    const s=JSON.parse(raw)
    // Existing players keep their seals and can continue through an already open door.
    if(s.seed===undefined&&s.wave===undefined&&s.defeated===undefined){
      s.seed=0;s.wave=s.open?2:s.mask?1:0;s.defeated=0
    }
    if(Number.isInteger(s.mask)&&s.mask>=0&&s.mask<=7&&typeof s.open==='boolean'&&(!s.open||s.mask===7)
      &&typeof s.returning==='boolean'&&(!s.returning||s.open)
      &&typeof s.done==='boolean'&&(!s.done||s.returning)&&Number.isInteger(s.caught)&&s.caught>=0&&Number.isFinite(s.time)&&s.time>=0
      &&Array.isArray(s.locks)&&s.locks.length===3&&s.locks.every(n=>[0,1,2].includes(n))
      &&Number.isInteger(s.seed)&&s.seed>=0&&s.seed<81
      &&Number.isSafeInteger(s.defeated)&&s.defeated>=0
      &&[0,1,2].includes(s.wave)&&(!s.wave||s.mask!==0)&&(s.wave!==2||s.mask===7)
      &&(!s.open||s.wave===2&&s.locks.every((n,i)=>n===i)))return s
  }catch{}
  return fresh()
}
export function take(s,p,choice){
  const target=near(s,p)
  if(!target||s.done)return
  if(target===gate)return s.wave===2?'lock':'ambush'
  if(target===end){s.returning=true;return 'letter'}
  if(target===exit){s.done=true;return 'end'}
  const id=relics.indexOf(target)
  if(s.mask&&s.wave===0)return 'ambush'
  if(choice===undefined)return 'quiz'
  if(choice!==quizFor(s.seed,id).correct)return 'wrong'
  s.mask|=1<<id
  return id
}
export function unlock(s){
  if(s.mask===7 && s.wave===2 && s.locks.every((v,i)=>i===v))s.open=true
  return s.open
}
