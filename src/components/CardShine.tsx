import { memo } from 'react'
import type { CardDef } from '../types'

/**
 * Holographic card finish, built as stacked CSS layers rather than a canvas or
 * an SVG filter chain: every layer is a gradient or a pattern composited by the
 * GPU, so a screen full of cards still costs one paint each and no JS per frame.
 *
 * The finish is budgeted, not uniform — that is what makes rarity read at a
 * glance. Coins (LOD tiers):
 *   tier 0  flat card, no layers at all          Common, or any `sm` card
 *   tier 1  foil sheen only                     Uncommon
 *   tier 2  + diffraction grating, etching      Rare, or Mythic at `md`
 *   tier 3  + sparkle, glare, parallax, spin    Rare at `xl`, all Mythic
 *
 * Small sizes are held back deliberately: a hand of seven cards at `md` must
 * not pay for four blended layers each. The tier is a function of (size,
 * rarity), so a Mythic in hand still out-shines a Common in hand.
 */
export type ShineSize = 'sm' | 'md' | 'lg' | 'xl'

const BUDGET: Record<CardDef['rarity'], number> = {
  Common: 0,
  Uncommon: 1,
  Rare: 2,
  Mythic: 3,
}

const SIZE_CAP: Record<ShineSize, number> = {
  sm: 0,
  md: 1,
  lg: 2,
  xl: 3,
}

export function shineTier(rarity: CardDef['rarity'], size: ShineSize): number {
  return Math.min(BUDGET[rarity] ?? 0, SIZE_CAP[size] ?? 0)
}

function CardShineImpl({ card, size }: { card: CardDef; size: ShineSize }) {
  const tier = shineTier(card.rarity, size)
  if (tier <= 0) return null

  // Only the top tier tracks the pointer; everything below is static, which is
  // what keeps a codex of 700 cards scrolling at the same speed as before.
  const track = tier >= 3

  return (
    <div
      className="holo"
      data-tier={tier}
      data-rarity={card.rarity}
      aria-hidden="true"
      onPointerMove={
        track
          ? (e) => {
              const el = e.currentTarget as HTMLElement
              const r = el.getBoundingClientRect()
              if (!r.width || !r.height) return
              // Written straight to the element: no React state, no re-render.
              el.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3))
              el.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3))
            }
          : undefined
      }
      onPointerLeave={
        track
          ? (e) => {
              const el = e.currentTarget as HTMLElement
              el.style.removeProperty('--mx')
              el.style.removeProperty('--my')
            }
          : undefined
      }
    >
      <span className="holo-foil" />
      {tier >= 2 && <span className="holo-grating" />}
      {tier >= 2 && <span className="holo-etch" />}
      {tier >= 3 && <span className="holo-sparkle" />}
      {tier >= 3 && <span className="holo-glare" />}
    </div>
  )
}

export default memo(CardShineImpl)
