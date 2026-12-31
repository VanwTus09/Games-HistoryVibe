import {gunzipSync} from 'node:zlib'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {once} from 'node:events'
import {createPreview} from '../server/serve.mjs'

test('The Blender shophouses carry each surface, vertex tint and UV set in the offline game',()=>{
  const file=readFileSync('public/models/HoiAn.glb')
  assert.equal(file.toString('ascii',0,4),'glTF')
  const gltf=JSON.parse(file.toString('utf8',20,file.readUInt32LE(12)+20))
  for(const type of ['Silk','Tea','Kiln'])for(const layer of ['Wall','Wood','Stone','Trim','Tile']){
    const name=type+'_'+layer
    const mesh=gltf.meshes.find(m=>m.name===name)
    assert.ok(mesh,name)
    const {attributes}=mesh.primitives[0]
    for(const attr of ['POSITION','COLOR_0','NORMAL','TEXCOORD_0']){
      assert.ok(gltf.accessors[attributes[attr]]?.count>0,name+' '+attr)
    }
    if(layer==='Wall'){
      const {min,max}=gltf.accessors[attributes.POSITION]
      assert.ok(max[0]-min[0]<=6.05&&max[2]-min[2]<=8.36,'Respect the collision footprint')
    }
  }
  const page=readFileSync('play/Hoi-An.html','utf8')
  const encoded=page.match(/"shops":"([A-Za-z0-9+/=]+)"/)?.[1]
  assert.ok(encoded)
  assert.ok(gunzipSync(Buffer.from(encoded,'base64')).equals(file))
})

test('Documentation links resolve to the shipped game files, footage and notes',()=>{
  for (const file of ['README.md','NOTES.md','FILMS.md','art/README.md','docs/2D.md','docs/3D.md']) {
    const text=readFileSync(file,'utf8')
    for (const [,target] of text.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^(https?:|#)/.test(target)) continue
      const path=join(dirname(file),target.split('#')[0])
      assert.ok(existsSync(path),file+' links to missing '+path)
    }
  }
})

const editions = [
  ['/2000/', 'Hoi-An-2000.html', 'Hội An 2000 · Cuộn phim cuối', '../hoi-an/'],
  ['/hoi-an/', 'Hoi-An.html', 'Hội An · Dấu son trên bến', '../tu-phuc/'],
  ['/tu-phuc/', 'Su-Viet-3D.html', 'Đêm Tư Phúc', '../an-oan/'],
  ['/an-oan/', 'Su-Viet.html', 'Án oan năm 1328', '../tu-phuc/']
]
for (const [path,file,title,target] of editions) {
  test(title+' has the same code and assets online and offline', () => {
    const web=readFileSync('dist'+path+'index.html','utf8')
    const local=readFileSync('play/'+file,'utf8')
    const alternate='<link rel="alternate" href="'+target+'">'
    assert.ok(web.includes(alternate))
    assert.ok(web.replace(alternate,'') === local)
    assert.ok(local.includes('<title>Sử Việt · '+title+'</title>'))
    assert.ok(!/<(?:script|link)\s+[^>]*(?:href|src)="https?:/.test(local))
    assert.ok(!/file:\/\/\/[a-z]:\/users\//i.test(local))
  })
}

test('The preview serves both releases without exposing source or local files',async t=>{
  const server=createPreview().listen(0,'127.0.0.1')
  t.after(()=>server.close())
  await once(server,'listening')
  const base='http://127.0.0.1:'+server.address().port
  for (const [path] of editions) {
    const response=await fetch(base+path+'?check=1')
    assert.equal(response.status,200)
    assert.ok((await response.text())===readFileSync('dist'+path+'index.html','utf8'))
  }
  assert.ok((await (await fetch(base+'/')).text()).includes('location.replace('))
  assert.equal((await fetch(base+'/hoi-an',{redirect:'manual'})).status,308)
  assert.equal((await fetch(base+'/2000',{redirect:'manual'})).status,308)
  assert.equal((await fetch(base+'/an-oan',{redirect:'manual'})).status,308)
  for(const path of ['/.git/config','/.env','/src/3d/main.js','/art/TuPhuc.blend','/other']){
    assert.equal((await fetch(base+path)).status,404)
  }
  assert.equal((await fetch(base+'/',{method:'POST'})).status,405)
})

test('Hội An 2000 embeds the licensed glTF skin, motions, PBR maps and matching baked AO',()=>{
 const file=readFileSync('public/models/CasualMan.glb')
 const ao=readFileSync('public/models/CasualMan.ao')
 const asset=JSON.parse(file.toString('utf8',20,file.readUInt32LE(12)+20))
 const primitive=asset.meshes[0].primitives[0]
 const mat=asset.materials[primitive.material]
 assert.match(asset.asset.copyright,/CC0 1.0/)
 assert.equal(asset.skins[0].joints.length,17)
 assert.ok(mat.normalTexture&&mat.pbrMetallicRoughness.metallicRoughnessTexture&&mat.pbrMetallicRoughness.baseColorTexture)
 for(const name of ['POSITION','JOINTS_0','WEIGHTS_0','TEXCOORD_0']){
  assert.equal(asset.accessors[primitive.attributes[name]].count,ao.length)
 }
 assert.ok(Math.min(...ao)<190&&Math.max(...ao)>245)
 for(const clip of ['idle-subtle','walk','jog','sprint','jump-2']){
  const motion=asset.animations.find(a=>a.name===clip)
  assert.ok(motion.channels.filter(c=>c.target.path==='rotation').length>=15,clip)
 }
 const local=readFileSync('play/Hoi-An-2000.html','utf8')
 for(const data of [file,ao])assert.ok(local.includes(data.toString('base64')))
 assert.ok(!readFileSync('play/Hoi-An.html','utf8').includes(file.toString('base64')))
})

test('The film embeds the cutaway shop models and the two motions used by the vendors',()=>{
 const file=readFileSync('public/models/Shopfronts.glb')
 const vendor=readFileSync('public/models/Vendor.glb')
 const doc=b=>JSON.parse(b.toString('utf8',20,b.readUInt32LE(12)+20))
 const model=doc(file),actor=doc(vendor)
 const web=readFileSync('dist/2000/index.html','utf8')
 assert.ok(gunzipSync(Buffer.from(web.match(/"shops":"([A-Za-z0-9+/=]+)"/)[1],'base64')).equals(file))
 assert.ok(web.includes(vendor.toString('base64')))
 assert.match(actor.asset.copyright,/CC0 1.0/)
 for(const clip of ['idle-subtle','walk'])assert.ok(actor.animations.some(a=>a.name===clip))
 for(const joint of ['Head','LeftUpperArm','LeftLowerArm','LeftHand'])assert.ok(actor.nodes.some(n=>n.name===joint))
 for(const name of ['Silk','Tea','Kiln']){
  const trim=model.meshes.find(m=>m.name===name+'_Trim')
  const a=trim.primitives[0].attributes
  assert.equal(model.accessors[a.COLOR_0].count,model.accessors[a.POSITION].count)
  assert.ok(model.accessors[a.POSITION].max[2]>4.2)
 }
})
