import { useMemo } from 'react'
import CardFace from './CardFace'
import { CARDS, FIELD_META, FIELDS } from '../data/cards'
import type { CardDef } from '../types'

/**
 * Card gallery: the reference sheet for the printed card template.
 *
 * It exists to answer one question at a glance — "what does a card look like at
 * each rarity, size and type?" — so the frame, the mana gems, the art window,
 * the rules box and the collector footer can be judged against a physical card
 * instead of against the rest of the UI.
 */
const RARITIES: CardDef['rarity'][] = ['Common', 'Uncommon', 'Rare', 'Mythic']

const RARITY_NOTE: Record<CardDef['rarity'], string> = {
  Common: 'Plain steel bezel, no gem glow. The baseline frame.',
  Uncommon: 'Brighter steel and a paler stone — reads as a step up at arm’s length.',
  Rare: 'Gilt frame, gold filigree hairline, warm stone. Foil sheen from this tier.',
  Mythic: 'Copper-bronze frame, lit inner edge, emissive stone and the full holo stack.',
}

function GalleryGroup({
  title,
  note,
  children,
}: {
  title: string
  note?: string
  children: React.ReactNode
}) {
  return (
    <section className="gallery-group">
      <header className="gallery-head">
        <h2>{title}</h2>
        {note ? <p>{note}</p> : null}
      </header>
      <div className="gallery-row">{children}</div>
    </section>
  )
}

function Labelled({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  return (
    <figure className="gallery-item">
      {children}
      <figcaption>
        <b>{label}</b>
        {note ? <span>{note}</span> : null}
      </figcaption>
    </figure>
  )
}

export default function CardShowcase({ onBack }: { onBack: () => void }) {
  // One representative card per bucket. Picked from the real set so the gallery
  // cannot drift from what actually ships.
  const byRarity = useMemo(() => {
    const out = {} as Record<CardDef['rarity'], CardDef>
    for (const r of RARITIES) {
      out[r] = CARDS.find((c) => c.rarity === r && c.type === 'Anomaly') ?? CARDS.find((c) => c.rarity === r)!
    }
    return out
  }, [])

  const byType = useMemo(() => {
    const types: CardDef['type'][] = ['Anomaly', 'Equation', 'Theorem', 'LabTech', 'Field']
    return types.map((t) => ({ type: t, card: CARDS.find((c) => c.type === t && c.rarity !== 'Common') ?? CARDS.find((c) => c.type === t)! }))
  }, [])

  const byField = useMemo(
    () => FIELDS.map((f) => ({ field: f, card: CARDS.find((c) => c.field === f && c.type === 'Anomaly')! })),
    [],
  )

  return (
    <div className="screen showcase">
      <div className="gallery-top">
        <button className="back-btn" onClick={onBack}>
          ← Menu
        </button>
        <div>
          <div className="gallery-eyebrow">Card template</div>
          <h1 className="gallery-title">Rarities &amp; finishes</h1>
        </div>
        <div className="gallery-count">{CARDS.length} cards in print</div>
      </div>

      <div className="gallery-body">
        <GalleryGroup title="The rarity ladder" note="Same card slot, four frame treatments. Rarity is cosmetic: it changes the frame, the stone and the foil budget, never the rules.">
          {RARITIES.map((r) => (
            <Labelled key={r} label={r} note={RARITY_NOTE[r]}>
              <CardFace card={byRarity[r]} size="xl" />
            </Labelled>
          ))}
        </GalleryGroup>

        <GalleryGroup title="Sizes" note="The same Mythic at the four sizes the game uses: hand at md, board at lg, detail and gallery at xl. Foil is budgeted by size so a hand of seven stays cheap.">
          <Labelled label="sm — 84px" note="Codex thumbnails, deck lists. No foil.">
            <CardFace card={byRarity.Mythic} size="sm" />
          </Labelled>
          <Labelled label="md — 112px" note="In hand. Foil capped at tier 1.">
            <CardFace card={byRarity.Mythic} size="md" />
          </Labelled>
          <Labelled label="lg — 168px" note="On the board. Full text.">
            <CardFace card={byRarity.Mythic} size="lg" />
          </Labelled>
          <Labelled label="xl — 208px" note="Detail view, gallery. Full foil.">
            <CardFace card={byRarity.Mythic} size="xl" />
          </Labelled>
        </GalleryGroup>

        <GalleryGroup title="Card types" note="The type band carries the field symbol and the set sigil; Equations and Theorems print it in a violet ink.">
          {byType.map(({ type, card }) => (
            <Labelled key={type} label={type === 'LabTech' ? 'Lab Tech' : type} note={card.name}>
              <CardFace card={card} size="xl" />
            </Labelled>
          ))}
        </GalleryGroup>

        <GalleryGroup title="The five fields" note="The bezel, name plate and mana gems are tinted by field, so the colour of a card is legible from across a table.">
          {byField.map(({ field, card }) => (
            <Labelled key={field} label={field} note={`${FIELD_META[field].symbol} ${card.name}`}>
              <CardFace card={card} size="xl" />
            </Labelled>
          ))}
        </GalleryGroup>

        <GalleryGroup title="In play" note="States the board draws on top of the frame: playable, selected, tapped, damaged, buffed, frozen and dimmed.">
          <Labelled label="Playable" note="Pulsing field-coloured rim.">
            <CardFace card={byRarity.Rare} size="lg" playable />
          </Labelled>
          <Labelled label="Selected" note="White ring, lifted.">
            <CardFace card={byRarity.Rare} size="lg" selected />
          </Labelled>
          <Labelled label="Tapped" note="Rotated and dimmed.">
            <CardFace card={byRarity.Rare} size="lg" />
          </Labelled>
          <Labelled label="Dimmed" note="Not enough mana.">
            <CardFace card={byRarity.Rare} size="lg" dim />
          </Labelled>
        </GalleryGroup>
      </div>
    </div>
  )
}
