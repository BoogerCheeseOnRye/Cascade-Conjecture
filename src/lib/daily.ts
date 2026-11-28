import type { Difficulty } from '../engine/ai'

export interface DailyPlan {
  /** Local calendar day, `YYYY-MM-DD`. */
  date: string
  seed: number
  deckId: string
  aiDeckId: string
  difficulty: Difficulty
}

export interface DailyRecord {
  date: string
  won: boolean
  streak: number
  bestStreak: number
}

const LADDER: Difficulty[] = ['gentle', 'standard', 'brutal']

/** Local day, so "today" flips at the player's midnight rather than UTC's. */
export function dayKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = `${date.getMonth() + 1}`.padStart(2, '0')
  const d = `${date.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function previousDayKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  const prev = new Date(y, m - 1, d - 1)
  return dayKey(prev)
}

function hash(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/**
 * The same day always produces the same opponent, deck, difficulty and seed,
 * so every player faces an identical duel.
 */
export function planForDay(key: string, deckIds: string[]): DailyPlan {
  const h = hash(`conjecture-daily:${key}`)
  const deckIdx = h % deckIds.length
  const deckId = deckIds[deckIdx]
  const others = deckIds.filter((id) => id !== deckId)
  const aiDeckId = others[(h >>> 8) % others.length]
  const difficulty = LADDER[(h >>> 16) % LADDER.length]
  return { date: key, seed: h >>> 0, deckId, aiDeckId, difficulty }
}

export type DailyStatus = 'available' | 'cleared' | 'failed'

export function dailyStatus(record: DailyRecord | undefined, today: string): DailyStatus {
  if (!record || record.date !== today) return 'available'
  return record.won ? 'cleared' : 'failed'
}

/** Only the first attempt of a day counts; replays of the same day are inert. */
export function recordDaily(prev: DailyRecord | undefined, today: string, won: boolean): DailyRecord {
  if (prev && prev.date === today) return prev
  const continued = prev && prev.date === previousDayKey(today) && prev.won
  const streak = won ? (continued ? prev.streak + 1 : 1) : 0
  const bestStreak = Math.max(prev?.bestStreak ?? 0, streak)
  return { date: today, won, streak, bestStreak }
}
