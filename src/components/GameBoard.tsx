import { useState, useCallback } from 'react';
import { GameState, CardInstance, CardData, Phase } from '@/types/game';
import {
  initGame, playCard, toggleAttacker, toggleBlocker,
  advancePhase, endTurn, isMainPhase, PHASE_LABELS
} from '@/engine/gameEngine';
import { PREBUILT_DECKS } from '@/data/decks';
import { RESOURCE_COLORS, RESOURCE_SYMBOLS, FIELD_COLORS } from '@/data/cards';
import CardView, { CardDetail } from './CardView';
import { cn } from '@/lib/utils';

interface GameBoardProps {
  deckId0: string;
  deckId1: string;
  playerName0?: string;
  playerName1?: string;
  onExit: () => void;
}

export default function GameBoard({ deckId0, deckId1, playerName0 = 'Player 1', playerName1 = 'Player 2', onExit }: GameBoardProps) {
  const deck0 = PREBUILT_DECKS.find(d => d.id === deckId0) ?? PREBUILT_DECKS[0];
  const deck1 = PREBUILT_DECKS.find(d => d.id === deckId1) ?? PREBUILT_DECKS[1];

  const [game, setGame] = useState<GameState>(() =>
    initGame(deck0, deck1, playerName0, playerName1)
  );
  const [hoveredCard, setHoveredCard] = useState<CardData | null>(null);
  const [logOpen, setLogOpen] = useState(false);

  const ap = game.activePlayer;
  const opp = ap === 0 ? 1 : 0;

  const handlePlayCard = useCallback((instanceId: string) => {
    setGame(prev => playCard(prev, instanceId));
  }, []);

  const handleToggleAttacker = useCallback((instanceId: string) => {
    setGame(prev => toggleAttacker(prev, instanceId));
  }, []);

  const handleToggleBlocker = useCallback((blockerId: string, attackerId: string) => {
    setGame(prev => toggleBlocker(prev, blockerId, attackerId));
  }, []);

  const handleAdvance = useCallback(() => {
    setGame(prev => advancePhase(prev));
  }, []);

  const handleEndTurn = useCallback(() => {
    setGame(prev => endTurn(prev));
  }, []);

  const inMainPhase = isMainPhase(game.phase);
  const inCombatDeclare = game.phase === 'combat_declare';
  const inCombatBlock = game.phase === 'combat_block';

  if (game.winner !== undefined) {
    return <WinScreen winner={game.winner} game={game} onExit={onExit} onRestart={() => setGame(initGame(deck0, deck1, playerName0, playerName1))} />;
  }

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-white overflow-hidden select-none">
      {/* Phase Bar */}
      <PhaseBar game={game} onAdvance={handleAdvance} onEndTurn={handleEndTurn} />

      <div className="flex flex-1 overflow-hidden">
        {/* Main game area */}
        <div className="flex flex-col flex-1 overflow-hidden p-2 gap-2">

          {/* Opponent Area */}
          <PlayerInfo player={game.players[opp]} isActive={false} isOpponent />

          {/* Opponent Battlefield */}
          <BattlefieldZone
            label={`${game.players[opp].name}'s Field`}
            cards={game.players[opp].battlefield}
            onCardClick={(id) => {
              if (inCombatBlock && game.combat?.attackers) {
                // Pick first available attacker as target
                const firstAttacker = game.combat.attackers[0];
                if (firstAttacker) handleToggleBlocker(id, firstAttacker);
              }
            }}
            highlightIds={inCombatBlock ? game.combat?.attackers ?? [] : []}
            onHover={setHoveredCard}
          />

          {/* Active Player Battlefield */}
          <BattlefieldZone
            label={`${game.players[ap].name}'s Field`}
            cards={game.players[ap].battlefield}
            onCardClick={(id) => {
              if (inCombatDeclare) handleToggleAttacker(id);
            }}
            highlightIds={game.combat?.attackers ?? []}
            selectedIds={game.combat?.attackers ?? []}
            onHover={setHoveredCard}
          />

          {/* Active Player Info */}
          <PlayerInfo player={game.players[ap]} isActive resources />

          {/* Hand */}
          <HandZone
            cards={game.players[ap].hand}
            canPlay={inMainPhase}
            onPlay={handlePlayCard}
            onHover={setHoveredCard}
            player={game.players[ap]}
          />
        </div>

        {/* Right sidebar: card detail + log */}
        <div className="w-72 flex flex-col border-l border-white/10 overflow-hidden">
          {/* Card Detail */}
          <div className="p-3 border-b border-white/10 flex-shrink-0">
            {hoveredCard ? (
              <CardDetail card={hoveredCard} />
            ) : (
              <div className="text-gray-500 text-sm text-center py-8">
                <div className="text-3xl mb-2">d²</div>
                Hover a card to see details
              </div>
            )}
          </div>

          {/* Combat Controls */}
          {(inCombatDeclare || inCombatBlock) && (
            <CombatPanel game={game} onAdvance={handleAdvance} />
          )}

          {/* Game Log */}
          <GameLog log={game.log} />
        </div>
      </div>
    </div>
  );
}

