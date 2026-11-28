class Tutorial {
  constructor(game, renderer) {
    this.game = game
    this.renderer = renderer
    this.step = 0
    this.active = false
    this.expectedPlayUid = null

    this.steps = [
      {
        title: 'Welcome to Conjecture Cascade',
        msg: 'A physics/math card game.\n\nPlay Anomalies (creatures), deploy Lab Techs (artifacts), cast Theorems (spells), and invoke Axioms (ongoing effects) to reduce your opponent\'s <b>Coherence</b> to 0.\n\nEach card costs energy from 5 Field types. Your Fields generate energy each turn.',
        highlight: null
      },
      {
        title: 'Energy & Fields',
        msg: 'There are 5 energy types: <span style="color:#7c3aed">Quantum</span>, <span style="color:#ef4444">Planck</span>, <span style="color:#22c55e">Geometry</span>, <span style="color:#f59e0b">Relativity</span>, <span style="color:#06b6d4">Arithmetic</span>.<br><br>Cards in your hand with <b>⬡ Field</b> are Fields — they generate energy.<br><br>Try playing a Field card from your hand by clicking it.',
        highlight: 'field'
      },
      {
        title: 'Play Anomalies',
        msg: 'Now play an Anomaly (marked with <b>A</b>).<br><br>Anomalies are creatures that can attack and block. They have Power/Toughness shown at the bottom.<br><br>Click an Anomaly in your hand to cast it, if you have the energy.',
        highlight: 'anomaly'
      },
      {
        title: 'The Battlefield',
        msg: 'Your cards on the table are your <b>battlefield</b>.<br><br>Anomalies with <b>SS</b> have summoning sickness — they can\'t attack or use tap abilities yet. Next turn they\'ll be ready.<br><br>Your Fields generate energy automatically each turn.',
        highlight: 'battlefield'
      },
      {
        title: 'End Your Turn',
        msg: 'Click <b>End Turn</b> to pass to your opponent.<br><br>The AI will take their turn automatically.',
        highlight: 'end_turn'
      },
      {
        title: 'Your Turn Again',
        msg: 'Your Fields untapped and generated fresh energy. You drew a card.<br><br>Now let\'s attack! Click the <b>Attack</b> button to start combat.',
        highlight: 'attack'
      },
      {
        title: 'Declare Attackers',
        msg: 'Click an untapped Anomaly (one without SS) to select it as an attacker.<br><br>Selected cards glow red. Click <b>Attack (1)</b> to confirm.<br><br>If you have no eligible attackers, just click Attack or skip.',
        highlight: 'declare_attackers'
      },
      {
        title: 'Combat Explained',
        msg: 'Your attacker deals damage to the opponent equal to its Power. If blocked, both deal damage to each other.<br><br>If an Anomaly takes damage >= its Toughness, it dies.<br><br>First to 0 Coherence loses.',
        highlight: null
      },
      {
        title: 'Infinite & Backlash',
        msg: 'Some cards have <b style="color:#7c3aed">∞ Infinite</b> — powerful effects that come with <b style="color:#ef4444">⚠ Backlash</b> (penalties).<br><br>Triggering 5+ Infinite effects wins you the game instantly (Ascension win).<br><br>Lab Techs (⚙) have tap abilities you can activate. Axioms (⊢) create ongoing effects.',
        highlight: null
      },
      {
        title: 'Tutorial Complete!',
        msg: 'You\'re ready!<br><br>Reduce the opponent\'s Coherence to 0, or trigger Ascension with 5 Infinite effects.<br><br><span style="color:#888">Hover any card for full details. The game log tracks everything.</span>',
        highlight: null
      }
    ]
  }

  start() {
    this.active = true
    this.step = 0
    this.showStep()
  }

  showStep() {
    if (!this.active || this.step >= this.steps.length) {
      this.end()
      return
    }

    const s = this.steps[this.step]
    this.renderOverlay(s.title, s.msg)
    this.highlightElement(s.highlight)

    let btnLabel = 'Next'
    if (this.step === this.steps.length - 1) btnLabel = 'Finish'

    const actions = document.querySelector('.tutorial-actions')
    if (actions) {
      actions.innerHTML = ''
      const skipBtn = document.createElement('button')
      skipBtn.className = 'tutorial-btn tutorial-btn-skip'
      skipBtn.textContent = 'Skip Tutorial'
      skipBtn.onclick = () => this.end()
      actions.appendChild(skipBtn)

      const nextBtn = document.createElement('button')
      nextBtn.className = 'tutorial-btn'
      nextBtn.textContent = btnLabel
      nextBtn.onclick = () => {
        this.nextStep()
      }
      actions.appendChild(nextBtn)
    }
  }

  renderOverlay(title, msg) {
    const existing = document.getElementById('tutorial-overlay')
    if (existing) existing.remove()

    const overlay = document.createElement('div')
    overlay.id = 'tutorial-overlay'
    overlay.className = 'tutorial-overlay'
    overlay.innerHTML = `
      <div class="tutorial-box">
        <div class="tutorial-title">${title}</div>
        <div class="tutorial-msg">${msg}</div>
        <div class="tutorial-actions"></div>
      </div>
    `
    document.getElementById('game-board').appendChild(overlay)
  }

  highlightElement(type) {
    document.querySelectorAll('.tutorial-highlight').forEach(el => {
      el.classList.remove('tutorial-highlight')
    })
    if (!type) return

    setTimeout(() => {
      switch (type) {
        case 'field':
          document.querySelectorAll('.hand .card').forEach(el => {
            const uid = el.dataset.cardUid
            if (uid) {
              const card = this.findCard(uid)
              if (card && card.type === 'field') el.classList.add('tutorial-highlight')
            }
          })
          break
        case 'anomaly':
          document.querySelectorAll('.hand .card').forEach(el => {
            const uid = el.dataset.cardUid
            if (uid) {
              const card = this.findCard(uid)
              if (card && card.type === 'anomaly') el.classList.add('tutorial-highlight')
            }
          })
          break
        case 'battlefield':
          document.querySelector('#bottom-battlefield')?.querySelectorAll('.card').forEach(el => {
            el.classList.add('tutorial-highlight')
          })
          break
        case 'end_turn':
          document.getElementById('btn-end-turn')?.classList.add('tutorial-highlight')
          break
        case 'attack':
          document.getElementById('btn-attack')?.classList.add('tutorial-highlight')
          break
        case 'declare_attackers':
          document.querySelector('#bottom-battlefield .card.clickable')?.classList.add('tutorial-highlight')
          break
      }
    }, 100)
  }

  findCard(uid) {
    if (!uid) return null
    for (const p of this.game.players) {
      for (const list of [p.hand, p.battlefield]) {
        const found = list.find(c => c.uid === uid)
        if (found) return found
      }
    }
    return null
  }

  checkCardPlay(uid) {
    if (!this.active) return true
    const card = this.findCard(uid)
    if (!card) return true

    // If we're on the play field step and they played a field, advance
    if (this.step <= 1 && card.type === 'field') {
      this.advanceTo(2)
      return true
    }
    // If we're on the play anomaly step and they played an anomaly, advance
    if (this.step <= 2 && card.type === 'anomaly') {
      this.advanceTo(3)
      return true
    }

    return true
  }

  checkEndTurn() {
    if (!this.active) return true
    if (this.step <= 4) {
      this.advanceTo(5)
    }
    return true
  }

  checkStartCombat() {
    if (!this.active) return true
    if (this.step <= 5) {
      this.advanceTo(6)
    }
    return true
  }

  checkAttack() {
    if (!this.active) return true
    if (this.step <= 6) {
      this.advanceTo(7)
    }
    return true
  }

  advanceTo(targetStep) {
    if (this.step < targetStep) {
      this.step = targetStep
      const overlay = document.getElementById('tutorial-overlay')
      if (overlay) overlay.remove()
      document.querySelectorAll('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'))
      this.showStep()
    }
  }

  nextStep() {
    this.step++
    const overlay = document.getElementById('tutorial-overlay')
    if (overlay) overlay.remove()
    document.querySelectorAll('.tutorial-highlight').forEach(el => {
      el.classList.remove('tutorial-highlight')
    })

    if (this.step >= this.steps.length) {
      this.end()
    } else {
      this.showStep()
    }
  }

  end() {
    this.active = false
    document.getElementById('tutorial-overlay')?.remove()
    document.querySelectorAll('.tutorial-highlight').forEach(el => {
      el.classList.remove('tutorial-highlight')
    })
    document.getElementById('tutorial-hint')?.remove()
  }
}

export { Tutorial }
