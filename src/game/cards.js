const FIELD_TYPES = ['quantum', 'planck', 'geometry', 'relativity', 'arithmetic']

const FIELD_COLORS = {
  quantum: '#7c3aed',
  planck: '#ef4444',
  geometry: '#22c55e',
  relativity: '#f59e0b',
  arithmetic: '#06b6d4'
}

const FIELD_NAMES = {
  quantum: 'Quantum',
  planck: 'Planck',
  geometry: 'Geometry',
  relativity: 'Relativity',
  arithmetic: 'Arithmetic'
}

const CARD_TYPES = {
  FIELD: 'field',
  ANOMALY: 'anomaly',
  LAB_TECH: 'labtech',
  THEOREM: 'theorem',
  AXIOM: 'axiom'
}

const CASCADE = {
  BASE: 'Base Set',
  INFINITE: 'Infinite Horizons',
  HOLOGRAPHIC: 'Holographic Boundary',
  FOAM: 'Foam Fluctuations',
  EMERGENT: 'Emergent Life',
  PRUNE: 'Multiverse Pruning',
  ENTROPY: 'Entropy Descent',
  INFLATION: 'Eternal Inflation',
  NEWTON: 'Newtonian Dominion',
  WAVE: 'Wave-Particle Duality',
  NUCLEAR: 'Atomic Collapse',
  COSMIC: 'Cosmic Horizon',
  UNCERTAINTY: 'Uncertainty Principle',
  CHAOS: 'Strange Attractors',
  COMPUTE: 'Computational Universe'
}

