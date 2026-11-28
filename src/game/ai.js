import { canPayCost, CARD_TYPES } from './cards.js'

const AI_DIFFICULTY = {
  EASY: 0.7,
  NORMAL: 1.0,
  HARD: 1.3,
  CHAOS: 1.6
}

class AIController {
  constructor(game) {
    this.game = game
    this.difficulty = AI_DIFFICULTY.NORMAL
    this.playerStats = {
      wins: 0,
      losses: 0,
      avgEnergyEfficiency: 0,
      totalMatches: 0
    }
    this.lastPlayerStats = {
      coherenceAtStart: 0,
      energySpent: 0,
      cardsPlayed: 0
    }

  takeTurn() {
    const state = this.game.getState()
    if (state.currentPlayerIndex !== 1 || state.gameOver) return
    if (!state.actionPending) return

    switch (state.phase) {
      case 'main1':
        // Track player start before playCards
        this.trackPlayerStart()
        this.playCards()
        if (this.game.gameOver) break
        this.game.startCombat()
        // Adjust difficulty after main1
        this.adjustDifficulty()
        break
      case 'main2':
        this.playCards()
        if (this.game.gameOver) break
        this.game.endTurn()
        // Calculate efficiency after endTurn
        this.calculateEfficiency()
        // Adjust difficulty after main2
        this.adjustDifficulty()
        break
      case 'declare_attackers':
        this.declareAttackers()
        break
      case 'declare_blockers':
        break
    }
  }

  playCards() {
    const state = this.game.getState()
    const p = this.game.currentPlayer

    // Track performance before playing cards
    this.lastPlayerStats.cardsPlayed = p.cardsPlayed || 0
    this.lastPlayerStats.energySpent = p.coherence - (p.coherenceAtStart || p.coherence)

    // Play field first
    for (const f of p.hand.filter(c => c.type === 'field')) {
      if (p.fieldsPlayed < p.maxFieldsPerTurn && p.battlefield.filter(c => c.type === 'field').length < 8) {
        this.game.playCard(f.uid)
        if (this.game.gameOver) return
      }
    }

    // Track cards played
    p.cardsPlayed = (p.cardsPlayed || 0) + 1

    // Play non-field cards from most expensive to cheapest
    let played = true
    while (played) {
      played = false
      const playable = p.hand
        .filter(c => c.type !== 'field' && canPayCost(p, c.cost))
        .sort((a, b) => {
          const ca = (a.cost.quantum || 0) + (a.cost.planck || 0) + (a.cost.geometry || 0) +
                     (a.cost.relativity || 0) + (a.cost.arithmetic || 0) + (a.cost.any || 0)
          const cb = (b.cost.quantum || 0) + (b.cost.planck || 0) + (b.cost.geometry || 0) +
                     (b.cost.relativity || 0) + (b.cost.arithmetic || 0) + (b.cost.any || 0)
          return cb - ca
        })

      for (const card of playable) {
        if (canPayCost(p, card.cost)) {
          this.game.playCard(card.uid)
          if (this.game.gameOver) return
          played = true
          break
        }
      }
    }

    // Adjust difficulty after each turn
    this.adjustDifficulty()

    // Activate lab techs
    for (const card of p.battlefield) {
      if (card.type === CARD_TYPES.LAB_TECH && !card.tapped && !card.summoningSick) {
        this.game.activateLabTech(card.uid)
        if (this.game.gameOver) return
      }
    }
  }

  // Track player performance at start of turn
  trackPlayerStart() {
    const state = this.game.getState()
    this.lastPlayerStats.coherenceAtStart = state.players[0].coherence
  }

  // Calculate player energy efficiency and update stats
  calculateEfficiency() {
    const state = this.game.getState()
    const player = state.players[0]
    
    if (!this.lastPlayerStats.coherenceAtStart) return
    
    const energySpent = player.coherenceAtStart - player.coherence
    const cardsPlayed = player.cardsPlayed || 0
    
    if (cardsPlayed > 0 && energySpent > 0) {
      const efficiency = energySpent / cardsPlayed
      this.playerStats.avgEnergyEfficiency = 
        (this.playerStats.avgEnergyEfficiency + efficiency) / 2
      this.playerStats.totalMatches++
    }
  }

  // Adjust difficulty based on player performance
  adjustDifficulty() {
    if (this.playerStats.totalMatches < 3) return
    
    const winRate = this.playerStats.wins / this.playerStats.totalMatches
    const efficiency = this.playerStats.avgEnergyEfficiency
    
    // Adjust difficulty based on win rate and efficiency
    let adjustment = 0
    if (winRate > 0.7 && efficiency > 2.0) {
      adjustment = AI_DIFFICULTY.HARD - this.difficulty
    } else if (winRate < 0.3) {
      adjustment = AI_DIFFICULTY.EASY - this.difficulty
    } else {
      adjustment = AI_DIFFICULTY.NORMAL - this.difficulty
    }
    
    // Smoothly transition difficulty
    this.difficulty += adjustment * 0.1
    this.difficulty = Math.max(AI_DIFFICULTY.EASY, Math.min(AI_DIFFICULTY.CHAOS, this.difficulty))
  }

  // Get difficulty modifier for decisions
  getDifficultyMod() {
    return this.difficulty
  }

  declareAttackers() {
    // Adjust difficulty before declaring attackers
    this.adjustDifficulty()

    const state = this.game.getState()
    const p = this.game.currentPlayer

    // Track players played
    p.cardsPlayed = (p.cardsPlayed || 0) + 1
    
    // Apply difficulty modifier to attacker selection
    const attackers = p.battlefield
      .filter(c => c.type === CARD_TYPES.ANOMALY && !c.tapped && !c.summoningSick)
      .sort((a, b) => {
        // Higher priority cards first, adjusted by difficulty
        const aPriority = this._getCardPriority(a) * this.difficulty
        const bPriority = this._getCardPriority(b) * this.difficulty
        return bPriority - aPriority
      })
      .map(c => c.uid)
    
    this.game.confirmAttackers(attackers)
  }

  _getCardPriority(card) {
    let priority = 0
    
    if (card.type === CARD_TYPES.ANOMALY) {
      // Attackers: prioritize based on power vs toughness ratio
      priority = (card.power + card.toughness) / (card.power * card.toughness)
    } else if (card.type === 'field') {
      // Fields: prioritize energy generation
      priority = card.field || 0
    } else if (card.type === CARD_TYPES.LAB_TECH) {
      // Lab techs: prioritize by level
      priority = (card.level || 1) * 10
    }
    
    return priority
  }

  // Advanced: Smart play decisions based on difficulty
  smartPlayCard(card, availableEnergy) {
    // This would implement smarter play logic based on difficulty
    // For now, just return true for high-priority cards
    if (this.difficulty >= AI_DIFFICULTY.HARD) {
      // Be more aggressive with high-priority cards
      const priority = this._getCardPriority(card)
      return priority > 0.5 && canPayCost(this.game.currentPlayer, card.cost)
    }
    return canPayCost(this.game.currentPlayer, card.cost)
  }
}

export { AIController }
