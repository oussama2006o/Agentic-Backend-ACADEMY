import { chromium } from 'playwright'
import fs from 'node:fs'
process.env.PORT = '4819'
const { server } = await import('./server.mjs')
const b = await chromium.launch({ channel: 'chrome' })
fs.mkdirSync('screens', { recursive: true })
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 960 } })
  p.on('pageerror', (e) => console.log(e))
  p.on('console', (e) => console.log(e.text().slice(0, 300)))
  await p.goto('http://127.0.0.1:4819/', { waitUntil: 'networkidle' })
  for (const arg of process.argv.slice(2)) {
    const [w, hash = 'home', lang = 'en'] = arg.split(',')
    await p.setViewportSize({ width: +w, height: w < 600 ? 844 : 940 })
    await p.evaluate((hash) => (location.hash = hash), hash)
    await p.waitForTimeout(120)
    if ((await p.locator('html').getAttribute('lang')) !== lang) await p.locator('.language').click()
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(180)
    await p.screenshot({ path: 'screens/' + arg.replaceAll('/', '-') + '.png' })
  }
} finally {
  await b.close()
  server.close()
}
