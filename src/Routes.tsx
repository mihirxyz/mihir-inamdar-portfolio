import { useEffect, useState, useRef } from 'react'
import { More } from './ui'

const paths = [
  'M72 228C235 228 184 49 424 49S685 228 835 228',
  'M72 228C240 228 249 270 456 210S694 228 835 228',
  'M72 228C235 228 193 384 430 384S672 228 835 228',
]
const scenarios = [
  [48, 31, 57],
  [39, 66, 49],
  [56, 33, 25],
]

// Two depth planes of a synthetic relief model. The terrain is purely
// illustrative. Paths and sample measurements live on the separate SVG.
function Relief({ still }: { still: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const host = ref.current!
    const layers = host.querySelectorAll('canvas')
    function sketch() {
      layers.forEach((canvas, layer) => {
        const scale = Math.min(2, Math.max(1, (host.clientWidth * devicePixelRatio) / 1140))
        canvas.width = Math.round(1140 * scale)
        canvas.height = Math.round(500 * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        ctx.setTransform(scale, 0, 0, scale, 0, 0)
        const g = ctx.createLinearGradient(0, 0, 0, 500)
        g.addColorStop(0, '#b1d9ff')
        g.addColorStop(0.5, '#709bff')
        g.addColorStop(1, '#8cadff')
        ctx.strokeStyle = g
        ctx.lineWidth = 0.88
        const profile = (x: number, y: number) => {
          const mountain = (cx: number, cy: number, r: number) =>
            Math.exp(-(((x - cx) / r) ** 2 + (((y - cy) / r) * 1.3) ** 2))
          return (
            105 * mountain(815, 185, 175) +
            94 * mountain(211, 193, 121) +
            125 * mountain(424, 470, 134) +
            111 * mountain(920, 490, 170) +
            51 * mountain(601, 246, 121) +
            10 * Math.sin(x * 0.021 + y * 0.02) +
            14 * Math.sin(x * 0.009 - y * 0.06)
          )
        }
        for (let r = layer * 44; r < (layer + 1) * 44; r++) {
          const y = r * 6 + 56
          ctx.beginPath()
          for (let x = 0; x <= 1140; x += 5) ctx.lineTo(x, y - profile(x, y))
          ctx.stroke()
        }
        // Feather the ink once. Panning only translates the two finished planes.
        ctx.translate(570, 250)
        ctx.scale(570, 250)
        ctx.globalCompositeOperation = 'destination-in'
        const edge = ctx.createRadialGradient(0, 0, 0.4, 0, 0, 1.02)
        edge.addColorStop(0, 'black')
        edge.addColorStop(1, 'transparent')
        ctx.fillStyle = edge
        ctx.fillRect(-1, -1, 2, 2)
      })
    }
    const io = new IntersectionObserver(
      ([hit]) => {
        if (hit.isIntersecting) {
          sketch()
          io.disconnect()
        }
      },
      { rootMargin: '840px' },
    )
    io.observe(host)
    const map = host.parentElement!
    function move(e: PointerEvent) {
      if (e.pointerType !== 'mouse') return
      const bounds = map.getBoundingClientRect()
      host.style.setProperty('--dx', ((e.clientX - bounds.left) / bounds.width - 0.5) * 48 + 'px')
      host.style.setProperty('--dy', ((e.clientY - bounds.top) / bounds.height - 0.5) * 28 + 'px')
    }
    const leave = () => host.removeAttribute('style')
    if (!still) {
      map.addEventListener('pointermove', move)
      map.addEventListener('pointerleave', leave)
    }
    return () => {
      io.disconnect()
      leave()
      map.removeEventListener('pointermove', move)
      map.removeEventListener('pointerleave', leave)
    }
  }, [still])
  return (
    <div className="relief" ref={ref} aria-hidden="true">
      <canvas />
      <canvas />
    </div>
  )
}

export function Routes({ still }: { still: boolean }) {
  const [sample, set] = useState(0),
    [pending, run] = useState(false)
  const times = scenarios[sample]
  const best = times.indexOf(Math.min(...times))
  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(() => run(false), still ? 10 : 1700)
    return () => clearTimeout(timer)
  }, [pending, still])
  return (
    <section id="routex" className="routes section" aria-labelledby="route-heading" data-animate="">
      <div className="route-top">
        <div>
          <div className="kicker">Windows · Network diagnostics</div>
          <h2 id="route-heading">ROUTEX</h2>
        </div>
        <div className="project-copy">
          <p>
            I built a Windows tool that detects VALORANT, measures network paths and recommends a route
            to the game’s Mumbai servers.
          </p>
          <More label="What works today">
            <p>
              I built game detection, diagnostics, scoring and recommendations using FastAPI, React and
              Python.
            </p>
            <p>
              I set up an Oracle Always Free virtual machine in Mumbai for a selective relay. That relay
              is still in development. The tool can recommend a route, but it doesn’t switch traffic to
              it.
            </p>
          </More>
        </div>
      </div>
      <div className="map">
        <Relief still={still} />
        <svg
          viewBox="0 0 900 446"
          role="img"
          aria-label="Illustration of three competing network routes from a Windows PC to Mumbai"
        >
          {paths.map((d, index) => (
            <g key={index} className={pending ? 'probing' : index === best ? 'best' : ''}>
              <path d={d} stroke="#1231df" strokeWidth="12" opacity=".7" fill="none" />
              <path d={d} className="network" fill="none" />
              <path
                d={d}
                className="ping"
                pathLength="100"
                key={sample}
                fill="none"
                style={{
                  animationDuration:
                    (pending ? times[index] * 0.008 + 0.3 : times[index] * 0.031 + 1.35) + 's',
                }}
              />
            </g>
          ))}
          {[72, 835].map((x) => (
            <g key={x} transform={`translate(${x} 228)`}>
              <circle r="20" stroke="var(--yellow)" fill="none" className="sonar" />
              {[15, 26, 36].map((r) => (
                <circle
                  key={r}
                  r={r}
                  fill={r === 15 ? 'var(--yellow)' : 'none'}
                  stroke="var(--yellow)"
                  opacity={r === 15 ? 1 : 0.5}
                />
              ))}
            </g>
          ))}
        </svg>
        <div className="node start">My PC</div>
        <div className="node dest">Mumbai</div>
        {times.map((value, index) => (
          <div
            key={index}
            className={'ms ' + (!pending && best === index ? 'fast' : '')}
            style={{ top: [11, 48, 86][index] + '%' }}
          >
            {'ABC'[index]}&nbsp; {pending ? '••' : value} ms
          </div>
        ))}
      </div>
      <div className="console-row">
        <div>
          <div className="kicker">Illustrative probes · Sample data</div>
          <h3 aria-live="polite">
            {pending ? 'Probing three paths…' : `Route ${'ABC'[best]} has the shortest round trip.`}
          </h3>
          <p>This example ranks paths by round-trip time alone.</p>
        </div>
        <button
          className="pill"
          disabled={pending}
          onClick={() => {
            run(true)
            set((sample + 1) % 3)
          }}
        >
          Run probes
        </button>
      </div>
    </section>
  )
}
