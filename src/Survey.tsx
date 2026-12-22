import { useRef, useState } from 'react'
import { Arrow } from './ui'

const themes = [
  [
    'Sensing',
    'How do we detect a vehicle?',
    'We looked at how sensing systems identify vehicles and map them to space. Marked bays give sensors a fixed target. In an open lot, the system also has to decide how much usable space remains.',
  ],
  [
    'Prediction',
    'Will a space be free?',
    'We compared ways to model occupancy over time. A sensor reading describes the present. A prediction for an arriving driver also depends on past patterns and how recently the system received an update.',
  ],
  [
    'Crowdsensing',
    'Who supplies the signal?',
    'We reviewed how mobile devices can contribute observations. This helps cover places with little fixed infrastructure, but gaps in participation can also leave parts of a lot unseen.',
  ],
  [
    'Privacy',
    'What leaves the device?',
    'We considered the privacy cost of collecting location histories. Federated learning can keep raw records on devices, while adding the practical work of coordinating training and exchanging model updates.',
  ],
]
function Print({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 280 170" aria-hidden="true">
      {Array.from({ length: 24 }, (_, n) => (
        <g
          key={n}
          stroke="currentColor"
          fill="none"
          strokeWidth="1.4"
          style={{ animationDelay: n * 18 + 'ms' }}
        >
          {i === 0 ? (
            <ellipse cx={92 + n * 4} cy="85" rx="78" ry="78" />
          ) : i === 1 ? (
            <path d={`M0 ${105 + n * 2}C100 ${-90 + n * 10} 165 ${243 - n * 5} 280 ${12 + n * 3}`} />
          ) : i === 2 ? (
            <circle
              cx={27 + (n % 6) * 45}
              cy={24 + Math.floor(n / 6) * 40}
              r={9 + Math.sin(n * 0.76) * 7}
              fill="currentColor"
            />
          ) : (
            <rect width="116" height="116" x="82" y="27" transform={`rotate(${n * 3.75} 140 85)`} />
          )}
        </g>
      ))}
    </svg>
  )
}

export function Survey() {
  const [page, set] = useState(0)
  const pointer = useRef(0)
  const [back, setBack] = useState(false)
  function move(n: number) {
    setBack(n < page)
    set((n + themes.length) % themes.length)
  }
  return (
    <section
      id="survey"
      className="survey project section"
      aria-labelledby="survey-title"
      data-animate=""
    >
      <div className="project-copy">
        <div className="kicker">Survey manuscript</div>
        <h2 id="survey-title">Intelligent Parking Systems</h2>
        <p>
          I co-authored a survey of how parking systems find vehicles, predict occupancy and handle the
          privacy of drivers.
        </p>
        <p className="aside">
          This manuscript is separate from our ParkIt prototype and IEEE submission.
        </p>
        <div className="topics" role="group" aria-label="Survey themes">
          {themes.map(([name], i) => (
            <button key={name} onClick={() => move(i)} aria-pressed={page === i}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div
        className={'pages' + (back ? ' back' : '')}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0 || (e.target as HTMLElement).closest('button')) return
          e.currentTarget.setPointerCapture(e.pointerId)
          pointer.current = e.clientX
        }}
        onPointerUp={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
          const dx = e.clientX - pointer.current
          if (Math.abs(dx) > 42) move(page - Math.sign(dx))
        }}
      >
        <div className="sheet" key={page} aria-live="polite">
          <div className="readout">
            <span>{themes[page][0]}</span>
            <span>0{page + 1} / 04</span>
          </div>
          <Print i={page} />
          <h3>{themes[page][1]}</h3>
          <p>{themes[page][2]}</p>
        </div>
        <div className="pager">
          <button aria-label="Previous survey page" onClick={() => move(page - 1)}>
            <Arrow angle={180} />
          </button>
          <button aria-label="Next survey page" onClick={() => move(page + 1)}>
            <Arrow angle={0} />
          </button>
        </div>
      </div>
    </section>
  )
}
