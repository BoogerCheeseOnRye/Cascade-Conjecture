import { CARD_BY_ID, FIELDS } from '../data/cards'
import { expandDeck, DECK_BY_ID } from '../data/decks'
import type {
  Action, CardDef, CardInstance, Cost, Effect, Field, FxEvent, FxKind,
  GameState, LogEntry, Pick, PlayerState, StepResult, Zone,
} from '../types'

let uidSeq = 0
let logSeq = 0
let fxSeq = 0

/** Both seats start here. Tuned by simulation to land games around 11–12 turns. */
export const START_COHERENCE = 26
/** The seat that moves second draws one extra card as compensation. */
export const OPENING_HAND = 5

const uid = (prefix = 'c') => `${prefix}_${Date.now().toString(36)}_${++uidSeq}`
const FX = (kind: FxKind, zone: Zone, opts: Partial<FxEvent> = {}): FxEvent => ({
  id: ++fxSeq,
  kind,
  zone,
  ...opts,
})

const clone = <T,>(value: T): T => structuredClone(value)

export function makeCard(def: CardDef, owner: 0 | 1): CardInstance {
  return {
    uid: uid(def.id),
    def,
    owner,
    tapped: false,
    sick: false,
    damage: 0,
    buffPower: 0,
    buffToughness: 0,
    counters: 0,
    fluct: 0,
    wave: 0,
    amp: 0,
    bonds: 0,
    proof: 0,
    frozen: false,
  }
}

// ───────────────────────────── seeded randomness ─────────────────────────────
// Deterministic so a recorded action list replays to exactly the same position.
let rngState = 1

export function seedRng(seed: number): void {
  rngState = (seed >>> 0) || 1
}

