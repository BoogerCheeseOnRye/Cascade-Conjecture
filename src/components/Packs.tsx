import { useMemo, useState } from 'react'
import CardFace from './CardFace'
import { SET_META } from '../art/ConjectureArt'
import {
  CHALK_PER_WIN,
  DUST,
  ODDS,
  PACK_COST,
  PITY,
  loadCollection,
  openPack,
  ownedCount,
  packSets,
  saveCollection,
  type Collection,
  type PackStyle,
} from '../lib/collection'
import type { CardDef } from '../types'

/**
 * Pack screen: buy, open, see what you got.
 *
 * The reveal is deliberately not a slot machine. You get five cards, laid out,
 * with the Mythic marked and the duplicates priced — you can read what you
 * paid for without waiting for an animation to finish.
 */
export default function Packs({ onBack }: { onBack: () => void }) {
  const [coll, setColl] = useState<Collection>(() => loadCollection())
  const [style, setStyle] = useState<PackStyle>('standard')
  const [set, setSet] = useState<string>(() => packSets()[0]?.id ?? '')
  const [reveal, setReveal] = useState<CardDef[] | null>(null)
  const [note, setNote] = useState('')
  const sets = useMemo(() => packSets(), [])

  const buy = () => {
    if (coll.chalk < PACK_COST) {
      setNote('Not enough Chalk — win a duel to earn more.')
      return
    }
    const { next, result } = openPack(coll, { style, set })
    saveCollection(next)
    setColl(next)
    setReveal(result.cards)
    setNote(
      [
        result.newCards ? `${result.newCards} new` : 'no new cards',
        result.mythic ? 'MYTHIC' : '',
        result.cards.some((c) => next.owned[c.id] > 1) ? 'duplicates paid in Chalk' : '',
      ]
        .filter(Boolean)
        .join(' · '),
    )
  }

  const packsNote =
    style === 'standard'
      ? 'Any card in the game, weighted by rarity.'
      : `Only cards from ${SET_META[set]?.label ?? set}.`

  return (
    <div className="packs">
      <div className="packs-head">
        <button className="ghost-btn" onClick={onBack}>
          ← Menu
        </button>
        <div className="packs-title">PACKS</div>
        <div className="packs-chalk" title="Earned by winning duels">
          ⟡ <b>{coll.chalk}</b> Chalk
        </div>
      </div>

      <div className="packs-body">
        <div className="packs-buy">
          <div className="packs-row">
            <button
              className={`pack-chip${style === 'standard' ? ' on' : ''}`}
              onClick={() => setStyle('standard')}
            >
              Standard
            </button>
            <button
              className={`pack-chip${style === 'set' ? ' on' : ''}`}
              onClick={() => setStyle('set')}
            >
              By set
            </button>
          </div>

          {style === 'set' && (
            <select className="pack-select" value={set} onChange={(e) => setSet(e.target.value)}>
              {sets.map((s) => (
                <option key={s.id} value={s.id}>
                  {SET_META[s.id]?.label ?? s.id} · {s.size} cards{s.mythic ? ' · has a Mythic' : ''}
                </option>
              ))}
            </select>
          )}

          <p className="packs-line">{packsNote}</p>
          <button className="packs-open" onClick={buy} disabled={coll.chalk < PACK_COST}>
            Open a pack · {PACK_COST} Chalk
          </button>
          <p className="packs-line muted">
            {CHALK_PER_WIN} Chalk a win. Pity: a Mythic is guaranteed within {PITY} packs. Owned{' '}
            {ownedCount(coll)} cards.
          </p>
        </div>

        <div className="packs-reveal">
          {reveal ? (
            <div className="reveal-row">
              {reveal.map((card, i) => (
                <div
                  key={`${card.id}-${i}`}
                  className="reveal-item"
                  style={{ animationDelay: `${i * 90}ms` }}
                >
                  <CardFace card={card} size="lg" />
                  {coll.owned[card.id] > 1 && (
                    <span className="reveal-dupe">+{DUST[card.rarity]}⟡</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="packs-empty">
              <div className="packs-empty-glyph" aria-hidden="true">
                ⟡
              </div>
              <p>Five cards: one Rare or better, one Uncommon or better, three of anything.</p>
            </div>
          )}
          {note && <p className="packs-note">{note}</p>}
        </div>

        <div className="packs-odds">
          <div className="eyebrow">Published odds</div>
          <table>
            <thead>
              <tr>
                <th>Slot</th>
                <th>Common</th>
                <th>Uncommon</th>
                <th>Rare</th>
                <th>Mythic</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Any ×3</td>
                <td>{ODDS.any.Common}%</td>
                <td>{ODDS.any.Uncommon}%</td>
                <td>{ODDS.any.Rare}%</td>
                <td>{ODDS.any.Mythic}%</td>
              </tr>
              <tr>
                <td>Uncommon+</td>
                <td>—</td>
                <td>{ODDS.uncommonPlus.Uncommon}%</td>
                <td>{ODDS.uncommonPlus.Rare}%</td>
                <td>{ODDS.uncommonPlus.Mythic}%</td>
              </tr>
              <tr>
                <td>Rare+</td>
                <td>—</td>
                <td>—</td>
                <td>{ODDS.rarePlus.Rare}%</td>
                <td>{ODDS.rarePlus.Mythic}%</td>
              </tr>
            </tbody>
          </table>
          <p className="packs-line muted">
            Duplicates convert to Chalk: {DUST.Common} / {DUST.Uncommon} / {DUST.Rare} /{' '}
            {DUST.Mythic}.
          </p>
        </div>
      </div>
    </div>
  )
}
