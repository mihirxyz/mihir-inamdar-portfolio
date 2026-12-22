import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer, preview } from 'vite'
import { AxeBuilder } from '@axe-core/playwright'

let server, browser, url
const errors = []
before(async () => {
  const options = { port: 5198, host: '127.0.0.1' }
  if (process.env.PRODUCTION_TEST) server = await preview({ preview: options, logLevel: 'error' })
  else {
    server = await createServer({ server: options, logLevel: 'error' })
    await server.listen()
  }
  url = server.resolvedUrls.local[0]
  browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  })
})
after(async () => {
  await browser?.close()
  if (server?.close) await server.close()
  else server?.httpServer.close()
  assert.deepEqual(errors, [])
})
async function visit(hash = '', options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
    ...options,
  })
  const p = await context.newPage()
  p.setDefaultTimeout(8000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 250))
  })
  await p.goto(url + hash)
  await p.locator('h1').waitFor()
  await p.evaluate(() => document.fonts.ready)
  return p
}
const go = (p, selector) =>
  p.locator(selector).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
const click = (p, label) => p.getByRole('button', { name: label, exact: true }).click()
const photo = async (p, file) => {
  if (process.env.QA) await p.screenshot({ path: '.qa/' + file + '.png' })
}
test('Responsive composition, static posters, direct project navigation and keyboard', async () => {
  const p = await visit()
  for (const [width, height] of [
    [360, 740],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1024, 1024],
    [1366, 620],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height })
    await p.locator('.object img').evaluate((img) => img.decode())
    const report = await p.evaluate(() => {
      const box = (s) => document.querySelector(s).getBoundingClientRect()
      const obj = box('.object'),
        text = box('.intro')
      return [
        document.documentElement.scrollWidth <= innerWidth,
        document.querySelectorAll('.mount canvas, .endmount canvas').length === 0,
        text.right < obj.left + 0.09 * obj.width || text.bottom < obj.top + 0.17 * obj.height,
        ...Array.from(document.querySelectorAll('.project h2,.hero a, button, .row h4,.address')).map(
          (el) => {
            const rect = el.getBoundingClientRect()
            return (rect.right <= innerWidth + 1 && rect.left >= -1) || el.closest('.screen') !== null
          },
        ),
      ]
    })
    assert.ok(report.every(Boolean), width + ' failed layout check ' + report.indexOf(false))
    await photo(p, 'static' + width)
  }
  await p.keyboard.press('Tab')
  assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Skip to work')
  await p.keyboard.press('Enter')
  await p.waitForURL('**/#work')
  await p.getByRole('navigation', { name: 'Project index' }).getByText('Quiet Cut').click()
  await p.waitForURL('**/#quiet-cut')
  await p.goBack()
  await p.waitForURL('**/#work')
  await p.getByText('Orders', { exact: true }).click()
  assert.match(await p.locator('.store p').innerText(), /admin/)
  await p.getByText('Checkout', { exact: true }).click()
  assert.match(await p.locator('.store p').innerText(), /Razorpay/)
  await p.locator('.more summary').evaluateAll((nodes) => nodes.forEach((el) => el.click()))
  assert.equal(await p.locator('details[open]').count(), 4)
  await p.context().close()
})
test('Five clients, 10 rounds, replay, routing and comparative reading', async () => {
  const p = await visit('#parkit')
  assert.ok(Math.abs((await p.locator('#parkit').boundingBox()).y) < 3)
  for (let i = 1; i <= 5; i++) {
    await click(p, 'Inspect client ' + i)
    assert.match(await p.locator('.experiment h3').textContent(), new RegExp('Client 0' + i))
    assert.equal((await p.locator('.cell').count()) > 0, true)
    await click(p, 'Overview')
  }
  for (let i = 0; i < 30; i++) await click(p, 'Next training step')
  assert.match(await p.locator('.experiment h3').textContent(), /complete/)
  await click(p, 'Replay')
  await click(p, 'Pause')
  assert.match(await p.locator('.experiment h3').textContent(), /Local/)
  await click(p, 'Run probes')
  await p.getByText(/Route A has/).waitFor()
  for (const name of ['Privacy', 'Crowdsensing', 'Prediction', 'Sensing']) {
    await click(p, name)
    assert.equal(await p.locator('.sheet .readout span').first().textContent(), name)
  }
  await click(p, 'Previous survey page')
  assert.equal(await p.locator('.sheet .readout span').first().textContent(), 'Privacy')
  await click(p, 'Next survey page')
  assert.equal(await p.locator('.sheet .readout span').first().textContent(), 'Sensing')
  await p.context().close()
})
test('Mask tracks, compare uncovered data, check twice and restart', async () => {
  const p = await visit('#quiet-cut', { viewport: { width: 390, height: 844 }, hasTouch: true })
  await p.locator('.target').tap()
  const slider = p.locator('input[type=range]')
  await slider.press('Home')
  assert.equal(await p.locator('.covered').count(), 1)
  const y = (await p.locator('.covered').boundingBox()).y
  await slider.press('PageUp')
  assert.ok((await p.locator('.covered').boundingBox()).y < y)
  await click(p, 'Show original')
  assert.equal(await p.locator('.covered').count(), 0)
  await click(p, 'Show masks')
  await click(p, 'Check export')
  await p.locator('.missed').waitFor()
  await p.locator('.editor').scrollIntoViewIfNeeded()
  await photo(p, 'missed')
  await click(p, 'Mask copy')
  assert.equal(await p.locator('.covered').count(), 2)
  await click(p, 'Check again')
  await p.getByText(/Both copies/).waitFor()
  await click(p, 'Start over')
  assert.equal(await slider.inputValue(), '0')
  await p.context().close()
})
test('Real scene, drag, form changes, reverse scroll, footer and pause', async () => {
  const p = await visit('', { reducedMotion: 'no-preference' })
  await p.waitForSelector('.loaded .mount canvas')
  await p.mouse.move(980, 340)
  await p.mouse.down()
  await p.mouse.move(759, 310, { steps: 8 })
  await photo(p, 'dragged')
  await p.mouse.up()
  await click(p, 'Wave')
  await p.waitForTimeout(750)
  await photo(p, 'wave')
  await click(p, 'Orbit')
  await p.waitForTimeout(850)
  await photo(p, 'orbit')
  await click(p, 'Monogram')
  await go(p, '#work')
  await p.mouse.wheel(0, -300)
  await p.waitForTimeout(450)
  await photo(p, 'reverse')
  await go(p, '#contact')
  await p.waitForSelector('.endmount canvas')
  await click(p, 'Copy email')
  await p.getByText('Copied!').waitFor()
  await go(p, '#top')
  await p.waitForSelector('.mount canvas')
  await click(p, 'Pause motion')
  await p.waitForSelector('.mount canvas, .endmount canvas', { state: 'detached' })
  await click(p, 'Resume motion')
  await p.waitForSelector('.mount canvas')
  await p.context().close()
})
test('Accessibility scan across all sections', async () => {
  const p = await visit()
  const results = await new AxeBuilder({ page: p })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  assert.deepEqual(
    results.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
    [],
  )
  await p.context().close()
})

