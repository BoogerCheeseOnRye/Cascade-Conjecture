import { CARD_TYPES, FIELD_TYPES, canPayCost, payCost, resolveBacklash, calculateCost, createCardInstance } from './cards.js'
import { createPlayer, drawCard, untapAll, resetSummoningSickness } from './player.js'
import { buildDeck } from './deck.js'

const PHASE = {
  MAIN1: 'main1',
  DECLARE_ATTACKERS: 'declare_attackers',
  DECLARE_BLOCKERS: 'declare_blockers',
  MAIN2: 'main2'
}

class Game {
  constructor(deck1, deck2, isHotseat = false, player1Name = 'You', player2Name = 'AI') {
    this.players = [
      createPlayer(player1Name, deck1, true),
      createPlayer(player2Name, deck2, false)
    ]

    if (isHotseat) {
      this.players[0].name = player1Name || 'Player 1'
      this.players[1].name = player2Name || 'Player 2'
      this.players[1].isHuman = true
    }

    this.currentPlayerIndex = 0
    this.phase = PHASE.MAIN1
    this.turn = 1
    this.log = []
    this.isHotseat = isHotseat
    this.gameOver = false
    this.actionPending = false
    this.pendingAttackers = []
    this.axiomsInPlay = []
    this.autoBlockTimer = null

    this.startGame()
  }

  get currentPlayer() { return this.players[this.currentPlayerIndex] }
  get opponent() { return this.players[1 - this.currentPlayerIndex] }

  startGame() {
    for (const p of this.players) {
      drawCard(p, 5)
    }
    this.addLog('Conjecture Cascade — Game started!')
    this.addLog('---')
    this.startTurn()
  }

  startTurn() {
    const p = this.currentPlayer
    const o = this.opponent

    // Skip turn if needed
    if (p.skipNextTurn) {
      p.skipNextTurn = false
      this.addLog(`${p.name} loses their turn!`)
      this.endTurn()
      return
    }

    untapAll(p)
    resetSummoningSickness(p)
    this.phase = PHASE.MAIN1

    // Draw a card
    drawCard(p, 1)
    this.addLog(`--- Turn ${this.turn}: ${p.name} ---`)
    this.addLog(`${p.name} draws a card.`)

    // Active player generates mana from fields
    for (const card of p.battlefield) {
      if (card.type === 'field' && !card.tapped) {
        card.tapped = true
        p.mana[card.field] = (p.mana[card.field] || 0) + 1
      }
    }

    // Lab techs with passive generation
    for (const card of p.battlefield) {
      if (card.type === CARD_TYPES.LAB_TECH && card.ability?.type === 'tap_add' && !card.tapped) {
        card.tapped = true
        const field = card.ability.field
        const val = card.ability.value
        p.mana[field] = (p.mana[field] || 0) + val
      }
    }

    const totalMana = FIELD_TYPES.reduce((s, f) => s + (p.mana[f] || 0), 0) + (p.mana.any || 0)
    this.addLog(`${p.name} has ${totalMana} energy (${FIELD_TYPES.filter(f => p.mana[f] > 0).map(f => `${p.mana[f]}${f[0].toUpperCase()}`).join(' ') || 'none'}).`)

    // Ongoing axiom effects
    this.resolveAxiomEffects()

    this.actionPending = true
  }

  endTurn() {
    const p = this.currentPlayer
    this.actionPending = false

    // Reset mana
    for (const f of FIELD_TYPES) p.mana[f] = 0
    p.mana.any = 0
    p.fieldsPlayed = 0

    this.currentPlayerIndex = 1 - this.currentPlayerIndex
    this.turn++
    this.startTurn()
  }

  // --- Playing Cards ---

