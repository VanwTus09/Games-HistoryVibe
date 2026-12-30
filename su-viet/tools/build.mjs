import {build} from 'esbuild'
import {readFileSync as read, writeFileSync as write, readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const text=p=>read(p,'utf8').trim()
const data=(p,mime)=>'data:'+mime+';base64,'+read(p).toString('base64')
const assets={}
for(const name of readdirSync('assets')){
  if(!/^[a-z]+\.(mp3|webp)$/.test(name)) throw Error(name)
  assets[name.split('.')[0]]=data('assets/'+name,name.endsWith('mp3')?'audio/mpeg':'image/webp')
}
let css='',licenses=''
for(const font of ['lora','be-vietnam-pro']) {
  const dir='node_modules/@fontsource/'+font+'/'
  licenses+=font+'\n'+text(dir+'LICENSE')+'\n'
  for(const weight of [400,600,700]){
    for(const part of ['vietnamese','latin']){
      css+=text(dir+part+'-'+weight+'.css').replace(/url\(\.\/(.+?woff2)\)/g,(_,file)=>'url('+data(dir+file,'font/woff2')+')')
    }
  }
}
css+=text('src/game.css')
const icons={}
const dir='node_modules/@phosphor-icons/core/'
licenses+='Phosphor Icons\n'+text(dir+'LICENSE')
for(const name of text('src/icons.txt').split(/\s+/)) {
  icons[name]=text(dir+'assets/regular/'+name+'.svg').replace('<svg ','<svg aria-hidden="true" ')
}
const code=(await build({entryPoints:['src/main.js'],bundle:true,write:false,legalComments:'inline',target:'es2021'})).outputFiles[0].text
const html='<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0a1315"><title>Sử Việt · Án oan năm 1328</title><style>'+css+'</style></head><body><main id="game"></main><dialog id="layer"></dialog><div role="status" id="notice"></div><script>const media='+JSON.stringify(assets)+',icons='+JSON.stringify(icons)+';\n'+code.replaceAll('</script','<\\/script')+'</script><!--\n'+licenses.replaceAll('--','- -')+'\n--></body></html>'
write('Su-Viet.html',html)
console.log('Su-Viet.html • '+(Buffer.byteLength(html)/1024/1024).toFixed(2)+' MiB')
