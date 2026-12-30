import {patrol,valid,move,dist,visible,clamp,height} from './logic.js'

const face=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z)
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const towards=(a,b)=>Math.cos(face(a,b)-a.yaw)
const dec=(v,dt)=>Math.max(0,v-dt)
const south=(g)=>g.index===2||g.index===3
const createGuard=(i,t)=>({
  index:i,...(i<4?patrol(i,t):{x:0,z:0,yaw:0}),state:i<4?'patrol':'off',hp:3,max:3,
  timer:0,alert:0,speed:1.6,flash:0,leader:false,route:null,routeTime:0
})
export function encounter(t=0){
  return {guards:Array.from({length:6},(_,i)=>createGuard(i,t)),wave:0,health:100,
    guard:100,guarding:false,parry:0,invulnerable:0,damage:0,combo:0,window:0,
    swing:0,impact:false,cool:0,alert:0,heat:0,quiet:0,flash:0,effects:[],events:[]}
}
export const active=g=>!['patrol','off','down','return'].includes(g.state)
const alive=g=>g.state!=='down'&&g.state!=='off'

function clear(a,b,s){
  const n=Math.ceil(dist(a,b)*4)
  for(let j=1;j<n;j++){
    if(!valid(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n,s.open,s.returning&&!s.done))return false
  }
  return true
}

// Search the walkable half-metre grid only when a column, wall or lake blocks pursuit.
function detour(a,b,s){
  const width=83,sz=width*81,prev=new Int16Array(sz).fill(-1)
  const id=p=>(Math.round(p.z*2)+27)*width+Math.round(p.x*2)+41
  const pos=n=>({x:(n%width-41)*.5,z:((n/width|0)-27)*.5})
  const start=id(a),queue=[start]
  let best=start,closest=dist(a,b)
  prev[start]=start
  for(let j=0;j<queue.length;j++){
    const current=queue[j],p=pos(current),d=dist(p,b)
    if(d<closest){best=current;closest=d}
    if(d<.74)break
    for(const step of [1,-1,width,-width]){
      const next=current+step
      if(prev[next]!==-1)continue
      const q=pos(next)
      if(!valid(q.x,q.z,s.open,s.returning&&!s.done))continue
      prev[next]=current;queue.push(next)
    }
  }
  while(best!==start){
    const point=pos(best)
    if(clear(a,point,s))return point
    best=prev[best]
  }
  return b
}
function pursue(g,target,s,dt,speed){
  let next=target
  if(!clear(g,target,s)){
    if(!g.route||g.routeTime<=0||dist(g,g.route)<.32){
      g.route=detour(g,target,s);g.routeTime=.55
    }
    next=g.route
  }
  g.yaw=face(g,next)
  const step=Math.min(dist(g,next),dt*speed)
  move(g,-Math.sin(g.yaw)*step,-Math.cos(g.yaw)*step,s.open,s.returning&&!s.done)
  g.speed=speed
}
function state(g,name,time=0){
  g.state=name;g.timer=time;g.speed=0
}
export function ambush(f,p,s){
  if(f.wave||s.done||!s.mask||s.wave===2)return false
  if(s.wave===1&&(s.mask!==7||Math.abs(p.x)>4.25||p.z>1.9))return false
  f.wave=s.wave+1
  const finale=f.wave===2
  for(let i=0;i<(finale?2:1);i++){
    const g=f.guards[4+i]
    Object.assign(g,createGuard(4+i,0))
    g.leader=finale&&i===0
    g.hp=g.max=g.leader?6:3
    if(finale){g.x=i?2.1:-2.1;g.z=p.z< -4?-.2:-5.1}
    else{
      const side=Math.abs(p.x)>9?Math.sign(p.x):0
      g.x=side*14;g.z=side?1.2:1.4
    }
    g.yaw=face(g,p)
    state(g,'arrival',i?1.75:1.04)
  }
  f.events.push(finale?'captain':'ambush')
  f.flash=1
  return true
}

