import { ALL_CARDS, CARD_TYPES, FIELD_TYPES, FIELD_COLORS, CASCADE, createCardInstance, createFieldCard, getTotalCost } from '../game/cards.js'
import { getDecks, saveDeck, deleteDeck } from '../game/persistence.js'
import { generateArt } from './cardart.js'

const MAX_DECK_SIZE = 50
const MAX_COPIES = 4

function getTypeName(type) {
  const names = { anomaly: 'Anomaly', labtech: 'Lab Tech', theorem: 'Theorem', axiom: 'Axiom', field: 'Field' }
  return names[type] || type
}

function getFieldName(f) {
  return f.charAt(0).toUpperCase() + f.slice(1)
}

class DeckBuilder {
  constructor() {
    this.active = false
    this.deckName = ''
    this.currentDeck = { fieldCounts: {}, cards: {} }
    this.filterField = 'all'
    this.filterType = 'all'
    this.filterCascade = 'all'
    this.searchQuery = ''
    this.el = document.getElementById('deck-builder')
    this.resolveCallback = null
  }

  open(callback) {
    this.active = true
    this.deckName = ''
    this.currentDeck = { fieldCounts: {}, cards: {} }
    this.filterField = 'all'
    this.filterType = 'all'
    this.filterCascade = 'all'
    this.searchQuery = ''
    this.resolveCallback = callback
    this.el.classList.remove('hidden')
    this.render()
  }

  close() {
    this.active = false
    this.el.classList.add('hidden')
    this.resolveCallback = null
  }

  getDeckList() {
    const list = []
    for (const [field, count] of Object.entries(this.currentDeck.fieldCounts)) {
      for (let i = 0; i < count; i++) list.push(createFieldCard(field))
    }
    for (const [id, count] of Object.entries(this.currentDeck.cards)) {
      for (let i = 0; i < count; i++) {
        const card = createCardInstance(id)
        if (card) list.push(card)
      }
    }
    return list
  }

  totalCards() {
    const fieldTotal = Object.values(this.currentDeck.fieldCounts).reduce((a, b) => a + b, 0)
    const cardTotal = Object.values(this.currentDeck.cards).reduce((a, b) => a + b, 0)
    return fieldTotal + cardTotal
  }

  addCard(id, field) {
    if (this.totalCards() >= MAX_DECK_SIZE) return false
    if (field) {
      const current = this.currentDeck.fieldCounts[field] || 0
      if (current >= 20) return false
      this.currentDeck.fieldCounts[field] = current + 1
      this.render()
      return true
    }
    const template = ALL_CARDS.find(c => c.id === id)
    if (!template) return false
    const current = this.currentDeck.cards[id] || 0
    if (current >= MAX_COPIES) return false
    this.currentDeck.cards[id] = current + 1
    this.render()
    return true
  }

  removeCard(id, field) {
    if (field) {
      if (!this.currentDeck.fieldCounts[field]) return
      this.currentDeck.fieldCounts[field]--
      if (this.currentDeck.fieldCounts[field] <= 0) delete this.currentDeck.fieldCounts[field]
    } else {
      if (!this.currentDeck.cards[id]) return
      this.currentDeck.cards[id]--
      if (this.currentDeck.cards[id] <= 0) delete this.currentDeck.cards[id]
    }
    this.render()
  }

  saveCurrentDeck() {
    const name = this.deckName.trim()
    if (!name) return false
    saveDeck({ name, ...this.currentDeck })
    this.deckName = name
    this.render()
    return true
  }

  loadDeck(deck) {
    this.deckName = deck.name || ''
    this.currentDeck = { fieldCounts: { ...(deck.fieldCounts || {}) }, cards: { ...(deck.cards || {}) } }
    this.render()
  }

