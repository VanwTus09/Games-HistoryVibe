import {test} from 'node:test'
import assert from 'node:assert/strict'
import {player,blank,deliver,restore,board,solid,nearby,beginRace,checkRace,move,trade,battle,tick,slash,guard,alarm} from '../../src/port/game.js'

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
