// Copy only browser-ready pages into an already initialised, separate Sites checkout.
import { readFileSync, mkdirSync, writeFileSync, realpathSync, existsSync, lstatSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

if (!process.argv[2]) throw Error('Expected the directory of a configured Sites checkout')
const folder=realpathSync(process.argv[2])
const root=realpathSync(fileURLToPath(new URL('..',import.meta.url)))
const cfg=JSON.parse(readFileSync(resolve(folder,'.openai/hosting.json'),'utf8'))
if(folder===root || !cfg.project_id || cfg.static?.directory!=='dist') throw Error('Expected a separate static site with a dist directory')
for(const name of ['dist','dist/hoi-an','dist/2000','dist/an-oan','dist/tu-phuc','dist/index.html','dist/hoi-an/index.html','dist/2000/index.html','dist/tu-phuc/index.html','dist/an-oan/index.html']){
  const path=resolve(folder,name)
  if(existsSync(path) && lstatSync(path).isSymbolicLink()) throw Error('Unexpected link '+name)
}
for (const name of ['dist/index.html','dist/hoi-an/index.html','dist/2000/index.html','dist/tu-phuc/index.html','dist/an-oan/index.html']){
  const file=resolve(folder,name)
  mkdirSync(dirname(file),{recursive:true})
  const html=readFileSync(resolve(root,name))
  writeFileSync(file,html)
  if (!html.equals(readFileSync(file))) throw Error('Copy mismatch '+name)
  console.log(name,html.length,'bytes')
}
