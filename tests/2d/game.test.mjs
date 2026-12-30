import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh,step,replay,choices,match,readSave,encode,solved } from '../../src/2d/game.js'
import { scenes,places,endings,clues,links,argumentsByType } from '../../src/2d/story.js'
import paths from './paths.json' with {type:'json'}

const seal='seal:302130123'
const response=(s,i)=>step(step(s,String(i)),'next')
const intro=(a,b)=>response(response(step(fresh(),'next'),a),b)
for(const fixture of paths){
  test('Complete game: '+fixture.name,()=>{
    let s=intro(...fixture.start)
    if(fixture.seal) s=response(s,seal)
    for(const [site,option] of Object.entries(fixture.sites))s=response(step(s,site),option)
    s=response(s,fixture.care)
    s=response(step(s,fixture.pair),fixture.question)
    s=step(s,fixture.verdict)
    assert.equal(s.end,fixture.name)
    assert.equal(s.page,'end')
    assert.deepEqual(s,replay(s.path))
    assert.deepEqual(readSave(encode(s,[s])),{current:s,archive:[s]})
    assert.equal(replay(s.path.slice(0,5)).page,'map')
    assert.throws(()=>step(s,'release'))
  })
}
test('Every action and valid pair, with or without the seal, has a route to a verdict',()=>{
  const found=new Set(),seenClues=new Set(),pairs=new Set(),counts={}
  let routes=0
  function walk(s) {
    assert.ok(s.power>=0&&s.power<=5&&s.life>=0&&s.life<=5)
    if(s.page==='map'){
      for(const place of Object.keys(places))if(!s.visited.includes(place)){
        const t=step(s,place)
        for(const i of scenes[place].options.keys())walk(response(t,i))
      }
      return
    }
    assert.equal(s.page,'queen')
    for(let k=0;k<3;k++){
      const t=response(s,k)
      assert.equal(t.page,'pair')
      for(const [i,a] of t.items.entries()){
        assert.ok(clues[a])
        seenClues.add(a)
        for(const b of t.items.slice(i+1)){
          const q=step(t,a+'+'+b)
          const type=match(q.pair)
          assert.equal(type,match([b,a]))
          pairs.add([a,b].sort().join('/'))
          for(const j of argumentsByType[type].questions.keys()){
            const v=response(q,j)
            for(const choice of choices(v)){
              const result=step(v,choice)
              assert.ok(endings[result.end])
              assert.ok(result.path.length<=30)
              found.add(result.end);routes++
              counts[result.end]=(counts[result.end]||0)+1
            }
          }
        }
      }
    }
  }
  for(const a of [0,1])for(const b of [0,1]){
    const s=intro(a,b)
    walk(s);walk(response(s,seal))
  }
  assert.deepEqual(found,new Set(Object.keys(endings)))
  assert.deepEqual(seenClues,new Set(Object.keys(clues)))
  for(const p of Object.values(links).flat())assert.ok(pairs.has([...p].sort().join('/')))
  console.log({routes,counts})
})
test('No replayed seal, duplicate site, unavailable evidence or forged save',()=>{
  const s=intro(1,0)
  assert.equal(solved([0,0,0,0,0,0,0,0,0]),false)
  assert.throws(()=>step(s,'seal:000000000'))
  const sealed=response(s,seal)
  assert.throws(()=>step(sealed,seal))
  assert.deepEqual(sealed.visited,[])
  assert.equal(sealed.power,s.power+1)
  let t=response(step(sealed,'gate'),1)
  assert.throws(()=>step(t,'gate'))
  assert.throws(()=>step(t,'constructor'))
  for(const id of ['archives','temple'])t=response(step(t,id),1)
  t=response(t,0)
  for(const pair of ['claim+claim','claim','claim+plum','claim+report+ship'])assert.throws(()=>step(t,pair))
  assert.equal(match(['report','ship']),'rescue')
  assert.throws(()=>step(step(t,'claim+ship'),'99'))
  for(const raw of ['{','null','[]',encode(s,[t]),JSON.stringify({version:1,path:['<script>'],archive:[]})])assert.throws(()=>readSave(raw))
  assert.deepEqual(readSave(encode(null,[])),{current:null,archive:[]})
})
test('No heal after death, posthumous verdicts only',()=>{
  let s=intro(0,0)
  for(const id of ['gate','temple','pier'])s=response(step(s,id),1)
  s=response(s,2)
  assert.equal(s.life,0)
  const v=response(step(s,'command+ship'),0)
  assert.deepEqual(choices(v),['pardon','bury'])
  assert.throws(()=>step(v,'release'))
  assert.equal(step(v,'bury').end,'silence')
})