  render() {
    this.el.innerHTML = `
      <div class="db-container">
        <div class="db-header">
          <h2>Deck Builder</h2>
          <span class="db-count ${this.totalCards() !== MAX_DECK_SIZE ? 'db-count-warn' : ''}">${this.totalCards()}/${MAX_DECK_SIZE}</span>
        </div>
        <div class="db-body">
          <div class="db-pool">
            <div class="db-filters">
              <input type="text" id="db-search" placeholder="Search cards..." value="${this.searchQuery}" />
              <select id="db-filter-field">
                ${['all', ...FIELD_TYPES].map(f => `<option value="${f}" ${this.filterField === f ? 'selected' : ''}>${f === 'all' ? 'All Fields' : getFieldName(f)}</option>`).join('')}
              </select>
              <select id="db-filter-type">
                ${['all', 'anomaly', 'labtech', 'theorem', 'axiom', 'field'].map(t => `<option value="${t}" ${this.filterType === t ? 'selected' : ''}>${t === 'all' ? 'All Types' : getTypeName(t)}</option>`).join('')}
              </select>
              <select id="db-filter-cascade">
                ${['all', ...Object.values(CASCADE)].map(c => `<option value="${c}" ${this.filterCascade === c ? 'selected' : ''}>${c === 'all' ? 'All Cascades' : c}</option>`).join('')}
              </select>
            </div>
            <div class="db-pool-grid" id="db-pool-grid"></div>
          </div>
          <div class="db-deck-panel">
            <div class="db-deck-header">
              <input type="text" id="db-deck-name" placeholder="Deck name..." value="${this.deckName}" />
              <div class="db-deck-actions">
                <button id="db-save-btn" class="setup-btn">Save</button>
                <button id="db-load-btn" class="setup-btn">Load</button>
              </div>
            </div>
            <div class="db-deck-list" id="db-deck-list"></div>
          </div>
        </div>
        <div class="db-footer">
          <button id="db-done-btn" class="setup-btn setup-btn-primary">Done</button>
          <button id="db-cancel-btn" class="setup-btn">Cancel</button>
        </div>
      </div>
    `
    this.renderPool()
    this.renderDeckList()
    this.bindEvents()
  }

  renderPool() {
    const grid = this.el.querySelector('#db-pool-grid')
    const cards = ALL_CARDS.filter(c => {
      if (this.filterType !== 'all' && c.type !== this.filterType) return false
      if (this.filterField !== 'all' && c.field !== this.filterField) return false
      if (this.filterCascade !== 'all' && c.cascade !== this.filterCascade) return false
      if (this.searchQuery && !c.name.toLowerCase().includes(this.searchQuery.toLowerCase())) return false
      return true
    })

    // Add field cards as virtual entries
    const fieldEntries = []
    if (this.filterType === 'all' || this.filterType === 'field') {
      for (const f of FIELD_TYPES) {
        if (this.filterField !== 'all' && this.filterField !== f) continue
        fieldEntries.push({ id: `field_${f}`, name: `${getFieldName(f)} Field`, type: 'field', field: f, cascade: 'Base Set', cost: {} })
      }
    }

    grid.innerHTML = ''
    for (const entry of fieldEntries) {
      const count = this.currentDeck.fieldCounts[entry.field] || 0
      grid.appendChild(this.createPoolCard(entry, count))
    }
    for (const c of cards) {
      const count = this.currentDeck.cards[c.id] || 0
      grid.appendChild(this.createPoolCard(c, count))
    }
    if (fieldEntries.length === 0 && cards.length === 0) {
      grid.innerHTML = '<div class="db-empty">No cards match your filters.</div>'
    }
  }

  createPoolCard(card, inDeck) {
    const el = document.createElement('div')
    el.className = 'db-pool-card'
    const isField = card.type === 'field'
    const color = FIELD_COLORS[card.field] || '#888'
    const costStr = isField ? '-' : getTotalCost(card.cost)
    const maxed = isField ? (inDeck >= 20) : (inDeck >= MAX_COPIES)

    el.style.borderColor = color
    el.innerHTML = `
      <div class="db-pc-art">${generateArt(card)}</div>
      <div class="db-pc-top" style="background:${color}22">
        <span class="db-pc-name">${card.name}</span>
        <span class="db-pc-cost">${isField ? '⬡' : costStr}</span>
      </div>
      <div class="db-pc-info">
        <span class="db-pc-type">${getTypeName(card.type)}</span>
        <span class="db-pc-field" style="color:${color}">${getFieldName(card.field)}</span>
      </div>
      <div class="db-pc-cascade">${card.cascade}</div>
      <div class="db-pc-count ${maxed ? 'db-pc-maxed' : ''}">${inDeck > 0 ? `×${inDeck}` : ''}</div>
    `

    if (!maxed) {
      el.classList.add('clickable')
      el.addEventListener('click', () => {
        if (isField) this.addCard(null, card.field)
        else this.addCard(card.id)
      })
    } else {
      el.style.opacity = '0.5'
    }

    el.addEventListener('mouseenter', (e) => this.showCardPreview(card, e))
    el.addEventListener('mouseleave', () => this.hideCardPreview())
    el.addEventListener('mousemove', (e) => this.moveCardPreview(e))

    return el
  }

