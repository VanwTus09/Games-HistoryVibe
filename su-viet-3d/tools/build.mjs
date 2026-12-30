import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const code=(await build({entryPoints:['src/main.js'],bundle:true,write:false,minify:true,target:'es2021'})).outputFiles[0].text
let styles='',licenses=read('node_modules/three/LICENSE','utf8')+'\n'+read('node_modules/@phosphor-icons/core/LICENSE','utf8')
for(const font of ['lora','be-vietnam-pro']){
  const dir='node_modules/@fontsource/'+font+'/'
  licenses+=read(dir+'LICENSE','utf8')
  for(const range of ['vietnamese','latin'])for(const weight of [400,600]){
    styles+=read(dir+range+'-'+weight+'.css','utf8').replace(/url\(\.\/(.+?woff2)\)/g,(_,file)=>'url(data:font/woff2;base64,'+read(dir+file).toString('base64')+')')
  }
}
const assets={file:gzipSync(read('assets/TuPhuc.glb'),{level:9}).toString('base64'),icons:{},
  logo:'data:image/webp;base64,'+read('assets/logo.webp').toString('base64'),
  music:'data:audio/mpeg;base64,'+read('assets/trieu.mp3').toString('base64')}
for(const key of 'sun moon flower-lotus compass lock-key speaker-high speaker-slash gear-six info scroll person-simple-run hand-grabbing x arrow-counter-clockwise corners-out check arrow-left arrow-right caret-left caret-right map-pin eye pause play warning sword book-open key'.split(' ')){
  assets.icons[key]=read('node_modules/@phosphor-icons/core/assets/regular/'+key+'.svg','utf8').trim()
}
const html='<!doctype html><html lang="vi"><meta charset="utf-8"><title>Sử Việt · Đêm Tư Phúc</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>'+styles+read('src/style.css','utf8')+'</style><body><div id="loading">Đang mở cổng Tư Phúc…</div><script>const ASSETS='+JSON.stringify(assets)+';\n'+code.replaceAll('</script','<\\/script')+'</script><!--'+licenses.replaceAll('--','- -')+'--></body></html>'
write('Su-Viet-3D.html',html)
console.log('Built offline game',html.length, 'bytes')