  playCard(cardUID) {
    if (this.gameOver) return false
    if (this.phase !== PHASE.MAIN1 && this.phase !== PHASE.MAIN2) return false
    if (!this.actionPending) return false

    const p = this.currentPlayer
    const o = this.opponent
    const idx = p.hand.findIndex(c => c.uid === cardUID)
    if (idx === -1) return false

    const card = p.hand[idx]

    // Field cards
    if (card.type === 'field') {
      if (p.fieldsPlayed >= p.maxFieldsPerTurn) {
        this.addLog('Can only play one Field per turn.')
        return false
      }
      if (p.battlefield.filter(c => c.type === 'field').length >= 8) {
        this.addLog('Maximum fields in play.')
        return false
      }
      p.hand.splice(idx, 1)
      card.tapped = false
      p.battlefield.push(card)
      p.fieldsPlayed++
      this.addLog(`${p.name} plays ${card.name}.`)
      return true
    }

    // Non-field cards - check cost
    if (!canPayCost(p, card.cost)) {
      this.addLog(`Not enough energy to cast ${card.name}.`)
      return false
    }

    payCost(p, card.cost)
    p.hand.splice(idx, 1)
    this.addLog(`${p.name} casts ${card.name}.`)

    switch (card.type) {
      case CARD_TYPES.ANOMALY:
        this.playAnomaly(card, p, o)
        break
      case CARD_TYPES.LAB_TECH:
        this.playLabTech(card, p, o)
        break
      case CARD_TYPES.THEOREM:
        this.playTheorem(card, p, o)
        break
      case CARD_TYPES.AXIOM:
        this.playAxiom(card, p, o)
        break
    }

    this.checkGameOver()
    return true
  }

  playAnomaly(card, p, o) {
    card.summoningSick = true
    card.tapped = false
    p.battlefield.push(card)
    this.addLog(`${card.name} enters the battlefield.`)

    // Trigger infinite abilities
    if (card.ability?.type === 'infinite') {
      this.triggerInfinite(card, p, o)
    }
    if (card.ability?.type === 'fluctuation') {
      this.triggerFluctuation(card, p, o)
    }
  }

  playLabTech(card, p, o) {
    card.summoningSick = true
    card.tapped = false
    p.battlefield.push(card)
    this.addLog(`${card.name} deployed.`)

    if (card.ability?.type === 'infinite') {
      this.triggerInfinite(card, p, o)
    }
  }

  playTheorem(card, p, o) {
    // Resolve immediately then go to graveyard
    this.resolveTheoremEffect(card, p, o)

    if (card.ability?.type === 'infinite') {
      this.triggerInfinite(card, p, o)
    }

    // Handle backlash from theorem resolution
    if (card.backlash) {
      resolveBacklash(card, p, o, this)
    }

    // Theorems go to graveyard
    p.graveyard.push(card)
    this.checkGameOver()
  }

  playAxiom(card, p, o) {
    card.tapped = false
    p.battlefield.push(card)
    this.axiomsInPlay.push(card)
    this.addLog(`${card.name} becomes an axiom.`)
    this.checkGameOver()
  }

  // --- Combat ---

  startCombat() {
    if (this.phase !== PHASE.MAIN1) return
    this.phase = PHASE.DECLARE_ATTACKERS
    this.pendingAttackers = []
    this.addLog(`${this.currentPlayer.name} moves to combat.`)
  }

  confirmAttackers(attackerUIDs) {
    if (this.phase !== PHASE.DECLARE_ATTACKERS) return false

    const p = this.currentPlayer
    p.declaredAttackers = []
    this.pendingAttackers = []

    for (const uid of attackerUIDs) {
      const card = p.battlefield.find(c => c.uid === uid)
      if (card && card.type === CARD_TYPES.ANOMALY && !card.tapped && !card.summoningSick) {
        card.tapped = true
        p.declaredAttackers.push(card)
      }
    }

    if (p.declaredAttackers.length > 0) {
      this.addLog(`${p.name} attacks with ${p.declaredAttackers.map(c => c.name).join(', ')}.`)
    } else {
      this.addLog(`${p.name} skips combat.`)
      this.finishCombat()
      return true
    }

    this.phase = PHASE.DECLARE_BLOCKERS

    if (!this.opponent.isHuman) {
      if (this.autoBlockTimer) clearTimeout(this.autoBlockTimer)
      this.autoBlockTimer = setTimeout(() => {
        this.autoBlockTimer = null
        this.autoBlock()
      }, 300)
    }

    return true
  }

  declareBlockers(blockerMap) {
    if (this.phase !== PHASE.DECLARE_BLOCKERS) return
    const o = this.opponent

    for (const [attUID, blockerUIDs] of Object.entries(blockerMap)) {
      const att = this.currentPlayer.declaredAttackers.find(a => a.uid === attUID)
      if (!att) continue
      for (const buid of blockerUIDs) {
        const blocker = o.battlefield.find(b => b.uid === buid)
        if (blocker && blocker.type === CARD_TYPES.ANOMALY && !blocker.tapped) {
          blocker.tapped = true
          blocker.blocking = attUID
          att.blockedBy.push(buid)
        }
      }
    }
    this.resolveCombat()
  }

