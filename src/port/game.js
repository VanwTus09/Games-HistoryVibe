export const pi=Math.PI, clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const docks=[-42,0,42]
export const buildings=[]
for(const z of [-9,-27])for(const side of [-1,1])for(const x of [9,15,21,27,40,46,52])buildings.push({x:x*side,z})
export const markets=[
 {x:-19,z:1,name:'Chợ vải',prices:[4,11,10]},
 {x:19,z:1,name:'Hàng gốm',prices:[10,5,11]},
 {x:0,z:-20,name:'Hàng tiêu',prices:[11,10,4]}]
export const goods=['Lụa','Gốm','Tiêu']
export const people=[
 {x:-1.26,z:4,name:'Chị Loan',icon:'scroll'},
 {x:42,z:4,name:'Kho Đông',icon:'anchor'},
 {x:34,z:-18,name:'Thầy ký',icon:'book-open'},
 {x:-42,z:4,name:'Bến Tây',icon:'flag'},
 {x:0,z:-36,name:'Chủ hiệu',icon:'coins'}
]
export const pins=[...people,...markets,...docks.map(x=>({x,z:15,name:'Xuống thuyền',icon:'sailboat',dock:true}))]
export const survivor={x:18,z:26,name:'Cứu Bảy',icon:'anchor'}
export const rescueId=pins.length,rescueTime=45
export const waiting=s=>s.stage===1&&!s.saved&&s.left>0
export function drift(s,dt,race){
 if(!waiting(s)||race)return false
 s.left=Math.max(0,s.left-dt)
 return !s.left
}
export function rescue(p,s,race){
 if(race||nearby(p,s)!==rescueId)return false
 s.saved=true;s.left=0
 return true
}
export const missions=['Gặp chị Loan','Giao hòm ở kho Đông','Lấy sổ của thầy ký','Định đoạt cuốn sổ','Tự do khám phá']
export const blank=()=>({stage:0,cash:12,bag:[0,0,0],ending:'',paid:false,deals:0,saved:false,left:0,method:''})
export function restore(raw){
 try{
  const s=JSON.parse(raw)
  // Existing port saves predate the witness and the ledger method.
  if(!('saved' in s)){
   s.saved=false;s.left=s.stage===1?rescueTime:0
   s.method=s.stage>=3?(s.paid?'pay':'steal'):''
  }
  if(typeof s.saved!=='boolean'||s.saved&&!s.stage||!Number.isFinite(s.left)||s.left<0||s.left>rescueTime||
   s.left&&(s.stage!==1||s.saved)||!['','pay','steal','testify'].includes(s.method)||
   (s.stage>=3)!==!!s.method||s.paid!==(s.method==='pay')||!s.saved&&(s.method==='testify'||s.ending==='truth'))return blank()
  if([0,1,2,3,4].includes(s.stage)&&[s.cash,s.deals].every(n=>Number.isSafeInteger(n)&&n>=0)&&
   Array.isArray(s.bag)&&s.bag.length===3&&s.bag.every(v=>Number.isInteger(v)&&v>=0)&&s.bag.reduce((a,b)=>a+b)<=6&&
   typeof s.paid==='boolean'&&(s.stage===4?['justice','profit','truth'].includes(s.ending):s.ending===''))return s
 }catch{}
 return blank()
}
export function trade(s,i,j,sell=false){
 const price=markets[i]?.prices[j]
 if(!price)return false
 if(sell?s.bag[j]<1:s.cash<price||s.bag.reduce((a,b)=>a+b)>=6)return false
 s.cash+=price*(sell?1:-1);s.bag[j]+=sell?-1:1
 if(sell)s.deals++
 return true
}
export const targets=s=>s.stage===3?[3,4]:s.stage<3?[s.stage]:[]
export function deliver(s,i,choice){
 if(!targets(s).includes(i))return false
 if(i===0&&choice!=='river')return false
 if(i===0)s.left=rescueTime
 if(i===1){s.left=0;s.cash+=8}
 if(i===2){
  if(!['steal','pay','testify'].includes(choice)||choice==='testify'&&!s.saved)return false
  if(choice==='pay'&&s.cash<32)return false
  s.method=choice;s.paid=choice==='pay'
  if(s.paid)s.cash-=32
 }
 if(i>=3){
  if(choice==='truth'){
   if(i!==3||!s.saved)return false
   s.ending='truth'
  }else{
   s.ending=i===3?'justice':'profit'
   s.cash+=i===3?20:80
  }
 }
 s.stage++
 return true
}
export function solid(x,z,pad=.38){
 if(z>8.65)return z>16.45||!docks.some(k=>Math.abs(x-k)<2.35-pad)
 if(x< -56||x>56||z< -39)return true
 const u=Math.abs(x)
 if(Math.min(Math.abs(z+9),Math.abs(z+27))<4.18+pad&&((u>=6-pad&&u<=30+pad)||(u>=37-pad&&u<=55+pad)))return true
 if(Math.abs(z-7)<.85&&[7,28,49].some(k=>Math.abs(u-k)<.63))return true
 if(Math.abs(z-3.85)<.65&&Math.abs(u-6.61)<1.5)return true
 if(Math.abs(z-1.6)<.7&&[13.5,23.6,45].some(k=>Math.abs(u-k)<1.46))return true
 if(Math.abs(z-7)<.79&&docks.some(k=>Math.abs(Math.abs(x-k)-3.86)<1.28))return true
 if(Math.abs(z+10)<.5+pad&&Math.abs(u-4.4)<.36+pad)return true
 if(markets.some(m=>Math.abs(x-m.x)<2.18+pad&&Math.abs(z-(m.z-1.38))<.8+pad))return true
 return false
}
export function move(p,x,z){
 const count=Math.max(1,Math.ceil(Math.hypot(x,z)/.15))
 for(let n=0;n<count;n++){
  if(p.boat){
   p.x=clamp(p.x+x/count,-55,55);p.z=clamp(p.z+z/count,19,36)
  }else{
   if(!solid(p.x+x/count,p.z))p.x+=x/count
   if(!solid(p.x,p.z+z/count))p.z+=z/count
  }
 }
}
export function beginRace(p){
 if(!p.boat)return null
 const sign=p.x>10?-1:1
 return {index:0,left:23,path:[[16,30],[40,24],[28,34],[-4,26],[-28,32],[-42,20]].map(([x,z])=>({x:x*sign,z}))}
}
export function checkRace(p,s,race,dt){
 if(!race||race.over)return
 race.left-=dt
 if(!p.boat||race.left<=0){race.over=true;return 'lost'}
 if(dist(p,race.path[race.index])<3.04){
  if(++race.index===race.path.length){s.cash+=24;race.over=true;return 'won'}
  return 'gate'
 }
}
export function nearby(p,s){
 if(p.boat&&waiting(s)&&dist(p,survivor)<4.3)return rescueId
 if(p.boat)return pins.findIndex(k=>k.dock&&Math.abs(k.x-p.x)<4.3&&p.z<23)
 const options=targets(s)
 for(const i of options)if(dist(p,pins[i])<2.7)return i
 return pins.findIndex((k,i)=>i>=people.length&&(k.dock?p.z>=13&&Math.abs(p.x-k.x)<2.15:dist(p,k)<2.65))
}
export function board(p,s){
 const k=pins[nearby(p,s)]
 if(!k?.dock)return false
 p.boat=!p.boat;p.dock=k.x;p.x=k.x;p.z=p.boat?20:14.6;p.yaw=p.boat?-pi/2:0
 return true
}
// Route along the cross streets if there is a building between a patrol and its target.
function clear(p,q){
 const n=Math.ceil(dist(p,q)*2)
 for(let i=1;i<n;i++)if(solid(p.x+(q.x-p.x)*i/n,p.z+(q.z-p.z)*i/n))return false
 return true
}
function nextTurn(g,p){
 const queue=[{x:Math.round(g.x),z:Math.round(g.z)}],visited=new Set()
 for(let j=0;j<queue.length&&j<5000;j++){
  const a=queue[j]
  if(dist(a,p)<1.35){
   let b=a
   while(b.parent&&!clear(g,b))b=b.parent
   return b
  }
  for(const [x,z] of [[a.x+1,a.z],[a.x-1,a.z],[a.x,a.z+1],[a.x,a.z-1]]){
   const id=z*128+x
   if(!visited.has(id)&&!solid(x,z)){visited.add(id);queue.push({x,z,parent:a})}
  }
 }
 return p
}
export const player=()=>({x:0,z:12.55,yaw:0,boat:false})
export function battle(){
 return {health:100,stamina:100,guarding:false,parry:0,inv:0,cool:0,swing:0,combo:0,chain:0,heat:0,escape:0,hurt:0,effects:[],
 guards:[[-29,4],[25,6],[34,-26],[5,-17],[-33,-28]].map(([x,z],i)=>({x,z,home:{x,z},state:'walk',leader:i===2,hp:i===2?5:3,yaw:0,timer:0,flash:0,speed:0,route:0}))}
}
const facing=(p,q)=>Math.atan2(p.x-q.x,p.z-q.z)
export function alarm(f,level=1){
 f.heat=clamp(f.heat+level,0,3);f.escape=0
}
function closest(f,p){
 return f.guards.filter(g=>g.hp>0&&dist(g,p)<3.4&&clear(g,p)).sort((a,b)=>dist(a,p)-dist(b,p))[0]
}
export function slash(f,p){
 if(p.boat||f.cool||f.guarding||f.stamina<10)return
 const target=closest(f,p)
 if(target){p.yaw=facing(p,target);if(!f.heat)alarm(f)}
 f.combo=f.chain?f.combo%3+1:1;f.chain=1;f.cool=f.combo===3?.62:.42;f.swing=.43;f.stamina-=10;f.hit=false
}
export function guard(f,p,on){
 if(on&&!f.guarding&&f.stamina>=12&&!p.boat&&!f.swing){f.guarding=true;f.parry=.3}
 if(!on)f.guarding=false
}
function strike(f,p,g,amount,parry=false){
 g.hp=Math.max(0,g.hp-amount);g.timer=g.hp?(parry?1:.36):1.1
 g.state=g.hp?'stagger':'down';g.flash=.23
 f.effects.push({x:g.x,z:g.z,y:1.1,type:parry?'parry':'strike',age:0})
}
export const escapeTime=f=>1.7+.63*f.heat
export function tick(f,p,t,dt,dashing){
 for(const k of ['inv','parry','swing','cool','chain','hurt'])f[k]=Math.max(0,f[k]-dt)
 f.effects=f.effects.filter(e=>(e.age+=dt)<.4)
 if(!f.guarding&&!f.cool)f.stamina=Math.min(100,f.stamina+dt*22)
 if(f.guarding){const g=closest(f,p);if(g)p.yaw=facing(p,g)}
 if(!f.hit&&f.swing&&f.swing<=.29){
  f.hit=true
  for(const g of f.guards)if(g.hp&&dist(g,p)<2.8&&Math.cos(facing(p,g)-p.yaw)>-.1&&clear(p,g))strike(f,p,g,f.combo===3?2:1)
 }
 let close=false
 for(const [i,g] of f.guards.entries()){
  g.timer=Math.max(0,g.timer-dt);g.flash=Math.max(0,g.flash-dt);g.route-=dt;g.speed=0
  if(!g.hp){
   if(g.state==='down'&&!g.timer){g.state='off';g.timer=25}
   if(g.state==='off'&&!g.timer&&dist(g.home,p)>10){Object.assign(g,g.home,{hp:g.leader?5:3,state:'walk'})}
   continue
  }
  const d=dist(g,p)
  // Once the runner rounds a corner, patrols can only search the last visible spot.
  const seen=f.heat&&!p.boat&&d<8+1.45*f.heat&&clear(g,p)
  if(seen){
   close=true;g.lastSeen={x:p.x,z:p.z};g.search=2
  }else g.search=f.heat&&!p.boat?Math.max(0,(g.search||0)-dt):0
  const agro=seen||g.search>0
  if(['stagger','recover'].includes(g.state)&&g.timer)continue
  if(g.state==='windup'&&agro){
   if(g.timer)continue
   g.state='recover';g.timer=1
   if(d<2.6&&seen&&!dashing&&!f.inv){
    if(f.guarding&&f.parry){strike(f,p,g,2,true);f.inv=.55}
    else if(f.guarding&&f.stamina>=16){f.stamina-=16;f.inv=.33;f.effects.push({x:p.x,z:p.z,y:1,type:'block',age:0})}
    else {f.health=Math.max(0,f.health-(g.leader?30:19));f.hurt=.45;f.inv=.78;f.guarding=false}
   }
   continue
  }
  if(seen&&d<2){
   g.yaw=facing(g,p);g.state='windup';g.timer=g.windup=g.leader?.74:.98;continue
  }
  g.state=agro?'chase':'walk'
  let goal=agro?g.lastSeen:{x:g.home.x+Math.sin(t*.34+i)*(i===2?1:4),z:g.home.z+Math.cos(t*.3+i)*(i===2?6:1)}
  if(!clear(g,goal)){
   if(g.route<=0||!g.point||dist(g,g.point)<.45){g.point=nextTurn(g,goal);g.route=.65}
   goal=g.point
  }
  if(dist(g,goal)>.15){
   g.speed=agro?3.95:1.24;g.yaw=facing(g,goal)
   move(g,-Math.sin(g.yaw)*dt*g.speed,-Math.cos(g.yaw)*dt*g.speed)
  }
 }
 if(f.heat){
  f.escape=close?0:f.escape+dt
  if(f.escape>escapeTime(f)){f.heat=0;f.escape=0}
 }
}
