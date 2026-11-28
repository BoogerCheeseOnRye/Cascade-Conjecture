export type Field = 'Quantum' | 'Planck' | 'Geometry' | 'Relativity' | 'Arithmetic'

export type CardType = 'Field' | 'Anomaly' | 'LabTech' | 'Equation' | 'Theorem'

export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Mythic'

export type Keyword = 'Haste' | 'Defender' | 'Phase' | 'Vigilance' | 'Sharp'

export type Pick = 'strongest' | 'weakest' | 'random' | 'source' | 'all' | 'front' | 'back'

export interface Cost {
  Quantum?: number
  Planck?: number
  Geometry?: number
  Relativity?: number
  Arithmetic?: number
  Any?: number
}

/** Every visualization key the art renderer knows how to draw. */
export type VizKey =
  | 'uncertainty' | 'entangle' | 'schrodinger' | 'tunneling' | 'godel' | 'turing'
  | 'boltzmann' | 'decoherence' | 'manyworlds' | 'calabiyau' | 'twistor' | 'ads'
  | 'heatdeath' | 'singularity' | 'maxwell' | 'zero' | 'inflation' | 'bekenstein'
  | 'pythagoras' | 'fractal' | 'mobius' | 'cantor' | 'banach'
  | 'spin' | 'causal' | 'hilbert' | 'zeno' | 'russell' | 'ackermann' | 'busybeaver'
  | 'prime' | 'lightcone' | 'time' | 'supertask' | 'golden' | 'entropy' | 'hologram'
  | 'choice' | 'axiom' | 'foam' | 'planck' | 'hawking' | 'symmetry' | 'brane' | 'd2'
  | 'secondlaw' | 'euler' | 'gauss' | 'tiling' | 'lorentz' | 'twins' | 'lensing'
  | 'scribble' | 'blur' | 'bubble' | 'harvest' | 'echo' | 'growth' | 'breakbar' | 'forger'
  | 'collapse' | 'distiller' | 'warp' | 'eigenstate' | 'shears' | 'projector' | 'ignition'
  | 'siphon' | 'loop' | 'dilation' | 'sink' | 'boundary' | 'contradiction'
  | `gen:${string}`

export interface MathNote {
  viz: VizKey
  formula: string
  note: string
}

export type Effect =
  | { kind: 'damagePlayer'; amount: number; who?: 'opponent' | 'self' }
  | { kind: 'damageAnomaly'; amount: number; pick: Pick; side?: 'opponent' | 'self' }
  | { kind: 'damageAll'; amount: number; side: 'opponent' | 'self' | 'both' }
  | { kind: 'heal'; amount: number }
  | { kind: 'draw'; n: number; opponent?: boolean }
  | { kind: 'token'; n: number; power: number; toughness: number; name: string }
  | { kind: 'buff'; power: number; toughness: number; pick: Pick; side?: 'self' | 'opponent' }
  | { kind: 'destroy'; pick: Pick; side?: 'opponent' | 'self'; maxPower?: number }
  | { kind: 'bounce'; pick: Pick; side?: 'opponent' }
  | { kind: 'freeze'; pick: Pick; side?: 'opponent' | 'self' }
  | { kind: 'ignite'; pick: Pick }
  | { kind: 'boundary'; amount: number; need: number }
  | { kind: 'untapFields'; n: number }
  | { kind: 'sacrificeSelf' }
  | { kind: 'copySelf' }
  | { kind: 'buffSelf'; power: number; toughness: number }

export interface Aura {
  power: number
  toughness: number
  scope: 'yourAnomalies' | 'yourQuantum' | 'enemyAnomalies'
}

