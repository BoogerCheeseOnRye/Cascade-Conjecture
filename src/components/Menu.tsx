import { useMemo, useState } from 'react'
import { DECKS, DECK_BY_ID, deckSize } from '../data/decks'
import { loadReplays, removeReplay } from '../lib/replay'
import type { Difficulty } from '../engine/ai'
import { FIELD_META, FIELDS, CARDS } from '../data/cards'
import { loadStats } from '../lib/storage'
import { loadCollection, ownedCount } from '../lib/collection'
import { dailyStatus, dayKey, planForDay } from '../lib/daily'
import { initAudio, isMuted, playSfx, toggleMuted } from '../lib/audio'
import type { GameConfig } from '../types'

export default function Menu({
  onStart,
  onRun,
  onCodex,
  onDraft,
  onPacks,
  onShowcase,
  onHowTo,
}: {
  onStart: (config: GameConfig) => void
  onRun: (deckId: string) => void
  onCodex: () => void
  onDraft: () => void
  onPacks: () => void
  onShowcase: () => void
  onHowTo: () => void
}) {
  const stats = useMemo(() => loadStats(), [])
  const coll = useMemo(() => loadCollection(), [])
  const daily = useMemo(() => planForDay(dayKey(), DECKS.map((d) => d.id)), [])
  const dailyState = dailyStatus(stats.daily, daily.date)
  const dailyStreak = stats.daily?.streak ?? 0
  const [setup, setSetup] = useState<null | 'ai' | 'hotseat' | 'run'>(null)
  const [replays, setReplays] = useState(() => loadReplays())
  const [muted, setMutedUi] = useState(() => isMuted())
  const [deckId, setDeckId] = useState(DECKS[0].id)
  const [aiDeckId, setAiDeckId] = useState(DECKS[1].id)
  const [difficulty, setDifficulty] = useState<Difficulty>('standard')

  const startDaily = () => {
    initAudio()
    playSfx('ui')
    onStart({
      deckId: daily.deckId,
      aiDeckId: daily.aiDeckId,
      hotseat: false,
      tutorial: false,
      difficulty: daily.difficulty,
      seed: daily.seed,
      daily: { date: daily.date },
    })
  }

  const startTutorial = () => {
    initAudio()
    playSfx('ui')
    onStart({ deckId, aiDeckId: DECKS[1].id, hotseat: false, tutorial: true })
  }

  const dropReplay = (at: number) => {
    removeReplay(at)
    setReplays(loadReplays())
  }

  const begin = () => {
    if (!setup) return
    if (setup === 'run') {
      onRun(deckId)
      setSetup(null)
      return
    }
    onStart({
      deckId,
      aiDeckId,
      hotseat: setup === 'hotseat',
      tutorial: false,
      difficulty,
    })
    setSetup(null)
  }

  return (
    <div className="menu">
      <div className="menu-inner">
        <div>
          <div className="brand-mark" aria-hidden="true">
            d²
          </div>
          <h1 className="brand-title">
            Conjecture <span>Cascade</span>
          </h1>
          <p className="brand-sub">
            A physics-and-math card duel. Play <b>Anomalies</b>, cast <b>Equations</b>, invoke{' '}
            <b>Theorems</b> — and break your opponent's <b>Coherence</b> to zero. Or trigger five{' '}
            <b>Infinite</b> effects and <b>Ascend</b>.
          </p>

          <div className="menu-modes">
            <button className="mode-card primary" onClick={startTutorial}>
              <span className="mode-icon" aria-hidden="true">
                ◎
              </span>
              <span>
                <span className="mode-name">Learn the Cascade</span>
                <span className="mode-desc">Guided first game. Seven short beats, then you're duelling.</span>
              </span>
            </button>

            <button className={`daily-card ${dailyState}`} onClick={startDaily}>
              <span className="daily-glyph" aria-hidden="true">
                ◷
              </span>
              <span className="daily-body">
                <span className="daily-eyebrow">Daily Conjecture · {daily.date}</span>
                <span className="daily-name">
                  {DECK_BY_ID[daily.deckId].name} vs {DECK_BY_ID[daily.aiDeckId].name}
                </span>
                <span className="daily-meta">
                  {daily.difficulty} · same seed for everyone
                  {dailyStreak > 0 ? ` · ${dailyStreak}-day streak` : ''}
                  {dailyState === 'cleared' ? ' · cleared today' : dailyState === 'failed' ? ' · missed today' : ''}
                </span>
              </span>
              <span className="daily-cta">
                {dailyState === 'available' ? 'Play' : 'Replay'}
              </span>
            </button>

            <button
              className="mode-card"
              onClick={() => {
                initAudio()
                playSfx('ui')
                onDraft()
              }}
            >
              <span className="mode-icon" aria-hidden="true">
                ⧉
              </span>
              <span>
                <span className="mode-name">Draft a Deck</span>
                <span className="mode-desc">
                  Two disciplines, three packs, thirteen picks. Build something the Machine has
                  never seen.
                </span>
              </span>
            </button>

            <button className="mode-card" onClick={() => setSetup('ai')}>
              <span className="mode-icon" aria-hidden="true">
                ⚔
              </span>
              <span>
                <span className="mode-name">Duel the Machine</span>
                <span className="mode-desc">You versus an AI that blocks properly and punishes greed.</span>
              </span>
            </button>

            <button className="mode-card" onClick={() => setSetup('run')}>
              <span className="mode-icon" aria-hidden="true">
                ∞
              </span>
              <span>
                <span className="mode-name">Cascade Run</span>
                <span className="mode-desc">
                  Three duels, one deck, no repairs. Gentle, then Standard, then Brutal.
                </span>
              </span>
            </button>

            <button className="mode-card" onClick={() => setSetup('hotseat')}>
              <span className="mode-icon" aria-hidden="true">
                ⇄
              </span>
              <span>
                <span className="mode-name">Hot-Seat</span>
                <span className="mode-desc">Two players, one screen, one very awkward silence.</span>
              </span>
            </button>
          </div>

          <div className="menu-modes" style={{ marginTop: 14, gridTemplateColumns: '1fr 1fr' }}>
            <button className="ghost-btn" onClick={onCodex}>
              ◱ Card Codex · {CARDS.length}
            </button>
            <button className="ghost-btn" onClick={onPacks}>
              ⟡ Packs · {coll.chalk} Chalk · {ownedCount(coll)} cards
            </button>
            <button className="ghost-btn" onClick={onHowTo}>
              ? How to Play
            </button>
            <button className="ghost-btn" onClick={onShowcase}>
              ◆ Card Gallery
            </button>
          </div>

        </div>

        <div className="menu-side">
          <div className="panel">
            <div className="eyebrow" style={{ marginBottom: 14 }}>
              The five fields
            </div>
            <div className="field-legend">
              {FIELDS.map((f) => (
                <div key={f} className="legend-chip">
                  <span className="sym" style={{ color: FIELD_META[f].color }}>
                    {FIELD_META[f].symbol}
                  </span>
                  <span>
                    <span className="who">{f}</span>
                    <br />
                    <span className="what">{FIELD_META[f].identity}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="eyebrow" style={{ marginBottom: 12 }}>
              Your record
            </div>
            <div className="stat-line">
              <div>
                <b>{stats.games}</b>games
              </div>
              <div>
                <b>{stats.wins}</b>wins
              </div>
              <div>
                <b>{stats.bestAscension}/5</b>best ascension
              </div>
              <div>
                <b>{stats.bestRun}/3</b>best run
              </div>
            </div>
            <div className="menu-foot">
              <span>d² = 0</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  className={`link ${muted ? 'muted' : ''}`}
                  onClick={() => setMutedUi(toggleMuted())}
                  title={muted ? 'Enable synthesized sound' : 'Mute sound'}
                >
                  {muted ? 'sound off' : 'sound on'}
                </button>
                <span>28 Coherence · 40-card decks</span>
              </span>
            </div>
          </div>
          {replays.length > 0 && (
            <div className="panel recent-panel">
              <div className="eyebrow" style={{ marginBottom: 10 }}>
                Recent matches · {replays.length}
              </div>
              <div className="recent-list">
                {replays.slice(0, 4).map((r) => (
                  <div key={r.at} className="recent-row">
                    <button
                      className="recent-play"
                      onClick={() => onStart({ ...r.config, replay: r })}
                      title="Watch this replay"
                    >
                      <span className={`recent-result ${r.meta?.winner === 0 ? 'win' : 'lose'}`}>
                        {r.meta?.winner === 0 ? 'W' : 'L'}
                      </span>
                      <span className="recent-decks">
                        {r.meta?.deckName ?? 'Duel'} <i>vs</i> {r.meta?.aiDeckName ?? 'Machine'}
                        {r.meta?.difficulty && r.meta.difficulty !== 'standard' && (
                          <em className={`recent-diff ${r.meta.difficulty}`}>{r.meta.difficulty}</em>
                        )}
                      </span>
                      <span className="recent-meta mono">
                        {r.meta?.turns ?? '—'}t · {r.actions.length}a
                      </span>
                    </button>
                    <button
                      className="recent-del"
                      onClick={() => dropReplay(r.at)}
                      aria-label="Delete this replay"
                      title="Delete this replay"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {setup && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setSetup(null)}>
          <div className="modal">
            <div className="modal-head">
              <div>
                <div className="eyebrow">
                  {setup === 'ai' ? 'Duel the machine' : setup === 'run' ? 'Cascade run' : 'Hot-seat'}
                </div>
                <h2 style={{ marginTop: 6 }}>
                  {setup === 'run' ? 'Choose your deck' : 'Choose your decks'}
                </h2>
              </div>
              <button className="modal-close" onClick={() => setSetup(null)} aria-label="Close">
                ✕
              </button>
            </div>

            {setup === 'ai' && (
              <>
                <div className="eyebrow" style={{ margin: '14px 0 8px' }}>
                  Opponent
                </div>
                <div className="diff-row">
                  {(['gentle', 'standard', 'brutal'] as const).map((d) => (
                    <button
                      key={d}
                      className={`diff-chip ${difficulty === d ? 'active' : ''}`}
                      onClick={() => setDifficulty(d)}
                    >
                      <b>{d === 'gentle' ? 'Gentle' : d === 'standard' ? 'Standard' : 'Brutal'}</b>
                      <small>
                        {d === 'gentle'
                          ? 'Cheap plays, late swings'
                          : d === 'standard'
                            ? 'Blocks, trades, punishes greed'
                            : 'Takes the kill, starts at 34'}
                      </small>
                    </button>
                  ))}
                </div>
              </>
            )}

            <div className="eyebrow" style={{ margin: '14px 0 8px' }}>
              Your deck
            </div>
            <div className="deck-list">
              {DECKS.map((d) => (
                <button
                  key={d.id}
                  className={`deck-card ${deckId === d.id ? 'active' : ''}`}
                  style={{ ['--deck-color' as string]: FIELD_META[d.field].color }}
                  onClick={() => setDeckId(d.id)}
                >
                  <span className="deck-dot" />
                  <span className="deck-text">
                    <span className="deck-name">{d.name}</span>
                    <span className="deck-blurb">{d.blurb}</span>
                  </span>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>
                    {deckSize(d)}
                  </span>
                </button>
              ))}
            </div>

            {setup === 'run' ? (
              <>
                <div className="eyebrow" style={{ margin: '18px 0 10px' }}>
                  The ladder
                </div>
                <div className="run-ladder">
                  {DECKS.filter((d) => d.id !== deckId)
                    .slice(0, 3)
                    .map((d, i) => (
                      <div key={d.id} className="run-rung">
                        <span className="run-step">{i + 1}</span>
                        <span className="run-rung-text">
                          <b>{d.name}</b>
                          <small>{['Gentle', 'Standard', 'Brutal'][i]}</small>
                        </span>
                      </div>
                    ))}
                </div>
                <p className="run-note">
                  Coherence resets between duels. The deck does not. Lose once and the run ends.
                </p>
              </>
            ) : (
              <>
            <div className="eyebrow" style={{ margin: '18px 0 8px' }}>
              {setup === 'ai' ? 'Opponent deck' : 'Player two deck'}
            </div>
            <div className="deck-list">
              {DECKS.map((d) => (
                <button
                  key={d.id}
                  className={`deck-card ${aiDeckId === d.id ? 'active' : ''}`}
                  style={{ ['--deck-color' as string]: FIELD_META[d.field].color }}
                  onClick={() => setAiDeckId(d.id)}
                >
                  <span className="deck-dot" />
                  <span className="deck-text">
                    <span className="deck-name">{d.name}</span>
                    <span className="deck-blurb">{d.blurb}</span>
                  </span>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>
                    {deckSize(d)}
                  </span>
                </button>
              ))}
            </div>
              </>
            )}

            <div className="modal-actions">
              <button className="ghost-btn" onClick={() => setSetup(null)}>
                Cancel
              </button>
              <button className="primary-btn" onClick={begin}>
                {setup === 'run' ? 'Begin run' : 'Begin'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
