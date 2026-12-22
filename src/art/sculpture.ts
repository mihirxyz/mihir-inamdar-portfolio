import { WebGLRenderer, Mesh, ShaderMaterial, Scene, Camera, Vector2, Vector3 } from 'three'
import { blade } from './blade'
import { fragment, vertex } from './shaders'

const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x))
const get = (selector: string) => document.querySelector<HTMLElement>(selector)!

export function mount(form: { current: number }) {
  const target = get('.object'),
    home = get('.mount'),
    foot = get('.endmount')
  const hero = get('.hero'),
    footer = get('.endstage'),
    type = get('.intro'),
    controls = get('.base')
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  if (!context) return
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new Scene(),
    camera = new Camera()
  const count = 43
  const flex = new Float32Array(count)
  const velocity = new Float32Array(count)
  const acceleration = new Float32Array(count)
  // Damped, coupled springs. Substeps keep the energy bounded at low frame rates.
  function excite(x: number, strength: number) {
    for (let i = 0; i < count; i++) {
      const d = (i / (count - 1) - 0.5) * 2 - x
      velocity[i] = clamp(velocity[i] + strength * Math.exp(-92 * d * d), -11, 11)
    }
  }
  function integrate(dt: number) {
    while (dt > 0) {
      const step = Math.min(1 / 120, dt)
      for (let i = 0; i < count; i++) {
        const curvature = (flex[i - 1] ?? flex[i]) + (flex[i + 1] ?? flex[i]) - 2 * flex[i]
        acceleration[i] = 640 * curvature - 105 * flex[i] - 6.8 * velocity[i]
      }
      for (let i = 0; i < count; i++) {
        velocity[i] += acceleration[i] * step
        flex[i] += velocity[i] * step
      }
      dt -= step
    }
  }
  const uniforms = {
    flex: { value: flex },
    time: { value: 0 },
    intro: { value: 0 },
    scroll: { value: 0 },
    count: { value: count },
    end: { value: 0 },
    origin: { value: new Vector2() },
    size: { value: new Vector2() },
    spin: { value: 0 },
    weights: { value: new Vector3(1, 0, 0) },
    pointer: { value: new Vector2(-2, 0) },
  }
  const geometry = blade(count)
  const material = new ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment })
  const sculpture = new Mesh(geometry, material)
  sculpture.frustumCulled = false
  scene.add(sculpture)
  let end = false,
    visible = false,
    dirty = true,
    frame = 0,
    previous = 0
  let px = -2,
    py = 0,
    drag = false,
    start = 0,
    angle = 0,
    speed = 0,
    since = 0
  let left = 0,
    width = 0,
    progress = 0,
    rectHeight = 0
  const dest = new Vector3()
  let lastPick = form.current,
    activeDrag = false
  function resize() {
    const host = end ? foot : home
    if (canvas.parentElement !== host) host.appendChild(canvas)
    const w = host.clientWidth,
      h = host.clientHeight
    const bounds = target.getBoundingClientRect(),
      box = hero.getBoundingClientRect()
    left = bounds.left
    width = bounds.width
    rectHeight = box.height
    const scale = end ? Math.min(w * 0.82, h * 1.06) : width
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75, Math.sqrt(2800000 / (w * h))))
    renderer.setSize(w, h, false)
    uniforms.size.value.set((2 * scale) / (w * 7.12), (2 * scale) / (h * 7.12))
    uniforms.origin.value.set(
      end ? 0 : (2 * (left + width / 2)) / w - 1,
      end ? 0 : 1 - (2 * (bounds.top - box.top + bounds.height / 2)) / h,
    )
    dirty = false
  }
  function position() {
    const next = clamp(window.scrollY / (rectHeight || hero.offsetHeight))
    if (next === 1 && progress === 1) return
    if (progress > 0.5 !== next > 0.5) hero.classList.toggle('lined', next > 0.5)
    if (progress > 0.12 !== next > 0.12) hero.classList.toggle('leaving', next > 0.12)
    progress = next
    if ((!end && visible) || progress < 1) {
      home.style.opacity = String(clamp((1 - progress) * 14))
      home.style.setProperty('--cover', String(clamp(Math.min(progress * 9, (0.659 - progress) * 18))))
      home.style.setProperty('--wine', String(clamp((progress - 0.31) * 4.6)))
      type.style.setProperty('--intro', String(clamp((0.275 - progress) * 6)))
      controls.style.setProperty('--base', String(clamp((0.12 - progress) * 12)))
    } else home.style.opacity = '0'
    request()
  }
  function request() {
    if (!frame && visible && !document.hidden && (end || progress < 1))
      frame = requestAnimationFrame(draw)
  }
  function draw(now: number) {
    frame = 0
    if (!visible || document.hidden || (!end && progress >= 1)) return
    if (dirty) resize()
    const dt = clamp((now - previous) * 0.001, 0, 0.065)
    previous = now
    const amount = 1 - Math.exp(-dt * 7)
    if (!drag && now - since > 210) {
      py *= Math.exp(-dt * 2.7)
      angle *= Math.exp(-dt * 4.6)
    }
    const u = uniforms
    speed += ((angle - u.spin.value) * 80 - speed * 14) * Math.min(dt, 0.038)
    u.spin.value += speed * dt
    u.pointer.value.x += (px - u.pointer.value.x) * amount
    u.pointer.value.y += (py - u.pointer.value.y) * amount
    const pick = end ? 2 : form.current
    if (pick !== lastPick) {
      excite(pick === 0 ? 1 : -1, 9)
      lastPick = pick
    }
    integrate(dt)
    dest.set(+(pick === 0), +(pick === 1), +(pick === 2))
    u.weights.value.lerp(dest, amount)
    u.time.value += dt
    u.intro.value += dt * 0.98
    u.end.value = end
      ? clamp(
          (footer.parentElement!.getBoundingClientRect().bottom - innerHeight) /
            Math.min(footer.clientHeight * 0.85, innerHeight * 0.65),
        )
      : 0
    u.scroll.value = end ? 0 : progress
    renderer.render(scene, camera)
    if (
      !context!.isContextLost() &&
      (!document.documentElement.classList.contains('loaded') ||
        footer.classList.contains('loaded') !== end)
    ) {
      document.documentElement.classList.add('loaded')
      footer.classList.toggle('loaded', end)
    }
    request()
  }
  function move(e: PointerEvent) {
    if (!visible || (!end && progress > 0.25)) return
    if (e.pointerType === 'touch' && !drag) return
    if (end) {
      const rect = footer.getBoundingClientRect()
      if (!drag && (e.clientX < rect.left || e.clientY < rect.top)) return
      angle = drag
        ? clamp(((e.clientX - start) / rect.width) * 5, -2.6, 2.6)
        : clamp((e.clientX - rect.left) / rect.width - 0.45, -0.5, 0.5)
      py = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.48, 0.48)
      since = performance.now()
      return
    }
    const lastX = px
    px = clamp(((e.clientX - left) / width) * 2 - 1, -1.4, 1.4)
    const bounds = target.getBoundingClientRect()
    const y = clamp((e.clientY - bounds.top) / bounds.height)
    const near = e.clientX > left && e.clientX < left + width && y > 0 && y < 1
    if (near && Math.abs(px - lastX) > 0.001 && Math.abs(lastX) <= 1) {
      excite(px, clamp(Math.abs(px - lastX) * 16, 0, 3.5))
    }
    py = near ? clamp(0.63 - y + Math.abs(e.movementX) * 0.011, -0.65, 0.8) : 0
    angle = drag ? clamp(((e.clientX - start) / width) * 5, -2.7, 2.7) : px * 0.135
    since = performance.now()
  }
  function down(e: PointerEvent) {
    if (!visible || (!end && progress > 0.25) || !e.isPrimary || e.button !== 0) return
    drag = true
    start = e.clientX
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    move(e)
    excite(end ? 0 : px, 10)
    activeDrag = true
  }
  function up() {
    if (activeDrag && !end) excite(px, -4)
    activeDrag = false
    drag = false
    since = 0
  }
  function reset() {
    rectHeight = hero.offsetHeight
    dirty = true
    position()
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        end = entry.target === footer
        if (!end) position()
        visible = true
        dirty = true
        if (end) uniforms.weights.value.set(0, 0, 1)
        else
          uniforms.weights.value.set(
            +(form.current === 0),
            +(form.current === 1),
            +(form.current === 2),
          )
      } else if (entry.target === (end ? footer : hero)) visible = false
    }
    request()
  })
  observer.observe(hero)
  observer.observe(footer)
  const size = new ResizeObserver(reset)
  size.observe(hero)
  size.observe(footer)
  window.addEventListener('pointermove', move, { passive: true })
  target.addEventListener('pointerdown', down)
  target.addEventListener('lostpointercapture', up)
  footer.addEventListener('pointerdown', down)
  footer.addEventListener('lostpointercapture', up)
  window.addEventListener('scroll', position, { passive: true })
  document.addEventListener('visibilitychange', request)
  const lost = () => {
    document.documentElement.classList.remove('loaded')
    footer.classList.remove('loaded')
  }
  canvas.addEventListener('webglcontextlost', lost)
  position()
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    size.disconnect()
    window.removeEventListener('scroll', position)
    window.removeEventListener('pointermove', move)
    target.removeEventListener('pointerdown', down)
    target.removeEventListener('lostpointercapture', up)
    footer.removeEventListener('pointerdown', down)
    footer.removeEventListener('lostpointercapture', up)
    document.removeEventListener('visibilitychange', request)
    canvas.removeEventListener('webglcontextlost', lost)
    canvas.remove()
    lost()
    home.removeAttribute('style')
    type.style.removeProperty('--intro')
    controls.style.removeProperty('--base')
    hero.classList.remove('leaving', 'lined')
    footer.classList.remove('loaded')
    geometry.dispose()
    material.dispose()
    renderer.dispose()
  }
}
