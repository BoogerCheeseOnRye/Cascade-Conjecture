import { useEffect, useMemo, useRef } from 'react'
import { playSfx } from '../lib/audio'

/** Full-screen Ascension takeover, shown before the result screen. */
export default function Ascension({
  name,
  win,
  onDone,
}: {
  name: string
  win: boolean
  onDone: () => void
}) {
  const done = useRef(onDone)
  done.current = onDone

  const motes = useMemo(
    () =>
      Array.from({ length: 46 }).map((_, i) => ({
        key: i,
        left: 6 + Math.random() * 88,
        delay: Math.random() * 2.4,
        dur: 2.2 + Math.random() * 1.8,
        size: 2 + Math.random() * 3,
      })),
    [],
  )

  useEffect(() => {
    playSfx('ascend')
    const t = window.setTimeout(() => done.current(), 4300)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') done.current()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div className="ascension" onClick={() => done.current()} role="presentation">
      <div className="asc-ring" />
      <div className="asc-ring r2" />
      <div className="asc-ring r3" />
      <div className="asc-motes" aria-hidden="true">
        {motes.map((m) => (
          <i
            key={m.key}
            className="asc-mote"
            style={{
              left: `${m.left}%`,
              width: m.size,
              height: m.size,
              animationDelay: `${m.delay}s`,
              animationDuration: `${m.dur}s`,
            }}
          />
        ))}
      </div>
      <div className="asc-core">
        <div className="asc-eyebrow">Five infinities</div>
        <div className="asc-inf">∞</div>
        <div className="asc-title">Ascension</div>
        <div className="asc-sub">
          {win ? 'You folded the cascade. Reality complies.' : `${name} folded the cascade.`}
        </div>
      </div>
      <button
        className="asc-skip"
        onClick={(e) => {
          e.stopPropagation()
          done.current()
        }}
      >
        Continue
      </button>
    </div>
  )
}
