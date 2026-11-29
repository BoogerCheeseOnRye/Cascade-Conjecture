/**
 * Headless balance harness.
 *
 * Runs the real engine with the real AI on both seats, so a number here is a
 * measurement of the shipped rules rather than of a model of them. Each deck
 * plays the same number of games in each seat against the next deck in the
 * list, at a fixed seed per game, and the report is the per-deck win rate plus
 * the seat split.
 *
 *   node scripts/balance.mjs [--games=2] [--difficulty=standard]
 */
import { readFileSync } from 'node:fs'
import { DECKS } from '../src/data/decks'
import { initGame, reduce } from '../src/engine/engine'
import { aiNextAction, type Difficulty } from '../src/engine/ai'

const args = process.argv.slice(2)
const read = (name: string, fallback: string) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.split('=')[1] : fallback
}

const GAMES_PER_DECK = Number(read('games', '2'))
const ONLY = read('only', '')
const VARIANT = read('variant', '')
const DIFFICULTY = read('difficulty', 'standard') as Difficulty
const ACTION_CAP = 8000

/* A deck list is configuration, not a card: a variant is the same deck with
   different counts, so a measurement can say whether the list is the problem. */
function variantCards(counts: Record<string, number>): string[] {
  return Object.entries(counts).flatMap(([id, n]) => Array.from({ length: n }, () => id))
}

interface Result {
  deck: string
  seat: 0 | 1
  opponent: string
  winner: 0 | 1 | null
  turns: number
  actions: number
}

const OVERRIDE: Record<string, string[]> = {}
if (VARIANT) {
  const raw = JSON.parse(readFileSync(VARIANT, 'utf8')) as Record<string, Record<string, number>>
  for (const [deck, counts] of Object.entries(raw)) OVERRIDE[deck] = variantCards(counts)
}

function playGame(a: string, b: string, aSeat: 0 | 1, seed: number): Result {
  const seat0Deck = aSeat === 0 ? a : b
  const seat1Deck = aSeat === 0 ? b : a
  const init = initGame({
    playerCards: OVERRIDE[seat0Deck],
    aiCards: OVERRIDE[seat1Deck],
    playerDeck: seat0Deck,
    aiDeck: seat1Deck,
    playerName: 'A',
    opponentName: 'B',
    seed,
  })
  let state = init.state
  let actions = 0
  while (state.winner === undefined && actions < ACTION_CAP) {
    const seat = state.active
    const next = aiNextAction(state, DIFFICULTY, seat)
    if (!next) break
    const step = reduce(state, next)
    state = step.state
    actions++
  }
  return {
    deck: a,
    seat: aSeat,
    opponent: b,
    winner: state.winner ?? null,
    turns: state.turn,
    actions,
  }
}

const results: Result[] = []
const started = Date.now()

// Round robin. A deck's rate must not be decided by one favourable pairing, so
// every deck meets every other deck, in both seats, at the same seeds — and the
// result is attributed to the deck that is being measured, not to the pairing.
const measured = ONLY ? DECKS.filter((d) => d.id === ONLY) : DECKS
if (ONLY && measured.length === 0) throw new Error(`unknown deck ${ONLY}`)
for (let i = 0; i < measured.length; i++) {
  for (let j = 0; j < DECKS.length; j++) {
    if (ONLY && DECKS[j].id === ONLY) continue
    const a = measured[i].id
    const b = DECKS[j].id
    for (let g = 0; g < GAMES_PER_DECK; g++) {
      const seed = 1000 + i * 7919 + j * 104729 + g
      if (ONLY) {
        // Measuring one deck: it takes both seats against every opponent, and
        // every game counts for it.
        results.push(playGame(a, b, 0, seed))
        results.push(playGame(a, b, 1, seed))
      } else {
        results.push({ ...playGame(a, b, 0, seed), deck: a })
        results.push({ ...playGame(b, a, 0, seed), deck: b })
      }
    }
  }
}

const seconds = (Date.now() - started) / 1000

// ── report ────────────────────────────────────────────────────────────────
const byDeck = new Map<string, { games: number; wins: number; turns: number; stalls: number }>()
for (const r of results) {
  const row = byDeck.get(r.deck) ?? { games: 0, wins: 0, turns: 0, stalls: 0 }
  row.games++
  row.turns += r.turns
  if (r.winner === null) row.stalls++
  else if (r.winner === r.seat) row.wins++
  byDeck.set(r.deck, row)
}

const rows = [...byDeck.entries()]
  .map(([deck, r]) => ({
    deck,
    games: r.games,
    win: (100 * r.wins) / r.games,
    avgTurns: r.turns / r.games,
    stalls: r.stalls,
  }))
  .sort((a, b) => a.win - b.win)

const seat0 = results.filter((r) => r.seat === 0 && r.winner !== null)
const seat0Wins = seat0.filter((r) => r.winner === 0).length
const decided = results.filter((r) => r.winner !== null)

console.log(`\nConjecture Cascade — AI vs AI, ${DIFFICULTY}`)
console.log(`${results.length} games over ${DECKS.length} decks in ${seconds.toFixed(1)}s`)
console.log(`seat 0 wins ${((100 * seat0Wins) / Math.max(1, seat0.length)).toFixed(1)}% of decided games`)
console.log(`decided ${decided.length}/${results.length}, stalls ${results.length - decided.length}`)
console.log(`average length ${(results.reduce((s, r) => s + r.turns, 0) / results.length).toFixed(1)} turns\n`)

// 95% binomial margin. A deck at 44% over 52 games is one coin-flip away from
// 50%; only a deck whose whole interval sits outside the band has been shown to
// be off it.
console.log('deck'.padEnd(22) + 'win%    ±    games  turns  verdict')
for (const r of rows) {
  const margin = (1.96 * Math.sqrt((r.win * (100 - r.win)) / r.games)).toFixed(1)
  const lo = r.win - Number(margin)
  const hi = r.win + Number(margin)
  const verdict = lo > 55 || hi < 45 ? 'outside' : lo > 45 && hi < 55 ? 'inside' : 'unproven'
  console.log(
    r.deck.padEnd(22) +
      r.win.toFixed(1).padStart(5) +
      margin.padStart(6) +
      String(r.games).padStart(8) +
      r.avgTurns.toFixed(1).padStart(7) +
      '  ' + verdict,
  )
}

const withMargin = rows.map((r) => {
  const margin = 1.96 * Math.sqrt((r.win * (100 - r.win)) / r.games)
  return { ...r, lo: r.win - margin, hi: r.win + margin }
})
const proven = withMargin.filter((r) => r.lo > 55 || r.hi < 45)
const unproven = withMargin.filter(
  (r) => !(r.lo > 55 || r.hi < 45) && (r.win < 45 || r.win > 55),
)
console.log(
  `\nproven outside 45-55%: ${
    proven.map((r) => `${r.deck} ${r.win.toFixed(1)}% [${r.lo.toFixed(1)}-${r.hi.toFixed(1)}]`).join(', ') ||
    'none'
  }`,
)
console.log(
  `point estimate outside, interval not: ${
    unproven.map((r) => `${r.deck} ${r.win.toFixed(1)}%`).join(', ') || 'none'
  }`,
)
console.log(
  `resolving a 2pp difference at 95% would need about ${Math.ceil((1.96 * 50 / 2) ** 2)} games per deck`,
)
const stalls = rows.filter((r) => r.stalls > 0)
if (stalls.length) console.log(`stalls: ${stalls.map((r) => `${r.deck} ${r.stalls}`).join(', ')}`)
