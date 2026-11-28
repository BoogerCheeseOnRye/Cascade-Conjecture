const STORAGE_KEY = 'conjecture_cascade_data'

function loadAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

function saveAll(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) }
  catch { /* quota exceeded, ignore */ }
}

function getDecks() {
  const data = loadAll()
  return data?.decks || []
}

function saveDeck(deck) {
  const data = loadAll() || {}
  if (!data.decks) data.decks = []
  const idx = data.decks.findIndex(d => d.name === deck.name)
  if (idx >= 0) data.decks[idx] = deck
  else data.decks.push(deck)
  saveAll(data)
}

function deleteDeck(name) {
  const data = loadAll()
  if (!data?.decks) return
  data.decks = data.decks.filter(d => d.name !== name)
  saveAll(data)
}

function getStats() {
  const data = loadAll()
  return data?.stats || { totalGames: 0, wins: 0, losses: 0, draws: 0, history: [] }
}

function recordGame(result) {
  const data = loadAll() || {}
  if (!data.stats) data.stats = { totalGames: 0, wins: 0, losses: 0, draws: 0, history: [] }
  data.stats.totalGames++
  if (result.winner === 'player') data.stats.wins++
  else if (result.winner === 'opponent') data.stats.losses++
  else data.stats.draws++
  result.date = Date.now()
  data.stats.history.push(result)
  if (data.stats.history.length > 100) data.stats.history = data.stats.history.slice(-100)
  saveAll(data)
}

function clearAll() {
  try { localStorage.removeItem(STORAGE_KEY) }
  catch { /* ignore */ }
}

export { getDecks, saveDeck, deleteDeck, getStats, recordGame, clearAll }
