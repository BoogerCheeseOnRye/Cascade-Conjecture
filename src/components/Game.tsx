import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  canAfford, canDecode, canEncode, faceReady, initGame, orderReady, proofTotal, reduce, resourcesOf,
  statsOf, validAttackers,
} from '../engine/engine'
import { aiNextAction } from '../engine/ai'
import { DECK_BY_ID } from '../data/decks'
import { CARD_BY_ID, FIELD_META, FIELDS } from '../data/cards'
import { loadStats, recordDailyResult, recordResult, type Stats } from '../lib/storage'
import { CHALK_PER_WIN, awardChalk, loadCollection } from '../lib/collection'
import CardFace from './CardFace'
import Coach from './Coach'
import Ascension from './Ascension'
import { isMuted, playSfx, toggleMuted } from '../lib/audio'
import { packState, saveReplay, unpackState } from '../lib/replay'
import { runResultView } from '../lib/run'
import { FxStage, usePresentation } from './FxLayer'
import type {
  Action, CardDef, CardInstance, Field, FxEvent, GameConfig, GameState, PlayerState,
} from '../types'

const QUOTES = [
  '“Even the void has a signature.” — Elara, the Nullkeeper',
  '“You did it. Reality folds like cheap origami.”',
  '“Every edge ends. Every ending is an edge.”',
  '“The wavefunction collapsed. It filed a complaint.”',
]

