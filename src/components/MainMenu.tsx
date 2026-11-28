import { useState } from 'react';
import { PREBUILT_DECKS } from '@/data/decks';
import { RESOURCE_COLORS } from '@/data/cards';
import { cn } from '@/lib/utils';

interface MainMenuProps {
  onStartGame: (deckId0: string, deckId1: string, name0: string, name1: string) => void;
  onBrowse: () => void;
}

export default function MainMenu({ onStartGame, onBrowse }: MainMenuProps) {
  const [view, setView] = useState<'main' | 'setup'>('main');
  const [deck0, setDeck0] = useState(PREBUILT_DECKS[0].id);
  const [deck1, setDeck1] = useState(PREBUILT_DECKS[1].id);
  const [name0, setName0] = useState('Player 1');
  const [name1, setName1] = useState('Player 2');

  if (view === 'setup') {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          <button onClick={() => setView('main')} className="text-gray-400 hover:text-white mb-4 text-sm">← Back</button>
          <h2 className="text-2xl font-bold text-white mb-6 text-center">Game Setup</h2>

          <div className="grid grid-cols-2 gap-6">
            {/* Player 1 */}
            <PlayerSetup
              label="Player 1"
              name={name0}
              onNameChange={setName0}
              selectedDeck={deck0}
              onDeckChange={setDeck0}
            />
            {/* Player 2 */}
            <PlayerSetup
              label="Player 2"
              name={name1}
              onNameChange={setName1}
              selectedDeck={deck1}
              onDeckChange={setDeck1}
            />
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => onStartGame(deck0, deck1, name0, name1)}
              className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-bold text-white text-lg transition-all hover:scale-105"
            >
              Begin Game ⚡
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 overflow-hidden">
      {/* Starfield */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 60 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white opacity-20"
            style={{
              width: Math.random() * 3 + 1,
              height: Math.random() * 3 + 1,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
          />
        ))}
      </div>

      <div className="relative flex flex-col items-center justify-center min-h-screen p-4">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="relative inline-block">
            <h1 className="text-8xl font-black text-transparent bg-clip-text" style={{
              backgroundImage: 'linear-gradient(135deg, #6366f1, #a78bfa, #ec4899, #f59e0b)',
              WebkitBackgroundClip: 'text',
              textShadow: '0 0 40px rgba(99, 102, 241, 0.5)',
            }}>
              d²
            </h1>
            <div className="absolute -inset-4 bg-indigo-500/10 rounded-full blur-xl pointer-events-none" />
          </div>
          <p className="text-indigo-300 text-xl font-semibold mt-2 tracking-widest">CONJECTURE CASCADE</p>
          <p className="text-gray-500 text-sm mt-1">A Physics-Math Trading Card Game</p>
        </div>

        {/* Menu */}
        <div className="flex flex-col gap-4 items-center w-full max-w-sm">
          <MenuButton onClick={() => setView('setup')} variant="primary">
            ⚔ Play Hot-Seat (2 Players)
          </MenuButton>
          <MenuButton onClick={onBrowse} variant="secondary">
            📚 Card Browser
          </MenuButton>

          {/* Field symbols */}
          <div className="flex gap-4 mt-8">
            {Object.entries(RESOURCE_COLORS).map(([field, color]) => (
              <div key={field} className="text-center">
                <div className="text-2xl" style={{ color, textShadow: `0 0 8px ${color}` }}>
                  {fieldSymbols[field] ?? '◆'}
                </div>
                <div className="text-xs text-gray-500 mt-1">{field}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="absolute bottom-4 text-center text-gray-600 text-xs">
          <p>14+ Expansion Sets · 60+ Unique Cards · d² = 0</p>
        </div>
      </div>
    </div>
  );
}

const fieldSymbols: Record<string, string> = {
  Arithmetic: '∑',
  Geometry: '⬡',
  Quantum: '~',
  Planck: 'ħ',
  Relativity: 'c',
};

function MenuButton({ onClick, children, variant }: { onClick: () => void; children: React.ReactNode; variant: 'primary' | 'secondary' }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full py-4 rounded-xl font-bold text-lg transition-all duration-200 hover:scale-105 border',
        variant === 'primary'
          ? 'bg-indigo-600/80 hover:bg-indigo-500 border-indigo-500/50 text-white shadow-lg shadow-indigo-500/20'
          : 'bg-gray-900/80 hover:bg-gray-800 border-gray-700/50 text-gray-200',
      )}
    >
      {children}
    </button>
  );
}

function DeckCard({ deck, selected, onClick }: { deck: typeof PREBUILT_DECKS[0]; selected: boolean; onClick: () => void }) {
  const primaryColor = RESOURCE_COLORS[deck.primaryField] ?? '#6b7280';
  return (
    <div
      onClick={onClick}
      className={cn(
        'p-3 rounded-lg border cursor-pointer transition-all',
        selected ? 'border-2 scale-102' : 'border-gray-700 hover:border-gray-500',
      )}
      style={{
        borderColor: selected ? primaryColor : undefined,
        boxShadow: selected ? `0 0 12px ${primaryColor}44` : undefined,
        background: selected ? `${primaryColor}11` : 'rgba(17, 24, 39, 0.8)',
      }}
    >
      <div className="font-bold text-white text-sm">{deck.name}</div>
      <div className="text-gray-400 text-xs mt-1 leading-snug">{deck.description}</div>
      <div className="mt-2 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: primaryColor }} />
        <span className="text-xs" style={{ color: primaryColor }}>{deck.primaryField}</span>
      </div>
    </div>
  );
}

function PlayerSetup({ label, name, onNameChange, selectedDeck, onDeckChange }: {
  label: string;
  name: string;
  onNameChange: (n: string) => void;
  selectedDeck: string;
  onDeckChange: (id: string) => void;
}) {
  return (
    <div className="bg-gray-900/50 rounded-xl border border-white/10 p-4">
      <h3 className="text-white font-bold text-lg mb-3">{label}</h3>
      <input
        type="text"
        value={name}
        onChange={e => onNameChange(e.target.value)}
        className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm mb-4 focus:outline-none focus:border-indigo-500"
        placeholder="Player name"
      />
      <div className="text-xs text-gray-400 mb-2 font-semibold">CHOOSE DECK</div>
      <div className="flex flex-col gap-2">
        {PREBUILT_DECKS.map(deck => (
          <DeckCard key={deck.id} deck={deck} selected={selectedDeck === deck.id} onClick={() => onDeckChange(deck.id)} />
        ))}
      </div>
    </div>
  );
}
