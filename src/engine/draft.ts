import { CARDS } from '../data/cards'
import type { CardDef, Field } from '../types'

/** Every Field has one basic resource card. */
export const FIELD_CARD_ID: Record<Field, string> = {
  Quantum: 'field_quantum',
  Planck: 'field_planck',
  Geometry: 'field_geometry',
  Relativity: 'field_relativity',
  Arithmetic: 'field_arithmetic',
}

export const DRAFT_PICKS = 13
export const PACKS = [5, 4, 4]
const FIELD_COPIES = { primary: 4, splash: 3 }
const MAX_COPIES = 2

/** Cards castable with just these two colours. */
export function draftPool(primary: Field, splash: Field): CardDef[] {
  return CARDS.filter((card) => {
    if (card.type === 'Field') return false
    return Object.keys(card.cost).every((k) => k === primary || k === splash)
  })
}

export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hash(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function seedFor(primary: Field, splash: Field, index: number): number {
  return hash(`${primary}|${splash}|${index}`)
}

/** Three cards: at least one on-colour, never more than two copies of a card. */
export function makeOffer(
  pool: CardDef[],
  taken: Record<string, number>,
  primary: Field,
  splash: Field,
  rng: () => number,
): CardDef[] {
  const pickFrom = (cands: CardDef[]): CardDef | null => {
    if (cands.length === 0) return null
    return cands[Math.floor(rng() * cands.length)]
  }

  let eligible = pool.filter((c) => (taken[c.id] ?? 0) < MAX_COPIES)
  if (eligible.length < 3) eligible = pool

  const offer: CardDef[] = []
  const onColour = pickFrom(eligible.filter((c) => c.field === primary))
  if (onColour) offer.push(onColour)

  const splashCard = pickFrom(
    eligible.filter(
      (c) => !offer.includes(c) && Object.keys(c.cost).some((k) => k === splash),
    ),
  )
  if (splashCard) offer.push(splashCard)

  while (offer.length < 3) {
    const next = pickFrom(eligible.filter((c) => !offer.includes(c)))
    if (!next) break
    offer.push(next)
  }
  return offer
}

/** Rough pick quality, independent of board state. */
export function draftScore(card: CardDef): number {
  let score = 0
  if (card.type === 'Anomaly') score = ((card.power ?? 0) + (card.toughness ?? 0)) * 3
  else if (card.type === 'Equation') score = 15
  else if (card.type === 'Theorem') score = card.aura ? 13 + Math.abs(card.aura.power + card.aura.toughness) * 6 : 13
  else score = 10
  if (card.infinite) score += 7
  if (card.entropy) score += 4
  score -= Object.values(card.cost).reduce((a, b) => a + b, 0) * 0.6
  return score
}

export function aiDraftPick(offer: CardDef[]): CardDef | null {
  if (offer.length === 0) return null
  return [...offer].sort((a, b) => draftScore(b) - draftScore(a))[0]
}

/** 13 picks plus the basic Fields that make them castable. */
export function buildDraftDeck(picks: CardDef[], primary: Field, splash: Field): string[] {
  const ids = picks.map((c) => c.id)
  for (let i = 0; i < FIELD_COPIES.primary; i++) ids.push(FIELD_CARD_ID[primary])
  for (let i = 0; i < FIELD_COPIES.splash; i++) ids.push(FIELD_CARD_ID[splash])
  return ids
}

export function packOf(index: number): { pack: number; pickInPack: number; packSize: number } {
  let cursor = 0
  for (let i = 0; i < PACKS.length; i++) {
    if (index < cursor + PACKS[i]) {
      return { pack: i + 1, pickInPack: index - cursor + 1, packSize: PACKS[i] }
    }
    cursor += PACKS[i]
  }
  return { pack: PACKS.length, pickInPack: PACKS[PACKS.length - 1], packSize: PACKS[PACKS.length - 1] }
}
