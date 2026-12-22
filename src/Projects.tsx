import { useState } from 'react'
import { More, External } from './ui'
import { Park } from './Park'
import { Quiet } from './Quiet'
import { Routes } from './Routes'
import { Survey } from './Survey'
import { Transition } from './Transitions'
import './projects.css'
import './motion.css'

const journey = [
  ['Shop', 'Customers sign in with NextAuth.js, browse the catalogue and add sarees to their cart.'],
  ['Checkout', 'I connected Razorpay for payments and Resend for transactional email.'],
  ['Orders', 'I built an admin dashboard so the VAYANI team can manage orders after checkout.'],
]
export function Vayani() {
  const [step, set] = useState(0)
  return (
    <section
      className="vayani project section"
      id="work"
      aria-labelledby="vayani-title"
      data-animate=""
    >
      <div className="silk" aria-hidden="true" />
      <nav className="index" aria-label="Project index">
        <a href="#work">VAYANI</a>
        <a href="#parkit">ParkIt</a>
        <a href="#quiet-cut">Quiet Cut</a>
        <a href="#routex">ROUTEX</a>
        <a href="#survey">Survey</a>
      </nav>
      <div className="project-copy">
        <div className="kicker">Freelance · In production</div>
        <h2 id="vayani-title">VAYANI</h2>
        <p>
          I built and deployed a silk saree storefront where customers can shop and the brand can manage
          orders.
        </p>
        <External url="https://vayani.in">Visit VAYANI</External>
        <More>
          <p>
            I built the storefront with Next.js, React and TypeScript. PostgreSQL handles the data, and
            I integrated Supabase Storage for files.
          </p>
          <p>
            I connected NextAuth.js, Razorpay and Resend, then deployed the site on Vercel with a custom
            domain.
          </p>
        </More>
      </div>
      <div className="store">
        <figure>
          <img
            src="/vayani.webp"
            width="1380"
            height="940"
            alt="VAYANI’s live storefront with its saree collection and navigation"
            loading="lazy"
          />
          {step > 0 && (
            <div className="flow" key={step}>
              <div className="kicker">Illustrated workflow</div>
              <svg
                viewBox="0 0 350 120"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path
                  className="thread"
                  d="M50 60C110 60 106 28 170 28S225 93 300 60"
                  strokeDasharray="4 4"
                />
                <g fill="#fff8e6">
                  <circle cx="50" cy="60" r="33" />
                  <circle cx="175" cy="29" r="27" />
                  <circle cx="300" cy="60" r="33" />
                </g>
                {step === 1 ? (
                  <>
                    <path d="M35 52h30l-3 21H38ZM44 55v-6a6 6 0 0 1 12 0v6M160 18h30v22h-30ZM160 25h30M165 34h8M283 48h34v24h-34ZM283 48l17 14 17-14" />
                  </>
                ) : (
                  <>
                    <path d="M36 48h28v26H36ZM42 56h16M42 61h16M42 66h8M161 19h28v20h-28ZM175 39v5M166 44h18M286 44v32h28V44ZM292 60l6 6 11-13" />
                  </>
                )}
              </svg>
              <div className="flow-steps">
                {(step === 1 ? ['Cart', 'Razorpay', 'Email'] : ['Order', 'Dashboard', 'Manage']).map(
                  (s) => (
                    <span key={s}>{s}</span>
                  ),
                )}
              </div>
            </div>
          )}
        </figure>
        <div className="journey" role="group" aria-label="VAYANI workflow">
          {journey.map(([label], i) => (
            <button aria-pressed={step === i} key={label} onClick={() => set(i)}>
              {label}
            </button>
          ))}
        </div>
        <p aria-live="polite">{journey[step][1]}</p>
      </div>
    </section>
  )
}

export function Projects({ still }: { still: boolean }) {
  return (
    <>
      <Transition kind="weave" still={still} />
      <Park still={still} />
      <Transition kind="shutter" still={still} />
      <Quiet still={still} />
      <Transition kind="signals" still={still} />
      <Routes still={still} />
      <Transition kind="leaves" still={still} />
      <Survey />
    </>
  )
}
