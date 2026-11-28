import { Game } from './game/game.js'
import { Renderer } from './ui/renderer.js'
import { Tutorial } from './ui/tutorial.js'
import { DeckBuilder } from './ui/deckbuilder.js'
import { buildDeck } from './game/deck.js'
import { getDecks, saveDeck, recordGame, getStats } from './game/persistence.js'
import { createFieldCard, createCardInstance } from './game/cards.js'

let currentGame = null
let currentRenderer = null
let currentTutorial = null

let deckBuilder = new DeckBuilder()

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function buildDeckFromSave(save) {
  const list = []
  for (const [field, count] of Object.entries(save.fieldCounts || {})) {
    for (let i = 0; i < count; i++) list.push(createFieldCard(field))
  }
  for (const [id, count] of Object.entries(save.cards || {})) {
    for (let i = 0; i < count; i++) {
      const c = createCardInstance(id)
      if (c) list.push(c)
    }
  }
  return shuffle(list)
}

function getSelectedDeck() {
  const sel = document.getElementById('deck-select')
  if (sel.value === '__auto__') return null
  const decks = getDecks()
  const match = decks.find(d => d.name === sel.value)
  return match ? buildDeckFromSave(match) : null
}

function startGame(playerDeck, isHotseat = false, withTutorial = false) {
  document.getElementById('game-setup').classList.add('hidden')
  document.getElementById('game-board').classList.remove('hidden')
  document.getElementById('game-over').classList.add('hidden')

  const deck1 = (playerDeck && playerDeck.length > 0) ? playerDeck : buildDeck('quantum', 'planck')
  const deck2 = isHotseat
    ? buildDeck('planck', 'quantum')
    : buildDeck('quantum', 'planck')

  const p1Name = isHotseat ? 'Player 1' : 'You'
  const p2Name = isHotseat ? 'Player 2' : 'AI'

  currentGame = new Game(deck1, deck2, isHotseat, p1Name, p2Name)
  currentRenderer = new Renderer(currentGame)
  currentTutorial = new Tutorial(currentGame, currentRenderer)

  currentRenderer.init(currentTutorial)
  currentRenderer.render()

  if (withTutorial) {
    setTimeout(() => currentTutorial.start(), 500)
  }

  setupButtons()
}

function setupButtons() {
  document.getElementById('btn-end-turn').onclick = () => {
    if (!currentGame) return
    if (currentTutorial && currentTutorial.active) currentTutorial.checkEndTurn()
    currentGame.endTurn()
    currentRenderer.render()
  }
  document.getElementById('btn-attack').onclick = () => {
    if (!currentGame) return
    if (currentTutorial && currentTutorial.active) currentTutorial.checkStartCombat()
    currentGame.startCombat()
    currentRenderer.render()
  }
}

function setupDeckSelect() {
  const sel = document.getElementById('deck-select')
  sel.innerHTML = '<option value="__auto__">Auto Deck</option>'
  for (const d of getDecks()) {
    const opt = document.createElement('option')
    opt.value = d.name
    opt.textContent = d.name
    sel.appendChild(opt)
  }
}

document.getElementById('btn-vs-ai').onclick = () => {
  const deck = getSelectedDeck()
  startGame(deck, false, false)
}

document.getElementById('btn-hotseat').onclick = () => {
  startGame(null, true, false)
}

document.getElementById('btn-tutorial').onclick = () => {
  startGame(null, false, true)
}

document.getElementById('btn-restart').onclick = () => {
  document.getElementById('game-setup').classList.remove('hidden')
  document.getElementById('game-board').classList.add('hidden')
  document.getElementById('game-over').classList.add('hidden')
  currentGame = null
  currentRenderer = null
  currentTutorial = null
  setupDeckSelect()
}

document.getElementById('btn-build-deck').onclick = () => {
  deckBuilder.open((deck) => {
    if (deck && deckBuilder.deckName) {
      saveDeck({
        name: deckBuilder.deckName,
        fieldCounts: deckBuilder.currentDeck.fieldCounts,
        cards: deckBuilder.currentDeck.cards
      })
      setupDeckSelect()
      const sel = document.getElementById('deck-select')
      for (const opt of sel.options) {
        if (opt.textContent === deckBuilder.deckName) { sel.value = opt.value; break }
      }
    }
  })
}

document.getElementById('btn-leaderboard').onclick = showLeaderboard

document.getElementById('lb-close').onclick = () => {
  document.getElementById('leaderboard').classList.add('hidden')
}

function showLeaderboard() {
  const stats = getStats()
  const el = document.getElementById('lb-content')
  if (stats.totalGames === 0) {
    el.innerHTML = '<p>No games played yet.</p>'
  } else {
    el.innerHTML = `
      <div class="lb-summary">
        <div class="lb-stat"><span class="lb-num">${stats.totalGames}</span> Games</div>
        <div class="lb-stat"><span class="lb-num lb-win">${stats.wins}</span> Wins</div>
        <div class="lb-stat"><span class="lb-num lb-loss">${stats.losses}</span> Losses</div>
        <div class="lb-stat"><span class="lb-num">${stats.totalGames > 0 ? Math.round(stats.wins / stats.totalGames * 100) : 0}%</span> Win Rate</div>
      </div>
      <div class="lb-history">
        <h3>Recent Games</h3>
        <div class="lb-table">
          ${stats.history.slice(-20).reverse().map(g => {
            const date = new Date(g.date).toLocaleDateString()
            return `<div class="lb-row ${g.winner === 'player' ? 'lb-win' : 'lb-loss'}">
              <span class="lb-date">${date}</span>
              <span class="lb-result">${g.winner === 'player' ? 'Won' : 'Lost'}</span>
              <span class="lb-detail">${g.turns || '?'} turns</span>
            </div>`
          }).join('')}
        </div>
      </div>
    `
  }
  document.getElementById('leaderboard').classList.remove('hidden')
}

const origCheckGameOver = Game.prototype.checkGameOver
Game.prototype.checkGameOver = function() {
  const result = origCheckGameOver.call(this)
  if (this.gameOver && this.turn > 0) {
    const winner = this.players.find(p => p.coherence > 0)
    const who = winner === this.players[0] ? 'player' : 'opponent'
    recordGame({
      winner: who,
      turns: this.turn,
      playerCoherence: this.players[0].coherence,
      opponentCoherence: this.players[1].coherence,
      winType: this.players.some(p => p.infiniteCount >= 5) ? 'ascension' : 'coherence'
    })
  }
  return result
}

setupDeckSelect()
console.log('Conjecture Cascade loaded!')