  showCardPreview(card, event) {
    this.hideCardPreview()
    const isField = card.type === 'field'
    const color = FIELD_COLORS[card.field] || '#888'
    const typeNames = { anomaly: 'Anomaly', labtech: 'Lab Tech', theorem: 'Theorem', axiom: 'Axiom', field: 'Field' }
    const el = document.createElement('div')
    el.id = 'db-preview'
    el.className = 'card-preview'

    let inner = ''
    if (isField) {
      inner = `
        <div class="preview-frame" style="border:2px solid ${color}">
          <div class="preview-header" style="background:${color}33">${card.name}</div>
          <div style="height:80px;overflow:hidden;background:${color}11">${generateArt(card)}</div>
          <div class="preview-section">
            <strong style="color:${color}">⬡ Field</strong> — Generates <strong style="color:${color}">${getFieldName(card.field)}</strong> energy
          </div>
        </div>
      `
    } else {
      const displayCost = card.cost ? Object.entries(card.cost).filter(([_, v]) => v > 0).map(([f, v]) => `<span style="color:${FIELD_COLORS[f] || '#888'};font-weight:700">${v} ${getFieldName(f)}</span>`).join(' + ') : 'Free'
      const ptStr = card.type === CARD_TYPES.ANOMALY ? `<div class="preview-row"><span>Power: <strong style="color:#fff">${card.basePower || 0}</strong></span><span>Toughness: <strong style="color:#fff">${card.baseToughness || 0}</strong></span></div>` : ''
      const abilityStr = card.ability?.desc ? `<div class="preview-section" style="color:${color}">✦ ${card.ability.desc}</div>` : ''
      const effectStr = card.effect ? `<div class="preview-section">Effect: ${JSON.stringify(card.effect).replace(/[{"]/g,'').replace(/}/g,'').replace(/,/g,', ')}</div>` : ''
      const backlashStr = card.backlash ? `<div class="preview-section" style="color:#ef4444">⚠ Backlash</div>` : ''

      inner = `
        <div class="preview-frame" style="border:2px solid ${color}">
          <div class="preview-header" style="background:${color}44">
            <span>${card.name}</span>
            <span style="font-size:0.7rem;opacity:0.7">${getFieldName(card.field)} ${typeNames[card.type]}</span>
          </div>
          <div style="height:80px;overflow:hidden;background:${color}11">${generateArt(card)}</div>
          <div class="preview-row">Cost: ${displayCost}</div>
          ${ptStr}
          ${abilityStr}
          ${effectStr}
          ${backlashStr}
        </div>
      `
    }
    el.innerHTML = inner
    document.body.appendChild(el)
    this.positionPreview(el, event)
  }

  hideCardPreview() {
    const existing = document.getElementById('db-preview')
    if (existing) existing.remove()
  }

  moveCardPreview(event) {
    const el = document.getElementById('db-preview')
    if (el) this.positionPreview(el, event)
  }

  positionPreview(el, event) {
    const x = event.clientX + 15
    const y = event.clientY + 10
    const maxX = window.innerWidth - 320
    const maxY = window.innerHeight - el.offsetHeight - 10
    el.style.left = Math.min(x, maxX) + 'px'
    el.style.top = Math.min(y, maxY) + 'px'
  }

