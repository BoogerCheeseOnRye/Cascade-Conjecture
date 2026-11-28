import { CARD_TYPES, FIELD_TYPES, FIELD_COLORS, getCostString } from '../game/cards.js'
import { AIController } from '../game/ai.js'
import { generateArt } from './cardart.js'

class Renderer {
  constructor(game) {
    this.game = game
    this.selectedAttackerUIDs = new Set()
    this.blockerSelections = {}
    this.aiController = null
    this.tutorial = null
    this.cardPreview = null
    this.aiTimer = null
    this.autoBlockRenderTimer = null
  }

  init(tutorial) {
    this.aiController = new AIController(this.game)
    this.tutorial = tutorial

    // Global card preview setup
    document.addEventListener('mouseover', (e) => {
      const cardEl = e.target.closest('.card')
      if (cardEl && !cardEl.classList.contains('card-small')) return
      if (cardEl) this.showCardPreview(cardEl, e)
    })
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('.card')) this.hideCardPreview()
    })
  }

  render() {
    const state = this.game.getState()
    if (state.gameOver) {
      this.hideCardPreview()
      document.getElementById('game-board').classList.add('hidden')
      document.getElementById('game-over').classList.remove('hidden')
      const winner = state.players.find(p => p.coherence > 0)
      document.getElementById('winner-text').textContent = `${winner ? winner.name : 'Nobody'} Wins!`
      return
    }

    this.renderPlayerInfo(state.players[0], 'bottom')
    this.renderPlayerInfo(state.players[1], 'top')
    this.renderMiddle(state)
    this.renderHand(state.players[1], 'top')
    this.renderHand(state.players[0], 'bottom')
    this.renderBattlefield(state.players[1], 'top')
    this.renderBattlefield(state.players[0], 'bottom')
    this.renderLog()
    this.renderEnergyPool(state.players[state.currentPlayerIndex])

    const aiPhases = ['main1', 'main2', 'declare_attackers']
    if (!this.game.isHotseat && !state.gameOver &&
        state.actionPending && state.currentPlayerIndex === 1 &&
        aiPhases.includes(state.phase)) {
      if (this.aiTimer) clearTimeout(this.aiTimer)
      this.aiTimer = setTimeout(() => {
        this.aiTimer = null
        this.aiController.takeTurn()
        this.render()
      }, 300)
    }

    if (state.phase === 'declare_blockers' && state.actionPending && !state.gameOver &&
        state.currentPlayerIndex === 0 && !state.players[1].isHuman) {
      if (this.autoBlockRenderTimer) clearTimeout(this.autoBlockRenderTimer)
      this.autoBlockRenderTimer = setTimeout(() => {
        this.autoBlockRenderTimer = null
        this.render()
      }, 400)
    }
  }

  renderPlayerInfo(player, prefix) {
    document.getElementById(`${prefix}-name`).textContent = player.name
    const lifeEl = document.getElementById(`${prefix}-life`)
    lifeEl.textContent = `❤ ${player.coherence}`
    lifeEl.style.color = player.coherence <= 5 ? '#ef4444' : player.coherence <= 10 ? '#f59e0b' : '#e94560'
    lifeEl.style.fontSize = '1.4rem'
  }

  renderEnergyPool(player) {
    let poolEl = document.getElementById('energy-pool')
    if (!poolEl) {
      poolEl = document.createElement('div')
      poolEl.id = 'energy-pool'
      poolEl.className = 'energy-pool'
      document.getElementById('game-middle').appendChild(poolEl)
    }

    const parts = FIELD_TYPES
      .filter(f => player.mana[f] > 0)
      .map(f => `<span style="color:${FIELD_COLORS[f]};font-weight:700">${'⬡'} ${player.mana[f]} ${f.charAt(0).toUpperCase() + f.slice(1)}</span>`)
    if (player.mana.any > 0) parts.push(`<span style="color:#aaa;font-weight:700">⬡ ${player.mana.any} Any</span>`)

    const total = FIELD_TYPES.reduce((s, f) => s + (player.mana[f] || 0), 0) + (player.mana.any || 0)
    poolEl.innerHTML = parts.length > 0
      ? `<span class="pool-label">Energy:</span> ${parts.join(' ')}`
      : `<span class="pool-label">Energy:</span> <span style="color:#666">0</span>`
  }

  renderHand(player, prefix) {
    const container = document.getElementById(`${prefix}-hand`)
    const state = this.game.getState()
    const isCurrent = state.players[state.currentPlayerIndex] === player
    const canPlay = isCurrent && state.actionPending &&
      (state.phase === 'main1' || state.phase === 'main2') &&
      (player.isHuman || state.isHotseat)

    container.innerHTML = ''
    for (const card of player.hand) {
      const el = this.createCardElement(card, { small: true, faceUp: player.isHuman })

      if (canPlay) {
        el.classList.add('clickable')
        el.addEventListener('click', (e) => {
          e.stopPropagation()
          if (this.tutorial && this.tutorial.active) {
            if (!this.tutorial.checkCardPlay(card.uid)) return
          }
          this.game.playCard(card.uid)
          this.render()
        })
      }

      // Show card type name on hover label
      const label = document.createElement('div')
      label.className = 'card-hover-label'
      const labels = { field: 'FIELD', anomaly: 'ANOMALY', labtech: 'LAB TECH', theorem: 'THEOREM', axiom: 'AXIOM' }
      label.textContent = labels[card.type] || ''
      el.appendChild(label)

      container.appendChild(el)
    }
  }

  renderBattlefield(player, prefix) {
    const container = document.getElementById(`${prefix}-battlefield`)
    const state = this.game.getState()
    const isCurrent = state.players[state.currentPlayerIndex] === player
    const isOpponent = state.players[state.currentPlayerIndex] !== player

    const canAttack = isCurrent && state.actionPending &&
      state.phase === 'declare_attackers' && (player.isHuman || state.isHotseat)

    const canBlock = isOpponent && state.actionPending &&
      state.phase === 'declare_blockers' && (player.isHuman || state.isHotseat)

    const isCurrentPlayer = player === this.game.players[this.game.currentPlayerIndex]
    const canActivate = isCurrentPlayer &&
      (state.phase === 'main1' || state.phase === 'main2') && state.actionPending &&
      (player.isHuman || state.isHotseat)

    container.innerHTML = ''

    const groups = {}
    for (const card of player.battlefield) {
      const key = card.cardId || card.name
      if (!groups[key]) groups[key] = []
      groups[key].push(card)
    }

    for (const cards of Object.values(groups)) {
      const count = cards.length
      const first = cards[0]
      const el = this.createCardElement(first, { small: first.type === 'field', faceUp: true })

      if (count > 1) {
        const badge = document.createElement('span')
        badge.className = 'card-count-badge'
        badge.textContent = `×${count}`
        el.appendChild(badge)
        el.dataset.groupCount = count
      }

      const validAttackers = cards.filter(c =>
        c.type === CARD_TYPES.ANOMALY && !c.tapped && !c.summoningSick)
      const uidList = cards.map(c => c.uid)
      const validAttackerUIDs = validAttackers.map(c => c.uid)
      const validBlockers = cards.filter(c =>
        c.type === CARD_TYPES.ANOMALY && !c.tapped)
      const validBlockerUIDs = validBlockers.map(c => c.uid)
      const validTechs = cards.filter(c =>
        c.type === CARD_TYPES.LAB_TECH && !c.tapped && !c.summoningSick)

      if (canAttack && validAttackerUIDs.length > 0) {
        if (validAttackerUIDs.some(uid => this.selectedAttackerUIDs.has(uid))) el.classList.add('selected')
        el.classList.add('clickable', 'attacker-selectable')
        el.addEventListener('click', () => {
          const someSelected = validAttackerUIDs.some(uid => this.selectedAttackerUIDs.has(uid))
          if (someSelected) {
            for (const uid of validAttackerUIDs) this.selectedAttackerUIDs.delete(uid)
          } else {
            for (const uid of validAttackerUIDs) this.selectedAttackerUIDs.add(uid)
          }
          this.render()
        })
      }

      if (canBlock && validBlockerUIDs.length > 0) {
        el.classList.add('clickable', 'blocker-selectable')
        el.addEventListener('click', () => {
          const attackers = state.players[state.currentPlayerIndex].declaredAttackers
          if (attackers.length === 0) return
          for (const uid of validBlockerUIDs) {
            const target = attackers[0].uid
            if (!this.blockerSelections[target]) this.blockerSelections[target] = []
            const arr = this.blockerSelections[target]
            const idx = arr.indexOf(uid)
            if (idx >= 0) arr.splice(idx, 1)
            else arr.push(uid)
          }
          this.render()
        })
      }

      if (canActivate && validTechs.length > 0) {
        el.classList.add('clickable', 'tech-activatable')
        el.addEventListener('click', () => {
          for (const tech of validTechs) {
            this.game.activateLabTech(tech.uid)
          }
          this.render()
        })
      }

      container.appendChild(el)
    }
  }

  createCardElement(card, opts = {}) {
    const el = document.createElement('div')
    el.className = `card ${opts.small ? 'card-small' : 'card-large'}`
    if (card.tapped) el.classList.add('tapped')
    el.dataset.cardUid = card.uid

    const frame = document.createElement('div')
    frame.className = 'card-frame'

    const color = FIELD_COLORS[card.field || card.color] || '#888'
    frame.style.borderColor = color

    if (card.type === 'field') {
      frame.style.background = `linear-gradient(135deg, ${color}22, ${color}44)`
      const art = generateArt(card)
      frame.innerHTML = `
        <div class="card-name-row" style="background:${color}33">
          <span class="card-name">${card.name}</span>
        </div>
        <div class="card-field-art" style="background:radial-gradient(circle, ${color}22, ${color}08);padding:0;overflow:hidden">${art}</div>
        <div class="card-type-row">Field — generates ${card.field} energy</div>
        <div class="card-text">${card.flavor || 'Tapped for energy each turn.'}</div>
      `
      el.appendChild(frame)
      return el
    }

    const bg = {
      anomaly: `linear-gradient(180deg, ${color}22, ${color}11)`,
      labtech: `linear-gradient(180deg, ${color}33, #1a1a2e)`,
      theorem: `linear-gradient(180deg, ${color}44, #1a1a2e)`,
      axiom: `linear-gradient(180deg, ${color}44, ${color}22)`
    }
    frame.style.background = bg[card.type] || ''

    const typeLabels = { anomaly: 'A', labtech: 'LT', theorem: 'TH', axiom: 'AX' }
    const typeNames = { anomaly: 'Anomaly', labtech: 'Lab Tech', theorem: 'Theorem', axiom: 'Axiom' }

    const costHTML = card.cost ? `<span class="card-cost-text">${getCostString(card.cost)}</span>` : ''

    let textContent = card.flavor || ''
    if (card.ability?.desc) {
      textContent = `[${card.ability.desc}]`
    } else if (card.effect) {
      const ef = card.effect
      const texts = {
        damage: `Deal ${ef.value} damage.`,
        tunnel_damage: `${ef.value} unblockable damage.`,
        debuff_all: `Enemy Anomalies -${ef.power || 1}/-${ef.toughness || 1}.`,
        counter: 'Counter target spell.',
        board_wipe: `Destroy Anomalies with cost ≤ ${ef.powerMax}.`,
        reduce: `Enemy Anomalies -${ef.value}/-${ef.value}.`,
        instant_win: 'YOU WIN THE GAME.',
        ongoing_buff: `Your ${ef.field || 'all'} Anomalies +${ef.power || 0}/+${ef.toughness || 0}.`,
        ongoing_drain: `Drain ${ef.value} each turn.`,
        ongoing_toughness: `Anomalies +0/+${ef.value}.`,
        copy_theorem: 'Copy target Theorem.'
      }
      textContent = texts[ef.type] || card.flavor || ''
    }

    let abilityTag = ''
    if (card.ability?.type === 'infinite') abilityTag = '<span class="tag tag-infinite">∞ Infinite</span>'
    if (card.ability?.type === 'fluctuation') abilityTag = '<span class="tag tag-fluctuation">✦ Fluctuation</span>'
    if (card.ability?.type === 'prune') abilityTag = '<span class="tag tag-prune">✂ Prune</span>'
    if (card.ability?.type === 'encode') abilityTag = '<span class="tag tag-encode">⊞ Encode</span>'
    if (card.ability?.type === 'haste') abilityTag = '<span class="tag tag-haste">⚡ Haste</span>'
    if (card.ability?.type === 'unblockable') abilityTag = '<span class="tag tag-unblockable">↯ Unblockable</span>'
    if (card.ability?.type === 'tunnel') abilityTag = '<span class="tag tag-tunnel">⤳ Tunnel</span>'

    let backlashHTML = ''
    if (card.backlash) {
      backlashHTML = '<div class="card-backlash">⚠ Backlash</div>'
    }

    let ptHTML = ''
    if (card.type === CARD_TYPES.ANOMALY && card.basePower !== undefined) {
      const displayT = Math.max(0, card.toughness - card.damage)
      ptHTML = `<div class="card-pt" style="border-top-color:${color}">${card.power}/${displayT}</div>`
    }

    let ssHTML = ''
    if (card.summoningSick && card.type === CARD_TYPES.ANOMALY) {
      ssHTML = '<div class="card-ss">Summoning Sick</div>'
    }

    frame.innerHTML = `
      <div class="card-badge" style="background:${color}">${typeLabels[card.type] || '?'}</div>
      <div class="card-name-row" style="background:${color}33">
        <span class="card-name">${card.name}</span>
        ${costHTML}
      </div>
      <div class="card-art" style="background:linear-gradient(135deg, ${color}22, ${color}08);padding:0;overflow:hidden">
        ${generateArt(card)}
      </div>
      <div class="card-type-row">
        ${card.field ? card.field.charAt(0).toUpperCase() + card.field.slice(1) : ''} ${typeNames[card.type] || card.type}
        ${abilityTag}
      </div>
      <div class="card-text">${textContent}</div>
      ${backlashHTML}
      ${ptHTML}
      ${ssHTML}
    `

    el.appendChild(frame)
    return el
  }

  showCardPreview(cardEl, event) {
    const uid = cardEl.dataset.cardUid
    if (!uid) return

    // Find the actual card data
    let card = null
    for (const p of this.game.players) {
      card = p.hand.find(c => c.uid === uid) || p.battlefield.find(c => c.uid === uid)
      if (card) break
    }
    if (!card) return

    this.hideCardPreview()

    const preview = document.createElement('div')
    preview.id = 'card-preview'
    preview.className = 'card-preview'

    const color = FIELD_COLORS[card.field || card.color] || '#888'

    if (card.type === 'field') {
      preview.innerHTML = `
        <div class="preview-frame" style="border:2px solid ${color}">
          <div class="preview-header" style="background:${color}33">${card.name}</div>
          <div style="height:80px;overflow:hidden;background:${color}11">${generateArt(card)}</div>
          <div class="preview-section">
            <strong style="color:${color}">⬡ Field</strong> — Generates <strong style="color:${color}">${card.field}</strong> energy each turn
          </div>
          <div class="preview-section preview-flavor">${card.flavor || ''}</div>
        </div>
      `
    } else {
      const typeNames = { anomaly: 'Anomaly', labtech: 'Lab Tech', theorem: 'Theorem', axiom: 'Axiom' }

      let ptInfo = ''
      if (card.type === CARD_TYPES.ANOMALY) {
        ptInfo = `
          <div class="preview-row">
            <span>Power: <strong style="color:#fff">${card.power}</strong></span>
            <span>Toughness: <strong style="color:#fff">${card.toughness - card.damage}</strong></span>
          </div>
        `
        if (card.damage > 0) {
          ptInfo += `<div class="preview-row" style="color:#ef4444">⚠ Damage: ${card.damage}</div>`
        }
      }

      let abilityInfo = ''
      if (card.ability?.desc) {
        const tagColors = { infinite: '#7c3aed', fluctuation: '#f59e0b', prune: '#ef4444', encode: '#22c55e', haste: '#f59e0b', unblockable: '#06b6d4', tunnel: '#06b6d4' }
        const tagColor = tagColors[card.ability.type] || '#888'
        abilityInfo = `<div class="preview-section"><span class="tag" style="background:${tagColor}33;border:1px solid ${tagColor};color:${tagColor}">${card.ability.type.toUpperCase()}</span> ${card.ability.desc}</div>`
      }

      let backlashInfo = ''
      if (card.backlash) {
        backlashInfo = `<div class="preview-section" style="color:#ef4444;background:#ef444411;border:1px solid #ef444433">⚠ Backlash: ${JSON.stringify(card.backlash).replace(/[{}"]/g, '').replace(/type:/g, '').replace(/value:/g, '').replace(/_/g, ' ')}</div>`
      }

      let costInfo = ''
      if (card.cost) {
        const parts = []
        for (const f of FIELD_TYPES) {
          if (card.cost[f]) parts.push(`<span style="color:${FIELD_COLORS[f]};font-weight:700">${card.cost[f]} ${f.charAt(0).toUpperCase() + f.slice(1)}</span>`)
        }
        if (card.cost.any) parts.push(`<span style="font-weight:700">${card.cost.any} Any</span>`)
        costInfo = `<div class="preview-row">Cost: ${parts.join(' + ') || 'Free'}</div>`
      }

      let effectInfo = ''
      if (card.effect) {
        const ef = card.effect
        const texts = {
          damage: `Deal ${ef.value} damage`,
          tunnel_damage: `Deal ${ef.value} unblockable damage`,
          debuff_all: `Enemy Anomalies get -${ef.power || 1}/-${ef.toughness || 1}`,
          counter: 'Counter target spell',
          board_wipe: `Destroy Anomalies with cost ≤ ${ef.powerMax}`,
          reduce: `Enemy Anomalies -${ef.value}/-${ef.value}`,
          instant_win: '★ YOU WIN THE GAME ★',
          ongoing_buff: `Your ${ef.field || 'all'} Anomalies +${ef.power || 0}/+${ef.toughness || 0}`,
          ongoing_drain: `Drain ${ef.value} Coherence each turn`,
          ongoing_toughness: `Your Anomalies get +0/+${ef.value}`,
          copy_theorem: 'Copy target Theorem'
        }
        effectInfo = `<div class="preview-section">Effect: ${texts[ef.type] || ''}</div>`
      }

      preview.innerHTML = `
        <div class="preview-frame" style="border:2px solid ${color}">
          <div class="preview-header" style="background:${color}44">
            <span>${card.name}</span>
            <span style="font-size:0.7rem;opacity:0.7">${card.field ? card.field.charAt(0).toUpperCase() + card.field.slice(1) : ''} ${typeNames[card.type] || card.type}</span>
          </div>
          <div style="height:80px;overflow:hidden;background:${color}11">${generateArt(card)}</div>
          ${costInfo}
          ${ptInfo}
          ${abilityInfo}
          ${effectInfo}
          ${backlashInfo}
          <div class="preview-section preview-flavor">${card.flavor || ''}</div>
        </div>
      `
    }

    preview.style.position = 'fixed'
    preview.style.left = Math.min(event.clientX + 20, window.innerWidth - 320) + 'px'
    preview.style.top = Math.min(event.clientY - 10, window.innerHeight - 400) + 'px'
    preview.style.zIndex = '1000'

    document.body.appendChild(preview)
    this.cardPreview = preview
  }

  hideCardPreview() {
    if (this.cardPreview) {
      this.cardPreview.remove()
      this.cardPreview = null
    }
  }

  renderMiddle(state) {
    const p = state.players[state.currentPlayerIndex]
    const phaseNames = {
      main1: 'Main Phase 1 — Play cards, then attack or end turn',
      declare_attackers: 'Select attackers from your battlefield',
      declare_blockers: 'Choose blockers for incoming attackers',
      main2: 'Main Phase 2 — Play more cards, then end turn'
    }

    const phaseEl = document.getElementById('phase-indicator')
    phaseEl.textContent = `${p.name} — ${phaseNames[state.phase] || state.phase}`
    phaseEl.innerHTML = `${p.name} — <span class="phase-name">${phaseNames[state.phase] || state.phase}</span>`

    const endBtn = document.getElementById('btn-end-turn')
    const attackBtn = document.getElementById('btn-attack')
    const isHuman = p.isHuman || state.isHotseat

    endBtn.classList.toggle('hidden',
      !(state.actionPending && isHuman && (state.phase === 'main1' || state.phase === 'main2')))
    endBtn.innerHTML = '⏭ End Turn'

    attackBtn.classList.toggle('hidden',
      !(state.actionPending && isHuman && state.phase === 'main1'))
    attackBtn.innerHTML = '⚔ Attack'

    // Block confirm
    let blockBtn = document.getElementById('btn-confirm-blockers')
    const blockDefender = state.players[1 - state.currentPlayerIndex]
    if (state.actionPending && state.phase === 'declare_blockers' && (blockDefender.isHuman || state.isHotseat)) {
      if (!blockBtn) {
        blockBtn = document.createElement('button')
        blockBtn.id = 'btn-confirm-blockers'
        blockBtn.className = 'block-btn'
        document.getElementById('game-middle').appendChild(blockBtn)
      }
      blockBtn.classList.remove('hidden')
      blockBtn.innerHTML = '🛡 Confirm Blockers'
      blockBtn.onclick = () => {
        this.game.declareBlockers(this.blockerSelections)
        this.blockerSelections = {}
        this.render()
      }
    } else if (blockBtn) blockBtn.classList.add('hidden')

    // Attack confirm
    let atkBtn = document.getElementById('btn-confirm-attackers')
    if (state.actionPending && isHuman && state.phase === 'declare_attackers') {
      if (!atkBtn) {
        atkBtn = document.createElement('button')
        atkBtn.id = 'btn-confirm-attackers'
        atkBtn.className = 'attack-btn'
        document.getElementById('game-middle').appendChild(atkBtn)
      }
      atkBtn.classList.remove('hidden')
      atkBtn.innerHTML = `⚔ Attack (${this.selectedAttackerUIDs.size} selected)`
      atkBtn.onclick = () => {
        const uids = [...this.selectedAttackerUIDs]
        this.selectedAttackerUIDs.clear()
        if (this.tutorial && this.tutorial.active) this.tutorial.checkAttack()
        this.game.confirmAttackers(uids)
        this.render()
      }
    } else if (atkBtn) atkBtn.classList.add('hidden')

    // Hint bar
    let hintBar = document.getElementById('action-hint')
    if (!hintBar) {
      hintBar = document.createElement('div')
      hintBar.id = 'action-hint'
      hintBar.className = 'action-hint'
      document.getElementById('game-middle').appendChild(hintBar)
    }

    if (state.actionPending && isHuman) {
      const hints = {
        main1: 'Play cards from your hand. Click a card, then ⚔ Attack or ⏭ End Turn.',
        declare_attackers: 'Click your Anomalies to select them, then confirm.',
        declare_blockers: 'Click your Anomalies to assign blockers, then confirm.',
        main2: 'Play more cards, then ⏭ End Turn.'
      }
      hintBar.textContent = hints[state.phase] || ''
      hintBar.classList.add('visible')
    } else {
      hintBar.classList.remove('visible')
    }

    // Infinite counter
    let infEl = document.getElementById('infinite-counter')
    if (!infEl) {
      infEl = document.createElement('div')
      infEl.id = 'infinite-counter'
      infEl.className = 'infinite-counter'
      document.getElementById('game-middle').appendChild(infEl)
    }
    infEl.textContent = p.infiniteCount >= 1 ? `∞ ${p.infiniteCount}/5 Ascension` : ''
    infEl.style.display = p.infiniteCount >= 1 ? 'block' : 'none'
  }

  toggleBlocker(uid) {
    const state = this.game.getState()
    const attackers = state.players[state.currentPlayerIndex].declaredAttackers
    if (attackers.length === 0) return
    const target = attackers[0].uid
    if (!this.blockerSelections[target]) this.blockerSelections[target] = []
    const arr = this.blockerSelections[target]
    const idx = arr.indexOf(uid)
    if (idx >= 0) arr.splice(idx, 1)
    else arr.push(uid)
    this.render()
  }

  renderLog() {
    const container = document.getElementById('log-messages')
    container.innerHTML = this.game.log.slice(-15).map(m =>
      `<div class="log-entry">${m}</div>`
    ).join('')
    container.scrollTop = container.scrollHeight
  }
}

export { Renderer }