// ===========================================
// FULL CARD DATABASE
// ===========================================
const ALL_CARDS = [

  // ======== BASE SET ========

  // -- Quantum Anomalies --
  { id: 'bq1', name: 'Quantum Glitch', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 1 }, basePower: 2, baseToughness: 1,
    ability: { type: 'haste', desc: 'Can attack immediately.' },
    flavor: 'A flicker in the void. It hates you.' },

  { id: 'bq2', name: 'Phase Shifter', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 1, any: 1 }, basePower: 1, baseToughness: 3,
    ability: { type: 'unblockable', desc: 'Can\'t be blocked.' },
    flavor: 'Out of phase. Out of fucks.' },

  { id: 'bq3', name: 'Superposition Elemental', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2, any: 1 }, basePower: 2, baseToughness: 2,
    ability: { type: 'math', mathAbility: 'hand_power', desc: '+1/+0 for each card in hand.' },
    flavor: 'Both alive and dead. Mostly annoyed.' },

  { id: 'bq4', name: 'Quantum Tunnel Rat', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2 }, basePower: 1, baseToughness: 1,
    ability: { type: 'tunnel', desc: 'Can attack through blockers.' },
    flavor: 'Barrier? What barrier?' },

  { id: 'bq5', name: 'Entanglement Pair', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 1, any: 2 }, basePower: 3, baseToughness: 2,
    ability: { type: 'math', mathAbility: 'board_toughness', desc: '+0/+1 for each Anomaly you control.' },
    flavor: 'Spooky action at a distance. Very spooky. Very distant.' },

  // -- Planck Anomalies --
  { id: 'bp1', name: 'Planck Gnaw', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 1 }, basePower: 2, baseToughness: 2,
    flavor: 'At the smallest scale, everything bites.' },

  { id: 'bp2', name: 'Heat Death Drifter', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2, any: 1 }, basePower: 4, baseToughness: 2,
    flavor: 'Wanders toward maximum entropy. Slowly. Malevolently.' },

  { id: 'bp3', name: 'Vacuum Decayer', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 1, any: 2 }, basePower: 3, baseToughness: 3,
    ability: { type: 'decay', desc: 'Each turn: -1 toughness, +1 power.' },
    flavor: 'False vacuum. True regret.' },

  { id: 'bp4', name: 'Singularity Pup', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3 }, basePower: 2, baseToughness: 2,
    ability: { type: 'math', mathAbility: 'grave_power', desc: '+1/+0 for each card in graveyard.' },
    flavor: 'Compact. Dense. Needs to be walked.' },

  // -- Geometry Anomalies --
  { id: 'bg1', name: 'Geometric Construct', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 1, any: 1 }, basePower: 2, baseToughness: 3,
    flavor: 'Perfect angles. Imperfect temper.' },

  { id: 'bg2', name: 'Fractal Echo', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 2 }, basePower: 1, baseToughness: 1,
    ability: { type: 'copy_self', desc: 'When played, create a copy (max 3 total).' },
    flavor: 'Zoom in. It\'s still flipping you off.' },

  { id: 'bg3', name: 'Tetrahedron of Hate', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 2, any: 1 }, basePower: 3, baseToughness: 4,
    flavor: 'Four faces. All angry.' },

  // -- Relativity Anomalies --
  { id: 'br1', name: 'Spacetime Warper', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 1, any: 1 }, basePower: 1, baseToughness: 4,
    flavor: 'Bends space. Bends expectations. Bends over backward to annoy you.' },

  { id: 'br2', name: 'Temporal Echo', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 2, any: 1 }, basePower: 2, baseToughness: 3,
    ability: { type: 'vigilance', desc: 'Can attack without tapping.' },
    flavor: 'Past you was smarter. Present you is sad.' },

  { id: 'br3', name: 'Light Cone Observer', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 3 }, basePower: 3, baseToughness: 2,
    ability: { type: 'math', mathAbility: 'life_power', desc: '+1/+0 for every 5 Coherence.' },
    flavor: 'Watches everything. Judges accordingly.' },

  // -- Arithmetic Anomalies --
  { id: 'ba1', name: 'Counting Error', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 1 }, basePower: 1, baseToughness: 2,
    ability: { type: 'math', mathAbility: 'life_power', desc: '+1/+0 per 5 Coherence.' },
    flavor: 'Off by one. Always.' },

  { id: 'ba2', name: 'Division by Zero', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 1, any: 2 }, basePower: 5, baseToughness: 1,
    flavor: 'Undefined. Unstoppable. Unhinged.' },

  { id: 'ba3', name: 'Prime Sieve', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2,
    ability: { type: 'math', mathAbility: 'hand_power', desc: '+1/+0 per card in hand.' },
    flavor: 'Sifts the composite from the prime. Very judgemental.' },

  // ======== CASCADE 1: INFINITE HORIZONS ========

  { id: 'c1_1', name: 'Zeno\'s Infinite Halver', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 2, quantum: 1 }, basePower: 0, baseToughness: 5,
    ability: { type: 'infinite', desc: '∞ Can block any number of attackers.' },
    backlash: { type: 'coherence_loss', value: 2 },
    flavor: 'Gets halfway there. Forever. Heat death sighs.' },

  { id: 'c1_2', name: 'Cantor Dust Swarm', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 3 }, basePower: 1, baseToughness: 1,
    ability: { type: 'infinite', desc: '∞ On play: create 1/1 tokens equal to hand size.' },
    backlash: { type: 'exile_half' },
    flavor: 'Uncountably many specks. Your table is now cluttered.' },

  { id: 'c1_3', name: 'Gödel Incompleteness Gremlin', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 4 }, basePower: 3, baseToughness: 3,
    ability: { type: 'infinite', desc: '∞ Ignore one backlash this turn.' },
    backlash: { type: 'opponent_search' },
    flavor: 'This system is incomplete. Also inconsistent. Also insulting your mother.' },

  { id: 'c1_4', name: 'Hilbert Hotel Anomaly', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2,
    ability: { type: 'infinite', desc: '∞ Play an extra card this turn.' },
    backlash: { type: 'random_exile' },
    flavor: 'Infinite rooms. Infinite guests. Infinite \'no vacancy\' signs.' },

  { id: 'c1_5', name: 'Banach-Tarski Disassembler', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 2, planck: 1 }, basePower: 3, baseToughness: 3,
    ability: { type: 'infinite', desc: '∞ Copy target Anomaly you control.' },
    backlash: { type: 'exile_self', alsoExileCopy: true },
    flavor: 'Cut one ball into two. Geometry hates you.' },

  { id: 'c1_6', name: 'Supertask Paradox', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 3 }, basePower: 1, baseToughness: 1,
    ability: { type: 'infinite', desc: '∞ Deal 2 damage, repeatable.' },
    backlash: { type: 'self_damage', value: 2 },
    flavor: 'Lamp on. Lamp off. Lamp gives up and suicides.' },

  { id: 'c1_7', name: 'Russell\'s Paradox Barber', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 3 }, basePower: 4, baseToughness: 2,
    ability: { type: 'infinite', desc: '∞ Destroy all 1/1 creatures.' },
    backlash: { type: 'self_damage', value: 3 },
    flavor: 'Shaves all who don\'t shave themselves. Then panics.' },

  { id: 'c1_8', name: 'Turing Halting Nightmare', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 4 }, basePower: 0, baseToughness: 6,
    ability: { type: 'infinite', desc: '∞ Opponent skips their next turn.' },
    backlash: { type: 'lose_next_turn' },
    flavor: 'Does it stop? Long enough to flip you off.' },

  { id: 'c1_9', name: 'Ackermann Hyperoperation Glitch', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 5 }, basePower: 5, baseToughness: 5,
    ability: { type: 'infinite', desc: '∞ Double all damage this turn.' },
    backlash: { type: 'coherence_loss', value: 5 },
    flavor: 'Grows faster than therapy can bill you.' },

  { id: 'c1_10', name: 'Busy Beaver Anomaly', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 3 }, basePower: 1, baseToughness: 1,
    ability: { type: 'infinite', desc: '∞ Grows +1/+1 each turn.' },
    backlash: { type: 'coherence_loss', value: 7 },
    flavor: 'Runs longer than the universe. Then universe pulls the plug.' },

  { id: 'c1_11', name: 'Eternal Recurrence Loop', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 4 }, basePower: 2, baseToughness: 4,
    ability: { type: 'infinite', desc: '∞ Return to hand at end step.' },
    backlash: { type: 'coherence_loss', value: 5 },
    flavor: 'Same life forever. Same regret. Same why did I solve this.' },

  // ======== CASCADE 2: HOLOGRAPHIC BOUNDARY ========

  { id: 'c2_1', name: 'AdS/CFT Correspondence Anomaly', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3, relativity: 1 }, basePower: 3, baseToughness: 8,
    ability: { type: 'encode', desc: '⊞ Encoded: your Anomalies get +1/+0.' },
    flavor: 'Gravity\'s just quantum gossip on the edge of reality.' },

  { id: 'c2_2', name: 'Bekenstein Bound Violator', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 4 }, basePower: 2, baseToughness: 5,
    ability: { type: 'encode', desc: '⊞ Decode: damage opponent = encoded Anomalies x 2.' },
    backlash: { type: 'coherence_loss', value: 10 },
    flavor: 'Too much data on the surface. Congrats, you\'re a singularity.' },

  { id: 'c2_3', name: 'Holographic Mirage', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 2 }, basePower: 1, baseToughness: 4,
    ability: { type: 'encode', desc: '⊞ Encoded: can\'t be targeted.' },
    flavor: 'It\'s not real. You\'re not real. The damage is very real.' },

  { id: 'c2_4', name: 'Rindler Horizon Drifter', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 3 }, basePower: 4, baseToughness: 2,
    ability: { type: 'encode', desc: '⊞ Encoded: can\'t be attacked.' },
    flavor: 'Accelerating so fast the universe cuts you off.' },

  { id: 'c2_5', name: 'Entropic Screen Glitch', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2, quantum: 1 }, basePower: 2, baseToughness: 3,
    ability: { type: 'encode', desc: '⊞ Encoded: +0/+2, deals 1 damage when hit.' },
    flavor: 'Your 3D life is 2D entropy pretending to matter.' },

  { id: 'c2_6', name: 'Black Hole Information Leak', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3 }, basePower: 1, baseToughness: 1,
    ability: { type: 'encode', desc: '⊞ Decode: return a card from exile.' },
    flavor: 'Info wasn\'t lost. Just filed under \'misc\' on the edge.' },

  { id: 'c2_7', name: 'Maldacena Duality Echo', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 4 }, basePower: 3, baseToughness: 4,
    ability: { type: 'encode', desc: '⊞ Encoded: copies effects from other encoded Anomalies.' },
    flavor: 'Gravity in bulk = strings on boundary. Your ego = strings on fire.' },

  // ======== CASCADE 3: FOAM FLUCTUATIONS ========

  { id: 'c3_1', name: 'Planck Foam Popper', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 1 }, basePower: 1, baseToughness: 1,
    ability: { type: 'fluctuation', desc: '✦ Roll d6: 3+ = 1 damage, 5+ = make 1/1 token.' },
    flavor: 'Space-time sneezed. Out popped something that hates you.' },

  { id: 'c3_2', name: 'Virtual Pair Annihilator', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2 }, basePower: 2, baseToughness: 2,
    ability: { type: 'fluctuation', desc: '✦ When played: 50% exile self + target small enemy.' },
    flavor: 'Borrowed energy. Borrowed time. Borrowed your dignity.' },

  { id: 'c3_3', name: 'Casimir Force Squeezer', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3 }, basePower: 0, baseToughness: 5,
    ability: { type: 'fluctuation', desc: '✦ Squeeze two Anomalies together: deal damage.' },
    flavor: 'Vacuum plates pull harder than your ex.' },

  { id: 'c3_4', name: 'Hawking Radiation Leaker', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3 }, basePower: 1, baseToughness: 3,
    ability: { type: 'fluctuation', desc: '✦ When damaged: heal 1.' },
    flavor: 'Black hole diet cheat code. Particles escape and flip you off.' },

  { id: 'c3_5', name: 'Wheeler\'s Foam Gremlin', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2, planck: 1 }, basePower: 3, baseToughness: 1,
    ability: { type: 'fluctuation', desc: '✦ At upkeep: swap P/T of random Anomaly.' },
    flavor: 'John Wheeler said spacetime is drunk and flipping tables.' },

  { id: 'c3_6', name: 'Spacetime Itch Scratcher', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 4 }, basePower: 4, baseToughness: 2,
    ability: { type: 'fluctuation', desc: '✦ Opponent pays 1 energy or this deals 2 damage.' },
    flavor: 'Reality has dandruff. Scratch too hard and it bleeds universes.' },

  // ======== CASCADE 4: EMERGENT LIFE ========

  { id: 'c4_1', name: 'Autocatalytic Foam Seed', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2, quantum: 1 }, basePower: 1, baseToughness: 2,
    ability: { type: 'emerge', desc: '◆ Emerge (3+ triggers): spawn 1/1 token and +1/+1.' },
    backlash: { type: 'self_damage', value: 2 },
    flavor: 'Nothing learned to copy itself. Then it learned to hate.' },

  { id: 'c4_2', name: 'Error-Correcting Viral Packet', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3 }, basePower: 2, baseToughness: 5,
    ability: { type: 'emerge', desc: '◆ When damaged: heal 1, deal 1 to attacker.' },
    flavor: 'DNA says \'fix me\'. Foam says \'fix you into me\'.' },

  { id: 'c4_3', name: 'Prion-Like Conformation Glitch', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3 }, basePower: 1, baseToughness: 1,
    ability: { type: 'emerge', desc: '◆ Infect target Anomaly: -1/-1 each turn.' },
    flavor: 'Folds wrong once. Folds everything wrong forever.' },

  { id: 'c4_4', name: 'Phase Transition Swarm', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2 }, basePower: 2, baseToughness: 2,
    ability: { type: 'emerge', desc: '◆ If 4+ Anomalies on board: all +1/+1.' },
    flavor: 'Critical point hit. Order emerges. Regret immediately follows.' },

  { id: 'c4_5', name: 'Quorum-Sensing Noise', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3 }, basePower: 1, baseToughness: 3,
    ability: { type: 'emerge', desc: '◆ If 3+ Anomalies: all gain haste.' },
    flavor: 'Bacteria whisper. Foam screams. Everyone runs at once.' },

  // ======== CASCADE 5: MULTIVERSE PRUNING ========

  { id: 'c5_1', name: 'Everett Branch Slicer', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2 }, basePower: 2, baseToughness: 2,
    ability: { type: 'prune', desc: '✂ Exile target enemy Anomaly with power ≤ 2.' },
    backlash: { type: 'random_exile' },
    flavor: 'Prune the timeline where they won. Prune the one where you feel bad.' },

  { id: 'c5_2', name: 'Decoherence Reaper', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3 }, basePower: 2, baseToughness: 2,
    ability: { type: 'prune', desc: '✂ Pay 1 Coherence: counter target spell.' },
    flavor: 'Wave function collapses. They chose poorly.' },

  { id: 'c5_3', name: 'Many-Worlds Pruner', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 4 }, basePower: 1, baseToughness: 5,
    ability: { type: 'prune', desc: '✂ At upkeep: exile random Anomaly from anywhere.' },
    backlash: { type: 'random_exile' },
    flavor: 'Infinite yous. Finite fucks to give.' },

  { id: 'c5_4', name: 'Branching Suicide Gremlin', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2, quantum: 1 }, basePower: 3, baseToughness: 3,
    ability: { type: 'prune', desc: '✂ Sacrifice: exile all enemy Anomalies with same P/T.' },
    flavor: 'This version dies so others live. The others are dicks anyway.' },

  { id: 'c5_5', name: 'Quantum Darwinism Predator', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3, geometry: 1 }, basePower: 4, baseToughness: 2,
    ability: { type: 'prune', desc: '✂ When attacks: exile weakest enemy Anomaly.' },
    flavor: 'Survival of the most observed. You\'re unobserved. Bye.' },

  // ======== CASCADE 6: ENTROPY DESCENT ========

  { id: 'c6_1', name: 'Boltzmann Brain Flicker', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3 }, basePower: 1, baseToughness: 1,
    ability: { type: 'entropy', desc: 'Δ +1 counter/turn. At 5: deal 5 damage.' },
    backlash: { type: 'coherence_loss', value: 3 },
    flavor: 'A brain pops into existence, thinks about you, then pops out.' },

  { id: 'c6_2', name: 'Heat Death Harbinger', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 4 }, basePower: 0, baseToughness: 6,
    ability: { type: 'entropy', desc: 'Δ +1 counter/turn. At 6: all Anomalies -1/-1.' },
    flavor: 'Stars wink out. Galaxies drift. Your deck says same energy.' },

  { id: 'c6_3', name: 'Arrow of Time Dragger', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 3 }, basePower: 2, baseToughness: 4,
    ability: { type: 'entropy', desc: 'Δ Opponent skips draw step if they have counters.' },
    flavor: 'Time\'s arrow points forward. Yours points into the trash.' },

  { id: 'c6_4', name: 'Free Energy Dissipator', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3 }, basePower: 2, baseToughness: 2,
    ability: { type: 'entropy', desc: 'Δ Steal 1 energy per counter.' },
    flavor: 'No free lunch. Only free regret and wasted gradients.' },

  // ======== CASCADE 7: ETERNAL INFLATION ========

  { id: 'c7_1', name: 'False Vacuum Bubble Nucleator', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2, quantum: 1 }, basePower: 1, baseToughness: 2,
    ability: { type: 'bubble', desc: '○ Each end step: spawn 1/1 bubble token.' },
    backlash: { type: 'self_damage', value: 3 },
    flavor: 'One bubble. Then two. Then the cosmos is bubble wrap popping forever.' },

  { id: 'c7_2', name: 'Chaotic Eternal Inflator', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3 }, basePower: 2, baseToughness: 3,
    ability: { type: 'bubble', desc: '○ When attacks: spawn bubble, gain energy = bubbles.' },
    flavor: 'Inflation doesn\'t stop. It just gets sloppier.' },

  { id: 'c7_3', name: 'Pocket Universe Spawner', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3 }, basePower: 1, baseToughness: 4,
    ability: { type: 'bubble', desc: '○ On play: spawn 2 bubble tokens.' },
    flavor: 'Your pocket universe had kids. Now it\'s multiversal daycare.' },

  // ======== LAB TECHS (All Cascades) ========

  { id: 'lt1', name: 'Field Stabilizer', cascade: CASCADE.BASE, type: CARD_TYPES.LAB_TECH, field: 'quantum',
    cost: { quantum: 2 },
    ability: { type: 'tap_add', field: 'quantum', value: 2, desc: 'Tap: Add 2 Quantum energy.' },
    flavor: 'Stabilizes the jitter. Barely.' },

  { id: 'lt2', name: 'Energy Siphon', cascade: CASCADE.BASE, type: CARD_TYPES.LAB_TECH, field: 'quantum',
    cost: { quantum: 1, any: 1 },
    ability: { type: 'tap_draw', value: 1, desc: 'Tap: Draw a card.' },
    flavor: 'Sucks energy from adjacent dimensions. They bill you.' },

  { id: 'lt3', name: 'Probability Forger', cascade: CASCADE.BASE, type: CARD_TYPES.LAB_TECH, field: 'arithmetic',
    cost: { arithmetic: 2 },
    ability: { type: 'tap_buff', power: 1, toughness: 1, target: 'anomaly', desc: 'Tap: +1/+1 to target Anomaly.' },
    flavor: 'Fudges the numbers. Reality doesn\'t check the math.' },

  { id: 'lt4', name: 'Entropy Sink', cascade: CASCADE.BASE, type: CARD_TYPES.LAB_TECH, field: 'planck',
    cost: { planck: 3 },
    ability: { type: 'tap_heal', value: 3, desc: 'Tap: Heal 3 Coherence.' },
    flavor: 'Dumps your disorder into a parallel universe. They\'re pissed.' },

  { id: 'lt5', name: 'Loop Stabilizer', cascade: CASCADE.INFINITE, type: CARD_TYPES.LAB_TECH, field: 'quantum',
    cost: { quantum: 2 },
    ability: { type: 'infinite', desc: '∞ Tap: Next backlash this turn is halved.' },
    backlash: { type: 'coherence_loss', value: 1 },
    flavor: 'Math\'s safety rails. Made of hope and duct tape.' },

  { id: 'lt6', name: 'Infinite Energy Extractor', cascade: CASCADE.INFINITE, type: CARD_TYPES.LAB_TECH, field: 'planck',
    cost: { planck: 3 },
    ability: { type: 'infinite', desc: '∞ Tap: Add 3 energy of any type.' },
    backlash: { type: 'coherence_loss', value: 4 },
    flavor: 'Free energy forever. The universe sends its regards via heat death.' },

  { id: 'lt7', name: 'Aleph-Null Harvester', cascade: CASCADE.INFINITE, type: CARD_TYPES.LAB_TECH, field: 'arithmetic',
    cost: { arithmetic: 2 },
    ability: { type: 'infinite', desc: '∞ Tap: Draw cards equal to hand size.' },
    backlash: { type: 'opponent_draw', value: 2 },
    flavor: 'Countable infinity is cute. Uncountable just laughed at you.' },

  { id: 'lt8', name: 'Branch Pruning Shears', cascade: CASCADE.PRUNE, type: CARD_TYPES.LAB_TECH, field: 'quantum',
    cost: { quantum: 2 },
    ability: { type: 'prune', desc: '✂ Tap: Exile target small Anomaly (cost ≤ 2).' },
    flavor: 'Snip snip. Timeline bleeds. Your guilt is in another branch.' },

  { id: 'lt9', name: 'Holographic Projector', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.LAB_TECH, field: 'quantum',
    cost: { quantum: 3 },
    ability: { type: 'encode', desc: '⊞ Tap: Project one encoded Anomaly\'s effect to any target.' },
    flavor: '2D data pretends to be 3D attack. Your face pretends not to hurt.' },

  { id: 'lt10', name: 'Primordial Soup Distiller', cascade: CASCADE.EMERGENT, type: CARD_TYPES.LAB_TECH, field: 'planck',
    cost: { planck: 3 },
    ability: { type: 'tap_buff', power: 1, toughness: 0, target: 'all', desc: 'Tap: +1/+0 to all your Anomalies.' },
    flavor: 'Soup simmers. Complexity boils. Your deck is now soup.' },

  // ======== THEOREMS (All Cascades) ========

  { id: 'th1', name: 'Equation of State', cascade: CASCADE.BASE, type: CARD_TYPES.THEOREM, field: 'arithmetic',
    cost: { arithmetic: 1 },
    effect: { type: 'damage', value: 3, target: 'any' },
    flavor: 'Solve for X. X = pain.' },

  { id: 'th2', name: 'Quantum Tunneling', cascade: CASCADE.BASE, type: CARD_TYPES.THEOREM, field: 'quantum',
    cost: { quantum: 2 },
    effect: { type: 'tunnel_damage', value: 4 },
    flavor: 'Barrier says no. Physics says \'lol watch this\'.' },

  { id: 'th3', name: 'Entropic Decay', cascade: CASCADE.BASE, type: CARD_TYPES.THEOREM, field: 'planck',
    cost: { planck: 2 },
    effect: { type: 'debuff_all', power: -1, toughness: -1 },
    flavor: 'Everything falls apart. This theorem just speeds it up.' },

  { id: 'th4', name: 'Infinite Regress Theorem', cascade: CASCADE.INFINITE, type: CARD_TYPES.THEOREM, field: 'arithmetic',
    cost: { arithmetic: 3 },
    effect: { type: 'damage', value: 5, target: 'any' },
    ability: { type: 'infinite', desc: '∞ Copy this Theorem.' },
    backlash: { type: 'opponent_search' },
    flavor: 'Why? Because why not? Because why not?' },

  { id: 'th5', name: 'Omega Collapse', cascade: CASCADE.INFINITE, type: CARD_TYPES.THEOREM, field: 'quantum',
    cost: { quantum: 4 },
    effect: { type: 'board_wipe', powerMax: 3 },
    backlash: { type: 'exile_half' },
    flavor: 'Everything ends. Even infinity. Especially infinity.' },

  { id: 'th6', name: 'Diagonalization Strike', cascade: CASCADE.INFINITE, type: CARD_TYPES.THEOREM, field: 'arithmetic',
    cost: { arithmetic: 2 },
    effect: { type: 'counter', desc: 'Counter target spell.' },
    backlash: { type: 'coherence_loss', value: 2 },
    flavor: 'Cantor walks diagonally through your spell list. It\'s now a shopping list.' },

  { id: 'th7', name: 'Second Law Invocation', cascade: CASCADE.ENTROPY, type: CARD_TYPES.THEOREM, field: 'planck',
    cost: { planck: 3 },
    effect: { type: 'debuff_all', power: -2, toughness: -2 },
    flavor: 'Thou shalt increase disorder. No exceptions. No appeals.' },

  { id: 'th8', name: 'Bubble Percolation Burst', cascade: CASCADE.INFLATION, type: CARD_TYPES.THEOREM, field: 'quantum',
    cost: { quantum: 3 },
    effect: { type: 'damage', value: 4, target: 'opponent' },
    flavor: 'Percolation threshold hit. Universes leak everywhere.' },

  // ======== AXIOMS (All Cascades) ========

  { id: 'ax1', name: 'Quantum Supremacy Axiom', cascade: CASCADE.BASE, type: CARD_TYPES.AXIOM, field: 'quantum',
    cost: { quantum: 3 },
    effect: { type: 'ongoing_buff', power: 1, toughness: 0, field: 'quantum' },
    flavor: 'Quantum says it\'s better. Reality says prove it. Quantum does.' },

  { id: 'ax2', name: 'Thermodynamic Imperative', cascade: CASCADE.BASE, type: CARD_TYPES.AXIOM, field: 'planck',
    cost: { planck: 3 },
    effect: { type: 'ongoing_drain', value: 1 },
    flavor: 'Entropy always wins. This axiom just picks a side.' },

  { id: 'ax3', name: 'Geometric Unity', cascade: CASCADE.BASE, type: CARD_TYPES.AXIOM, field: 'geometry',
    cost: { geometry: 2 },
    effect: { type: 'ongoing_toughness', value: 1 },
    flavor: 'All angles are right angles if you try hard enough.' },

  { id: 'ax4', name: 'Eternal Inflation Axiom', cascade: CASCADE.INFLATION, type: CARD_TYPES.AXIOM, field: 'quantum',
    cost: { quantum: 4 },
    effect: { type: 'ongoing_buff', power: 1, toughness: 0, field: 'any' },
    flavor: 'Inflation is eternal. Your patience is not.' },

  { id: 'ax5', name: 'Entropy Maximum Axiom', cascade: CASCADE.ENTROPY, type: CARD_TYPES.AXIOM, field: 'planck',
    cost: { planck: 4 },
    effect: { type: 'ongoing_drain', value: 2 },
    flavor: 'Maximum entropy. Minimum fun. GG.' },

  // ======== BASE SET EXPANSION ========

  { id: 'bq6', name: 'Quantum Decoherence Glitch', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2 }, basePower: 3, baseToughness: 1,
    flavor: 'Reality checked out. No forwarding address.' },

  { id: 'bq7', name: 'Spin Entangler', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 1, any: 2 }, basePower: 2, baseToughness: 4,
    ability: { type: 'math', mathAbility: 'board_toughness', desc: '+0/+1 per Anomaly you control.' },
    flavor: 'Spooky connection. Spookier when it judges your life choices.' },

  { id: 'bp5', name: 'Planck Length Ruler', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 1 }, basePower: 1, baseToughness: 3,
    flavor: 'Smallest measurement. Biggest attitude.' },

  { id: 'bp6', name: 'Absolute Zero Elemental', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2, any: 2 }, basePower: 4, baseToughness: 4,
    ability: { type: 'decay', desc: 'Each turn: -1 toughness, +1 power.' },
    flavor: 'Zero motion. Zero emotion. Infinite disappointment.' },

  { id: 'bg4', name: 'Mobius Stripper', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 2 }, basePower: 1, baseToughness: 2,
    ability: { type: 'unblockable', desc: 'Can\'t be blocked.' },
    flavor: 'One side. One edge. One way to flip you off.' },

  { id: 'bg5', name: 'Geodesic Dome Crasher', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 3, any: 1 }, basePower: 4, baseToughness: 3,
    flavor: 'Strongest shape. Weakest patience.' },

  { id: 'br4', name: 'Time Dialation Drifter', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 2 }, basePower: 2, baseToughness: 2,
    ability: { type: 'vigilance', desc: 'Can attack without tapping.' },
    flavor: 'Moves so fast everyone else is frozen. Still loses fights.' },

  { id: 'br5', name: 'Mass-Energy Convertor', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 1, any: 2 }, basePower: 2, baseToughness: 5,
    flavor: 'E = mc^2. E = your face meeting my fist. Same thing.' },

  { id: 'ba4', name: 'Irrational Number Beast', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 2, any: 1 }, basePower: 3, baseToughness: 3,
    ability: { type: 'math', mathAbility: 'hand_power', desc: '+1/+0 per card in hand.' },
    flavor: 'Pi goes on forever. So does this thing\'s grudge.' },

  { id: 'ba5', name: 'Logarithmic Spiral', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 3 }, basePower: 1, baseToughness: 6,
    ability: { type: 'math', mathAbility: 'life_power', desc: '+1/+0 per 5 Coherence.' },
    flavor: 'Grows slowly. Then suddenly. Then you lose.' },

  // ======== CASCADE 1: INFINITE HORIZONS EXPANSION ========

  { id: 'c1_12', name: 'Aleph-Null Swarm', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 3, any: 1 }, basePower: 1, baseToughness: 1,
    ability: { type: 'infinite', desc: '∞ Create 1/1 tokens equal to your Coherence / 5.' },
    backlash: { type: 'coherence_loss', value: 4 },
    flavor: 'Countably infinite. Uncountably annoying.' },

  { id: 'c1_13', name: 'Omega Point Seeker', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 4 }, basePower: 4, baseToughness: 4,
    ability: { type: 'infinite', desc: '∞ End step: search for any card, draw it.' },
    backlash: { type: 'exile_half' },
    flavor: 'Omega is the end. This thing got there and came back to mock you.' },

  { id: 'c1_14', name: 'Countable Infinity Golem', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 3, geometry: 1 }, basePower: 3, baseToughness: 5,
    ability: { type: 'infinite', desc: '∞ Can block any number of attackers.' },
    backlash: { type: 'self_damage', value: 2 },
    flavor: 'First infinity you meet. Still too much to handle.' },

  { id: 'c1_15', name: 'Uncountable Infinity Elemental', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 6 }, basePower: 6, baseToughness: 6,
    ability: { type: 'infinite', desc: '∞ Doubles power each turn.' },
    backlash: { type: 'coherence_loss', value: 8 },
    flavor: 'Cantor wept. You will too.' },

  { id: 'c1_16', name: 'Transfinite Induction Loop', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 4 }, basePower: 2, baseToughness: 2,
    ability: { type: 'infinite', desc: '∞ When damaged: heal 1, counter enemy spell.' },
    backlash: { type: 'random_exile' },
    flavor: 'Base case: you lose. Inductive step: you still lose.' },

  { id: 'c1_17', name: 'Paradox Engine Gremlin', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3 }, basePower: 2, baseToughness: 3,
    ability: { type: 'infinite', desc: '∞ Untap all your Fields.' },
    backlash: { type: 'coherence_loss', value: 3 },
    flavor: 'This sentence is false. This card is broken.' },

  // ======== CASCADE 2: HOLOGRAPHIC BOUNDARY EXPANSION ========

  { id: 'c2_8', name: 'Entropy-Information Converter', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2, quantum: 1 }, basePower: 2, baseToughness: 2,
    ability: { type: 'encode', desc: '⊞ Encoded: gain 1 energy per encoded card.' },
    flavor: 'Data on the surface. Entropy in the core. Pain everywhere.' },

  { id: 'c2_9', name: 'Holographic Universe Theorist', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 3 }, basePower: 3, baseToughness: 3,
    ability: { type: 'encode', desc: '⊞ Encoded: all your cards gain \'can\'t be countered\'.' },
    flavor: 'Reality is 2D pretending to be 3D. This card is 1D pretending to care.' },

  { id: 'c2_10', name: 'Susskind String Theorist', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3, geometry: 1 }, basePower: 1, baseToughness: 6,
    ability: { type: 'encode', desc: '⊞ Encoded: +0/+2 each time you encode.' },
    flavor: 'Strings vibrate in 10 dimensions. Your morale vibrates in the gutter.' },

  { id: 'c2_11', name: 'Brane Collision Detonator', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 4 }, basePower: 4, baseToughness: 2,
    ability: { type: 'encode', desc: '⊞ Decode: deal damage to all enemies equal to encoded count.' },
    flavor: 'Branes bump. Universes pop. Your HP drops.' },

  { id: 'c2_12', name: 'Information Paradox Leaker', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3 }, basePower: 1, baseToughness: 5,
    ability: { type: 'encode', desc: '⊞ Encoded: draw when destroyed.' },
    flavor: 'Black hole ate the data. This thing burped it back up.' },

  { id: 'c2_13', name: 'Holographic Entanglement Duo', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2 }, basePower: 2, baseToughness: 2,
    ability: { type: 'encode', desc: '⊞ On play: create an encoded 1/1 token.' },
    flavor: 'Entangled across the hologram. One gets hurt, both feel it.' },

  // ======== CASCADE 3: FOAM FLUCTUATIONS EXPANSION ========

  { id: 'c3_7', name: 'Spontaneous Symmetry Breaker', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2, planck: 1 }, basePower: 2, baseToughness: 3,
    ability: { type: 'fluctuation', desc: '✦ Flip a coin: all Anomalies +1/+0 or -1/-0.' },
    flavor: 'Symmetry breaks. Your face breaks. Physics doesn\'t apologize.' },

  { id: 'c3_8', name: 'Quantum Foam Bubbler', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2 }, basePower: 1, baseToughness: 1,
    ability: { type: 'fluctuation', desc: '✦ When played: 50% to create 2 1/1 bubbles.' },
    flavor: 'Foam bubbles into more foam. Infinity is just foam with commitment issues.' },

  { id: 'c3_9', name: 'Vacuum Expectation Value', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3 }, basePower: 0, baseToughness: 4,
    ability: { type: 'fluctuation', desc: '✦ At upkeep: flip. Heads = +2 power for turn.' },
    flavor: 'Empty space expects things. It expects you to lose.' },

  { id: 'c3_10', name: 'Quantum Tunneling Gremlin', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2 }, basePower: 3, baseToughness: 1,
    ability: { type: 'fluctuation', desc: '✦ Roll d6: 4+ = unblockable this turn.' },
    flavor: 'Barrier? Never met one it couldn\'t ignore.' },

  { id: 'c3_11', name: 'Zero-Point Energy Thief', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2, any: 1 }, basePower: 2, baseToughness: 2,
    ability: { type: 'fluctuation', desc: '✦ When played: steal 1 energy from opponent.' },
    flavor: 'Borrows from the vacuum. The vacuum wants its energy back. With interest.' },

  { id: 'c3_12', name: 'Foam Phase Transitioner', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 4 }, basePower: 4, baseToughness: 3,
    ability: { type: 'fluctuation', desc: '✦ When damaged: flip a coin. Heads = deal 2 damage back.' },
    flavor: 'Phase transition at the Planck scale. Your face transitions to pain.' },

  // ======== CASCADE 4: EMERGENT LIFE EXPANSION ========

  { id: 'c4_6', name: 'RNA World Replicator', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2 }, basePower: 1, baseToughness: 1,
    ability: { type: 'emerge', desc: '◆ If 3+ Anomalies: create a copy of this.' },
    flavor: 'RNA copied itself. Then it copied your homework. Then it copied your face.' },

  { id: 'c4_7', name: 'Metabolism Elemental', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2, any: 1 }, basePower: 2, baseToughness: 2,
    ability: { type: 'emerge', desc: '◆ Eat a 1/1 token: +2/+2 for turn.' },
    flavor: 'Consumes. Grows. Consumes more. Regret is emergent too.' },

  { id: 'c4_8', name: 'Homeostasis Guardian', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 3 }, basePower: 2, baseToughness: 5,
    ability: { type: 'emerge', desc: '◆ If coherence < 10: gain +0/+3.' },
    flavor: 'Balance. In all things. Especially balanced against your survival.' },

  { id: 'c4_9', name: 'Natural Selection Predator', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3, quantum: 1 }, basePower: 4, baseToughness: 2,
    ability: { type: 'emerge', desc: '◆ Kill weakest enemy Anomaly each turn.' },
    flavor: 'Survival of the fittest. You\'re not looking very fit.' },

  { id: 'c4_10', name: 'Coevolution Symbiote', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2 }, basePower: 1, baseToughness: 3,
    ability: { type: 'emerge', desc: '◆ Adjacent Anomalies get +1/+0.' },
    flavor: 'We evolve together. You evolve into a loss.' },

  { id: 'c4_11', name: 'Punctuated Equilibrium Shifter', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 3 }, basePower: 2, baseToughness: 2,
    ability: { type: 'emerge', desc: '◆ After 3 turns: double power permanently.' },
    flavor: 'Stasis. Stasis. Stasis. SUDDEN CHANGE. Regret.' },

  // ======== CASCADE 5: MULTIVERSE PRUNING EXPANSION ========

  { id: 'c5_6', name: 'Timeline Collapser', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2, relativity: 1 }, basePower: 3, baseToughness: 2,
    ability: { type: 'prune', desc: '✂ Exile target card from graveyard.' },
    flavor: 'Your past is deleted. Your future looks worse.' },

  { id: 'c5_7', name: 'Wave Function Terminator', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3, any: 1 }, basePower: 2, baseToughness: 4,
    ability: { type: 'prune', desc: '✂ All possibilities collapse. Destroy target tapped anomaly.' },
    flavor: 'Schrodinger\'s cat is dead. So is your board state.' },

  { id: 'c5_8', name: 'Many Worlds Interpretor', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 3 }, basePower: 1, baseToughness: 5,
    ability: { type: 'prune', desc: '✂ Choose one: draw 2 or opponent discards 2.' },
    flavor: 'Infinite worlds. In this one, you\'re losing. In all others too.' },

  { id: 'c5_9', name: 'Quantum Suicide Gremlin', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 4 }, basePower: 5, baseToughness: 2,
    ability: { type: 'prune', desc: '✂ Sacrifice: destroy all enemy Anomalies with less power.' },
    backlash: { type: 'self_damage', value: 3 },
    flavor: 'Dies in every timeline. Takes you with it in most.' },

  { id: 'c5_10', name: 'Observer-Dependent Reality', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2 }, basePower: 1, baseToughness: 1,
    ability: { type: 'prune', desc: '✂ Can\'t be targeted unless opponent pays 2 energy.' },
    flavor: 'If no one observes it, does it still flip you off? Yes. Yes it does.' },

  { id: 'c5_11', name: 'Quantum Darwinism Reaper', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3, geometry: 1 }, basePower: 3, baseToughness: 3,
    ability: { type: 'prune', desc: '✂ When played: exile target Anomaly with cost <= 3.' },
    flavor: 'Only the fittest survive. You\'re not fit. Bye.' },

  // ======== CASCADE 6: ENTROPY DESCENT EXPANSION ========

  { id: 'c6_5', name: 'Maxwell\'s Demon Gatekeeper', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3, quantum: 1 }, basePower: 3, baseToughness: 3,
    ability: { type: 'entropy', desc: 'Δ Counter target spell if you have 3+ counters.' },
    flavor: 'Opens the door for fast particles. Closes it on your win condition.' },

  { id: 'c6_6', name: 'Entropic Decay Incarnate', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 4 }, basePower: 3, baseToughness: 4,
    ability: { type: 'entropy', desc: 'Δ All cards in hand get +1 cost at your upkeep.' },
    flavor: 'Everything falls apart. Especially your game plan.' },

  { id: 'c6_7', name: 'Heat Engine of Regret', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2 }, basePower: 1, baseToughness: 3,
    ability: { type: 'entropy', desc: 'Δ Tap: deal 1 damage per counter. Then remove one.' },
    flavor: 'Carnot efficiency. Your chances approach zero.' },

  { id: 'c6_8', name: 'Jevons Paradox Gremlin', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 3 }, basePower: 2, baseToughness: 2,
    ability: { type: 'entropy', desc: 'Δ Efficient = more damage. Deal 1 per 2 energy opponent has.' },
    flavor: 'Save energy? This thing makes you pay more. Economics of spite.' },

  { id: 'c6_9', name: 'Arrow of Time Enforcer', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 3 }, basePower: 4, baseToughness: 2,
    ability: { type: 'entropy', desc: 'Δ Opponent can\'t gain life while you have counters.' },
    flavor: 'Time moves forward. Your coherence moves down. Forever.' },

  { id: 'c6_10', name: 'Boltzmann Brain Generator', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2 }, basePower: 1, baseToughness: 1,
    ability: { type: 'entropy', desc: 'Δ Randomly deal 2 damage anywhere each upkeep.' },
    flavor: 'A brain pops out of chaos. It thinks. It attacks. It forgets why.' },

  // ======== CASCADE 7: ETERNAL INFLATION EXPANSION ========

  { id: 'c7_4', name: 'Inflationary Multiverse Bubbler', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2, planck: 1 }, basePower: 2, baseToughness: 2,
    ability: { type: 'bubble', desc: '○ Each end step: spawn 1/1 bubble token per bubble token.' },
    flavor: 'Bubbles inflate into more bubbles. Exponential growth. Exponential regret.' },

  { id: 'c7_5', name: 'Eternal Inflation Hyperdrive', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 3 }, basePower: 3, baseToughness: 2,
    ability: { type: 'bubble', desc: '○ Bubble tokens have haste.' },
    flavor: 'Universe expands. Your patience contracts. Equal and opposite.' },

  { id: 'c7_6', name: 'False Vacuum Decay Bomber', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 4 }, basePower: 5, baseToughness: 3,
    ability: { type: 'bubble', desc: '○ When played: destroy all tokens. Deal 2 damage per token destroyed.' },
    flavor: 'False vacuum collapses. True vacuum is just more losing.' },

  { id: 'c7_7', name: 'Pocket Universe Collector', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3 }, basePower: 1, baseToughness: 4,
    ability: { type: 'bubble', desc: '○ Bubble tokens you control are indestructible.' },
    flavor: 'Collects universes like stamps. Your stamp collection is losing you the game.' },

  { id: 'c7_8', name: 'Inflationary Graviton Emitter', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 2, planck: 1 }, basePower: 2, baseToughness: 3,
    ability: { type: 'bubble', desc: '○ Tap a bubble: deal 1 damage to target enemy.' },
    flavor: 'Gravity waves ripple through the multiverse. Your HP ripples to zero.' },

  { id: 'c7_9', name: 'Cosmic Inflation Primordial', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 5 }, basePower: 4, baseToughness: 6,
    ability: { type: 'bubble', desc: '○ All your bubbles get +1/+1 each turn.' },
    flavor: 'The universe started small. Then it got huge. Then it stepped on you.' },

  // ======== CASCADE 8: NEWTONIAN DOMINION ========

  { id: 'c8_1', name: 'Inertia Elemental', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 1 }, basePower: 1, baseToughness: 3,
    ability: { type: 'vigilance', desc: 'Can attack without tapping.' },
    flavor: 'Objects at rest stay at rest. This one is resting in your lane.' },

  { id: 'c8_2', name: 'F=MA Anomaly', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 2, any: 1 }, basePower: 3, baseToughness: 2,
    ability: { type: 'math', mathAbility: 'hand_power', desc: '+1/+0 per card in hand.' },
    flavor: 'Mass times acceleration. Your face times the floor.' },

  { id: 'c8_3', name: 'Action-Reaction Pair', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 2 }, basePower: 2, baseToughness: 2,
    ability: { type: 'retaliate', desc: 'When blocked: deal 2 damage to blocker.' },
    flavor: 'Equal and opposite. You hit them. They hit you. Fair.' },

  { id: 'c8_4', name: 'Conservation of Momentum Golem', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 3 }, basePower: 2, baseToughness: 5,
    ability: { type: 'math', mathAbility: 'board_toughness', desc: '+0/+1 per Anomaly you control.' },
    flavor: 'Momentum conserved. Your sanity is not.' },

  { id: 'c8_5', name: 'Friction Gremlin', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2 }, basePower: 1, baseToughness: 1,
    ability: { type: 'friction', desc: 'Tap target enemy Anomaly.' },
    flavor: 'Rubs you the wrong way. Then the other way. Then there\'s no wrong way left.' },

  { id: 'c8_6', name: 'Gravitational Well Drifter', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 1, any: 1 }, basePower: 1, baseToughness: 4,
    flavor: 'Mass warps spacetime. Your morale warps into the gutter.' },

  { id: 'c8_7', name: 'Terminal Velocity Achiever', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 2 }, basePower: 4, baseToughness: 1,
    ability: { type: 'haste', desc: 'Can attack immediately.' },
    flavor: 'Falls until drag equals gravity. Still hits you like a truck.' },

  { id: 'c8_8', name: 'Elastic Collision Master', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 2, relativity: 1 }, basePower: 3, baseToughness: 3,
    ability: { type: 'bounce', desc: 'When damaged in combat: return to hand.' },
    flavor: 'Bounces off. Comes back. Bounces off again. Forever.' },

  { id: 'c8_9', name: 'Centripetal Force Spinner', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 3 }, basePower: 3, baseToughness: 4,
    ability: { type: 'vortex', desc: 'Force enemy to block this if able.' },
    flavor: 'Spins in circles. So does your strategy.' },

  { id: 'c8_10', name: 'Pendulum Oscillator', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 2 }, basePower: 2, baseToughness: 2,
    ability: { type: 'alternate', desc: 'Alternate between +2 power and +2 toughness each turn.' },
    flavor: 'Tick. Tock. Tick. Pain. Tock. More pain.' },

  { id: 'c8_11', name: 'Leverage Principle Abuser', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 2 }, basePower: 1, baseToughness: 1,
    ability: { type: 'math', mathAbility: 'life_power', desc: '+1/+0 per 5 Coherence.' },
    flavor: 'Give me a lever and a place to stand. I will break your board.' },

  { id: 'c8_12', name: 'Newton\'s Cradle Crasher', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 4 }, basePower: 4, baseToughness: 4,
    ability: { type: 'chain', desc: 'When attacks: deal 1 damage to each enemy Anomaly.' },
    flavor: 'Click. Clack. They all come back. So does this thing. Forever.' },

  // ======== CASCADE 9: WAVE-PARTICLE DUALITY ========

  { id: 'c9_1', name: 'Photon Flicker', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 1 }, basePower: 1, baseToughness: 1,
    ability: { type: 'haste', desc: 'Can attack immediately.' },
    flavor: 'Particle and wave. Mostly pain.' },

  { id: 'c9_2', name: 'Double Slit Glitch', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2 }, basePower: 2, baseToughness: 2,
    ability: { type: 'unblockable', desc: 'Can\'t be blocked.' },
    flavor: 'Goes through both slits. Hits you twice.' },

  { id: 'c9_3', name: 'Interference Pattern Weaver', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2, any: 1 }, basePower: 1, baseToughness: 3,
    ability: { type: 'amplify', desc: 'Adjacent Anomalies get +1/+0.' },
    flavor: 'Constructive interference. Destructive to your opponent. Same thing.' },

  { id: 'c9_4', name: 'Standing Wave Anomaly', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 2 }, basePower: 1, baseToughness: 4,
    ability: { type: 'vigilance', desc: 'Can attack without tapping.' },
    flavor: 'Nodes and antinodes. Mostly an-ti-fun.' },

  { id: 'c9_5', name: 'Refraction Mirage Shifter', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3 }, basePower: 2, baseToughness: 2,
    ability: { type: 'redirect', desc: 'When targeted: may change target to another Anomaly.' },
    flavor: 'Bends light. Bends rules. Bends your chances to zero.' },

  { id: 'c9_6', name: 'Prism Splitter Elemental', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 3 }, basePower: 2, baseToughness: 2,
    ability: { type: 'split', desc: 'When played: create two 1/1 tokens with haste.' },
    flavor: 'White light splits into colors. Your game plan splits into despair.' },

  { id: 'c9_7', name: 'Laser Cutter Beam', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3, any: 1 }, basePower: 5, baseToughness: 1,
    flavor: 'Coherent light. Incoherent screaming.' },

  { id: 'c9_8', name: 'Doppler Shift Aberration', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 2 }, basePower: 3, baseToughness: 1,
    ability: { type: 'haste', desc: 'Can attack immediately.' },
    flavor: 'Approaching: high pitched whine. Receding: your chances of winning.' },

  { id: 'c9_9', name: 'Polarization Filter Golem', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 2 }, basePower: 1, baseToughness: 4,
    ability: { type: 'filter', desc: 'Reduce damage from Anomalies of one color by 1.' },
    flavor: 'Only lets certain orientations through. Your morale isn\'t one.' },

  { id: 'c9_10', name: 'Black Body Radiator', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2, quantum: 1 }, basePower: 2, baseToughness: 3,
    ability: { type: 'radiation', desc: 'Deal 1 damage to all Anomalies each turn.' },
    flavor: 'Perfect emitter. Perfect absorber. Perfect asshole.' },

  { id: 'c9_11', name: 'Wave-Packet Collapser', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3 }, basePower: 3, baseToughness: 2,
    ability: { type: 'disrupt', desc: 'When played: counter target spell with cost <= 2.' },
    flavor: 'Wave packet localized. Your spell packet nullified.' },

  { id: 'c9_12', name: 'Uncertainty Wave Gremlin', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 2 }, basePower: 0, baseToughness: 0,
    ability: { type: 'scale', desc: 'Power = cards in hand. Toughness = opponent cards in hand.' },
    flavor: 'You know where it isn\'t. You don\'t know what it is. Both hurt.' },

  // ======== CASCADE 10: ATOMIC COLLAPSE ========

  { id: 'c10_1', name: 'Alpha Decay Particle', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 1 }, basePower: 2, baseToughness: 1,
    ability: { type: 'decay', desc: 'Each turn: -1 toughness, +1 power.' },
    flavor: 'Helium nucleus. High energy. Low patience.' },

  { id: 'c10_2', name: 'Beta Minus Glitch', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2 }, basePower: 1, baseToughness: 2,
    ability: { type: 'transform', desc: 'When this dies: draw a card.' },
    flavor: 'Neutron becomes proton. Electron flies away. Your card goes with it.' },

  { id: 'c10_3', name: 'Gamma Ray Burster', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3, quantum: 1 }, basePower: 2, baseToughness: 2,
    ability: { type: 'burst', desc: 'When played: deal 3 damage to opponent.' },
    flavor: 'Most energetic event since the Big Bang. Second most: your reaction.' },

  { id: 'c10_4', name: 'Nuclear Fission Fragmenter', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3 }, basePower: 4, baseToughness: 2,
    ability: { type: 'split', desc: 'When dies: create two 1/1 tokens.' },
    flavor: 'Splits atoms. Splits boards. Splits your last nerve.' },

  { id: 'c10_5', name: 'Fusion Igniter Golem', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 4 }, basePower: 0, baseToughness: 5,
    ability: { type: 'fusion', desc: 'Sac two other Anomalies: this gets +5/+5.' },
    flavor: 'Stars fuse hydrogen. This thing fuses your creatures into regret.' },

  { id: 'c10_6', name: 'Strong Force Attractor', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 2 }, basePower: 1, baseToughness: 5,
    ability: { type: 'glue', desc: 'Allied Anomalies can\'t be targeted.' },
    flavor: 'Gluons hold quarks together. This holds your board together. Barely.' },

  { id: 'c10_7', name: 'Weak Force Decayer', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2 }, basePower: 1, baseToughness: 1,
    ability: { type: 'fragile', desc: 'When damaged: random enemy Anomaly gets -1/-1.' },
    flavor: 'Weak nuclear force. Strong personal offense.' },

  { id: 'c10_8', name: 'Quark Confinement Barrier', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 3 }, basePower: 2, baseToughness: 4,
    flavor: 'Quarks don\'t travel alone. Neither does this thing\'s ability to ruin your day.' },

  { id: 'c10_9', name: 'Antimatter Annihilator', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3, any: 2 }, basePower: 5, baseToughness: 5,
    ability: { type: 'annihilate', desc: 'When dies: deal 5 damage to all.' },
    backlash: { type: 'coherence_loss', value: 5 },
    flavor: 'Matter meets antimatter. Everyone loses. Physics wins.' },

  { id: 'c10_10', name: 'Higgs Boson Giver', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 2 }, basePower: 0, baseToughness: 3,
    ability: { type: 'mass', desc: 'Adjacent Anomalies get +0/+2.' },
    flavor: 'Gives mass to particles. Gives mass to your problems.' },

  { id: 'c10_11', name: 'Isotope Stabilizer Drone', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2 }, basePower: 1, baseToughness: 3,
    ability: { type: 'stabilize', desc: 'Reduce backlash damage by 1.' },
    flavor: 'Stable isotope. Unstable temper.' },

  { id: 'c10_12', name: 'Neutron Activation Glitch', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3 }, basePower: 3, baseToughness: 3,
    ability: { type: 'irradiate', desc: 'When attacks: target Anomaly gets -1/-1 permanently.' },
    flavor: 'Neutrons activate everything. Including my self-destruct sequence.' },

  // ======== CASCADE 11: COSMIC HORIZON ========

  { id: 'c11_1', name: 'Red Giant Sweller', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2 }, basePower: 1, baseToughness: 2,
    ability: { type: 'growth', desc: 'Each turn: +1/+1 permanently.' },
    flavor: 'Expands. Engulfs. Your board becomes ash.' },

  { id: 'c11_2', name: 'Supernova Burst Elemental', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 4 }, basePower: 2, baseToughness: 2,
    ability: { type: 'supernova', desc: 'When dies: deal 6 damage split among enemies.' },
    flavor: 'Star goes boom. Your face goes ouch.' },

  { id: 'c11_3', name: 'Neutron Star Core', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 3 }, basePower: 1, baseToughness: 8,
    ability: { type: 'dense', desc: 'Can block any number of attackers.' },
    flavor: 'Teaspoon of neutron star: 10 billion tons. Teaspoon of your chances: zero.' },

  { id: 'c11_4', name: 'Pulsar Beam Gun', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 2 }, basePower: 2, baseToughness: 2,
    ability: { type: 'pulse', desc: 'Deal 1 damage each turn to opponent.' },
    flavor: 'Tick. Tick. Tick. Damage. Tick. Tick. Tick. Damage.' },

  { id: 'c11_5', name: 'Black Hole Accretor', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 3, planck: 1 }, basePower: 3, baseToughness: 3,
    ability: { type: 'accrue', desc: 'Exile graveyard cards: this gets +1/+1 each.' },
    flavor: 'Not even light escapes. Especially not your graveyard.' },

  { id: 'c11_6', name: 'Dark Energy Expander', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 4 }, basePower: 1, baseToughness: 1,
    ability: { type: 'expand', desc: 'Each turn: create 1/1 token.' },
    flavor: 'Expansion accelerates. Just like your descent into loss.' },

  { id: 'c11_7', name: 'Cosmic Background Radiator', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2 }, basePower: 1, baseToughness: 1,
    ability: { type: 'microwave', desc: 'All Anomalies -1/-0 while this is on board.' },
    flavor: '2.7 Kelvin of pure annoyance. Leftover from the Big Bang. Still mad.' },

  { id: 'c11_8', name: 'Galactic Spiral Weaver', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 3, relativity: 1 }, basePower: 3, baseToughness: 4,
    flavor: 'Spiral arms. Galactic rotation. Your win condition rotates out of reach.' },

  { id: 'c11_9', name: 'Event Horizon Trawler', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 3 }, basePower: 2, baseToughness: 5,
    ability: { type: 'trawl', desc: 'When attacks: draw a card, then discard a card.' },
    flavor: 'Past the event horizon. No returns. No refunds.' },

  { id: 'c11_10', name: 'White Hole Ejector', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 4 }, basePower: 3, baseToughness: 3,
    ability: { type: 'eject', desc: 'When played: return a card from exile to hand.' },
    flavor: 'Black hole\'s angry cousin. Spits back everything. With interest.' },

  { id: 'c11_11', name: 'Cosmic String Cutter', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 4, geometry: 1 }, basePower: 5, baseToughness: 2,
    ability: { type: 'sever', desc: 'When played: exile target non-field permanent.' },
    backlash: { type: 'exile_half' },
    flavor: 'One-dimensional defect. Infinite-dimensional regret.' },

  { id: 'c11_12', name: 'Dark Matter Invisible', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 2 }, basePower: 2, baseToughness: 2,
    ability: { type: 'stealth', desc: 'Can\'t be blocked except by Fields.' },
    flavor: 'You can\'t see it. You can\'t touch it. It definitely hurts you.' },

  // ======== CASCADE 12: UNCERTAINTY PRINCIPLE ========

  { id: 'c12_1', name: 'Heisenberg\'s Uncertainty Glitch', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2 }, basePower: 0, baseToughness: 0,
    ability: { type: 'uncertain', desc: 'Power = 5 - toughness. Toughness = 5 - power. Changes each turn.' },
    flavor: 'Know position or momentum. Not both. Both hurt.' },

  { id: 'c12_2', name: 'Probability Cloud Elemental', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2, any: 1 }, basePower: 2, baseToughness: 3,
    ability: { type: 'cloud', desc: 'Can\'t be targeted by single-target effects.' },
    flavor: 'You know where it is. You don\'t. Both. Neither. All wrong.' },

  { id: 'c12_3', name: 'Quantum Eraser', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3 }, basePower: 2, baseToughness: 2,
    ability: { type: 'erase', desc: 'Remove all counters and damage from Anomalies.' },
    flavor: 'Erases the past. Your regret remains.' },

  { id: 'c12_4', name: 'Pauli Exclusion Principle Enforcer', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2, geometry: 1 }, basePower: 3, baseToughness: 3,
    ability: { type: 'exclude', desc: 'No two Anomalies with same name can attack you.' },
    flavor: 'No two identical fermions. No two identical wins.' },

  { id: 'c12_5', name: 'Spin Up/Down Qubit', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2 }, basePower: 2, baseToughness: 2,
    ability: { type: 'spin', desc: 'Flip at upkeep: +2 power or +2 toughness for turn.' },
    flavor: 'Spin up. Spin down. Spin your wheels.' },

  { id: 'c12_6', name: 'Observer Effect Manipulator', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 3 }, basePower: 1, baseToughness: 3,
    ability: { type: 'observe', desc: 'Opponent reveals hand. You discard one.' },
    flavor: 'Watching changes the outcome. You watch yourself lose.' },

  { id: 'c12_7', name: 'Complementarity Duality Drifter', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'relativity',
    cost: { relativity: 2 }, basePower: 3, baseToughness: 1,
    ability: { type: 'dual', desc: 'Choose each turn: unblockable or +2 toughness.' },
    flavor: 'Wave or particle. Both. Neither. Pick one. Wrong.' },

  { id: 'c12_8', name: 'Measurement Problem Elemental', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2, any: 2 }, basePower: 4, baseToughness: 4,
    ability: { type: 'collapsed', desc: 'Dies if observed (targeted).' },
    flavor: 'Don\'t look. It\'s fine. Look. It dies. You lose. Philosophy!' },

  { id: 'c12_9', name: 'Quantum Zeno Stall Gremlin', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2 }, basePower: 1, baseToughness: 3,
    ability: { type: 'zeno', desc: 'Tap: freeze target Anomaly (can\'t attack/block next turn).' },
    flavor: 'Watching a pot keeps it from boiling. Watching this keeps you from winning.' },

  { id: 'c12_10', name: 'Density Matrix Blur', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 3 }, basePower: 2, baseToughness: 2,
    ability: { type: 'blur', desc: 'Enemy Anomalies have -1 power.' },
    flavor: 'Mixed states. Pure confusion. Zero wins.' },

  { id: 'c12_11', name: 'Wave Function Collapse Engine', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 4 }, basePower: 3, baseToughness: 5,
    ability: { type: 'collapse', desc: 'When played: counter all spells on stack.' },
    backlash: { type: 'coherence_loss', value: 4 },
    flavor: 'All possibilities collapse into one. The one where you lose.' },

  { id: 'c12_12', name: 'Eigenstate Eigenvector Beast', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 3, quantum: 1 }, basePower: 2, baseToughness: 2,
    ability: { type: 'eigen', desc: 'Gains +1/+1 for each card in exile.' },
    flavor: 'Solve the eigenvalue problem. The answer is: you lose.' },

  // ======== CASCADE 13: STRANGE ATTRACTORS ========

  { id: 'c13_1', name: 'Lorenz Butterfly Wing', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 1 }, basePower: 1, baseToughness: 1,
    ability: { type: 'butterfly', desc: 'When played: flip a coin for each enemy Anomaly. Heads = 1 damage.' },
    flavor: 'Flaps wings here. Hurricane there. Your loss everywhere.' },

  { id: 'c13_2', name: 'Strange Attractor Elemental', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 2, any: 1 }, basePower: 2, baseToughness: 3,
    ability: { type: 'attract', desc: 'Force enemy to block with weakest Anomaly.' },
    flavor: 'Pulls trajectories into a pattern. The pattern is your defeat.' },

  { id: 'c13_3', name: 'Mandelbrot Set Minion', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 2 }, basePower: 1, baseToughness: 1,
    ability: { type: 'fractal', desc: 'Each turn: create a 1/1 copy that can\'t attack.' },
    flavor: 'Zoom in forever. It\'s still flipping you off at every scale.' },

  { id: 'c13_4', name: 'Feigenbaum Point Observer', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 3 }, basePower: 2, baseToughness: 4,
    ability: { type: 'critical', desc: 'When you draw: opponent mills 1.' },
    flavor: 'At the edge of chaos. Right at the critical point of losing.' },

  { id: 'c13_5', name: 'Logistic Map Oscillator', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 2 }, basePower: 1, baseToughness: 1,
    ability: { type: 'logistic', desc: 'Power cycles: 1, 2, 4, 1, 2, 4... Permanent.' },
    flavor: 'Population biology. Your population of win conditions approaches zero.' },

  { id: 'c13_6', name: 'Chaos Cascade Triggerer', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 2, arithmetic: 1 }, basePower: 3, baseToughness: 2,
    ability: { type: 'cascade', desc: 'When played: play random card from hand (cost <= 2) for free.' },
    flavor: 'Cause and effect. The cause is this card. The effect is your loss.' },

  { id: 'c13_7', name: 'Bifurcation Point Reacher', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 3 }, basePower: 2, baseToughness: 2,
    ability: { type: 'bifurcate', desc: 'Each turn: split into two copies, then recombine.' },
    flavor: 'Period doubling. Twice the trouble. Half the win chance.' },

  { id: 'c13_8', name: 'Edge of Chaos Elemental', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 3, arithmetic: 1 }, basePower: 4, baseToughness: 4,
    ability: { type: 'edge', desc: 'Can\'t be damaged unless target pays 2 energy.' },
    flavor: 'Balanced between order and chaos. Leaning toward your defeat.' },

  { id: 'c13_9', name: 'Phase Space Drifter', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 2 }, basePower: 1, baseToughness: 3,
    ability: { type: 'drift', desc: 'At end step: teleport to another player\'s board (bounce).' },
    flavor: 'Phase space. Position space. Your face space. All hurt.' },

  { id: 'c13_10', name: 'Self-Organized Criticality Swarm', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'planck',
    cost: { planck: 3 }, basePower: 1, baseToughness: 1,
    ability: { type: 'avalanche', desc: 'When 3+ Anomalies: deal 2 damage to all enemies.' },
    flavor: 'Sandpile grows. Grain by grain. Then avalanche. Then loss.' },

  { id: 'c13_11', name: 'Fractal Dimension Drifter', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'geometry',
    cost: { geometry: 2, arithmetic: 1 }, basePower: 1, baseToughness: 1,
    ability: { type: 'dimension', desc: 'Power = number of creatures on board. Toughness same.' },
    flavor: '1.5-dimensional. Half the dimension. Twice the pain.' },

  { id: 'c13_12', name: 'Chaos Theory Theorem Breaker', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 4 }, basePower: 4, baseToughness: 4,
    ability: { type: 'randomize', desc: 'Randomly switch power of two Anomalies each turn.' },
    flavor: 'Sensitive dependence on initial conditions. Your initial condition: losing.' },

  // ======== CASCADE 14: COMPUTATIONAL UNIVERSE ========

  { id: 'c14_1', name: 'Shannon\'s Information Demon', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 1 }, basePower: 1, baseToughness: 1,
    ability: { type: 'compress', desc: 'When played: draw a card, discard a card.' },
    flavor: 'Data compressed. Your hopes compressed to zero bits.' },

  { id: 'c14_2', name: 'Turing Machine State Glitch', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2,
    ability: { type: 'compute', desc: 'Tap: look at top card of library. Put on top or bottom.' },
    flavor: 'Reads the tape. Writes the tape. Moves the tape. Still loses.' },

  { id: 'c14_3', name: 'Universal Constructor Golem', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 3, any: 1 }, basePower: 2, baseToughness: 3,
    ability: { type: 'construct', desc: 'When played: create a token copy of target 1-cost Anomaly.' },
    flavor: 'Von Neumann machine. Self-replicating. Self-aggrandizing. Self-explanatory loss.' },

  { id: 'c14_4', name: 'Cellular Automaton Swarm', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 2, geometry: 1 }, basePower: 1, baseToughness: 3,
    ability: { type: 'spread', desc: 'Whenever another Anomaly enters: this gets +1/+0.' },
    flavor: 'Rule 110. Turing complete. Your loss is complete too.' },

  { id: 'c14_5', name: 'Boolean Logic Gate', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 2 }, basePower: 1, baseToughness: 2,
    ability: { type: 'logic', desc: 'AND: two blockers needed. OR: unblockable if any Anomaly attacks.' },
    flavor: 'True. False. Your win condition evaluates to None.' },

  { id: 'c14_6', name: 'Quantum Bit Flip Gremlin', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'quantum',
    cost: { quantum: 2 }, basePower: 1, baseToughness: 3,
    ability: { type: 'qbit', desc: 'Flip target Anomaly\'s power and toughness.' },
    flavor: '|0> becomes |1>. Your win chance collapses to |0>. Indeterminately.' },

  { id: 'c14_7', name: 'Error Correction Code Guardian', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 3 }, basePower: 2, baseToughness: 5,
    ability: { type: 'correct', desc: 'Once per turn: prevent 2 damage to yourself.' },
    flavor: 'Hamming codes. Reed-Solomon. This error: irrecoverable.' },

  { id: 'c14_8', name: 'Algorithmic Glitch Hunter', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 2, any: 1 }, basePower: 2, baseToughness: 2,
    ability: { type: 'search', desc: 'When played: search library for a Theorem, reveal, draw.' },
    flavor: 'O(log n) search. O(infinity) regret.' },

  { id: 'c14_9', name: 'Neural Network Node', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 3 }, basePower: 0, baseToughness: 3,
    ability: { type: 'learn', desc: 'Each turn: +1 power permanently (max 5).' },
    flavor: 'Deep learning. Shallow chances of winning.' },

  { id: 'c14_10', name: 'Halting Problem Elemental', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 3, quantum: 1 }, basePower: 3, baseToughness: 4,
    ability: { type: 'halt', desc: 'Can it be blocked? Opponent can\'t decide. Undecidable.' },
    flavor: 'Does it stop? It doesn\'t. You can\'t prove either. Welcome to decidability.' },

  { id: 'c14_11', name: 'Oracle Machine Observer', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 4 }, basePower: 1, baseToughness: 4,
    ability: { type: 'oracle', desc: 'Look at opponent\'s hand and library top 3.' },
    flavor: 'Oracle says: you lose. Oracle is never wrong.' },

  { id: 'c14_12', name: 'P vs NP Conjecture', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic',
    cost: { arithmetic: 5 }, basePower: 5, baseToughness: 5,
    ability: { type: 'complexity', desc: 'Can\'t be blocked unless opponent pays 5 energy.' },
    flavor: 'P = NP? The answer won\'t matter when you lose in polynomial time.' },

  // ======== MORE LAB TECHS ========

  { id: 'lt11', name: 'Quantum Cooling Unit', cascade: CASCADE.BASE, type: CARD_TYPES.LAB_TECH, field: 'quantum',
    cost: { quantum: 2 },
    ability: { type: 'tap_heal', value: 2, desc: 'Tap: Heal 2 Coherence.' },
    flavor: 'Cools quantum fluctuations. Doesn\'t cool your temper.' },

  { id: 'lt12', name: 'Relativity Clock', cascade: CASCADE.BASE, type: CARD_TYPES.LAB_TECH, field: 'relativity',
    cost: { relativity: 2 },
    ability: { type: 'tap_add', field: 'relativity', value: 2, desc: 'Tap: Add 2 Relativity energy.' },
    flavor: 'Time is relative. Your chances of winning are absolutely zero.' },

  { id: 'lt13', name: 'Geometry Compass', cascade: CASCADE.BASE, type: CARD_TYPES.LAB_TECH, field: 'geometry',
    cost: { geometry: 2 },
    ability: { type: 'tap_add', field: 'geometry', value: 2, desc: 'Tap: Add 2 Geometry energy.' },
    flavor: 'Draws perfect circles. Your strategy draws a perfect L.' },

  { id: 'lt14', name: 'Arithmetic Abacus', cascade: CASCADE.BASE, type: CARD_TYPES.LAB_TECH, field: 'arithmetic',
    cost: { arithmetic: 2 },
    ability: { type: 'tap_add', field: 'arithmetic', value: 2, desc: 'Tap: Add 2 Arithmetic energy.' },
    flavor: 'Counts beads. Counts your losses. Both infinite.' },

  { id: 'lt15', name: 'Planck Furnace', cascade: CASCADE.BASE, type: CARD_TYPES.LAB_TECH, field: 'planck',
    cost: { planck: 2 },
    ability: { type: 'tap_add', field: 'planck', value: 2, desc: 'Tap: Add 2 Planck energy.' },
    flavor: 'Hot. Small. Angry. Like your opponent.' },

  { id: 'lt16', name: 'Gravity Lens Array', cascade: CASCADE.NEWTON, type: CARD_TYPES.LAB_TECH, field: 'relativity',
    cost: { relativity: 3 },
    ability: { type: 'tap_buff', power: 1, toughness: 0, target: 'anomaly', desc: 'Tap: +1/+0 to target Anomaly.' },
    flavor: 'Focuses gravity. Your focus should be on not losing.' },

  { id: 'lt17', name: 'Wave Interference Generator', cascade: CASCADE.WAVE, type: CARD_TYPES.LAB_TECH, field: 'quantum',
    cost: { quantum: 3 },
    ability: { type: 'tap_splash', desc: 'Tap: Deal 1 damage to all enemy Anomalies.' },
    flavor: 'Constructive interference for pain. Destructive interference for your board.' },

  { id: 'lt18', name: 'Particle Accelerator Ring', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.LAB_TECH, field: 'planck',
    cost: { planck: 3 },
    ability: { type: 'tap_draw', value: 1, desc: 'Tap: Draw a card, discard a card.' },
    flavor: 'Smash particles. Smash your expectations.' },

  { id: 'lt19', name: 'Telescope Array', cascade: CASCADE.COSMIC, type: CARD_TYPES.LAB_TECH, field: 'relativity',
    cost: { relativity: 3 },
    ability: { type: 'tap_scry', desc: 'Tap: Look at top 3 cards, reorder.' },
    flavor: 'Looks deep into space. Sees your loss coming from light-years away.' },

  { id: 'lt20', name: 'Uncertainty Amplifier', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.LAB_TECH, field: 'quantum',
    cost: { quantum: 2 },
    ability: { type: 'tap_chaos', desc: 'Tap: Randomly switch P/T of target Anomaly.' },
    flavor: 'Amplifies uncertainty. Your chances become a probability cloud.' },

  { id: 'lt21', name: 'Chaos Dynamo', cascade: CASCADE.CHAOS, type: CARD_TYPES.LAB_TECH, field: 'arithmetic',
    cost: { arithmetic: 3 },
    ability: { type: 'tap_random', desc: 'Tap: Add 3 random energy types.' },
    flavor: 'Chaos generates power. Your strategy generates despair.' },

  { id: 'lt22', name: 'Quantum Computer Core', cascade: CASCADE.COMPUTE, type: CARD_TYPES.LAB_TECH, field: 'arithmetic',
    cost: { arithmetic: 3 },
    ability: { type: 'tap_extra', desc: 'Tap: Play an additional card this turn.' },
    flavor: 'Quantum speedup. Your loss is exponentially faster.' },

  { id: 'lt23', name: 'Holographic Data Bank', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.LAB_TECH, field: 'quantum',
    cost: { quantum: 2 },
    ability: { type: 'encode', desc: '⊞ Tap: Encode target Anomaly.' },
    flavor: 'Stores 3D data on 2D surface. Your hopes compress to 0D.' },

  { id: 'lt24', name: 'Foam Bubble Stabilizer', cascade: CASCADE.FOAM, type: CARD_TYPES.LAB_TECH, field: 'planck',
    cost: { planck: 2 },
    ability: { type: 'tap_heal', value: 4, desc: 'Tap: Heal 4 Coherence.' },
    flavor: 'Stabilizes quantum foam. Your emotional stability not included.' },

  { id: 'lt25', name: 'Evolution Accelerator', cascade: CASCADE.EMERGENT, type: CARD_TYPES.LAB_TECH, field: 'planck',
    cost: { planck: 2 },
    ability: { type: 'tap_buff', power: 0, toughness: 1, target: 'all', desc: 'Tap: +0/+1 to all your Anomalies.' },
    flavor: 'Evolves your creatures. Your skill level remains primordial.' },

  { id: 'lt26', name: 'Timeline Shears', cascade: CASCADE.PRUNE, type: CARD_TYPES.LAB_TECH, field: 'quantum',
    cost: { quantum: 2 },
    ability: { type: 'prune', desc: '✂ Tap: Exile top card of opponent library.' },
    flavor: 'Snip snip. Your opponent\'s win condition snipped.' },

  { id: 'lt27', name: 'Entropy Engine', cascade: CASCADE.ENTROPY, type: CARD_TYPES.LAB_TECH, field: 'planck',
    cost: { planck: 3 },
    ability: { type: 'tap_damage', desc: 'Tap: Deal 2 damage, gain 1 entropy counter.' },
    flavor: 'Engines of entropy. Efficiency of loss.' },

  { id: 'lt28', name: 'Inflation Pump', cascade: CASCADE.INFLATION, type: CARD_TYPES.LAB_TECH, field: 'quantum',
    cost: { quantum: 2 },
    ability: { type: 'tap_token', desc: 'Tap: Create a 1/1 bubble token.' },
    flavor: 'Pumps bubbles. Your ego already inflated enough.' },

  { id: 'lt29', name: 'Gravitational Wave Detector', cascade: CASCADE.COSMIC, type: CARD_TYPES.LAB_TECH, field: 'relativity',
    cost: { relativity: 2 },
    ability: { type: 'tap_add', field: 'relativity', value: 1, desc: 'Tap: Add 1 Relativity energy.' },
    flavor: 'LIGO detected waves. This detects your loss from miles away.' },

  { id: 'lt30', name: 'Entropy Sink v2.0', cascade: CASCADE.ENTROPY, type: CARD_TYPES.LAB_TECH, field: 'planck',
    cost: { planck: 4 },
    ability: { type: 'tap_heal', value: 5, desc: 'Tap: Heal 5 Coherence.' },
    flavor: 'Dumps disorder into the multiverse. The multiverse says No Returns.' },

  // ======== MORE THEOREMS ========

  { id: 'th9', name: 'Newtonian Collision', cascade: CASCADE.NEWTON, type: CARD_TYPES.THEOREM, field: 'geometry',
    cost: { geometry: 2 },
    effect: { type: 'damage', value: 3, target: 'any' },
    flavor: 'F = ma. The m is your face. The a is substantial.' },

  { id: 'th10', name: 'Photon Burst', cascade: CASCADE.WAVE, type: CARD_TYPES.THEOREM, field: 'quantum',
    cost: { quantum: 2 },
    effect: { type: 'tunnel_damage', value: 3 },
    flavor: 'Particle. Wave. Pain. Three things at once.' },

  { id: 'th11', name: 'Chain Reaction Fission', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.THEOREM, field: 'planck',
    cost: { planck: 3 },
    effect: { type: 'damage', value: 5, target: 'opponent' },
    flavor: 'Critical mass. Chain reaction. Critical loss of dignity.' },

  { id: 'th12', name: 'Supernova Equation', cascade: CASCADE.COSMIC, type: CARD_TYPES.THEOREM, field: 'relativity',
    cost: { relativity: 3 },
    effect: { type: 'board_wipe', powerMax: 2 },
    flavor: 'Star goes supernova. Your board goes super-gone.' },

  { id: 'th13', name: 'Uncertainty Strike', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.THEOREM, field: 'quantum',
    cost: { quantum: 2 },
    effect: { type: 'counter', desc: 'Counter target spell.' },
    flavor: 'You can\'t know if it works AND why it works. Both hurt.' },

  { id: 'th14', name: 'Chaos Theory Application', cascade: CASCADE.CHAOS, type: CARD_TYPES.THEOREM, field: 'arithmetic',
    cost: { arithmetic: 2 },
    effect: { type: 'debuff_all', power: -1, toughness: -1 },
    flavor: 'Butterfly effect. The butterfly is your last shred of hope.' },

  { id: 'th15', name: 'Algorithmic Complexity Strike', cascade: CASCADE.COMPUTE, type: CARD_TYPES.THEOREM, field: 'arithmetic',
    cost: { arithmetic: 2 },
    effect: { type: 'damage', value: 4, target: 'any' },
    flavor: 'O(n^2). Quadratic damage. Exponential regret.' },

  { id: 'th16', name: 'Holographic Decoding Burst', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.THEOREM, field: 'quantum',
    cost: { quantum: 3 },
    effect: { type: 'damage', value: 2, target: 'any' },
    effectExtra: { type: 'heal', value: 2 },
    flavor: 'Decodes the hologram. The news is bad.' },

  { id: 'th17', name: 'Foam Bubble Pop', cascade: CASCADE.FOAM, type: CARD_TYPES.THEOREM, field: 'planck',
    cost: { planck: 1 },
    effect: { type: 'damage', value: 2, target: 'any' },
    flavor: 'Pops a quantum foam bubble. Your feelings about this game were already popped.' },

  { id: 'th18', name: 'Emergent Complexity Spike', cascade: CASCADE.EMERGENT, type: CARD_TYPES.THEOREM, field: 'quantum',
    cost: { quantum: 3 },
    effect: { type: 'reduce', value: -2, target: 'enemy' },
    flavor: 'Complexity emerges. Your ability to win recedes.' },

  { id: 'th19', name: 'Timeline Pruning Shear', cascade: CASCADE.PRUNE, type: CARD_TYPES.THEOREM, field: 'quantum',
    cost: { quantum: 2 },
    effect: { type: 'board_wipe', powerMax: 1 },
    flavor: 'Prune the weak. You are the weak.' },

  { id: 'th20', name: 'Entropic Decay Field', cascade: CASCADE.ENTROPY, type: CARD_TYPES.THEOREM, field: 'planck',
    cost: { planck: 3 },
    effect: { type: 'debuff_all', power: -2, toughness: -2 },
    flavor: 'Everything decays. Including your board state.' },

  { id: 'th21', name: 'Inflation Bubble Burst', cascade: CASCADE.INFLATION, type: CARD_TYPES.THEOREM, field: 'quantum',
    cost: { quantum: 3 },
    effect: { type: 'damage', value: 4, target: 'opponent' },
    flavor: 'Bubbles burst. Your dreams follow.' },

  { id: 'th22', name: 'Infinite Regress Mirror', cascade: CASCADE.INFINITE, type: CARD_TYPES.THEOREM, field: 'arithmetic',
    cost: { arithmetic: 4 },
    effect: { type: 'copy_theorem', desc: 'Copy target Theorem.' },
    backlash: { type: 'coherence_loss', value: 3 },
    flavor: 'Theorem copies itself. Your frustration copies too. Infinite recursion.' },

  { id: 'th23', name: 'Thermodynamic Invocation', cascade: CASCADE.BASE, type: CARD_TYPES.THEOREM, field: 'planck',
    cost: { planck: 2 },
    effect: { type: 'damage', value: 3, target: 'any' },
    flavor: 'Second law: entropy always increases. Your coherence decreases accordingly.' },

  { id: 'th24', name: 'Quantum Field Perturbation', cascade: CASCADE.BASE, type: CARD_TYPES.THEOREM, field: 'quantum',
    cost: { quantum: 3 },
    effect: { type: 'reduce', value: -2, target: 'enemy' },
    flavor: 'Perturb the field. Disturb the enemy. Disturb your own chances equally.' },

  // ======== MORE AXIOMS ========

  { id: 'ax6', name: 'Law of Universal Gravitation', cascade: CASCADE.NEWTON, type: CARD_TYPES.AXIOM, field: 'geometry',
    cost: { geometry: 3 },
    effect: { type: 'ongoing_buff', power: 0, toughness: 1, field: 'any' },
    flavor: 'All masses attract. Your attention is attracted to your loss.' },

  { id: 'ax7', name: 'Wave-Particle Duality Axiom', cascade: CASCADE.WAVE, type: CARD_TYPES.AXIOM, field: 'quantum',
    cost: { quantum: 3 },
    effect: { type: 'ongoing_buff', power: 1, toughness: 0, field: 'any' },
    flavor: 'Both wave and particle. Both pain and suffering.' },

  { id: 'ax8', name: 'Conservation of Energy', cascade: CASCADE.NEWTON, type: CARD_TYPES.AXIOM, field: 'relativity',
    cost: { relativity: 3 },
    effect: { type: 'ongoing_toughness', value: 1 },
    flavor: 'Energy can\'t be created or destroyed. Your will to continue can.' },

  { id: 'ax9', name: 'Uncertainty Principle Axiom', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.AXIOM, field: 'quantum',
    cost: { quantum: 3 },
    effect: { type: 'ongoing_buff', power: 1, toughness: 0, field: 'quantum' },
    flavor: 'Know where you\'ll lose. Not when. That\'s uncertainty.' },

  { id: 'ax10', name: 'Second Law of Thermodynamics', cascade: CASCADE.ENTROPY, type: CARD_TYPES.AXIOM, field: 'planck',
    cost: { planck: 3 },
    effect: { type: 'ongoing_drain', value: 1 },
    flavor: 'Entropy increases. Your win rate decreases. Both inevitable.' },

  { id: 'ax11', name: 'Cosmic Censorship Conjecture', cascade: CASCADE.COSMIC, type: CARD_TYPES.AXIOM, field: 'relativity',
    cost: { relativity: 3 },
    effect: { type: 'ongoing_buff', power: 0, toughness: 2, field: 'relativity' },
    flavor: 'Naked singularities are hidden. Your loss is in plain sight.' },

  { id: 'ax12', name: 'Church-Turing Thesis', cascade: CASCADE.COMPUTE, type: CARD_TYPES.AXIOM, field: 'arithmetic',
    cost: { arithmetic: 3 },
    effect: { type: 'ongoing_buff', power: 1, toughness: 0, field: 'arithmetic' },
    flavor: 'Computable functions. Your win condition is not computable.' },

  { id: 'ax13', name: 'Chaos Sensitivity Axiom', cascade: CASCADE.CHAOS, type: CARD_TYPES.AXIOM, field: 'arithmetic',
    cost: { arithmetic: 3 },
    effect: { type: 'ongoing_toughness', value: 1 },
    flavor: 'Sensitive dependence. Your hopes are the butterfly.' },

  { id: 'ax14', name: 'Nuclear Binding Energy', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.AXIOM, field: 'planck',
    cost: { planck: 3 },
    effect: { type: 'ongoing_buff', power: 1, toughness: 1, field: 'planck' },
    flavor: 'Strong force binds nuclei. This binds your Anomalies together. Weakly.' },

  { id: 'ax15', name: 'Anthropic Principle', cascade: CASCADE.COSMIC, type: CARD_TYPES.AXIOM, field: 'relativity',
    cost: { relativity: 4 },
    effect: { type: 'ongoing_buff', power: 0, toughness: 1, field: 'any' },
    flavor: 'The universe is fine-tuned for life. Your board is fine-tuned for loss.' },

  // ======== EXTRA MYTHICS ========

  { id: 'mythic2', name: 'Omega Point Transcendence', cascade: CASCADE.INFINITE, type: CARD_TYPES.THEOREM, field: 'arithmetic',
    cost: { arithmetic: 5, quantum: 3 },
    effect: { type: 'instant_win' },
    ability: { type: 'infinite', desc: '∞ Omega Point: reach the end of computation.' },
    backlash: { type: 'coherence_loss', value: 10 },
    flavor: 'All computation ends. All knowledge converges. All games resolve to you losing.' },

  { id: 'mythic3', name: 'Big Rip Theorem', cascade: CASCADE.COSMIC, type: CARD_TYPES.THEOREM, field: 'relativity',
    cost: { relativity: 4, planck: 4 },
    effect: { type: 'board_wipe', powerMax: 999 },
    flavor: 'The universe rips apart at every scale. Your board goes first.' },

  { id: 'mythic4', name: 'Quantum Immortality Gambit', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.AXIOM, field: 'quantum',
    cost: { quantum: 5, arithmetic: 3 },
    effect: { type: 'ongoing_drain', value: -1 },
    flavor: 'In some timeline you win. This is not that timeline. Quantum immortality keeps you in the losing one forever.' },

  // ======== INFINITE HORIZONS BULK ========
  { id: 'c1_18', name: 'Aleph-One Pack', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Bigger infinity. Same loss.' },
  { id: 'c1_19', name: 'Continuum Hypothesis Denier', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 3 }, basePower: 3, baseToughness: 3, flavor: 'There is no infinity between. There is only loss.' },
  { id: 'c1_20', name: 'Infinite Monkey Mangler', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 1 }, basePower: 1, baseToughness: 1, ability: { type: 'haste', desc: 'Can attack immediately.' }, flavor: 'Infinite monkeys. Infinite typewriters. Zero wins.' },
  { id: 'c1_21', name: 'Grandiose Series Summoner', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 3, any: 1 }, basePower: 2, baseToughness: 2, ability: { type: 'infinite', desc: '∞ Sum 1+1/2+1/4+... = 2 damage.' }, backlash: { type: 'coherence_loss', value: 1 }, flavor: 'Converges to pain. Diverges from fun.' },
  { id: 'c1_22', name: 'Graham\'s Number Grower', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 6 }, basePower: 6, baseToughness: 6, flavor: 'So big you can\'t write it. So angry you can\'t stop it.' },
  { id: 'c1_23', name: 'Skewes\' Number Elemental', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 5 }, basePower: 5, baseToughness: 4, flavor: 'Prime counting function fails before this thing counts your losses.' },
  { id: 'c1_24', name: 'Sierpinski Triangle Replicator', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'copy_self', desc: 'When played, create a copy (max 3 total).' }, flavor: 'Fractal area zero. Frustration infinite.' },
  { id: 'c1_25', name: 'Koch Snowflake Golem', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 3 }, basePower: 1, baseToughness: 4, ability: { type: 'math', mathAbility: 'board_toughness', desc: '+0/+1 per Anomaly you control.' }, flavor: 'Perimeter infinite. Area finite. Your chances finite too.' },
  { id: 'c1_26', name: 'Menger Sponge Soaker', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 3, any: 1 }, basePower: 2, baseToughness: 5, flavor: 'Infinite surface area. Absorbs your hope.' },
  { id: 'c1_27', name: 'Thomson\'s Lamp Paradox Elemental', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'vigilance', desc: 'Can attack without tapping.' }, flavor: 'On. Off. On. Off. Infinite states of being annoyed.' },
  { id: 'c1_28', name: 'Gabriel\'s Horn Blower', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 4 }, basePower: 3, baseToughness: 4, flavor: 'Infinite volume. Finite surface. Zero wins forever.' },
  { id: 'c1_29', name: 'Tarski\'s Paradox Elemental', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 3, geometry: 1 }, basePower: 4, baseToughness: 4, ability: { type: 'infinite', desc: '∞ Copy target non-creature card.' }, backlash: { type: 'exile_self' }, flavor: 'Truth undefinable. Your loss definable.' },
  { id: 'c1_30', name: 'Non-Euclidean Horror', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 4 }, basePower: 4, baseToughness: 5, flavor: 'Parallel lines meet. Your winning and losing meet too.' },
  { id: 'c1_31', name: 'Hyperoperation Hierarch', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 4, any: 1 }, basePower: 3, baseToughness: 3, ability: { type: 'math', mathAbility: 'hand_power', desc: '+1/+0 per card in hand.' }, flavor: 'Addition. Multiplication. Exponentiation. Pain.' },
  { id: 'c1_32', name: 'Goodstein Sequence Golem', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 4 }, basePower: 2, baseToughness: 2, ability: { type: 'infinite', desc: '∞ Grows +1 each turn forever.' }, backlash: { type: 'coherence_loss', value: 2 }, flavor: 'Grows. Then dies. Then you wish you died too.' },
  { id: 'c1_33', name: 'Knuth\'s Up-Arrow Anomaly', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 5 }, basePower: 1, baseToughness: 1, ability: { type: 'infinite', desc: '∞ Power = 3↑↑power each turn.' }, backlash: { type: 'coherence_loss', value: 6 }, flavor: '↑↑ means tetration. Your patience ↓↓ means zero.' },
  { id: 'c1_34', name: 'Infinite Lottery Ticket', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 1 }, basePower: 0, baseToughness: 1, ability: { type: 'infinite', desc: '∞ When played: 50% draw a card, 50% discard.' }, backlash: { type: 'random_exile' }, flavor: 'Guaranteed to win. Eventually. The eventual is very far.' },
  { id: 'c1_35', name: 'Universal Turing Anomaly', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 5, quantum: 1 }, basePower: 4, baseToughness: 5, ability: { type: 'infinite', desc: '∞ Can mimic any ability on board.' }, backlash: { type: 'exile_half' }, flavor: 'Universal. Turing complete. Universally annoying.' },
  { id: 'c1_36', name: 'Empty Set Elemental', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 0 }, basePower: 0, baseToughness: 1, flavor: 'Contains nothing. Does nothing. Feels nothing.' },
  { id: 'c1_37', name: 'Power Set Paradox Golem', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 3 }, basePower: 1, baseToughness: 1, ability: { type: 'math', mathAbility: 'life_power', desc: '+1/+0 per 5 Coherence.' }, flavor: 'Bigger than the set of all wins you\'ll ever have.' },
  { id: 'c1_38', name: 'Infinite Descent Elemental', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'infinite', desc: '∞ Reduce target power by 1 each turn.' }, backlash: { type: 'coherence_loss', value: 2 }, flavor: 'Fermat\'s method. Your chances descend infinitely.' },

  // ======== HOLOGRAPHIC BOUNDARY BULK ========
  { id: 'c2_14', name: 'Information Screen Glitch', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 3, flavor: '2D screen. 3D problems.' },
  { id: 'c2_15', name: 'Bulk-Boundary Correspondence', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 1, baseToughness: 4, ability: { type: 'encode', desc: '⊞ Encoded: +0/+1.' }, flavor: 'What happens in the bulk stays in the bulk. The bulk hates you.' },
  { id: 'c2_16', name: 'Holographic Noise Generator', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2, any: 1 }, basePower: 3, baseToughness: 2, flavor: 'Static on the boundary. Pain in the bulk.' },
  { id: 'c2_17', name: 'D-Brane Oscillator', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 1, baseToughness: 3, ability: { type: 'encode', desc: '⊞ Encoded: can block flying/tunnel.' }, flavor: 'Open strings. Closed strings. Tangled chances.' },
  { id: 'c2_18', name: 'AdS Space Explorer', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 3 }, basePower: 2, baseToughness: 4, flavor: 'Anti-de Sitter space. Pro-de Sitter loss.' },
  { id: 'c2_19', name: 'CFT Boundary Dweller', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, flavor: 'Conformal field theory. Non-conformal to winning.' },
  { id: 'c2_20', name: 'Holographic Entropy Converter', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 2, baseToughness: 3, ability: { type: 'encode', desc: '⊞ Decode: exile target 1-cost card.' }, flavor: 'Entropy on the boundary. Pain in the bulk.' },
  { id: 'c2_21', name: 'String Vibrational Mode', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 1 }, basePower: 1, baseToughness: 2, flavor: 'Vibrates in 10 dimensions. Annoying in all of them.' },
  { id: 'c2_22', name: 'Compact Extra Dimension', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 3 }, basePower: 1, baseToughness: 5, ability: { type: 'encode', desc: '⊞ Encoded: can\'t be targeted.' }, flavor: 'Curled up so small. Like your chances.' },
  { id: 'c2_23', name: 'Kaluza-Klein Tower', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2, geometry: 1 }, basePower: 3, baseToughness: 3, flavor: '5th dimension. 5th level of loss.' },
  { id: 'c2_24', name: 'M-Theory Membrane', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 4 }, basePower: 4, baseToughness: 4, ability: { type: 'encode', desc: '⊞ Encoded: all Anomalies +1/+0.' }, flavor: '11 dimensions. 0 dimensions of winning.' },
  { id: 'c2_25', name: 'S-Duality Swapper', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'encode', desc: '⊞ Swap P/T of target encoded Anomaly.' }, flavor: 'Strong-weak duality. Your position-opponent position duality.' },
  { id: 'c2_26', name: 'T-Duality Mirror', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 2, flavor: 'Big and small are the same. Winning and losing feel different.' },
  { id: 'c2_27', name: 'Baryon Asymmetry Breaker', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 3, baseToughness: 2, flavor: 'More matter than antimatter. More loss than win.' },
  { id: 'c2_28', name: 'Holographic Principle Enforcer', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 4 }, basePower: 3, baseToughness: 5, ability: { type: 'encode', desc: '⊞ Decode: destroy all non-encoded Anomalies.' }, flavor: 'Maximum entropy on the boundary. Minimum fun for you.' },
  { id: 'c2_29', name: 'Witten\'s Duality Echo', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 3, relativity: 1 }, basePower: 3, baseToughness: 3, ability: { type: 'encode', desc: '⊞ Encoded: copy target encoded Anomaly\'s ability.' }, flavor: 'Edward Witten proved it. You regret it.' },
  { id: 'c2_30', name: 'Brane World Collider', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 4 }, basePower: 5, baseToughness: 2, flavor: 'Branes collide. Universes born. You lose anyway.' },
  { id: 'c2_31', name: 'Holographic Universe Denier', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.THEOREM, field: 'quantum', cost: { quantum: 3 }, effect: { type: 'damage', value: 4, target: 'any' }, flavor: 'Rejects the holographic principle. Accepts the damage.' },
  { id: 'c2_32', name: 'Entanglement Entropy Slicer', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.THEOREM, field: 'planck', cost: { planck: 2 }, effect: { type: 'debuff_all', power: -1, toughness: -1 }, flavor: 'Cut entanglement. Cut your losses. Still losing.' },
  { id: 'c2_33', name: 'Holographic Lab Tech', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.LAB_TECH, field: 'quantum', cost: { quantum: 2 }, ability: { type: 'tap_scry', desc: 'Tap: Look at top card. Put on top or bottom.' }, flavor: 'Projects your future. It looks bad.' },
  { id: 'c2_34', name: 'Boundary Energy Collector', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.LAB_TECH, field: 'relativity', cost: { relativity: 2 }, ability: { type: 'tap_add', field: 'relativity', value: 2, desc: 'Tap: Add 2 Relativity energy.' }, flavor: 'Collects boundary energy. Your energy is depleted.' },

  // ======== FOAM FLUCTUATIONS BULK ========
  { id: 'c3_13', name: 'Foam Bubble Popper', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 1 }, basePower: 1, baseToughness: 1, ability: { type: 'fluctuation', desc: '✦ 50%: deal 1 damage to any target.' }, flavor: 'Pop goes the foam. Pop goes your strategy.' },
  { id: 'c3_14', name: 'Quantum Tunneler', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 1 }, basePower: 1, baseToughness: 2, ability: { type: 'tunnel', desc: 'Can attack through blockers.' }, flavor: 'Through barriers. Through logic. Through your defenses.' },
  { id: 'c3_15', name: 'Spacetime Flicker Anomaly', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'fluctuation', desc: '✦ When attacked: 50% blink (can\'t be hit).' }, flavor: 'Winking in and out. Mostly out when you need hits.' },
  { id: 'c3_16', name: 'Vacuum Bubble Nucleator', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2, any: 1 }, basePower: 1, baseToughness: 3, ability: { type: 'fluctuation', desc: '✦ Each upkeep: roll d6. 4+ = 1/1 token.' }, flavor: 'Nucleates bubbles. Nucleates frustration.' },
  { id: 'c3_17', name: 'Casimir Plate Squeezer', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 1, baseToughness: 4, ability: { type: 'fluctuation', desc: '✦ Squeeze: deal damage = number of foam Anomalies.' }, flavor: 'Vacuum pressure. Peer pressure. Same effect.' },
  { id: 'c3_18', name: 'Quantum Foam Stabilizer', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 2, baseToughness: 3, flavor: 'Stabilizes foam. Destabilizes your opponent.' },
  { id: 'c3_19', name: 'Virtual Electron Leaper', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 1 }, basePower: 1, baseToughness: 1, ability: { type: 'haste', desc: 'Can attack immediately.' }, flavor: 'Borrowed energy. Borrowed time. Borrowed win.' },
  { id: 'c3_20', name: 'Quantum Foam Angler', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 2, ability: { type: 'fluctuation', desc: '✦ Fish: 50% draw a card, 50% discard.' }, flavor: 'Fishes in quantum foam. Catches only disappointment.' },
  { id: 'c3_21', name: 'Zero-Point Energy Extractor', cascade: CASCADE.FOAM, type: CARD_TYPES.LAB_TECH, field: 'planck', cost: { planck: 2 }, ability: { type: 'tap_add', field: 'planck', value: 2, desc: 'Tap: Add 2 Planck energy.' }, flavor: 'Extracts energy from nothing. Returns nothing.' },
  { id: 'c3_22', name: 'Foam Cascade Generator', cascade: CASCADE.FOAM, type: CARD_TYPES.LAB_TECH, field: 'planck', cost: { planck: 3 }, ability: { type: 'tap_chaos', desc: 'Tap: Give all Foam Anomalies +1/+0.' }, flavor: 'Foam upon foam. Loss upon loss.' },
  { id: 'c3_23', name: 'Planck Scale Theorist', cascade: CASCADE.FOAM, type: CARD_TYPES.THEOREM, field: 'planck', cost: { planck: 2 }, effect: { type: 'damage', value: 3, target: 'any' }, flavor: 'At Planck scale, everything is foam. Your face is foam.' },
  { id: 'c3_24', name: 'Foam Fluctuation Burst', cascade: CASCADE.FOAM, type: CARD_TYPES.THEOREM, field: 'quantum', cost: { quantum: 2 }, effect: { type: 'tunnel_damage', value: 3 }, flavor: 'Bursts through barriers. Bursts through your hopes.' },
  { id: 'c3_25', name: 'Vacuum Expectation Value', cascade: CASCADE.FOAM, type: CARD_TYPES.AXIOM, field: 'planck', cost: { planck: 3 }, effect: { type: 'ongoing_buff', power: 0, toughness: 1, field: 'planck' }, flavor: 'Empty space has energy. Empty board has loss.' },
  { id: 'c3_26', name: 'Quantum Fluctuation Elemental', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'fluctuation', desc: '✦ Each turn: random P/T between 1-4.' }, flavor: 'Fluctuates wildly. Like your chances.' },
  { id: 'c3_27', name: 'Tunneling Splitting Gremlin', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'fluctuation', desc: '✦ When attacked: 50% split into two 1/1s.' }, flavor: 'Tunnels through barriers. Multiplies your problems.' },
  { id: 'c3_28', name: 'Foam Phase Glitcher', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 3 }, basePower: 3, baseToughness: 2, ability: { type: 'fluctuation', desc: '✦ Phase shift: can\'t be blocked this turn.' }, flavor: 'Phase shifts. Your morale phases out.' },
  { id: 'c3_29', name: 'Bubble Nucleation Trigger', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3, any: 1 }, basePower: 2, baseToughness: 3, ability: { type: 'fluctuation', desc: '✦ When played: create a 1/1 token.' }, flavor: 'First bubble. Then more. Then loss.' },
  { id: 'c3_30', name: 'Quantum Foam Breather', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'fluctuation', desc: '✦ Heal 1 each turn (coin flip).' }, flavor: 'Breathes foam. Foam breathes back. Universal exchange of annoyance.' },

  // ======== EMERGENT LIFE BULK ========
  { id: 'c4_12', name: 'Autocatalytic Set Amplifier', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 2, ability: { type: 'emerge', desc: '◆ Each turn: +1/+1 if 3+ Anomalies.' }, flavor: 'Self-catalyzing. Self-aggrandizing. Self-destructing.' },
  { id: 'c4_13', name: 'Primordial Soup Elemental', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 1 }, basePower: 1, baseToughness: 1, flavor: 'From soup to you. From you to loss.' },
  { id: 'c4_14', name: 'RNA Polymerase Glitch', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 3, ability: { type: 'emerge', desc: '◆ Transcribe: create a copy of 1-cost Anomaly.' }, flavor: 'Reads. Copies. Regrets.' },
  { id: 'c4_15', name: 'Cell Membrane Bubbler', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 4, flavor: 'Boundaries emerge. Inside: loss.' },
  { id: 'c4_16', name: 'Metabolic Network Weavers', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'emerge', desc: '◆ Tap: heal 1 for each Emergent Anomaly.' }, flavor: 'Network of reactions. All reactions lead to loss.' },
  { id: 'c4_17', name: 'Endosymbiosis Pair', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'emerge', desc: '◆ Adjacent Anomalies +0/+1.' }, flavor: 'One lives inside another. Both lose together.' },
  { id: 'c4_18', name: 'Epigenetic Glitch Shifter', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 2, baseToughness: 2, ability: { type: 'emerge', desc: '◆ Switch P/T of target Anomaly.' }, flavor: 'Gene expression changes. Your expression stays pained.' },
  { id: 'c4_19', name: 'Population Dynamics Predator', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'emerge', desc: '◆ Power = number of Anomalies / 2.' }, flavor: 'Lotka-Volterra. Prey becomes predator. You become prey.' },
  { id: 'c4_20', name: 'Evolutionary Arms Racer', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 2, baseToughness: 2, ability: { type: 'emerge', desc: '◆ When Anomaly enters: +1/+1 to all Emergent.' }, flavor: 'Arms race. You are losing the race.' },
  { id: 'c4_21', name: 'Niche Construction Engineer', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 1, baseToughness: 3, ability: { type: 'emerge', desc: '◆ Modify environment: opponent costs +1.' }, flavor: 'Builds a niche. Your niche is losing.' },
  { id: 'c4_22', name: 'Genetic Algorithm Optimizer', cascade: CASCADE.EMERGENT, type: CARD_TYPES.LAB_TECH, field: 'quantum', cost: { quantum: 2 }, ability: { type: 'tap_buff', power: 1, toughness: 0, target: 'anomaly', desc: 'Tap: +1/+0 to target Anomaly.' }, flavor: 'Evolves your board. Your skill doesn\'t evolve.' },
  { id: 'c4_23', name: 'Emergent Complexity Theorem', cascade: CASCADE.EMERGENT, type: CARD_TYPES.THEOREM, field: 'planck', cost: { planck: 2 }, effect: { type: 'damage', value: 3, target: 'any' }, flavor: 'More is different. Different is more painful.' },
  { id: 'c4_24', name: 'Self-Organization Axiom', cascade: CASCADE.EMERGENT, type: CARD_TYPES.AXIOM, field: 'quantum', cost: { quantum: 3 }, effect: { type: 'ongoing_buff', power: 0, toughness: 1, field: 'quantum' }, flavor: 'Order emerges. Your loss emerges faster.' },
  { id: 'c4_25', name: 'Spontaneous Order Gremlin', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'emerge', desc: '◆ When 4+ Anomalies: all get +1/+1.' }, flavor: 'Order from chaos. Loss from order.' },
  { id: 'c4_26', name: 'Complex Adaptive System', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 3 }, basePower: 2, baseToughness: 4, ability: { type: 'emerge', desc: '◆ Adapts: gains +1 toughness when damaged.' }, flavor: 'Adapts. Learns. Still loses.' },

  // ======== PRUNE BULK ========
  { id: 'c5_12', name: 'Everett Branch Chopper', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 1 }, basePower: 1, baseToughness: 2, ability: { type: 'prune', desc: '✂ Exile top card of opponent library.' }, flavor: 'Chop a branch. Lose a timeline. Win nothing.' },
  { id: 'c5_13', name: 'Decoherence Disruptor', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 1, flavor: 'Wave function collapses. Your hopes collapse too.' },
  { id: 'c5_14', name: 'Quantum Contextuality Glitch', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2, any: 1 }, basePower: 2, baseToughness: 3, flavor: 'Context matters. In this context, you lose.' },
  { id: 'c5_15', name: 'GHZ State Destroyer', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 3 }, basePower: 3, baseToughness: 2, ability: { type: 'prune', desc: '✂ Destroy all entangled (matching) Anomalies.' }, flavor: 'Greenberger-Horne-Zeilinger. Zero-Zero-Loss.' },
  { id: 'c5_16', name: 'No-Cloning Theorem Enforcer', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 3, flavor: 'Can\'t clone quantum states. Can clone your regret.' },
  { id: 'c5_17', name: 'Quantum Teleport Disruptor', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'prune', desc: '✂ When played: exile target card in hand.' }, flavor: 'Teleports your card. Teleports your will to live.' },
  { id: 'c5_18', name: 'Superdense Coding Breaker', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 3 }, basePower: 2, baseToughness: 4, flavor: 'Two bits in one qubit. 0 wins in 1 game.' },
  { id: 'c5_19', name: 'Quantum Key Distributor', cascade: CASCADE.PRUNE, type: CARD_TYPES.LAB_TECH, field: 'quantum', cost: { quantum: 2 }, ability: { type: 'tap_draw', value: 1, desc: 'Tap: Draw a card.' }, flavor: 'Secure key exchange. Insecure mental state.' },
  { id: 'c5_20', name: 'Pruning Theorem', cascade: CASCADE.PRUNE, type: CARD_TYPES.THEOREM, field: 'quantum', cost: { quantum: 3 }, effect: { type: 'board_wipe', powerMax: 2 }, flavor: 'Prune the board. Prune your expectations.' },
  { id: 'c5_21', name: 'Many Worlds Axiom', cascade: CASCADE.PRUNE, type: CARD_TYPES.AXIOM, field: 'quantum', cost: { quantum: 3 }, effect: { type: 'ongoing_buff', power: 1, toughness: 0, field: 'quantum' }, flavor: 'Infinite worlds. In this one, you lose. In the rest, same.' },

  // ======== ENTROPY DESCENT BULK ========
  { id: 'c6_11', name: 'Entropy Gradient Golem', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'entropy', desc: 'Δ +1 counter/turn. Deal 1 damage per counter.' }, flavor: 'Gradient increases. Your HP decreases.' },
  { id: 'c6_12', name: 'Thermal Equilibrium Seeker', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2, any: 1 }, basePower: 1, baseToughness: 4, ability: { type: 'entropy', desc: 'Δ Remove counter: heal 2.' }, flavor: 'Everything equalizes. Your chances equalize to zero.' },
  { id: 'c6_13', name: 'Free Energy Minimizer', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 3, baseToughness: 2, flavor: 'Gibbs free energy. Gibbs takes your lunch money.' },
  { id: 'c6_14', name: 'Carnot Engine Operator', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'entropy', desc: 'Δ Tap: convert 1 counter into 2 damage.' }, flavor: 'Maximum efficiency. Minimum win rate.' },
  { id: 'c6_15', name: 'Entropy Information Converter', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'entropy', desc: 'Δ Sacrifice: draw cards equal to counters.' }, flavor: 'Information is entropy. You have zero information on winning.' },
  { id: 'c6_16', name: 'Landauer\'s Principle Golem', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 3, flavor: 'Erasing information heats the universe. You cool down to loss.' },
  { id: 'c6_17', name: 'Entropic Force Pusher', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 2, baseToughness: 4, ability: { type: 'entropy', desc: 'Δ Push: force enemy to lose 1 energy per counter.' }, flavor: 'Entropic force. Forceful loss.' },
  { id: 'c6_18', name: 'Maximum Entropy Principle', cascade: CASCADE.ENTROPY, type: CARD_TYPES.THEOREM, field: 'planck', cost: { planck: 2 }, effect: { type: 'debuff_all', power: -1, toughness: -1 }, flavor: 'Maximum entropy. Minimum everything else.' },
  { id: 'c6_19', name: 'Heat Death Theorem', cascade: CASCADE.ENTROPY, type: CARD_TYPES.THEOREM, field: 'planck', cost: { planck: 4 }, effect: { type: 'damage', value: 6, target: 'opponent' }, flavor: 'The universe ends in heat. Your game ends in cold loss.' },
  { id: 'c6_20', name: 'Entropy Sink Technician', cascade: CASCADE.ENTROPY, type: CARD_TYPES.LAB_TECH, field: 'planck', cost: { planck: 2 }, ability: { type: 'tap_heal', value: 3, desc: 'Tap: Heal 3 Coherence.' }, flavor: 'Sinks entropy. Your spirit sinks too.' },
  { id: 'c6_21', name: 'Second Law Invocation', cascade: CASCADE.ENTROPY, type: CARD_TYPES.AXIOM, field: 'planck', cost: { planck: 3 }, effect: { type: 'ongoing_drain', value: 1 }, flavor: 'Entropy increases. Your coherence decreases. Inevitable.' },
  { id: 'c6_22', name: 'Entropy Counter Accumulator', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 1 }, basePower: 1, baseToughness: 1, ability: { type: 'entropy', desc: 'Δ +1 counter each turn. At 3: deal 3 damage.' }, flavor: 'Accumulates. Detonates. Regrettes.' },
  { id: 'c6_23', name: 'Thermodynamic Equilibrium', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 3, ability: { type: 'entropy', desc: 'Δ All Anomalies get -1/-1 per counter.' }, flavor: 'Equilibrium. Your emotions are far from it.' },
  { id: 'c6_24', name: 'Entropic Decay Engine', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 4 }, basePower: 0, baseToughness: 6, ability: { type: 'entropy', desc: 'Δ Each turn: lose 1 toughness, gain 2 power.' }, flavor: 'Decay. Decay. Decay. Damage.' },

  // ======== INFLATION BULK ========
  { id: 'c7_10', name: 'Slow-Roll Inflaton', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 3, ability: { type: 'bubble', desc: '○ Roll slowly: +1 bubble each turn.' }, flavor: 'Rolls slowly. Like your chances.' },
  { id: 'c7_11', name: 'Inflation Field Fluctuator', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, flavor: 'Field fluctuates. Your mood fluctuates with it.' },
  { id: 'c7_12', name: 'Eternal Inflation Spawner', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3, quantum: 1 }, basePower: 1, baseToughness: 2, ability: { type: 'bubble', desc: '○ Each end step: spawn 1/1 token per token.' }, flavor: 'Exponential growth. Exponential problems.' },
  { id: 'c7_13', name: 'Bubble Universe Collider', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 3 }, basePower: 2, baseToughness: 3, ability: { type: 'bubble', desc: '○ Collide two bubbles: deal 2 damage.' }, flavor: 'Bubbles collide. You lose in both.' },
  { id: 'c7_14', name: 'Inflationary Multiverse Trawler', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 1, baseToughness: 2, ability: { type: 'bubble', desc: '○ Tap a bubble: draw a card, discard a card.' }, flavor: 'Drags nets through the multiverse. Catches only loss.' },
  { id: 'c7_15', name: 'False Vacuum Metastabilizer', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 2, baseToughness: 5, flavor: 'False vacuum. True regret.' },
  { id: 'c7_16', name: 'Bubble Nucleation Catalyst', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'bubble', desc: '○ When played: create 1/1 token.' }, flavor: 'Nucleates. Irritates. Dominate-nates your loss.' },
  { id: 'c7_17', name: 'Cosmological Constant Invoker', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 4 }, basePower: 3, baseToughness: 4, flavor: 'Lambda is positive. Your outlook is negative.' },
  { id: 'c7_18', name: 'Inflation End-Game Trigger', cascade: CASCADE.INFLATION, type: CARD_TYPES.THEOREM, field: 'planck', cost: { planck: 3 }, effect: { type: 'damage', value: 5, target: 'opponent' }, flavor: 'Inflation ends. Your loss begins in earnest.' },
  { id: 'c7_19', name: 'Bubble Universe Theorem', cascade: CASCADE.INFLATION, type: CARD_TYPES.THEOREM, field: 'quantum', cost: { quantum: 2 }, effect: { type: 'tunnel_damage', value: 3 }, flavor: 'Each universe has its own physics. This one has loss.' },
  { id: 'c7_20', name: 'Inflation Lab Technician', cascade: CASCADE.INFLATION, type: CARD_TYPES.LAB_TECH, field: 'quantum', cost: { quantum: 2 }, ability: { type: 'tap_token', desc: 'Tap: Create a 1/1 bubble token.' }, flavor: 'Inflates bubbles. Inflates your frustration.' },
  { id: 'c7_21', name: 'Eternal Inflation Axiom II', cascade: CASCADE.INFLATION, type: CARD_TYPES.AXIOM, field: 'quantum', cost: { quantum: 3 }, effect: { type: 'ongoing_buff', power: 1, toughness: 0, field: 'any' }, flavor: 'Inflation is eternal. Your loss is eternal.' },
  { id: 'c7_22', name: 'Bubble Token Batterer', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 1 }, basePower: 1, baseToughness: 1, ability: { type: 'bubble', desc: '○ Sac a bubble: +2 power for turn.' }, flavor: 'Throws bubbles. Throws the game.' },
  { id: 'c7_23', name: 'Inflation Wave Amplifier', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2, planck: 1 }, basePower: 1, baseToughness: 4, ability: { type: 'bubble', desc: '○ Bubbles get +1/+0 when created.' }, flavor: 'Amplifies inflation. Amplifies your suffering.' },

  // ======== NEWTON BULK ========
  { id: 'c8_13', name: 'Free Body Diagram Anomaly', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 1 }, basePower: 1, baseToughness: 2, flavor: 'All forces drawn. All hope lost.' },
  { id: 'c8_14', name: 'Impulse Delver', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 3, baseToughness: 1, ability: { type: 'haste', desc: 'Can attack immediately.' }, flavor: 'Force times time. Your loss times infinity.' },
  { id: 'c8_15', name: 'Kinetic Energy Leecher', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 2, flavor: '1/2 mv^2. Your energy is fully kinetic toward loss.' },
  { id: 'c8_16', name: 'Potential Energy Storer', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 1 }, basePower: 1, baseToughness: 3, flavor: 'Stored energy. Stored loss.' },
  { id: 'c8_17', name: 'Torque Wrench Gremlin', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2, any: 1 }, basePower: 3, baseToughness: 2, flavor: 'Rotational force. Your game rotates to loss.' },
  { id: 'c8_18', name: 'Angular Momentum Keeper', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 3, ability: { type: 'vigilance', desc: 'Can attack without tapping.' }, flavor: 'Conserves angular momentum. Your momentum is always toward loss.' },
  { id: 'c8_19', name: 'Work-Energy Theorem Breaker', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'math', mathAbility: 'hand_power', desc: '+1/+0 per card in hand.' }, flavor: 'Work = force * distance. Your work = loss.' },
  { id: 'c8_20', name: 'Power Output Maximizer', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'haste', desc: 'Can attack immediately.' }, flavor: 'Power = work / time. Your loss time is minimal.' },
  { id: 'c8_21', name: 'Simple Harmonic Oscillator', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 3 }, basePower: 2, baseToughness: 4, flavor: 'Back and forth. Like your chances.' },
  { id: 'c8_22', name: 'Damped Oscillation Elemental', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 1, baseToughness: 3, ability: { type: 'decay', desc: 'Each turn: -1 toughness, +1 power.' }, flavor: 'Oscillates less each time. Like your will to play.' },
  { id: 'c8_23', name: 'Resonance Cascade Trigger', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 3 }, basePower: 2, baseToughness: 2, ability: { type: 'chain', desc: 'When attacks: deal 1 damage to each enemy Anomaly.' }, flavor: 'Resonance frequency. Frequency of loss: always.' },
  { id: 'c8_24', name: 'Newtonian Theorem: Impact', cascade: CASCADE.NEWTON, type: CARD_TYPES.THEOREM, field: 'geometry', cost: { geometry: 2 }, effect: { type: 'damage', value: 3, target: 'any' }, flavor: 'Newton says: every action has an equal and opposite reaction. Your reaction: pain.' },
  { id: 'c8_25', name: 'Newtonian Lab: Force', cascade: CASCADE.NEWTON, type: CARD_TYPES.LAB_TECH, field: 'geometry', cost: { geometry: 2 }, ability: { type: 'tap_add', field: 'geometry', value: 2, desc: 'Tap: Add 2 Geometry energy.' }, flavor: 'Adds force. Your attention span subtracts.' },
  { id: 'c8_26', name: 'Newton\'s Laws Axiom', cascade: CASCADE.NEWTON, type: CARD_TYPES.AXIOM, field: 'geometry', cost: { geometry: 3 }, effect: { type: 'ongoing_toughness', value: 1 }, flavor: 'Law 1: you will lose. Law 2: you will lose faster. Law 3: you will lose equally.' },
  { id: 'c8_27', name: 'Inertial Reference Frame', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 1 }, basePower: 1, baseToughness: 1, flavor: 'Inertial frame. Your descent into loss is non-inertial.' },

  // ======== WAVE-PARTICLE BULK ========
  { id: 'c9_13', name: 'EM Wave Packet', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 1 }, basePower: 1, baseToughness: 1, ability: { type: 'haste', desc: 'Can attack immediately.' }, flavor: 'Electromagnetic wave. Electromagnetically angry.' },
  { id: 'c9_14', name: 'Constructive Interference', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, flavor: 'Waves align. Your loss aligns too.' },
  { id: 'c9_15', name: 'Destructive Interference', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 3, flavor: 'Waves cancel. Your win condition cancels too.' },
  { id: 'c9_16', name: 'Reflection Coefficient', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 1, baseToughness: 4, flavor: 'Some reflects. Some transmits. All hurts.' },
  { id: 'c9_17', name: 'Snell\'s Law Refractor', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'redirect', desc: 'When targeted: may change target.' }, flavor: 'Bends light. Bends your fate toward loss.' },
  { id: 'c9_18', name: 'Dispersion Relation Golem', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 1, baseToughness: 3, flavor: 'Frequency vs wave number. Your win condition vs reality.' },
  { id: 'c9_19', name: 'Group Velocity Carrier', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 3 }, basePower: 3, baseToughness: 2, ability: { type: 'haste', desc: 'Can attack immediately.' }, flavor: 'Carries energy. Carries your loss faster.' },
  { id: 'c9_20', name: 'Phase Velocity Shifter', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 1, baseToughness: 2, ability: { type: 'unblockable', desc: 'Can\'t be blocked.' }, flavor: 'Faster than light. Not faster than your regret.' },
  { id: 'c9_21', name: 'Fourier Transform Decomposer', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Decomposes waves. Decomposes your strategy.' },
  { id: 'c9_22', name: 'Coherence Length Elemental', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 3 }, basePower: 2, baseToughness: 4, flavor: 'Coherent over long distance. Incoherent in your planning.' },
  { id: 'c9_23', name: 'Waveguide Confiner', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 3 }, basePower: 2, baseToughness: 5, flavor: 'Confines waves. Confines your options to losing.' },
  { id: 'c9_24', name: 'Electromagnetic Spectrum', cascade: CASCADE.WAVE, type: CARD_TYPES.THEOREM, field: 'quantum', cost: { quantum: 2 }, effect: { type: 'tunnel_damage', value: 3 }, flavor: 'Gamma to radio. All frequencies of pain.' },
  { id: 'c9_25', name: 'Wave Lab Technician', cascade: CASCADE.WAVE, type: CARD_TYPES.LAB_TECH, field: 'quantum', cost: { quantum: 2 }, ability: { type: 'tap_draw', value: 1, desc: 'Tap: Draw a card.' }, flavor: 'Generates waves. Your despair waves.' },
  { id: 'c9_26', name: 'Duality Axiom', cascade: CASCADE.WAVE, type: CARD_TYPES.AXIOM, field: 'quantum', cost: { quantum: 3 }, effect: { type: 'ongoing_buff', power: 1, toughness: 0, field: 'quantum' }, flavor: 'Both wave and particle. Both loss.' },
  { id: 'c9_27', name: 'Wave Amplitude Booster', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 1 }, basePower: 1, baseToughness: 1, ability: { type: 'amplify', desc: 'Adjacent Anomalies get +1/+0.' }, flavor: 'Amplifies waves. Amplifies your irritation.' },

  // ======== NUCLEAR BULK ========
  { id: 'c10_13', name: 'Proton Decayer', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 2, baseToughness: 2, flavor: 'Proton decays. Your patience decays faster.' },
  { id: 'c10_14', name: 'Neutron Capture Glitch', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 1 }, basePower: 1, baseToughness: 2, flavor: 'Captures neutrons. Captures your last shred of hope.' },
  { id: 'c10_15', name: 'Electron Capture Decayer', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 3, flavor: 'Electron captured. Your dignity captured too.' },
  { id: 'c10_16', name: 'Nuclear Spin Flopper', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, flavor: 'Spin flips. Your win/loss switches to loss.' },
  { id: 'c10_17', name: 'Magic Number Anomaly', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 3, flavor: '2, 8, 20, 28, 50, 82, 126. Numbers of loss.' },
  { id: 'c10_18', name: 'Liquid Drop Model Golem', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 4, flavor: 'Nucleus as liquid drop. Your tears are liquid too.' },
  { id: 'c10_19', name: 'Shell Model Orbiter', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'vigilance', desc: 'Can attack without tapping.' }, flavor: 'Nuclear shells fill. Your patience empties.' },
  { id: 'c10_20', name: 'Pairing Force Glue', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 1, baseToughness: 3, flavor: 'Nucleons pair. Your chances pair down to zero.' },
  { id: 'c10_21', name: 'Photodisintegration Trigger', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 3, baseToughness: 2, flavor: 'Gamma rays break nuclei. Your spirit breaks easier.' },
  { id: 'c10_22', name: 'Nuclear Fusion Catalyst', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.LAB_TECH, field: 'planck', cost: { planck: 2 }, ability: { type: 'tap_buff', power: 1, toughness: 1, target: 'anomaly', desc: 'Tap: +1/+1 to target Anomaly.' }, flavor: 'Fuses atoms. Fuses your last nerve.' },
  { id: 'c10_23', name: 'Fission Theorem', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.THEOREM, field: 'planck', cost: { planck: 3 }, effect: { type: 'damage', value: 5, target: 'opponent' }, flavor: 'Splits atoms. Splits your will to continue.' },
  { id: 'c10_24', name: 'Strong Force Axiom', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.AXIOM, field: 'planck', cost: { planck: 3 }, effect: { type: 'ongoing_buff', power: 1, toughness: 1, field: 'planck' }, flavor: 'Strongest force. Weakest win rate.' },
  { id: 'c10_25', name: 'Nuclear Chain Reacter', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'burst', desc: 'When played: deal 2 damage to opponent.' }, flavor: 'Chain reaction. Your reaction chain to loss.' },
  { id: 'c10_26', name: 'Breeder Reactor Elemental', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3, any: 1 }, basePower: 1, baseToughness: 1, ability: { type: 'split', desc: 'When dies: create two 1/1 tokens.' }, flavor: 'Breeds fuel. Breeds your frustration.' },

  // ======== COSMIC HORIZON BULK ========
  { id: 'c11_13', name: 'Stellar Nursery Bubbler', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 1, baseToughness: 2, ability: { type: 'growth', desc: 'Each turn: +1/+1 permanently.' }, flavor: 'Stars are born. Your strategy dies.' },
  { id: 'c11_14', name: 'Main Sequence Stabler', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 3, flavor: 'Stable fusion. Unstable temper.' },
  { id: 'c11_15', name: 'White Dwarf Crystallizer', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 5, flavor: 'Dense. Crystalline. Cold. Like your chances.' },
  { id: 'c11_16', name: 'Planetary Nebula Puffer', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 3 }, basePower: 3, baseToughness: 2, ability: { type: 'pulse', desc: 'Deal 1 damage each turn to opponent.' }, flavor: 'Puffs outer layers. Puffs your hopes away.' },
  { id: 'c11_17', name: 'Gravitational Wave Rippler', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 3, any: 1 }, basePower: 3, baseToughness: 3, flavor: 'Ripples in spacetime. Your face ripples with pain.' },
  { id: 'c11_18', name: 'Magnetar Pulse Emitter', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 4, baseToughness: 1, ability: { type: 'haste', desc: 'Can attack immediately.' }, flavor: 'Strongest magnetic field. Weakest win condition.' },
  { id: 'c11_19', name: 'Quasar Energy Leecher', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 4 }, basePower: 4, baseToughness: 3, ability: { type: 'accrue', desc: 'Exile graveyard cards: this gets +1/+1 each.' }, flavor: 'Feeds on matter. Feeds on your graveyard.' },
  { id: 'c11_20', name: 'Gamma Ray Burst Theorist', cascade: CASCADE.COSMIC, type: CARD_TYPES.THEOREM, field: 'planck', cost: { planck: 3 }, effect: { type: 'damage', value: 6, target: 'opponent' }, flavor: 'Most energetic event since you started playing this game.' },
  { id: 'c11_21', name: 'Cosmic Lab Tech', cascade: CASCADE.COSMIC, type: CARD_TYPES.LAB_TECH, field: 'relativity', cost: { relativity: 2 }, ability: { type: 'tap_scry', desc: 'Tap: Look at top 3 cards, reorder.' }, flavor: 'Scans the cosmos. Sees your loss coming.' },
  { id: 'c11_22', name: 'Cosmic Horizon Axiom', cascade: CASCADE.COSMIC, type: CARD_TYPES.AXIOM, field: 'relativity', cost: { relativity: 3 }, effect: { type: 'ongoing_buff', power: 0, toughness: 2, field: 'relativity' }, flavor: 'Beyond the horizon: more loss.' },
  { id: 'c11_23', name: 'Cosmic Microwave Background', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 1 }, basePower: 0, baseToughness: 2, flavor: '2.7 K. Cold. Like your loss.' },
  { id: 'c11_24', name: 'Galactic Cluster Merger', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 4 }, basePower: 5, baseToughness: 3, flavor: 'Clusters merge. Your loss total merges to infinity.' },
  { id: 'c11_25', name: 'Tully-Fisher Relation', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Galaxy rotation. Your regret rotation.' },
  { id: 'c11_26', name: 'Hubble Flow Drifter', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 1, baseToughness: 2, flavor: 'Recedes with the universe. Your win condition recedes faster.' },
  { id: 'c11_27', name: 'Cosmological Principle', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 3, flavor: 'Homogeneous. Isotropic. Universally losing.' },

  // ======== UNCERTAINTY BULK ========
  { id: 'c12_13', name: 'Position-Momentum Confuser', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 1 }, basePower: 1, baseToughness: 2, flavor: 'Know where. Not momentum. Both bad.' },
  { id: 'c12_14', name: 'Energy-Time Uncertainty', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, flavor: 'Know energy. Not when. You lose eventually.' },
  { id: 'c12_15', name: 'Quantum Fluctuation Opportunist', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 1 }, basePower: 0, baseToughness: 2, ability: { type: 'uncertain', desc: 'Power = 5 - toughness. Changes each turn.' }, flavor: 'Fluctuates. Like your interest in this game.' },
  { id: 'c12_16', name: 'Delayed Choice Quantum Eraser', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 3 }, basePower: 2, baseToughness: 3, ability: { type: 'erase', desc: 'Remove all counters and damage from Anomalies.' }, flavor: 'Erases the past. Your memory of winning remains blank.' },
  { id: 'c12_17', name: 'Quantum Non-Demolition Observer', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 3, ability: { type: 'observe', desc: 'Opponent reveals hand. You discard one.' }, flavor: 'Measures without destroying. Shows you your loss ahead of time.' },
  { id: 'c12_18', name: 'Stern-Gerlach Splitter', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'spin', desc: 'Flip at upkeep: +2 power or +2 toughness.' }, flavor: 'Silver atoms split. Your sanity splits too.' },
  { id: 'c12_19', name: 'Bell Inequality Violator', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 3 }, basePower: 3, baseToughness: 2, flavor: 'Local realism dies. Your hopes die too.' },
  { id: 'c12_20', name: 'CHSH Game Elemental', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Clauser-Horne-Shimony-Holt. All strategies lose.' },
  { id: 'c12_21', name: 'Quantum Contextuality Demon', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 3, any: 1 }, basePower: 3, baseToughness: 3, flavor: 'Context matters. In all contexts, you lose.' },
  { id: 'c12_22', name: 'POVM Measurement Golem', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 3, flavor: 'Positive Operator-Valued Measure. Negative outcome.' },
  { id: 'c12_23', name: 'Uncertainty Lab Technician', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.LAB_TECH, field: 'quantum', cost: { quantum: 2 }, ability: { type: 'tap_chaos', desc: 'Tap: Randomly switch P/T of target Anomaly.' }, flavor: 'Amplifies uncertainty. Your win becomes less certain.' },
  { id: 'c12_24', name: 'Uncertainty Theorem: Strike', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.THEOREM, field: 'quantum', cost: { quantum: 2 }, effect: { type: 'counter', desc: 'Counter target spell.' }, flavor: 'You can\'t know if it works and why. Both answers hurt.' },
  { id: 'c12_25', name: 'Heisenberg Axiom', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.AXIOM, field: 'quantum', cost: { quantum: 3 }, effect: { type: 'ongoing_buff', power: 1, toughness: 0, field: 'quantum' }, flavor: 'The more you know about winning, the less you do it.' },
  { id: 'c12_26', name: 'Quantum Discord Gremlin', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'disrupt', desc: 'When played: counter target spell with cost <= 2.' }, flavor: 'Quantum discord. Your game plan is discordant.' },

  // ======== CHAOS BULK ========
  { id: 'c13_13', name: 'Chaotic Pendulum Swinger', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 1 }, basePower: 1, baseToughness: 1, flavor: 'Double pendulum. Unpredictable. Like your chances.' },
  { id: 'c13_14', name: 'Rossler Attractor Elemental', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Strange attractor. Your win is a repeller.' },
  { id: 'c13_15', name: 'Henon Map Jumper', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 3, flavor: 'Maps points. Your loss maps to infinity.' },
  { id: 'c13_16', name: 'Julia Set Repeater', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 1 }, basePower: 1, baseToughness: 1, flavor: 'Iterates. Escapes. Like your patience.' },
  { id: 'c13_17', name: 'Lyapunov Exponent Measurer', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Sensitive dependence. Your emotions are chaotic.' },
  { id: 'c13_18', name: 'Phase Transition Criticality', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'critical', desc: 'When you draw: opponent mills 1.' }, flavor: 'Critical point. Your loss point is critical.' },
  { id: 'c13_19', name: 'Chaos Lab Tech', cascade: CASCADE.CHAOS, type: CARD_TYPES.LAB_TECH, field: 'arithmetic', cost: { arithmetic: 2 }, ability: { type: 'tap_random', desc: 'Tap: Add 3 random energy types.' }, flavor: 'Generates chaos. Your game plan becomes chaotic.' },
  { id: 'c13_20', name: 'Chaos Theorem: Cascade', cascade: CASCADE.CHAOS, type: CARD_TYPES.THEOREM, field: 'arithmetic', cost: { arithmetic: 2 }, effect: { type: 'damage', value: 3, target: 'any' }, flavor: 'Small cause. Large effect. Your cause is this card. Effect is loss.' },
  { id: 'c13_21', name: 'Chaos Axiom: Unpredictability', cascade: CASCADE.CHAOS, type: CARD_TYPES.AXIOM, field: 'arithmetic', cost: { arithmetic: 3 }, effect: { type: 'ongoing_toughness', value: 1 }, flavor: 'Predicting the future is hard. Predicting loss is easy.' },
  { id: 'c13_22', name: 'Chaotic Orbit Swirl', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 3 }, basePower: 3, baseToughness: 3, flavor: 'Orbits chaotically. Your game plan orbits the drain.' },
  { id: 'c13_23', name: 'Ergodicity Breaker', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 2, flavor: 'Time average != space average. Your loss is average everywhere.' },
  { id: 'c13_24', name: 'Turbulence Cascader', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'cascade', desc: 'When played: play random card from hand (cost <= 2) for free.' }, flavor: 'Energy cascades to small scales. Your hope cascades to zero.' },
  { id: 'c13_25', name: 'Stochastic Resonance Amplifier', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, flavor: 'Noise helps. Noise hurts. Mostly hurts.' },
  { id: 'c13_26', name: 'Noise-Induced Order Golem', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 2, baseToughness: 4, flavor: 'Order from noise. Loss from order.' },

  // ======== COMPUTATIONAL UNIVERSE BULK ========
  { id: 'c14_13', name: 'Finite State Machine Elemental', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 1 }, basePower: 1, baseToughness: 2, flavor: 'Finite states. All states lead to loss.' },
  { id: 'c14_14', name: 'Pushdown Automaton Stacker', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Stack pushes. Your sanity pops.' },
  { id: 'c14_15', name: 'Linear Bounded Automaton', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 3, flavor: 'Bounded tape. Unbounded loss.' },
  { id: 'c14_16', name: 'Register Machine Operator', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Increments. Decrements. Your win counter decrements.' },
  { id: 'c14_17', name: 'Lambda Calculus Combinator', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Beta reduction. Your hope reduces to nothing.' },
  { id: 'c14_18', name: 'SKI Combinator Bird', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 1 }, basePower: 1, baseToughness: 1, flavor: 'S, K, I. Simple. Kind. Infuriating.' },
  { id: 'c14_19', name: 'Game of Life Glider Gunner', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'spread', desc: 'Whenever another Anomaly enters: this gets +1/+0.' }, flavor: 'Gliders. Guns. Your loss patterns are periodic.' },
  { id: 'c14_20', name: 'Rule 30 Cellular Automaton', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 2, ability: { type: 'compute', desc: 'Tap: look at top card of library.' }, flavor: 'Rule 30 is chaotic. Your emotions follow rule 30.' },
  { id: 'c14_21', name: 'Wolfram\'s Rule 110 Replicator', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 3 }, basePower: 2, baseToughness: 3, flavor: 'Turing complete. Your loss is complete.' },
  { id: 'c14_22', name: 'Computational Lab Tech', cascade: CASCADE.COMPUTE, type: CARD_TYPES.LAB_TECH, field: 'arithmetic', cost: { arithmetic: 2 }, ability: { type: 'tap_extra', desc: 'Tap: Play an additional card this turn.' }, flavor: 'Computes your loss faster.' },
  { id: 'c14_23', name: 'Computational Theorem: Speedup', cascade: CASCADE.COMPUTE, type: CARD_TYPES.THEOREM, field: 'arithmetic', cost: { arithmetic: 2 }, effect: { type: 'damage', value: 4, target: 'any' }, flavor: 'Exponential speedup. Exponential loss.' },
  { id: 'c14_24', name: 'Computational Axiom: Universality', cascade: CASCADE.COMPUTE, type: CARD_TYPES.AXIOM, field: 'arithmetic', cost: { arithmetic: 3 }, effect: { type: 'ongoing_buff', power: 1, toughness: 0, field: 'arithmetic' }, flavor: 'Universal computation. Universal loss.' },
  { id: 'c14_25', name: 'Quantum Algorithm Optimizer', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 3, ability: { type: 'search', desc: 'When played: search library for a Theorem, reveal, draw.' }, flavor: 'Grover\'s algorithm. Quadratic speedup. Your loss is still O(1).' },
  { id: 'c14_26', name: 'Computational Complexity Elemental', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 3 }, basePower: 3, baseToughness: 3, flavor: 'P vs NP. Your chance of winning: NP-hard.' },

  // ======== BASE SET BULK ROUND 2 ========
  { id: 'bq8', name: 'Quantum Phase Estimator', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, flavor: 'Estimates phase. Estimates your loss probability.' },
  { id: 'bq9', name: 'Quantum Error Corrector', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 3 }, basePower: 2, baseToughness: 4, flavor: 'Corrects errors. Your gameplay error: playing this game.' },
  { id: 'bp7', name: 'Planck Mass Aggregator', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 3, baseToughness: 2, flavor: 'Planck mass. Your patience is sub-Planck.' },
  { id: 'bg6', name: 'Hyperbolic Paraboloid', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 1, baseToughness: 4, flavor: 'Saddle shape. Your emotional shape: depressed.' },
  { id: 'bg7', name: 'Klein Bottle Leaker', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 3 }, basePower: 3, baseToughness: 3, flavor: 'No inside. No outside. No win state.' },
  { id: 'br6', name: 'Spacetime Interval Squarer', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 3, flavor: 'ds^2 = -dt^2 + dx^2. Your loss = 1.' },
  { id: 'ba6', name: 'Complex Number Elemental', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 1 }, basePower: 1, baseToughness: 1, flavor: 'Real part: loss. Imaginary part: winning. Your overall: complex disaster.' },
  { id: 'ba7', name: 'Euler\'s Identity Golem', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'e^iπ + 1 = 0. Your win rate = 0.' },
  { id: 'lt31', name: 'Quantum Energy Well', cascade: CASCADE.BASE, type: CARD_TYPES.LAB_TECH, field: 'quantum', cost: { quantum: 1 }, ability: { type: 'tap_add', field: 'quantum', value: 1, desc: 'Tap: Add 1 Quantum energy.' }, flavor: 'A well of quantum energy. Your emotions are a well of despair.' },
  { id: 'lt32', name: 'Planck Battery', cascade: CASCADE.BASE, type: CARD_TYPES.LAB_TECH, field: 'planck', cost: { planck: 1 }, ability: { type: 'tap_add', field: 'planck', value: 1, desc: 'Tap: Add 1 Planck energy.' }, flavor: 'Battery at Planck scale. Your enthusiasm at zero scale.' },
  { id: 'lt33', name: 'Geometry Engine', cascade: CASCADE.BASE, type: CARD_TYPES.LAB_TECH, field: 'geometry', cost: { geometry: 1 }, ability: { type: 'tap_add', field: 'geometry', value: 1, desc: 'Tap: Add 1 Geometry energy.' }, flavor: 'Spins geometry. Your head spins too.' },
  { id: 'lt34', name: 'Relativity Dynamo', cascade: CASCADE.BASE, type: CARD_TYPES.LAB_TECH, field: 'relativity', cost: { relativity: 1 }, ability: { type: 'tap_add', field: 'relativity', value: 1, desc: 'Tap: Add 1 Relativity energy.' }, flavor: 'Generates relativistic energy. Your loss is inevitable.' },
  { id: 'lt35', name: 'Arithmetic Core', cascade: CASCADE.BASE, type: CARD_TYPES.LAB_TECH, field: 'arithmetic', cost: { arithmetic: 1 }, ability: { type: 'tap_add', field: 'arithmetic', value: 1, desc: 'Tap: Add 1 Arithmetic energy.' }, flavor: 'Core of arithmetic. Your win count: 0.' },

  // ======== INFINITE FINAL ========
  { id: 'c1_39', name: 'Aleph-Null Collector', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2, any: 2 }, basePower: 3, baseToughness: 3, flavor: 'Collects infinities. Your patience is finite.' },
  { id: 'c1_40', name: 'Ordinal Number Grower', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 3 }, basePower: 2, baseToughness: 2, ability: { type: 'infinite', desc: '∞ Each turn: +1/+1 (no max).' }, backlash: { type: 'coherence_loss', value: 1 }, flavor: 'Ordinals grow past infinity. Your loss grows past pain.' },
  { id: 'c1_41', name: 'Cardinality Comparator', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 4 }, basePower: 4, baseToughness: 4, flavor: 'Compares infinities. You come up short.' },
  { id: 'c1_42', name: 'Hyperreal Number Elemental', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 2, flavor: 'Infinitesimals. Your win chance is infinitesimal.' },
  { id: 'c1_43', name: 'Surreal Number Drifter', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 3, relativity: 1 }, basePower: 3, baseToughness: 4, flavor: 'Surreal. Like your belief that you can win.' },
  { id: 'c1_44', name: 'Cantor\'s Diagonal Slasher', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 3, any: 1 }, basePower: 4, baseToughness: 2, ability: { type: 'infinite', desc: '∞ Slash: target player discards a card.' }, backlash: { type: 'random_exile' }, flavor: 'Diagonalization. Your list of wins is uncountably empty.' },
  { id: 'c1_45', name: 'Zermelo-Fraenkel Golem', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 5, geometry: 1 }, basePower: 5, baseToughness: 5, flavor: 'Axiom of Choice. Choose to lose.' },

  // ======== HOLOGRAPHIC FINAL ========
  { id: 'c2_35', name: 'Holographic Duality Swapper', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, flavor: 'Two theories. Same physics. Same loss.' },
  { id: 'c2_36', name: 'Entanglement Entropy Calculator', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 3, flavor: 'EE = area/4G. Your win = 0.' },
  { id: 'c2_37', name: 'Ryu-Takayanagi Surface', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2, relativity: 1 }, basePower: 2, baseToughness: 4, flavor: 'Minimal surface. Maximum entropy. Zero wins.' },
  { id: 'c2_38', name: 'AdS Bubble Nucleator', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 3 }, basePower: 3, baseToughness: 2, flavor: 'Bubbles in AdS. Your hopes pop.' },
  { id: 'c2_39', name: 'Holographic Entropy Bounder', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 2, baseToughness: 4, ability: { type: 'encode', desc: '⊞ Encoded: opponent can\'t draw extra cards.' }, flavor: 'Bekenstein bound. Your bound: loss.' },
  { id: 'c2_40', name: 'Brane Inflation Trigger', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 1, baseToughness: 3, flavor: 'Branes move. Universes form. You lose.' },

  // ======== FOAM FINAL ========
  { id: 'c3_31', name: 'Foam Topology Fluctuator', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'fluctuation', desc: '✦ Roll d6: change target creature type.' }, flavor: 'Topology changes. Your strategy changes to loss.' },
  { id: 'c3_32', name: 'Spacetime Wormhole Digger', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2, any: 1 }, basePower: 2, baseToughness: 3, ability: { type: 'fluctuation', desc: '✦ Tunnel: can\'t be blocked 50%.' }, flavor: 'Wormholes. Shortcuts. Shortcut to loss.' },
  { id: 'c3_33', name: 'Quantum Bubble Nucleator', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'fluctuation', desc: '✦ On death: 50% create 1/1 token.' }, flavor: 'Bubbles create bubbles. Your frustration creates more frustration.' },
  { id: 'c3_34', name: 'Planckian Uncertainty Blurrer', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 3, flavor: 'Blurred at Planck scale. Your vision blurs from tears.' },
  { id: 'c3_35', name: 'Spacetime Foam Weaver', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3, quantum: 1 }, basePower: 3, baseToughness: 4, flavor: 'Weaves foam. Your patience unweaves.' },

  // ======== EMERGENT FINAL ========
  { id: 'c4_27', name: 'Emergent Gravity Theorist', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 3, ability: { type: 'emerge', desc: '◆ Gravity emerges: tap target Anomaly.' }, flavor: 'Gravity isn\'t fundamental. Your loss is.' },
  { id: 'c4_28', name: 'Consciousness Emerger', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'emerge', desc: '◆ Awareness: draw a card if 4+ Anomalies.' }, flavor: 'Awareness emerges. Awareness of loss emerges first.' },
  { id: 'c4_29', name: 'Collective Intelligence Swarm', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 2, ability: { type: 'emerge', desc: '◆ Power = number of Emergent Anomalies.' }, flavor: 'Collective. Intelligent. Collectively losing.' },
  { id: 'c4_30', name: 'Dissipative Structure Keeper', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 2, baseToughness: 5, flavor: 'Order from chaos. Loss from order.' },
  { id: 'c4_31', name: 'Life\'s Origin Theorist', cascade: CASCADE.EMERGENT, type: CARD_TYPES.THEOREM, field: 'quantum', cost: { quantum: 2 }, effect: { type: 'heal', value: 3 }, flavor: 'Life emerges. Your coherence barely holds.' },

  // ======== PRUNE FINAL ========
  { id: 'c5_22', name: 'Quantum Bayesian Cutter', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 1 }, basePower: 1, baseToughness: 1, ability: { type: 'prune', desc: '✂ Update beliefs: exile top card.' }, flavor: 'Bayesian update. Your belief in winning updates to 0.' },
  { id: 'c5_23', name: 'Pilot Wave Navigator', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'prune', desc: '✂ Guide: target Anomaly attacks each turn.' }, flavor: 'Pilot wave. Your wave of loss is deterministic.' },
  { id: 'c5_24', name: 'Transactional Interpreter', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 1, baseToughness: 4, flavor: 'Offer and confirmation. Your offer to win: declined.' },
  { id: 'c5_25', name: 'Many Minds Decayer', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 3 }, basePower: 3, baseToughness: 3, flavor: 'Many minds. All think you lose.' },
  { id: 'c5_26', name: 'Quantum Trajectory Cutter', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2, any: 1 }, basePower: 2, baseToughness: 3, ability: { type: 'prune', desc: '✂ Cut trajectory: draw a card, exile a card.' }, flavor: 'Trajectories cut. Your win trajectory was cut long ago.' },

  // ======== ENTROPY FINAL ========
  { id: 'c6_25', name: 'Entropic Gravity Theorist', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'entropy', desc: 'Δ Entropic force: push Anomaly back to hand.' }, flavor: 'Gravity as entropy. Your gravity pulls you to loss.' },
  { id: 'c6_26', name: 'Entropy of Mixing', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 1 }, basePower: 1, baseToughness: 2, flavor: 'Mix entropy. Your emotions mix into despair.' },
  { id: 'c6_27', name: 'Statistical Mechanics Demon', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 3, flavor: 'Phase space volume. Your win volume: zero.' },
  { id: 'c6_28', name: 'Partition Function Calculator', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Z = sum(e^-βE). Your Z = 0.' },

  // ======== INFLATION FINAL ========
  { id: 'c7_24', name: 'Eternal Inflation Tracker', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2, planck: 1 }, basePower: 2, baseToughness: 3, ability: { type: 'bubble', desc: '○ Track: bubbles you control have vigilance.' }, flavor: 'Tracks inflation. Your bank account deflates.' },
  { id: 'c7_25', name: 'Primordial Fluctuation Mapper', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 2, flavor: 'Maps fluctuations. Maps your face to loss.' },
  { id: 'c7_26', name: 'Reheating Temperature Achiever', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 3, baseToughness: 3, flavor: 'Reheats the universe. Reheats your frustration.' },
  { id: 'c7_27', name: 'Inflation End-Game Theorist', cascade: CASCADE.INFLATION, type: CARD_TYPES.THEOREM, field: 'planck', cost: { planck: 3 }, effect: { type: 'damage', value: 4, target: 'opponent' }, flavor: 'Inflation ends. Your losing streak continues.' },

  // ======== NEWTON FINAL ========
  { id: 'c8_28', name: 'Center of Mass Calculator', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 1 }, basePower: 1, baseToughness: 2, flavor: 'Center of mass. Center of your loss.' },
  { id: 'c8_29', name: 'Moment of Inertia Spinner', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 1, baseToughness: 3, flavor: 'I = mr^2. Your I = infinite loss.' },
  { id: 'c8_30', name: 'Spring Constant Enforcer', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 1 }, basePower: 1, baseToughness: 1, flavor: 'F = -kx. Your force = losing.' },
  { id: 'c8_31', name: 'Drag Coefficient Elemental', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 4, flavor: 'Air resistance. Your resistance to losing is low.' },
  { id: 'c8_32', name: 'Buoyancy Force Golem', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 1, baseToughness: 4, flavor: 'Floats. Your chances sink.' },
  { id: 'c8_33', name: 'Tension Force Anomaly', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 1 }, basePower: 1, baseToughness: 2, flavor: 'Pulls equally. Your loss is constant.' },

  // ======== WAVE FINAL ========
  { id: 'c9_28', name: 'Brewster Angle Reflector', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 1, baseToughness: 3, flavor: 'Polarized reflection. Your emotions are unpolarized.' },
  { id: 'c9_29', name: 'Total Internal Reflection', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 2, baseToughness: 3, flavor: 'All reflected. Nothing transmitted. Like your losses.' },
  { id: 'c9_30', name: 'Optical Path Length Minimizer', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 2, flavor: 'Fermat\'s principle. Least time. Most loss.' },
  { id: 'c9_31', name: 'Huygens Principle Bubbler', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 1 }, basePower: 1, baseToughness: 1, ability: { type: 'amplify', desc: 'Adjacent Anomalies get +1/+0.' }, flavor: 'Each point is a source. Each source is a problem.' },
  { id: 'c9_32', name: 'Wave Speed Anomaly', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 1 }, basePower: 1, baseToughness: 1, flavor: 'v = fλ. Your v = loss.' },

  // ======== NUCLEAR FINAL ========
  { id: 'c10_27', name: 'Nuclear Isomer Shifter', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 2, baseToughness: 2, flavor: 'Metastable state. Your emotional state: metastable toward loss.' },
  { id: 'c10_28', name: 'Cross Section Calculator', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 3, flavor: 'Interaction probability. Your win probability: negligible.' },
  { id: 'c10_29', name: 'Nuclear Binding Energy Unlocker', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 3, baseToughness: 2, flavor: 'E = mc^2. Your E = loss.' },
  { id: 'c10_30', name: 'Quark-Gluon Plasma Generator', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 4 }, basePower: 4, baseToughness: 3, flavor: 'Hottest matter. Coldest loss.' },

  // ======== COSMIC FINAL ========
  { id: 'c11_28', name: 'Olbers\' Paradox Solver', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 1, baseToughness: 2, flavor: 'Why is the sky dark? Because your win rate is dim.' },
  { id: 'c11_29', name: 'Fermi Paradox Theorist', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 2, flavor: 'Where is everybody? Losing, like you.' },
  { id: 'c11_30', name: 'Great Attractor Elemental', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 3 }, basePower: 3, baseToughness: 3, flavor: 'Pulls everything. Your win condition is pulled away.' },
  { id: 'c11_31', name: 'Cosmic Web Weaver', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2, geometry: 1 }, basePower: 2, baseToughness: 4, flavor: 'Web of galaxies. Web of loss.' },
  { id: 'c11_32', name: 'Dark Flow Drifter', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 3 }, basePower: 2, baseToughness: 3, flavor: 'Flows toward something. Your hope flows to zero.' },

  // ======== UNCERTAINTY FINAL ========
  { id: 'c12_27', name: 'Weak Measurement Advocate', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, flavor: 'Measures weakly. Disturbs little. Loses entirely.' },
  { id: 'c12_28', name: 'Quantum Trajectory Theorist', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 3, flavor: 'Trajectories. All lead to loss.' },
  { id: 'c12_29', name: 'Bohmian Mechanics Navigator', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, flavor: 'Pilot wave. Your pilot has no sense of direction.' },

  // ======== CHAOS FINAL ========
  { id: 'c13_27', name: 'Chaotic Dynamics Simulator', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 2, flavor: 'Simulates chaos. Your desktop is chaotic.' },
  { id: 'c13_28', name: 'Deterministic Chaos Theorist', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Determined. Chaotic. Losing.' },
  { id: 'c13_29', name: 'Chaos Control Parameter', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 3, flavor: 'Controls chaos. Your emotions are out of control.' },
  { id: 'c13_30', name: 'Chaotic Escape Velocity', cascade: CASCADE.CHAOS, type: CARD_TYPES.THEOREM, field: 'arithmetic', cost: { arithmetic: 2 }, effect: { type: 'damage', value: 3, target: 'any' }, flavor: 'Escapes chaos. Doesn\'t escape loss.' },

  // ======== COMPUTE FINAL ========
  { id: 'c14_27', name: 'Computational Irreducibility', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 3, flavor: 'Can\'t simplify. Can\'t win.' },
  { id: 'c14_28', name: 'Kolmogorov Complexity Measurer', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 2, flavor: 'Minimum description length. Your loss is simple to describe.' },
  { id: 'c14_29', name: 'Algorithmic Information Theorist', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Information content. Your win condition contains zero information.' },
  { id: 'c14_30', name: 'Computational Depth Diver', cascade: CASCADE.COMPUTE, type: CARD_TYPES.THEOREM, field: 'arithmetic', cost: { arithmetic: 2 }, effect: { type: 'damage', value: 4, target: 'any' }, flavor: 'Deep computation. Deep loss.' },

  // ======== BASE FINAL ========
  { id: 'bp8', name: 'Planck Time Flicker', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 1 }, basePower: 2, baseToughness: 1, ability: { type: 'haste', desc: 'Can attack immediately.' }, flavor: 'Shortest time. Instant regret.' },
  { id: 'bg8', name: 'Tesseract Projection', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 4 }, basePower: 4, baseToughness: 4, flavor: '4D shadow. 3D pain. 0D wins.' },
  { id: 'br7', name: 'Twin Paradox Traveler', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 1, baseToughness: 2, flavor: 'Travels near light speed. Ages slower. Loses faster.' },
  { id: 'br8', name: 'Relativistic Mass Increaser', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2, any: 1 }, basePower: 3, baseToughness: 3, flavor: 'Mass increases with speed. Your loss increases with time.' },
  { id: 'ba8', name: 'Modular Arithmetic Elemental', cascade: CASCADE.BASE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'math', mathAbility: 'life_power', desc: '+1/+0 per 5 Coherence.' }, flavor: 'Mod 7: your win = 0 mod everything.' },

  // ======== INFINITE TOP-OFF ========
  { id: 'c1_46', name: 'Infinite Series Summoner', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Divergent series. Your win diverges to zero.' },
  { id: 'c1_47', name: 'Cauchy Sequence Completer', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 3, flavor: 'Converges. To loss.' },
  { id: 'c1_48', name: 'Dedekind Cut Divisor', cascade: CASCADE.INFINITE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 4, flavor: 'Cuts the reals. Your hopes are cut.' },

  // ======== HOLOGRAPHIC TOP-OFF ========
  { id: 'c2_41', name: 'Holographic Universe Projector', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 2, ability: { type: 'encode', desc: '⊞ Encoded: +1/+0.' }, flavor: 'Projection. Your loss is projected.' },
  { id: 'c2_42', name: 'Boundary Conformal Theorist', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, flavor: 'Conformal invariance. Your loss is invariant.' },
  { id: 'c2_43', name: 'Holographic Entropy Coder', cascade: CASCADE.HOLOGRAPHIC, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 3, ability: { type: 'encode', desc: '⊞ Encoded: opponent pays +1 to target.' }, flavor: 'Codes entropy. Your loss is encoded.' },

  // ======== FOAM TOP-OFF ========
  { id: 'c3_36', name: 'Quantum Foam Resistor', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 1 }, basePower: 1, baseToughness: 2, flavor: 'Resists foam. Doesn\'t resist loss.' },
  { id: 'c3_37', name: 'Spacetime Bubble Popper', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 2, baseToughness: 2, flavor: 'Pops bubbles. Your hopes are bubbles.' },
  { id: 'c3_38', name: 'Quantum Foam Surfer', cascade: CASCADE.FOAM, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'haste', desc: 'Can attack immediately.' }, flavor: 'Surfs foam. Your morale sinks.' },

  // ======== EMERGENT TOP-OFF ========
  { id: 'c4_32', name: 'Emergent Complexity Elemental', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 2, baseToughness: 2, flavor: 'More is different. Different is loss.' },
  { id: 'c4_33', name: 'Phase Transition Trigger', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2, any: 1 }, basePower: 3, baseToughness: 3, flavor: 'Phase change. Your mood changes to despair.' },
  { id: 'c4_34', name: 'Self-Replicating Glitch', cascade: CASCADE.EMERGENT, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'emerge', desc: '◆ Self-replicate: create 1/1 token if 3+ Anomalies.' }, flavor: 'Replicates. Your problems multiply.' },

  // ======== PRUNE TOP-OFF ========
  { id: 'c5_27', name: 'Quantum Pruning Shear', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 1 }, basePower: 1, baseToughness: 1, ability: { type: 'prune', desc: '✂ Prune: exile target card in graveyard.' }, flavor: 'Snip. Gone. Like your win.' },
  { id: 'c5_28', name: 'Wave Function Pruner', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'prune', desc: '✂ Collapse: deal 2 damage to tapped Anomaly.' }, flavor: 'Collapses. Your game collapses too.' },
  { id: 'c5_29', name: 'Parallel Universe Culler', cascade: CASCADE.PRUNE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 3 }, basePower: 3, baseToughness: 3, flavor: 'Culls universes. You always end up in the losing one.' },

  // ======== ENTROPY TOP-OFF ========
  { id: 'c6_29', name: 'Entropic Tide Elemental', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 2, baseToughness: 2, ability: { type: 'entropy', desc: 'Δ Rising: +1 counter each turn. Deal damage = counters.' }, flavor: 'Tide rises. Your hope sinks.' },
  { id: 'c6_30', name: 'Thermal Noise Generator', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 1 }, basePower: 1, baseToughness: 1, flavor: 'kT/2. Your noise tolerance: zero.' },
  { id: 'c6_31', name: 'Entropic Information Eraser', cascade: CASCADE.ENTROPY, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 2, flavor: 'Landauer limit. Your hope is erased.' },

  // ======== INFLATION TOP-OFF ========
  { id: 'c7_28', name: 'Inflaton Field Oscillator', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 1, baseToughness: 3, ability: { type: 'bubble', desc: '○ Oscillate: bubbles get +1/+0 this turn.' }, flavor: 'Oscillates. Your mood oscillates to depression.' },
  { id: 'c7_29', name: 'Eternal Inflation Bubbler', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 1, ability: { type: 'bubble', desc: '○ Eternal: create 1/1 bubble each turn.' }, flavor: 'Creates bubbles eternally. Your suffering is eternal.' },
  { id: 'c7_30', name: 'Inflationary Cosmologist', cascade: CASCADE.INFLATION, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 2, baseToughness: 2, flavor: 'Studies inflation. Your deck deflates.' },

  // ======== NEWTON TOP-OFF ========
  { id: 'c8_34', name: 'Newtonian Gravity Well', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 1, baseToughness: 4, flavor: 'F = GmM/r^2. Your F = losing.' },
  { id: 'c8_35', name: 'Escape Velocity Golem', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 3 }, basePower: 4, baseToughness: 2, ability: { type: 'haste', desc: 'Can attack immediately.' }, flavor: 'Escapes gravity. Doesn\'t escape loss.' },
  { id: 'c8_36', name: 'Collision Detection Algorithm', cascade: CASCADE.NEWTON, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Detects collisions. Your win condition collides with reality.' },

  // ======== WAVE TOP-OFF ========
  { id: 'c9_33', name: 'Wave Equation Solver', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: '∂²u/∂t² = c²∂²u/∂x². Your loss is a wave.' },
  { id: 'c9_34', name: 'Frequency Domain Analyzer', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 3, flavor: 'Fourier domain. Your time domain: losing.' },
  { id: 'c9_35', name: 'Wave-Particle Duality Defender', cascade: CASCADE.WAVE, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 4, flavor: 'Both wave and particle. Both loss.' },

  // ======== NUCLEAR TOP-OFF ========
  { id: 'c10_31', name: 'Nuclear Winter Bringer', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 3 }, basePower: 2, baseToughness: 4, flavor: 'Cooling atmosphere. Your game goes cold.' },
  { id: 'c10_32', name: 'Atomic Clock Keeper', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 2 }, basePower: 1, baseToughness: 3, flavor: 'Precise time. Precisely losing.' },
  { id: 'c10_33', name: 'Particle Physics Standard Modeler', cascade: CASCADE.NUCLEAR, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 2, baseToughness: 2, flavor: 'Standard Model. Standard loss.' },

  // ======== COSMIC TOP-OFF ========
  { id: 'c11_33', name: 'Cosmic Inflation Remnant', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'planck', cost: { planck: 2 }, basePower: 2, baseToughness: 2, flavor: 'Leftover from inflation. Your hope is leftover.' },
  { id: 'c11_34', name: 'Galactic Tidal Disruptor', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'relativity', cost: { relativity: 3 }, basePower: 3, baseToughness: 3, flavor: 'Tears galaxies. Tears your strategy apart.' },
  { id: 'c11_35', name: 'Sloan Great Wall Sculptor', cascade: CASCADE.COSMIC, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 2, baseToughness: 3, flavor: 'Largest structure. Largest loss.' },

  // ======== UNCERTAINTY TOP-OFF ========
  { id: 'c12_30', name: 'Quantum State Tomographer', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 2 }, basePower: 1, baseToughness: 2, flavor: 'Reconstructs state. Your state: losing.' },
  { id: 'c12_31', name: 'Decoherence-Free Subspace', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'quantum', cost: { quantum: 3 }, basePower: 2, baseToughness: 4, flavor: 'Protected from decoherence. Not protected from loss.' },
  { id: 'c12_32', name: 'Quantum Fisher Information', cascade: CASCADE.UNCERTAINTY, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 3, flavor: 'Information geometry. Your win info: zero.' },

  // ======== CHAOS TOP-OFF ========
  { id: 'c13_31', name: 'Chaotic Scatterer', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'geometry', cost: { geometry: 2 }, basePower: 2, baseToughness: 2, flavor: 'Scatters trajectories. Your win scatters.' },
  { id: 'c13_32', name: 'Chaos Bound Elemental', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 3, flavor: 'Bounded chaos. Unbounded loss.' },
  { id: 'c13_33', name: 'Deterministic Chaos Weaver', cascade: CASCADE.CHAOS, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 3, flavor: 'Determined. Chaotic. Losing.' },

  // ======== COMPUTE TOP-OFF ========
  { id: 'c14_31', name: 'Recursive Function Theorist', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 2, baseToughness: 2, flavor: 'Recursive. Your loss is recursive.' },
  { id: 'c14_32', name: 'Primitive Recursive Anomaly', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 2 }, basePower: 1, baseToughness: 3, flavor: 'Primitive. Recursive. Primitive loss.' },
  { id: 'c14_33', name: 'General Recursive Function', cascade: CASCADE.COMPUTE, type: CARD_TYPES.ANOMALY, field: 'arithmetic', cost: { arithmetic: 3 }, basePower: 3, baseToughness: 3, flavor: 'General recursion. General loss.' },

  // ======== MYTHIC ========

  { id: 'mythic', name: 'Singularity Ignition', cascade: CASCADE.BASE, type: CARD_TYPES.THEOREM, field: 'quantum',
    cost: { quantum: 3, planck: 3, geometry: 3, relativity: 3, arithmetic: 3 },
    effect: { type: 'instant_win' },
    flavor: 'Reality folds like cheap origami. Congrats, you\'re the new heat death.' },
]

