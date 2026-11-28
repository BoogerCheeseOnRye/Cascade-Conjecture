import { CARD_BY_ID } from '../data/cards'
import type { GameState, SavedReplay } from '../types'

const KEY = 'cc.replays.v1'
const LEGACY_KEY = 'cc.replay.v1'
const MAX_REPLAYS = 10

/**
 * Card instances hold a full CardDef (rules text, math note, flavor), which is
 * far too heavy to store per match. Swap each instance's def for its id.
 */
export function packState(state: GameState): string {
  return JSON.stringify(state, (_key, value) => {
    if (
      value &&
      typeof value === 'object' &&
      typeof (value as { uid?: unknown }).uid === 'string' &&
      (value as { def?: unknown }).def
    ) {
      return { ...(value as object), def: (value as { def: { id: string } }).def.id }
    }
    return value
  })
}

export function unpackState(raw: string): GameState {
  const state = JSON.parse(raw) as GameState
  for (const p of state.players) {
    for (const zone of [p.hand, p.deck, p.graveyard, p.battlefield]) {
      for (const inst of zone) {
        inst.def = CARD_BY_ID[inst.def as unknown as string]
      }
    }
  }
  return state
}

function parseList(raw: string | null): SavedReplay[] {
  if (!raw) return []
  const parsed = JSON.parse(raw) as unknown
  if (!Array.isArray(parsed)) return []
  return parsed.filter(
    (r): r is SavedReplay =>
      Boolean(r) && r.v === 1 && typeof r.initial === 'string' && Array.isArray(r.actions),
  )
}

/** Newest first, capped so localStorage stays well under quota. */
export function loadReplays(): SavedReplay[] {
  try {
    const list = parseList(localStorage.getItem(KEY))
    if (list.length > 0) return list
    // migrate the single-slot format written by earlier builds
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (!legacy) return []
    const one = parseList(`[${legacy}]`)
    if (one.length === 0) return []
    localStorage.setItem(KEY, JSON.stringify(one))
    localStorage.removeItem(LEGACY_KEY)
    return one
  } catch {
    return []
  }
}

export function saveReplay(replay: SavedReplay): void {
  try {
    const list = loadReplays().filter((r) => r.at !== replay.at)
    list.unshift(replay)
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX_REPLAYS)))
  } catch {
    /* private mode or quota: replays are optional */
  }
}

export function loadReplay(at?: number): SavedReplay | null {
  const list = loadReplays()
  if (list.length === 0) return null
  if (at === undefined) return list[0]
  return list.find((r) => r.at === at) ?? null
}

export function removeReplay(at: number): void {
  try {
    const list = loadReplays().filter((r) => r.at !== at)
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    /* ignore */
  }
}

export function hasReplay(): boolean {
  return loadReplays().length > 0
}