function rand(): number {
  rngState = (rngState + 0x6d2b79f5) | 0
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function emptyPlayer(id: 0 | 1, name: string): PlayerState {
  return {
    id,
    name,
    coherence: START_COHERENCE,
    maxCoherence: START_COHERENCE,
    hand: [],
    deck: [],
    graveyard: [],
    battlefield: [],
    infinite: 0,
    infiniteLog: [],
    break: 0,
    vacua: 0,
    syndromes: 0,
    area: 0,
    plays: 0,
    scale: 0,
    mulliganed: false,
    fieldsPlayed: 0,
  }
}

// ───────────────────────────── stats & resources ─────────────────────────────

export function statsOf(state: GameState, inst: CardInstance): { power: number; toughness: number } {
  if (inst.def.type !== 'Anomaly') return { power: 0, toughness: 0 }
  let power = (inst.def.power ?? 0) + inst.buffPower
  let toughness = (inst.def.toughness ?? 0) + inst.buffToughness

  const mine = state.players[inst.owner]
  // Asymptotic Safety: a scaling card is as big as the tower you have climbed.
  if (inst.def.scaled) {
    power += mine.scale
    toughness += mine.scale
  }
  // Foam Fluctuations: borrowed energy is real body, and it leaks.
  if (inst.fluct > 0) {
    power += inst.fluct
    toughness += inst.fluct
  }
  // Spin Foam: a vertex's amplitude is the number of kinds of thing meeting at it.
  if (inst.def.vertex) {
    const kinds = new Set(
      mine.battlefield.filter((c) => c !== inst && c.def.type !== 'Field').map((c) => c.def.type),
    )
    const amp = Math.min(inst.def.vertex, kinds.size)
    power += amp
    toughness += amp
  }
  // Modal HoTT: identity types — bodies of equal cost are the same term, and grow.
  if (inst.def.equal) {
    const cost = totalCost(inst.def.cost)
    const same = mine.battlefield.filter(
      (c) => c !== inst && c.def.type === 'Anomaly' && totalCost(c.def.cost) === cost,
    ).length
    // Equality proves power, not bulk: same-cost identities are interchangeable,
    // so they sharpen each other rather than thicken each other.
    power += Math.min(inst.def.equal, same)
  }
  // Twistor Theory: a span widens with every colour the board carries.
  if (inst.def.span) {
    const colours = new Set(
      mine.battlefield.filter((c) => c !== inst && c.def.type !== 'Field').map((c) => c.def.field),
    )
    const spread = Math.min(inst.def.span, colours.size)
    power += spread
    toughness += spread
  }
  for (const c of mine.battlefield) {
    const aura = c.def.aura
    if (!aura) continue
    if (aura.scope === 'yourAnomalies') {
      power += aura.power
      toughness += aura.toughness
    } else if (aura.scope === 'yourQuantum' && inst.def.field === 'Quantum') {
      power += aura.power
      toughness += aura.toughness
    }
  }
  const theirs = state.players[(1 - inst.owner) as 0 | 1]
  for (const c of theirs.battlefield) {
    const aura = c.def.aura
    if (aura?.scope === 'enemyAnomalies') {
      power += aura.power
      toughness += aura.toughness
    }
  }
  return { power: Math.max(0, power), toughness: Math.max(0, toughness) }
}

/** Total Proof banked across a player's Anomalies. */
export function proofTotal(p: PlayerState): number {
  return p.battlefield.reduce((sum, c) => sum + c.proof, 0)
}

/** Whether this card can be encoded right now (it taps itself to do it). */
export function canEncode(inst: CardInstance): boolean {
  return (
    Boolean(inst.def.encode) &&
    inst.def.type !== 'Field' &&
    !inst.tapped &&
    !inst.sick &&
    !inst.frozen
  )
}

/** Whether a Decode on this card is affordable with banked Proof. */
export function canDecode(p: PlayerState, inst: CardInstance): boolean {
  return Boolean(inst.def.decode) && proofTotal(p) >= (inst.def.decode?.cost ?? 0)
}

export function untappedFields(state: GameState, p: PlayerState): CardInstance[] {
  return p.battlefield.filter((c) => c.def.type === 'Field' && !c.tapped)
}

export function resourcesOf(state: GameState, p: PlayerState): Record<Field, number> {
  const res: Record<Field, number> = {
    Quantum: 0, Planck: 0, Geometry: 0, Relativity: 0, Arithmetic: 0,
  }
  for (const f of untappedFields(state, p)) {
    if (f.def.field) res[f.def.field] += 1
  }
  return res
}

export const totalCost = (cost: Cost): number =>
  (cost.Quantum ?? 0) + (cost.Planck ?? 0) + (cost.Geometry ?? 0) +
  (cost.Relativity ?? 0) + (cost.Arithmetic ?? 0) + (cost.Any ?? 0)

/** Causal Sets: has this player played enough cards this turn to place the event? */
export function orderReady(p: PlayerState, def: CardDef): boolean {
  return (def.order ?? 0) <= p.plays
}

/** Spin Foam: untapped Lab Techs and Theorems are the faces that can pay. */
export function untappedFaces(p: PlayerState): CardInstance[] {
  return p.battlefield.filter(
    (c) => (c.def.type === 'LabTech' || c.def.type === 'Theorem') && !c.tapped,
  )
}

export function faceReady(p: PlayerState, def: CardDef): boolean {
  return (def.faceCost ?? 0) <= untappedFaces(p).length
}

/** Asymptotic Safety: the tower tops out here, and the top is unstable. */
export const SCALE_TOP = 4

export function canAfford(p: PlayerState, cost: Cost): boolean {
  const res: Record<Field, number> = {
    Quantum: 0, Planck: 0, Geometry: 0, Relativity: 0, Arithmetic: 0,
  }
  for (const f of p.battlefield) {
    if (f.def.type === 'Field' && !f.tapped && f.def.field) res[f.def.field] += 1
  }
  for (const f of FIELDS) {
    if ((cost[f] ?? 0) > res[f]) return false
  }
  const available = res.Quantum + res.Planck + res.Geometry + res.Relativity + res.Arithmetic
  return available >= totalCost(cost)
}

function payCost(p: PlayerState, cost: Cost): void {
  const remaining: Record<Field, number> = {
    Quantum: 0, Planck: 0, Geometry: 0, Relativity: 0, Arithmetic: 0,
  }
  for (const f of FIELDS) remaining[f] = cost[f] ?? 0

  // specific pips first
  for (const card of p.battlefield) {
    if (card.def.type !== 'Field' || card.tapped || !card.def.field) continue
    if (remaining[card.def.field] > 0) {
      remaining[card.def.field] -= 1
      card.tapped = true
    }
  }
  // then Any
  let any = cost.Any ?? 0
  for (const card of p.battlefield) {
    if (any <= 0) break
    if (card.def.type !== 'Field' || card.tapped) continue
    card.tapped = true
    any -= 1
  }
}

// ───────────────────────────── helpers ─────────────────────────────

const zoneOf = (id: 0 | 1): Zone => (id === 0 ? 'player' : 'opponent')
const boardOf = (id: 0 | 1): Zone => (id === 0 ? 'playerBoard' : 'opponentBoard')

function pushLog(state: GameState, text: string, tone?: LogEntry['tone']) {
  state.log.push({ id: ++logSeq, text, tone })
  if (state.log.length > 80) state.log.splice(0, state.log.length - 80)
}

function pickTargets(list: CardInstance[], pick: Pick): CardInstance[] {
  const alive = list.filter((c) => c.def.type === 'Anomaly')
  if (alive.length === 0) return []
  // Causal Dynamics: the cone is a place in the row, not a stat line — the nearest card in
  // play order is the one an event can reach, and the furthest is a breach.
  if (pick === 'front') return [alive[0]]
  if (pick === 'back') return [alive[alive.length - 1]]
  const scored = [...alive].sort((a, b) => {
    const as = (a.def.power ?? 0) + (a.def.toughness ?? 0)
    const bs = (b.def.power ?? 0) + (b.def.toughness ?? 0)
    return bs - as
  })
  if (pick === 'all') return scored
  if (pick === 'strongest') return [scored[0]]
  if (pick === 'weakest') return [scored[scored.length - 1]]
  return [scored[Math.floor(rand() * scored.length)]]
}

function damageAnomaly(state: GameState, inst: CardInstance, amount: number, events: FxEvent[]) {
  if (amount <= 0) return
  inst.damage += amount
  events.push(
    FX('damage', boardOf(inst.owner), {
      amount,
      cardName: inst.def.name,
      big: amount >= 3,
    }),
  )
}

function damagePlayer(state: GameState, id: 0 | 1, amount: number, events: FxEvent[], kind: FxKind = 'damage') {
  if (amount <= 0) return
  const p = state.players[id]

  // Brane Worlds: a brane takes the hit before Coherence does, and tightens.
  const brane = p.battlefield.find(
    (c) => c.def.brane && c.damage < (c.def.toughness ?? 0) + c.buffToughness,
  )
  if (brane && kind === 'damage' && !p.braneSpent) {
    // A brane takes one blow per turn, and only as much as it can still carry.
    const room = Math.max(0, (brane.def.toughness ?? 0) + brane.buffToughness - brane.damage)
    const absorbed = Math.min(room, amount)
    if (absorbed > 0) {
      brane.damage += absorbed
      p.braneSpent = true
      brane.buffPower += 1
      brane.buffToughness += 1
      events.push(FX('infinite', zoneOf(id), { cardName: brane.def.name, text: `BRANE −${absorbed}` }))
      pushLog(state, `${brane.def.name} absorbs ${absorbed} — tension rises.`, id === 0 ? 'you' : 'them')
      amount -= absorbed
      if (amount <= 0) return
    }
  }

  p.coherence = Math.max(0, p.coherence - amount)
  events.push(FX(kind, zoneOf(id), { amount, big: amount >= 3 }))
  pushLog(state, `${p.name} loses ${amount} Coherence.`, id === 0 ? 'you' : 'them')
}

function healPlayer(state: GameState, id: 0 | 1, amount: number, events: FxEvent[]) {
  const p = state.players[id]
  p.coherence = Math.min(p.maxCoherence, p.coherence + amount)
  events.push(FX('heal', zoneOf(id), { amount }))
  pushLog(state, `${p.name} restores ${amount} Coherence.`, 'system')
}

function drawCards(state: GameState, id: 0 | 1, n: number, events: FxEvent[]) {
  const p = state.players[id]
  for (let i = 0; i < n; i++) {
    if (p.deck.length === 0) {
      if (!state.winner) {
        state.winner = (1 - id) as 0 | 1
        state.winType = 'deck'
        events.push(FX('win', zoneOf((1 - id) as 0 | 1), { big: true, text: 'DECK OUT' }))
        pushLog(state, `${p.name} has no cards left and loses.`, 'kill')
      }
      return
    }
    const card = p.deck.shift()!
    p.hand.push(card)
  }
  events.push(FX('draw', zoneOf(id), { amount: n }))
}

function createToken(state: GameState, owner: 0 | 1, name: string, power: number, toughness: number): CardInstance | null {
  const p = state.players[owner]
  const tokens = p.battlefield.filter((c) => c.def.token).length
  if (tokens >= 7) return null
  const def: CardDef = {
    id: `token_${name.toLowerCase().replace(/\s+/g, '_')}`,
    name,
    type: 'Anomaly',
    field: p.battlefield[0]?.def.field ?? 'Arithmetic',
    cost: {},
    power,
    toughness,
    text: 'Token.',
    flavor: 'Stray mathematics.',
    rarity: 'Common',
    cascade: 'Token',
    math: { viz: 'fractal', formula: 'n + 1', note: 'A copy manufactured from nothing.' },
    token: true,
  }
  const inst = makeCard(def, owner)
  inst.sick = true
  p.battlefield.push(inst)
  return inst
}

function destroyInstance(state: GameState, inst: CardInstance, events: FxEvent[]) {
  const p = state.players[inst.owner]
  p.battlefield = p.battlefield.filter((c) => c.uid !== inst.uid)
  p.graveyard.push(inst)
  events.push(FX('death', boardOf(inst.owner), { cardName: inst.def.name }))
  pushLog(state, `${inst.def.name} is destroyed.`, 'kill')
}

function checkDeaths(state: GameState, events: FxEvent[], depth = 0) {
  if (depth > 3) return
  let died = false
  for (const p of state.players) {
    for (const inst of [...p.battlefield]) {
      if (inst.def.type !== 'Anomaly') continue
      const { toughness } = statsOf(state, inst)
      if (inst.damage >= toughness) {
        // Quantum Darwinism: the environment holds many copies of the same information, so a
        // body with a Record left is not the last copy — it takes the blow and stays.
        if (inst.def.redundant && inst.counters > 0) {
          inst.counters -= 1
          inst.damage = 0
          events.push(FX('infinite', boardOf(inst.owner), { cardName: inst.def.name, text: `REC ${inst.counters}` }))
          pushLog(state, `${inst.def.name} loses a redundant copy and survives.`, 'system')
          continue
        }
        const where = state.players.findIndex((pl) => pl.id === p.id) as 0 | 1
        const dead = inst
        state.players[where].battlefield = state.players[where].battlefield.filter((c) => c.uid !== dead.uid)
        state.players[where].graveyard.push(dead)
        events.push(FX('death', boardOf(dead.owner), { cardName: dead.def.name, big: true }))
        pushLog(state, `${dead.def.name} collapses.`, 'kill')
        if (dead.def.onDeath) applyEffects(state, dead.def.onDeath, dead.owner, dead, events)
        // Black Hole Information: what the body was carrying comes back out as Coherence.
        if (dead.def.info) {
          const n = Math.min(dead.counters, dead.def.info)
          if (n > 0) {
            healPlayer(state, dead.owner, n, events)
            // The radiation is a record, not just a refund: the information comes out of the
            // hole as something you can read, which is a card.
            drawCards(state, dead.owner, n, events)
            pushLog(state, `${dead.def.name} returns ${n} Information — ${n} Coherence and ${n} cards.`, 'system')
          }
        }
        // The body decohered, but the record of it was spread through the environment.
        if (dead.def.redundant) drawCards(state, dead.owner, 1, events)
        died = true
      }
    }
  }
  if (died) checkDeaths(state, events, depth + 1)
}

function checkWin(state: GameState, events: FxEvent[]) {
  if (state.winner !== undefined) return
  for (const p of state.players) {
    if (p.coherence <= 0) {
      state.winner = (1 - p.id) as 0 | 1
      state.winType = 'coherence'
      state.phase = 'ended'
      events.push(FX('win', zoneOf((1 - p.id) as 0 | 1), { big: true, text: 'COHERENCE ZERO' }))
      pushLog(state, `${state.players[(1 - p.id) as 0 | 1].name} wins — ${p.name} decohered.`, 'big')
    }
  }
}

// ───────────────────────────── effects ─────────────────────────────

function applyEffects(
  state: GameState,
  effects: Effect[],
  controller: 0 | 1,
  source: CardInstance | null,
  events: FxEvent[],
) {
  const opp = (1 - controller) as 0 | 1
  for (const ef of effects) {
    switch (ef.kind) {
      case 'damagePlayer': {
        const who = ef.who === 'self' ? controller : opp
        damagePlayer(state, who, ef.amount, events, ef.who === 'self' ? 'backlash' : 'damage')
        break
      }
      case 'damageAnomaly': {
        const side = ef.side === 'self' ? controller : opp
        const targets = pickTargets(state.players[side].battlefield, ef.pick)
        if (targets.length === 0) {
          if (side === opp) damagePlayer(state, opp, ef.amount, events)
          break
        }
        for (const t of targets) damageAnomaly(state, t, ef.amount, events)
        break
      }
      case 'damageAll': {
        const sides: (0 | 1)[] =
          ef.side === 'both' ? [0, 1] : [ef.side === 'self' ? controller : opp]
        for (const s of sides) {
          for (const t of [...state.players[s].battlefield]) {
            if (t.def.type !== 'Anomaly') continue
            damageAnomaly(state, t, ef.amount, events)
          }
        }
        break
      }
      case 'heal':
        healPlayer(state, controller, ef.amount, events)
        break
      case 'draw':
        drawCards(state, ef.opponent ? opp : controller, ef.n, events)
        break
      case 'token': {
        for (let i = 0; i < ef.n; i++) createToken(state, controller, ef.name, ef.power, ef.toughness)
        if (ef.n > 0) pushLog(state, `${state.players[controller].name} creates ${ef.n} ${ef.name} token${ef.n > 1 ? 's' : ''}.`, 'system')
        break
      }
      case 'buff': {
        const side = ef.side === 'self' ? controller : opp
        if (ef.pick === 'source' && source) {
          source.buffPower += ef.power
          source.buffToughness += ef.toughness
          events.push(FX('buff', boardOf(source.owner), { text: `+${ef.power}/+${ef.toughness}` }))
          break
        }
        const targets = pickTargets(state.players[side].battlefield, ef.pick)
        for (const t of targets) {
          t.buffPower += ef.power
          t.buffToughness += ef.toughness
          events.push(FX('buff', boardOf(t.owner), { text: `+${ef.power}/+${ef.toughness}` }))
        }
        break
      }
      case 'destroy': {
        const side = ef.side === 'self' ? controller : opp
        const pool = state.players[side].battlefield.filter(
          (c) => c.def.type === 'Anomaly' && (ef.maxPower === undefined || (c.def.power ?? 0) <= ef.maxPower),
        )
        const targets = pickTargets(pool, ef.pick)
        for (const t of targets) destroyInstance(state, t, events)
        break
      }
      case 'bounce': {
        const side = opp
        const targets = pickTargets(state.players[side].battlefield, ef.pick)
        for (const t of targets) {
          const p = state.players[side]
          p.battlefield = p.battlefield.filter((c) => c.uid !== t.uid)
          p.hand.push({ ...t, tapped: false, sick: true, damage: 0 })
          events.push(FX('freeze', boardOf(side), { cardName: t.def.name }))
          pushLog(state, `${t.def.name} is returned to hand.`, 'system')
        }
        break
      }
      case 'freeze': {
        const side = ef.side === 'self' ? controller : opp
        const targets = pickTargets(state.players[side].battlefield, ef.pick)
        for (const t of targets) {
          t.frozen = true
          t.tapped = true
          events.push(FX('freeze', boardOf(side), { cardName: t.def.name, big: true }))
          pushLog(state, `${t.def.name} is frozen out of time.`, 'system')
        }
        break
      }
      case 'ignite': {
        const targets = pickTargets(state.players[opp].battlefield, ef.pick)
        if (targets.length === 0) {
          damagePlayer(state, opp, 2, events)
          break
        }
        const t = targets[0]
        const power = statsOf(state, t).power
        destroyInstance(state, t, events)
        damagePlayer(state, opp, power, events)
        events.push(FX('damage', zoneOf(opp), { amount: power, big: true, text: 'SINGULARITY' }))
        break
      }
      case 'boundary': {
        const mine = state.players[controller].battlefield.filter((c) => c.def.type === 'Anomaly')
        if (mine.length >= ef.need) {
          damagePlayer(state, opp, ef.amount, events)
        } else {
          pushLog(state, `Boundary Projection fizzles — ${ef.need}+ Anomalies needed.`, 'system')
        }
        break
      }
      case 'untapFields': {
        const fields = state.players[controller].battlefield.filter(
          (c) => c.def.type === 'Field' && c.tapped,
        )
        for (const f of fields.slice(0, ef.n)) f.tapped = false
        pushLog(state, `${state.players[controller].name} untaps ${Math.min(ef.n, fields.length)} Field(s).`, 'system')
        break
      }
      case 'sacrificeSelf':
        if (source && state.players[source.owner].battlefield.some((c) => c.uid === source.uid)) {
          destroyInstance(state, source, events)
        }
        break
      case 'buffSelf': {
        if (!source) break
        source.buffPower += ef.power
        source.buffToughness += ef.toughness
        events.push(FX('buff', boardOf(source.owner), { cardName: source.def.name }))
        pushLog(state, `${source.def.name} reads its own boundary — ${ef.power >= 0 ? '+' : ''}${ef.power}/${ef.toughness >= 0 ? '+' : ''}${ef.toughness}.`, 'system')
        break
      }
      case 'copySelf': {
        if (!source) break
        const copy = makeCard(source.def, source.owner)
        copy.sick = true
        copy.buffPower = source.buffPower
        copy.buffToughness = source.buffToughness
        state.players[source.owner].battlefield.push(copy)
        events.push(FX('play', boardOf(source.owner), { cardName: `COPY: ${source.def.name}`, big: true }))
        pushLog(state, `${source.def.name} duplicates itself.`, 'big')
        break
      }
    }
  }
}

function triggerInfinite(state: GameState, inst: CardInstance, events: FxEvent[]) {
  const inf = inst.def.infinite
  if (!inf) return
  const p = state.players[inst.owner]
  // The ladder is a track of distinct discoveries: a second copy of a card you
  // have already proven does not claim another rung.
  if (p.infiniteLog.includes(inst.def.id)) return
  p.infinite += 1
  p.infiniteLog.push(inst.def.id)
  events.push(
    FX('infinite', boardOf(inst.owner), {
      amount: p.infinite,
      cardName: inst.def.name,
      big: true,
      text: `∞ ${p.infinite}/5`,
    }),
  )
  pushLog(state, `∞ ${inst.def.name} triggers Infinite — ${p.infinite}/5 Ascension.`, 'big')

  if (inf.effect) applyEffects(state, inf.effect, inst.owner, inst, events)
  if (inf.backlash) applyEffects(state, inf.backlash, inst.owner, inst, events)

  if (p.infinite >= 5) {
    state.winner = inst.owner
    state.winType = 'ascension'
    state.phase = 'ended'
    events.push(FX('ascend', zoneOf(inst.owner), { big: true, text: 'ASCENSION' }))
    pushLog(state, `${p.name} ASCENDS. Reality folds like cheap origami.`, 'big')
  }
}

// ───────────────────────────── turn flow ─────────────────────────────

function startTurn(state: GameState, events: FxEvent[]) {
  const p = state.players[state.active]
  p.fieldsPlayed = 0
  p.braneSpent = false
  p.plays = 0

  for (const c of p.battlefield) {
    if (c.frozen) {
      c.frozen = false
      c.tapped = true
    } else {
      c.tapped = false
    }
    c.sick = false
  }
  state.attackers = []
  state.phase = 'main'

  pushLog(state, `— Turn ${state.turn} · ${p.name} —`, p.id === 0 ? 'you' : 'them')
  drawCards(state, p.id, 1, events)

  // Emergent Life: the board is a one-dimensional cellular automaton. A card grows
  // by its live neighbours, up to its printed cap. Fields are not cells: they sit
  // between cards without interrupting the chain, so adjacency means "the nearest
  // non-Field card on each side in play order". (Measuring strict row adjacency made
  // the mechanic fire almost never, because a Field is played every turn.)
  {
    const row = p.battlefield
    const liveNeighbours = (i: number) => {
      let live = 0
      for (let j = i - 1; j >= 0; j--) {
        if (row[j].def.type === 'Field') continue
        live += 1
        break
      }
      for (let j = i + 1; j < row.length; j++) {
        if (row[j].def.type === 'Field') continue
        live += 1
        break
      }
      return live
    }
    for (let i = 0; i < row.length; i++) {
      const c = row[i]
      if (!c.def.grow) continue
      const live = liveNeighbours(i)
      const gain = Math.min(c.def.grow, live)
      if (gain <= 0) continue
      c.buffPower += gain
      c.buffToughness += gain
      events.push(FX('buff', boardOf(c.owner), { cardName: c.def.name, text: `+${gain}/+${gain}` }))
      pushLog(
        state,
        `${c.def.name} grows +${gain}/+${gain} from ${live} live neighbour${live > 1 ? 's' : ''}.`,
        c.owner === 0 ? 'you' : 'them',
      )
    }
  }

  // Foam Fluctuations: borrowed energy leaks one counter per turn, and at zero the
  // card falls back into the vacuum. A steady card holds the loan open.
  const steady = p.battlefield.some((c) => c.def.steady)
  for (const c of [...p.battlefield]) {
    if (!c.def.fluct || c.fluct <= 0 || steady) continue
    c.fluct -= 1
    // Shrinking must not retro-kill: damage taken at the larger body size sheds
    // with the counters, so a fluctuation fades rather than dying to arithmetic.
    c.damage = Math.max(0, c.damage - 1)
    if (c.fluct > 0) {
      pushLog(state, `${c.def.name} loses a fluctuation (${c.fluct} left).`, 'system')
      continue
    }
    p.battlefield = p.battlefield.filter((x) => x.uid !== c.uid)
    p.graveyard.push(c)
    events.push(FX('death', boardOf(c.owner), { cardName: c.def.name }))
    pushLog(state, `${c.def.name} fluctuates back into the vacuum.`, 'kill')
    if (c.def.onDeath) applyEffects(state, c.def.onDeath, c.owner, c, events)
  }

  // entropy counters
  for (const c of [...p.battlefield]) {
    if (!c.def.entropy) continue
    c.counters += 1
    if (c.counters === c.def.entropy.at) {
      events.push(FX('infinite', boardOf(c.owner), { cardName: c.def.name, text: `Δ ${c.counters}` }))
      pushLog(state, `${c.def.name} reaches ${c.def.entropy.at} Entropy.`, 'big')
      applyEffects(state, c.def.entropy.effect, c.owner, c, events)
    }
  }

  // Cosmic Strings: Tension climbs every upkeep and releases at the threshold.
  // Unlike Entropy it does not sit at the top — it snaps, pays out and resets, so
  // the same string can fire repeatedly if you can keep it alive.
  for (const c of [...p.battlefield]) {
    if (!c.def.tension) continue
    c.counters += 1
    if (c.counters >= c.def.tension.at) {
      events.push(FX('infinite', boardOf(c.owner), { cardName: c.def.name, text: `⟲ ${c.counters}` }))
      pushLog(state, `${c.def.name} snaps at ${c.def.tension.at} Tension.`, 'big')
      c.counters = 0
      applyEffects(state, c.def.tension.effect, c.owner, c, events)
    }
  }

  // Landscape Decay: each front hits the enemy card at its position, then walks one
  // further down their line. A Vacuum in the bank is eaten, which makes the front
  // deeper for good — the only way to spend a branch that was going to collapse.
  {
    const foe = state.players[(1 - p.id) as 0 | 1]
    for (const c of [...p.battlefield]) {
      if (!c.def.decay || c.frozen) continue
      const line = foe.battlefield.filter((x) => x.def.type !== 'Field')
      const dmg = c.def.decay + c.amp
      if (line.length > 0) {
        const target = line[Math.min(c.wave, line.length - 1)]
        damageAnomaly(state, target, dmg, events)
        pushLog(state, `${c.def.name} decays space at ${target.def.name} for ${dmg}.`, p.id === 0 ? 'you' : 'them')
      } else {
        damagePlayer(state, foe.id, dmg, events)
        pushLog(state, `${c.def.name} decays the vacuum itself for ${dmg}.`, p.id === 0 ? 'you' : 'them')
      }
      c.wave = line.length > 0 ? (c.wave + 1) % line.length : 0
      if (p.vacua > 0 && c.amp < 4) {
        p.vacua -= 1
        c.amp += 1
        events.push(FX('buff', boardOf(c.owner), { cardName: c.def.name, text: `DEPTH ${c.def.decay + c.amp}` }))
        pushLog(
          state,
          `${c.def.name} eats a Vacuum — the front deepens to ${c.def.decay + c.amp} (${p.vacua}/${VACUA_LIMIT} Vacua left).`,
          'system',
        )
      }
    }
  }

  // Renormalization: a card that stays coarse keeps flowing. At most one neighbour is
  // still a coarse description; a third body stops the flow dead.
  {
    for (const c of [...p.battlefield]) {
      if (!c.def.flow || c.frozen) continue
      const others = p.battlefield.filter((x) => x !== c && x.def.type !== 'Field').length
      if (others > 1) continue
      c.buffPower += c.def.flow
      c.buffToughness += c.def.flow
      events.push(FX('buff', boardOf(c.owner), { cardName: c.def.name, text: `ZOOM +${c.def.flow}/+${c.def.flow}` }))
      pushLog(state, `${c.def.name} zooms out — +${c.def.flow}/+${c.def.flow}.`, p.id === 0 ? 'you' : 'them')
    }
  }

  // upkeep effects
  for (const c of [...p.battlefield]) {
    if (c.def.upkeep) applyEffects(state, c.def.upkeep, c.owner, c, events)
  }

  // Asymptotic Safety: the top of the tower is unstable; below it, a rung settles
  // each turn, so power has to be climbed for, not banked.
  if (p.scale >= SCALE_TOP) {
    p.scale = 0
    pushLog(state, `${p.name}'s scale tower topples — 2 Coherence lost.`, 'big')
    events.push(FX('infinite', boardOf(p.id), { cardName: 'Scale', text: '−2' }))
    applyEffects(state, [{ kind: 'damagePlayer', amount: 2, who: 'self' }], p.id, null, events)
  } else if (p.scale > 0) {
    p.scale -= 1
    pushLog(state, `${p.name}'s scale settles to ${p.scale}.`, 'system')
  }

  // String Landscape: too many branches and the landscape collapses.
  if (p.vacua >= VACUA_LIMIT) {
    p.vacua = 0
    pushLog(state, `${p.name}'s landscape collapses — 2 Coherence lost.`, 'big')
    events.push(FX('infinite', boardOf(p.id), { cardName: 'Vacua', text: '−2' }))
    applyEffects(state, [{ kind: 'damagePlayer', amount: 2, who: 'self' }], p.id, null, events)
  }

  // Supersymmetry breaks: too many unpartnered arrivals and the vacuum pays for it.
  if (p.break >= BREAK_LIMIT) {
    p.break = 0
    pushLog(state, `${p.name} breaks symmetry — 2 Coherence lost.`, 'big')
    events.push(FX('infinite', boardOf(p.id), { cardName: 'Break', text: '−2' }))
    applyEffects(state, [{ kind: 'damagePlayer', amount: 2, who: 'self' }], p.id, null, events)
  }

  // Error Correction: the code measures its own errors every turn. At the floor it
  // corrects one round of them for Coherence and a card; past the threshold the errors
  // outrun the decoder and the whole code cascades, taking the syndrome count as damage.
  if (p.syndromes >= SYNDROME_CASCADE) {
    const lost = p.syndromes
    p.syndromes = 0
    pushLog(state, `${p.name}'s code cascades — ${lost} errors outrun the decoder (${lost} Coherence lost).`, 'big')
    events.push(FX('infinite', boardOf(p.id), { cardName: 'Syndrome', text: `−${lost}` }))
    applyEffects(state, [{ kind: 'damagePlayer', amount: lost, who: 'self' }], p.id, null, events)
  } else if (p.syndromes >= SYNDROME_FLOOR) {
    p.syndromes -= SYNDROME_FLOOR
    pushLog(state, `${p.name} corrects ${SYNDROME_FLOOR} errors — 4 Coherence and a card (${p.syndromes} left).`, 'system')
    events.push(FX('heal', boardOf(p.id), { cardName: 'Correct', text: '+4' }))
    applyEffects(state, [{ kind: 'heal', amount: 4 }, { kind: 'draw', n: 1 }], p.id, null, events)
  }

  checkDeaths(state, events)
  checkWin(state, events)
}

/** Unpartnered Set 3 arrivals allowed before the symmetry collapses. */
export const BREAK_LIMIT = 3

/** Branches Set 4 allows before the landscape collapses. */
export const VACUA_LIMIT = 3

/** Error Correction: at this many Syndrome the code corrects a round at your upkeep. */
export const SYNDROME_FLOOR = 3

/** Error Correction: at this many Syndrome the errors outrun the decoder and cascade. */
export const SYNDROME_CASCADE = 5

export function initGame(opts: {
  playerDeck: string
  aiDeck: string
  playerName: string
  opponentName: string
  hotseat?: boolean
  /** Explicit card lists (draft mode); takes precedence over the deck ids. */
  playerCards?: string[]
  aiCards?: string[]
  /** Optional seed; otherwise a fresh random one is drawn. */
  seed?: number
  /** Difficulty handicap: extra (or missing) starting Coherence per seat. */
  coherenceDelta?: [number, number]
}): StepResult {
  uidSeq = 0
  logSeq = 0
  seedRng(opts.seed ?? Math.floor(Math.random() * 0xffffffff))
  const events: FxEvent[] = []
  const p0 = emptyPlayer(0, opts.playerName || 'You')
  const p1 = emptyPlayer(1, opts.opponentName || 'Opponent')

  const deck0 =
    opts.playerCards ?? expandDeck(DECK_BY_ID[opts.playerDeck] ?? Object.values(DECK_BY_ID)[0])
  const deck1 =
    opts.aiCards ?? expandDeck(DECK_BY_ID[opts.aiDeck] ?? Object.values(DECK_BY_ID)[1])

  p0.deck = shuffle(deck0.map((id) => makeCard(CARD_BY_ID[id], 0)))
  p1.deck = shuffle(deck1.map((id) => makeCard(CARD_BY_ID[id], 1)))

  const state: GameState = {
    turn: 1,
    active: 0,
    phase: 'main',
    players: [p0, p1],
    attackers: [],
    log: [],
    hotseat: Boolean(opts.hotseat),
    attacked: false,
    rng: rngState,
  }

  for (let i = 0; i < OPENING_HAND; i++) {
    p0.hand.push(p0.deck.shift()!)
    p1.hand.push(p1.deck.shift()!)
  }
  // Going second is a real disadvantage at this speed. Balance it with a card
  // for seat two and a little extra stability for seat one.
  p0.maxCoherence += 2
  if (opts.coherenceDelta) {
    p0.maxCoherence += opts.coherenceDelta[0]
    p1.maxCoherence += opts.coherenceDelta[1]
  }
  p0.coherence = p0.maxCoherence
  p1.coherence = p1.maxCoherence
  p1.hand.push(p1.deck.shift()!)

  pushLog(state, 'The Cascade opens. Coherence is finite. Be unreasonable.', 'system')
  startTurn(state, events)
  state.rng = rngState
  return { state, events }
}

// ───────────────────────────── public reducer ─────────────────────────────

export function reduce(prev: GameState, action: Action): StepResult {
  rngState = prev.rng >>> 0
  const out = reduceInner(prev, action)
  out.state.rng = rngState
  return out
}

function reduceInner(prev: GameState, action: Action): StepResult {
  const state = clone(prev)
  const events: FxEvent[] = []
  const me = state.players[state.active]
  const opp = state.players[(1 - state.active) as 0 | 1]

  if (state.winner !== undefined && action.type !== 'endTurn') return { state, events }

  // A branch must be resolved before anything else happens.
  if (state.pendingMode && action.type !== 'chooseMode') return { state, events }

  switch (action.type) {
    case 'playCard': {
      if (state.phase !== 'main') return { state, events }
      const idx = me.hand.findIndex((c) => c.uid === action.uid)
      if (idx === -1) return { state, events }
      const card = me.hand[idx]

      if (card.def.type === 'Field') {
        if (me.fieldsPlayed >= 1) {
          pushLog(state, 'One Field per turn.', 'system')
          return { state, events }
        }
        me.hand.splice(idx, 1)
        card.tapped = false
        card.sick = false
        me.battlefield.push(card)
        me.fieldsPlayed += 1
        events.push(FX('play', boardOf(me.id), { cardName: card.def.name }))
        pushLog(state, `${me.name} plays ${card.def.name}.`, me.id === 0 ? 'you' : 'them')
        return { state, events }
      }

      if (!canAfford(me, card.def.cost)) {
        pushLog(state, `Not enough energy for ${card.def.name}.`, 'system')
        return { state, events }
      }

      // Loop Quantum Gravity: heavy cards are paid for in Area as well as energy.
      if (card.def.areaCost) {
        if (me.area < card.def.areaCost) {
          pushLog(state, `Not enough Area for ${card.def.name}.`, 'system')
          return { state, events }
        }
        me.area -= card.def.areaCost
      }

      // Spin Foam: a vertex is paid for by the faces that meet at it.
      if (card.def.faceCost) {
        if (!faceReady(me, card.def)) {
          pushLog(state, `${card.def.name} needs ${card.def.faceCost} untapped face(s).`, 'system')
          return { state, events }
        }
        for (const face of untappedFaces(me).slice(0, card.def.faceCost)) face.tapped = true
      }

      // Causal Sets: an event cannot arrive before its causal past.
      if (!orderReady(me, card.def)) {
        pushLog(
          state,
          `${card.def.name} needs ${card.def.order} earlier card${(card.def.order ?? 0) > 1 ? 's' : ''} this turn.`,
          'system',
        )
        return { state, events }
      }
      const earlier = me.plays

      payCost(me, card.def.cost)
      me.hand.splice(idx, 1)
      me.plays += 1
      events.push(FX('play', boardOf(me.id), { cardName: card.def.name, big: card.def.rarity === 'Mythic' }))
      pushLog(state, `${me.name} casts ${card.def.name}.`, me.id === 0 ? 'you' : 'them')

      if (card.def.type === 'Anomaly') {
        card.sick = !card.def.keywords?.includes('Haste')
        // Cartan Geometry: a frame that has just been rotated has to settle. The Field
        // comes back, but the body spends its first turn upright already spent.
        if (card.def.holonomy) card.tapped = true
        me.battlefield.push(card)
      } else if (card.def.type === 'LabTech' || card.def.type === 'Theorem') {
        card.sick = false
        me.battlefield.push(card)
      } else {
        me.graveyard.push(card)
      }

      if (card.def.chain) {
        const growth = Math.min(card.def.chain, earlier)
        if (growth > 0) {
          card.buffPower += growth
          card.buffToughness += growth
          events.push(FX('buff', boardOf(me.id), { cardName: card.def.name, text: `+${growth}/+${growth}` }))
          pushLog(
            state,
            `${card.def.name} inherits ${growth} earlier event${growth > 1 ? 's' : ''} — +${growth}/+${growth}.`,
            me.id === 0 ? 'you' : 'them',
          )
        }
      }

      // Asymptotic Safety: arrivals push the tower up, capped at the top.
      if (card.def.climb) {
        const from = me.scale
        me.scale = Math.min(SCALE_TOP, me.scale + card.def.climb)
        if (me.scale !== from) {
          events.push(FX('buff', boardOf(me.id), { cardName: card.def.name, text: `SCALE ${me.scale}` }))
          pushLog(state, `${card.def.name} climbs to Scale ${me.scale}.`, me.id === 0 ? 'you' : 'them')
        }
      }

      if (card.def.area) {
        me.area += card.def.area
        events.push(FX('infinite', boardOf(me.id), { cardName: card.def.name, text: `AREA +${card.def.area}` }))
        pushLog(state, `${card.def.name} banks ${card.def.area} Area (${me.area} total).`, me.id === 0 ? 'you' : 'them')
      }

      // Foam Fluctuations: the body is borrowed, and the loan comes due each turn.
      if (card.def.fluct) {
        card.fluct = card.def.fluct
        events.push(FX('buff', boardOf(me.id), { cardName: card.def.name, text: `FLUX ${card.fluct}` }))
        pushLog(
          state,
          `${card.def.name} fluctuates in with ${card.fluct} counter${card.fluct > 1 ? 's' : ''}.`,
          me.id === 0 ? 'you' : 'them',
        )
      }

      // Twistor Theory: an incident twistor draws a line to one card of its colour.
      if (card.def.line) {
        const mate = me.battlefield.find(
          (c) => c !== card && c.def.type !== 'Field' && c.def.field === card.def.line,
        )
        if (mate) {
          card.buffPower += 1
          card.buffToughness += 1
          mate.buffPower += 1
          mate.buffToughness += 1
          events.push(FX('infinite', boardOf(me.id), { cardName: card.def.name, text: 'LINE' }))
          pushLog(
            state,
            `${card.def.name} is incident on ${mate.def.name} — both +1/+1.`,
            me.id === 0 ? 'you' : 'them',
          )
        } else {
          pushLog(state, `${card.def.name} arrives off-line — no ${card.def.line} card to meet.`, 'system')
        }
      }

      if (card.def.modes?.length) {
        state.pendingMode = {
          player: me.id,
          uid: card.uid,
          cardName: card.def.name,
          modes: card.def.modes.map((m) => m.label),
        }
        pushLog(state, `${card.def.name} branches — choose a vacuum.`, me.id === 0 ? 'you' : 'them')
        events.push(FX('infinite', boardOf(me.id), { cardName: card.def.name, text: 'BRANCH' }))
        return { state, events }
      }

      if (card.def.onPlay) applyEffects(state, card.def.onPlay, me.id, card, events)

      // Supersymmetry Restoration: a heavy arrival stresses the vacuum first, so the
      // debt exists before anything can repair it.
      // Landscape Decay: a branch opened on arrival is fuel for a front, and a step
      // closer to the landscape collapsing.
      if (card.def.vacuaGain) {
        me.vacua += card.def.vacuaGain
        events.push(FX('infinite', boardOf(me.id), { cardName: card.def.name, text: `VACUA +${card.def.vacuaGain}` }))
        pushLog(state, `Vacua ${me.vacua}/${VACUA_LIMIT}: ${card.def.name} opens a branch.`, 'system')
      }

      if (card.def.breakCost) {
        me.break += card.def.breakCost
        events.push(FX('infinite', boardOf(me.id), { cardName: card.def.name, text: `BREAK +${card.def.breakCost}` }))
        pushLog(state, `Break ${me.break}/${BREAK_LIMIT}: ${card.def.name} stresses the vacuum.`, 'system')
      }

      // Renormalization: a coarse cell is one object, not many. A card zooms out when it is
      // the only thing on your board, and still counts as coarse with one neighbour to
      // average over. A wide board is a fine-grained one, and gets nothing.
      if (card.def.zoom) {
        const others = me.battlefield.filter((c) => c !== card && c.def.type !== 'Field').length
        const gain = others === 0 ? card.def.zoom * 2 : others === 1 ? card.def.zoom : 0
        if (gain > 0) {
          card.buffPower += gain
          card.buffToughness += gain
          events.push(FX('buff', boardOf(me.id), { cardName: card.def.name, text: `ZOOM +${gain}/+${gain}` }))
          pushLog(
            state,
            `${card.def.name} arrives ${others === 0 ? 'alone — a coarse cell' : 'at one neighbour'} — +${gain}/+${gain}.`,
            me.id === 0 ? 'you' : 'them',
          )
        }
      }

      // Black Hole Information: the body arrives carrying Information, which only comes back
      // out when the body collapses.
      if (card.def.info) {
        card.counters += card.def.info
        events.push(FX('buff', boardOf(me.id), { cardName: card.def.name, text: `INFO ${card.def.info}` }))
      }

      // Quantum Darwinism: a state that has been copied into the environment arrives with
      // Record counters — the copies that let the same information be read more than once.
      if (card.def.redundant) {
        // The armour is paid for in body: every Record costs one point of toughness, since
        // a body that cannot be killed once does not need to be big.
        card.counters += card.def.redundant
        // Every copy is paid for in body. The price can never take a body below 1 toughness,
        // or it would kill itself on arrival and spend its own records trying to survive.
        {
          const price = Math.min(card.def.redundant, Math.max(0, (card.def.toughness ?? 1) - 1))
          card.buffToughness -= price
        }
      }

      // Causal Dynamics: an event can only affect what is inside its future light cone. In
      // this game that is the nearest enemy card in play order; a breach reaches behind it.
      if (card.def.cone || card.def.breach) {
        const amount = card.def.cone ?? card.def.breach ?? 0
        const foe = state.players[1 - me.id]
        const targets = pickTargets(foe.battlefield, card.def.breach ? 'back' : 'front')
        if (targets.length === 0) {
          damagePlayer(state, (1 - me.id) as 0 | 1, amount, events)
        } else {
          for (const t of targets) damageAnomaly(state, t, amount, events)
          pushLog(
            state,
            card.def.breach
              ? `${card.def.name} breaches the cone for ${amount} on ${targets[0].def.name}.`
              : `${card.def.name} hits ${targets[0].def.name} for ${amount} at the edge of its cone.`,
            me.id === 0 ? 'you' : 'them',
          )
        }
      }

      // Modal Type Theory: a proposition is true when a term inhabits it, and the term is
      // consumed by the proof. Bodies that prove themselves are paid for with your defence.
      if (card.def.prove) {
        const terms = me.battlefield.filter((c) => c.def.token && c.def.name === 'Term')
        if (terms.length >= card.def.prove) {
          const spent = terms.slice(terms.length - card.def.prove)
          const gone = new Set(spent.map((t) => t.uid))
          me.battlefield = me.battlefield.filter((c) => !gone.has(c.uid))
          const g = 2 * card.def.prove
          card.buffPower += g
          card.buffToughness += g
          // The derivation takes a turn: spending your blockers to grow a body you cannot
          // then hide behind is the trade the keyword asks for.
          card.tapped = true
          events.push(FX('infinite', boardOf(me.id), { cardName: card.def.name, text: `PROVED +${g}/+${g}` }))
          pushLog(
            state,
            `${card.def.name} is inhabited by ${card.def.prove} term${card.def.prove === 1 ? '' : 's'} — +${g}/+${g}.`,
            me.id === 0 ? 'you' : 'them',
          )
        }
      }

      // Cartan Geometry: a moving frame lets the same vector be written in a rotated
      // basis, so a spent Field is not spent for good.
      if (card.def.holonomy) {
        const tapped = me.battlefield.filter((f) => f.def.type === 'Field' && f.tapped)
        const freed = tapped.slice(0, card.def.holonomy)
        for (const f of freed) f.tapped = false
        if (freed.length > 0) {
          events.push(FX('infinite', boardOf(me.id), { cardName: card.def.name, text: `HOLONOMY ${freed.length}` }))
          pushLog(state, `${card.def.name} closes a loop — ${freed.length} Field${freed.length === 1 ? '' : 's'} untaps.`, me.id === 0 ? 'you' : 'them')
        }
      }

      // Error Correction: a card that measures errors puts counters on you, and a
      // corrector takes them off. The counters are the set's currency, not the card's.
      if (card.def.syndrome) {
        me.syndromes += card.def.syndrome
        events.push(FX('infinite', boardOf(me.id), { cardName: card.def.name, text: `SYN +${card.def.syndrome}` }))
        pushLog(state, `Syndrome ${me.syndromes}/${SYNDROME_CASCADE}: ${card.def.name} measures errors.`, 'system')
      }

      if (card.def.stabilize) {
        const cleared = Math.min(me.syndromes, card.def.stabilize)
        me.syndromes -= cleared
        if (cleared > 0) drawCards(state, me.id, 1, events)
        events.push(FX('heal', boardOf(me.id), { cardName: card.def.name, text: `CLEAR ${cleared}` }))
        pushLog(
          state,
          cleared > 0
            ? `${card.def.name} stabilizes ${cleared} error${cleared === 1 ? '' : 's'} and draws a card (${me.syndromes}/${SYNDROME_CASCADE} left).`
            : `${card.def.name} finds the code already clean.`,
          me.id === 0 ? 'you' : 'them',
        )
      }

      // Supersymmetry Break: a partner arriving next to its other half strengthens both.
      if (card.def.partnerField && card.def.type === 'Anomaly') {
        const mate = me.battlefield.find(
          (c) => c !== card && c.def.partnerField === card.def.partnerField && c.def.type === 'Anomaly',
        )
        if (mate) {
          card.buffPower += 1
          card.buffToughness += 1
          mate.buffPower += 1
          mate.buffToughness += 1
          events.push(FX('infinite', boardOf(me.id), { cardName: card.def.name, text: 'Partner' }))
          pushLog(state, `${card.def.name} partners ${mate.def.name} — both +1/+1.`, me.id === 0 ? 'you' : 'them')
        } else {
          me.break += 1
          pushLog(state, `Break ${me.break}/${BREAK_LIMIT}: ${card.def.name} arrives unpartnered.`, 'system')
        }
      }

      // Supersymmetry Restoration: repair spends whatever Break is standing and pays
      // the Anomaly a point of body for each counter it actually removed.
      if (card.def.repair) {
        const removed = Math.min(me.break, card.def.repair)
        me.break -= removed
        if (card.def.type === 'Anomaly' && removed > 0) {
          card.buffPower += removed * 2
          card.buffToughness += removed * 2
        }
        events.push(FX('heal', boardOf(me.id), { cardName: card.def.name, text: `RESTORE ${removed}` }))
        pushLog(
          state,
          removed > 0
            ? `${card.def.name} repairs ${removed} Break${card.def.type === 'Anomaly' ? ` — +${removed * 2}/+${removed * 2}` : ''} (${me.break}/${BREAK_LIMIT} left).`
            : `${card.def.name} finds no Break to repair.`,
          me.id === 0 ? 'you' : 'them',
        )
      }

      // Tensor Networks: an index contracts with the tensor played just before it. That
      // card leaves play and its body — plus the printed bond — becomes part of this one.
      if (card.def.contract) {
        const at = me.battlefield.findIndex((c) => c.uid === card.uid)
        let mateAt = -1
        for (let i = at - 1; i >= 0; i--) {
          if (me.battlefield[i].def.type === 'Field') continue
          mateAt = i
          break
        }
        const mate = mateAt >= 0 ? me.battlefield[mateAt] : null
        if (mate) {
          // Summing over a shared index counts it twice — the absorbed tensor contributes
          // its printed body at double weight. Printed, not current: otherwise a fused card
          // absorbed by the next one doubles its own buffs and the chain snowballs.
          const gainP = (mate.def.power ?? 0) * 2 + card.def.contract
          const gainT = (mate.def.toughness ?? 0) * 2 + card.def.contract
          me.battlefield.splice(mateAt, 1)
          me.graveyard.push(mate)
          events.push(FX('death', boardOf(me.id), { cardName: mate.def.name }))
          pushLog(state, `${mate.def.name} is contracted away.`, 'kill')
          card.bonds += 1
          card.buffPower += gainP
          card.buffToughness += gainT
          events.push(FX('buff', boardOf(me.id), { cardName: card.def.name, text: `+${gainP}/+${gainT}` }))
          pushLog(state, `${card.def.name} contracts ${mate.def.name} — +${gainP}/+${gainT}.`, me.id === 0 ? 'you' : 'them')
          if (mate.def.onDeath) applyEffects(state, mate.def.onDeath, mate.owner, mate, events)
          // Contracting two tensors leaves fewer open indices: the network hands you
          // the next one, so a fuse is card-neutral rather than a 2-for-1 against you.
          drawCards(state, me.id, 1, events)
        } else {
          pushLog(state, `${card.def.name} finds no index to contract.`, 'system')
        }
      }

      if (card.def.infinite && card.def.type === 'Anomaly') triggerInfinite(state, card, events)

      checkDeaths(state, events)
      checkWin(state, events)
      return { state, events }
    }

    case 'chooseMode': {
      const p = state.pendingMode
      if (!p || p.player !== me.id) return { state, events }
      const card = [...me.battlefield, ...me.graveyard].find((c) => c.uid === p.uid)
      const mode = card?.def.modes?.[action.mode ?? 0]
      state.pendingMode = undefined
      if (!card || !mode) return { state, events }
      pushLog(state, `${me.name} takes “${mode.label}”.`, me.id === 0 ? 'you' : 'them')
      applyEffects(state, mode.effects, me.id, card, events)
      if ((action.mode ?? 0) > 0) {
        me.vacua += 1
        if (me.vacua > 0) pushLog(state, `Vacua ${me.vacua}/${VACUA_LIMIT}.`, 'system')
      }
      if (card.def.infinite && card.def.type === 'Anomaly') triggerInfinite(state, card, events)
      checkDeaths(state, events)
      checkWin(state, events)
      return { state, events }
    }

    case 'activate': {
      if (state.phase !== 'main') return { state, events }
      const card = me.battlefield.find((c) => c.uid === action.uid)
      if (!card || card.def.type !== 'LabTech' || card.tapped || !card.def.tapAbility) {
        return { state, events }
      }
      card.tapped = true
      events.push(FX('play', boardOf(me.id), { cardName: card.def.name }))
      pushLog(state, `${me.name} taps ${card.def.name}.`, me.id === 0 ? 'you' : 'them')
      applyEffects(state, card.def.tapAbility, me.id, card, events)
      checkDeaths(state, events)
      checkWin(state, events)
      return { state, events }
    }

    case 'mulligan': {
      // One redraw per player, on turn one, before any permanent is committed.
      if (state.turn !== 1 || state.phase !== 'main' || me.mulliganed) return { state, events }
      if (me.battlefield.some((c) => c.def.type === 'Field')) return { state, events }
      const keep = Math.max(0, me.hand.length - 1)
      me.deck.push(...me.hand)
      me.hand = []
      me.deck = shuffle(me.deck)
      me.mulliganed = true
      drawCards(state, me.id, keep, events)
      events.push(FX('draw', zoneOf(me.id), { text: 'MULLIGAN' }))
      pushLog(state, `${me.name} mulligans — one fewer card.`, me.id === 0 ? 'you' : 'them')
      return { state, events }
    }

    case 'encode': {
      if (state.phase !== 'main') return { state, events }
      const card = me.battlefield.find((c) => c.uid === action.uid)
      if (!card || !canEncode(card)) return { state, events }
      card.tapped = true
      card.proof += 1
      events.push(FX('buff', boardOf(me.id), { cardName: card.def.name, text: `⟐ ${card.proof}` }))
      pushLog(
        state,
        `${me.name} encodes ${card.def.name} — Proof ${card.proof}.`,
        me.id === 0 ? 'you' : 'them',
      )
      return { state, events }
    }

    case 'decode': {
      if (state.phase !== 'main') return { state, events }
      const card = me.battlefield.find((c) => c.uid === action.uid)
      if (!card?.def.decode) return { state, events }
      const cost = card.def.decode.cost
      if (proofTotal(me) < cost) return { state, events }

      let left = cost
      for (const c of [card, ...me.battlefield.filter((x) => x !== card && x.proof > 0)]) {
        const take = Math.min(c.proof, left)
        c.proof -= take
        left -= take
        if (left === 0) break
      }

      events.push(FX('play', boardOf(me.id), { cardName: card.def.name, text: 'DECODE', big: true }))
      pushLog(
        state,
        `${me.name} decodes ${card.def.name} — spends ${cost} Proof.`,
        me.id === 0 ? 'you' : 'them',
      )
      applyEffects(state, card.def.decode.effect, me.id, card, events)
      checkDeaths(state, events)
      checkWin(state, events)
      return { state, events }
    }

    case 'attack': {
      if (state.phase !== 'main' || state.attacked) return { state, events }
      state.phase = 'combat'
      pushLog(state, 'Combat declared.', 'system')
      return { state, events }
    }

    case 'clearAttackers': {
      state.attackers = []
      return { state, events }
    }

    case 'cancelAttack': {
      if (state.phase !== 'combat') return { state, events }
      state.phase = 'main'
      state.attackers = []
      pushLog(state, 'Combat cancelled.', 'system')
      return { state, events }
    }

    case 'confirmAttackers': {
      if (state.phase !== 'combat') return { state, events }
      const chosen = (action.uids ?? state.attackers).filter((u) => {
        const c = me.battlefield.find((x) => x.uid === u)
        return (
          c &&
          c.def.type === 'Anomaly' &&
          !c.tapped &&
          !c.sick &&
          !c.frozen &&
          !c.def.keywords?.includes('Defender')
        )
      })

      const defenders = opp.battlefield.filter(
        (c) => c.def.type === 'Anomaly' && !c.tapped && !c.frozen,
      )

      for (const au of chosen) {
        const attacker = me.battlefield.find((c) => c.uid === au)!
        const { power, toughness } = statsOf(state, attacker)
        const dmgOut = power + (attacker.def.keywords?.includes('Sharp') ? 1 : 0)

        // Phase attackers cannot be blocked at all
        const phased = attacker.def.keywords?.includes('Phase')

        // pick the best available block: survives and kills, then survives, then chump
        let blocker: CardInstance | null = null
        let bestScore = -Infinity
        if (!phased) {
          for (const cand of defenders) {
            const cs = statsOf(state, cand)
            const survives = cs.toughness > dmgOut
            const kills = cs.power >= toughness
            const score = (survives ? 100 : 0) + (kills ? 50 : 0) + cs.toughness - cs.power
            if (score > bestScore) {
              bestScore = score
              blocker = cand
            }
          }
        } else if (defenders.length > 0) {
          events.push(FX('block', boardOf(opp.id), { text: 'PHASED THROUGH' }))
        }

        if (!attacker.def.keywords?.includes('Vigilance')) attacker.tapped = true

        if (blocker) {
          const before = statsOf(state, blocker)
          defenders.splice(defenders.indexOf(blocker), 1)
          events.push(
            FX('block', boardOf(opp.id), { cardName: `${attacker.def.name} ⚔ ${blocker.def.name}` }),
          )
          pushLog(
            state,
            `${attacker.def.name} (${power}/${toughness}) is blocked by ${blocker.def.name} (${before.power}/${before.toughness}).`,
            'system',
          )
          blocker.damage += dmgOut
          attacker.damage += before.power
          events.push(FX('damage', boardOf(opp.id), { amount: dmgOut, cardName: blocker.def.name }))
          events.push(FX('damage', boardOf(me.id), { amount: before.power, cardName: attacker.def.name }))
        } else {
          events.push(
            FX('damage', zoneOf(opp.id), {
              amount: dmgOut,
              big: dmgOut >= 4,
              text: attacker.def.name.toUpperCase(),
            }),
          )
          pushLog(state, `${attacker.def.name} connects for ${dmgOut}.`, me.id === 0 ? 'you' : 'them')
          // Combat damage runs through the same path as effect damage, so branes absorb it.
          damagePlayer(state, opp.id, dmgOut, events)
        }
      }

      state.attackers = []
      state.attacked = true
      state.phase = 'main'

      checkDeaths(state, events)
      checkWin(state, events)
      return { state, events }
    }

    case 'endTurn': {
      if (state.winner !== undefined) return { state, events }
      state.active = (1 - state.active) as 0 | 1
      if (state.active === 0) state.turn += 1
      state.attacked = false
      startTurn(state, events)
      return { state, events }
    }

    case 'aiStep':
      return { state, events }
  }
}

export function validAttackers(state: GameState): CardInstance[] {
  const me = state.players[state.active]
  return me.battlefield.filter(
    (c) =>
      c.def.type === 'Anomaly' &&
      !c.tapped &&
      !c.sick &&
      !c.frozen &&
      !c.def.keywords?.includes('Defender'),
  )
}

export function logLine(text: string): LogEntry {
  return { id: ++logSeq, text }
}
