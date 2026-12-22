import { memo, useEffect, useRef, useState, type CSSProperties } from 'react'
import { More } from './ui'

type Check = 'idle' | 'scanning' | 'missed' | 'clear'

// Show the same two occurrences moving through a miniature film strip.
const Frames = memo(function Frames({
  masked,
  both,
  found,
}: {
  masked: boolean
  both: boolean
  found: boolean
}) {
  return (
    <div className="frames" aria-hidden="true">
      {Array.from({ length: 13 }, (_, i) => (
        <div key={i} className="still-frame">
          <i style={{ top: 68 - 10 * i + '%' }} className={masked ? 'hidden-line' : ''} />
          <i
            style={{ top: 157 - 10 * i + '%' }}
            className={masked && both ? 'hidden-line' : found ? 'flagged' : ''}
          />
        </div>
      ))}
    </div>
  )
})
export function Quiet({ still }: { still: boolean }) {
  const [selected, select] = useState(false),
    [both, cover] = useState(false)
  const [frame, scrub] = useState(0),
    [running, play] = useState(false),
    [original, compare] = useState(false)
  const [check, verify] = useState<Check>('idle')
  const delay = useRef<number>(0),
    offset = useRef(0)
  const masked = selected && !original
  const scanning = check === 'scanning'
  useEffect(() => {
    if (!running) return
    const start = performance.now()
    let id = 0
    function update(now: number) {
      const value = Math.min(100, offset.current + (now - start) / 42)
      scrub(value)
      if (value >= 100) play(false)
      else id = requestAnimationFrame(update)
    }
    id = requestAnimationFrame(update)
    return () => cancelAnimationFrame(id)
  }, [running])
  useEffect(() => () => clearTimeout(delay.current), [])
  function mask(from = frame) {
    select(true)
    compare(false)
    if (!running) offset.current = from === 100 ? 0 : from
    if (!still) play(true)
    else scrub(100)
  }
  function checkFile() {
    play(false)
    compare(false)
    verify('scanning')
    scrub(100)
    delay.current = window.setTimeout(() => verify(both ? 'clear' : 'missed'), still ? 20 : 1450)
  }
  function reset() {
    play(false)
    select(false)
    cover(false)
    compare(false)
    verify('idle')
    scrub(0)
  }
  return (
    <section
      className="quiet section project"
      id="quiet-cut"
      aria-labelledby="quiet-title"
      data-animate=""
    >
      <div className="project-copy">
        <div className="kicker">Video privacy</div>
        <h2 id="quiet-title">
          Quiet Cut
          <span className="redaction" aria-hidden="true">
            Quiet Cut
          </span>
        </h2>
        <p>
          I built a tool that masks sensitive details as a recording scrolls and checks the exported
          video for missed copies.
        </p>
        <More label="Tracking & verification">
          <p>
            I used Python, OpenCV and FFmpeg. Once I select an area, the mask follows it through
            scrolling. I render opaque masks into the video at export.
          </p>
          <p>
            I run a separate search on the exported file for the selected content. Even when a mask
            tracks its target, the same text can appear somewhere else in the recording.
          </p>
        </More>
      </div>
      <div className="editor" data-check={check}>
        <div className="readout">
          <span>Simulated recording</span>
          <span>Fictional data</span>
        </div>
        <div className="screen">
          <div className="memo" style={{ transform: `translateY(-${frame * 0.194}em)` }}>
            <div className="memo-head">
              <span>Fieldnotes</span>
              <span>Internal memo</span>
            </div>
            <h3>Studio access</h3>
            <p>Use this pass for the sound room.</p>
            <div className="code">
              Entry code{' '}
              <button
                aria-label="Select entry code to mask"
                className={masked ? 'covered' : selected ? '' : 'target'}
                disabled={selected || scanning}
                onClick={() => mask()}
              >
                ATLAS-408
              </button>
            </div>
            <div className="lines" />
            <h3>After hours</h3>
            <p>Use the side door after six.</p>
            <div className="code">
              Door code{' '}
              <span className={masked && both ? 'covered' : check === 'missed' ? 'missed' : ''}>
                ATLAS-408
              </span>
            </div>
            <div className="lines" />
          </div>
          {scanning && <div className="scan" />}
          {selected && !original && (
            <div className="mode" aria-hidden="true">
              <i />
              {scanning
                ? 'Scanning'
                : check === 'missed'
                  ? '1 match'
                  : check === 'clear'
                    ? 'Checked'
                    : 'Tracking'}
            </div>
          )}
        </div>
        <div className="scrub">
          <button
            aria-label={running ? 'Pause recording' : 'Play recording'}
            disabled={scanning}
            onClick={() => {
              offset.current = frame === 100 ? 0 : frame
              if (frame === 100) scrub(0)
              play(!running)
            }}
          >
            <svg width="18" height="18" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
              <path d={running ? 'M2 1h4v12H2ZM8 1h4v12H8Z' : 'M1 0L13 7L1 14Z'} />
            </svg>
          </button>
          <div className="strip" style={{ '--playhead': frame + '%' } as CSSProperties}>
            <Frames masked={masked} both={both} found={check === 'missed'} />
            <input
              aria-label="Scrub recording"
              aria-valuetext={`${(frame * 0.042).toFixed(1)} seconds`}
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(frame)}
              disabled={scanning}
              onChange={(e) => {
                play(false)
                scrub(+e.target.value)
              }}
            />
          </div>
          <span>{(frame * 0.042).toFixed(1)}s</span>
          <button
            className="toggle"
            aria-pressed={original}
            disabled={!selected || scanning}
            onClick={() => compare(!original)}
          >
            {original ? 'Show masks' : 'Show original'}
          </button>
        </div>
        <div className="console-row">
          <p aria-live="polite">
            {!selected
              ? 'Select the highlighted code to track it.'
              : scanning
                ? 'Simulating a scan of the exported frames…'
                : check === 'missed'
                  ? 'One copy is still visible in “After hours”.'
                  : check === 'clear'
                    ? 'Both copies are masked in this simulation.'
                    : both
                      ? 'Both masks are in place. Run a fresh check.'
                      : 'Scrub to follow the mask, then check the export.'}
          </p>
          <button
            className="pill"
            disabled={scanning}
            onClick={() => {
              if (!selected) {
                scrub(0)
                mask(0)
                offset.current = 0
              } else if (check === 'missed') {
                scrub(100)
                cover(true)
                compare(false)
                verify('idle')
              } else if (check === 'clear') reset()
              else checkFile()
            }}
          >
            {!selected
              ? 'Select code'
              : scanning
                ? 'Checking…'
                : check === 'missed'
                  ? 'Mask copy'
                  : check === 'clear'
                    ? 'Start over'
                    : both
                      ? 'Check again'
                      : 'Check export'}
          </button>
        </div>
      </div>
    </section>
  )
}
