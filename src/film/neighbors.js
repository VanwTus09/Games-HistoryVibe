import {pedestrianPath,blocked} from './drive.js'
import {dist,pi} from '../port/game.js'
import {alarm} from './life.js'

const glide=(a,b,dt,k)=>a+(b-a)*(1-Math.exp(-dt*k))
const ahead=(p,x,z)=>(p.x-x)*Math.sin(p.yaw)+(p.z-z)*Math.cos(p.yaw)

export function neighborhood(){
 const people=Array.from({length:14},()=>({clock:0,offset:0,state:'walk',timer:0,side:1}))
 const traffic=Array.from({length:4},(_,i)=>({
  x:(i%2?1:-1)*((i*28.32+37)%110-55),z:0,roll:0,v:3.54,lean:0,riding:true
 }))
 let cooldown=0
 function step(s,p,dt){
  cooldown=Math.max(0,cooldown-dt)
  let warning=''
  const fast=p.riding&&Math.abs(p.v)>8
  const crowd=people.map((w,i)=>{
   const a=pedestrianPath(i,w.clock),r=dist(a,p)
   w.timer=Math.max(0,w.timer-dt)
   const danger=fast&&r<5&&ahead(p,a.x,a.z)>-.3
   if(danger||r<1.32){
    if(!w.timer)w.side=a.z>=p.z?1:-1
    w.timer=danger?1.5:.74
   }
   // Briskly step away, then ease back onto the walking circuit.
   const browsing=(s.time+7*i)%31>28.5&&i%3===2
   w.state=w.timer?(danger?'startled':'yield'):browsing?'browse':'walk'
   const pace=w.timer?1.42:browsing?.25:s.rep>4&&r<3?.62:1
   w.clock+=dt*pace
   const q=pedestrianPath(i,w.clock)
   const next=glide(w.offset,w.timer?w.side*(danger?1.35:.79):0,dt,w.timer?6:2.6)
   if(!blocked(q.x,q.z+next,.18))w.offset=next
   else w.offset=0
   q.z+=w.offset
   q.state=w.state
   if(fast&&dist(p,q)<1.08&&!cooldown&&!s.heat){
    cooldown=9
    s.rep=Math.max(-5,s.rep-1)
    alarm(s)
    warning='Suýt tông người! −1 uy tín · Tuần tra đang đuổi'
   }
   return q
  })
  traffic.forEach((c,i)=>{
   const side=i%2?1:-1,base=(i<2?2.47:-18)+side*(i%2?1.78:1.19)
   const gap=side*(p.x-c.x),near=gap> -1.4&&gap<6&&Math.abs(p.z-base)<1.6
   c.state=near?'yield':'ride'
   c.v=glide(c.v,near?.85:3.54,dt,near?6:1.6)
   const offset=near?(p.z>=base?-1:1)*1.56:0
   const dz=glide(c.z||base,base+offset,dt,3.6)-(c.z||base)
   c.z=(c.z||base)+dz
   c.x+=side*c.v*dt
   if(Math.abs(c.x)>55)c.x-=side*110
   c.yaw=-side*pi/2+side*Math.atan2(dz,Math.max(.01,c.v*dt))*.4
   c.roll+=c.v*dt
  })
  return {traffic,crowd,warning}
 }
 return step
}
