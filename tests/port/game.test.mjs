import {drive,mount,start,pedestrianPath,blocked,stops,jump,jumpHeight,jumpSeconds} from '../../src/film/drive.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {waiting,rescue,drift,survivor,rescueTime,player,blank,deliver,restore,board,solid,nearby,beginRace,checkRace,move,trade,battle,tick,slash,guard,alarm} from '../../src/port/game.js'

test('History prompt gates the cargo. A merchant can earn enough to buy the ledger.',()=>{
 const s=blank()
 assert.equal(deliver(s,0,'wrong'),false)
 assert.equal(deliver(s,1),false)
 assert.ok(deliver(s,0,'river'))
 assert.ok(deliver(s,1))
 assert.equal(s.cash,20)
 assert.equal(deliver(s,2,'pay'),false)
 for(let i=0;i<3;i++)assert.ok(trade(s,1,1))
 for(let i=0;i<3;i++)assert.ok(trade(s,0,1,true))
 assert.equal(s.cash,38)
 assert.ok(deliver(s,2,'pay'))
 assert.ok(deliver(s,3))
 assert.equal(s.cash,26)
 assert.equal(s.ending,'justice')
 assert.equal(deliver(s,4),false)
 assert.deepEqual(restore(JSON.stringify(s)),s)
})
test('Stolen ledger can be sold, trade remains open and malformed saves reset',()=>{
 const s=blank()
 for(const [i,choice] of [[0,'river'],[1],[2,'steal'],[4]])assert.ok(deliver(s,i,choice))
 assert.equal(s.ending,'profit');assert.equal(s.cash,100)
 assert.equal(trade(s,0,1,true),false)
 for(let i=0;i<6;i++)assert.ok(trade(s,0,0))
 assert.equal(trade(s,1,2),false)
 for(const raw of ['{','null',...[
  {stage:3},{ending:'invalid'},{cash:-2},{bag:[1,2,4]},{deals:1.5},{paid:0}
 ].map(diff=>JSON.stringify({...s,...diff}))])assert.deepEqual(restore(raw),blank())
})
test('The witness requires a boat, proximity and an open window. A race pauses the countdown.',()=>{
 const s=blank(),p={...survivor,boat:false}
 assert.ok(deliver(s,0,'river'))
 assert.equal(rescue(p,s),false)
 p.boat=true
 assert.equal(rescue({...p,x:25},s),false)
 const race=beginRace(p)
 assert.equal(rescue(p,s,race),false)
 assert.equal(drift(s,65,race),false)
 assert.equal(s.left,rescueTime)
 drift(s,44.9)
 assert.equal(rescue(p,s),true)
 assert.equal(rescue(p,s),false)
 assert.equal(waiting(s),false)
 assert.deepEqual(restore(JSON.stringify(s)),s)
 assert.ok(deliver(s,1))
 assert.ok(deliver(s,2,'testify'))
 assert.equal(deliver(s,4,'truth'),false)
 assert.ok(deliver(s,3,'truth'))
 assert.equal(s.cash,20)
 assert.equal(s.ending,'truth')
 assert.deepEqual(restore(JSON.stringify(s)),s)
})
test('Missing the rescue or leaving early preserves both original ledger paths',()=>{
 for(const timeout of [true,false]){
  const s=blank()
  deliver(s,0,'river')
  if(timeout){
   assert.equal(drift(s,45),true)
   assert.equal(drift(s,1),false)
  }
  deliver(s,1)
  assert.equal(rescue({...survivor,boat:true},s),false)
  assert.equal(deliver(s,2,'testify'),false)
  assert.ok(deliver(s,2,'steal'))
  assert.equal(deliver(s,3,'truth'),false)
  assert.ok(deliver(s,3,'finish'))
 }
})
test('Legacy port saves retain goods, progress and their ending',()=>{
 const old={stage:1,cash:51,deals:3,bag:[1,2,0],paid:false,ending:''}
 const migrated=restore(JSON.stringify(old))
 assert.equal(migrated.left,rescueTime)
 assert.deepEqual(migrated.bag,old.bag)
 const end=restore(JSON.stringify({...old,stage:4,ending:'justice',paid:true}))
 assert.equal(end.method,'pay')
 assert.equal(end.ending,'justice')
 for(const bad of [{left:-2},{left:46},{saved:true},{method:'testify'}])
  assert.deepEqual(restore(JSON.stringify({...migrated,...bad})),blank())
})
test('No walking into water or houses and only the three docks support disembarking',()=>{
 const s=blank(),p=player()
 move(p,8,0);assert.ok(p.x<2)
 move(p,0,15);assert.ok(p.z<16.5)
 assert.ok(board(p,s));assert.equal(p.z,20)
 move(p,-19,-25);assert.equal(p.z,19)
 assert.equal(nearby(p,s),-1);assert.equal(board(p,s),false)
 move(p,-23,0);assert.ok(board(p,s));assert.equal(p.x,-42)
 move(p,0,-30);assert.ok(p.z>-5)
 assert.ok(!solid(p.x,p.z))
})
test('Six river gates pay once and the race times out without a reward',()=>{
 const s=blank(),p=player()
 assert.equal(beginRace(p),null)
 move(p,0,2);board(p,s)
 const r=beginRace(p)
 assert.equal(checkRace(p,s,r,24),'lost')
 assert.equal(s.cash,12)
 const run=beginRace(p)
 for(const q of run.path){
  const dx=q.x-p.x,dz=q.z-p.z
  move(p,dx,dz)
  const result=checkRace(p,s,run,Math.hypot(dx,dz)/10)
  assert.equal(result,run.index===6?'won':'gate')
 }
 assert.ok(run.left>0)
 assert.equal(s.cash,36)
 assert.equal(checkRace(p,s,run,1),undefined)
 assert.equal(s.cash,36)
})
test('Patrols lose the player behind closed shop walls',()=>{
 const f=battle(),p={x:18,z:-2,yaw:0}
 const g=f.guards[0]
 Object.assign(g,{x:18,z:-14})
 alarm(f,3)
 tick(f,p,0,.07,false)
 assert.equal(g.state,'walk')
 assert.equal(g.lastSeen,undefined)
 Object.assign(g,{x:13,z:-2})
 tick(f,p,1,.05,false)
 assert.equal(g.state,'chase')
 p.z=-14
 tick(f,p,2,.05,false)
 assert.deepEqual(g.lastSeen,{x:18,z:-2})
})
test('Wanted level caps at three, combat can parry or dodge, a boat breaks pursuit',()=>{
 for(const cmd of ['parry','dodge','hurt']){
  const f=battle(),p={x:0,z:4,yaw:0},g=f.guards[1]
  Object.assign(g,{x:0,z:2.5,timer:.05,windup:.9,state:'windup'})
  alarm(f,4);assert.equal(f.heat,3)
  if(cmd==='parry')guard(f,p,true)
  tick(f,p,0,.06,cmd==='dodge')
  assert.equal(g.hp,cmd==='parry'?1:3)
  assert.equal(f.health,cmd==='hurt'?81:100)
  guard(f,p,false);slash(f,p)
  assert.equal(f.combo,1)
  Object.assign(p,{x:0,z:20,boat:true})
  for(let n=0;n<100;n++)tick(f,p,n*.075,.075,false)
  assert.equal(f.heat,0)
 }
})

