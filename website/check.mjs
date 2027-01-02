import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
const browser = await chromium.launch()
const errors = []

async function journey(v, width, studio) {
  const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: 'reduce', hasTouch: width < 500 })
  page.setDefaultTimeout(4000)
  page.on('pageerror', e => errors.push(e.message))
  await page.route('**/*', route => {
    const url = route.request().url()
    if (new URL(url).origin === origin && route.request().method() === 'GET') return route.continue()
    errors.push(url)
    return route.abort()
  })
  const url = origin + '/' + (studio ? 'studio.html' : '') + '?v=' + v
  await page.goto(url)
  const frame = studio ? page.frameLocator('iframe') : page
  const get = id => frame.getByTestId(id)
  const click = id => width < 500 ? get(id).tap() : get(id).click()
  async function check(id, phrase) {
    const main = get('page-' + id)
    await main.waitFor()
    assert.ok((await main.innerText()).includes(phrase), id + ' missing ' + phrase)
    assert.ok(await main.evaluate(el => el.ownerDocument.body.scrollWidth <= el.ownerDocument.documentElement.clientWidth), id)
    if (process.env.CAPTURES && !studio) {
      await page.screenshot({ path: process.env.CAPTURES + '/' + v + width + '-' + id + '.png', fullPage: true })
    }
  }
  await frame.locator('body').evaluate(el => { el.style.filter = 'grayscale(1)' })
  await check('clock', '36 seconds')
  await frame.locator('.' + v + ' .front').waitFor()
  if (v === 'C' || v === 'D') {
    await frame.locator(v === 'C' ? '.relay' : '.poster').waitFor()
    if (studio) assert.equal(await frame.locator('body').evaluate(el =>
      el.ownerDocument.location.search), '?studio&v=' + v)
    await click('day-1')
    assert.match(await frame.locator('output').innerText(), /Jun 13 · 23:53:24 · Intensity 56/)
    assert.equal(await get('day-1').getAttribute('aria-pressed'), 'true')
  }
  console.log(v, width, studio ? 'Studio' : 'direct', await get('page-clock').evaluate(el => el.ownerDocument.documentElement.clientWidth))
  await frame.locator('summary').click()
  await frame.getByText(/Each speaker counts/).waitFor()
  await get('quote').focus()
  const position = await get('quote').evaluate(el => el.ownerDocument.defaultView.scrollY)
  await page.keyboard.press('Enter')
  await check('quote', 'If the trials hold up')
  await click('original')
  await check('original', 'Mira Vale — If the trials hold up')
  assert.match(page.url(), /#original\/2026-06-18-work-forum\/desk-jobs$/)
  if (studio) await click('quote')
  else {
    await page.goBack()
    await get('original').waitFor()
    assert.ok(await get('original').evaluate(el => el === document.activeElement))
  }
  await check('quote', 'Director')
  if (studio) await click('clock')
  else {
    await page.goBack()
    await get('quote').waitFor()
    assert.equal(await page.evaluate(() => scrollY), position)
    assert.ok(await get('quote').evaluate(el => el === document.activeElement))
  }
  await check('clock', '36 seconds')
  if (v === 'C' || v === 'D') {
    assert.equal(await get('day-1').getAttribute('aria-pressed'), 'true')
    await click('story-changes')
    await click('nav-clock')
  }
  await click('nav-changes')
  await check('changes', '23:54:00 → 23:54:36')
  await click('compare')
  await check('compare', '90 → 84')
  await click('passage')
  await frame.getByText('Mira Vale — If', { exact: false }).waitFor()
  await click('correction')
  await check('correction', 'Nothing is sent')
  await get('grounds').fill('   ')
  assert.ok(await get('save').isDisabled())
  const note = 'Check the condition in paragraph two.'
  await get('grounds').fill(note)
  await click('compare')
  await click('correction')
  assert.equal(await get('grounds').inputValue(), note)
  if (studio) {
    const child = page.frames()[1]
    await child.evaluate(() => window.selectNetwork('error'))
    await click('save')
    await frame.getByRole('alert').waitFor()
    assert.equal(await get('grounds').inputValue(), note)
  }
  await click('save')
  await check('saved', note)
  await click('correction')
  assert.equal(await get('grounds').inputValue(), note)
  if (studio) {
    const child = page.frames()[1]
    await child.evaluate(() => window.selectNetwork('slow'))
    await click('save')
    await frame.getByText('Saving…').waitFor()
    await child.evaluate(() => { window.selectNetwork('instant'); window.jump('correction') })
    await page.waitForTimeout(900)
    assert.equal(await get('grounds').inputValue(), '')
  } else {
    await page.goto(url + '&network=error#quote/2026-06-18-work-forum/desk-jobs')
    await click('retry')
    await check('quote', 'If the trials hold up')
    await page.goto(url + '#quote/unknown')
    await check('missing', 'Record unavailable')
    await click('clock')
    await check('clock', '36 seconds')
  }
  await page.close()
}

try {
  for (const v of ['A','B','C','D']) for (const width of [320,390,1366])
    for (const studio of [false,true]) await journey(v, width, studio)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.httpServer.close()
}
