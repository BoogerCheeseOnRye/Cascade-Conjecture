export type ResourceType = 'Arithmetic' | 'Geometry' | 'Quantum' | 'Planck' | 'Relativity';
export type CardType = 'Anomaly' | 'Field' | 'LabTech' | 'Equation' | 'Theorem';
export type Phase = 'untap' | 'draw' | 'main1' | 'combat_declare' | 'combat_block' | 'combat_damage' | 'main2' | 'end';
export type GameScreen = 'menu' | 'browser' | 'setup' | 'game' | 'gameover';
export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Legendary';

export interface CardCost {
  Arithmetic?: number;
  Geometry?: number;
  Quantum?: number;
  Planck?: number;
  Relativity?: number;
  Any?: number;
}

export interface CardData {
  id: string;
  name: string;
  type: CardType;
  subtype?: string;
  cost: CardCost;
  power?: number;
  toughness?: number;
  fieldType?: ResourceType;
  primaryField?: ResourceType;
  ability?: string;
  backlash?: string;
  flavor?: string;
  setName: string;
  mechanic?: string;
  keywords?: string[];
  effectId?: string;
  rarity?: Rarity;
}

export interface CardInstance {
  instanceId: string;
  cardId: string;
  data: CardData;
  tapped: boolean;
  summoningSick: boolean;
  counters: { [key: string]: number };
  encoded?: boolean;
  power?: number;
  toughness?: number;
  tempPowerBonus?: number;
  tempToughnessBonus?: number;
}

export interface PlayerState {
  id: 0 | 1;
  name: string;
  coherence: number;
  maxCoherence: number;
  hand: CardInstance[];
  deck: CardInstance[];
  graveyard: CardInstance[];
  exile: CardInstance[];
  battlefield: CardInstance[];
  resources: { [key in ResourceType]: number };
  fieldsPlayedThisTurn: number;
}

export interface CombatState {
  attackers: string[];
  blockerAssignments: { [attackerId: string]: string };
  phase: 'declare_attackers' | 'declare_blockers' | 'resolving';
}

export interface GameState {
  turn: number;
  activePlayer: 0 | 1;
  phase: Phase;
  players: [PlayerState, PlayerState];
  combat?: CombatState;
  log: string[];
  winner?: 0 | 1;
  selectedCard?: string;
  pendingEffect?: {
    type: 'damage' | 'exile' | 'draw' | 'backlash';
    targetPlayer?: 0 | 1;
    amount?: number;
    description: string;
  };
}
