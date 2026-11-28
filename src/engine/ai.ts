import {
  BREAK_LIMIT, SCALE_TOP, SYNDROME_CASCADE, SYNDROME_FLOOR, VACUA_LIMIT, canAfford, canDecode, canEncode,
  orderReady, proofTotal, statsOf,
  faceReady, totalCost, validAttackers,
} from './engine'
import type { Action, CardInstance, GameState } from '../types'

function scoreCard(state: GameState, card: CardInstance, meId: 0 | 1): number {
  const def = card.def
  let score = 10

  if (def.partnerField) {
    // Supersymmetry Break: chase the pairing, and never volunteer the third Break.
    const mate = state.players[meId].battlefield.some(
      (c) => c.def.type === 'Anomaly' && c.def.partnerField === def.partnerField,
    )
    if (mate) score += 9
    else if (state.players[meId].break >= BREAK_LIMIT - 1) score -= 18
  }

  if (def.brane && state.players[meId].coherence <= 18) score += 7
  if (def.area) score += 8
  if (def.areaCost && state.players[meId].area >= def.areaCost) score += 6

  // Causal Sets: a card with a past is worth more than one without.
  if (def.order) score += def.order * 3
  if (def.chain) score += state.players[meId].plays * 4

  // Asymptotic Safety: a scaling body is only worth its cost at altitude, and
  // climbing into the unstable top rung is a poor trade at low Coherence.
  const scale = state.players[meId].scale
  if (def.climb) score += scale + def.climb >= SCALE_TOP && state.players[meId].coherence <= 12 ? 1 : 8
  if (def.scaled) score += scale * 5 - (scale === 0 ? 3 : 0)

  // Twistor Theory: a span wants a wide board, a line wants one specific colour.
  if (def.span) {
    const colours = new Set(
      state.players[meId].battlefield.filter((c) => c.def.type !== 'Field').map((c) => c.def.field),
    )
    score += Math.min(def.span, colours.size) * 6
  }
  if (def.line) {
    const mate = state.players[meId].battlefield.some(
      (c) => c.def.type !== 'Field' && c.def.field === def.line,
    )
    score += mate ? 9 : -5
  }

  // Spin Foam: a vertex wants a mixed board, a face cost wants spare support.
  if (def.vertex) {
    const kinds = new Set(
      state.players[meId].battlefield.filter((c) => c.def.type !== 'Field').map((c) => c.def.type),
    )
    score += Math.min(def.vertex, kinds.size) * 6
  }
  if (def.faceCost) score += faceReady(state.players[meId], def) ? 4 : -20
  // Foam Fluctuations: borrowed body is tempo now, and a steady card keeps it.
  if (def.fluct) score += def.fluct * 3
  if (def.steady) {
    score += state.players[meId].battlefield.some((c) => c.def.fluct) ? 9 : 1
  }
  // Emergent Life: growth is worthless without a neighbour, so the empty board is
  // the whole trick — a grow card wants a non-Field card played just before it.
  if (def.grow) {
    const mine = state.players[meId].battlefield
    const last = mine[mine.length - 1]
    score += 6 + (last && last.def.type !== 'Field' ? 8 : -4)
  }

  // Supersymmetry Restoration: a repair is a burst only if the bank is not empty,
  // and a break cost is debt that may tip the player into a collapse.
  if (def.breakCost) {
    score -= state.players[meId].break + def.breakCost >= BREAK_LIMIT ? 14 * def.breakCost : 4 * def.breakCost
  }
  if (def.repair) {
    const banked = Math.min(def.repair, state.players[meId].break)
    score += banked * (def.type === 'Anomaly' ? 12 : 8) + (banked === 0 ? -4 : 0)
  }

  // Landscape Decay: a front is repeatable damage, and a Vacuum both deepens it and
  // walks the landscape toward its collapse.
  if (def.decay) {
    const foes = state.players[(1 - meId) as 0 | 1].battlefield.filter((c) => c.def.type !== 'Field').length
    score += 6 + Math.min(foes, 3) * 3 + state.players[meId].vacua * 2
  }
  if (def.vacuaGain) {
    // Vacua are only debt if nothing is drinking them: with a front on the board a
    // branch is fuel that deepens the wave and leaves the landscape standing.
    const fed = state.players[meId].battlefield.some((c) => Boolean(c.def.decay))
    const risky = state.players[meId].vacua + def.vacuaGain >= VACUA_LIMIT
    score -= risky ? (fed ? 2 : 12) : 2
    if (fed) score += def.vacuaGain * 6
  }

  // Tensor Networks: a contract is worth the body it can eat; with nothing to eat it
  // is an overpriced body and the AI should not volunteer it.
  if (def.contract) {
    const row = state.players[meId].battlefield.filter((c) => c.def.type !== 'Field')
    const last = row[row.length - 1]
    if (last) score += 4 + def.contract * 3 + Math.min(3, row.length) * 2
    else score -= 14
  }

  // Error Correction: measured errors are tempo now and a correction later, but the
  // cascade is a hard line — the AI must not walk into it voluntarily.
  if (def.syndrome) {
    const after = state.players[meId].syndromes + def.syndrome
    if (after >= SYNDROME_CASCADE) score -= 26 * def.syndrome
    else if (after >= SYNDROME_FLOOR) score += 7 + def.syndrome * 2
    else score += 3
  }
  if (def.stabilize) {
    const banked = Math.min(def.stabilize, state.players[meId].syndromes)
    score += banked * 6 + (banked > 0 ? 5 : -5)
    if (state.players[meId].syndromes >= SYNDROME_CASCADE - 1) score += 12
  }

  // Renormalization: a zoom is worth the gap it lands in, so a card is best when the
  // board is already behind — and worthless when it is ahead.
  if (def.zoom) {
    const mine = state.players[meId].battlefield.filter((c) => c.def.type !== 'Field').length
    score += mine === 0 ? def.zoom * 9 : mine === 1 ? def.zoom * 5 : -10
  }
  if (def.flow) {
    const mine = state.players[meId].battlefield.filter((c) => c.def.type !== 'Field').length
    score += mine <= 1 ? 7 + def.flow * 4 : -8
  }

  // Quantum Darwinism: a Record is a hit the opponent has to spend twice.
  if (def.redundant) score += 4 * def.redundant
  // Information pays out on death, so it is worth less than a record: the body has to go.
  if (def.info) score += 2.5 * def.info

  // Causal Dynamics: cone damage is worth more when it clears the front and less when the
  // opponent has nothing in reach (then it is a face hit).
  if (def.cone || def.breach) {
    const foe = state.players[(1 - meId) as 0 | 1]
    const hasBody = foe.battlefield.some((c) => c.def.type === 'Anomaly')
    score += hasBody ? 3 * (def.cone ?? def.breach ?? 0) : 4
  }

  // Modal Type Theory: a proof is only as good as the terms on the board, and it costs
  // those terms their blocking.
  if (def.prove) {
    const terms = state.players[meId].battlefield.filter((c) => c.def.token && c.def.name === 'Term').length
    score += terms >= def.prove ? 6 * def.prove : -4
  }

  // Cartan Geometry: an untap is only worth something if it unlocks a play, so it is
  // priced by how much tapped mana it frees.
  if (def.holonomy) {
    const tapped = state.players[meId].battlefield.filter((c) => c.def.type === 'Field' && c.tapped).length
    score += Math.min(tapped, def.holonomy) * 5
  }

  // Modal HoTT: a body is worth what it can prove — same-cost friends.
  if (def.equal) {
    const cost = totalCost(def.cost)
    const same = state.players[meId].battlefield.filter(
      (c) => c.def.type === 'Anomaly' && totalCost(c.def.cost) === cost,
    ).length
    score += Math.min(def.equal, same) * 6
  }

  if (def.type === 'Anomaly') {
    score += ((def.power ?? 0) + (def.toughness ?? 0)) * 3
    if (def.keywords?.includes('Phase')) score += 6
    if (def.keywords?.includes('Haste')) score += 4
    if (def.keywords?.includes('Defender')) score -= 2
    if (def.infinite) score += 14
    if (def.entropy) score += 5
  } else if (def.type === 'Equation') {
    score += 8
    if (def.id === 'eq_singularity') score += 10
    if (def.id === 'eq_decohere') score += 4
  } else if (def.type === 'Theorem') {
    score += def.aura ? Math.abs(def.aura.power + def.aura.toughness) * 8 + 10 : 12
  } else if (def.type === 'LabTech') {
    score += 6
  }

  // don't clog hand with draw
  if (def.onPlay?.some((e) => e.kind === 'draw') && state.players[meId].hand.length >= 6) {
    score -= 12
  }
  // if lethal is close, favour face damage
  const opp = state.players[(1 - meId) as 0 | 1]
  if (opp.coherence <= 6) {
    const burst = def.onPlay?.some(
      (e) => e.kind === 'damagePlayer' && e.who !== 'self',
    )
    if (burst) score += 20
  }
  return score
}

