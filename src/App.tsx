import { useState, useEffect, useRef } from 'react'
import { LocalTime, Mark, Arrow, useReduced } from './ui'
import './style.css'
import { Vayani, Projects } from './Projects'
import { About, Contact } from './Story'

const shapes = ['Monogram', 'Wave', 'Orbit']
function ShapeIcon({ index }: { index: number }) {
  return (
    <svg
      width="26"
      height="26"
      viewBox="-13 -13 26 26"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      aria-hidden="true"
    >
      {index === 0 &&
        [-9, -6, -3, 0, 3, 6, 9].map((x, i) => (
          <path key={i} d={`M${x} ${[-7, -8, -5, -2, -5, -8, -7][i]}V${[8, 8, 1, 4, 1, 8, 8][i]}`} />
        ))}
      {index === 1 &&
        [-9, -6, -3, 0, 3, 6, 9].map((x, i) => (
          <path key={i} d={`M${x} ${Math.sin(x / 3) * 4 - 5}v10`} />
        ))}
      {index === 2 &&
        Array.from({ length: 14 }, (_, i) => (
          <path key={i} transform={`rotate(${(i * 360) / 14})`} d="M0 -10L2 -4" />
        ))}
    </svg>
  )
}

export function App() {
  const [shape, setShape] = useState(0)
  const form = useRef(0)
  const reduced = useReduced()
  const [paused, setPaused] = useState(false)
  const still = reduced || paused
  useEffect(() => {
    document.documentElement.classList.toggle('still', still)
    let done = false,
      dispose: (() => void) | undefined
    // Let the HTML and the first pose paint before asking for a GPU context.
    let timeout = 0
    let paint: PerformanceObserver | undefined
    function start() {
      paint?.disconnect()
      clearTimeout(timeout)
      import('./art/sculpture')
        .then((mod) => {
          if (!done) dispose = mod.mount(form)
        })
        .catch(() => {
          /* Poster stays visible on devices without WebGL. */
        })
    }
    if (!still) {
      if (performance.getEntriesByName('first-contentful-paint').length) start()
      else if (
        typeof PerformanceObserver !== 'undefined' &&
        PerformanceObserver.supportedEntryTypes?.includes('paint')
      ) {
        paint = new PerformanceObserver((list) => {
          if (list.getEntriesByName('first-contentful-paint').length) start()
        })
        paint.observe({ type: 'paint', buffered: true })
        timeout = window.setTimeout(start, 1200)
      } else timeout = window.setTimeout(start, 80)
    }
    return () => {
      done = true
      paint?.disconnect()
      clearTimeout(timeout)
      dispose?.()
    }
  }, [still])
  useEffect(() => {
    const id = location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((e) => e.target.classList.toggle('onscreen', e.isIntersecting)),
    )
    document.querySelectorAll('[data-animate]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  return (
    <>
      <a className="skip" href="#work">
        Skip to work
      </a>
      <main>
        <div className="foyer" id="top">
          <div className="stage" aria-hidden="true">
            <div className="mount" />
          </div>
          <section className="hero" aria-label="Introduction">
            <header>
              <Mark />
              <nav aria-label="Main">
                <a href="#work">
                  Work<sup aria-hidden="true">05</sup>
                </a>
                <a href="#about">About</a>
                <a className="contact-link" href="#contact">
                  Contact <Arrow size={18} />
                </a>
              </nav>
            </header>
            <div className="hero-body">
              <div className="intro">
                <h1>
                  <span>Mihir</span> <br />
                  <span>Inamdar</span>
                </h1>
                <p>
                  Full-stack developer &amp;
                  <br />
                  IT engineering student
                </p>
              </div>
              <div className="object" aria-hidden="true">
                <img src={`/form-${shape}.webp`} alt="" fetchPriority="high" />
              </div>
            </div>
            <div className="base">
              <a className="scroll" href="#work">
                <span>
                  <Arrow angle={90} size={22} />
                </span>
                Scroll to explore
              </a>
              <div className="forms" role="group" aria-label="Sculpture form" data-shape={shape}>
                {shapes.map((name, i) => (
                  <button
                    type="button"
                    key={i}
                    title={name}
                    aria-label={name}
                    aria-pressed={shape === i}
                    onClick={() => {
                      form.current = i
                      setShape(i)
                    }}
                  >
                    <ShapeIcon index={i} />
                  </button>
                ))}
                {!reduced && (
                  <button
                    className="pause"
                    aria-label={paused ? 'Resume motion' : 'Pause motion'}
                    title={paused ? 'Resume motion' : 'Pause motion'}
                    onClick={() => setPaused(!paused)}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 12 12"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      {paused ? <path d="M2 0L12 6L2 12Z" /> : <path d="M1 0H4V12H1ZM8 0H11V12H8Z" />}
                    </svg>
                  </button>
                )}
              </div>
              <LocalTime />
            </div>
          </section>
          <Vayani />
        </div>
        <Projects still={still} />
        <About />
        <Contact />
      </main>
    </>
  )
}
