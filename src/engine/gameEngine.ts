import { GameState, PlayerState, CardInstance, CardData, ResourceType, Phase } from '@/types/game';
import { ALL_CARDS, getCardById } from '@/data/cards';
import { DeckDefinition } from '@/data/decks';

let instanceCounter = 0;
const makeInstanceId = () => `inst_${++instanceCounter}_${Math.random().toString(36).slice(2, 7)}`;

export function createCardInstance(cardId: string): CardInstance {
  const data = getCardById(cardId);
  if (!data) throw new Error(`Unknown card: ${cardId}`);
  return {
    instanceId: makeInstanceId(),
    cardId,
    data,
    tapped: false,
    summoningSick: false,
    counters: {},
    power: data.power,
    toughness: data.toughness,
  };
}

function buildDeck(def: DeckDefinition): CardInstance[] {
  const instances: CardInstance[] = [];
  for (const { cardId, count } of def.cardCounts) {
    for (let i = 0; i < count; i++) {
      instances.push(createCardInstance(cardId));
    }
  }
  return shuffle(instances);
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makePlayer(id: 0 | 1, name: string, deck: CardInstance[]): PlayerState {
  const hand = deck.slice(0, 5);
  const remaining = deck.slice(5);
  return {
    id,
    name,
    coherence: 20,
    maxCoherence: 20,
    hand,
    deck: remaining,
    graveyard: [],
    exile: [],
    battlefield: [],
    resources: { Arithmetic: 0, Geometry: 0, Quantum: 0, Planck: 0, Relativity: 0 },
    fieldsPlayedThisTurn: 0,
  };
}

export function initGame(deck0: DeckDefinition, deck1: DeckDefinition, p0Name: string, p1Name: string): GameState {
  instanceCounter = 0;
  return {
    turn: 1,
    activePlayer: 0,
    phase: 'untap',
    players: [
      makePlayer(0, p0Name, buildDeck(deck0)),
      makePlayer(1, p1Name, buildDeck(deck1)),
    ],
    log: [`Game started! ${p0Name} goes first.`],
  };
}

function computeResources(player: PlayerState): { [key in ResourceType]: number } {
  const res: { [key in ResourceType]: number } = { Arithmetic: 0, Geometry: 0, Quantum: 0, Planck: 0, Relativity: 0 };
  for (const card of player.battlefield) {
    if (card.data.type === 'Field' && !card.tapped && card.data.fieldType) {
      res[card.data.fieldType]++;
    }
  }
  return res;
}

function refreshResources(player: PlayerState): PlayerState {
  return {
    ...player,
    resources: computeResources(player),
  };
}

export function canAfford(player: PlayerState, cost: CardData['cost']): boolean {
  const resources = computeResources(player);
  let any = cost.Any ?? 0;
  for (const [type, amount] of Object.entries(cost)) {
    if (type === 'Any') continue;
    if ((resources[type as ResourceType] ?? 0) < (amount ?? 0)) return false;
    // remaining can count toward 'any'
  }
  // For simplicity, 'Any' can be covered by any resource total
  const totalAvailable = Object.values(resources).reduce((a, b) => a + b, 0);
  const totalSpecific = Object.entries(cost)
    .filter(([k]) => k !== 'Any')
    .reduce((a, [, v]) => a + (v ?? 0), 0);
  return totalAvailable >= totalSpecific + any;
}

function spendCost(player: PlayerState, cost: CardData['cost']): PlayerState {
  const battlefield = [...player.battlefield];
  const toCover: Record<ResourceType, number> = { Arithmetic: 0, Geometry: 0, Quantum: 0, Planck: 0, Relativity: 0 };
  let anyNeeded = cost.Any ?? 0;

  for (const [type, amount] of Object.entries(cost)) {
    if (type === 'Any') continue;
    toCover[type as ResourceType] = amount ?? 0;
  }

  // Tap fields to cover specific costs
  const updatedBattlefield = battlefield.map(card => {
    if (card.data.type !== 'Field' || card.tapped || !card.data.fieldType) return card;
    const ft = card.data.fieldType;
    if (toCover[ft] > 0) {
      toCover[ft]--;
      return { ...card, tapped: true };
    }
    if (anyNeeded > 0) {
      anyNeeded--;
      return { ...card, tapped: true };
    }
    return card;
  });

  return { ...player, battlefield: updatedBattlefield };
}

export function advancePhase(state: GameState): GameState {
  const phases: Phase[] = ['untap', 'draw', 'main1', 'combat_declare', 'combat_block', 'combat_damage', 'main2', 'end'];
  const idx = phases.indexOf(state.phase);
  if (idx === -1 || idx === phases.length - 1) return endTurn(state);
  return processPhase({ ...state, phase: phases[idx + 1] });
}

function processPhase(state: GameState): GameState {
  const ap = state.activePlayer;
  let s = { ...state };

  if (s.phase === 'untap') {
    // Untap all cards for active player
    const players = [...s.players] as typeof s.players;
    players[ap] = {
      ...players[ap],
      battlefield: players[ap].battlefield.map(c => ({ ...c, tapped: false, summoningSick: false })),
      fieldsPlayedThisTurn: 0,
    };
    s = { ...s, players };
    s = addLog(s, `--- Turn ${s.turn}: ${s.players[ap].name}'s Turn ---`);
    return s;
  }

  if (s.phase === 'draw') {
    s = drawCard(s, ap);
    s = refreshPlayerResources(s, ap);
    return s;
  }

  if (s.phase === 'combat_declare') {
    s = { ...s, combat: { attackers: [], blockerAssignments: {}, phase: 'declare_attackers' } };
    s = addLog(s, `${s.players[ap].name} declares attackers.`);
    return s;
  }

  if (s.phase === 'combat_block') {
    if (!s.combat || s.combat.attackers.length === 0) {
      s = addLog(s, 'No attackers. Skipping combat.');
      return { ...s, phase: 'main2', combat: undefined };
    }
    const opp = ap === 0 ? 1 : 0;
    s = { ...s, combat: { ...(s.combat!), phase: 'declare_blockers' } };
    s = addLog(s, `${s.players[opp].name} declares blockers.`);
    return s;
  }

  if (s.phase === 'combat_damage') {
    s = resolveCombatDamage(s);
    s = { ...s, combat: undefined, phase: 'main2' };
    return s;
  }

  if (s.phase === 'end') {
    // Check hand size limit (7)
    const players = [...s.players] as typeof s.players;
    while (players[ap].hand.length > 7) {
      const discarded = players[ap].hand[players[ap].hand.length - 1];
      players[ap] = {
        ...players[ap],
        hand: players[ap].hand.slice(0, -1),
        graveyard: [...players[ap].graveyard, discarded],
      };
      s = addLog(s, `${players[ap].name} discards ${discarded.data.name} (hand limit).`);
    }
    s = { ...s, players };
    return endTurn(s);
  }

  return s;
}

export function endTurn(state: GameState): GameState {
  const ap = state.activePlayer;
  const nextPlayer = ap === 0 ? 1 : 0;
  let s = state;

  // Mark newly played Anomalies as no longer summoning sick
  const players = [...s.players] as typeof s.players;
  players[ap] = {
    ...players[ap],
    battlefield: players[ap].battlefield.map(c => ({
      ...c,
      summoningSick: c.data.type === 'Anomaly' && c.summoningSick ? false : c.summoningSick,
    })),
  };
  s = { ...s, players };

  const newTurn = nextPlayer === 0 ? s.turn + 1 : s.turn;
  s = {
    ...s,
    turn: newTurn,
    activePlayer: nextPlayer,
    phase: 'untap',
    combat: undefined,
  };
  s = processPhase(s);
  return s;
}

function drawCard(state: GameState, playerId: 0 | 1): GameState {
  const players = [...state.players] as typeof state.players;
  const p = players[playerId];
  if (p.deck.length === 0) {
    // Mill out = lose
    return { ...state, winner: playerId === 0 ? 1 : 0, log: [...state.log, `${p.name} has no cards to draw and loses!`] };
  }
  const [drawn, ...rest] = p.deck;
  players[playerId] = { ...p, deck: rest, hand: [...p.hand, drawn] };
  return { ...state, players, log: [...state.log, `${p.name} draws a card.`] };
}

function refreshPlayerResources(state: GameState, playerId: 0 | 1): GameState {
  const players = [...state.players] as typeof state.players;
  players[playerId] = {
    ...players[playerId],
    resources: computeResources(players[playerId]),
  };
  return { ...state, players };
}

function addLog(state: GameState, message: string): GameState {
  return { ...state, log: [...state.log, message] };
}

// ===== PLAYER ACTIONS =====

export function playCard(state: GameState, instanceId: string): GameState {
  const ap = state.activePlayer;
  const player = state.players[ap];
  const cardInst = player.hand.find(c => c.instanceId === instanceId);
  if (!cardInst) return state;

  const { data } = cardInst;

  // Field: play 1 per turn for free
  if (data.type === 'Field') {
    if (player.fieldsPlayedThisTurn >= 1) {
      return addLog(state, 'You can only play one Field per turn.');
    }
    const players = [...state.players] as typeof state.players;
    players[ap] = {
      ...player,
      hand: player.hand.filter(c => c.instanceId !== instanceId),
      battlefield: [...player.battlefield, { ...cardInst, tapped: false }],
      fieldsPlayedThisTurn: player.fieldsPlayedThisTurn + 1,
    };
    let s = { ...state, players };
    s = refreshPlayerResources(s, ap);
    s = addLog(s, `${player.name} plays ${data.name}.`);
    return s;
  }

  // Other cards: check cost
  if (!canAfford(player, data.cost)) {
    return addLog(state, `Not enough resources to cast ${data.name}.`);
  }

  // Spend cost
  let players = [...state.players] as typeof state.players;
  players[ap] = spendCost(player, data.cost);

  let s = { ...state, players };
  s = refreshPlayerResources(s, ap);

  // Remove from hand
  const newHand = s.players[ap].hand.filter(c => c.instanceId !== instanceId);

  if (data.type === 'Anomaly' || data.type === 'LabTech') {
    // Goes to battlefield with summoning sickness
    const newBattlefield = [
      ...s.players[ap].battlefield,
      { ...cardInst, tapped: false, summoningSick: !data.keywords?.includes('Haste') },
    ];
    const newPlayers = [...s.players] as typeof s.players;
    newPlayers[ap] = { ...s.players[ap], hand: newHand, battlefield: newBattlefield };
    s = { ...s, players: newPlayers };
    s = addLog(s, `${player.name} casts ${data.name} (${data.power}/${data.toughness}).`);
    s = applyEnterEffect(s, cardInst, ap);
  } else if (data.type === 'Equation' || data.type === 'Theorem') {
    const newPlayers = [...s.players] as typeof s.players;
    if (data.type === 'Theorem') {
      // Stays on battlefield
      newPlayers[ap] = { ...s.players[ap], hand: newHand, battlefield: [...s.players[ap].battlefield, { ...cardInst, tapped: false }] };
    } else {
      // Goes to graveyard after resolve
      newPlayers[ap] = { ...s.players[ap], hand: newHand, graveyard: [...s.players[ap].graveyard, cardInst] };
    }
    s = { ...s, players: newPlayers };
    s = addLog(s, `${player.name} casts ${data.name}.`);
    s = applySpellEffect(s, cardInst, ap);
  }

  return checkWinConditions(s);
}

function applyEnterEffect(state: GameState, card: CardInstance, ap: 0 | 1): GameState {
  const opp = ap === 0 ? 1 : 0;
  const { effectId } = card.data;
  let s = state;

  if (effectId === 'enter_deal_1') {
    const players = [...s.players] as typeof s.players;
    players[opp] = { ...players[opp], coherence: players[opp].coherence - 1 };
    s = { ...s, players };
    s = addLog(s, `${card.data.name} deals 1 damage to ${s.players[opp].name}!`);
  }

  return s;
}

function applySpellEffect(state: GameState, card: CardInstance, ap: 0 | 1): GameState {
  const opp = ap === 0 ? 1 : 0;
  const { effectId } = card.data;
  let s = state;

  if (effectId === 'decohere_damage') {
    // Deal 3 damage to opponent's biggest Anomaly
    const oppAnomalies = s.players[opp].battlefield.filter(c => c.data.type === 'Anomaly');
    if (oppAnomalies.length > 0) {
      const target = [...oppAnomalies].sort((a, b) => (b.toughness ?? 0) - (a.toughness ?? 0))[0];
      s = dealDamageToAnomaly(s, target.instanceId, opp, 3);
      s = addLog(s, `${card.data.name} deals 3 damage to ${target.data.name}!`);
    } else {
      const players = [...s.players] as typeof s.players;
      players[opp] = { ...players[opp], coherence: players[opp].coherence - 3 };
      s = { ...s, players };
      s = addLog(s, `${card.data.name} deals 3 damage to ${s.players[opp].name}!`);
    }
  }

  if (effectId === 'planck_burst') {
    const players = [...s.players] as typeof s.players;
    players[opp] = { ...players[opp], coherence: players[opp].coherence - 2 };
    players[ap] = { ...players[ap], coherence: players[ap].coherence - 1 };
    s = { ...s, players };
    s = addLog(s, `Planck-Scale Burst deals 2 to ${s.players[opp].name} and 1 backlash to ${s.players[ap].name}!`);
  }

  if (effectId === 'wave_exile') {
    // Exile opponent's weakest Anomaly (power <= 3)
    const targets = s.players[opp].battlefield.filter(c => c.data.type === 'Anomaly' && (c.power ?? 0) <= 3);
    if (targets.length > 0) {
      const target = targets[0];
      const players = [...s.players] as typeof s.players;
      players[opp] = {
        ...players[opp],
        battlefield: players[opp].battlefield.filter(c => c.instanceId !== target.instanceId),
        exile: [...players[opp].exile, target],
      };
      s = { ...s, players };
      s = addLog(s, `Wavefunction Collapse exiles ${target.data.name}!`);
    } else {
      s = addLog(s, 'No valid targets for Wavefunction Collapse.');
    }
  }

  if (effectId === 'proof_counter') {
    // Draw 1 card
    s = drawCard(s, ap);
    s = addLog(s, `${s.players[ap].name} draws a card from Proof by Contradiction.`);
  }

  if (effectId === 'fractal_tokens') {
    const token1 = createCardInstance('field_geometry'); // Re-use a card as base, override
    const token2 = createCardInstance('field_geometry');
    const geometryToken: CardInstance = {
      ...token1,
      data: { ...token1.data, name: 'Fractal Token', type: 'Anomaly', power: 1, toughness: 1, primaryField: 'Geometry', ability: 'Defender', keywords: ['Defender'], setName: 'Token' },
      power: 1,
      toughness: 1,
    };
    const geometryToken2 = { ...geometryToken, instanceId: makeInstanceId() };
    const players = [...s.players] as typeof s.players;
    players[ap] = {
      ...players[ap],
      battlefield: [...players[ap].battlefield, geometryToken, geometryToken2],
    };
    s = { ...s, players };
    s = addLog(s, `Fractal Growth creates two 1/1 Defender tokens!`);
  }

  if (effectId === 'singularity_destroy') {
    const targets = s.players[opp].battlefield.filter(c => c.data.type === 'Anomaly');
    if (targets.length > 0) {
      const target = targets.sort((a, b) => (b.power ?? 0) - (a.power ?? 0))[0];
      const dmg = target.power ?? 0;
      const players = [...s.players] as typeof s.players;
      players[opp] = {
        ...players[opp],
        battlefield: players[opp].battlefield.filter(c => c.instanceId !== target.instanceId),
        graveyard: [...players[opp].graveyard, target],
        coherence: players[opp].coherence - dmg,
      };
      s = { ...s, players };
      s = addLog(s, `Singularity Ignition destroys ${target.data.name} and deals ${dmg} damage! d² = 0`);
    }
  }

  if (effectId === 'axiom_draw') {
    s = drawCard(s, ap);
    s = drawCard(s, ap);
    s = drawCard(s, ap);
    // Backlash: discard 2 at random
    if (s.players[ap].hand.length >= 2) {
      const players = [...s.players] as typeof s.players;
      const shuffled = shuffle(players[ap].hand);
      const discard1 = shuffled[0];
      const discard2 = shuffled[1];
      players[ap] = {
        ...players[ap],
        hand: players[ap].hand.filter(c => c.instanceId !== discard1.instanceId && c.instanceId !== discard2.instanceId),
        graveyard: [...players[ap].graveyard, discard1, discard2],
      };
      s = { ...s, players };
      s = addLog(s, `Axiom Breakdown: drawn 3 cards, discarded ${discard1.data.name} and ${discard2.data.name} (Backlash!).`);
    }
  }

  if (effectId === 'foam_harvest') {
    s = addLog(s, `Quantum Foam Harvest adds 2 Quantum resources this turn.`);
    // Bonus resources - add directly (simplified)
    const players = [...s.players] as typeof s.players;
    players[ap] = { ...players[ap], resources: { ...players[ap].resources, Quantum: players[ap].resources.Quantum + 2 } };
    s = { ...s, players };
  }

  if (effectId === 'entropy_spike') {
    s = addLog(s, `Entropy Spike deals 2 damage to all Anomalies!`);
    const newPlayers = [...s.players] as typeof s.players;
    for (let pid = 0 as 0 | 1; pid <= 1; pid++) {
      const surviving: CardInstance[] = [];
      const dying: CardInstance[] = [];
      for (const c of newPlayers[pid].battlefield) {
        if (c.data.type !== 'Anomaly') { surviving.push(c); continue; }
        const newT = (c.toughness ?? 0) - 2;
        if (newT <= 0) dying.push(c);
        else surviving.push({ ...c, toughness: newT });
      }
      newPlayers[pid] = {
        ...newPlayers[pid],
        battlefield: surviving,
        graveyard: [...newPlayers[pid].graveyard, ...dying],
      };
    }
    s = { ...s, players: newPlayers };
  }

  if (effectId === 'infinite_return') {
    const targets = s.players[opp].battlefield.filter(c => c.data.type === 'Anomaly');
    if (targets.length > 0) {
      const target = targets[0];
      const players = [...s.players] as typeof s.players;
      players[opp] = {
        ...players[opp],
        battlefield: players[opp].battlefield.filter(c => c.instanceId !== target.instanceId),
        hand: [...players[opp].hand, { ...target, tapped: false, summoningSick: true }],
      };
      s = { ...s, players };
      s = addLog(s, `Infinite Loop returns ${target.data.name} to ${s.players[opp].name}'s hand!`);
    }
  }

  if (effectId === 'time_dilation') {
    const targets = s.players[opp].battlefield.filter(c => c.data.type === 'Anomaly');
    if (targets.length > 0) {
      const target = targets[0];
      const players = [...s.players] as typeof s.players;
      players[opp] = {
        ...players[opp],
        battlefield: players[opp].battlefield.map(c =>
          c.instanceId === target.instanceId ? { ...c, summoningSick: true, counters: { ...c.counters, dilated: 1 } } : c
        ),
      };
      s = { ...s, players };
      s = addLog(s, `Relativistic Time Dilation freezes ${target.data.name}!`);
    }
  }

  if (effectId === 'boundary_proj') {
    const anomalies = s.players[ap].battlefield.filter(c => c.data.type === 'Anomaly');
    if (anomalies.length >= 4) {
      const totalPower = anomalies.reduce((sum, c) => sum + (c.power ?? 0), 0);
      const players = [...s.players] as typeof s.players;
      players[opp] = { ...players[opp], coherence: players[opp].coherence - totalPower };
      s = { ...s, players };
      s = addLog(s, `Boundary Projection deals ${totalPower} damage to ${s.players[opp].name}!`);
    } else {
      s = addLog(s, `Boundary Projection needs 4+ Anomalies (you have ${anomalies.length}).`);
    }
  }

  return s;
}

function dealDamageToAnomaly(state: GameState, instanceId: string, ownerId: 0 | 1, damage: number): GameState {
  const players = [...state.players] as typeof state.players;
  const target = players[ownerId].battlefield.find(c => c.instanceId === instanceId);
  if (!target) return state;

  const newT = (target.toughness ?? 0) - damage;
  if (newT <= 0) {
    players[ownerId] = {
      ...players[ownerId],
      battlefield: players[ownerId].battlefield.filter(c => c.instanceId !== instanceId),
      graveyard: [...players[ownerId].graveyard, target],
    };
  } else {
    players[ownerId] = {
      ...players[ownerId],
      battlefield: players[ownerId].battlefield.map(c =>
        c.instanceId === instanceId ? { ...c, toughness: newT } : c
      ),
    };
  }
  return { ...state, players };
}

// ===== COMBAT =====

export function toggleAttacker(state: GameState, instanceId: string): GameState {
  if (state.phase !== 'combat_declare') return state;
  if (!state.combat) return state;

  const ap = state.activePlayer;
  const card = state.players[ap].battlefield.find(c => c.instanceId === instanceId);
  if (!card || card.data.type !== 'Anomaly' || card.summoningSick || card.tapped) return state;

  const attackers = state.combat.attackers.includes(instanceId)
    ? state.combat.attackers.filter(id => id !== instanceId)
    : [...state.combat.attackers, instanceId];

  return { ...state, combat: { ...state.combat, attackers } };
}

export function toggleBlocker(state: GameState, blockerInstanceId: string, attackerInstanceId: string): GameState {
  if (state.phase !== 'combat_block') return state;
  if (!state.combat) return state;

  const opp = state.activePlayer === 0 ? 1 : 0;
  const card = state.players[opp].battlefield.find(c => c.instanceId === blockerInstanceId);
  if (!card || card.data.type !== 'Anomaly' || card.tapped) return state;

  const blockerAssignments = { ...state.combat.blockerAssignments };
  if (blockerAssignments[attackerInstanceId] === blockerInstanceId) {
    delete blockerAssignments[attackerInstanceId];
  } else {
    blockerAssignments[attackerInstanceId] = blockerInstanceId;
  }

  return { ...state, combat: { ...state.combat, blockerAssignments } };
}

function resolveCombatDamage(state: GameState): GameState {
  if (!state.combat || state.combat.attackers.length === 0) return state;

  const ap = state.activePlayer;
  const opp = ap === 0 ? 1 : 0;
  let s = state;

  for (const attackerId of state.combat.attackers) {
    const attacker = s.players[ap].battlefield.find(c => c.instanceId === attackerId);
    if (!attacker) continue;

    const blockerId = state.combat.blockerAssignments[attackerId];
    if (blockerId) {
      const blocker = s.players[opp].battlefield.find(c => c.instanceId === blockerId);
      if (blocker) {
        // Mutual damage
        s = dealDamageToAnomaly(s, attackerId, ap, blocker.power ?? 0);
        s = dealDamageToAnomaly(s, blockerId, opp, attacker.power ?? 0);
        s = addLog(s, `${attacker.data.name} (${attacker.power}/${attacker.toughness}) battles ${blocker.data.name} (${blocker.power}/${blocker.toughness})!`);
      }
    } else {
      // Hits opponent directly
      const dmg = (attacker.power ?? 0) + (attacker.data.effectId === 'pythagorean_bonus' ? 1 : 0);
      const players = [...s.players] as typeof s.players;
      players[opp] = { ...players[opp], coherence: players[opp].coherence - dmg };
      s = { ...s, players };
      s = addLog(s, `${attacker.data.name} deals ${dmg} damage to ${s.players[opp].name}!`);
    }

    // Tap the attacker
    const players = [...s.players] as typeof s.players;
    players[ap] = {
      ...players[ap],
      battlefield: players[ap].battlefield.map(c =>
        c.instanceId === attackerId ? { ...c, tapped: true } : c
      ),
    };
    s = { ...s, players };
  }

  return s;
}

function checkWinConditions(state: GameState): GameState {
  for (const player of state.players) {
    if (player.coherence <= 0) {
      const winner = player.id === 0 ? 1 : 0;
      return {
        ...state,
        winner,
        log: [...state.log, `${state.players[winner].name} wins! ${player.name}'s Coherence reached 0!`],
      };
    }
  }
  return state;
}

export const PHASE_LABELS: Record<Phase, string> = {
  untap: 'Untap',
  draw: 'Draw',
  main1: 'Main Phase 1',
  combat_declare: 'Combat - Declare Attackers',
  combat_block: 'Combat - Declare Blockers',
  combat_damage: 'Combat - Damage',
  main2: 'Main Phase 2',
  end: 'End Step',
};

export function isMainPhase(phase: Phase): boolean {
  return phase === 'main1' || phase === 'main2';
}
