import assert from 'node:assert/strict'
import review from './review.json' with { type: 'json' }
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

function checkResearch() {
  assert.equal(review.reviewOnly, true)
  assert.equal(review.pairs.length, 10)
  assert.equal(new Set(review.pairs.map(row => row.id)).size, 10)
  assert.equal(new Set(review.sources.map(row => row.url)).size, 24)
  for (const source of review.sources) {
    assert.ok(source.name && source.role && source.focus)
    assert.equal(new URL(source.url).protocol, 'https:')
  }
  for (const [index, pair] of review.pairs.entries()) {
    assert.ok(pair.limit && pair.scope && pair.method && pair.title && pair.topic)
    assert.match(pair.id, /^[a-z0-9-]+$/)
    assert.notEqual(pair.claim.by, pair.check.by)
    assert.notEqual(pair.claim.url, pair.check.url)
    if (index) assert.ok(pair.check.date <= review.pairs[index - 1].check.date)
    for (const item of [pair.claim, pair.check]) {
      assert.equal(new URL(item.url).protocol, 'https:')
      assert.ok(item.by && item.summary && item.location)
      assert.equal(new Date(item.date).toISOString().slice(0,10), item.date)
    }
  }
}

async function feedJourney(v, width, studio) {
  const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: 'reduce', hasTouch: width < 500 })
  page.setDefaultTimeout(5000)
  page.on('pageerror', e => errors.push(e.message))
  await page.context().route('**/*', route => {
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
  const check = async id => {
    const main = get('page-' + id)
    await main.waitFor()
    assert.ok(await main.evaluate(el => el.ownerDocument.body.scrollWidth <= el.ownerDocument.documentElement.clientWidth))
    assert.ok(!(await main.innerText()).includes('Mira Vale'))
  }
  await check('feed')
  await frame.locator('.' + v + ' .desk').waitFor()
  await frame.locator('body').evaluate(el => { el.style.filter = 'grayscale(1)' })
  const indexed = v !== 'E'
  const hasClock = v === 'G' || v === 'H'
  const wide = indexed && width > 850
  const demo = get('demo-clock')
  const baseline = hasClock ? await demo.innerText() : ''
  if (hasClock) {
    assert.equal(await frame.locator('.alarm').count(), 1)
    assert.match(baseline, /Demo clock/i)
    if (v === 'H') {
      assert.doesNotMatch(baseline, /\d+:\d+/)
      assert.equal(await frame.locator('.alarm').getAttribute('data-stage'), '2')
    } else {
      assert.match(baseline, /23:54:36/)
      assert.match(baseline, /Synthetic data only/)
    }
    assert.match(baseline, /36 seconds closer/)
    assert.match(baseline, /Midnight marks peak rhetoric/)
    assert.equal(await demo.locator('figure circle').count(), 7)
    assert.match(await frame.locator('.intro').innerText(), /Unscored paraphrases/)
    const visible = await frame.locator('.item strong').evaluateAll(async titles => {
      const doc = titles[0].ownerDocument
      await doc.fonts.ready
      const height = doc.documentElement.clientHeight
      return { height, count: titles.filter(title => title.getBoundingClientRect().bottom <= height).length }
    })
    console.log(v, 'first viewport', width, visible)
    assert.ok(visible.count >= 2)
  } else assert.equal(await demo.count(), 0)
  if (indexed) assert.equal(await frame.locator('.item').count(), 10)
  else assert.equal(await frame.locator('.sheet').count(), 10)
  await click('filter-Impact')
  const target = 'office'
  if (wide) {
    await click('select-' + target)
    assert.equal(await get('select-' + target).getAttribute('aria-pressed'), 'true')
  }
  const action = (indexed && !wide ? 'item-' : 'open-') + 'pair/' + target
  if (hasClock) assert.equal(await demo.innerText(), baseline)
  await get(action).focus()
  const y = await get(action).evaluate(el => el.ownerDocument.defaultView.scrollY)
  await page.keyboard.press('Enter')
  await check('pair/' + target)
  assert.equal(await demo.count(), 0)
  assert.match(page.url(), /#pair\/office$/)
  if (studio) await click('return-feed')
  else await page.goBack()
  await check('feed')
  assert.equal(await get('filter-Impact').getAttribute('aria-pressed'), 'true')
  assert.ok(await get(action).evaluate(el => el === el.ownerDocument.activeElement))
  assert.equal(await get(action).evaluate(el => el.ownerDocument.defaultView.scrollY), y)
  if (hasClock) assert.equal(await demo.innerText(), baseline)
  await click('tab-sources')
  await check('sources')
  assert.equal(await frame.locator('.catalog a').count(), review.sources.length)
  await click('return-feed')
  await click('filter-All')
  for (const pair of review.pairs) {
    if (wide) await click('select-' + pair.id)
    const prefix = indexed && !wide ? 'item-' : 'open-'
    await click(prefix + 'pair/' + pair.id)
    await check('pair/' + pair.id)
    assert.ok((await frame.locator('.limits').innerText()).includes(pair.limit))
    for (const side of ['claim','check']) {
      const anchor = get(side + '-' + pair.id)
      assert.equal(await anchor.getAttribute('href'), pair[side].url)
      assert.equal(await anchor.getAttribute('rel'), 'noopener noreferrer')
      assert.equal(await anchor.getAttribute('target'), '_blank')
    }
    await click('bottom-feed')
    await check('feed')
  }
  await page.goto(url + '&network=error#pair/blood')
  if (!studio) await click('retry')
  await check('pair/blood')
  if (!studio) {
    await page.goto(url + '#pair/missing')
    await check('missing')
    await click('return-feed')
    await check('feed')
  }
  console.log(v, width, studio ? 'Studio' : 'direct', '10 pairs, filters, return, directory')
  await page.close()
}

async function checkLevels(studio) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 844 }, reducedMotion: 'reduce' })
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(5000)
  const frame = studio ? page.frameLocator('iframe') : page
  const clock = frame.getByTestId('demo-clock')
  for (const [level, stage] of [[0,0],[25,0],[26,1],[50,1],[51,2],[64,2],[75,2],
    [76,3],[90,3],[91,4],[100,4],[-1,2],[101,2],['bad',2]]) {
    await page.goto(origin + '/' + (studio ? 'studio.html' : '') + '?v=H&level=' + level)
    await clock.waitFor()
    const value = Number.isInteger(level) && level >= 0 && level <= 100 ? level : 64
    const seconds = 9 * (100 - value)
    const time = new Date((86400 - seconds) * 1000).toISOString().slice(11,19)
    const alarm = clock.locator('svg.alarm')
    assert.equal(await alarm.getAttribute('data-stage'), String(stage))
    assert.ok((await alarm.getAttribute('aria-label')).endsWith(time))
    assert.equal(await alarm.locator('.cut').count(), [0,0,7,9,12][stage])
    assert.equal(await alarm.evaluate(el => el.getAnimations({ subtree:true }).length), 0)
    const copy = await clock.innerText()
    assert.doesNotMatch(copy, /\d+:\d+/)
    assert.ok(copy.includes(value === 0 ? 'No change' : Math.min(value,4)*9 + ' seconds closer'))
    for (const [hand, unit] of [['minute', 10], ['hour', 120]]) {
      const angle = await frame.getByTestId(hand).evaluate(el => el.transform.baseVal.getItem(0).angle)
      assert.ok(Math.abs(angle - (360 - seconds/unit) % 360) < .001)
    }
    await page.emulateMedia({ reducedMotion:'no-preference' })
    const animations = await alarm.evaluate(el => [...new Set(el.getAnimations({ subtree:true }).map(a => a.animationName))])
    assert.equal(animations.includes('displace'), stage >= 2)
    assert.equal(animations.includes('tremor'), stage === 4)
    await page.emulateMedia({ reducedMotion:'reduce' })
  }
  console.log('H', studio ? 'Studio' : 'direct', '14 level cases, hand angles and motion')
  await page.close()
}

try {
  checkResearch()
  for (const studio of [false,true]) await checkLevels(studio)
  for (const v of ['H','G','E','F']) for (const width of [320,390,1366])
    for (const studio of [false,true]) await feedJourney(v, width, studio)
  for (const v of ['A','B','C','D']) for (const width of [320,390,1366])
    for (const studio of [false,true]) await journey(v, width, studio)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.httpServer.close()
}
