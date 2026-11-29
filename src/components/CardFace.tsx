import { memo } from 'react'
import ConjectureArt, { SET_META } from '../art/ConjectureArt'
import CardShine from './CardShine'
import { FIELD_META, RARITY_COLOR } from '../data/cards'
import type { CardDef, CardInstance, Cost } from '../types'

type Size = 'sm' | 'md' | 'lg' | 'xl'

const SIZE_CLASS: Record<Size, string> = {
  sm: 'card sm',
  md: 'card md',
  lg: 'card',
  xl: 'card lg',
}

/** A stable collector number, the way a printed set does it: derived from the
 *  card id, so the same card always shows the same number in the codex, the
 *  gallery and a screenshot. */
function collectorNo(id: string): string {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973
  return String(1 + (h % 299)).padStart(3, '0')
}

function costPips(cost: Cost) {
  const out: { key: string; sym: string; color: string }[] = []
  for (const [field, amount] of Object.entries(cost)) {
    if (!amount) continue
    if (field === 'Any') {
      for (let i = 0; i < amount; i++) out.push({ key: `any${i}`, sym: '?', color: '#9aa4bd' })
      continue
    }
    const meta = FIELD_META[field as keyof typeof FIELD_META]
    for (let i = 0; i < amount; i++) {
      out.push({ key: `${field}${i}`, sym: meta?.symbol ?? field[0], color: meta?.color ?? '#9aa4bd' })
    }
  }
  return out
}