function createCardInstance(id) {
  const template = ALL_CARDS.find(c => c.id === id)
  if (!template) return null
  return {
    ...template,
    uid: Math.random().toString(36).slice(2, 9),
    tapped: false,
    damage: 0,
    blocking: null,
    blockedBy: [],
    encoded: false,
    summoningSick: true,
    powerBoost: 0,
    toughnessBoost: 0,
    counters: 0,
    get power() {
      if (this.type === CARD_TYPES.ANOMALY) return Math.max(0, this.basePower + this.powerBoost)
      return 0
    },
    get toughness() {
      if (this.type === CARD_TYPES.ANOMALY) return Math.max(0, this.baseToughness + this.toughnessBoost)
      return 0
    },
    get isAlive() { return this.toughness - this.damage > 0 }
  }
}

function createFieldCard(field) {
  return {
    uid: Math.random().toString(36).slice(2, 9),
    name: `${FIELD_NAMES[field] || field} Field`,
    type: CARD_TYPES.FIELD,
    field: field,
    tapped: false,
    flavor: `Tap: generate 1 ${field} energy.`
  }
}

function calculateCost(cost) {
  if (!cost) return 0
  let total = 0
  for (const f of FIELD_TYPES) total += cost[f] || 0
  total += cost.any || 0
  return total
}