test('The 2000 waterfront allows travel between stops and blocks walls, quay edges and poles',()=>{
 const p=start(true)
 for(const q of stops)assert.ok(!blocked(q.x,q.z,.64))
 for(let x=-23;x<=33.5;x+=.2){
  assert.ok(!blocked(x,3.43,.64))
  assert.ok(!blocked(x,-18,.64))
 }
 for(let z=3.43;z>=-18;z-=.2)assert.ok(!blocked(33.5,z,.64))
 assert.ok(blocked(10,6.03)&&blocked(21,-9)&&blocked(0,9))
 for(let i=0;i<500;i++)drive(p,1,0,false,p.yaw,.07)
 assert.ok(p.x>53&&p.x<56&&p.v===0)
})
test('The rider must stop before dismounting and walk back to the parked bike',()=>{
 const p=start(true)
 for(let i=0;i<40;i++)drive(p,1,0,false,p.yaw,.05)
 assert.equal(mount(p),false)
 for(let i=0;i<25;i++)drive(p,0,0,true,p.yaw,.05)
 assert.ok(mount(p));const original=p.park
 assert.ok(!p.riding)
 for(let i=0;i<48;i++)drive(p,1,0,false,p.yaw,.05)
 assert.equal(mount(p),false)
 p.x=original.x
 assert.ok(mount(p))
 assert.equal(p.x,original.x)
 assert.ok(p.riding&&p.park===null)
})

test('Walk, run and sprint cover different distances and stop at the waterfront',()=>{
 for(const [run,sprint,expected] of [[false,false,1.52],[true,false,3.26],[false,true,5.85]]){
  const p=start(true)
  mount(p)
  for(let i=0;i<90;i++)drive(p,1,0,run,Math.PI,1/60,sprint)
  assert.ok(Math.abs(p.v-expected)<.001)
  for(let i=0;i<180;i++)drive(p,1,0,run,Math.PI,1/60,sprint)
  assert.ok(!blocked(p.x,p.z,.27)&&p.z>8)
  assert.ok(p.actual<.001)
 }
})
test('A jump has a single airborne arc, prevents mounting and returns to ground',()=>{
 const p=start(true)
 assert.equal(jump(p),false)
 assert.ok(mount(p)&&jump(p))
 assert.ok(!mount(p)&&!jump(p))
 let peak=0
 for(let i=0;i<Math.ceil(jumpSeconds*60);i++){
  drive(p,0,0,false,p.yaw,1/60)
  peak=Math.max(peak,jumpHeight(p.jump))
 }
 assert.ok(peak>.33&&peak<.35)
 assert.equal(p.jump,0)
 assert.equal(jumpHeight(p.jump),0)
 assert.ok(mount(p))
})

test('Default entry starts on foot within reach of the parked bike',()=>{
 const p=start()
 assert.ok(!p.riding&&!blocked(p.x,p.z))
 assert.ok(mount(p)&&p.riding)
 assert.deepEqual(p,start(true))
})

test('Walking acceleration, braking and reversal respond consistently at different frame rates',()=>{
 for(const hz of [30,60,120]){
  const p=start(),look=p.yaw
  const step=gas=>drive(p,gas,0,false,look,1/hz)
  for(let i=0;i<hz/15;i++)step(1)
  assert.ok(p.v>=1.52*.9)
  const x=p.x
  step(-1)
  assert.ok(p.x<x,'reversal must move backward on the first frame')
  for(let i=0;i<hz/15;i++)step(0)
  assert.ok(p.v<1.52*.1)
 }
})

test('Pedestrians face travel on both sides and at the ends of the lane',()=>{
 for(let i=0;i<14;i++)for(let t=0;t<180;t+=.04){
  const a=pedestrianPath(i,t),b=pedestrianPath(i,t+.001)
  const dx=b.x-a.x,dz=b.z-a.z
  assert.ok(dx*Math.sin(a.yaw)+dz*Math.cos(a.yaw)>.999*Math.hypot(dx,dz))
  assert.ok(b.distance>a.distance)
 }
})