function CardFaceImpl({
  card,
  size = 'lg',
  instance,
  power,
  toughness,
  selected,
  playable,
  dim,
  onClick,
  onHover,
  onLeave,
  count,
  className = '',
  title,
  rasterArt,
}: {
  card: CardDef
  size?: Size
  instance?: CardInstance
  power?: number
  toughness?: number
  selected?: boolean
  playable?: boolean
  dim?: boolean
  onClick?: () => void
  onHover?: (card: CardDef) => void
  onLeave?: () => void
  count?: number
  className?: string
  title?: string
  rasterArt?: boolean
}) {
  const meta = FIELD_META[card.field]
  const pips = costPips(card.cost)
  const buffed = (instance?.buffPower ?? 0) > 0 || (instance?.buffToughness ?? 0) > 0
  const hurt = (instance?.damage ?? 0) > 0
  const displayPower = power ?? (card.power ?? 0) + (instance?.buffPower ?? 0)
  const displayToughness =
    toughness ??
    Math.max(0, (card.toughness ?? 0) + (instance?.buffToughness ?? 0) - (instance?.damage ?? 0))

  return (
    <div
      className={[
        SIZE_CLASS[size],
        `type-${card.type.toLowerCase()}`,
        `rarity-${card.rarity.toLowerCase()}`,
        playable ? 'playable' : '',
        dim ? 'not-playable' : '',
        selected ? 'selected' : '',
        instance?.tapped ? 'is-tapped' : '',
        instance?.sick && card.type === 'Anomaly' ? 'is-sick' : '',
        instance?.frozen ? 'is-frozen' : '',
        onClick ? 'selectable' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ ['--card-color' as string]: meta.color }}
      data-rarity={card.rarity}
      onClick={onClick}
      onMouseEnter={onHover ? () => onHover(card) : undefined}
      onMouseLeave={onLeave}
      title={title ?? card.name}
      role={onClick ? 'button' : undefined}
      aria-pressed={onClick && selected !== undefined ? selected : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          onClick()
        }
      }}
    >
      <div className="card-frame">
      <div className="card-top">
        <span className="card-name">{card.name}</span>
        <span className="card-cost">
          {pips.map((p) => (
            <span key={p.key} className="cost-pip" style={{ ['--pip' as string]: p.color }}>
              {p.sym}
            </span>
          ))}
        </span>
      </div>

      <div className="card-art">
        <ConjectureArt
          viz={card.math.viz}
          seed={card.id}
          color={meta.color}
          cascade={card.cascade}
          compact={size === 'sm'}
          raster={rasterArt}
        />
        <CardShine card={card} size={size} />
        <div className="card-art-fade" />
        {count && count > 1 ? <span className="count-badge">×{count}</span> : null}
        {instance && instance.proof > 0 ? (
          <span className="proof-badge" title={`${instance.proof} Proof — fuel for Decode`}>
            ⟐{instance.proof}
          </span>
        ) : null}
      </div>

      {size !== 'sm' && (
        <div className="card-type">
          <span>
            {meta.symbol} {card.type === 'LabTech' ? 'Lab Tech' : card.type}
          </span>
          <span className="card-type-set">
            {SET_META[card.cascade]?.sigil ?? '◇'} {SET_META[card.cascade]?.label ?? card.cascade}
            {/* The collector number is printed where a set prints it: in the
                type line, not tucked under the footer where the keyword row
                and the power plaque already live. */}
            <b className="card-collector">{collectorNo(card.id)}</b>
          </span>
        </div>
      )}

      {size !== 'sm' && size !== 'md' && <div className="card-text">{card.text}</div>}

      <div className="card-bottom">
        <span className="kw-row">
          {card.keywords?.slice(0, 2).map((k) => (
            <span key={k} className="kw" style={{ color: meta.color }}>
              {k}
            </span>
          ))}
          {card.infinite ? (
            <span className="kw" style={{ color: '#ffc857' }}>
              ∞
            </span>
          ) : null}
          {card.order ? (
            <span className="kw" style={{ color: meta.color }}>
              ORD {card.order}
            </span>
          ) : null}
          {card.chain ? (
            <span className="kw" style={{ color: meta.color }}>
              CHAIN {card.chain}
            </span>
          ) : null}
          {card.climb ? (
            <span className="kw" style={{ color: meta.color }}>
              CLIMB {card.climb}
            </span>
          ) : null}
          {card.scaled ? (
            <span className="kw" style={{ color: meta.color }}>
              SCALING
            </span>
          ) : null}
          {card.span ? (
            <span className="kw" style={{ color: meta.color }}>
              SPAN {card.span}
            </span>
          ) : null}
          {card.line ? (
            <span className="kw" style={{ color: meta.color }}>
              LINE
            </span>
          ) : null}
          {card.equal ? (
            <span className="kw" style={{ color: meta.color }}>
              EQ {card.equal}
            </span>
          ) : null}
          {card.vertex ? (
            <span className="kw" style={{ color: meta.color }}>
              VX {card.vertex}
            </span>
          ) : null}
          {card.faceCost ? (
            <span className="kw" style={{ color: meta.color }}>
              FACE {card.faceCost}
            </span>
          ) : null}
          {card.fluct ? (
            <span className="kw" style={{ color: meta.color }}>
              FLUX {card.fluct}
            </span>
          ) : null}
          {card.steady ? (
            <span className="kw" style={{ color: meta.color }}>
              STEADY
            </span>
          ) : null}
          {card.grow ? (
            <span className="kw" style={{ color: meta.color }}>
              GROW {card.grow}
            </span>
          ) : null}
          {card.breakCost ? (
            <span className="kw" style={{ color: '#f87171' }}>
              BREAK {card.breakCost}
            </span>
          ) : null}
          {card.repair ? (
            <span className="kw" style={{ color: meta.color }}>
              REPAIR {card.repair}
            </span>
          ) : null}
          {card.decay ? (
            <span className="kw" style={{ color: meta.color }}>
              DECAY {card.decay}
            </span>
          ) : null}
          {card.vacuaGain ? (
            <span className="kw" style={{ color: '#f0abfc' }}>
              VACUA {card.vacuaGain}
            </span>
          ) : null}
          {card.contract ? (
            <span className="kw" style={{ color: meta.color }}>
              CONT {card.contract}
            </span>
          ) : null}
          {card.syndrome ? (
            <span className="kw" style={{ color: '#fca5a5' }}>
              SYN {card.syndrome}
            </span>
          ) : null}
          {card.stabilize ? (
            <span className="kw" style={{ color: meta.color }}>
              STAB {card.stabilize}
            </span>
          ) : null}
          {card.zoom ? (
            <span className="kw" style={{ color: meta.color }}>
              ZOOM {card.zoom}
            </span>
          ) : null}
          {card.flow ? (
            <span className="kw" style={{ color: meta.color }}>
              FLOW {card.flow}
            </span>
          ) : null}
          {card.holonomy ? (
            <span className="kw" style={{ color: meta.color }}>
              HOLO {card.holonomy}
            </span>
          ) : null}
          {card.prove ? (
            <span className="kw" style={{ color: meta.color }}>
              PROVE {card.prove}
            </span>
          ) : null}
          {card.cone ? (
            <span className="kw" style={{ color: meta.color }}>
              CONE {card.cone}
            </span>
          ) : null}
          {card.breach ? (
            <span className="kw" style={{ color: meta.color }}>
              BREACH {card.breach}
            </span>
          ) : null}
          {card.info ? (
            <span className="kw" style={{ color: meta.color }}>
              INFO {card.info}
            </span>
          ) : null}
          {card.redundant ? (
            <span className="kw" style={{ color: meta.color }}>
              REDUN {card.redundant}
            </span>
          ) : null}
          {card.encode ? (
            <span className="kw" style={{ color: '#67e8f9' }}>
              ENC
            </span>
          ) : null}
          {card.decode ? (
            <span className="kw" style={{ color: '#67e8f9' }}>
              DEC {card.decode.cost}
            </span>
          ) : null}
          {card.backlash || card.infinite?.backlash ? (
            <span className="kw" style={{ color: '#c084fc' }}>
              ⚠
            </span>
          ) : null}
        </span>

        {instance && card.info ? (
          <span className="flux-pip" title="Information counters left">
            ⓘ{instance.counters}
          </span>
        ) : null}

        {instance && card.tension ? (
          <span className="flux-pip" title={`Tension ${instance.counters} of ${card.tension.at}`}>
            ⟲{instance.counters}/{card.tension.at}
          </span>
        ) : null}

        {instance && card.redundant ? (
          <span className="flux-pip" title="Redundant copies left">
            ≡{instance.counters}
          </span>
        ) : null}

        {instance && instance.fluct > 0 ? (
          <span className="flux-pip" title="Fluctuation counters left">
            ~{instance.fluct}
          </span>
        ) : null}

        {instance && card.decay ? (
          <span className="flux-pip" title="Decay front depth">
            ⇣{card.decay + instance.amp}
          </span>
        ) : null}

        {instance && instance.bonds > 0 ? (
          <span className="flux-pip" title="Cards contracted into this one">
            ⊗{instance.bonds}
          </span>
        ) : null}

        {card.type === 'Anomaly' ? (
          <span className={`card-pt ${hurt ? 'hurt' : buffed ? 'buffed' : ''}`}>
            {displayPower}/{displayToughness}
          </span>
        ) : card.type === 'Field' ? (
          <span className="card-pt" style={{ fontSize: size === 'sm' ? 8 : 11 }}>
            {meta.symbol}
          </span>
        ) : (
          <span className="rarity-dot" style={{ background: RARITY_COLOR[card.rarity] }} />
        )}
      </div>

      </div>

      {size === 'sm' ? null : <span className="card-gem" data-rarity={card.rarity} aria-hidden="true" />}
    </div>
  )
}

/**
 * A board card's instance object is replaced on every reducer step, but almost
 * none of its fields affect the drawing. Compare the pixels, not the object.
 */
function sameFace(a: CardFaceProps, b: CardFaceProps): boolean {
  if (
    a.card !== b.card ||
    a.size !== b.size ||
    a.power !== b.power ||
    a.toughness !== b.toughness ||
    a.selected !== b.selected ||
    a.playable !== b.playable ||
    a.dim !== b.dim ||
    a.count !== b.count ||
    a.className !== b.className ||
    a.title !== b.title ||
    a.rasterArt !== b.rasterArt
  ) {
    return false
  }
  const x = a.instance
  const y = b.instance
  if (x === y) return true
  if (!x || !y) return false
  return (
    x.tapped === y.tapped &&
    x.sick === y.sick &&
    x.frozen === y.frozen &&
    x.damage === y.damage &&
    x.buffPower === y.buffPower &&
    x.buffToughness === y.buffToughness &&
    x.proof === y.proof &&
    x.counters === y.counters &&
    x.fluct === y.fluct &&
    x.amp === y.amp &&
    x.bonds === y.bonds
  )
}

type CardFaceProps = Parameters<typeof CardFaceImpl>[0]

export default memo(CardFaceImpl, sameFace)
