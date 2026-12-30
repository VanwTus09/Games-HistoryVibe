import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {landing,flight,duration} from '../../src/3d/opening.js'

test('The opening stays above the gatehouse and lands under the eaves without clipping',()=>{
  for(let i=0;i<=1200;i++){
    const t=duration*i/1200
    const aerial=flight(t,16/9)
    if(Math.abs(aerial.z-21)<6)assert.ok(aerial.y>23)
    const offset=landing(t)
    // Respawn is on level ground, 4.44 m from the camera.
    const z=20.5+4.44*Math.cos(.136)+offset.z
    const y=1.7+4.44*Math.sin(.136)+offset.y
    if(z>=22.35)assert.ok(y<4.62,'clearance below roof')
    if(z>=24.03)assert.ok(y<3.78,'clearance below crossbeam')
  }
  assert.ok(Object.values(landing(duration)).every(v=>v===0))
})
import {fresh,restore,move,dist,valid,patrol,visible,take,unlock,gate,exit,end,relics,near,height} from '../../src/3d/logic.js'
test('Blender file and real glTF joint hierarchy',()=>{
  assert.ok(readFileSync('art/TuPhuc.blend').length>100000)
  const data=readFileSync('public/models/TuPhuc.glb')
  assert.equal(data.toString('ascii',0,4),'glTF')
  const gltf=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)))
  const names=gltf.nodes.map(n=>n.name)
  for(const name of ['Envoy','Watch','Barricade','LeftGate','RightGate','SouthGate','Compound','TuPhuc'])assert.ok(names.includes(name))
  for(const id of ['Envoy','Watch'])for(const k of ['L','R']){
    for(const [upper,lower] of [['Hip','Knee'],['Arm','Elbow']]){
      const a=names.indexOf(id+upper+k),b=names.indexOf(id+lower+k)
      assert.ok(gltf.nodes[a].children.includes(b))
    }
  }
  assert.ok(gltf.meshes.every(m=>m.primitives.every(p=>p.attributes.COLOR_0!==undefined)))
})
test('Three seals, no remote pickup or repeated pickup, wrong and correct lock, letter, south exit',()=>{
  const s=fresh()
  assert.equal(take(s,gate),undefined)
  for(const [i,r] of relics.entries()){
    assert.equal(take(s,r),i)
    assert.equal(take(s,r),undefined)
    assert.equal(unlock(s),false)
  }
  assert.equal(take(s,gate),'lock')
  assert.equal(take(s,end),undefined)
  s.locks=[0,1,2]
  assert.equal(unlock(s),true)
  assert.equal(take(s,end),'letter')
  assert.equal(s.done,false)
  assert.equal(take(s,exit),'end')
  assert.equal(take(s,exit),undefined)
  assert.deepEqual(restore(JSON.stringify(s)),s)
})
test('Corrupted checkpoints start clean',()=>{
  for(const value of ['','null','false','[]',...[
    {mask:8},{open:true},{done:true},{returning:true},{caught:-1},{time:-2},{locks:[3,0,-1]},{open:true,mask:7,locks:[1,1,1]}
  ].map(x=>JSON.stringify({...fresh(),...x}))])assert.deepEqual(restore(value),fresh())
})
test('Lake, gate and barricade stop even a long dash. Both escape bridges can be crossed.',()=>{
  let p={x:0,z:12}
  move(p,8,0,false)
  assert.ok(p.x<1.86)
  p={x:0,z:-8.1}
  move(p,0,-6,false)
  assert.ok(p.z>=-10.04)
  move(p,0,-6,true)
  assert.ok(dist(p,end)<2.3)
  p={x:0,z:6}
  move(p,0,16,true,true)
  assert.ok(p.z<7.7)
  for(const x of [-15,15]){
    const q={x,z:5}
    move(q,0,14,true,true)
    assert.ok(q.z>18.9)
  }
  assert.ok(height(0,13)>1)
})
test('Glancing impacts slide around lanterns without crossing solid geometry',()=>{
  const p={x:0,z:5.85}
  move(p,-9,0,false)
  assert.ok(p.x< -6)
  assert.ok(valid(p.x,p.z))
})
test('Guards see forward with limited range and cannot see into raised sanctuaries',()=>{
  const g={x:0,z:2,yaw:0}
  assert.ok(visible(g,{x:0,z:-1}))
  assert.ok(!visible(g,{x:0,z:4}))
  assert.ok(!visible(g,{x:0,z:-6}))
  assert.ok(!visible({x:-14,z:-1,yaw:0},{x:-14,z:-4.35}))
  for(let i=0;i<4;i++)assert.ok(dist(patrol(i,2),patrol(i,4))>1)
})
test('All four patrols stay on walkable ground and face their direction of travel',()=>{
  for(let i=0;i<4;i++)for(let t=0;t<20;t+=.0125){
    const g=patrol(i,t),next=patrol(i,t+.001)
    assert.ok(valid(g.x,g.z),'Guard '+i+' at '+JSON.stringify(g))
    const dot=-(next.x-g.x)*Math.sin(g.yaw)-(next.z-g.z)*Math.cos(g.yaw)
    assert.ok(dot/dist(next,g)>.999)
  }
})
test('Full collision-checked route to each seal and exit',()=>{
  const s=fresh(),p={x:0,z:20.5}
  function walk(x,z){
    const to={x,z};move(p,x-p.x,z-p.z,s.open,s.returning)
    assert.ok(dist(p,to)<.13,JSON.stringify({p,to}))
  }
  walk(0,6.62);take(s,p)
  walk(0,3.9);walk(-14,3.9);walk(-14,-4.34);take(s,p)
  walk(-14,3.9);walk(14,3.9);walk(14,-4.34);take(s,p)
  walk(14,3.9);walk(0,3.9);walk(0,-8.4)
  assert.equal(near(s,p),gate)
  s.locks=[0,1,2];unlock(s);walk(0,-12);take(s,p)
  walk(0,3.9);walk(-15,3.9);walk(-15,19.35);walk(0,19.35);walk(0,23.6)
  assert.equal(take(s,p),'end')
})