export function setGuard(f,on){
  if(!on){f.guarding=false;return}
  if(f.guarding||f.guard<15||f.swing>0)return
  f.guarding=true
  f.parry=.29
}
function closest(f,p,s,range){
  let target=null,best=range
  for(const g of f.guards){
    const d=dist(g,p)
    if(alive(g)&&d<best&&clear(g,p,s)){best=d;target=g}
  }
  return target
}
export function slash(f,p,s){
  if(!s.mask||f.cool>0||f.guarding||f.guard<10||f.health<=0)return false
  const g=closest(f,p,s,3.32)
  if(g)p.yaw=face(p,g)
  f.combo=f.window>0?f.combo%3+1:1
  f.window=1.08
  f.swing=.43;f.impact=false;f.cool=f.combo===3?.7:.47
  f.guard-=10;f.events.push('slash')
  return true
}
function sparks(f,g,p,type){
  f.effects.push({x:(g.x+p.x)*.5,z:(g.z+p.z)*.5,y:height(p.x,p.z)+1.13,type,age:0})
  f.events.push(type)
}
function strike(f,g,p,s,amount,parry=false){
  g.hp=Math.max(0,g.hp-amount)
  g.flash=.23;g.alert=5.4
  const dir=face(p,g),push=parry?.47:.23
  move(g,-push*Math.sin(dir),-push*Math.cos(dir),s.open,s.returning&&!s.done)
  sparks(f,g,p,parry?'parry':'strike')
  if(g.hp===0){
    state(g,'down',1.1)
    s.defeated++
    f.events.push('down')
  }else if(!g.leader||parry||f.combo===3||g.state!=='windup'){
    state(g,'stagger',parry?1.32:g.leader?.21:.39)
  }
}
function spear(f,g,p,s,dashing){
  state(g,'recover',g.leader?.85:1.22)
  if(dashing||f.invulnerable>0||dist(p,g)>2.42||towards(g,p)<.54||!clear(g,p,s))return
  if(f.guarding&&towards(p,g)>.12){
    if(f.parry>0){
      strike(f,g,p,s,2,true)
      f.guard=Math.min(f.guard+25,100)
      f.invulnerable=.54
      return
    }
    if(f.guard>=23){
      f.guard-=23;f.invulnerable=.26
      sparks(f,g,p,'block')
      if(f.guard<15)f.guarding=false
      return
    }
    f.guarding=false
  }
  f.health=Math.max(0,f.health-(g.leader?32:21))
  f.damage=.48;f.invulnerable=.81
  const dir=face(g,p)
  move(p,-.34*Math.sin(dir),-.34*Math.cos(dir),s.open,s.returning&&!s.done)
  sparks(f,g,p,'hurt')
}

// Timers and all damage use simulation time. Menus freeze the encounter.
export function advance(f,s,p,t,dt,started,dashing){
  for(const k of ['parry','window','cool','damage','invulnerable','quiet','flash'])f[k]=dec(f[k],dt)
  for(const a of f.effects)a.age+=dt
  f.effects=f.effects.filter(a=>a.age<.4)
  if(f.guarding){
    const target=closest(f,p,s,4)
    if(target)p.yaw=face(p,target)
  }
  if(!f.guarding&&f.cool<=0)f.guard=clamp(f.guard+dt*27,0,100)
  f.swing=dec(f.swing,dt)
  if(f.swing>0&&!f.impact&&f.swing<=.295){
    f.impact=true
    for(const g of f.guards){
      if(!alive(g)||dist(p,g)>2.66||towards(p,g)<(f.combo===3?-.28:.06)||!clear(g,p,s))continue
      strike(f,g,p,s,f.combo===3?2:1)
    }
  }
  if(started&&!s.done)ambush(f,p,s)
  let danger=0
  for(const g of f.guards){
    if(g.state==='off')continue
    for(const k of ['timer','flash','routeTime'])g[k]=dec(g[k],dt)
    if(g.state==='down'){
      if(!g.timer)state(g,'off')
      continue
    }
    if(g.state==='patrol'){
      Object.assign(g,patrol(g.index,t))
      g.speed=1.6
      const sees=started&&!s.done&&!f.quiet&&!f.wave&&!dashing&&visible(g,p)&&clear(g,p,s)
      g.alert=clamp(g.alert+(sees?1.28:-1.1)*dt,0,1)
      if(g.alert>=1&&s.mask){
        state(g,'chase')
        g.alert=5
        f.events.push('spotted')
      }
      continue
    }
    if(g.state==='return'){
      const goal=patrol(g.index,t)
      if(dist(g,goal)<.32){state(g,'patrol');g.alert=0}
      else pursue(g,goal,s,dt,3.8)
      continue
    }
    if(g.index<4){
      const far=dist(g,p)>7.7||!clear(g,p,s)
      g.alert=far?dec(g.alert,dt*2.25):5
      if(!g.alert||s.done||f.wave||s.open&&!s.returning&&p.z< -6){
        state(g,'return')
        continue
      }
    }
    danger++
    if(g.state==='arrival'||g.state==='recover'||g.state==='stagger'){
      if(g.timer===0)state(g,'chase')
      continue
    }
    if(g.state==='windup'){
      if(!g.timer)spear(f,g,p,s,dashing)
      continue
    }
    const d=dist(g,p)
    if(d<1.91&&clear(g,p,s)){
      g.yaw=face(g,p)
      g.windup=g.leader?.76:.97
      state(g,'windup',g.windup)
    }else{
      pursue(g,p,s,dt,g.leader?3.46:south(g)?3.68:3.05)
    }
    // Separate attackers near the target while keeping them on walkable ground.
    for(const other of f.guards){
      if(g===other||!active(other)||dist(g,other)>1.13)continue
      const a=face(g,other)
      move(g,Math.sin(a)*dt,Math.cos(a)*dt,s.open,s.returning&&!s.done)
    }
  }
  if(f.wave&&!f.guards.slice(4).some(alive)){
    s.wave=f.wave
    f.wave=0
    f.health=Math.min(100,f.health+35);f.guard=100;f.quiet=4
    f.events.push('clear')
  }
  f.heat=Math.min(3,danger+(s.returning&&danger?1:0))
  f.alert=Math.max(0,...f.guards.filter(g=>g.state==='patrol').map(g=>g.alert))
}
