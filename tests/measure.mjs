import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { writeFileSync, mkdirSync } from 'node:fs'

const [folder = 'dist', label = 'profile', runs = '3', width = '1440', height = '900'] =
  process.argv.slice(2)
const server = await preview({
  build: { outDir: folder },
  preview: { port: 5193, host: '127.0.0.1' },
  logLevel: 'error',
})
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
const results = []
mkdirSync('.qa', { recursive: true })
try {
  for (let run = 0; run < Number(runs); run++) {
    const page = await browser.newPage({
      viewport: { width: +width, height: +height },
      deviceScaleFactor: 1,
    })
    await page.addInitScript(() => {
      window.stats = { lcp: 0, cls: 0, long: [], timings: [] }
      for (const type of ['largest-contentful-paint', 'layout-shift', 'longtask']) {
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (type === 'largest-contentful-paint') window.stats.lcp = e.startTime
            if (type === 'layout-shift' && !e.hadRecentInput) window.stats.cls += e.value
            if (type === 'longtask') {
              window.stats.long.push(Math.round(e.duration))
              window.stats.timings.push(Math.round(e.startTime))
            }
          }
        }).observe({ type, buffered: true })
      }
    })
    page.on('pageerror', (e) => console.error(e.message))
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForSelector('.loaded .mount canvas', { timeout: 10000 })
    await page.waitForTimeout(1800)
    const result = await page.evaluate(async () => {
      const gl = document.querySelector('.mount canvas').getContext('webgl2')
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      const record = {
        renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown',
        fcp: performance.getEntriesByName('first-contentful-paint')[0].startTime,
        load: performance.getEntriesByType('navigation')[0].loadEventEnd,
        lcp: window.stats.lcp,
        cls: window.stats.cls,
        size: performance.getEntriesByType('resource').reduce((n, r) => n + r.transferSize, 0),
      }
      const frame = () => new Promise((r) => requestAnimationFrame(r))
      async function sample(ms, move) {
        const t0 = await frame(),
          frames = [],
          slow = []
        let t = t0
        do {
          move((t - t0) / ms)
          const now = await frame()
          if (now - t > 35) slow.push([Math.round(scrollY), Math.round(now - t)])
          frames.push(now - t)
          t = now
        } while (t - t0 < ms)
        frames.sort((a, b) => a - b)
        return {
          fps: +((frames.length * 1000) / (t - t0)).toFixed(1),
          p95ms: +frames[Math.floor(frames.length * 0.95)].toFixed(1),
          over33: frames.filter((d) => d > 33.5).length,
          frames: frames.length,
          slow,
        }
      }
      const go = (y) => scrollTo({ top: y, behavior: 'instant' })
      const work = document.querySelector('#work').offsetTop
      const obj = document.querySelector('.object').getBoundingClientRect()
      record.hero = await sample(2400, (t) =>
        window.dispatchEvent(
          new PointerEvent('pointermove', {
            clientX: obj.x + obj.width * (0.5 + 0.32 * Math.sin(t * 11)),
            clientY: obj.y + obj.height * (0.5 + 0.22 * Math.cos(t * 9)),
            pointerType: 'mouse',
          }),
        ),
      )
      record.silk = await sample(3000, (t) => go(work * (0.5 - 0.5 * Math.cos(2 * Math.PI * t))))
      go(work)
      await new Promise((r) => setTimeout(r, 450))
      const to = document.querySelector('#about').getBoundingClientRect().top + scrollY
      record.projects = await sample(5500, (t) => go(work + (to - work) * t))
      record.long = window.stats.long
      record.timings = window.stats.timings
      record.clsEnd = window.stats.cls
      return record
    })
    console.log(JSON.stringify(result))
    results.push(result)
    writeFileSync(
      '.qa/' + label + '.json',
      JSON.stringify({ chrome: browser.version(), width, height, results }, null, 2),
    )
    await page.context().close()
  }
} finally {
  await browser.close()
  server.httpServer.close()
}