  autoBlock() {
    const p = this.currentPlayer
    const o = this.opponent
    const attackers = p.declaredAttackers
    const blockers = o.battlefield.filter(c => c.type === CARD_TYPES.ANOMALY && !c.tapped)

    const map = {}
    for (const att of attackers) {
      const sorted = [...blockers].sort((a, b) => a.toughness - b.toughness)
      const best = sorted.find(b => b.toughness > att.power || b.power >= att.toughness) || sorted[0]
      if (best) {
        if (!map[att.uid]) map[att.uid] = []
        map[att.uid].push(best.uid)
        const idx = blockers.indexOf(best)
        if (idx >= 0) blockers.splice(idx, 1)
      }
    }
    this.declareBlockers(map)
  }

  resolveCombat() {
    const p = this.currentPlayer
    const o = this.opponent

    for (const att of p.declaredAttackers) {
      if (att.blockedBy.length === 0) {
        const dmg = att.power
        o.coherence = Math.max(0, o.coherence - dmg)
        this.addLog(`${att.name} deals ${dmg} damage.`)
      } else {
        for (const buid of att.blockedBy) {
          const blocker = o.battlefield.find(b => b.uid === buid)
          if (!blocker) continue
          blocker.damage += att.power
          att.damage += blocker.power
          this.addLog(`${att.name} ↔ ${blocker.name}: ${att.power}/${blocker.power}.`)
        }
      }
    }

    this.checkAlive()
    this.checkGameOver()
    if (this.gameOver) return
    this.finishCombat()
  }

  finishCombat() {
    const p = this.currentPlayer
    p.declaredAttackers = []
    this.pendingAttackers = []

    for (const card of [...p.battlefield, ...this.opponent.battlefield]) {
      card.blocking = null
      card.blockedBy = []
    }

    this.phase = PHASE.MAIN2
    this.addLog(`${p.name}'s second main phase.`)
    this.actionPending = true
  }

  checkAlive() {
    for (const p of this.players) {
      p.battlefield = p.battlefield.filter(c => {
        if (c.type !== CARD_TYPES.ANOMALY) return true
        const alive = c.toughness - c.damage > 0
        if (!alive) {
          c.tapped = false
          c.damage = 0
          p.graveyard.push(c)
          this.addLog(`${c.name} dies.`)
        }
        return alive
      })
    }
  }

  // --- Ability Resolution ---

  triggerInfinite(card, p, o) {
    p.infiniteCount++
    this.addLog(`∞ ${card.name} triggers Infinite! (${p.infiniteCount} total)`)

    // Check Ascension win
    if (p.infiniteCount >= 5) {
      this.addLog(`${p.name} triggered 5+ Infinite effects — ASCENSION WIN!`)
      this.gameOver = true
      return
    }

    // Resolve the infinite ability
    if (card.ability?.type === 'infinite') {
      const desc = card.ability.desc
      if (desc.includes('Block')) {
        // Already handled in combat
      } else if (desc.includes('tokens')) {
        const handSize = p.hand.length
        for (let i = 0; i < handSize; i++) {
          const token = createCardInstance('bq1')
          token.summoningSick = true
          token.name = 'Dust Token'
          token.basePower = 1
          token.baseToughness = 1
          p.battlefield.push(token)
        }
        this.addLog(`Created ${p.hand.length} Dust Tokens.`)
      } else if (desc.includes('extra card')) {
        if (p.hand.length > 0) {
          const extra = p.hand.pop()
          // Try to play the extra card
          this.addLog(`Hilbert Hotel: ${p.name} gets an extra play.`)
        }
      } else if (desc.includes('Copy')) {
        const anomalies = p.battlefield.filter(c => c.type === CARD_TYPES.ANOMALY && c.uid !== card.uid)
        if (anomalies.length > 0) {
          const target = anomalies[Math.floor(Math.random() * anomalies.length)]
          const copy = createCardInstance(target.id)
          copy.summoningSick = true
          copy.name = target.name + ' (Copy)'
          p.battlefield.push(copy)
          this.addLog(`Banach-Tarski: ${copy.name} created.`)
          if (card.backlash?.alsoExileCopy) {
            resolveBacklash(card, p, o, this)
          }
        }
      } else if (desc.includes('destroy')) {
        const toKill = o.battlefield.filter(c => c.type === CARD_TYPES.ANOMALY && c.power <= 1 && c.toughness <= 1)
        for (const c of toKill) {
          o.graveyard.push(c)
          o.battlefield = o.battlefield.filter(x => x.uid !== c.uid)
        }
        this.addLog(`Destroyed ${toKill.length} small Anomalies.`)
      } else if (desc.includes('skip')) {
        o.skipNextTurn = true
        this.addLog(`Opponent will skip their next turn.`)
      } else if (desc.includes('Double')) {
        // Double damage for this turn
        // Simplified: deal extra
        o.coherence = Math.max(0, o.coherence - 5)
        this.addLog(`Ackermann: extra 5 damage!`)
      } else if (desc.includes('Negate')) {
        // Cancel next backlash on player
        this.addLog(`Paradox Resolver: next backlash negated.`)
      }
    }

    // Trigger backlash
    if (card.backlash) {
      resolveBacklash(card, p, o, this)
    }

    this.checkGameOver()
  }

