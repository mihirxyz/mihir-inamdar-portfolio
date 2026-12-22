import { useEffect, useRef } from 'react'

type Context = CanvasRenderingContext2D
type Study = (ctx: Context, w: number, h: number, t: number) => void
const tau = Math.PI * 2
const { sin, cos } = Math
const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x))
const backgrounds = ['#480f21', '#eeefe6', '#19191c', '#1635e8', '#e8e3d8']

// A fabric selvedge opens out into a spatial mesh.
const weave: Study = (ctx, w, h, t) => {
  const drift = t * tau
  function y(x: number, s: number) {
    const tension = sin(Math.PI * s)
    return (
      h *
      (0.33 +
        s * 0.59 +
        (0.15 - 0.1 * s) * sin(x * 6 + drift - 2 * s) +
        tension * (0.113 * cos(x * 10 - 3 * s - drift) + 0.068 * sin(x * 4 + 5 * s - drift)))
    )
  }
  const n = Math.ceil(w / 10)
  function line(s: number) {
    ctx.beginPath()
    for (let i = 0; i <= n; i++) ctx.lineTo((w * i) / n, y(i / n, s))
  }
  line(0)
  ctx.lineTo(w, h)
  ctx.lineTo(0, h)
  ctx.fillStyle = backgrounds[1]
  ctx.fill()
  const green = ctx.createLinearGradient(0, h * 0.25, 0, h * 0.9)
  green.addColorStop(0, '#d4f36b')
  green.addColorStop(0.4, '#ddf59b')
  green.addColorStop(1, backgrounds[1])
  line(0)
  for (let i = n; i >= 0; i--) ctx.lineTo((w * i) / n, y(i / n, 0.97))
  ctx.fillStyle = green
  ctx.fill()
  const warp = ctx.createLinearGradient(0, h * 0.32, 0, h * 0.92)
  warp.addColorStop(0, '#243016')
  warp.addColorStop(0.72, '#30342688')
  warp.addColorStop(1, '#30342600')
  ctx.strokeStyle = warp
  ctx.lineWidth = 0.75
  for (let row = 0; row < 21; row++) {
    line((row / 21) ** 1.46)
    ctx.stroke()
  }
  const cols = Math.max(32, Math.ceil(w / 16))
  ctx.beginPath()
  for (let col = -12; col <= cols + 12; col++) {
    const x = col / cols
    ctx.moveTo(w * x, y(x, 0))
    for (let i = 1; i <= 23; i++) {
      const s = i / 23
      const xx = x + sin(x * 6 + drift * 0.75 - s * 1.6) * s * 0.105
      ctx.lineTo(xx * w, y(xx, s))
    }
  }
  ctx.stroke()
  ctx.strokeStyle = '#ffc984'
  for (let i = 1; i <= 5; i++) {
    ctx.lineWidth = i === 3 ? 2 : 0.65
    line(-i * 0.027)
    ctx.stroke()
  }
}

// A travelling shutter breaks the grid into opaque redaction bars.
const shutter: Study = (ctx, w, h, t) => {
  const rows = 12,
    hStep = h / rows
  // Alternating strokes advance from the left and right. A thin "scan"
  // edge reaches the next line before the body of the mask.
  for (let i = 0; i < rows; i++) {
    const top = Math.floor(i * hStep)
    const stripe = Math.ceil((i + 1) * hStep) - top
    const s = i / (rows - 1)
    const direction = i % 2 === 0 ? 1 : -1
    const stagger = 0.105 * sin(i * 8.31)
    const fill = ease((s - 0.5) * 1.8 + 0.5 + (t - 0.5) * 0.56 + stagger)
    const len = w * fill
    ctx.fillStyle = backgrounds[2]
    ctx.fillRect(direction === 1 ? 0 : w - len, top, len, stripe)
    if (fill > 0.01 && fill < 0.99) {
      const offset = direction === 1 ? len : w - len
      const mark = w * (0.035 + 0.045 * sin(i * 2.9 + t * 5) ** 2)
      const gap = Math.max(3, w * 0.005)
      ctx.fillStyle = i < 4 ? '#cbf936' : '#c4b2ff'
      ctx.fillRect(offset + direction * gap, top, mark * direction, stripe - 1)
      ctx.fillStyle = i < 4 ? backgrounds[2] : '#8767ee'
      ctx.fillRect(offset + direction * (mark + 2 * gap), top, 3 * direction, stripe - 1)
    }
  }
}

