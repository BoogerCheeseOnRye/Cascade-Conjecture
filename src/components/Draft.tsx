import { useMemo, useState } from 'react'
import { CARD_BY_ID, FIELD_META, FIELDS } from '../data/cards'
import {
  DRAFT_PICKS,
  aiDraftPick,
  buildDraftDeck,
  draftPool,
  makeOffer,
  mulberry32,
  packOf,
  seedFor,
} from '../engine/draft'
import { playSfx } from '../lib/audio'
import type { CardDef, Field, GameConfig } from '../types'
import CardFace from './CardFace'

export default function Draft({
  onStart,
  onBack,
}: {
  onStart: (config: GameConfig) => void
  onBack: () => void
}) {
  const [step, setStep] = useState<'colors' | 'draft' | 'ready'>('colors')
  const [primary, setPrimary] = useState<Field>('Quantum')
  const [splash, setSplash] = useState<Field>('Planck')
  const [picks, setPicks] = useState<CardDef[]>([])
  const [aiPicks, setAiPicks] = useState<CardDef[]>([])
  const [index, setIndex] = useState(0)

  const pool = useMemo(() => draftPool(primary, splash), [primary, splash])
  const taken = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const c of [...picks, ...aiPicks]) counts[c.id] = (counts[c.id] ?? 0) + 1
    return counts
  }, [picks, aiPicks])

  const offer = useMemo(() => {
    if (step !== 'draft') return []
    return makeOffer(pool, taken, primary, splash, mulberry32(seedFor(primary, splash, index)))
  }, [step, pool, taken, primary, splash, index])

  const playerDeck = useMemo(
    () => buildDraftDeck(picks, primary, splash),
    [picks, primary, splash],
  )
  const aiDeck = useMemo(() => buildDraftDeck(aiPicks, primary, splash), [aiPicks, primary, splash])

  const begin = () => {
    playSfx('ui')
    setPicks([])
    setAiPicks([])
    setIndex(0)
    setStep('draft')
  }

  const take = (card: CardDef) => {
    if (step !== 'draft') return
    playSfx('card')
    const rest = offer.filter((c) => c.id !== card.id)
    const ai = aiDraftPick(rest)
    setPicks((prev) => [...prev, card])
    if (ai) setAiPicks((prev) => [...prev, ai])
    if (index + 1 >= DRAFT_PICKS) setStep('ready')
    else setIndex((i) => i + 1)
  }

  const finish = () => {
    playSfx('ui')
    onStart({
      deckId: 'draft',
      aiDeckId: 'draft',
      hotseat: false,
      tutorial: false,
      draft: true,
      playerCards: playerDeck,
      aiCards: aiDeck,
    })
  }

  const reset = () => {
    setStep('colors')
    setPicks([])
    setAiPicks([])
    setIndex(0)
  }

  const primaryMeta = FIELD_META[primary]
  const splashMeta = FIELD_META[splash]

  if (step === 'colors') {
    return (
      <div className="draft">
        <div className="draft-head">
          <button className="back-btn" onClick={onBack}>
            ← Menu
          </button>
          <div>
            <div className="eyebrow">Draft</div>
            <h1 className="draft-title">Choose two disciplines</h1>
          </div>
          <div className="draft-count">{DRAFT_PICKS} picks · 20-card deck</div>
        </div>

        <div className="draft-colors">
          <div>
            <div className="eyebrow">Primary field</div>
            <div className="color-grid">
              {FIELDS.map((f) => (
                <button
                  key={f}
                  className={`color-option ${primary === f ? 'active' : ''}`}
                  style={{ ['--card-color' as string]: FIELD_META[f].color }}
                  onClick={() => {
                    playSfx('ui')
                    setPrimary(f)
                    if (splash === f) setSplash(FIELDS.find((x) => x !== f) as Field)
                  }}
                >
                  <span className="color-sym">{FIELD_META[f].symbol}</span>
                  <span>
                    <b>{f}</b>
                    <span className="color-what">{FIELD_META[f].identity}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="eyebrow">Splash field</div>
            <div className="color-grid">
              {FIELDS.filter((f) => f !== primary).map((f) => (
                <button
                  key={f}
                  className={`color-option ${splash === f ? 'active' : ''}`}
                  style={{ ['--card-color' as string]: FIELD_META[f].color }}
                  onClick={() => {
                    playSfx('ui')
                    setSplash(f)
                  }}
                >
                  <span className="color-sym">{FIELD_META[f].symbol}</span>
                  <span>
                    <b>{f}</b>
                    <span className="color-what">{FIELD_META[f].identity}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="draft-foot">
          <p className="draft-note">
            Packs only contain cards castable with <b style={{ color: primaryMeta.color }}>{primary}</b>{' '}
            and <b style={{ color: splashMeta.color }}>{splash}</b>. You take one; the Machine takes the
            best of the rest. Your deck finishes with 4 basic {primary} Fields and 3 basic {splash}{' '}
            Fields.
          </p>
          <button className="primary-btn" onClick={begin}>
            Open pack one
          </button>
        </div>
      </div>
    )
  }

  if (step === 'ready') {
    const counts = playerDeck.reduce<Record<string, number>>((acc, id) => {
      acc[id] = (acc[id] ?? 0) + 1
      return acc
    }, {})
    const entries = Object.entries(counts).sort((a, b) => {
      const ca = CARD_BY_ID[a[0]]
      const cb = CARD_BY_ID[b[0]]
      return ca.type.localeCompare(cb.type) || ca.name.localeCompare(cb.name)
    })
    return (
      <div className="draft">
        <div className="draft-head">
          <button className="back-btn" onClick={onBack}>
            ← Menu
          </button>
          <div>
            <div className="eyebrow">Draft complete</div>
            <h1 className="draft-title">Your twenty</h1>
          </div>
          <div className="draft-count">
            {primary} / {splash}
          </div>
        </div>

        <div className="draft-ready">
          <div className="draft-decklist">
            {entries.map(([id, n]) => {
              const card = CARD_BY_ID[id]
              return (
                <div className="deckline" key={id}>
                  <span className="deckline-n" style={{ color: FIELD_META[card.field].color }}>
                    ×{n}
                  </span>
                  <span className="deckline-name">{card.name}</span>
                  <span className="deckline-type">{card.type}</span>
                </div>
              )
            })}
          </div>

          <aside className="draft-side">
            <div className="panel">
              <div className="eyebrow">Matchup</div>
              <p className="draft-note" style={{ marginTop: 8 }}>
                The Machine drafted {aiPicks.length} cards from the same packs, with the same basic
                Fields. Neither deck has been played before.
              </p>
            </div>
            <button className="primary-btn" onClick={finish}>
              Duel the Machine
            </button>
            <button className="ghost-btn" onClick={reset}>
              Draft again
            </button>
          </aside>
        </div>
      </div>
    )
  }

  const { pack, pickInPack, packSize } = packOf(index)

  return (
    <div className="draft">
      <div className="draft-head">
        <button className="back-btn" onClick={onBack}>
          ← Menu
        </button>
        <div>
          <div className="eyebrow">Pack {pack} of 3</div>
          <h1 className="draft-title">
            Pick {pickInPack}
            <span className="draft-of"> / {packSize}</span>
          </h1>
        </div>
        <div className="draft-count">
          {picks.length} / {DRAFT_PICKS} drafted
        </div>
      </div>

      <div className="draft-body">
        <div className="draft-offers">
          {offer.map((card) => (
            <button key={card.id} className="draft-pick" onClick={() => take(card)}>
              <CardFace card={card} size="xl" />
              <span className="draft-take">Take</span>
            </button>
          ))}
        </div>

        <aside className="draft-side">
          <div className="panel">
            <div className="eyebrow">Your colours</div>
            <div className="draft-colour-row">
              <span className="color-chip" style={{ ['--card-color' as string]: primaryMeta.color }}>
                {primaryMeta.symbol} {primary}
              </span>
              <span className="color-chip" style={{ ['--card-color' as string]: splashMeta.color }}>
                {splashMeta.symbol} {splash}
              </span>
            </div>
            <div className="draft-progress">
              {Array.from({ length: DRAFT_PICKS }).map((_, i) => (
                <i key={i} className={i < picks.length ? 'on' : ''} />
              ))}
            </div>
          </div>

          <div className="panel draft-picks-panel">
            <div className="eyebrow">Drafted</div>
            <div className="draft-picks">
              {picks.length === 0 && <span className="zone-empty">nothing yet</span>}
              {picks.map((card, i) => (
                <CardFace key={`${card.id}-${i}`} card={card} size="sm" />
              ))}
            </div>
          </div>
        </aside>
      </div>

      <div className="draft-bar">
        <span>
          The Machine has taken {aiPicks.length} card{aiPicks.length === 1 ? '' : 's'}.
        </span>
        <span className="mono">{DRAFT_PICKS - picks.length} picks left</span>
      </div>
    </div>
  )
}
