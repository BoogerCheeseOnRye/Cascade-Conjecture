import { useState } from 'react';
import { ALL_CARDS, SETS, FIELD_COLORS, RESOURCE_COLORS } from '@/data/cards';
import { CardData } from '@/types/game';
import CardView, { CardDetail, CostBadge } from './CardView';

interface CardBrowserProps {
  onBack: () => void;
}

const TYPES = ['All', 'Anomaly', 'Field', 'LabTech', 'Equation', 'Theorem'];
const ALL_SETS_LABEL = 'All Sets';

export default function CardBrowser({ onBack }: CardBrowserProps) {
  const [selectedSet, setSelectedSet] = useState<string>(ALL_SETS_LABEL);
  const [selectedType, setSelectedType] = useState<string>('All');
  const [searchText, setSearchText] = useState('');
  const [selectedCard, setSelectedCard] = useState<CardData | null>(null);

  const filtered = ALL_CARDS.filter(c => {
    if (selectedSet !== ALL_SETS_LABEL && c.setName !== selectedSet) return false;
    if (selectedType !== 'All' && c.type !== selectedType) return false;
    if (searchText) {
      const q = searchText.toLowerCase();
      if (!c.name.toLowerCase().includes(q) && !(c.ability ?? '').toLowerCase().includes(q) && !(c.mechanic ?? '').toLowerCase().includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col text-white">
      {/* Header */}
      <div className="flex items-center gap-4 px-4 py-3 bg-gray-900 border-b border-white/10">
        <button onClick={onBack} className="text-gray-400 hover:text-white text-sm">← Menu</button>
        <h2 className="text-lg font-bold text-white">Card Browser</h2>
        <div className="text-gray-400 text-sm ml-2">{filtered.length} cards</div>

        <input
          type="text"
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          placeholder="Search cards..."
          className="ml-auto bg-gray-800 border border-gray-600 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500 w-48"
        />
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto px-4 py-2 bg-gray-900/50 border-b border-white/10">
        <div className="flex gap-1 mr-4">
          {TYPES.map(t => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${selectedType === t ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex gap-1 overflow-x-auto">
          <button
            onClick={() => setSelectedSet(ALL_SETS_LABEL)}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${selectedSet === ALL_SETS_LABEL ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
          >
            All Sets
          </button>
          {SETS.map(s => (
            <button
              key={s}
              onClick={() => setSelectedSet(s)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${selectedSet === s ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
            >
              {s.replace('Conjecture Cascade ', 'CC').replace(': ', ' — ')}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Card Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {selectedSet !== ALL_SETS_LABEL && (
            <SetInfo setName={selectedSet} />
          )}
          <div className="flex flex-wrap gap-3">
            {filtered.map(card => (
              <CardView
                key={card.id}
                card={card}
                size="md"
                onClick={() => setSelectedCard(card)}
                selected={selectedCard?.id === card.id}
                onHover={setSelectedCard}
              />
            ))}
            {filtered.length === 0 && (
              <div className="text-gray-500 text-center w-full py-16">
                No cards match your filters.
              </div>
            )}
          </div>
        </div>

        {/* Detail panel */}
        <div className="w-80 border-l border-white/10 p-4 overflow-y-auto">
          {selectedCard ? (
            <CardDetail card={selectedCard} onClose={() => setSelectedCard(null)} />
          ) : (
            <div className="text-center text-gray-500 py-16">
              <div className="text-4xl mb-4">d²</div>
              <p className="text-sm">Click any card to see its full details</p>
              <p className="text-xs mt-2">d² = 0</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const SET_MECHANICS: Record<string, { mechanic: string; description: string }> = {
  'Conjecture Cascade 1: Infinite Horizons': {
    mechanic: 'Infinite',
    description: 'Cards with the Infinite tag build infinite sequences — triggers give bonuses when sequences complete, but Backlash is guaranteed if you push too hard.',
  },
  'Conjecture Cascade 2: Holographic Boundary': {
    mechanic: 'Boundary Encode',
    description: 'Encode Anomalies (tap sideways) to store information. Decoding releases powerful effects, but too many encoded = Boundary Collapse.',
  },
  'Conjecture Cascade 4: Emergent Life': {
    mechanic: 'Emergence Trigger',
    description: 'Bonuses stack as more cards are played each turn. Over-triggering causes collapse: spawn tokens at cost of Coherence.',
  },
  'Conjecture Cascade 5: Multiverse Pruning': {
    mechanic: 'Prune Branch',
    description: 'Exile opponent cards to gain advantages. Backlash scales — too many prunes and your own timeline collapses.',
  },
  'Conjecture Cascade 6: Entropy Descent': {
    mechanic: 'Entropy Descent',
    description: 'Entropy counters build over time. Bonuses early; descent events at thresholds. Maximum entropy = inevitable board wipe.',
  },
  'Conjecture Cascade 7: Eternal Inflation': {
    mechanic: 'Eternal Bubble',
    description: 'Spawn bubble tokens that inflate each turn. Too many bubbles = inflation burst — they all exile and deal damage.',
  },
  'Conjecture Cascade 8: Supersymmetry Break': {
    mechanic: 'Symmetry Break',
    description: 'Start symmetric (mirrored stats/effects). Break on damage to gain asymmetric power — but over-breaking causes cascade failure.',
  },
  'Conjecture Cascade 9: String Landscape': {
    mechanic: 'Landscape Flux',
    description: 'Shift to different vacuum states for bonus stats/abilities. Instability counters build — too many fluxes exiles your own cards.',
  },
  'Conjecture Cascade 10: Brane Worlds': {
    mechanic: 'Brane Warp',
    description: 'Attach to other Anomalies for protection and power. Warp tension builds — at threshold, brane collision deals damage to both.',
  },
  'Conjecture Cascade 11: Loop Quantum Gravity': {
    mechanic: 'Spin Network Knot',
    description: 'Build knot links (counters) representing spin edges. Damage scales with sqrt(links). Network collapse at threshold.',
  },
  'Conjecture Cascade 12: Causal Set Theory': {
    mechanic: 'Causal Sprinkle',
    description: 'Sprinkle event tokens each turn. Damage = log2(events). Causal violation at 6+ events causes inconsistency collapse.',
  },
  'Conjecture Cascade 13: Asymptotic Safety': {
    mechanic: 'RG Flow',
    description: 'Flow coupling counters toward the UV fixed point for bonus damage. Off-fixed-flow deviation weakens cards.',
  },
  'Conjecture Cascade 14: Twistor Theory': {
    mechanic: 'Twistor Correspondence',
    description: 'Map to twistor lines for untargetability and null-ray damage. Correspondence collapse at 5 counters.',
  },
};

function SetInfo({ setName }: { setName: string }) {
  const info = SET_MECHANICS[setName];
  if (!info) return null;
  return (
    <div className="mb-4 p-3 bg-indigo-950/40 border border-indigo-700/40 rounded-xl">
      <div className="flex items-start gap-3">
        <div>
          <div className="text-xs text-indigo-400 font-bold">{setName}</div>
          <div className="text-white font-bold text-sm mt-0.5">
            Set Mechanic: <span className="text-purple-300">{info.mechanic}</span>
          </div>
          <div className="text-gray-300 text-xs mt-1">{info.description}</div>
        </div>
      </div>
    </div>
  );
}
