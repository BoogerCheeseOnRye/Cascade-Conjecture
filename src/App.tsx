import { useEffect, useState } from 'react'
import Menu from './components/Menu'
import Codex from './components/Codex'
import Packs from './components/Packs'
import CardShowcase from './components/CardShowcase'
import Draft from './components/Draft'
import Game from './components/Game'
import HowToPlay from './components/HowToPlay'
import FullscreenButton from './components/FullscreenButton'
import type { GameConfig } from './types'
import { DECKS } from './data/decks'
import { recordRun } from './lib/storage'
import { buildRun, configForRun, nextRunStep, type RunState } from './lib/run'
import { initAudio, startMusic } from './lib/audio'
import { loadReplay } from './lib/replay'
import './styles.css'

export default function App() {
  const [screen, setScreen] = useState<'menu' | 'codex' | 'draft' | 'packs' | 'showcase'>('menu')
  const [config, setConfig] = useState<GameConfig | null>(null)
  const [run, setRun] = useState<RunState | null>(null)
  const [howto, setHowto] = useState(false)
  const [portrait, setPortrait] = useState(false)
  const [rotateDismissed, setRotateDismissed] = useState(false)

  const startRun = (deckId: string) => {
    const next = buildRun(deckId, DECKS.map((d) => d.id))
    setRun(next)
    setConfig(configForRun(next, 1))
    setScreen('menu')
  }

  const nextRunDuel = () => {
    if (!run) return
    const step = nextRunStep(run)
    if (step === null) {
      setRun(null)
      setConfig(null)
      setScreen('menu')
      return
    }
    const next = { ...run, step }
    setRun(next)
    setConfig(configForRun(next, step))
  }

  // browsers only allow audio after a gesture; the first tap wakes the engine
  // and starts the ambience, which then runs across menu, codex and match
  useEffect(() => {
    const wake = () => {
      initAudio()
      startMusic()
    }
    window.addEventListener('pointerdown', wake, { once: true })
    return () => window.removeEventListener('pointerdown', wake)
  }, [])

  // The duel is built for landscape: two lines of permanents plus a hand need
  // width. Portrait phones get a hint, never a lock — dismissing it keeps the
  // game playable, because a hard block would strand anyone who cannot rotate.
  useEffect(() => {
    const mq = matchMedia('(orientation: portrait) and (pointer: coarse)')
    const sync = () => setPortrait(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  return (
    <div className={`app${screen === 'codex' ? ' is-codex' : ''}`}>
      <FullscreenButton />
      {/* One cached layer: the nebula, grid and stars are painted once, not
          four composited layers fighting every scroll and animation frame. */}
      <div className="bg-layer" aria-hidden="true" />

      {config ? (
        <Game
          key={
            config.replay
              ? `replay-${config.replay.at}`
              : config.run
                ? `run-${config.run.step}`
                : 'live'
          }
          config={config}
          onNextRun={nextRunDuel}
          onRunResult={(cleared) => {
            recordRun(cleared)
          }}
          onWatchReplay={() => {
            const saved = loadReplay()
            if (saved) setConfig({ ...saved.config, replay: saved })
          }}
          onExit={() => {
            setConfig(null)
            setRun(null)
            setScreen('menu')
          }}
        />
      ) : screen === 'codex' ? (
        <Codex onBack={() => setScreen('menu')} />
      ) : screen === 'packs' ? (
        <Packs onBack={() => setScreen('menu')} />
      ) : screen === 'showcase' ? (
        <CardShowcase onBack={() => setScreen('menu')} />
      ) : screen === 'draft' ? (
        <Draft
          onStart={(cfg) => {
            setConfig(cfg)
            setScreen('menu')
          }}
          onBack={() => setScreen('menu')}
        />
      ) : (
        <Menu
          onStart={setConfig}
          onRun={startRun}
          onCodex={() => setScreen('codex')}
          onDraft={() => setScreen('draft')}
          onPacks={() => setScreen('packs')}
          onShowcase={() => setScreen('showcase')}
          onHowTo={() => setHowto(true)}
        />
      )}

      {howto && <HowToPlay onClose={() => setHowto(false)} />}

      {config && portrait && !rotateDismissed && (
        <div className="rotate-hint" role="dialog" aria-label="Rotate your device">
          <div>
            <div className="rotate-glyph" aria-hidden="true" />
            <p className="rotate-title">Turn your phone</p>
            <p className="rotate-sub">
              The duel runs wide: your hand sits along the bottom and both lines of permanents stay
              visible. Rotating also lets the board use the whole screen.
            </p>
            <button type="button" onClick={() => setRotateDismissed(true)}>
              Play in portrait anyway
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
