import { build } from 'esbuild'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const read = path => readFileSync(path, 'utf8').replace(/\r\n/g, '\n')
const inline = (path, mime) => 'data:' + mime + ';base64,' + readFileSync(path).toString('base64')
const layout = read('index.html')
const logo = inline('brand/logo.webp', 'image/webp')
const music = inline('public/audio/trieu.mp3', 'audio/mpeg')
const iconsRoot = 'node_modules/@phosphor-icons/core/'
const fonts = ['lora', 'be-vietnam-pro'].map(name => 'node_modules/@fontsource/' + name + '/')

function typefaces(weights) {
  let css = ''
  for (const font of fonts) for (const weight of weights) for (const subset of ['vietnamese', 'latin']) {
    css += read(font + subset + '-' + weight + '.css').replace(/url\(\.\/(.+?woff2)\)/g,
      (_, file) => 'url(' + inline(font + file, 'font/woff2') + ')')
  }
  return css
}

function iconsFor(game) {
  return Object.fromEntries(read('src/' + game + '/icons.txt').trim().split(/\s+/).map(key => [
    key, read(iconsRoot + 'assets/regular/' + key + '.svg').trim().replace('<svg ', '<svg aria-hidden="true" ')
  ]))
}

function storyAssets() {
  const media = { logo, trieu: music }
  for (const file of readdirSync('public/images').sort()) {
    if (!/^[a-z]+\.webp$/.test(file)) throw Error('Unexpected illustration ' + file)
    media[file.split('.')[0]] = inline('public/images/' + file, 'image/webp')
  }
  return 'const media=' + JSON.stringify(media) + ',icons=' + JSON.stringify(iconsFor('2d')) + ';\n'
}

function templeAssets(game='3d') {
  const film=game==='film'
  const port=film||game==='port'
  const hero = film ? readFileSync('public/models/CasualMan.glb').toString('base64') : undefined
  const vendor = film ? readFileSync('public/models/Vendor.glb').toString('base64') : undefined
  const bodyAO = film ? readFileSync('public/models/CasualMan.ao').toString('base64') : undefined
  const file = film ? undefined : gzipSync(readFileSync('public/models/TuPhuc.glb'), {level:9}).toString('base64')
  const shops = port ? gzipSync(readFileSync(film ? 'public/models/Shopfronts.glb' : 'public/models/HoiAn.glb'), {level:9}).toString('base64') : undefined
  const surfaces = port ? Object.fromEntries(readdirSync('public/port').filter(name=>name.endsWith('.jpg')).sort().map(name=>[name,inline('public/port/'+name,'image/jpeg')])) : undefined
  if(film)for(const name of readdirSync('public/film').filter(n=>n.endsWith('.jpg')).sort())surfaces[name]=inline('public/film/'+name,'image/jpeg')
  return 'const ASSETS=' + JSON.stringify(film ? {surfaces,shops,hero,vendor,bodyAO,film:true} : {file, icons:iconsFor(game), logo, music, surfaces, shops}) + ';\n'
}

for (const dir of ['play', 'dist/hoi-an', 'dist/2000', 'dist/an-oan', 'dist/tu-phuc']) mkdirSync(dir, {recursive:true})
for (const game of ['3d', '2d', 'port', 'film']) {
  const film=game==='film', port = game === 'port'||film, temple = game === '3d'
  const src = 'src/' + game + '/'
  const bundled = await build({
    entryPoints:[src + 'main.js'], bundle:true, write:false, target:'es2021', minify:true
  })
  const notices = [iconsRoot, ...fonts]
  if (temple || port) notices.push('node_modules/three/')
  const values = {
    title: film ? 'Hội An 2000 · Cuộn phim cuối' : port ? 'Hội An · Dấu son trên bến' : temple ? 'Đêm Tư Phúc' : 'Án oan năm 1328',
    description: film ? 'Kiếm sống ở phố Hội, độ xe, mở quán và chụp ba tấm ảnh cuối của cuộn phim.' : port ? 'Tự do buôn bán, cầm lái và phá án ở thương cảng Hội An thế kỷ XVII.' : temple ? 'Lẻn qua sân chùa, thu thập ba ấn đồng và đưa mật thư ra cổng Nam trong một đêm thời Trần.'
      : 'Điều tra vụ án Trần Quốc Chẩn, đối chiếu lời khai và khám phá bảy kết cục.',
    logo,
    style: typefaces(temple ? [400,600] : [400,600,700]) + (port ? read(src+'port.css')+(film?read(src+'life.css'):'') : temple ? read(src+'style.css')+read(src+'battle.css') : read(src+'game.css')),
    body: port ? '<div id="load">Đang mở bến Hội An…</div>' : temple ? '<div id="loading">Đang mở cổng Tư Phúc…</div>'
      : '<main id="game"></main><dialog id="layer"></dialog><div role="status" id="notice"></div>',
    script: (port ? templeAssets(game) : temple ? templeAssets() : storyAssets()) + bundled.outputFiles[0].text.replaceAll('</script','<\\/script'),
    notices: notices.map(dir => read(dir + 'LICENSE')).join('\n').replaceAll('--','- -')
  }
  const offline = film ? 'play/Hoi-An-2000.html' : port ? 'play/Hoi-An.html' : temple ? 'play/Su-Viet-3D.html' : 'play/Su-Viet.html'
  const online = film ? 'dist/2000/index.html' : port ? 'dist/hoi-an/index.html' : temple ? 'dist/tu-phuc/index.html' : 'dist/an-oan/index.html'
  for (const path of [offline, online]) {
    values.alternate = path === offline ? '' : '<link rel="alternate" href="' + (film ? '../hoi-an/' : port ? '../tu-phuc/' : temple ? '../an-oan/' : '../tu-phuc/') + '">'
    const html = layout.replace(/\{\{(\w+)\}\}/g, (_, key) => {
      if (!Object.hasOwn(values, key)) throw Error('Missing template field ' + key)
      return values[key]
    })
    writeFileSync(path, html)
    console.log(path, Buffer.byteLength(html), 'bytes')
  }
}

// Keep the home page small and preserve bookmarks for the original Thăng Long intro.
writeFileSync('dist/index.html',`<!doctype html>
<html lang="vi"><meta charset="utf-8"><title>Sử Việt · Hội An</title>
<script>
 const episode=new URLSearchParams(location.search).has('intro')?'./tu-phuc/':'./2000/'
 location.replace(episode+location.search+location.hash)
</script>
<a href="./2000/">Hội An 2000</a> · <a href="./hoi-an/">Hội An thế kỷ XVII</a></html>`)
