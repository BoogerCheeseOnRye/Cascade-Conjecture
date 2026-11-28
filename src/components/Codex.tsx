import { startTransition, useEffect, useMemo, useRef, useState } from 'react'
import { CARDS, CASCADES, CARD_TYPES, FIELD_META, RARITY_COLOR } from '../data/cards'
import CardFace from './CardFace'
import ConjectureArt, { artRasterUri } from '../art/ConjectureArt'
import type { CardDef, CardType } from '../types'

const CARD_H = 236
const GAP = 16
const ROW_H = CARD_H + GAP
const PAD_TOP = 24
const BUFFER_ROWS = 1

export default function Codex({ onBack }: { onBack: () => void }) {
  const [type, setType] = useState<'All' | CardType>('All')
  const [cascade, setCascade] = useState('All')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string>(CARDS[0].id)
  const grid = useRef<HTMLDivElement>(null)
  const canvasWindow = useRef<HTMLDivElement>(null)
  const metrics = useRef({ cols: 4, height: 700 })
  const [win, setWin] = useState({ start: 0, end: 24 })


  const selected = CARDS.find((c) => c.id === selectedId) ?? CARDS[0]

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return CARDS.filter((c) => {
      if (type !== 'All' && c.type !== type) return false
      if (cascade !== 'All' && c.cascade !== cascade) return false
      if (!q) return true
      return (
        c.name.toLowerCase().includes(q) ||
        c.text.toLowerCase().includes(q) ||
        c.flavor.toLowerCase().includes(q) ||
        c.math.note.toLowerCase().includes(q) ||
        c.math.formula.toLowerCase().includes(q)
      )
    })
  }, [type, cascade, query])

  const windowFor = (count: number) => {
    const el = grid.current
    if (!el) return { start: 0, end: Math.min(count, 24) }
    const rows = Math.ceil(count / metrics.current.cols)
    const firstRow = Math.max(
      0,
      Math.floor((el.scrollTop - PAD_TOP) / ROW_H) - BUFFER_ROWS,
    )
    const lastRow = Math.min(
      rows,
      Math.ceil((el.scrollTop - PAD_TOP + metrics.current.height) / ROW_H) + BUFFER_ROWS,
    )
    return { start: firstRow * metrics.current.cols, end: lastRow * metrics.current.cols }
  }

  // Decode every card's art while the grid is idle: the first scroll pass used
  // to stall 50–80 ms per row waiting on image decode.
  useEffect(() => {
    const preload = () => {
      for (const card of CARDS) {
        const img = new Image()
        img.src = artRasterUri(card.math.viz, card.id, FIELD_META[card.field].color, card.cascade)
        void img.decode?.().catch(() => {})
      }
    }
    const hasIdle = typeof window.requestIdleCallback === 'function'
    const id = hasIdle ? window.requestIdleCallback(preload, { timeout: 1500 }) : window.setTimeout(preload, 120)
    return () => {
      if (hasIdle) window.cancelIdleCallback(id)
      else window.clearTimeout(id)
    }
  }, [])

  // Measure the real column count and viewport; the window follows both.
  useEffect(() => {
    const el = grid.current
    if (!el) return
    const measure = () => {
      const template = getComputedStyle(canvasWindow.current ?? el).gridTemplateColumns
      metrics.current = {
        cols: template.split(' ').filter(Boolean).length || 1,
        height: el.clientHeight,
      }
      setWin(windowFor(filtered.length))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Only re-render when the visible row window actually moves (every 252px),
  // not on every scroll frame.
  useEffect(() => {
    const el = grid.current
    if (!el) return
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const next = windowFor(filtered.length)
        // Interruptible: mounting the next row must never cost a dropped frame.
        startTransition(() => {
          setWin((w) => (w.start === next.start && w.end === next.end ? w : next))
        })
      })
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [filtered.length]) // eslint-disable-line react-hooks/exhaustive-deps

  // Filters can shrink the list; jump back to the top when they do.
  useEffect(() => {
    if (grid.current) grid.current.scrollTop = 0
    setWin({ start: 0, end: Math.min(filtered.length, metrics.current.cols * 6) })
    if (!filtered.some((c) => c.id === selectedId) && filtered.length > 0) {
      setSelectedId(filtered[0].id)
    }
  }, [type, cascade, query]) // eslint-disable-line react-hooks/exhaustive-deps

  const rows = Math.ceil(filtered.length / metrics.current.cols)
  const slice = filtered.slice(win.start, win.end)

  return (
    <div className="screen">
      <div className="codex-head">
        <button className="back-btn" onClick={onBack}>
          ← Menu
        </button>
        <h1 className="codex-title">Card Codex</h1>
        <span className="codex-count">{filtered.length} / {CARDS.length}</span>
        <label className="search">
          <span className="icon">⌕</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cards, text, mathematics…"
            aria-label="Search cards"
          />
        </label>
      </div>

      <div className="filters">
        {(['All', ...CARD_TYPES] as const).map((t) => (
          <button
            key={t}
            className={`chip ${type === t ? 'active' : ''}`}
            onClick={() => setType(t as 'All' | CardType)}
          >
            {t === 'All' ? 'All types' : t}
          </button>
        ))}
        <span className="sep" />
        <button
          className={`chip ${cascade === 'All' ? 'active' : ''}`}
          onClick={() => setCascade('All')}
        >
          All cascades
        </button>
        {CASCADES.map((c) => (
          <button
            key={c}
            className={`chip ${cascade === c ? 'active' : ''}`}
            onClick={() => setCascade(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="codex-body">
        <div className="card-grid" ref={grid}>
          <div className="codex-canvas" style={{ height: rows * ROW_H + 40 }}>
            <div
              className="codex-window"
              ref={canvasWindow}
              style={{ top: `${win.start / metrics.current.cols * ROW_H}px` }}
            >
              {slice.map((card) => (
                <CardFace
                  key={card.id}
                  card={card}
                  size="lg"
                  selected={card.id === selectedId}
                  onClick={() => setSelectedId(card.id)}
                  title={`${card.name} — ${card.math.formula}`}
                  rasterArt
                />
              ))}
              {filtered.length === 0 && (
                <div className="detail-empty" style={{ gridColumn: '1 / -1' }}>
                  Nothing in this corner of the multiverse.
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="card-detail">
          <CodexDetail card={selected} />
        </aside>
      </div>
    </div>
  )
}

function CodexDetail({ card }: { card: CardDef }) {
  const meta = FIELD_META[card.field]
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <CardFace card={card} size="xl" />

      <div style={{ width: '100%', marginTop: 20 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <span className="chip" style={{ color: meta.color, borderColor: `${meta.color}55` }}>
            {meta.symbol} {card.field}
          </span>
          <span className="chip">{card.type}</span>
          <span className="chip" style={{ color: RARITY_COLOR[card.rarity] }}>
            {card.rarity}
          </span>
        </div>

        <div style={{ marginTop: 14, fontSize: 12, color: 'var(--ink-mute)' }}>{card.cascade}</div>

        <div
          style={{
            marginTop: 14,
            padding: 14,
            border: '1px solid var(--line)',
            borderRadius: 12,
            background: '#0a0d16',
            fontSize: 12.5,
            lineHeight: 1.6,
            color: '#c8d0e4',
          }}
        >
          {card.text}
        </div>

        {card.infinite && (
          <div style={{ marginTop: 10, fontSize: 11.5, color: '#ffc857' }}>
            ∞ Infinite — counts toward Ascension. Five triggers wins the game.
          </div>
        )}

        <div className="math-panel" style={{ ['--tag' as string]: meta.color }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>
            The mathematics
          </div>
          <div className="math-formula">{card.math.formula}</div>
          <div className="math-note">{card.math.note}</div>
          <div
            style={{
              marginTop: 12,
              height: 92,
              borderRadius: 8,
              overflow: 'hidden',
              border: '1px solid var(--line-soft)',
              background: '#06080f',
            }}
          >
            <ConjectureArt viz={card.math.viz} seed={`${card.id}-detail`} color={meta.color} />
          </div>
        </div>

        <div
          style={{
            marginTop: 14,
            fontSize: 12,
            fontStyle: 'italic',
            color: 'var(--ink-mute)',
            lineHeight: 1.6,
          }}
        >
          {card.flavor}
        </div>
      </div>
    </div>
  )
}
