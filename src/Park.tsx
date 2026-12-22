import { useEffect, useState } from 'react'
import { Arrow, External, More } from './ui'

const clients = [
  [120, 128],
  [494, 122],
  [107, 305],
  [517, 296],
  [313, 376],
]
const grid = Array.from({ length: 13 }, (_, i) => i * 24)
function City({ phase, focus, round }: { phase: number; focus: number; round: number }) {
  return (
    <svg
      className={'city phase' + phase}
      viewBox="0 0 630 466"
      role="img"
      aria-label="Five clients train on their own parking data. Each sends a model update to be averaged and receives the shared model."
    >
      <defs>
        <linearGradient id="tile" x2=".8" y2="1">
          <stop stopColor="#fefff7" />
          <stop offset="1" stopColor="#cdcec3" />
        </linearGradient>
        <linearGradient id="lime">
          <stop stopColor="#d9ff2b" />
          <stop offset=".86" stopColor="#eaff73" />
          <stop offset="1" stopColor="#a5b914" />
        </linearGradient>
        <g id="unit">
          <path d="M-55 0L0 30L55 0V10L0 40L-55 10Z" fill="#95998d" />
          <path d="M-55 0L0 30V40L-55 10Z" fill="#686b62" />
          <path d="M-55 0L0 -30L55 0L0 30Z" fill="url(#lime)" className="pad" />
          <g transform="translate(0,-4)" className="car">
            <path d="M-30 0L-13 -10 14 -6 30 1 12 12Z" fill="#11130e" opacity=".28" />
            <path d="M-27 0V-6L-18 -12 -10 -22 2 -23 24 -14 27 -7 26 0 13 7 3 7Z" fill="#21261d" />
            <path d="M-27 -6L-10 -15 11 -6 26 -13 26 0 11 6 11 0Z" fill="#474b41" />
            <path d="M-16 -15L-2 -23 15 -17 2 -10Z" fill="#686d61" />
            <path d="M-26 -6L-12 -12 -7 -10 -20 -3Z" fill="#666d5f" />
            <path d="M14 0L24 -5" stroke="#ff743d" strokeWidth="2" />
            <g fill="#0e100b">
              <ellipse cx="-20" rx="4" ry="5" />
              <ellipse cx="3" cy="6" rx="4" ry="5" />
            </g>
          </g>
        </g>
      </defs>
      <g
        transform="translate(315 215) scale(1 .55) rotate(45) translate(-192,-192)"
        fill="none"
        stroke="#191c153b"
        strokeWidth="1.2"
      >
        {grid.map((v) => (
          <path key={v} d={`M${(v * 4) / 3} 0V384 M0 ${(v * 4) / 3}H384`} />
        ))}
        {[
          [3, 2],
          [5, 2],
          [4, 9],
          [9, 4],
          [2, 7],
          [6, 10],
          [8, 10],
          [10, 6],
          [5, 1],
          [10, 3],
          [2, 4],
        ].map(([x, y]) => (
          <path key={x + '-' + y} fill="#191d1510" d={`M${x * 32} ${y * 32}h32v32h-32Z`} />
        ))}
      </g>
      {clients.map(([x, y], i) => (
        <g key={i} className={'unit ' + (focus === i ? 'inspect' : focus < 0 ? '' : 'other')}>
          <path className="uplink" d={`M${x} ${y}L315 207`} strokeDasharray="4 5" stroke="#292f27" />
          <path
            className="packet"
            d={`M${x} ${y}Q${(x + 315) / 2} ${Math.min(y, 207) - 90} 315 190`}
            pathLength="100"
            stroke="#151d10"
            strokeWidth="5"
            strokeDasharray="8 99"
            strokeLinecap="round"
          />
          <g transform={`translate(${x},${y})`}>
            <path d="M-64 18L0 54L64 18L0 -15Z" fill="#343927" opacity=".16" />
            <g className="vehicle">
              <use href="#unit" transform={i % 2 ? 'scale(-1 1)' : undefined} />
              <g className="beacon" style={{ animationDelay: -i * 0.33 + 's' }}>
                <path d="M-24 -42L0 -54 24 -42 0 -30Z" fill="#283122" />
                {[0, 1, 2, 3].map((j) => (
                  <path
                    key={j}
                    fill={(i * 3 + j + round) % 3 ? '#d9ff4e' : '#68815c'}
                    d={`M${j * 6 - 18} ${-42 - j * 3}l5 -2 13 7 -5 2Z`}
                  />
                ))}
              </g>
            </g>
            <text y="69" textAnchor="middle">
              C0{i + 1}
            </text>
          </g>
        </g>
      ))}
      <g transform="translate(315 206)" className={focus < 0 ? '' : 'other'}>
        <path d="M-74 6L0 -32 74 6 0 45Z" fill="#14180e" opacity=".18" />
        {[0, 1, 2].map((i) => (
          <g key={i} className="layer">
            <g transform={`translate(0,${-i * 14})`}>
              <path d="M-64 -10L0 20 64 -10V0L0 33 -64 0Z" fill="#33372d" />
              <path d="M-64 -10L0 -43 64 -10 0 23Z" fill={i === 2 ? 'url(#lime)' : '#9a9f91'} />
            </g>
          </g>
        ))}
        <text textAnchor="middle" transform="translate(0 -34) scale(1 .68) rotate(27)">
          FedAvg
        </text>
      </g>
      {focus >= 0 && (
        <g transform="translate(315 174)">
          <g key={focus} className="local-sample">
            <path d="M-109 0L0 -54.5L109 0V16L0 70.5L-109 16Z" fill="#191e19" />
            <path d="M0 54.5L109 0V16L0 70.5Z" fill="#656c60" />
            {Array.from({ length: 25 }, (_, i) => {
              const x = ((i % 5) - Math.floor(i / 5)) * 22,
                y = ((i % 5) + Math.floor(i / 5)) * 11 - 44
              const busy = (i * 11 + focus * 7 + round) % 13 < 4
              return (
                <g key={i} transform={`translate(${x} ${y})`}>
                  <path d="M-22 0L0 -11 22 0 0 11Z" stroke="#676e5a" fill="#f9fcf2" />
                  {busy && (
                    <g className="cell" style={{ animationDelay: i * 0.022 + 's' }}>
                      <path d="M-21 -18L0 -7 21 -18V0L0 11 -21 0Z" fill="#789426" />
                      <path d="M-21 -18L0 -29 21 -18 0 -7Z" fill="#dbff39" />
                    </g>
                  )}
                </g>
              )
            })}
            <text y="100" textAnchor="middle">
              C0{focus + 1} · Local grid
            </text>
          </g>
        </g>
      )}
    </svg>
  )
}

