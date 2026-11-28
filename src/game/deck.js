import { ALL_CARDS, CARD_TYPES, createCardInstance, FIELD_TYPES, getTotalCost } from './cards.js'

function shuffle(array) {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function buildDeck(color1, color2) {
  const deck = []

  // Fields (17)
  for (const color of [color1, color2]) {
    const count = color === color1 ? 9 : 8
    for (let i = 0; i < count; i++) {
      deck.push({
        uid: Math.random().toString(36).slice(2, 9),
        name: `${color.charAt(0).toUpperCase() + color.slice(1)} Field`,
        type: 'field',
        field: color,
        tapped: false,
        flavor: `Tapped for ${color} energy.`
      })
    }
  }

  // All non-field cards matching either color
  const pool = ALL_CARDS.filter(c =>
    c.type !== CARD_TYPES.FIELD &&
    (c.field === color1 || c.field === color2) &&
    !c.id.startsWith('mythic')
  )

  // Separate by type
  const anomalies = shuffle(pool.filter(c => c.type === CARD_TYPES.ANOMALY))
  const labTechs = shuffle(pool.filter(c => c.type === CARD_TYPES.LAB_TECH))
  const theorems = shuffle(pool.filter(c => c.type === CARD_TYPES.THEOREM))
  const axioms = shuffle(pool.filter(c => c.type === CARD_TYPES.AXIOM))

  // Pick 3-5 from each cascade color group
  for (const card of anomalies.slice(0, 16)) {
    deck.push(createCardInstance(card.id))
  }

  for (const card of labTechs.slice(0, 4)) {
    deck.push(createCardInstance(card.id))
  }

  for (const card of theorems.slice(0, 4)) {
    deck.push(createCardInstance(card.id))
  }

  for (const card of axioms.slice(0, 3)) {
    deck.push(createCardInstance(card.id))
  }

  // Fill to exactly 50 with more anomalies
  while (deck.length < 50) {
    const extra = anomalies[deck.length % anomalies.length]
    if (extra) deck.push(createCardInstance(extra.id))
    else break
  }

  // Cap at 50
  while (deck.length > 50) deck.pop()

  return shuffle(deck)
}

export { shuffle, buildDeck }