// ===== SUB-COMPONENTS =====

function PhaseBar({ game, onAdvance, onEndTurn }: { game: GameState; onAdvance: () => void; onEndTurn: () => void }) {
  const phases: Phase[] = ['untap', 'draw', 'main1', 'combat_declare', 'combat_block', 'combat_damage', 'main2', 'end'];
  const currentIdx = phases.indexOf(game.phase);

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-gray-900 border-b border-white/10 flex-shrink-0">
      <div className="text-gray-400 text-xs font-bold mr-2">T{game.turn}</div>
      <div className="flex gap-1 flex-1 overflow-x-auto">
        {phases.map((p, i) => (
          <div
            key={p}
            className={cn(
              'px-2 py-0.5 rounded text-xs whitespace-nowrap transition-colors',
              i === currentIdx ? 'bg-indigo-600 text-white font-bold' : i < currentIdx ? 'bg-gray-700 text-gray-400' : 'bg-gray-800 text-gray-500'
            )}
          >
            {PHASE_LABELS[p].replace('Combat - ', '').replace('Main Phase ', 'Main ')}
          </div>
        ))}
      </div>
      <div className="flex gap-2 ml-2">
        <button
          onClick={onAdvance}
          className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 rounded text-xs font-bold transition-colors"
        >
          Next Phase →
        </button>
        <button
          onClick={onEndTurn}
          className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs font-bold transition-colors"
        >
          End Turn ↩
        </button>
      </div>
    </div>
  );
}

