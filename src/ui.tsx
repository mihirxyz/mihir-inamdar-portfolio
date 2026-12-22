import { useEffect, useState, type ReactNode } from 'react'

export const email = 'mihir.inamdar2004@gmail.com'

export function Arrow({ angle = -45, size = 20 }: { angle?: number; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{ rotate: angle + 'deg' }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M2 12H21M12 3L21 12L12 21" />
    </svg>
  )
}

export function Mark() {
  return (
    <a href="#top" className="mark" aria-label="Mihir Inamdar, home">
      <svg width="62" height="40" viewBox="0 0 64 40" fill="currentColor" aria-hidden="true">
        <path d="M0 37 11 3H22L26 18 39 3H49L38 37H26L31 22 21 33 17 20 11.5 37Z" />
        <path d="M42 37 53 3H64L53 37Z" />
      </svg>
    </a>
  )
}

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})
export function LocalTime() {
  const [now, set] = useState(() => clock.format(Date.now()))
  useEffect(() => {
    const timer = setInterval(() => set(clock.format(Date.now())), 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="local">
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10.5" />
        <ellipse cx="12" cy="12" rx="5" ry="10.5" />
        <path d="M2 12H22M4 6.4Q12 9 20 6.4M4 17.6Q12 15 20 17.6" />
      </svg>
      Pune, India <span>{now} IST</span>
    </div>
  )
}

export function More({
  children,
  label = 'Behind the build',
}: {
  children: ReactNode
  label?: string
}) {
  return (
    <details className="more">
      <summary>
        {label}
        <span aria-hidden="true" />
      </summary>
      <div>{children}</div>
    </details>
  )
}

export function External({ url, children }: { url: string; children: ReactNode }) {
  return (
    <a href={url} className="external" target="_blank" rel="noopener noreferrer">
      {children} <Arrow size={18} />
    </a>
  )
}

export function useReduced() {
  const [reduced, set] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => set(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return reduced
}
