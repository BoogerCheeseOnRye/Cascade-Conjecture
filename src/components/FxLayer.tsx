import { useCallback, useEffect, useRef, useState } from 'react'
import type { FxEvent, FxKind, Zone } from '../types'
import { playSfx, type Sfx } from '../lib/audio'

interface FloatItem {
  key: string
  kind: FxKind
  text: string
  cls: string
  x: number
  y: number
  rot: number
}

interface Spark {
  key: string
  x: number
  y: number
  dx: number
  dy: number
  color: string
}

interface Impact {
  key: string
  text: string
  tone: string
}

interface Banner {
  key: string
  title: string
  sub: string
}

const ZONE_Y: Record<Zone, number> = {
  player: 76,
  playerBoard: 60,
  opponentBoard: 40,
  opponent: 22,
}

const rand = (min: number, max: number) => min + Math.random() * (max - min)

function toneFor(kind: FxKind): string {
  switch (kind) {
    case 'damage': return 'damage'
    case 'backlash': return 'backlash'
    case 'heal': return 'heal'
    case 'draw': return 'draw'
    case 'buff': return 'buff'
    case 'infinite': return 'infinite'
    default: return ''
  }
}

export function usePresentation() {
  const [items, setItems] = useState<FloatItem[]>([])
  const [sparks, setSparks] = useState<Spark[]>([])
  const [impact, setImpact] = useState<Impact | null>(null)
  const [banner, setBanner] = useState<Banner | null>(null)
  const [shake, setShake] = useState('')
  const timers = useRef<number[]>([])
  const seq = useRef(0)

  const later = useCallback((fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms)
    timers.current.push(t)
  }, [])

  useEffect(() => {
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  const burst = useCallback((zone: Zone, color: string, count = 10) => {
    const baseY = ZONE_Y[zone]
    const newSparks: Spark[] = Array.from({ length: count }).map(() => {
      const angle = Math.random() * Math.PI * 2
      const dist = rand(40, 150)
      return {
        key: `s${++seq.current}`,
        x: rand(34, 66),
        y: baseY + rand(-4, 4),
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist,
        color,
      }
    })
    setSparks((prev) => [...prev, ...newSparks])
    later(() => {
      setSparks((prev) => prev.filter((s) => !newSparks.some((n) => n.key === s.key)))
    }, 760)
  }, [later])

  const consume = useCallback(
    (events: FxEvent[]) => {
      if (events.length === 0) return
      const added: FloatItem[] = []
      const heard = new Set<Sfx>()
      const cue = (name: Sfx) => {
        if (heard.has(name)) return
        heard.add(name)
        playSfx(name)
      }

      for (const ev of events) {
        const y = ZONE_Y[ev.zone] + rand(-3, 3)
        const x = rand(32, 68)
        const rot = rand(-7, 7)

        if (ev.kind === 'damage' || ev.kind === 'backlash') {
          if (ev.amount && ev.amount > 0) {
            const size = ev.amount >= 6 ? 'huge' : ev.amount >= 3 ? 'big' : ''
            added.push({
              key: `f${ev.id}_${seq.current++}`,
              kind: ev.kind,
              text: `−${ev.amount}`,
              cls: `${toneFor(ev.kind)} ${size}`,
              x: x + rand(-8, 8),
              y,
              rot,
            })
          }
          if (ev.amount && ev.amount >= 3) {
            burst(ev.zone, ev.kind === 'backlash' ? '#c084fc' : '#ff6b7d', ev.amount >= 6 ? 16 : 9)
          }
        }

        if (ev.kind === 'heal' && ev.amount) {
          added.push({
            key: `f${ev.id}_${seq.current++}`,
            kind: 'heal',
            text: `+${ev.amount}`,
            cls: 'heal big',
            x, y, rot,
          })
        }

        if (ev.kind === 'draw' && ev.amount) {
          added.push({
            key: `f${ev.id}_${seq.current++}`,
            kind: 'draw',
            text: `+${ev.amount} card${ev.amount > 1 ? 's' : ''}`,
            cls: 'draw',
            x, y, rot,
          })
        }

        if (ev.kind === 'buff' && ev.text) {
          added.push({
            key: `f${ev.id}_${seq.current++}`,
            kind: 'buff',
            text: ev.text,
            cls: 'buff',
            x, y, rot,
          })
        }

        if (ev.kind === 'infinite') {
          added.push({
            key: `f${ev.id}_${seq.current++}`,
            kind: 'infinite',
            text: ev.text ?? '∞',
            cls: 'infinite big',
            x, y, rot: 0,
          })
          burst(ev.zone, '#ffc857', 18)
        }

        if (ev.kind === 'death') {
          burst(ev.zone, '#ff8a5c', 14)
        }

        if (ev.kind === 'freeze') {
          added.push({
            key: `f${ev.id}_${seq.current++}`,
            kind: 'freeze',
            text: 'FROZEN',
            cls: 'draw',
            x, y, rot,
          })
        }

        if (ev.kind === 'block') {
          added.push({
            key: `f${ev.id}_${seq.current++}`,
            kind: 'block',
            text: 'BLOCKED',
            cls: 'draw',
            x: rand(36, 64), y, rot,
          })
        }

        // impact frames on the loud stuff
        const huge = ev.kind === 'damage' && (ev.amount ?? 0) >= 3
        const infinite = ev.kind === 'infinite'
        const finish = ev.kind === 'ascend' || ev.kind === 'win'
        if (huge || infinite || finish) {
          const text =
            ev.kind === 'ascend'
              ? 'ASCENSION'
              : ev.kind === 'win'
                ? ev.text === 'DECOHERED'
                  ? 'DECOHERED'
                  : 'DECOHERED'
                : infinite
                  ? '∞'
                  : (ev.amount ?? 0) >= 6
                    ? 'DEVASTATING'
                    : 'IMPACT'
          const tone = ev.kind === 'ascend' ? 'gold' : ev.kind === 'win' ? 'red' : infinite ? 'gold' : ''
          setImpact({ key: `i${ev.id}`, text, tone })
          later(() => setImpact(null), 680)
        }

        if (ev.kind === 'damage' && (ev.amount ?? 0) >= 3) {
          setShake((ev.amount ?? 0) >= 6 ? 'shake' : 'shake-soft')
          later(() => setShake(''), 460)
        }
        if (infinite || finish) {
          setShake('shake')
          later(() => setShake(''), 460)
        }
      }

      // one audio cue per kind, no matter how many events landed together
      for (const ev of events) {
        if (ev.kind === 'play') cue('card')
        else if (ev.kind === 'damage' || ev.kind === 'backlash') {
          if ((ev.amount ?? 0) > 0) cue((ev.amount ?? 0) >= 6 ? 'bigHit' : 'hit')
        } else if (ev.kind === 'heal') cue('heal')
        else if (ev.kind === 'draw') cue('draw')
        else if (ev.kind === 'block') cue('block')
        else if (ev.kind === 'infinite') cue('infinite')
        else if (ev.kind === 'ascend') cue('ascend')
        else if (ev.kind === 'win') cue('win')
        else if (ev.kind === 'lose') cue('lose')
      }

      if (added.length) {
        setItems((prev) => [...prev, ...added])
        const keys = new Set(added.map((a) => a.key))
        later(() => setItems((prev) => prev.filter((i) => !keys.has(i.key))), 1150)
      }
    },
    [burst, later],
  )

  const announce = useCallback(
    (title: string, sub: string) => {
      setBanner({ key: `b${++seq.current}`, title, sub })
      later(() => setBanner(null), 1600)
    },
    [later],
  )

  return { items, sparks, impact, banner, shake, consume, announce }
}

export function FxStage({
  items,
  sparks,
  impact,
  banner,
}: {
  items: FloatItem[]
  sparks: Spark[]
  impact: Impact | null
  banner: Banner | null
}) {
  return (
    <>
      <div className="fx-zone">
        {items.map((item) => (
          <div
            key={item.key}
            className={`fx-number ${item.cls}`}
            style={{
              ['--x' as string]: `${item.x}%`,
              ['--y' as string]: `${item.y}%`,
              ['--rot' as string]: `${item.rot}deg`,
            }}
          >
            {item.text}
          </div>
        ))}
        {sparks.map((s) => (
          <span
            key={s.key}
            className="fx-spark"
            style={{
              ['--x' as string]: `${s.x}%`,
              ['--y' as string]: `${s.y}%`,
              ['--dx' as string]: `${s.dx}px`,
              ['--dy' as string]: `${s.dy}px`,
              color: s.color,
              background: s.color,
            }}
          />
        ))}
      </div>

      {impact && (
        <div className="impact active" key={impact.key}>
          <div className="impact-flash" />
          <div className="impact-rays" />
          <div className={`impact-word ${impact.tone}`}>{impact.text}</div>
        </div>
      )}

      {banner && (
        <div className="banner" key={banner.key}>
          <div className="banner-inner">
            <div className="banner-title">{banner.title}</div>
            <div className="banner-sub">{banner.sub}</div>
          </div>
        </div>
      )}
    </>
  )
}
