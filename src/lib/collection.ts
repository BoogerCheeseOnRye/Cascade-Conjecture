import { CARDS } from '../data/cards'
import type { CardDef, Rarity } from '../types'

/**
 * The collection layer: Chalk, owned cards, and pack opening.
 *
 * Local-first on purpose — a pack loop has to be worth an account before it is
 * worth a database. Every function here is pure except the two that touch
 * localStorage, so the whole economy is testable from a scratch script.
 */

const KEY = 'conjecture-cascade-collection-v1'

export const PACK_SIZE = 5
export const PACK_COST = 100
export const CHALK_PER_WIN = 25
export const CHALK_FIRST_WIN_BONUS = 25
/** Packs opened without a Mythic before the next Rare slot is forced to one. */
export const PITY = 30

/** Chalk refunded when a pack returns a card you already own. */
export const DUST: Record<Rarity, number> = {
  Common: 5,
  Uncommon: 10,
  Rare: 30,
  Mythic: 150,
}

export interface Collection {
  chalk: number
  /** card id → copies owned */
  owned: Record<string, number>
  packsOpened: number
  /** Packs since the last Mythic, for the pity timer. */
  sinceMythic: number
  lastSet?: string
}

export function emptyCollection(): Collection {
  return { chalk: PACK_COST, owned: {}, packsOpened: 0, sinceMythic: 0 }
}

export function loadCollection(): Collection {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyCollection()
    const parsed = JSON.parse(raw) as Partial<Collection>
    return {
      chalk: typeof parsed.chalk === 'number' ? parsed.chalk : PACK_COST,
      owned: parsed.owned && typeof parsed.owned === 'object' ? parsed.owned : {},
      packsOpened: parsed.packsOpened ?? 0,
      sinceMythic: parsed.sinceMythic ?? 0,
      lastSet: parsed.lastSet,
    }
  } catch {
    return emptyCollection()
  }
}

export function saveCollection(c: Collection): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(c))
  } catch {
    /* private mode: the session still works, it just does not persist */
  }
}

export function ownedCount(c: Collection): number {
  return Object.keys(c.owned).length
}

/** Every card that can appear in a pack: no tokens, no draft-only filler. */
export const PACKABLE: CardDef[] = CARDS.filter((c) => !c.token)

export const RARITIES: Rarity[] = ['Common', 'Uncommon', 'Rare', 'Mythic']

const byRarity = (r: Rarity): CardDef[] => PACKABLE.filter((c) => c.rarity === r)

/**
 * Published odds, in percent per slot. Printed in the UI rather than hidden:
 * they are the only honest way to run a random pack, and they are cheap.
 */
export const ODDS = {
  any: { Common: 60, Uncommon: 28, Rare: 10.5, Mythic: 1.5 } as Record<Rarity, number>,
  uncommonPlus: { Common: 0, Uncommon: 78, Rare: 19.5, Mythic: 2.5 } as Record<Rarity, number>,
  rarePlus: { Common: 0, Uncommon: 0, Rare: 92, Mythic: 8 } as Record<Rarity, number>,
}

export type PackStyle = 'standard' | 'set'

export interface PackResult {
  cards: CardDef[]
  chalk: number
  newCards: number
  mythic: boolean
}

function pickRarity(table: Record<Rarity, number>, roll: number): Rarity {
  let acc = 0
  for (const r of RARITIES) {
    acc += table[r]
    if (roll * 100 < acc) return r
  }
  return 'Common'
}

/**
 * Opens one pack. `rng` is injected so packs can be replayed and tested;
 * production passes Math.random.
 *
 * Duplicate protection: a Rare or Mythic you already own is re-rolled once
 * among cards of that rarity you are missing. If the rarity is complete, the
 * card is kept and converted to Chalk, so a finished collection still pays.
 */
export function openPack(
  before: Collection,
  opts: { style?: PackStyle; set?: string; rng?: () => number } = {},
): { next: Collection; result: PackResult } {
  const rng = opts.rng ?? Math.random
  const pool =
    opts.style === 'set' && opts.set ? PACKABLE.filter((c) => c.cascade === opts.set) : PACKABLE
  const poolOf = (r: Rarity) => pool.filter((c) => c.rarity === r)

  const c: Collection = {
    ...before,
    owned: { ...before.owned },
    chalk: before.chalk - PACK_COST,
    packsOpened: before.packsOpened + 1,
    lastSet: opts.set ?? before.lastSet,
  }

  const take = (table: Record<Rarity, number>, allowPity = false): CardDef => {
    let rarity = pickRarity(table, rng())
    // Pity: the Rare-or-better slot becomes a Mythic on the Nth dry pack.
    if (allowPity && c.sinceMythic >= PITY - 1) rarity = 'Mythic'
    let choices = poolOf(rarity)
    if (!choices.length) choices = pool.length ? pool : PACKABLE
    // Rare and Mythic prefer a card you are missing; everything else can dupe.
    const unowned = choices.filter((x) => !c.owned[x.id])
    const target = unowned.length && (rarity === 'Rare' || rarity === 'Mythic') ? unowned : choices
    return target[Math.floor(rng() * target.length)]
  }

  const slots: CardDef[] = [take(ODDS.rarePlus, true), take(ODDS.uncommonPlus)]
  for (let i = 2; i < PACK_SIZE; i++) slots.push(take(ODDS.any))

  let newCards = 0
  let mythic = false
  for (const card of slots) {
    if (card.rarity === 'Mythic') {
      mythic = true
      c.sinceMythic = 0
    }
    if (!c.owned[card.id]) newCards += 1
    else c.chalk += DUST[card.rarity]
    c.owned[card.id] = (c.owned[card.id] ?? 0) + 1
  }
  if (!mythic) c.sinceMythic += 1

  return {
    next: c,
    result: { cards: slots, chalk: c.chalk, newCards, mythic },
  }
}

/** Sets that can be bought as a pack: the full 30-card ones. */
export function packSets(): { id: string; size: number; mythic: boolean }[] {
  const seen = new Map<string, { size: number; mythic: boolean }>()
  for (const card of PACKABLE) {
    const e = seen.get(card.cascade) ?? { size: 0, mythic: false }
    e.size += 1
    if (card.rarity === 'Mythic') e.mythic = true
    seen.set(card.cascade, e)
  }
  return [...seen.entries()]
    .filter(([, v]) => v.size >= 20)
    .map(([id, v]) => ({ id, size: v.size, mythic: v.mythic }))
}

export function awardChalk(c: Collection, amount: number): Collection {
  const next = { ...c, chalk: c.chalk + amount }
  saveCollection(next)
  return next
}