export interface CardDef {
  id: string
  name: string
  type: CardType
  field: Field
  cost: Cost
  power?: number
  toughness?: number
  keywords?: Keyword[]
  text: string
  flavor: string
  rarity: Rarity
  cascade: string
  math: MathNote
  onPlay?: Effect[]
  onDeath?: Effect[]
  upkeep?: Effect[]
  tapAbility?: Effect[]
  /** Encode: tap this Anomaly during your turn to bank a Proof counter. */
  encode?: boolean
  /** Decode: spend this many Proof counters from your Anomalies for an effect. */
  decode?: { cost: number; effect: Effect[] }
  entropy?: { at: number; effect: Effect[] }
  infinite?: { effect: Effect[]; backlash?: Effect[] }
  backlash?: Effect[]
  aura?: Aura
  token?: boolean
  /** Supersymmetry Break: pairs with any other card of this field from the same set. */
  partnerField?: Field
  /** Brane Worlds: absorbs damage that would otherwise hit your Coherence. */
  brane?: boolean
  /** Loop Quantum Gravity: banks this much Area when it arrives. */
  area?: number
  /** Loop Quantum Gravity: requires and spends this much Area to play. */
  areaCost?: number
  /** String Landscape: the card branches, and its controller picks one mode on arrival. */
  modes?: { label: string; effects: Effect[] }[]
  /** Causal Sets: an event needs a causal past — this many earlier plays this turn first. */
  order?: number
  /** Causal Sets: arrives with +1/+1 per earlier play this turn, up to this much. */
  chain?: number
  /** Asymptotic Safety: raises your Scale by this much on arrival (max 4). */
  climb?: number
  /** Asymptotic Safety: +1/+1 for every rung of your Scale. */
  scaled?: boolean
  /** Twistor Theory: +1/+1 per distinct non-Field colour you control, up to this much. */
  span?: number
  /** Twistor Theory: draws a line to a card of this field on arrival; both grow. */
  line?: Field
  /** Modal HoTT: +1/+1 per other Anomaly you control with the same total cost, capped. */
  equal?: number
  /** Spin Foam: +1/+1 per distinct non-Field card type you control, capped. */
  vertex?: number
  /** Spin Foam: taps this many untapped Lab Techs/Theorems you control to arrive. */
  faceCost?: number
  /** Foam Fluctuations: arrives with this many fluctuation counters, +1/+1 each, decaying. */
  fluct?: number
  /** Foam Fluctuations: while you control this, your cards keep their fluctuation counters. */
  steady?: boolean
  /** Emergent Life: +1/+1 per adjacent non-Field permanent at your upkeep, capped. */
  grow?: number
  /** Supersymmetry Restoration: this arrival adds Break counters instead of removing them. */
  breakCost?: number
  /** Supersymmetry Restoration: removes up to this much Break; an Anomaly gains +1/+1 per Break removed. */
  repair?: number
  /** Landscape Decay: a front that walks the enemy line, dealing this much each upkeep. */
  decay?: number
  /** Landscape Decay: this arrival opens branches, adding Vacua. */
  vacuaGain?: number
  /** Tensor Networks: absorbs the card played before it for its body plus this much. */
  contract?: number
  /** Error Correction: this arrival adds this many Syndrome counters to you. */
  syndrome?: number
  /** Error Correction: this arrival removes up to this much Syndrome, and cantrips if it did. */
  stabilize?: number
  /** Renormalization: +n/+n per non-Field permanent you are behind, capped at +2n/+2n. */
  zoom?: number
  /** Renormalization: +n/+n at your upkeep while you are behind on non-Field permanents. */
  flow?: number
  /** Cartan Geometry: this arrival rotates the frame and untaps n of your Fields. */
  holonomy?: number
  /** Modal Type Theory: a proposition is inhabited — spend n Term tokens to arrive proved. */
  prove?: number
  /** Causal Dynamics: this arrival strikes the nearest enemy Anomaly, inside the light cone. */
  cone?: number
  /** Causal Dynamics: this arrival strikes the furthest enemy Anomaly — a cone breach. */
  breach?: number
  /** Quantum Darwinism: arrives with this many Record counters; each one absorbs a lethal hit. */
  redundant?: number
  /** Black Hole Information: Information counters, paid out as Coherence on death. */
  info?: number
  /**
   * Cosmic Strings: Tension climbs by one on each of your upkeeps. When it reaches
   * `at` the string snaps, applies its effect, and the counters reset to zero —
   * a countdown you can read off the board and race.
   */
  tension?: { at: number; effect: Effect[] }
}

export interface CardInstance {
  uid: string
  def: CardDef
  owner: 0 | 1
  tapped: boolean
  sick: boolean
  damage: number
  buffPower: number
  buffToughness: number
  counters: number
  /** Foam Fluctuations: remaining borrowed energy; the card fades at zero. */
  fluct: number
  /** Landscape Decay: how far down the enemy line this card's front has walked. */
  wave: number
  /** Landscape Decay: Vacua this front has eaten, each worth +1 damage for good. */
  amp: number
  /** Tensor Networks: how many cards this one has contracted into itself. */
  bonds: number
  /** Encode/Decode currency, separate from Entropy counters. */
  proof: number
  frozen: boolean
}

