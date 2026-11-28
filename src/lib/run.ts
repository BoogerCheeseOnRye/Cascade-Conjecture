import type { Difficulty } from '../engine/ai'
import type { GameConfig } from '../types'

export interface RunOpponent {
  deckId: string
  difficulty: Difficulty
}

export interface RunState {
  step: number
  total: number
  deckId: string
  opponents: RunOpponent[]
}

/** The ladder: each duel is a step harder than the last. */
export const RUN_LADDER: Difficulty[] = ['gentle', 'standard', 'brutal']

/**
 * Three duels against the three decks you are not playing, in a fixed
 * easy → hard order. Pure so the sequencing can be tested without a browser.
 */
export function buildRun(deckId: string, deckIds: string[]): RunState {
  const opponents = deckIds
    .filter((id) => id !== deckId)
    .slice(0, 3)
    .map((id, i) => ({ deckId: id, difficulty: RUN_LADDER[Math.min(i, RUN_LADDER.length - 1)] }))
  return { step: 1, total: opponents.length, deckId, opponents }
}

export function configForRun(run: RunState, step: number): GameConfig {
  const opponent = run.opponents[step - 1]
  return {
    deckId: run.deckId,
    aiDeckId: opponent.deckId,
    hotseat: false,
    tutorial: false,
    difficulty: opponent.difficulty,
    run: { step, total: run.total },
  }
}

/** The next duel number, or null when the ladder is finished. */
export function nextRunStep(run: RunState): number | null {
  return run.step < run.total ? run.step + 1 : null
}

/** How deep a finished duel counts toward the record. */
export function clearedFor(run: RunState, winner: 0 | 1): number {
  return winner === 0 ? run.step : run.step - 1
}

export interface RunResultView {
  title: string
  subtitle: string
  primaryLabel: string
  action: 'next' | 'finish' | 'exit'
  cleared: number
  note: string
  complete: boolean
  over: boolean
}

/**
 * What the result screen says and does after a run duel. Kept pure so the
 * win path — which is awkward to reach in a browser — is still covered.
 */
export function runResultView(
  run: { step: number; total: number },
  win: boolean,
  reason: string,
): RunResultView {
  const complete = win && run.step >= run.total
  const over = !win
  const cleared = win ? run.step : Math.max(0, run.step - 1)
  return {
    title: complete ? 'Run complete' : over ? 'Run over' : 'Ascended',
    subtitle: over ? `Duel ${run.step} of ${run.total}. The ladder keeps your record.` : reason,
    primaryLabel: complete ? 'Finish run' : over ? 'Main menu' : 'Next duel →',
    action: complete ? 'finish' : over ? 'exit' : 'next',
    cleared,
    note: complete ? 'Ladder cleared' : `${cleared} cleared`,
    complete,
    over,
  }
}
