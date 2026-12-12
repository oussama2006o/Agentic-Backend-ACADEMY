import http from 'node:http'
import fs from 'node:fs'
import { execFile } from 'node:child_process'
const port = Number(process.env.PORT || 4173)
const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css',
  svg: 'image/svg+xml',
  png: 'image/png',
  woff2: 'font/woff2',
  wasm: 'application/wasm',
  webmanifest: 'application/manifest+json',
  json: 'application/json',
}
export const server = http.createServer((req, res) => {
  const file = req.url.split('?')[0].replace(/^\/$/, '/index.html')
  if (
    !/^\/(lib\/)?[\w.-]+$/.test(file) ||
    !fs.statSync('dist' + file, { throwIfNoEntry: false })?.isFile()
  ) {
    res.writeHead(404)
    return res.end('Not found')
  }
  res.setHeader('Content-Type', types[file.split('.').pop()] || 'application/octet-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'wasm-unsafe-eval'" +
      (file === '/runner.js' ? " 'unsafe-eval'" : '') +
      "; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'",
  )
  fs.createReadStream('dist' + file).pipe(res)
})
const url = 'http://127.0.0.1:' + port + '/'
const launch = () =>
  execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url], { windowsHide: true }, (err) => {
    if (err) console.log('Open ' + url)
  })
server.on('error', async (e) => {
  if (e.code === 'EADDRINUSE' && process.argv.includes('--open')) {
    try {
      const existing = await fetch(url, { signal: AbortSignal.timeout(2500), redirect: 'error' })
      if ((await existing.text()).includes('<title>Agentic Coder Academy</title>')) return launch()
    } catch {}
  }
  console.error('Unable to start academy on ' + url + ' ' + e.message)
  process.exitCode = 1
})
server.listen(port, '127.0.0.1', () => {
  console.log('Agentic Coder Academy   ' + url)
  if (process.argv.includes('--open')) launch()
})
