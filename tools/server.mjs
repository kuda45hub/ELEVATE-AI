import { resolveCaptions } from './captions.mjs'
import { createServer } from 'node:http'
import { readdirSync, readFileSync, realpathSync } from 'node:fs'
import { join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = realpathSync(fileURLToPath(new URL('..', import.meta.url)))
export const examples = () =>
  readdirSync(join(root, 'examples'))
    .filter((s) => /^[a-z0-9-]+\.js$/.test(s))
    .map((s) => s.slice(0, -3))
export async function listen(port = 0) {
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://127.0.0.1').pathname.slice(1) || 'index.html'
    try {
      if (req.method !== 'GET' || !/^127\.0\.0\.1:\d+$/.test(req.headers.host)) throw Error()
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'",
      )
      const match=path.match(/^captions\/([a-z0-9-]+)\.json$/)
      if(match&&examples().includes(match[1])){
        res.setHeader('Content-Type','application/json')
        try {res.end(JSON.stringify(await resolveCaptions(root,match[1])))}
        catch(error){res.end(JSON.stringify({error:error.message}))}
        return
      }
      if (path === 'list.json') {
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(examples()))
        return
      }
      if (
        !/^(index\.html|tools\/view\.js|(examples|styles|components|assets|node_modules\/(three|@fontsource(-variable)?))\/[\w./@-]+\.(js|woff2|png|jpg|svg))$/.test(
          path,
        ) ||
        path.includes('..')
      )
        throw Error()
      const file = realpathSync(join(root, path))
      if (!file.startsWith(root + sep)) throw Error()
      res.setHeader(
        'Content-Type',
        {
          js: 'text/javascript',
          woff2: 'font/woff2',
          html: 'text/html',
          svg: 'image/svg+xml',
          png: 'image/png',
          jpg: 'image/jpeg',
        }[path.split('.').pop()],
      )
      res.end(readFileSync(file))
    } catch {
      res.writeHead(404)
      res.end('Not found')
    }
  })
  await new Promise((ok, no) => {
    server.on('error', no)
    server.listen(port, '127.0.0.1', ok)
  })
  return { url: 'http://127.0.0.1:' + server.address().port, close: () => { server.close(); server.closeAllConnections() } }
}