// A redaction line splits into a bundle of routed signals.
const signals: Study = (ctx, w, h, t) => {
  const p = t * tau * 1.3
  const steps = Math.ceil(w / 12)
  function wave(x: number, s: number) {
    return (
      h *
      (0.49 +
        0.13 * cos(x * 6 - p) +
        0.28 * sin(x * 8 + p * 0.7 + s * 2.95) * (0.62 + 0.38 * sin(s * Math.PI)))
    )
  }
  function wire(s: number) {
    ctx.beginPath()
    for (let j = 0; j <= steps; j++) ctx.lineTo((w * j) / steps, wave(j / steps, s))
  }
  wire(0.58)
  ctx.lineTo(w, h)
  ctx.lineTo(0, h)
  ctx.fillStyle = backgrounds[3]
  ctx.fill()
  const gradient = ctx.createLinearGradient(0, 0, w, 0)
  gradient.addColorStop(0, '#c4b2ff')
  gradient.addColorStop(0.46, '#957afe')
  gradient.addColorStop(0.74, '#8fb9ff')
  gradient.addColorStop(1, '#ffffff')
  ctx.strokeStyle = gradient
  ctx.lineWidth = 0.9
  const count = w > 720 ? 34 : 22
  for (let i = 0; i <= count; i++) {
    const s = i / count
    wire(s)
    ctx.globalAlpha = 0.5 + 0.44 * sin(s * Math.PI)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  for (const s of [0.08, 0.6, 0.94]) {
    wire(s)
    ctx.strokeStyle = '#edff35'
    ctx.lineWidth = 1.4
    ctx.stroke()
    const x = (s * 1.38 + t * 1.42) % 1
    ctx.beginPath()
    ctx.arc(w * x, wave(x, s), w > 720 ? 5 : 3.4, 0, tau)
    ctx.fillStyle = '#edff35'
    ctx.fill()
  }
}

// Off-register leaves turn into the opening folio of the survey.
const leaves: Study = (ctx, w, h, t) => {
  // Keep both extrema inside the canvas throughout the turn.
  ctx.save()
  ctx.translate(0, h * 0.06)
  ctx.scale(1, 0.82)
  const count = 15
  const opening = ease(t * 1.26 - 0.04)
  for (let i = 0; i <= count; i++) {
    const s = i / count
    const l = h * (0.21 + s * 0.58 + (0.14 - 0.22 * opening) * sin(s * 5)),
      r = h * (0.13 + s * 0.68 + 0.12 * cos(s * 4.5 + opening * 3)),
      bend = h * (0.9 * sin(opening * 4.2 - 0.85) - 0.03)
    ctx.beginPath()
    ctx.moveTo(-1, l)
    ctx.bezierCurveTo(0.32 * w, l - bend * 0.68, 0.68 * w, r + bend * 0.74, w + 2, r)
    ctx.lineTo(w + 2, h * 1.2)
    ctx.lineTo(-1, h * 1.2)
    ctx.closePath()
    if (i === count) ctx.fillStyle = backgrounds[4]
    else if (i === 2) ctx.fillStyle = '#edff35'
    else if (i === 12) ctx.fillStyle = '#e44b1e'
    else {
      const g = ctx.createLinearGradient(w * (0.24 + 0.4 * opening), 0, w * (0.6 + 0.3 * opening), h)
      g.addColorStop(0, '#f9f7eb')
      g.addColorStop(0.46, '#bdb9ab')
      g.addColorStop(1, '#fdfbea')
      ctx.fillStyle = g
    }
    ctx.fill()
    ctx.strokeStyle = '#30271599'
    ctx.lineWidth = 0.7
    ctx.stroke()
  }
  ctx.restore()
}
const studies = { weave, shutter, signals, leaves }
export function Transition({ kind, still }: { kind: keyof typeof studies; still: boolean }) {
  const node = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = node.current!
    let context: Context | null = null
    const render = studies[kind]
    const bg = backgrounds[Object.keys(studies).indexOf(kind)]
    let w = 0,
      h = 0,
      id = 0,
      active = false,
      last = -1
    function draw() {
      id = 0
      if (!active) return
      const box = canvas.getBoundingClientRect()
      if (box.width === 0 || box.height === 0) return
      const ctx = (context ??= canvas.getContext('2d', { alpha: false }))
      if (!ctx) return
      const t = still
        ? 0.5
        : Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight + box.height)))
      if (w !== box.width || h !== box.height) {
        w = box.width
        h = box.height
        const ratio = Math.min(devicePixelRatio, 1.65, 2300 / w)
        canvas.width = Math.round(w * ratio)
        canvas.height = Math.round(h * ratio)
        ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0)
      } else if (t === last) return
      last = t
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)
      render(ctx, w, h, t)
    }
    function request() {
      if (!id && active) id = requestAnimationFrame(draw)
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting
        request()
      },
      { rootMargin: '520px' },
    )
    io.observe(canvas)
    const ro = new ResizeObserver(request)
    ro.observe(canvas)
    if (!still) window.addEventListener('scroll', request, { passive: true })
    return () => {
      io.disconnect()
      ro.disconnect()
      cancelAnimationFrame(id)
      window.removeEventListener('scroll', request)
    }
  }, [kind, still])
  return <canvas className={'cut ' + kind} ref={node} aria-hidden="true" />
}
