import { useEffect, useState, useRef } from 'react'
import { Arrow, External, Mark, email } from './ui'

const skills = [
  ['Languages', 'Python, JavaScript, TypeScript, Java, C, C++, SQL'],
  ['Web & mobile', 'React, Next.js, Node.js, FastAPI, Flutter, Tailwind CSS, Three.js'],
  ['Data & tools', 'PostgreSQL, MySQL, Supabase, Git, GitHub, Linux, Ubuntu, PyTorch, SUMO'],
]
export function About() {
  return (
    <section id="about" className="about section" aria-label="About me">
      <div className="bio">
        <div className="kicker">About me</div>
        <h2>
          I’m Mihir, a <span className="role">full-stack</span> developer and IT engineering student in
          Pune, India.
        </h2>
        <div className="columns">
          <svg
            className="imprint"
            viewBox="-100 -100 200 200"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            {Array.from({ length: 42 }, (_, i) => (
              <ellipse
                key={i}
                cx="0"
                cy={13 * Math.sin((i * Math.PI) / 7)}
                rx="88"
                ry={23 + 12 * Math.cos((i * Math.PI) / 7)}
                transform={`rotate(${(i * 180) / 42})`}
              />
            ))}
          </svg>
          <p>
            I like following a problem past the screen where it first shows up. For{' '}
            <a href="#work">VAYANI</a>, that meant building the Next.js storefront and figuring out what
            the team needed after someone placed an order.
          </p>
          <p>
            That habit follows me into research. Can a parking app learn without collecting everyone’s
            records? I used PyTorch to test that idea in <a href="#parkit">ParkIt</a>. With{' '}
            <a href="#quiet-cut">Quiet Cut</a>, I used OpenCV to look for the sensitive text that
            editing might miss.
          </p>
        </div>
      </div>
      <div className="row">
        <h3>Experience</h3>
        <div>
          <h4>KWMCS Ventures</h4>
          <p>Full Stack Developer Intern</p>
          <p>
            I maintained the company website and job portal. I coordinated frontend and backend updates,
            fixed interface and application issues, and helped improve performance and reliability in
            production.
          </p>
        </div>
        <span>Jan – Feb 2026</span>
      </div>
      <div className="row">
        <h3>Education</h3>
        <div>
          <h4>B.E. in Information Technology</h4>
          <p>Anantrao Pawar College of Engineering and Research (APCOER), Pune, Maharashtra, India</p>
          <p>CGPA 7.6 / 10</p>
        </div>
        <span>2023 – Present</span>
      </div>
      <div className="row">
        <h3>Skills</h3>
        <dl>
          {skills.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="row">
        <h3>Credentials</h3>
        <div className="certs">
          <div>
            <h4>Foundations of Cybersecurity</h4>
            <p>Google via Coursera</p>
          </div>
          <div>
            <h4>Python Essential Training</h4>
            <p>LinkedIn Learning</p>
            <span>Jan 2026</span>
          </div>
          <div>
            <h4>HTML Essential Training</h4>
            <p>LinkedIn Learning</p>
            <span>Jan 2026</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  const [feedback, set] = useState('Copy email')
  const timeout = useRef<number>(0)
  useEffect(() => () => clearTimeout(timeout.current), [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      set('Copied!')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(document.querySelector('.address')!)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      set('Email selected')
    }
    clearTimeout(timeout.current)
    timeout.current = window.setTimeout(() => set('Copy email'), 2400)
  }
  return (
    <footer id="contact" aria-labelledby="contact-title">
      <div className="endstage" aria-hidden="true">
        <div className="endmount">
          <img src="/form-2.webp" loading="lazy" alt="" />
        </div>
      </div>
      <div className="get">
        <div className="kicker">Contact</div>
        <h2 id="contact-title">Let’s talk.</h2>
        <div className="email">
          <a href={'mailto:' + email} className="address">
            {email}
          </a>
          <button className="copy" onClick={copy} aria-live="polite">
            {feedback}
          </button>
        </div>
        <a className="phone" href="tel:+918484027371">
          +91 84840 27371
        </a>
        <div className="socials">
          <External url="https://github.com/mihirxyz">GitHub</External>
          <External url="https://www.linkedin.com/in/mihir-inamdar3/">LinkedIn</External>
        </div>
      </div>
      <div className="colophon">
        <Mark />
        <span>© 2026 Mihir Inamdar</span>
        <span>Built with React, TypeScript &amp; Three.js</span>
        <a href="#top">
          Back to top <Arrow angle={-90} />
        </a>
      </div>
    </footer>
  )
}
