// Offline procedural textile. Generate once, so the browser can composite the folds without a displacement filter.
import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage()
const pixels = await page.evaluate(() => {
  const c = document.createElement('canvas')
  const W = (c.width = 2048),
    H = (c.height = 1350)
  const ctx = c.getContext('2d')
  const data = ctx.createImageData(W, H)
  const { cos, sin, abs, pow } = Math
  const smooth = (v) => (v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v))
  const mod = (v) => v - Math.floor(v)
  const line = (x, a, b) => +(x > a && x < b)
  let seed = 23
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const x = i / W,
        y = j / H
      const u =
        x + 0.039 * sin(4.76 * y - 8 * x) + 0.031 * sin(6 * y + 2.92 * x) + 0.018 * sin(12 * x - 2 * y)
      const v = y + 0.028 * sin(x * 9 + y * 4)
      const q = 39 * u + 0.74 * sin(68 * u - 3 * y) + 0.9 * sin(7 * u - 4 * y)
      const f = 0.5 + 0.5 * cos(q + 0.19 * sin(18 * x + 9 * y))
      const shadow = 0.87 + 0.16 * cos(13 * u + 6 * v) + 0.09 * sin(26 * x - 12 * v)
      const shine = pow(f, 6) * (0.53 + 0.47 * cos(19 * u + 5 * v))
      const ripple = pow(0.5 + 0.5 * cos(2 * q - 1.8), 8) * 0.1
      const weft = sin(i * 2.81 + j * 0.24) + cos(j * 2.41 + 0.4 * q)
      seed = (seed * 16807) % 2147483647
      const fiber = weft * 2.6 + (seed / 2147483647) * 6 - 3
      const power = shadow * (0.32 + 0.54 * f + shine * 0.5 + ripple)
      let r = 165 * power + 28 * shine,
        g = 6 + 6 * f + 65 * shine + 18 * ripple,
        b = 21 + 31 * power + 13 * shine
      // A twin gold border with a chain of small lozenges.
      const a = abs(abs(u - 0.51) - 0.365)
      const z = abs(mod(39 * v) - 0.5)
      const band = a < 0.012 && ((a * 71 + z) % 0.38 < 0.088 || abs(a * 70 - z) < 0.065)
      if (band || line(a, 0.013, 0.014) || line(a, 0.016, 0.018) || line(a, 0.021, 0.0218)) {
        const thread = (power * 0.79 + 0.44) * (1 + 0.13 * sin(j * 0.96 - i * 0.15))
        r = 227 * thread
        g = 161 * thread
        b = 86 * thread
      }
      const idx = (j * W + i) * 4
      data.data[idx] = r + fiber
      data.data[idx + 1] = g + fiber
      data.data[idx + 2] = b + fiber
      data.data[idx + 3] = 255
    }
  ctx.putImageData(data, 0, 0)
  return c.toDataURL('image/webp', 0.77).split(',')[1]
})
writeFileSync('public/drape.webp', Buffer.from(pixels, 'base64'))
await browser.close()
