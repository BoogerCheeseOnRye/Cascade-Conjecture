import { useEffect, useState } from 'react'
import Menu from './components/Menu'
import Codex from './components/Codex'
import Draft from './components/Draft'
import Game from './components/Game'
import HowToPlay from './components/HowToPlay'
import type { GameConfig } from './types'
import { DECKS } from './data/decks'
import { recordRun } from './lib/storage'
import { buildRun, configForRun, nextRunStep, type RunState } from './lib/run'
import { initAudio, startMusic } from './lib/audio'
import { loadReplay } from './lib/replay'
import './styles.css'

export default function App() {
  const [screen, setScreen] = useState<'menu' | 'codex' | 'draft'>('menu')
  const [config, setConfig] = useState<GameConfig | null>(null)
  const [run, setRun] = useState<RunState | null>(null)
  const [howto, setHowto] = useState(false)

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

  return (
    <div className={`app${screen === 'codex' ? ' is-codex' : ''}`}>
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
          onHowTo={() => setHowto(true)}
        />
      )}

      {howto && <HowToPlay onClose={() => setHowto(false)} />}
    </div>
  )
}