export default function Game({
  config,
  onExit,
  onWatchReplay,
  onNextRun,
  onRunResult,
}: {
  config: GameConfig
  onExit: () => void
  onWatchReplay?: () => void
  onNextRun?: () => void
  onRunResult?: (cleared: number) => void
}) {
  const replay = config.replay
  const reportedWinner = useRef<number | null>(null)
  // Brutal gets a thicker starting field; the brain alone plateaus at parity.
  const diffDelta: [number, number] = [0, config.difficulty === 'brutal' ? 8 : 0]
  const [game, setGame] = useState<GameState>(() =>
    replay
      ? unpackState(replay.initial)
      : initGame({
          playerDeck: config.deckId,
          aiDeck: config.aiDeckId,
          playerName: config.hotseat ? 'Player 1' : 'You',
          opponentName: config.hotseat ? 'Player 2' : 'The Machine',
          hotseat: config.hotseat,
          playerCards: config.playerCards,
          aiCards: config.aiCards,
          coherenceDelta: diffDelta,
          seed: config.seed,
        }).state,
  )
  const [selected, setSelected] = useState<string[]>([])
  const [hovered, setHovered] = useState<CardDef | null>(null)
  const [logOpen, setLogOpen] = useState(false)
  const [coachOn, setCoachOn] = useState(config.tutorial)
  const [revealFor, setRevealFor] = useState<0 | 1 | null>(config.hotseat ? null : 0)
  const [saved, setSaved] = useState(false)
  const [stats, setStats] = useState<Stats>(() => loadStats())
  const [cinema, setCinema] = useState(false)
  const [inspect, setInspect] = useState<CardInstance | null>(null)
  const [muted, setMutedUi] = useState(() => isMuted())
  const [ladderFor, setLadderFor] = useState<0 | 1 | null>(null)
  const [vw, setVw] = useState<number>(() =>
    typeof window === 'undefined' ? 1280 : window.innerWidth,
  )

  // Escape closes whatever is open, innermost first.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (inspect) return setInspect(null)
      if (ladderFor !== null) return setLadderFor(null)
      if (logOpen) setLogOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [inspect, ladderFor, logOpen])

  const present = usePresentation()
  const pending = useRef<FxEvent[]>([])
  const gameRef = useRef(game)

  /** Every action this seat of the match has taken, for the replay file. */
  const recorded = useRef<Action[]>([])
  /** Opening snapshot, packed once so a replay can be reconstructed exactly. */
  const initialPack = useRef<string>('')
  if (!initialPack.current) {
    initialPack.current = replay ? replay.initial : packState(game)
  }
  const [replayIndex, setReplayIndex] = useState(0)
  const [replayPlaying, setReplayPlaying] = useState(true)
  const [replaySpeed, setReplaySpeed] = useState(1)
  const [handSeen, setHandSeen] = useState(false)

  const apply = useCallback((action: Action) => {
    const res = reduce(gameRef.current, action)
    gameRef.current = res.state
    if (res.events.length) pending.current.push(...res.events)
    if (!replay) recorded.current.push(action)
    setGame(res.state)
  }, [replay])

  // flush queued presentation events after state commits
  useEffect(() => {
    if (pending.current.length > 0) {
      const events = pending.current
      pending.current = []
      present.consume(events)
    }
  })

  const viewer = config.hotseat ? game.active : 0
  const me = game.players[viewer]
  const opp = game.players[(1 - viewer) as 0 | 1]
  const myTurn =
    !replay && game.winner === undefined && game.active === viewer && (config.hotseat || game.active === 0)
  const branch =
    !replay && game.pendingMode && game.pendingMode.player === viewer ? game.pendingMode : null
  const showMulligan =
    !replay &&
    !handSeen &&
    game.turn === 1 &&
    game.phase === 'main' &&
    game.active === 0 &&
    !me.mulliganed &&
    me.battlefield.length === 0
  const revealed = !config.hotseat || revealFor === game.active
  const res = useMemo(() => resourcesOf(game, me), [game, me])
  const attackers = useMemo(() => validAttackers(game), [game])

  useEffect(() => {
    const onResize = () => setVw(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const compact = vw < 720

  // compress the fan so a large hand still fits the viewport
  const handCardW = compact ? 112 : 140
  const handStep = Math.min(
    handCardW + 7,
    (Math.min(vw - (compact ? 44 : 48), 1440) - handCardW) / Math.max(1, me.hand.length - 1),
  )
  const handOverlap = Math.max(0, Math.min(112, handCardW - handStep))

  const deckLabel = (id: string) => DECK_BY_ID[id]?.name ?? (config.draft ? 'Drafted Deck' : undefined)
  const bannerName = game.players[game.active].name
  useEffect(() => {
    if (game.winner !== undefined) return
    present.announce(
      game.active === 0 ? 'Your Turn' : config.hotseat ? `${bannerName}'s Turn` : 'The Machine',
      `Turn ${game.turn} · ${game.players[0].coherence} : ${game.players[1].coherence} Coherence`,
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.active, game.turn, game.winner])

  // AI: one decision at a time so each action is visible
  useEffect(() => {
    if (config.hotseat) return
    if (game.winner !== undefined || game.active !== 1) return
    const action = aiNextAction(game, config.difficulty ?? 'standard')
    if (!action) return
    const delay = action.type === 'endTurn' ? 500 : action.type === 'confirmAttackers' ? 780 : 620
    const t = window.setTimeout(() => apply(action), delay)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, config.hotseat])

  useEffect(() => {
    const onSound = (e: Event) => setMutedUi(Boolean((e as CustomEvent).detail))
    window.addEventListener('cc:sound', onSound)
    return () => window.removeEventListener('cc:sound', onSound)
  }, [])

  const flipSound = () => {
    const next = toggleMuted()
    setMutedUi(next)
    if (!next) playSfx('ui')
  }

  useEffect(() => {
    if (replay || game.winner === undefined || saved) return
    setSaved(true)
    let next = recordResult(game.winner === 0, game.players[0].infinite)
    if (config.daily) next = recordDailyResult(game.winner === 0, config.daily.date)
    // Chalk is the only thing here that spends money-like effort: a win pays.
    if (game.winner === 0) awardChalk(loadCollection(), CHALK_PER_WIN)
    setStats(next)
  }, [game.winner, game.players, saved, replay])

  // A finished run duel reports its depth exactly once.
  useEffect(() => {
    if (!config.run || replay || game.winner === undefined) return
    if (reportedWinner.current === game.winner) return
    reportedWinner.current = game.winner
    onRunResult?.(game.winner === 0 ? config.run.step : config.run.step - 1)
  }, [game.winner]) // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the finished match so the result screen can offer it back.
  useEffect(() => {
    if (replay || game.winner === undefined) return
    saveReplay({
      v: 1,
      at: Date.now(),
      config: { ...config, replay: undefined },
      initial: initialPack.current,
      actions: recorded.current,
      meta: {
        winner: game.winner,
        turns: game.turn,
        deckName: deckLabel(config.deckId),
        aiDeckName: deckLabel(config.aiDeckId),
        difficulty: config.difficulty,
      },
    })
  }, [game.winner, replay, config])

  // Playback: walk the recorded actions at a readable pace.
  useEffect(() => {
    if (!replay || !replayPlaying) return
    if (replayIndex >= replay.actions.length || game.winner !== undefined) return
    const delay = replayIndex === 0 ? 550 : Math.round(950 / replaySpeed)
    const timer = window.setTimeout(() => {
      apply(replay.actions[replayIndex])
      setReplayIndex((n) => n + 1)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [replay, replayPlaying, replayIndex, replaySpeed, game.winner, apply])

  const playCard = (uid: string) => {
    if (!myTurn || game.phase !== 'main') return
    apply({ type: 'playCard', uid })
  }

  const toggleAttacker = (uid: string) => {
    if (!myTurn || game.phase !== 'combat') return
    setSelected((prev) => (prev.includes(uid) ? prev.filter((u) => u !== uid) : [...prev, uid]))
  }

  const startAttack = () => {
    if (!myTurn) return
    playSfx('attack')
    setSelected(attackers.map((c) => c.uid))
    apply({ type: 'attack' })
  }

  const confirmAttack = () => {
    apply({ type: 'confirmAttackers', uids: selected })
    setSelected([])
  }

  const cancelCombat = () => {
    setSelected([])
    apply({ type: 'cancelAttack' })
  }

  const endTurn = () => {
    if (!myTurn || game.winner !== undefined) return
    playSfx('turn')
    if (config.hotseat) setRevealFor(null)
    setSelected([])
    apply({ type: 'endTurn' })
  }

  const rematch = () => {
    const fresh = initGame({
      playerDeck: config.deckId,
      aiDeck: config.aiDeckId,
      playerName: config.hotseat ? 'Player 1' : 'You',
      opponentName: config.hotseat ? 'Player 2' : 'The Machine',
      hotseat: config.hotseat,
      seed: config.seed,
      playerCards: config.playerCards,
      aiCards: config.aiCards,
      coherenceDelta: diffDelta,
    })
    pending.current.push(...fresh.events)
    recorded.current = []
    initialPack.current = packState(fresh.state)
    gameRef.current = fresh.state
    setGame(fresh.state)
    setSelected([])
    setHovered(null)
    setSaved(false)
    setCoachOn(false)
    setHandSeen(false)
    setRevealFor(config.hotseat ? null : 0)
    setCinema(false)
    setInspect(null)
  }

  if (game.winner !== undefined) {
    if (game.winType === 'ascension' && !cinema) {
      return (
        <Ascension
          name={game.players[game.winner].name}
          win={game.winner === 0}
          onDone={() => setCinema(true)}
        />
      )
    }
    return (
      <ResultScreen
        game={game}
        stats={stats}
        replayMode={Boolean(replay)}
        run={config.run}
        daily={config.daily}
        onNextRun={onNextRun}
        onRematch={
          replay
            ? () => {
                const fresh = unpackState(replay.initial)
                gameRef.current = fresh
                setGame(fresh)
                setReplayIndex(0)
                setReplayPlaying(true)
                setSaved(false)
                setCinema(false)
                setInspect(null)
              }
            : rematch
        }
        onReplay={replay ? undefined : onWatchReplay}
        onExit={onExit}
      />
    )
  }

  return (
          <div className={`game ${present.shake}`}>
      {branch && (
        <div className="mulligan" role="dialog" aria-modal="true" aria-label="Choose a branch">
          <div className="mulligan-card">
            <p className="eyebrow">LANDSCAPE BRANCH</p>
            <h2 className="mulligan-title">{branch.cardName}</h2>
            <div className="branch-modes">
              {branch.modes.map((label, i) => (
                <button
                  key={i}
                  className={`branch-btn ${i > 0 ? 'deep' : ''}`}
                  onClick={() => apply({ type: 'chooseMode', mode: i })}
                >
                  <b>{i === 0 ? 'MODE I' : 'MODE II'}</b>
                  <span>{label}</span>
                  {i > 0 && <em>+1 Vacua</em>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showMulligan && (
        <div className="mulligan" role="dialog" aria-modal="true" aria-label="Opening hand">
          <div className="mulligan-card">
            <div className="eyebrow">Opening hand</div>
            <h2 className="mulligan-title">Keep this hand?</h2>
            <p className="mulligan-sub">
              You move first. A mulligan shuffles these cards back and draws one fewer — once.
            </p>
            <div className="mulligan-hand">
              {me.hand.map((c) => (
                <CardFace key={c.uid} card={c.def} instance={c} size="md" />
              ))}
            </div>
            <div className="mulligan-actions">
              <button className="primary-btn" onClick={() => setHandSeen(true)} autoFocus>
                Keep hand
              </button>
              <button
                className="ghost-btn"
                onClick={() => {
                  apply({ type: 'mulligan' })
                  setHandSeen(true)
                }}
              >
                Mulligan · draw {Math.max(0, me.hand.length - 1)}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="board">
        <PlayerStrip
          player={opp}
          isActive={game.active === 1}
          opponent
          deckName={deckLabel(config.aiDeckId)}
          onLadder={() => setLadderFor(1)}
        />

        <FieldZone
          label={opp.name === 'You' ? 'Your field' : `${opp.name}'s field`}
          enemy
          cards={opp.battlefield}
          state={game}
          canSelect={false}
          selected={[]}
          onHover={setHovered}
          compact={compact}
        />

        <div className="rail">
          <div className="rail-center">
            {config.run && (
              <div className="run-pill">
                Run · duel {config.run.step} / {config.run.total}
              </div>
            )}
            <div className="phase-line">
              <span className="phase-dot" />
              {replay
                ? `Replay · Turn ${game.turn}`
                : game.phase === 'combat'
                  ? 'Combat — select attackers'
                  : game.attacked
                    ? 'Combat spent'
                    : `${game.players[game.active].name} · Main phase`}
            </div>
            <div className="hint">
              {replay
                ? 'Playing back the recorded match.'
                : !myTurn
                ? 'The Machine is thinking…'
                : game.phase === 'combat'
                  ? `Click your Anomalies to select (${selected.length} chosen), then confirm.`
                  : game.attacked
                    ? 'Combat is done for this turn. Play cards, then end the turn.'
                    : 'Play cards from your hand. Attack when you like, then end the turn.'}
            </div>
          </div>

          <div className="rail-actions">
            {replay ? (
              <>
                <span className="replay-tag">▷ REPLAY</span>
                <button
                  className="btn"
                  onClick={() => setReplayPlaying((v) => !v)}
                  aria-label={replayPlaying ? 'Pause replay' : 'Play replay'}
                >
                  {replayPlaying ? '❚❚' : '▶'}
                </button>
                <button
                  className="btn"
                  onClick={() => setReplaySpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))}
                  aria-label={`Replay speed ${replaySpeed}x`}
                >
                  {replaySpeed}×
                </button>
                <span className="mono replay-count">
                  {Math.min(replayIndex, replay.actions.length)}/{replay.actions.length}
                </span>
                <button className="btn" onClick={onExit}>
                  Exit
                </button>
              </>
            ) : game.phase === 'combat' ? (
              <>
                <button className="btn" onClick={cancelCombat}>
                  Cancel
                </button>
                <button
                  className="btn confirm"
                  onClick={confirmAttack}
                  disabled={selected.length === 0}
                  title={selected.length === 0 ? 'Select at least one attacker' : 'Send the selected attackers'}
                >
                  ⚔ Confirm ({selected.length})
                </button>
              </>
            ) : (
              <button
                className="btn attack"
                onClick={startAttack}
                disabled={!myTurn || game.attacked || attackers.length === 0}
                title={attackers.length === 0 ? 'No available attackers' : 'Declare attackers'}
              >
                ⚔ Attack
              </button>
            )}
            <button className="btn end" onClick={endTurn} disabled={!myTurn}>
              End Turn ⏭
            </button>
            <button
              className={`btn sound ${muted ? 'muted' : ''}`}
              onClick={flipSound}
              title={muted ? 'Sound off — click to enable' : 'Sound on'}
              aria-label="Toggle sound"
            >
              ♪
            </button>
            <button className="btn" onClick={() => setLogOpen((v) => !v)}>
              Log
            </button>
          </div>
        </div>

        <FieldZone
          label={me.name === 'You' ? 'Your field' : `${me.name}'s field`}
          cards={me.battlefield}
          state={game}
          canSelect={myTurn && game.phase === 'combat'}
          selected={selected}
          onSelect={toggleAttacker}
          onHover={setHovered}
          onInspect={setInspect}
          compact={compact}
        />

        <PlayerStrip
          player={me}
          isActive={game.active === viewer}
          deckName={deckLabel(config.deckId)}
          resources={config.hotseat ? game.active === viewer : true}
          res={res}
          onLadder={() => setLadderFor(me.id)}
        />

        <div className="hand">
          <span className="hand-label">
            Hand · {me.hand.length}
            {!revealed ? ' · hidden' : ''}
          </span>
          <div
            className={`hand-cards ${compact ? 'hand-fan' : ''}`}
            style={{ ['--overlap' as string]: `${handOverlap}px` }}
            role="group"
            aria-label={`Hand, ${me.hand.length} cards. Use left and right arrows to move between cards, Enter to play.`}
            onKeyDown={(e) => {
              if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return
              const cards = Array.from(
                e.currentTarget.querySelectorAll<HTMLElement>('.card'),
              )
              const idx = cards.indexOf(document.activeElement as HTMLElement)
              if (idx === -1) return
              e.preventDefault()
              const next =
                e.key === 'Home'
                  ? 0
                  : e.key === 'End'
                    ? cards.length - 1
                    : e.key === 'ArrowRight'
                      ? Math.min(cards.length - 1, idx + 1)
                      : Math.max(0, idx - 1)
              cards[next]?.focus()
            }}
          >
            {revealed &&
              me.hand.map((card, i) => {
                const affordable =
                  card.def.type === 'Field'
                    ? me.fieldsPlayed < 1
                    : canAfford(me, card.def.cost) && orderReady(me, card.def) && faceReady(me, card.def)
                const playable =
                  myTurn && game.phase === 'main' && (config.hotseat ? game.active === me.id : true) && affordable
                const mid = (me.hand.length - 1) / 2
                const rot = compact ? (i - mid) * 2.1 : 0
                const lift = compact ? Math.pow(Math.abs(i - mid), 1.6) * 1.1 : 0
                return (
                  <div
                    key={card.uid}
                    className="hand-slot"
                    style={{
                      ['--rot' as string]: `${rot}deg`,
                      ['--lift' as string]: `${lift}px`,
                    }}
                  >
                    <CardFace
                      card={card.def}
                      instance={card}
                      size={compact ? 'md' : 'lg'}
                      playable={playable}
                      dim={!playable}
                      onClick={() => {
                        // on a phone the card is too small to read: open the sheet first
                        if (compact) {
                          playSfx('ui')
                          setInspect(card)
                          return
                        }
                        if (playable) playCard(card.uid)
                      }}
                      onHover={compact ? undefined : setHovered}
                      onLeave={compact ? undefined : () => setHovered(null)}
                    />
                  </div>
                )
              })}
            {revealed && me.hand.length === 0 && (
              <div className="zone-empty">hand empty</div>
            )}
          </div>
        </div>
      </div>

      {ladderFor !== null && (
        <div
          className="modal-backdrop"
          onClick={(e) => e.target === e.currentTarget && setLadderFor(null)}
        >
          <div
            className="modal ladder-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Ascension ladder"
          >
            <div className="modal-head">
              <div>
                <div className="eyebrow">Ascension ladder</div>
                <h2 style={{ marginTop: 6 }}>
                  {game.players[ladderFor].name} · {game.players[ladderFor].infinite}/5
                </h2>
              </div>
              <button
                className="modal-close"
                onClick={() => setLadderFor(null)}
                aria-label="Close"
                autoFocus
              >
                ✕
              </button>
            </div>
            <p className="ladder-intro">
              Every Infinite card that resolves claims the next rung. Five rungs win the game
              outright, whatever Coherence says.
            </p>
            <div className="ladder-steps">
              {Array.from({ length: 5 }).map((_, i) => {
                const id = game.players[ladderFor].infiniteLog[i]
                const card = id ? CARD_BY_ID[id] : null
                return (
                  <div className={`ladder-step ${card ? 'done' : ''}`} key={i}>
                    <span className="ladder-step-n">{i + 1}</span>
                    <div style={{ minWidth: 0 }}>
                      <div className="ladder-step-title">{card ? card.name : 'Unclaimed'}</div>
                      <div className="ladder-step-sub">
                        {card ? card.text : 'Resolve any card with ∞ to fill this rung.'}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="ladder-final">
              Fifth rung: <b>Ascension</b> — the Cascade folds and the game ends on the spot.
            </div>
          </div>
        </div>
      )}

      {logOpen && (
        <div className="log-drawer" role="dialog" aria-label="Game log">
          <div className="log-head">
            <span>Game log</span>
            <button className="link" onClick={() => setLogOpen(false)}>
              close
            </button>
          </div>
          <div className="log-body">
            {[...game.log].reverse().map((entry) => (
              <div key={entry.id} className={`log-entry ${entry.tone ?? ''}`}>
                {entry.text}
              </div>
            ))}
          </div>
        </div>
      )}

      {hovered && !compact && (
        <div className="hover-card">
          <CardFace card={hovered} size="xl" />
          <div className="hover-note">{hovered.text}</div>
        </div>
      )}

      {inspect && (
        <div className="sheet-backdrop" onClick={() => setInspect(null)}>
          <div
            className="sheet"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={inspect.def.name}
          >
            <CardFace card={inspect.def} instance={inspect} size="lg" />
            <div className="sheet-body">
              <div className="sheet-title">{inspect.def.name}</div>
              <div className="sheet-text">{inspect.def.text}</div>
              <div className="sheet-math mono">{inspect.def.math.formula}</div>
              <div className="sheet-math note">{inspect.def.math.note}</div>
              {(inspect.def.encode || inspect.def.decode) && (
                <div className="sheet-proof mono">
                  ⟐ {inspect.proof} on this card · {proofTotal(me)} Proof banked
                </div>
              )}
              <div className="sheet-actions">
                <button className="ghost-btn" onClick={() => setInspect(null)} autoFocus>
                  Close
                </button>
                {inspect.def.encode && (
                  <button
                    className="ghost-btn proof-btn"
                    disabled={!myTurn || game.phase !== 'main' || !canEncode(inspect)}
                    title="Tap this Anomaly to bank a Proof counter"
                    onClick={() => {
                      apply({ type: 'encode', uid: inspect.uid })
                      setInspect(null)
                    }}
                  >
                    Encode ⟐
                  </button>
                )}
                {inspect.def.decode && (
                  <button
                    className="primary-btn proof-btn"
                    disabled={!myTurn || game.phase !== 'main' || !canDecode(me, inspect)}
                    title={`Spend ${inspect.def.decode.cost} Proof: ${inspect.def.text}`}
                    onClick={() => {
                      apply({ type: 'decode', uid: inspect.uid })
                      setInspect(null)
                    }}
                  >
                    Decode ⟐{inspect.def.decode.cost}
                  </button>
                )}
                {me.hand.some((c) => c.uid === inspect.uid) && (
                  <button
                    className="primary-btn"
                    disabled={
                      !myTurn ||
                      game.phase !== 'main' ||
                      (inspect.def.type === 'Field'
                        ? me.fieldsPlayed >= 1
                        : !canAfford(me, inspect.def.cost) || !orderReady(me, inspect.def) || !faceReady(me, inspect.def))
                    }
                    onClick={() => {
                      playCard(inspect.uid)
                      setInspect(null)
                    }}
                  >
                    Play
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="sr-only" role="status" aria-live="polite">
        {game.log.length > 0 ? game.log[game.log.length - 1].text : ''}
      </div>

      <FxStage
        items={present.items}
        sparks={present.sparks}
        impact={present.impact}
        banner={present.banner}
      />

      {coachOn && !showMulligan && <Coach game={game} onDone={() => setCoachOn(false)} />}

      {config.hotseat && !revealed && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 420, textAlign: 'center' }}>
            <div className="eyebrow">Hot-seat</div>
            <h2 style={{ margin: '10px 0 6px' }}>Pass to {game.players[game.active].name}</h2>
            <p style={{ color: 'var(--ink-dim)', fontSize: 13, lineHeight: 1.6 }}>
              Their hand is hidden until you confirm. No peeking — the multiverse is watching.
            </p>
            <div className="modal-actions" style={{ justifyContent: 'center' }}>
              <button className="primary-btn" onClick={() => setRevealFor(game.active)}>
                I am {game.players[game.active].name}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ───────────────────────────── sub-components ─────────────────────────────

function PlayerStrip({
  player,
  isActive,
  opponent,
  deckName,
  resources,
  res,
  onLadder,
}: {
  player: PlayerState
  isActive: boolean
  opponent?: boolean
  deckName?: string
  resources?: boolean
  res?: Record<Field, number>
  onLadder?: () => void
}) {
  const pct = Math.max(0, Math.min(100, (player.coherence / player.maxCoherence) * 100))
  const tone = pct > 50 ? '' : pct > 25 ? 'mid' : 'low'

  return (
    <div className={`strip ${isActive ? 'active-side' : ''}`}>
      <div className="strip-left">
        <span className={`avatar ${opponent ? 'them' : 'you'}`}>{opponent ? '✕' : '◇'}</span>
        <div className="who">
          <div className="player-name">
            {player.name}
            {isActive && <span className="active-tag">active</span>}
          </div>
          <div className="player-meta">
            {deckName ?? '—'} · deck {player.deck.length}
          </div>
        </div>
      </div>

      <div className="coherence">
        <div className="coh-bar">
          <div className={`coh-fill ${tone}`} style={{ width: `${pct}%` }} />
          <div className="coh-ticks">
            {Array.from({ length: player.maxCoherence }).map((_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
        <div className="coh-num" style={{ color: pct > 50 ? '#7bffc4' : pct > 25 ? '#ffc857' : '#ff6b7d' }}>
          {player.coherence}
          <small>/{player.maxCoherence}</small>
        </div>
      </div>

      <div className="piles">
        <div className="pile">
          <span className="v">{player.hand.length}</span>
          <span className="k">hand</span>
        </div>
        <div className="pile">
          <span className="v">{player.graveyard.length}</span>
          <span className="k">gy</span>
        </div>
      </div>

      <button
        className={`ladder ${player.infinite >= 5 ? 'full' : ''}`}
        onClick={onLadder}
        title="Ascension ladder"
        aria-label={`Ascension ladder: ${player.infinite} of 5`}
      >
        <span className="ladder-pips">
          {Array.from({ length: 5 }).map((_, i) => (
            <i key={i} className={i < player.infinite ? 'on' : ''} />
          ))}
        </span>
        <span className="ladder-count mono">{player.infinite}/5 ∞</span>
      </button>

      {(player.area ?? 0) > 0 && (
        <span className="break-badge area" title="Area banked by spin-network nodes">
          ◈ {player.area}
        </span>
      )}

      {(player.scale ?? 0) > 0 && (
        <span
          className={`break-badge scale ${player.scale >= 4 ? 'critical' : ''}`}
          title="Scale rungs: +1/+1 per rung for Scaling cards; at 4 the tower topples at your upkeep."
        >
          ↗ {player.scale}/4
        </span>
      )}

      {(player.vacua ?? 0) > 0 && (
        <span
          className={`break-badge vacua ${player.vacua >= 3 ? 'critical' : ''}`}
          title="Branches taken. At 3 the landscape collapses at your upkeep."
        >
          ⌥ {player.vacua}/3
        </span>
      )}

      {(player.break ?? 0) > 0 && (
        <span
          className={`break-badge ${player.break >= 3 ? 'critical' : ''}`}
          title="Unpartnered arrivals. At 3 you lose 2 Coherence at upkeep."
        >
          ⚠ {player.break}/3
        </span>
      )}

      {(player.syndromes ?? 0) > 0 && (
        <span
          className={`break-badge syndrome ${(player.syndromes ?? 0) >= 4 ? 'critical' : ''}`}
          title="Measured errors. At 3 the code corrects for 3 Coherence and a card; at 5 it cascades."
        >
          ⌗ {player.syndromes}/5
        </span>
      )}

      {resources && res && (
        <div className="res">
          {FIELDS.map((f) => (
            <span
              key={f}
              className={`res-pip ${res[f] === 0 ? 'empty' : ''}`}
              style={{ color: FIELD_META[f].color }}
              title={`${f}: ${res[f]} untapped`}
            >
              {FIELD_META[f].symbol}
              {res[f]}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function FieldZone({
  label,
  cards,
  state,
  canSelect,
  selected,
  onSelect,
  onHover,
  onInspect,
  enemy,
  compact,
}: {
  label: string
  cards: CardInstance[]
  state: GameState
  canSelect: boolean
  selected: string[]
  onSelect?: (uid: string) => void
  onHover: (card: CardDef | null) => void
  onInspect?: (inst: CardInstance) => void
  enemy?: boolean
  compact?: boolean
}) {
  return (
    <div className={`zone ${enemy ? 'enemy' : ''} ${cards.length === 0 ? 'empty' : ''}`}>
      <span className="zone-label">{label}</span>
      <div className="zone-cards">
        {cards.length === 0 && <span className="zone-empty">empty field</span>}
        {cards.map((inst) => {
          const s = statsOf(state, inst)
          const selectable =
            canSelect &&
            inst.def.type === 'Anomaly' &&
            !inst.tapped &&
            !inst.sick &&
            !inst.frozen &&
            !inst.def.keywords?.includes('Defender')
          return (
            <CardFace
              key={inst.uid}
              card={inst.def}
              instance={inst}
              size={compact ? 'sm' : 'md'}
              power={s.power}
              toughness={Math.max(0, s.toughness - inst.damage)}
              selected={selected.includes(inst.uid)}
              onClick={
                selectable
                  ? () => onSelect?.(inst.uid)
                  : !enemy && onInspect
                    ? () => onInspect(inst)
                    : undefined
              }
              onHover={(c) => onHover(c)}
              onLeave={() => onHover(null)}
            />
          )
        })}
      </div>
    </div>
  )
}

function ResultScreen({
  game,
  stats,
  onRematch,
  onReplay,
  replayMode,
  onExit,
  run,
  daily,
  onNextRun,
}: {
  game: GameState
  stats: Stats
  onRematch: () => void
  onReplay?: () => void
  replayMode?: boolean
  onExit: () => void
  run?: { step: number; total: number }
  daily?: { date: string }
  onNextRun?: () => void
}) {
  const win = game.winner === 0
  useEffect(() => {
    playSfx(win ? 'win' : 'lose')
  }, [win])
  const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)]
  const reason =
    game.winType === 'ascension'
      ? `${win ? 'You' : game.players[1].name} triggered five Infinite effects. Ascension.`
      : game.winType === 'deck'
        ? 'A deck ran dry. Coherence was never the point.'
        : `${win ? game.players[1].name : 'You'} decohered.`
  const view = run ? runResultView(run, win, reason) : null

  return (
    <div className="result">
      <div className={`result-card ${win ? 'win' : 'lose'}`}>
        <div className="result-glyph">{win ? '∞' : 'd²'}</div>
        <h1 className="result-title">
          {view ? view.title : win ? 'Ascended' : 'Decohered'}
        </h1>
        <p className="result-sub">{view ? view.subtitle : reason}</p>

        {daily && (
          <div className="result-daily">
            Daily {daily.date} · {win ? 'cleared' : 'missed'}
            {stats.daily && stats.daily.date === daily.date ? ` · streak ${stats.daily.streak}` : ''}
          </div>
        )}

        {run && (
          <div className="run-strip">
            <span>
              Duel {run.step} of {run.total}
            </span>
            <span className="run-dots" aria-hidden="true">
              {Array.from({ length: run.total }, (_, i) => (
                <i key={i} className={i < (view?.cleared ?? 0) ? 'on' : ''} />
              ))}
            </span>
            <span className="run-strip-note">{view?.note}</span>
          </div>
        )}

        <div className="result-stats">
          <div>
            <b>{game.turn}</b>
            <span>turns</span>
          </div>
          <div>
            <b>{game.players[0].coherence}</b>
            <span>your coherence</span>
          </div>
          <div>
            <b>{game.players[0].infinite}/5</b>
            <span>infinities</span>
          </div>
        </div>

        <div className="result-actions">
          {run ? (
            <button
              className="primary-btn"
              onClick={view?.action === 'next' ? onNextRun : onExit}
            >
              {view?.primaryLabel}
            </button>
          ) : (
            <button className="primary-btn" onClick={onRematch}>
              {replayMode ? 'Watch again' : 'Run it again'}
            </button>
          )}
          {onReplay && (
            <button className="ghost-btn" onClick={onReplay}>
              ▷ Watch replay
            </button>
          )}
          {!run && (
            <button className="ghost-btn" onClick={onExit}>
              Main menu
            </button>
          )}
        </div>

        <div className="result-quote">{quote}</div>
        <div style={{ marginTop: 14, fontSize: 10, letterSpacing: '0.16em', color: 'var(--ink-mute)', textTransform: 'uppercase' }}>
          {stats.games} {stats.games === 1 ? 'game' : 'games'} · {stats.wins}{' '}
          {stats.wins === 1 ? 'win' : 'wins'} · best ascension {stats.bestAscension}/5
          {stats.bestRun > 0 ? ` · best run ${stats.bestRun}/3` : ''}
        </div>
      </div>
    </div>
  )
}

