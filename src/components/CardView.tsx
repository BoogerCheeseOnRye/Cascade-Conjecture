import { CardData, CardInstance } from '@/types/game';
import { FIELD_COLORS, RESOURCE_SYMBOLS, RESOURCE_COLORS } from '@/data/cards';
import { cn } from '@/lib/utils';

interface CardViewProps {
  card: CardData | CardInstance;
  size?: 'sm' | 'md' | 'lg';
  selected?: boolean;
  tapped?: boolean;
  onClick?: () => void;
  onHover?: (card: CardData) => void;
  disabled?: boolean;
  glowing?: boolean;
}

function getCardData(card: CardData | CardInstance): CardData {
  return 'data' in card ? card.data : card;
}

function getCardInstance(card: CardData | CardInstance): CardInstance | null {
  return 'data' in card ? card : null;
}

export function CostBadge({ cost }: { cost: CardData['cost'] }) {
  const entries = Object.entries(cost).filter(([, v]) => v && v > 0);
  if (entries.length === 0) return null;
  return (
    <div className="flex gap-0.5 flex-wrap">
      {entries.map(([type, amount]) =>
        Array.from({ length: amount ?? 0 }).map((_, i) => (
          <span
            key={`${type}_${i}`}
            className="inline-flex items-center justify-center w-4 h-4 rounded-full text-xs font-bold border"
            style={{
              backgroundColor: type === 'Any' ? '#374151' : `${RESOURCE_COLORS[type] ?? '#6b7280'}22`,
              borderColor: type === 'Any' ? '#6b7280' : RESOURCE_COLORS[type] ?? '#6b7280',
              color: type === 'Any' ? '#9ca3af' : RESOURCE_COLORS[type] ?? '#9ca3af',
              fontSize: '9px',
            }}
          >
            {type === 'Any' ? '?' : RESOURCE_SYMBOLS[type] ?? type[0]}
          </span>
        ))
      )}
    </div>
  );
}

export default function CardView({ card, size = 'md', selected, tapped, onClick, onHover, disabled, glowing }: CardViewProps) {
  const data = getCardData(card);
  const inst = getCardInstance(card);
  const colors = FIELD_COLORS[data.primaryField ?? 'default'] ?? FIELD_COLORS.default;

  const isTapped = tapped ?? inst?.tapped ?? false;
  const summoningSick = inst?.summoningSick ?? false;

  const sizeClasses = {
    sm: 'w-16 h-24 text-xs',
    md: 'w-28 h-40 text-xs',
    lg: 'w-36 h-52 text-sm',
  };

  const totalCost = Object.values(data.cost).reduce((a, b) => a + (b ?? 0), 0);

  return (
    <div
      className={cn(
        'relative rounded-lg cursor-pointer transition-all duration-200 select-none border-2 flex flex-col overflow-hidden',
        sizeClasses[size],
        isTapped ? 'rotate-12 opacity-80' : '',
        selected ? 'ring-2 ring-white scale-110 z-10' : '',
        glowing ? 'ring-2 scale-105' : '',
        disabled ? 'opacity-40 cursor-not-allowed' : 'hover:scale-105 hover:z-10',
        colors.border,
        'bg-gradient-to-b',
        colors.bg,
      )}
      style={{
        boxShadow: selected || glowing ? `0 0 12px 2px ${colors.glow}88` : undefined,
      }}
      onClick={!disabled ? onClick : undefined}
      onMouseEnter={() => onHover?.(data)}
    >
      {/* Top bar: name + cost */}
      <div className="flex items-start justify-between px-1 pt-1 pb-0.5 bg-black/40">
        <span className="font-bold leading-tight text-white" style={{ fontSize: size === 'sm' ? '7px' : '9px', lineHeight: '1.1' }}>
          {data.name}
        </span>
        <div className="ml-0.5 shrink-0">
          <CostBadge cost={data.cost} />
        </div>
      </div>

      {/* Art area */}
      <div
        className="mx-1 rounded flex-1 flex items-center justify-center relative overflow-hidden"
        style={{ background: `radial-gradient(ellipse at center, ${colors.glow}33, transparent 70%)` }}
      >
        <CardArt data={data} />
        {summoningSick && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded text-xs text-yellow-400 font-bold" style={{ fontSize: '8px' }}>
            ⚡SUMMONING
          </div>
        )}
        {inst && inst.counters && Object.keys(inst.counters).length > 0 && (
          <div className="absolute top-0.5 right-0.5 flex gap-0.5 flex-wrap max-w-full">
            {Object.entries(inst.counters).map(([k, v]) => (
              <span key={k} className="bg-black/70 border border-gray-500 rounded px-0.5 text-gray-300" style={{ fontSize: '7px' }}>
                {k[0]}:{v}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Type line */}
      {size !== 'sm' && (
        <div className="mx-1 px-1 text-center bg-black/50 rounded" style={{ fontSize: '7px' }}>
          <span className={cn('font-semibold', colors.text)}>
            {data.type === 'LabTech' ? `Lab Tech — ${data.subtype ?? ''}` : data.type}
            {data.mechanic ? ` — ${data.mechanic}` : ''}
          </span>
        </div>
      )}

      {/* Ability text */}
      {size === 'lg' && data.ability && (
        <div className="mx-1 px-1 py-0.5 text-gray-300 leading-tight" style={{ fontSize: '8px', lineHeight: 1.3 }}>
          {data.ability}
        </div>
      )}

      {/* P/T or field type */}
      <div className="flex items-center justify-between px-1 pb-1 mt-auto">
        {data.rarity && size !== 'sm' && (
          <span style={{ fontSize: '7px' }} className={cn('font-bold', rarityColor(data.rarity))}>
            {data.rarity[0]}
          </span>
        )}
        {data.type === 'Anomaly' && (
          <span className="ml-auto font-bold text-white" style={{ fontSize: size === 'sm' ? '9px' : '11px' }}>
            {inst?.power ?? data.power}/{inst?.toughness ?? data.toughness}
          </span>
        )}
        {data.type === 'Field' && data.fieldType && (
          <span className="ml-auto font-bold" style={{ fontSize: '10px', color: RESOURCE_COLORS[data.fieldType] }}>
            {RESOURCE_SYMBOLS[data.fieldType]}
          </span>
        )}
        {data.type === 'LabTech' && size !== 'sm' && (
          <span className="ml-auto text-gray-400" style={{ fontSize: '8px' }}>⚙</span>
        )}
        {(data.type === 'Equation' || data.type === 'Theorem') && size !== 'sm' && (
          <span className="ml-auto text-purple-300" style={{ fontSize: '8px' }}>
            {data.type === 'Theorem' ? '≡' : '∫'}
          </span>
        )}
      </div>
    </div>
  );
}

function rarityColor(rarity: string) {
  switch (rarity) {
    case 'Common': return 'text-gray-400';
    case 'Uncommon': return 'text-green-400';
    case 'Rare': return 'text-blue-400';
    case 'Legendary': return 'text-amber-400';
    default: return 'text-gray-400';
  }
}

function CardArt({ data }: { data: CardData }) {
  const symbols: Record<string, string> = {
    Arithmetic: '∑',
    Geometry: '⬡',
    Quantum: '~',
    Planck: 'ħ',
    Relativity: 'c',
  };

  const field = data.primaryField ?? data.fieldType ?? 'default';
  const color = RESOURCE_COLORS[field] ?? '#6b7280';
  const sym = symbols[field] ?? '◆';

  if (data.type === 'Anomaly') {
    return (
      <div className="w-full h-full flex items-center justify-center relative">
        <span style={{ fontSize: '28px', opacity: 0.6, color, textShadow: `0 0 8px ${color}` }}>
          {sym}
        </span>
        {data.mechanic && (
          <span className="absolute bottom-0 right-0 text-white/60 font-bold" style={{ fontSize: '7px' }}>
            {data.mechanic.split(' ')[0]}
          </span>
        )}
      </div>
    );
  }

  if (data.type === 'Field') {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <span style={{ fontSize: '20px', opacity: 0.5, color }}>{sym}</span>
      </div>
    );
  }

  if (data.type === 'Equation' || data.type === 'Theorem') {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <span style={{ fontSize: '16px', opacity: 0.7, color: '#a78bfa' }}>
          {data.type === 'Theorem' ? '≡' : '∫'}
        </span>
      </div>
    );
  }

  if (data.type === 'LabTech') {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <span style={{ fontSize: '18px', opacity: 0.7, color }}>⚙</span>
      </div>
    );
  }

  return null;
}