export interface PlayerState {
  id: 0 | 1
  name: string
  coherence: number
  maxCoherence: number
  hand: CardInstance[]
  deck: CardInstance[]
  graveyard: CardInstance[]
  battlefield: CardInstance[]
  infinite: number
  /** Unpartnered arrivals. At BREAK_LIMIT the player loses Coherence at upkeep. */
  break: number
  /** Branches taken. At VACUA_LIMIT the landscape collapses at upkeep. */
  vacua: number
  /** Error Correction: measured errors. At 3 the code corrects; at 5 it cascades. */
  syndromes: number
  /** Brane Worlds: the brane has already taken this turn's blow. */
  braneSpent?: boolean
  /** Loop Quantum Gravity: banked Area, spent by heavy cards. */
  area: number
  /** Causal Sets: non-Field cards played this turn — the causal past. */
  plays: number
  /** Asymptotic Safety: rungs of the scale tower. Unstable at the top. */
  scale: number
  /** Card ids that have triggered Infinite, in order — the Ascension ladder. */
  infiniteLog: string[]
  /** One redraw of the opening hand is available on turn one. */
  mulliganed: boolean
  fieldsPlayed: number
}

export type Phase = 'main' | 'combat' | 'ended'

export type WinType = 'coherence' | 'ascension' | 'deck'

export interface LogEntry {
  id: number
  text: string
  tone?: 'you' | 'them' | 'system' | 'kill' | 'big'
}

export interface PendingMode {
  player: 0 | 1
  uid: string
  cardName: string
  modes: string[]
}

export interface GameState {
  turn: number
  active: 0 | 1
  phase: Phase
  players: [PlayerState, PlayerState]
  attackers: string[]
  attacked: boolean
  winner?: 0 | 1
  winType?: WinType
  /** Seed cursor for deterministic shuffles and random-target effects (replays). */
  rng: number
  log: LogEntry[]
  hotseat: boolean
  /** A branching card whose controller has not chosen a mode yet. */
  pendingMode?: PendingMode
}

export type Zone = 'player' | 'opponent' | 'playerBoard' | 'opponentBoard'

export type FxKind =
  | 'damage' | 'backlash' | 'heal' | 'draw' | 'play' | 'death'
  | 'infinite' | 'ascend' | 'win' | 'lose' | 'block' | 'buff' | 'freeze'

export interface FxEvent {
  id: number
  kind: FxKind
  amount?: number
  zone: Zone
  big?: boolean
  text?: string
  cardName?: string
}

export interface Action {
  type:
    | 'playCard'
    | 'activate'
    | 'encode'
    | 'decode'
    | 'mulligan'
    | 'attack'
    | 'cancelAttack'
    | 'confirmAttackers'
    | 'clearAttackers'
    | 'chooseMode'
    | 'endTurn'
    | 'aiStep'
  uid?: string
  uids?: string[]
  /** Which branch was chosen for a branching card. */
  mode?: number
}

export interface SavedReplay {
  v: 1
  at: number
  config: GameConfig
  /** Filled in when stored: who won, how long it ran, which decks. */
  meta?: {
    winner: 0 | 1
    turns: number
    deckName: string
    aiDeckName: string
    difficulty?: string
  }
  /** Compact snapshot of the opening state (card instances carry ids, not defs). */
  initial: string
  actions: Action[]
}

export interface GameConfig {
  deckId: string
  aiDeckId: string
  hotseat: boolean
  tutorial: boolean
  /** When set, the match plays back from this recording instead of starting fresh. */
  replay?: SavedReplay
  /** Set when both decks came out of the draft, instead of a curated list. */
  draft?: boolean
  /** Opponent strength; defaults to standard. */
  difficulty?: import('./engine/ai').Difficulty
  /** Present when this match is part of a Cascade Run. */
  run?: { step: number; total: number }
  /** Fixed shuffle seed; set for deterministic modes like the Daily. */
  seed?: number
  /** Present when this duel is today's Daily Conjecture. */
  daily?: { date: string }
  playerCards?: string[]
  aiCards?: string[]
}

export interface StepResult {
  state: GameState
  events: FxEvent[]
}