export type Difficulty = 'gentle' | 'standard' | 'brutal'

/** One decision per call so the UI can animate each step. */
export function aiNextAction(
  state: GameState,
  difficulty: Difficulty = 'standard',
  seat: 0 | 1 = 1,
): Action | null {
  // Branches must be resolved first. Prefer the stronger (second) mode unless it
  // would tip the AI into a collapse it cannot afford.
  if (state.pendingMode) {
    const p = state.players[state.pendingMode.player]
    return { type: 'chooseMode', mode: p.vacua >= 1 ? 0 : 1 }
  }
  if (state.winner !== undefined) return null
  if (state.active !== seat) return null

  const me = state.players[seat]
  const opp = state.players[(1 - seat) as 0 | 1]

  if (state.phase === 'combat') {
    const attackers = validAttackers(state)
    return { type: 'confirmAttackers', uids: attackers.map((c) => c.uid) }
  }

  // Brutal: take the kill the moment it is truly on the table — blockers eat damage,
  // so only go early when the swing punches through the whole defensive board.
  if (difficulty === 'brutal' && !state.attacked) {
    const damage = validAttackers(state).reduce((sum, c) => sum + statsOf(state, c).power, 0)
    const blockers = opp.battlefield.filter(
      (c) => c.def.type === 'Anomaly' && !c.tapped,
    )
    const absorb = blockers.reduce((sum, c) => sum + statsOf(state, c).toughness, 0)
    if (damage > 0 && damage >= opp.coherence + absorb) return { type: 'attack' }
  }

  // 0. redraw a genuinely bad opening hand, once
  if (
    difficulty !== 'gentle' &&
    state.turn === 1 &&
    !me.mulliganed &&
    me.battlefield.length === 0 &&
    me.hand.length > 2
  ) {
    const quality =
      me.hand.reduce((sum, c) => sum + scoreCard(state, c, seat), 0) / me.hand.length
    if (quality < (difficulty === 'brutal' ? 14 : 16)) return { type: 'mulligan' }
  }

  // 1. a Field, if we haven't played one
  if (me.fieldsPlayed < 1) {
    const field = me.hand.find((c) => c.def.type === 'Field')
    if (field) return { type: 'playCard', uid: field.uid }
  }

  // 2. untapped Lab Techs
  const tech = me.battlefield.find(
    (c) => c.def.type === 'LabTech' && !c.tapped && Boolean(c.def.tapAbility),
  )
  if (tech) return { type: 'activate', uid: tech.uid }

  // 3. spend Proof that is already banked
  if (difficulty !== 'gentle') {
    const decoder = me.battlefield.find((c) => canDecode(me, c))
    if (decoder) return { type: 'decode', uid: decoder.uid }
  }

  // 4. best affordable non-field card (Gentle takes the cheapest instead)
  const playable = me.hand
    .filter(
      (c) =>
        c.def.type !== 'Field' &&
        canAfford(me, c.def.cost) &&
        (c.def.areaCost ?? 0) <= me.area &&
        faceReady(me, c.def) &&
        orderReady(me, c.def),
    )
    .sort((a, b) =>
      difficulty === 'gentle'
        ? a.def.cost >= b.def.cost
          ? 1
          : -1
        : scoreCard(state, b, seat) - scoreCard(state, a, seat),
    )
  if (playable.length > 0) {
    return { type: 'playCard', uid: playable[0].uid }
  }

  // Proof is only worth banking if something on board can spend it.
  const wantsProof =
    proofTotal(me) < 6 && me.battlefield.some((c) => Boolean(c.def.decode))

  // 5. with two or more attackers, tap the weakest to bank Proof and swing with the rest
  if (difficulty !== 'gentle' && !state.attacked && wantsProof) {
    const attackers = validAttackers(state)
    if (attackers.length >= 2) {
      const encoders = attackers
        .filter((c) => canEncode(c))
        .sort((a, b) => statsOf(state, a).power - statsOf(state, b).power)
      if (encoders.length > 0) return { type: 'encode', uid: encoders[0].uid }
    }
  }

  // 6. attack — Gentle only swings with a crowd or a nearly-broken opponent
  if (!state.attacked && validAttackers(state).length > 0) {
    const ready = difficulty !== 'gentle' || opp.coherence <= 12 || validAttackers(state).length >= 3
    if (ready) return { type: 'attack' }
  }

  // 7. bank Proof with anything that cannot attack this turn
  if (wantsProof && validAttackers(state).length === 0) {
    const encoder = me.battlefield.find((c) => canEncode(c))
    if (encoder) return { type: 'encode', uid: encoder.uid }
  }

  // 8. pass
  return { type: 'endTurn' }
}

/** Rough board read, used for the "AI is thinking" flourish and future difficulty. */
export function boardPower(state: GameState, id: 0 | 1): number {
  return state.players[id].battlefield
    .filter((c) => c.def.type === 'Anomaly')
    .reduce((sum, c) => {
      const s = statsOf(state, c)
      return sum + s.power + s.toughness
    }, 0)
}