test('First frame and static controls with WebGL unavailable', async () => {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await p.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl') ? null : original.call(this, type, ...args)
    }
  })
  await p.goto(url)
  await p.locator('.object img').evaluate((img) => img.decode())
  await photo(p, 'no-gl')
  assert.equal(await p.locator('.mount canvas, .endmount canvas').count(), 0)
  await click(p, 'Wave')
  assert.match(await p.locator('.object img').getAttribute('src'), /form-1/)
  await p.locator('.object img').evaluate((img) => img.decode())
  await p.locator('header a[href="#contact"]').click()
  await p.waitForURL('**/#contact')
  await p.waitForFunction(
    () => document.querySelector('.address').getBoundingClientRect().top < innerHeight,
  )
  await p.context().close()
})
test('Mobile touch, hero motion and working project controls', async () => {
  const p = await visit('', {
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'no-preference',
  })
  await p.waitForSelector('.loaded .mount canvas')
  await photo(p, 'early')
  await p.waitForTimeout(1450)
  await photo(p, 'mobile-final')
  await p.locator('.object').tap()
  await p.locator('.forms button').nth(1).tap()
  await go(p, '#quiet-cut')
  await p.locator('.target').tap()
  await p.waitForTimeout(600)
  assert.ok(+(await p.locator('.scrub input').inputValue()) > 0)
  await p.getByRole('button', { name: 'Pause recording' }).tap()
  await p.getByRole('button', { name: 'Check export' }).tap()
  await p.locator('.missed').waitFor()
  await p
    .locator('.pages')
    .evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }))
  const sheet = await p.locator('.pages').boundingBox()
  const touch = await p.context().newCDPSession(p)
  const swipe = async (type, x) =>
    touch.send('Input.dispatchTouchEvent', {
      type,
      touchPoints:
        type === 'touchEnd' ? [] : [{ x: sheet.x + x * sheet.width, y: sheet.y + 0.4 * sheet.height }],
    })
  await swipe('touchStart', 0.82)
  await swipe('touchMove', 0.52)
  await swipe('touchMove', 0.18)
  await swipe('touchEnd')
  assert.equal(await p.locator('.sheet .readout span').first().textContent(), 'Prediction')
  await touch.detach()
  await go(p, '#contact')
  await p.waitForSelector('.endmount canvas')
  await p.waitForTimeout(550)
  await photo(p, 'contact-final')
  await p.context().close()
})

test('Every transition reverses exactly and holds a still pose with reduced motion', async () => {
  const p = await visit('#work', { reducedMotion: 'no-preference' })
  for (const still of [false, true]) {
    if (still) {
      await p.emulateMedia({ reducedMotion: 'reduce' })
      await p.waitForSelector('html.still')
    }
    const poses = await p.locator('.cut').evaluateAll(async (nodes) => {
      const frame = () => new Promise((r) => requestAnimationFrame(r))
      const report = []
      for (const node of nodes) {
        const sample = async (t) => {
          const box = node.getBoundingClientRect()
          scrollTo({
            top: scrollY + box.top - innerHeight + t * (innerHeight + box.height),
            behavior: 'instant',
          })
          for (let i = 0; i < 5; i++) await frame()
          return node.toDataURL()
        }
        const a = await sample(0.27)
        const b = await sample(0.68)
        const c = await sample(0.27)
        report.push([node.className, node.width > 300, a === b, a === c])
      }
      return report
    })
    assert.equal(poses.length, 4)
    for (const [name, rendered, unchanged, reversed] of poses) {
      assert.ok(rendered, name + ' should have a canvas')
      assert.equal(unchanged, still, name + ' respects motion preference')
      assert.ok(reversed, name + ' returns to the same pose')
    }
  }
  await p.context().close()
})