  renderDeckList() {
    const list = this.el.querySelector('#db-deck-list')
    const parts = []

    for (const [field, count] of Object.entries(this.currentDeck.fieldCounts)) {
      if (count <= 0) continue
      parts.push({ id: field, name: `${getFieldName(field)} Field`, type: 'field', field, count, isField: true, card: { type: 'field', field, name: `${getFieldName(field)} Field` } })
    }

    const cardIds = Object.keys(this.currentDeck.cards).filter(id => this.currentDeck.cards[id] > 0)
    for (const id of cardIds) {
      const template = ALL_CARDS.find(c => c.id === id)
      if (!template) continue
      parts.push({ id, name: template.name, type: template.type, field: template.field, count: this.currentDeck.cards[id], isField: false, card: template })
    }

    list.innerHTML = ''
    if (parts.length === 0) {
      list.innerHTML = '<div class="db-empty">Click cards from the pool to build your deck.</div>'
      return
    }
    for (const p of parts) {
      const color = FIELD_COLORS[p.field] || '#888'
      const el = document.createElement('div')
      el.className = 'db-deck-item'
      el.style.borderLeftColor = color
      el.innerHTML = `
        <div class="db-di-thumb">${generateArt(p.card)}</div>
        <span class="db-di-name">${p.name}</span>
        <span class="db-di-type">${getTypeName(p.type)}</span>
        <span class="db-di-count" style="color:${color}">×${p.count}</span>
        <button class="db-di-remove" data-id="${p.id}" data-field="${p.isField ? p.field : ''}">✕</button>
      `
      el.querySelector('.db-di-remove').addEventListener('click', (e) => {
        e.stopPropagation()
        const id = e.target.dataset.id
        const field = e.target.dataset.field
        this.removeCard(id, field || null)
      })
      el.addEventListener('mouseenter', (e) => this.showCardPreview(p.card, e))
      el.addEventListener('mouseleave', () => this.hideCardPreview())
      el.addEventListener('mousemove', (e) => this.moveCardPreview(e))
      list.appendChild(el)
    }
  }

  bindEvents() {
    const search = this.el.querySelector('#db-search')
    search.addEventListener('input', () => { this.searchQuery = search.value; this.renderPool() })

    const fField = this.el.querySelector('#db-filter-field')
    fField.addEventListener('change', () => { this.filterField = fField.value; this.renderPool() })

    const fType = this.el.querySelector('#db-filter-type')
    fType.addEventListener('change', () => { this.filterType = fType.value; this.renderPool() })

    const fCascade = this.el.querySelector('#db-filter-cascade')
    fCascade.addEventListener('change', () => { this.filterCascade = fCascade.value; this.renderPool() })

    const nameInput = this.el.querySelector('#db-deck-name')
    nameInput.addEventListener('input', () => { this.deckName = nameInput.value })

    this.el.querySelector('#db-save-btn').addEventListener('click', () => { this.saveCurrentDeck() })

    this.el.querySelector('#db-load-btn').addEventListener('click', () => { this.showLoadDialog() })

    this.el.querySelector('#db-done-btn').addEventListener('click', () => {
      if (this.totalCards() === 0) return
      const deck = this.getDeckList()
      this.close()
      if (this.resolveCallback) this.resolveCallback(deck)
    })

    this.el.querySelector('#db-cancel-btn').addEventListener('click', () => {
      this.close()
      if (this.resolveCallback) this.resolveCallback(null)
    })
  }

  showLoadDialog() {
    const decks = getDecks()
    if (decks.length === 0) {
      alert('No saved decks found.')
      return
    }
    const overlay = document.createElement('div')
    overlay.className = 'db-overlay'
    overlay.innerHTML = `
      <div class="db-dialog">
        <h3>Load Deck</h3>
        <div class="db-dialog-list">
          ${decks.map((d, i) => {
            const total = Object.values(d.fieldCounts || {}).reduce((a, b) => a + b, 0) + Object.values(d.cards || {}).reduce((a, b) => a + b, 0)
            return `<div class="db-dialog-item" data-idx="${i}">
              <span class="db-di-name">${d.name}</span>
              <span class="db-di-count">${total}/50</span>
              <button class="db-di-delete" data-idx="${i}">✕</button>
            </div>`
          }).join('')}
        </div>
        <button id="db-dialog-close" class="setup-btn">Close</button>
      </div>
    `
    overlay.querySelectorAll('.db-dialog-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (e.target.classList.contains('db-di-delete')) return
        const idx = parseInt(item.dataset.idx)
        this.loadDeck(decks[idx])
        overlay.remove()
      })
    })
    overlay.querySelectorAll('.db-di-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation()
        const idx = parseInt(btn.dataset.idx)
        deleteDeck(decks[idx].name)
        overlay.remove()
        this.showLoadDialog()
      })
    })
    overlay.querySelector('#db-dialog-close').addEventListener('click', () => overlay.remove())
    document.body.appendChild(overlay)
  }
}

export { DeckBuilder }
