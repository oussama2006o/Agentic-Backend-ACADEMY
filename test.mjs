import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium } from 'playwright'
process.env.PORT = '4824'
const { server } = await import('./server.mjs')
const b = await chromium.launch({ channel: process.env.BROWSER || 'chrome' })
const ctx = await b.newContext({ viewport: { width: 1280, height: 880 }, acceptDownloads: true })
const p = await ctx.newPage(),
  errors = []
p.setDefaultTimeout(8000)
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.error(e)
})
p.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text().slice(0, 500))
})
const url = 'http://127.0.0.1:4824/'
const el = (s) => p.locator(s),
  click = (s) => el(s).first().click(),
  profile = () => p.evaluate(() => JSON.parse(localStorage.getItem('academy.profile.v1')))
const route = async (hash, selector) => {
  await p.evaluate((hash) => (location.hash = hash), hash)
  await el(selector).first().waitFor()
}
const check = async (selector, content) => el(selector).filter({ hasText: content }).first().waitFor()
async function run(want) {
  await click('.editor .btn')
  await el('.results .test svg,.results pre.failure').first().waitFor({ timeout: 19500 })
  if (await el('.results pre.failure').count())
    throw Error(await el('.results pre.failure').textContent())
  assert.equal((await el('.results .failure').count()) === 0, want, await el('.results').innerText())
}
const data = [1, 2, 3, 4, 5, 6].flatMap((i) =>
  fs
    .readFileSync('course/' + i + '.txt', 'utf8')
    .trim()
    .split(/\r?\n\r?\n/)
    .map((x) => x.split(/\r?\n/).map((q) => q.split('|')[0])),
)
try {
  await p.goto(url, { waitUntil: 'networkidle' })
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await p.reload({ waitUntil: 'networkidle' })
  assert.ok(await p.evaluate(() => !!navigator.serviceWorker.controller))
  await click('.hero .btn')
  await click('.diagram button:last-child')
  await check('.trace', 'Two successful')
  await click('main button[title="Bookmark"]')
  await el('.notebox textarea').fill('Two separate sessions')
  await click('.quiz .choices button')
  await click('.quiz .btn')
  await el('.result.wrong').waitFor()
  await route('progress', '.metrics')
  assert.equal(await el('.metrics h2').nth(4).textContent(), '0%')
  await click('.activity a')
  await el('.quiz').waitFor()
  await el('.choices button').filter({ hasText: 'Two simultaneous' }).click()
  await click('.quiz .btn')
  await el('.award').waitFor()
  await p.reload()
  await el('.award').waitFor()
  assert.equal(await el('.notebox textarea').inputValue(), 'Two separate sessions')
  assert.equal((await profile()).saved[0], 0)
  await check('.points', '50 XP')
  await route('progress', '.metrics')
  await click('.history button:first-child')
  assert.equal(await el('.metrics h2').nth(4).textContent(), '0%')
  await click('.activity a')
  await el('.choices button').filter({ hasText: 'Two simultaneous' }).click()
  await click('.quiz .btn')
  await el('.result.correct').waitFor()
  await route('progress', '.metrics')
  assert.equal(await el('.activity a').count(), 0)
  await check('.points', '50 XP')
  console.log('PASS first-try metric, targeted review, no duplicate XP')
  console.log('PASS diagram, quiz retry, note, bookmark, reload')
  await p.keyboard.press('Control+k')
  await el('dialog input').fill('GraphQL')
  await p.keyboard.press('Enter')
  await check('h1', 'GraphQL')
  await click('.language')
  await p.waitForFunction(() => document.documentElement.dir === 'rtl')
  await check('h1', 'محللات')
  await click('.language')
  await route('home', '.hero')
  await click('.goal button')
  await click('dialog .filters button:last-child')
  await click('dialog .btn')
  await check('.count', '300')
  console.log('PASS search, language, daily goal')
  await ctx.setOffline(true)
  await p.reload({ waitUntil: 'networkidle' })
  await el('.hero').waitFor()
  for (let i = 0; i < 12; i++) {
    await route((i < 6 ? 'labs/' : 'review/') + i, '.editor')
    await p.waitForFunction(
      (i) =>
        location.hash.endsWith('/' + i) &&
        document.querySelector('main .back')?.getAttribute('href') === (i < 6 ? '#labs' : '#review'),
      i,
    )
    await p.waitForTimeout(70)
    if (i >= 6) {
      assert.ok(await el('.editor .btn').isDisabled())
      for (const btn of await el('.choices button').all()) {
        await btn.click()
        if (await el('.editor .btn').isEnabled()) break
      }
    }
    await run(false)
    const sol = await el('details:last-of-type pre').textContent()
    await el('.editing textarea').fill(sol)
    await run(true)
    await el('.award').first().waitFor()
    console.log('PASS offline starter rejected, solution accepted:', i, await el('h1').innerText())
  }
  await p.reload()
  await el('.editing textarea').waitFor()
  assert.ok((await el('.editing textarea').inputValue()).includes('math.ceil'))
  const state = await profile()
  assert.equal(Object.keys(state.done).length, 13)
  for (const [id, expected] of [
    [1, '700'],
    [2, 'A | 900'],
    [5, '60.0'],
  ]) {
    await route('play/' + id, '.play .editor')
    await p.waitForTimeout(130)
    await click('.play .editor .btn')
    await el('.play .results pre').first().waitFor({ timeout: 19000 })
    assert.ok(
      (await el('.play .results').innerText()).includes(expected),
      await el('.play .results').innerText(),
    )
  }
  console.log('PASS all playground examples offline')
  for (let i = 0; i < 3; i++) {
    await route('sim/' + i, '.sim .choices')
    for (let j = 0; j < 4; j++) {
      const answer = [1, 0, 2, 1][(j + i) % 4]
      await el('.sim .choices button')
        .nth((answer + 1) % 3)
        .click()
      await el('.sim .result.wrong').waitFor()
      await click('.sim .btn')
      await el('.sim .choices button').nth(answer).click()
      await el('.sim .result.correct').waitFor()
      await click('.sim .btn')
    }
    await el('.debrief').first().waitFor()
    assert.equal((await profile()).done['s' + i].xp, 125)
  }
  console.log('PASS 12 decision simulations, incorrect feedback and completion')
  await ctx.setOffline(false)
  for (let m = 0; m < 6; m++) {
    await route('exams/' + m, '.exam .filters')
    for (let i = 0; i < 5; i++) {
      const correct = data[5 * m + i][20]
      await el('.choices button').filter({ hasText: correct }).click()
      await click('.exam .actions button:last-child')
    }
    await el('.exam .result').first().waitFor()
    assert.equal(await el('.exam .result.correct').count(), 5)
  }
  assert.equal((await profile()).history.length, 6)
  console.log('PASS six exams, all 30 explanations, scoring')
  await route('projects/0', '.checklist')
  for (const box of await el('.checklist input').all()) await box.check()
  await el('.notebox textarea').fill('Proof of tests')
  await click('.prose .btn')
  await el('.award').first().waitFor()
  await route('settings', '.preferences')
  await el('.preferences input:not([type=file])').fill('Ada')
  const [download] = await Promise.all([p.waitForEvent('download'), click('.preferences .btn')])
  const backup = JSON.parse(fs.readFileSync(await download.path(), 'utf8'))
  assert.equal(backup.name, 'Ada')
  assert.equal(backup.notes.p0, 'Proof of tests')
  await el('.preferences input:not([type=file])').fill('Changed')
  p.once('dialog', (d) => d.accept())
  await el('input[type=file]').setInputFiles({
    name: 'test.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup)),
  })
  await el('.hero').waitFor()
  await check('h1', 'Ada')
  console.log('PASS project, export, restore')
  await p.setViewportSize({ width: 360, height: 800 })
  await click('.mobile')
  await click('aside a[href="#path"]')
  await el('.pathmodule').first().waitFor()
  for (const lang of ['en', 'ar']) {
    if (lang === 'ar') await click('.language')
    for (const hash of [
      'home',
      'path',
      'labs',
      'labs/4',
      'review/9',
      'play/2',
      'sim',
      'sim/0',
      'projects',
      'projects/4',
      'progress',
      'saved',
      'exams',
      'exams/1',
      'settings',
      ...data.map((_, i) => 'lesson/' + i),
    ]) {
      await p.evaluate((h) => (location.hash = h), hash)
      await p.waitForTimeout(80)
      assert.ok((await el('main').innerText()).length > 20, hash)
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)
      assert.ok(!overflow, lang + ' ' + hash + ' has horizontal overflow')
      if (hash.startsWith('lesson/')) assert.equal(await el('.diagram button').count(), 3)
    }
  }
  console.log('PASS mobile pages and all lessons in English & Arabic')
  assert.deepEqual(errors, [])
} finally {
  await b.close()
  server.close()
}
