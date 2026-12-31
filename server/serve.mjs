import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export function createPreview() {
  const pages = new Map()
  for (const path of ['/', '/2000/', '/hoi-an/', '/an-oan/', '/tu-phuc/']) {
    const file = new URL('../dist' + path + 'index.html', import.meta.url)
    const html = readFileSync(file)
    pages.set(path, html)
    pages.set(path + 'index.html', html)
  }
  return createServer((req, res) => {
    const path = req.url.split('?')[0]
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405, {Allow:'GET, HEAD'}).end()
      return
    }
    if (path === '/2000'||path === '/hoi-an') return res.writeHead(308,{Location:path+'/'+req.url.slice(path.length)}).end()
    if (path === '/tu-phuc') return res.writeHead(308,{Location:'/tu-phuc/'}).end()
    if (path === '/an-oan') {
      res.writeHead(308, {Location:'/an-oan/'}).end()
      return
    }
    const html = pages.get(path)
    if (!html) return res.writeHead(404).end()
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Content-Length':html.length,'Cache-Control':'no-store'})
    res.end(req.method === 'HEAD' ? undefined : html)
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createPreview()
  server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
    console.log('Sử Việt · http://127.0.0.1:' + server.address().port + '/')
  })
}