export function Park({ still }: { still: boolean }) {
  const [step, set] = useState(0),
    [playing, play] = useState(false)
  const [focus, inspect] = useState(-1)
  const round = Math.min(Math.floor(step / 3) + 1, 10),
    phase = step % 3
  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(
      () => {
        if (step === 29) play(false)
        set(Math.min(step + 1, 30))
      },
      still ? 1650 : 1200,
    )
    return () => clearTimeout(timer)
  }, [playing, step, still])
  function next() {
    inspect(-1)
    play(false)
    set(step === 30 ? 0 : step + 1)
  }
  return (
    <section className="park project section" id="parkit" aria-labelledby="park-title" data-animate="">
      <div className="project-copy">
        <div className="kicker">Research prototype</div>
        <h2 id="park-title">ParkIt</h2>
        <p>
          I built a parking app to test whether devices could learn together while keeping vehicle data
          local.
        </p>
        <External url="https://github.com/mihirxyz/parkit-avishkar">View repository</External>
        <More label="Experiment & paper">
          <p>
            I used Flutter and FastAPI to build the app and backend. A spatial grid represents parking
            space, and a multilayer perceptron classifies vehicle states.
          </p>
          <p>
            I tested federated averaging in PyTorch with five simulated clients over ten training
            rounds. Those counts describe the setup. My tools also included SUMO.
          </p>
          <p>
            I co-authored{' '}
            <em>
              ParkIt: A Spatial Grid-Based Federated Learning Platform for Structured / Unstructured
              Vehicle Parking
            </em>
            . We submitted the paper to IEEE. Acceptance and publication are unconfirmed.
          </p>
          <p>I presented ParkIt at Aavishkar 2026–27, Category 2.</p>
        </More>
      </div>
      <div className="experiment">
        <div className="readout">
          <span>5 simulated clients</span>
          <span>Round {String(round).padStart(2, '0')} / 10</span>
        </div>
        <div className="model">
          <City phase={step === 30 ? 3 : phase} focus={focus} round={round} />
          {clients.map(([x, y], i) => (
            <button
              className="client"
              key={i}
              style={{ left: (x / 630) * 100 + '%', top: (y / 466) * 100 + '%' }}
              aria-label={'Inspect client ' + (i + 1)}
              aria-pressed={i === focus}
              onClick={() => {
                play(false)
                inspect(focus === i ? -1 : i)
              }}
            />
          ))}
        </div>
        <div className="meter">
          {Array.from({ length: 10 }, (_, i) => (
            <i className={step >= (i + 1) * 3 ? 'done' : round === i + 1 ? 'current' : ''} key={i} />
          ))}
        </div>
        <div className="console-row">
          <div aria-live="polite">
            <h3>
              {focus >= 0
                ? 'Client 0' + (focus + 1) + ' · Sample data'
                : step === 30
                  ? 'Training complete'
                  : ['Local training', 'Model averaging', 'Redistribution'][phase]}
            </h3>
            <p>
              {focus >= 0
                ? 'Occupied cells stay on this device. Only model updates travel.'
                : step === 30
                  ? 'All ten simulated rounds are complete.'
                  : [
                      'Each device trains on its own records.',
                      'I average model updates. Records stay local.',
                      'Each client receives the shared model.',
                    ][phase]}
            </p>
          </div>
          <div className="actions">
            <button
              className="pill"
              onClick={() => {
                if (focus >= 0) {
                  inspect(-1)
                  return
                }
                if (step === 30) set(0)
                play(!playing)
              }}
            >
              {focus >= 0 ? 'Overview' : step === 30 ? 'Replay' : playing ? 'Pause' : 'Play'}
            </button>
            <button
              className="circle"
              onClick={next}
              aria-label={step === 30 ? 'Reset rounds' : 'Next training step'}
            >
              <Arrow angle={0} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
