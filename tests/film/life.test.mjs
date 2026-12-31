import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,restore,alarm,sellPortrait,published,places,tick,transact,amount,quote,destination,printReward} from '../../src/film/life.js'
import {neighborhood} from '../../src/film/neighbors.js'
import {start,drive,blocked,pedestrianPath} from '../../src/film/drive.js'

const load=s=>restore(JSON.stringify(s))
const at=i=>({...places[i],v:0,jump:0})
const doAt=(s,i,id)=>assert.ok(transact(s,at(i),id),id)
test('The first trip finances a permanent upgrade without photos',()=>{
 const s=initial(56)
 assert.equal(transact(s,start(),'tune'),undefined)
 assert.equal(transact(s,at(1),'tune'),undefined)
 assert.equal(transact(s,{...start(),v:2},'take'),undefined)
 assert.ok(transact(s,start(),'take'))
 const resumed=load(s)
 assert.deepEqual(resumed,s)
 assert.equal(destination(s),places[1])
 assert.equal(transact(resumed,start(),'deliver'),undefined)
 doAt(resumed,1,'deliver')
 assert.equal(transact(resumed,at(1),'deliver'),undefined)
 assert.equal(resumed.favor[0],1)
 doAt(resumed,1,'tune')
 assert.equal(load(resumed).tuned,true)
 assert.equal(transact(resumed,at(1),'tune'),undefined)
 const plain=start(true),tuned=start(true)
 for(let i=0;i<33;i++)for(const p of [plain,tuned])drive(p,1,0,false,0,1/30,false,p===tuned)
 assert.ok(tuned.v>plain.v)
 for(const p of [plain,tuned]){p.v=10;drive(p,0,0,true,0,1/30,false,p===tuned)}
 assert.ok(tuned.v<plain.v)
})
test('Repeat customers pay more, favors unlock express work and late arrivals lose only the bonus',()=>{
 const s=initial(7)
 doAt(s,0,'take');doAt(s,1,'favor')
 assert.equal(s.cash,8);assert.equal(s.rep,3)
 assert.equal(transact(s,at(0),'express'),undefined)
 s.tuned=true
 doAt(s,0,'express')
 const total=amount(s)
 tick(s,start(),24)
 assert.equal(amount(s),total-12)
 doAt(s,s.job.to,'deliver')
 assert.equal(s.cash,total-4)
 assert.equal(s.favor[0],3)
 doAt(s,1,'take');doAt(s,1,'cancel')
 assert.equal(s.job,null)
 assert.equal(s.rep,4)
})
test('Patrol reaches each stationary player via unblocked streets, including the tea cart detour',()=>{
 for(const p of places){
  const s=initial(91)
  alarm(s)
  while(s.heat>0){
   tick(s,p,1/30)
   assert.ok(!blocked(s.patrol.x,s.patrol.z,.23))
  }
  assert.ok(s.time<20,p.name)
  assert.equal(s.cash,0)
  assert.equal(s.rep,-1)
 }
})
test('Diverting cargo pays once, costs trust and can lead to pursuit or escape',()=>{
 const s=initial(9)
 s.favor[0]=3
 doAt(s,0,'take')
 doAt(s,3,'divert')
 assert.equal(s.favor[0],1)
 assert.equal(s.job,null)
 assert.equal(s.rep,-3)
 assert.equal(transact(s,at(3),'divert'),undefined)
 const cash=s.cash
 while(s.heat>0)tick(s,s.patrol.x<0?places[3]:places[0],1/30)
 assert.equal(s.cash,cash)
})
test('Events can overlap deliveries, survive a reload, resolve once and expire',()=>{
 const s=initial(7)
 doAt(s,0,'take')
 tick(s,start(),18)
 assert.equal(s.event.kind,0)
 s.pin=-2
 const copy=load(s),who=s.event.at
 doAt(s,who,'returnWallet')
 assert.equal(s.rep,2)
 assert.equal(s.pin,-1)
 assert.equal(transact(s,at(who),'keep'),undefined)
 doAt(copy,who,'keep')
 assert.ok(copy.heat>0)
 assert.ok(copy.cash>s.cash)
 assert.deepEqual(copy.job,s.job)
 tick(s,start(),50)
 assert.ok(s.event)
 tick(s,start(),70)
 assert.equal(s.event,null)
})
test('Buying and reselling, market demand and capped shop income share one inventory',()=>{
 const s=initial(42)
 assert.equal(transact(s,at(4),'stock'),undefined)
 printReward(s,1);assert.equal(printReward(s,1),'')
 assert.equal(s.cash,14)
 doAt(s,4,'stock')
 assert.equal(transact(s,at(4),'stock'),undefined)
 const price=quote(s)
 tick(s,start(),35)
 assert.ok(quote(s)>price)
 doAt(s,0,'sell')
 assert.equal(s.cash,26)
 s.event={kind:1,at:2,end:70}
 doAt(s,2,'help')
 s.event={kind:2,at:3,end:96}
 doAt(s,3,'supply')
 assert.ok(!s.stock)
 assert.equal(transact(s,at(0),'stall'),undefined)
 doAt(s,0,'take');doAt(s,1,'deliver')
 doAt(s,0,'stall')
 for(let i=0;i<6;i++)tick(s,at(1),61)
 assert.equal(s.till,40)
 const copy=load(s)
 doAt(copy,0,'collect')
 assert.equal(copy.cash,s.cash+40)
 assert.equal(transact(copy,at(0),'collect'),undefined)
})
test('Bad saves cannot introduce bogus contacts, corrupt position or negative cash',()=>{
 for(const data of [{cash:-1},{favor:[]},{event:{at:72}},{job:{to:-1}},{position:{x:1e7,z:34,yaw:0}}]){
  assert.equal(load({...initial(2),done:7,...data}).done,0)
 }
 assert.equal(restore('invalid').cash,8)
})
test('Pedestrians step aside, cyclists slow and a dangerous near miss triggers only one report',()=>{
 const s=initial(12),step=neighborhood(),p=start(true)
 const walker=pedestrianPath(0,0)
 p.x=walker.x-.52;p.z=walker.z;p.v=12
 const first=step(s,p,.016)
 assert.equal(first.crowd[0].state,'startled')
 assert.ok(s.heat)
 step(s,p,.016)
 assert.equal(s.rep,-1)
 const c=first.traffic[1]
 p.x=c.x+2;p.z=c.z
 step(s,p,.05)
 assert.ok(c.v<3.54)
 assert.equal(c.state,'yield')
})

test('Portrait assignments pay once per distinct seller and leave the family reel intact',()=>{
 const s=initial(7)
 s.reporting=true
 for(let i=0;i<4;i++){
  assert.ok(sellPortrait(s,i))
  assert.equal(sellPortrait(load(s),i),undefined)
 }
 assert.equal(published(s),4)
 assert.equal(s.prints,0)
 assert.equal(s.cash,76)
 assert.equal(s.reporting,false)
})
