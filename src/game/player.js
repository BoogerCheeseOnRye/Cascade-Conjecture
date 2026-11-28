import { FIELD_TYPES } from './cards.js'

function createPlayer(name, deck, isHuman = false) {
  return {
    name,
    coherence: 20,
    maxCoherence: 20,
    mana: Object.fromEntries(FIELD_TYPES.map(f => [f, 0])),
    mana: { ...Object.fromEntries(FIELD_TYPES.map(f => [f, 0])), any: 0 },
    deck: [...deck],
    hand: [],
    battlefield: [],
    graveyard: [],
    exiled: [],
    isHuman,
    declaredAttackers: [],
    infiniteCount: 0,
    skipNextTurn: false,
    fieldsPlayed: 0,
    maxFieldsPerTurn: 1
  }
}

function drawCard(player, count = 1) {
  const drawn = []
  for (let i = 0; i < count; i++) {
    if (player.deck.length === 0) return drawn
    const card = player.deck.pop()
    player.hand.push(card)
    drawn.push(card)
  }
  return drawn
}

function untapAll(player) {
  for (const card of player.battlefield) {
    card.tapped = false
    card.blocking = null
    card.blockedBy = []
  }
  player.declaredAttackers = []
  player.fieldsPlayed = 0
}

function resetSummoningSickness(player) {
  for (const card of player.battlefield) {
    card.summoningSick = false
  }
}

function getAvailableAttackers(player) {
  return player.battlefield.filter(c =>
    c.type === 'anomaly' && !c.tapped && !c.summoningSick
  )
}

function getAvailableBlockers(player) {
  return player.battlefield.filter(c =>
    c.type === 'anomaly' && !c.tapped
  )
}

export { createPlayer, drawCard, untapAll, resetSummoningSickness, getAvailableAttackers, getAvailableBlockers }