  triggerFluctuation(card, p, o) {
    const roll = Math.ceil(Math.random() * 6)
    this.addLog(`${card.name} fluctuates: rolled ${roll}.`)

    if (roll >= 3) {
      if (card.id === 'c3_1') {
        if (roll >= 5) {
          const token = createCardInstance('bq1')
          token.summoningSick = true
          token.name = 'Foam Token'
          token.basePower = 1
          token.baseToughness = 1
          p.battlefield.push(token)
          this.addLog('Created a Foam Token!')
        } else {
          o.coherence = Math.max(0, o.coherence - 1)
          this.addLog('Deals 1 damage.')
        }
      } else if (card.id === 'c3_2') {
        // 50% self-destruct
        if (roll % 2 === 0) {
          const oppSmall = o.battlefield.filter(c => c.type === CARD_TYPES.ANOMALY && calculateCost(c.cost) <= 2)
          if (oppSmall.length > 0) {
            const target = oppSmall[Math.floor(Math.random() * oppSmall.length)]
            o.battlefield = o.battlefield.filter(c => c.uid !== target.uid)
            this.addLog(`Annihilates ${target.name}!`)
          }
          p.battlefield = p.battlefield.filter(c => c.uid !== card.uid)
          this.addLog(`${card.name} annihilates itself.`)
        }
      } else if (card.id === 'c3_3') {
        const anomalies = p.battlefield.filter(c => c.type === CARD_TYPES.ANOMALY && c.uid !== card.uid)
        if (anomalies.length >= 2) {
          const dmg = Math.floor(5 / anomalies.length)
          o.coherence = Math.max(0, o.coherence - dmg)
          this.addLog(`Casimir deals ${dmg} damage.`)
        }
      } else if (card.id === 'c3_4') {
        p.coherence = Math.min(p.maxCoherence, p.coherence + 1)
        this.addLog(`Hawking leaks 1 energy.`)
      }
    } else {
      this.addLog(`${card.name} fizzles.`)
    }
  }

  resolveTheoremEffect(card, caster, opponent) {
    const ef = card.effect
    if (!ef) return

    switch (ef.type) {
      case 'damage':
        opponent.coherence = Math.max(0, opponent.coherence - ef.value)
        this.addLog(`${card.name} deals ${ef.value} damage.`)
        break
      case 'tunnel_damage':
        opponent.coherence = Math.max(0, opponent.coherence - ef.value)
        this.addLog(`Quantum Tunneling: ${ef.value} unblockable damage!`)
        break
      case 'debuff_all':
        for (const c of opponent.battlefield) {
          if (c.type === CARD_TYPES.ANOMALY) {
            c.powerBoost -= ef.power
            c.toughnessBoost -= ef.toughness
          }
        }
        this.addLog(`All enemy Anomalies get ${ef.power}/${ef.toughness}.`)
        break
      case 'counter':
        this.addLog(`${card.name} ready to counter.`)
        break
      case 'board_wipe':
        const wiped = opponent.battlefield.filter(c =>
          c.type === CARD_TYPES.ANOMALY && calculateCost(c.cost) <= ef.powerMax
        )
        for (const c of wiped) {
          c.tapped = false
          c.damage = 0
          opponent.graveyard.push(c)
        }
        opponent.battlefield = opponent.battlefield.filter(c => !wiped.includes(c))
        this.addLog(`Omega Collapse destroys ${wiped.length} Anomalies.`)
        break
      case 'reduce':
        const reduced = opponent.battlefield.filter(c => c.type === CARD_TYPES.ANOMALY)
        for (const c of reduced) {
          c.powerBoost -= ef.value
          c.toughnessBoost -= ef.value
        }
        this.addLog(`All enemy Anomalies -${ef.value}/-${ef.value}.`)
        break
      case 'instant_win':
        this.addLog('SINGULARITY IGNITION — Reality folds!')
        this.gameOver = true
        break
      default:
        break
    }
  }

