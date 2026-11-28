import { recordDaily as advanceDaily, type DailyRecord } from './daily'

export interface Stats {
  games: number
  wins: number
  losses: number
  bestAscension: number
  /** Deepest duel cleared in a Cascade Run (0–3). */
  bestRun: number
  /** Today's Daily Conjecture result and streak. */
  daily?: DailyRecord
  lastResult?: 'win' | 'lose'
}

const KEY = 'conjecture-cascade-v1'

const EMPTY: Stats = { games: 0, wins: 0, losses: 0, bestAscension: 0, bestRun: 0 }

export function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...EMPTY }
    return { ...EMPTY, ...(JSON.parse(raw) as Partial<Stats>) }
  } catch {
    return { ...EMPTY }
  }
}

export function saveStats(stats: Stats): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(stats))
  } catch {
    /* private mode: ignore */
  }
}

export function recordRun(cleared: number): Stats {
  const s = loadStats()
  if (cleared > s.bestRun) {
    s.bestRun = cleared
    saveStats(s)
  }
  return s
}

/** Folds a Daily duel into the record. Same-day repeats do not count twice. */
export function recordDailyResult(won: boolean, today: string): Stats {
  const s = loadStats()
  s.daily = advanceDaily(s.daily, today, won)
  saveStats(s)
  return s
}

export function recordResult(win: boolean, ascension: number): Stats {
  const s = loadStats()
  s.games += 1
  if (win) s.wins += 1
  else s.losses += 1
  s.bestAscension = Math.max(s.bestAscension, ascension)
  s.lastResult = win ? 'win' : 'lose'
  saveStats(s)
  return s
}
