import { useEffect, useMemo, useState } from 'react'
import type { GameState } from '../types'

interface Step {
  title: string
  body: string
  target?: string
  auto?: 'field' | 'anomaly' | 'attack'
}

const STEPS: Step[] = [
  {
    title: 'Welcome to the Cascade',
    body: 'Your Coherence is 20. Drop theirs to 0 and you win. Everything else is style.',
  },
  {
    title: 'Play a Field',
    body: 'Fields are your energy. Click a Field in your hand — you may play one per turn.',
    target: '.hand',
    auto: 'field',
  },
  {
    title: 'Cast an Anomaly',
    body: 'Anomalies are your argument made physical. Click one you can afford. The number at the bottom right is Power/Toughness.',
    target: '.hand',
    auto: 'anomaly',
  },
  {
    title: 'Attack',
    body: 'Press Attack, click your Anomaly, then confirm. Blocked pairs trade damage; unblocked hits go straight to Coherence.',
    target: '.btn.attack',
    auto: 'attack',
  },
  {
    title: 'This is Coherence',
    body: 'The bar is the only number that ends the game. Big hits flash the screen and shake the board — those are impact frames.',
    target: '.coherence',
  },
  {
    title: 'Ascend instead',
    body: 'Cards marked ∞ count toward Ascension. Trigger five and you win instantly, regardless of Coherence. Click the five-pip ladder to see every rung you have claimed.',
    target: '.ladder',
  },
  {
    title: 'You are ready',
    body: 'Hover any card for its full text. The log button shows every rule interaction. Go fold some reality.',
  },
]

export default function Coach({
  game,
  onDone,
}: {
  game: GameState
  onDone: () => void
}) {
  const [step, setStep] = useState(0)
  const current = STEPS[step]

  const me = game.players[0]
  const progress = useMemo(() => {
    if (current.auto === 'field') {
      return me.battlefield.some((c) => c.def.type === 'Field')
    }
    if (current.auto === 'anomaly') {
      return me.battlefield.some((c) => c.def.type === 'Anomaly')
    }
    if (current.auto === 'attack') {
      return game.attacked
    }
    return false
  }, [game.attacked, me.battlefield, current.auto])

  useEffect(() => {
    if (progress && step < STEPS.length - 1) {
      const t = window.setTimeout(() => setStep((s) => Math.min(STEPS.length - 1, s + 1)), 420)
      return () => window.clearTimeout(t)
    }
    return undefined
  }, [progress, step])

  useEffect(() => {
    if (!current.target) return undefined
    const els = Array.from(document.querySelectorAll(current.target))
    els.forEach((el) => el.classList.add('coach-highlight'))
    return () => els.forEach((el) => el.classList.remove('coach-highlight'))
  }, [current.target, step])

  const next = () => {
    if (step >= STEPS.length - 1) onDone()
    else setStep((s) => s + 1)
  }

  return (
    <div className="coach" style={{ left: 24, bottom: 270 }}>
      <div className="coach-step">
        Step {step + 1} / {STEPS.length}
      </div>
      <h3>{current.title}</h3>
      <p>{current.body}</p>
      <div className="coach-actions">
        <div className="coach-progress">
          {STEPS.map((s, i) => (
            <i key={s.title} className={i <= step ? 'on' : ''} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="link" onClick={onDone}>
            Skip
          </button>
          <button className="ghost-btn" style={{ padding: '7px 14px' }} onClick={next}>
            {step >= STEPS.length - 1 ? 'Play' : progress ? 'Next →' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  )
}