export function CardDetail({ card, onClose }: { card: CardData; onClose?: () => void }) {
  const colors = FIELD_COLORS[card.primaryField ?? 'default'] ?? FIELD_COLORS.default;
  return (
    <div className={cn('rounded-xl border-2 p-4 bg-gradient-to-b shadow-2xl', colors.bg, colors.border)} style={{ minWidth: 280, maxWidth: 320 }}>
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-bold text-white text-lg leading-tight">{card.name}</h3>
        {onClose && <button onClick={onClose} className="text-gray-400 hover:text-white ml-2">✕</button>}
      </div>
      <div className="mb-2"><CostBadge cost={card.cost} /></div>
      <div className="flex gap-2 mb-2">
        <span className={cn('text-xs font-semibold px-2 py-0.5 rounded', colors.text, 'bg-black/40')}>
          {card.type === 'LabTech' ? `Lab Tech — ${card.subtype}` : card.type}
        </span>
        {card.mechanic && (
          <span className="text-xs px-2 py-0.5 rounded bg-purple-900/50 text-purple-300 font-semibold">{card.mechanic}</span>
        )}
        {card.rarity && (
          <span className={cn('text-xs px-2 py-0.5 rounded bg-black/40', rarityColor(card.rarity))}>{card.rarity}</span>
        )}
      </div>
      {(card.power !== undefined || card.toughness !== undefined) && (
        <div className="text-white text-lg font-bold mb-2">{card.power}/{card.toughness}</div>
      )}
      {card.ability && (
        <div className="text-gray-200 text-sm mb-2 leading-relaxed bg-black/30 p-2 rounded border border-white/10">
          {card.ability}
        </div>
      )}
      {card.backlash && (
        <div className="text-red-300 text-xs mb-2 bg-red-900/20 p-2 rounded border border-red-700/40">
          <span className="font-bold text-red-400">Backlash:</span> {card.backlash}
        </div>
      )}
      {card.flavor && (
        <div className="text-gray-400 text-xs italic border-t border-white/10 pt-2 mt-2">
          {card.flavor}
        </div>
      )}
      <div className="text-gray-500 text-xs mt-2">{card.setName}</div>
    </div>
  );
}
