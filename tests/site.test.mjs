import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {once} from 'node:events'
import {createPreview} from '../server/serve.mjs'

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
  ['/', 'Hoi-An.html', 'Hội An · Dấu son trên bến', './tu-phuc/'],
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
  assert.equal((await fetch(base+'/an-oan',{redirect:'manual'})).status,308)
  for(const path of ['/.git/config','/.env','/src/3d/main.js','/art/TuPhuc.blend','/other']){
    assert.equal((await fetch(base+path)).status,404)
  }
  assert.equal((await fetch(base+'/',{method:'POST'})).status,405)
})