  resolveAxiomEffects() {
    for (const ax of this.axiomsInPlay) {
      if (!this.players.some(p => p.battlefield.includes(ax))) {
        this.axiomsInPlay = this.axiomsInPlay.filter(a => a !== ax)
        continue
      }

      const owner = this.players.find(p => p.battlefield.includes(ax))
      if (!owner) continue

      const ef = ax.effect
      if (ef.type === 'ongoing_buff') {
        for (const c of owner.battlefield) {
          if (c.type === CARD_TYPES.ANOMALY && (!ef.field || c.field === ef.field)) {
            c.powerBoost += ef.power || 0
            c.toughnessBoost += ef.toughness || 0
          }
        }
      }
      if (ef.type === 'ongoing_drain') {
        const opp = this.players.find(p => p !== owner)
        if (opp) {
          opp.coherence = Math.max(0, opp.coherence - ef.value)
          this.addLog(`${ax.name} drains ${ef.value} Coherence.`)
        }
      }
      if (ef.type === 'ongoing_toughness') {
        for (const c of owner.battlefield) {
          if (c.type === CARD_TYPES.ANOMALY) {
            c.toughnessBoost += ef.value || 0
          }
        }
      }
    }
  }

  // --- Lab Tech Activation ---

  activateLabTech(cardUID) {
    if (!this.actionPending) return false
    if (this.phase !== PHASE.MAIN1 && this.phase !== PHASE.MAIN2) return false

    const p = this.currentPlayer
    const card = p.battlefield.find(c => c.uid === cardUID)
    if (!card || card.type !== CARD_TYPES.LAB_TECH || card.tapped) return false
    if (card.summoningSick) {
      this.addLog(`${card.name} has summoning sickness.`)
      return false
    }

    const ab = card.ability
    card.tapped = true

    if (ab.type === 'tap_draw') {
      drawCard(p, ab.value || 1)
      this.addLog(`${p.name} draws ${ab.value || 1} card(s).`)
    }
    if (ab.type === 'tap_buff') {
      const targets = p.battlefield.filter(c => c.type === CARD_TYPES.ANOMALY)
      if (targets.length > 0) {
        const target = targets[Math.floor(Math.random() * targets.length)]
        target.powerBoost += ab.power || 0
        target.toughnessBoost += ab.toughness || 0
        this.addLog(`${target.name} gets +${ab.power || 0}/+${ab.toughness || 0}.`)
      }
    }
    if (ab.type === 'tap_heal') {
      p.coherence = Math.min(p.maxCoherence, p.coherence + (ab.value || 0))
      this.addLog(`Healed for ${ab.value}.`)
    }
    if (ab.type === 'infinite_mitigator') {
      this.addLog('Backlash reduced this turn (simplified).')
    }
    if (ab.type === 'infinite') {
      this.triggerInfinite(card, p, this.opponent)
    }

    this.checkGameOver()
    return true
  }

  addLog(msg) {
    this.log.push(msg)
  }

  checkGameOver() {
    for (const p of this.players) {
      if (p.coherence <= 0) {
        this.gameOver = true
        this.actionPending = false
        const winner = this.players.find(pl => pl !== p)
        this.addLog(`--- ${winner.name} wins! ---`)
        return true
      }
    }
    return false
  }

  getState() {
    return {
      players: this.players,
      currentPlayerIndex: this.currentPlayerIndex,
      phase: this.phase,
      turn: this.turn,
      gameOver: this.gameOver,
      actionPending: this.actionPending,
      log: this.log,
      isHotseat: this.isHotseat,
      axiomsInPlay: this.axiomsInPlay
    }
  }
}

export { Game, PHASE }