function getTotalMana(player) {
  let total = 0
  for (const f of FIELD_TYPES) total += player.mana[f] || 0
  total += player.mana.any || 0
  return total
}

function canPayCost(player, cost) {
  if (!cost) return true
  for (const f of FIELD_TYPES) {
    if ((cost[f] || 0) > (player.mana[f] || 0)) return false
  }
  const coloredCost = FIELD_TYPES.reduce((s, f) => s + (cost[f] || 0), 0)
  const coloredMana = FIELD_TYPES.reduce((s, f) => s + (player.mana[f] || 0), 0)
  const remainingColored = coloredMana - coloredCost
  const totalFlex = remainingColored + (player.mana.any || 0)
  return totalFlex >= (cost.any || 0)
}

function payCost(player, cost) {
  if (!canPayCost(player, cost)) return false
  for (const f of FIELD_TYPES) player.mana[f] -= cost[f] || 0
  let anyLeft = cost.any || 0
  for (const f of FIELD_TYPES) {
    while (player.mana[f] > 0 && anyLeft > 0) { player.mana[f]--; anyLeft-- }
  }
  while (player.mana.any > 0 && anyLeft > 0) { player.mana.any--; anyLeft-- }
  return true
}

function getCostString(cost) {
  if (!cost) return ''
  const parts = []
  for (const f of FIELD_TYPES) {
    if (cost[f]) parts.push(`${cost[f]}${FIELD_NAMES[f]}`)
  }
  if (cost.any) parts.push(`${cost.any}C`)
  return parts.join(' ')
}