function PlayerInfo({ player, isActive, isOpponent, resources }: { player: GameState['players'][0]; isActive: boolean; isOpponent?: boolean; resources?: boolean }) {
  const cohPercent = (player.coherence / player.maxCoherence) * 100;
  const cohColor = cohPercent > 50 ? '#22c55e' : cohPercent > 25 ? '#f59e0b' : '#ef4444';

  return (
    <div className={cn('flex items-center gap-3 px-3 py-2 rounded-lg border', isActive ? 'bg-indigo-950/50 border-indigo-700/50' : 'bg-gray-900/50 border-gray-700/30')}>
      <div className="text-sm font-bold text-white">{player.name}</div>

      {/* Coherence */}
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-400">Coherence:</span>
        <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.max(0, cohPercent)}%`, backgroundColor: cohColor }} />
        </div>
        <span className="text-sm font-bold" style={{ color: cohColor }}>{player.coherence}/{player.maxCoherence}</span>
      </div>

      {/* Hand/Deck count */}
      <div className="flex gap-2 ml-2">
        <span className="text-xs text-gray-400">Hand: <span className="text-white">{player.hand.length}</span></span>
        <span className="text-xs text-gray-400">Deck: <span className="text-white">{player.deck.length}</span></span>
        <span className="text-xs text-gray-400">GY: <span className="text-white">{player.graveyard.length}</span></span>
      </div>

      {/* Resources */}
      {resources && (
        <div className="flex gap-2 ml-auto">
          {Object.entries(player.resources).map(([type, amount]) => (
            <div key={type} className="flex items-center gap-0.5">
              <span style={{ color: RESOURCE_COLORS[type], fontSize: 12 }}>{RESOURCE_SYMBOLS[type]}</span>
              <span className="text-xs text-white">{amount}</span>
            </div>
          ))}
        </div>
      )}

      {isActive && <span className="ml-auto text-xs text-indigo-300 font-bold">← ACTIVE</span>}
    </div>
  );
}

function BattlefieldZone({ label, cards, onCardClick, highlightIds = [], selectedIds = [], onHover }: {
  label: string;
  cards: CardInstance[];
  onCardClick?: (id: string) => void;
  highlightIds?: string[];
  selectedIds?: string[];
  onHover?: (card: CardData) => void;
}) {
  const anomalies = cards.filter(c => c.data.type === 'Anomaly');
  const others = cards.filter(c => c.data.type !== 'Anomaly');

  return (
    <div className="flex-1 min-h-0 bg-gray-900/30 rounded-lg border border-white/5 p-2 flex flex-col gap-1">
      <div className="text-xs text-gray-500 font-semibold">{label}</div>
      <div className="flex flex-1 gap-1 overflow-x-auto items-start">
        {/* Non-anomaly permanents */}
        {others.length > 0 && (
          <div className="flex flex-col gap-1 pr-2 border-r border-white/10">
            <div className="text-xs text-gray-600">Permanents</div>
            <div className="flex gap-1 flex-wrap">
              {others.map(c => (
                <CardView
                  key={c.instanceId}
                  card={c}
                  size="sm"
                  tapped={c.tapped}
                  onHover={onHover}
                  onClick={() => onCardClick?.(c.instanceId)}
                  glowing={highlightIds.includes(c.instanceId)}
                  selected={selectedIds.includes(c.instanceId)}
                />
              ))}
            </div>
          </div>
        )}
        {/* Anomalies */}
        <div className="flex gap-1 flex-wrap flex-1">
          {anomalies.length === 0 && <div className="text-gray-600 text-xs italic self-center">No Anomalies</div>}
          {anomalies.map(c => (
            <CardView
              key={c.instanceId}
              card={c}
              size="md"
              tapped={c.tapped}
              onHover={onHover}
              onClick={() => onCardClick?.(c.instanceId)}
              glowing={highlightIds.includes(c.instanceId)}
              selected={selectedIds.includes(c.instanceId)}
              disabled={c.summoningSick && !highlightIds.includes(c.instanceId)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function HandZone({ cards, canPlay, onPlay, onHover, player }: {
  cards: CardInstance[];
  canPlay: boolean;
  onPlay: (id: string) => void;
  onHover?: (card: CardData) => void;
  player: GameState['players'][0];
}) {
  const resources = player.resources;

  function canAffordCard(cost: CardData['cost']): boolean {
    const res = { ...resources };
    let any = cost.Any ?? 0;
    for (const [type, amount] of Object.entries(cost)) {
      if (type === 'Any') continue;
      if ((res[type as keyof typeof res] ?? 0) < (amount ?? 0)) return false;
    }
    const total = Object.values(res).reduce((a, b) => a + b, 0);
    const specific = Object.entries(cost).filter(([k]) => k !== 'Any').reduce((a, [, v]) => a + (v ?? 0), 0);
    return total >= specific + any;
  }

  return (
    <div className="h-36 bg-gray-900/50 rounded-lg border border-white/10 p-2 flex flex-col">
      <div className="text-xs text-gray-500 font-semibold mb-1">Hand ({cards.length})</div>
      <div className="flex gap-2 overflow-x-auto items-center flex-1">
        {cards.length === 0 && <div className="text-gray-600 text-xs italic">No cards in hand</div>}
        {cards.map(c => {
          const affordable = c.data.type === 'Field' ? player.fieldsPlayedThisTurn === 0 : canAffordCard(c.data.cost);
          return (
            <CardView
              key={c.instanceId}
              card={c}
              size="md"
              onHover={onHover}
              onClick={() => canPlay && affordable ? onPlay(c.instanceId) : undefined}
              disabled={!canPlay || !affordable}
              glowing={canPlay && affordable}
            />
          );
        })}
      </div>
    </div>
  );
}

function CombatPanel({ game, onAdvance }: { game: GameState; onAdvance: () => void }) {
  const ap = game.activePlayer;
  const attackers = game.combat?.attackers ?? [];
  const blockerMap = game.combat?.blockerAssignments ?? {};

  return (
    <div className="p-3 border-b border-white/10 bg-red-950/20">
      <div className="text-red-300 text-xs font-bold mb-2">⚔ COMBAT</div>
      {game.phase === 'combat_declare' && (
        <>
          <div className="text-gray-300 text-xs mb-2">
            Click your Anomalies to declare as attackers ({attackers.length} selected)
          </div>
          {attackers.length > 0 && (
            <div className="text-xs text-gray-400 mb-2">
              Attackers: {attackers.map(id => {
                const c = game.players[ap].battlefield.find(x => x.instanceId === id);
                return c?.data.name ?? id;
              }).join(', ')}
            </div>
          )}
          <button onClick={onAdvance} className="w-full py-1 bg-red-700 hover:bg-red-600 rounded text-xs font-bold">
            Confirm Attackers →
          </button>
        </>
      )}
      {game.phase === 'combat_block' && (
        <>
          <div className="text-gray-300 text-xs mb-2">
            Click opponent's attacking Anomalies, then yours to block
          </div>
          <div className="text-xs text-gray-400 mb-2">
            {attackers.length} attacker(s). Blocks assigned: {Object.keys(blockerMap).length}
          </div>
          <button onClick={onAdvance} className="w-full py-1 bg-red-700 hover:bg-red-600 rounded text-xs font-bold">
            Confirm Blocks →
          </button>
        </>
      )}
    </div>
  );
}

function GameLog({ log }: { log: string[] }) {
  return (
    <div className="flex-1 overflow-y-auto p-3">
      <div className="text-xs text-gray-500 font-bold mb-2">GAME LOG</div>
      <div className="space-y-1">
        {[...log].reverse().map((entry, i) => (
          <div key={i} className={cn(
            'text-xs leading-tight',
            entry.startsWith('---') ? 'text-indigo-400 font-bold border-t border-indigo-900/50 pt-1 mt-1' :
            entry.includes('damage') || entry.includes('loses') ? 'text-red-300' :
            entry.includes('wins') ? 'text-yellow-300 font-bold' :
            entry.includes('draws') ? 'text-blue-300' :
            'text-gray-400'
          )}>
            {entry}
          </div>
        ))}
      </div>
    </div>
  );
}

function WinScreen({ winner, game, onExit, onRestart }: { winner: 0 | 1; game: GameState; onExit: () => void; onRestart: () => void }) {
  const winnerName = game.players[winner].name;
  const loserName = game.players[winner === 0 ? 1 : 0].name;
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-center p-12 bg-gray-900/80 rounded-2xl border border-amber-500/50 shadow-2xl max-w-lg">
        <div className="text-6xl mb-4">⚡</div>
        <h2 className="text-4xl font-bold text-amber-400 mb-2">Victory!</h2>
        <p className="text-2xl text-white mb-1">{winnerName} wins!</p>
        <p className="text-gray-400 mb-6">{loserName}'s Coherence collapsed to zero.</p>
        <div className="text-gray-500 text-sm mb-6 italic">
          "Even the void has a signature." —Elara, the Nullkeeper
        </div>
        <div className="flex gap-4 justify-center">
          <button onClick={onRestart} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-bold transition-colors">
            Play Again
          </button>
          <button onClick={onExit} className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-bold transition-colors">
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