function getTotalCost(cost) {
  if (!cost) return 0
  return FIELD_TYPES.reduce((s, f) => s + (cost[f] || 0), 0) + (cost.any || 0)
}

function resolveBacklash(card, player, opponent, game) {
  if (!card.backlash) return
  const b = card.backlash
  const log = (msg) => game.addLog ? game.addLog(msg) : null

  switch (b.type) {
    case 'coherence_loss':
      player.coherence = Math.max(0, player.coherence - (b.value || 0))
      log(`${card.name} backlash: ${player.name} loses ${b.value} coherence.`)
      break
    case 'self_damage':
      player.coherence = Math.max(0, player.coherence - (b.value || 0))
      log(`${card.name} backlash: deals ${b.value} damage to ${player.name}.`)
      break
    case 'exile_half': {
      const targets = player.battlefield.filter(c => c.uid !== card.uid)
      const count = Math.floor(targets.length / 2)
      for (let i = 0; i < count && targets.length > 0; i++) {
        const idx = Math.floor(Math.random() * targets.length)
        const exiled = targets.splice(idx, 1)[0]
        player.battlefield = player.battlefield.filter(c => c.uid !== exiled.uid)
        player.exile = player.exile || []
        player.exile.push(exiled)
      }
      log(`${card.name} backlash: exiles ${count} of ${player.name}'s cards.`)
      break
    }
    case 'random_exile': {
      const pool = [...player.hand, ...player.battlefield.filter(c => c.uid !== card.uid)]
      if (pool.length > 0) {
        const target = pool[Math.floor(Math.random() * pool.length)]
        player.hand = player.hand.filter(c => c.uid !== target.uid)
        player.battlefield = player.battlefield.filter(c => c.uid !== target.uid)
        player.exile = player.exile || []
        player.exile.push(target)
        log(`${card.name} backlash: ${target.name} exiled at random.`)
      }
      break
    }
    case 'exile_self':
      player.battlefield = player.battlefield.filter(c => c.uid !== card.uid)
      player.exile = player.exile || []
      player.exile.push(card)
      log(`${card.name} backlash: exiled itself.`)
      break
    case 'opponent_draw':
      for (let i = 0; i < (b.value || 1); i++) {
        if (opponent.deck.length > 0) {
          const drawn = opponent.deck.pop()
          opponent.hand.push(drawn)
        }
      }
      log(`${card.name} backlash: opponent draws ${b.value || 1}.`)
      break
    case 'opponent_search':
      if (opponent.deck.length > 0) {
        const found = opponent.deck.splice(Math.floor(Math.random() * opponent.deck.length), 1)[0]
        opponent.hand.push(found)
        log(`${card.name} backlash: opponent searched their deck.`)
      }
      break
    case 'lose_next_turn':
      player.skipNextTurn = true
      log(`${card.name} backlash: ${player.name} skips next turn!`)
      break
    default:
      log(`${card.name} backlash: unknown type ${b.type}.`)
  }
}

export { FIELD_TYPES, FIELD_COLORS, FIELD_NAMES, CARD_TYPES, CASCADE, ALL_CARDS,
  createCardInstance, createFieldCard, calculateCost, getTotalMana,
  canPayCost, payCost, getCostString, getTotalCost, resolveBacklash }
