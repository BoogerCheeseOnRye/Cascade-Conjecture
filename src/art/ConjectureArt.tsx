import { useMemo } from 'react'
import { memo } from 'react'
import type { VizKey } from '../types'
import { drawGenerative, isGenerative } from './generative'

/** Deterministic PRNG so a card always looks the same. */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hash(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const n = (v: number) => Math.round(v * 10) / 10

interface Ctx {
  r: () => number
  c: string
  lite: string
  dark: string
  id: string
}

const dot = (x: number, y: number, rad: number, fill: string, op = 0.9) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rad)}" fill="${fill}" opacity="${op}"/>`

const seg = (x1: number, y1: number, x2: number, y2: number, stroke: string, w = 1, op = 0.8) =>
  `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${stroke}" stroke-width="${w}" opacity="${op}" stroke-linecap="round"/>`

const ring = (x: number, y: number, rad: number, stroke: string, w = 1, op = 0.7, dash = '') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rad)}" fill="none" stroke="${stroke}" stroke-width="${w}" opacity="${op}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`

const path = (d: string, stroke: string, w = 1, op = 0.85, fill = 'none') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" opacity="${op}" stroke-linejoin="round" stroke-linecap="round"/>`

const txt = (x: number, y: number, s: string, fill: string, size = 9, op = 0.75, anchor = 'middle') =>
  `<text x="${n(x)}" y="${n(y)}" fill="${fill}" font-size="${size}" opacity="${op}" text-anchor="${anchor}" font-family="ui-monospace, monospace" font-weight="700">${s}</text>`

function grid(ctx: Ctx, step = 20, op = 0.08) {
  let out = ''
  for (let x = step; x < 200; x += step) out += seg(x, 0, x, 120, ctx.lite, 0.5, op)
  for (let y = step; y < 120; y += step) out += seg(0, y, 200, y, ctx.lite, 0.5, op)
  return out
}

const FRONTIER_VIZ: VizKey[] = ['euler', 'gauss', 'tiling', 'lorentz', 'twins', 'lensing']

/** Geometry/Relativity expansion art: six new mathematical objects. */
function drawFrontier(viz: VizKey, ctx: Ctx): string {
  const { c, lite } = ctx
  switch (viz) {
    case 'euler': {
      let s = grid(ctx, 20, 0.05)
      const cx = 100
      const cy = 58
      const R = 40
      const outer = Array.from({ length: 5 }, (_, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
        return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]
      })
      const inner = outer.map(([x, y]) => [cx + (x - cx) * 0.6, cy + (y - cy) * 0.6])
      for (let i = 0; i < 5; i++) {
        s += seg(outer[i][0], outer[i][1], outer[(i + 1) % 5][0], outer[(i + 1) % 5][1], lite, 0.9, 0.55)
        s += seg(inner[i][0], inner[i][1], inner[(i + 1) % 5][0], inner[(i + 1) % 5][1], c, 0.8, 0.5)
        s += seg(outer[i][0], outer[i][1], inner[i][0], inner[i][1], lite, 0.5, 0.3)
      }
      s += dot(cx, cy, 2.6, c, 0.9)
      s += txt(cx, 16, 'χ', c, 11, 0.85)
      s += txt(cx, 106, 'V − E + F = 2', lite, 9, 0.8)
      return s
    }
    case 'gauss': {
      let s = grid(ctx, 20, 0.04)
      s += path('M 24 96 Q 100 40 176 96', lite, 1.2, 0.7)
      s += path('M 24 30 Q 100 86 176 30', c, 1.2, 0.7)
      s += path('M 66 80 Q 100 56 134 80', lite, 0.8, 0.45)
      s += path('M 66 44 Q 100 68 134 44', lite, 0.8, 0.45)
      s += seg(100, 24, 100, 96, c, 0.9, 0.35)
      s += ring(100, 60, 3, c, 1, 0.85)
      s += dot(100, 32, 2, lite, 0.7)
      s += dot(100, 88, 2, lite, 0.7)
      s += txt(100, 106, 'K = 1/(r₁r₂) &lt; 0', lite, 9, 0.8)
      return s
    }
    case 'tiling': {
      let s = ''
      const pent = (x: number, y: number, rad: number, stroke: string, op: number) => {
        const pts: string[] = []
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
          pts.push(`${n(x + Math.cos(a) * rad)},${n(y + Math.sin(a) * rad)}`)
        }
        return `<polygon points="${pts.join(' ')}" fill="none" stroke="${stroke}" stroke-width="0.9" opacity="${op}"/>`
      }
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 5; col++) {
          const x = 32 + col * 34 + (row % 2) * 17
          const y = 30 + row * 34
          s += pent(x, y, 19, (row + col) % 3 === 0 ? c : lite, 0.32 + ((row + col) % 4) * 0.1)
        }
      }
      s += txt(100, 106, 'no translation period', lite, 9, 0.75)
      return s
    }
    case 'lorentz': {
      let s = grid(ctx, 20, 0.05)
      const x0 = 32
      const y0 = 98
      const w = 132
      const h = 70
      s += seg(x0, y0, x0 + w + 6, y0, lite, 0.8, 0.35)
      s += seg(x0, y0, x0, y0 - h - 6, lite, 0.8, 0.35)
      let d = ''
      for (let i = 0; i <= 40; i++) {
        const v = (i / 40) * 0.94
        const g = 1 / Math.sqrt(1 - v * v)
        const px = x0 + v * w
        const py = y0 - Math.min(1, (g - 1) / 2.2) * h
        d += `${i === 0 ? 'M' : 'L'} ${n(px)} ${n(py)} `
      }
      s += path(d, c, 1.5, 0.85)
      s += `<line x1="${x0 + w}" y1="${y0}" x2="${x0 + w}" y2="${y0 - h}" stroke="${lite}" stroke-width="0.7" stroke-dasharray="3 3" opacity="0.5"/>`
      s += txt(x0 + w + 2, y0 - h - 2, 'γ', c, 10, 0.85, 'end')
      s += txt(74, 106, 'v → c', lite, 9, 0.75)
      return s
    }
    case 'twins': {
      let s = grid(ctx, 20, 0.05)
      s += seg(100, 106, 100, 14, lite, 0.6, 0.22)
      s += seg(26, 78, 174, 78, lite, 0.6, 0.22)
      s += path('M 100 100 L 100 22', c, 1.6, 0.85)
      s += path('M 100 100 L 154 54 L 100 22', lite, 1.4, 0.8)
      s += dot(100, 100, 2.8, c, 0.9)
      s += dot(100, 22, 2.8, c, 0.9)
      s += txt(86, 44, 'τ', c, 10, 0.85)
      s += txt(140, 62, 'γτ', lite, 9, 0.7)
      s += txt(100, 108, 'Δτ &lt; Δt', lite, 9, 0.75)
      return s
    }
    case 'lensing': {
      let s = grid(ctx, 20, 0.04)
      s += ring(100, 60, 30, lite, 1.1, 0.75)
      s += ring(100, 60, 34, lite, 0.6, 0.3)
      s += dot(100, 60, 10, c, 0.18)
      s += ring(100, 60, 10, c, 1, 0.75)
      s += path('M 22 32 Q 78 44 100 60', lite, 0.8, 0.45)
      s += path('M 100 60 Q 122 76 178 88', lite, 0.8, 0.45)
      s += path('M 22 88 Q 78 76 100 60', lite, 0.8, 0.45)
      s += path('M 100 60 Q 122 44 178 32', lite, 0.8, 0.45)
      s += txt(100, 106, 'θ ≈ 4GM/(c²b)', lite, 9, 0.78)
      return s
    }
    default:
      return ''
  }
}


const BESPOKE_VIZ: VizKey[] = [
  'scribble', 'blur', 'bubble', 'harvest', 'echo', 'growth', 'breakbar', 'forger',
  'collapse', 'distiller', 'warp', 'eigenstate', 'shears', 'projector', 'ignition',
  'siphon', 'loop', 'dilation', 'sink', 'boundary', 'contradiction',
]

/** One drawing per card: no two cards share a graphic. */
function drawBespoke(viz: VizKey, ctx: Ctx): string {
  const { c, lite } = ctx
  switch (viz) {
    case 'scribble': {
      let s = grid(ctx, 20, 0.03)
      for (let i = 0; i < 8; i++) {
        let d = ''
        const base = 22 + i * 11
        for (let x = 16; x <= 184; x += 7) {
          const y = base + Math.sin((x + i * 17) / 10) * 5 + Math.cos(x / 23) * 3
          d += `${x === 16 ? 'M' : 'L'} ${n(x)} ${n(y)} `
        }
        s += path(d, i % 3 === 0 ? c : lite, 0.9, 0.28 + (i % 4) * 0.1)
      }
      s += txt(100, 110, '|ψ|²', lite, 9, 0.7)
      return s
    }
    case 'blur': {
      let s = seg(34, 58, 166, 58, lite, 0.8, 0.22)
      for (let i = 0; i < 9; i++) {
        const off = i - 4
        s += dot(100 + off * 10, 58 + off * 1.5, 6 - Math.abs(off) * 0.8, c, 0.05 + (4 - Math.abs(off)) * 0.045)
      }
      s += dot(100, 58, 2.6, c, 0.95)
      s += txt(100, 106, 'σx · σp', lite, 9, 0.65)
      return s
    }
    case 'bubble': {
      let s = grid(ctx, 24, 0.03)
      const bubbles: [number, number, number][] = [
        [38, 86, 9], [62, 64, 6], [86, 88, 12], [112, 54, 5],
        [130, 78, 8], [154, 44, 4], [166, 92, 7], [52, 34, 4], [148, 66, 10],
      ]
      for (const [x, y, rad] of bubbles) {
        s += ring(x, y, rad, lite, 0.9, 0.45)
        s += ring(x - rad * 0.3, y - rad * 0.35, rad * 0.28, c, 0.8, 0.4)
      }
      s += txt(100, 112, 'virtual pairs', lite, 9, 0.6)
      return s
    }
    case 'harvest': {
      let s = grid(ctx, 20, 0.035)
      for (let i = 0; i < 5; i++) {
        const y = 24 + i * 18
        s += path(`M 20 ${y} Q 100 ${y + 10} 180 ${y}`, lite, 0.9, 0.35)
      }
      for (const [x, y] of [[70, 44], [128, 62], [96, 86]] as [number, number][]) {
        s += dot(x, y, 2.4, c, 0.85)
        s += dot(x + 8, y + 6, 2.4, c, 0.5)
        s += seg(x, y, x + 8, y + 6, lite, 0.7, 0.35)
      }
      s += txt(100, 112, 'pair production', lite, 9, 0.6)
      return s
    }
    case 'echo': {
      let s = ''
      for (let i = 0; i < 6; i++) {
        const k = 1 - i * 0.14
        const x = 100 - 62 * k
        const y = 60 - 40 * k
        s += `<rect x="${n(x)}" y="${n(y)}" width="${n(124 * k)}" height="${n(80 * k)}" fill="none" stroke="${i === 0 ? c : lite}" stroke-width="${1.1 - i * 0.1}" opacity="${0.6 - i * 0.07}" transform="rotate(${i * 3} 100 60)"/>`
      }
      s += txt(100, 112, 'self-similar', lite, 9, 0.6)
      return s
    }
    case 'growth': {
      let s = grid(ctx, 24, 0.03)
      const grow = (x: number, y: number, len: number, ang: number, depth: number) => {
        if (depth === 0) return
        const x2 = x + Math.cos(ang) * len
        const y2 = y + Math.sin(ang) * len
        s += seg(x, y, x2, y2, depth > 2 ? c : lite, 1.2 - depth * 0.15, 0.7 - depth * 0.1)
        grow(x2, y2, len * 0.72, ang - 0.55, depth - 1)
        grow(x2, y2, len * 0.72, ang + 0.55, depth - 1)
      }
      grow(100, 110, 26, -Math.PI / 2, 4)
      s += txt(100, 16, 'L-system', lite, 8.5, 0.55)
      return s
    }
    case 'breakbar': {
      let s = seg(24, 62, 176, 62, c, 3, 0.5)
      s += path('M 92 48 L 104 60 L 96 68 L 108 76', lite, 1.6, 0.9)
      for (let i = 0; i < 4; i++) {
        s += `<rect x="${n(112 + i * 14)}" y="${n(46 + (i % 2) * 12)}" width="9" height="5" fill="none" stroke="${lite}" stroke-width="0.8" opacity="${0.5 - i * 0.08}" transform="rotate(${i * 22} ${112 + i * 14} 48)"/>`
      }
      s += txt(100, 104, 'A ∧ ¬A', lite, 9, 0.7)
      s += txt(100, 24, '⊥', c, 12, 0.8)
      return s
    }
    case 'forger': {
      let s = grid(ctx, 24, 0.03)
      for (let i = 0; i < 7; i++) {
        const h = [8, 16, 28, 40, 26, 14, 6][i]
        s += `<rect x="${n(40 + i * 17)}" y="${n(92 - h)}" width="10" height="${h}" fill="${lite}" opacity="0.18"/>`
      }
      let d = 'M 26 92'
      for (let i = 0; i <= 30; i++) {
        const x = 26 + i * 5
        const y = 92 - Math.exp(-((i - 15) * (i - 15)) / 28) * 54
        d += ` L ${n(x)} ${n(y)} `
      }
      s += path(d, c, 1.4, 0.85)
      s += txt(100, 110, 'P(h | data)', lite, 8.5, 0.6)
      return s
    }
    case 'collapse': {
      let s = grid(ctx, 24, 0.03)
      let d = ''
      for (let i = 0; i <= 60; i++) {
        const x = 18 + i * 2.7
        const amp = 18 * (1 - i / 60) + 1
        const y = 60 + Math.sin(i / 2.2) * amp
        d += `${i === 0 ? 'M' : 'L'} ${n(x)} ${n(y)} `
      }
      s += path(d, lite, 1.1, 0.7)
      s += seg(122, 24, 122, 96, c, 1.4, 0.9)
      s += seg(127, 40, 127, 80, c, 1, 0.5)
      s += txt(100, 112, 'coherence → 0', lite, 8.5, 0.6)
      return s
    }
    case 'distiller': {
      let s = path('M 48 22 L 152 22 L 112 76 L 88 76 Z', c, 1.2, 0.6)
      for (let i = 0; i < 3; i++) s += path(`M ${58 + i * 26} 30 Q ${70 + i * 26} 44 ${64 + i * 26} 60`, lite, 0.9, 0.5)
      s += seg(100, 76, 100, 100, lite, 1, 0.6)
      s += dot(100, 104, 3, c, 0.9)
      s += txt(100, 116, '|λ⟩', lite, 9, 0.65)
      return s
    }
    case 'warp': {
      let s = ''
      for (let i = 0; i <= 8; i++) {
        const x = 10 + i * 22.5
        let d = ''
        for (let j = 0; j <= 12; j++) {
          const y = j * 10
          const dx = -34 * Math.exp(-((x - 100) * (x - 100) + (y - 62) * (y - 62)) / 1400)
          d += `${j === 0 ? 'M' : 'L'} ${n(x + dx)} ${n(y)} `
        }
        s += path(d, i === 4 ? c : lite, i === 4 ? 1.2 : 0.8, i === 4 ? 0.75 : 0.3)
      }
      for (let j = 0; j <= 8; j++) {
        const y = j * 14 + 6
        let d = ''
        for (let i = 0; i <= 20; i++) {
          const x = i * 9.5
          const dy = 26 * Math.exp(-((x - 100) * (x - 100) + (y - 62) * (y - 62)) / 1400)
          d += `${i === 0 ? 'M' : 'L'} ${n(x)} ${n(y + dy)} `
        }
        s += path(d, lite, 0.7, 0.22)
      }
      s += txt(100, 116, 'gμν', c, 9, 0.75)
      return s
    }
    case 'eigenstate': {
      let s = ''
      for (let i = 0; i < 3; i++) s += `<rect x="${n(30 + i * 20)}" y="24" width="14" height="72" fill="${lite}" opacity="0.1"/>`
      s += seg(30, 60, 90, 60, c, 1.2, 0.8)
      s += seg(118, 24, 118, 96, c, 1.6, 0.95)
      s += seg(124, 32, 124, 88, lite, 0.9, 0.4)
      s += txt(100, 112, 'Σ cᵢ|φᵢ⟩ → |φ⟩', lite, 8, 0.6)
      return s
    }
    case 'shears': {
      let s = seg(40, 100, 84, 52, lite, 1, 0.55)
      s += seg(84, 52, 72, 24, lite, 0.9, 0.45)
      s += seg(84, 52, 104, 30, lite, 0.9, 0.45)
      s += seg(84, 52, 96, 66, lite, 0.9, 0.45)
      s += path('M 120 30 L 156 86', c, 1.6, 0.9)
      s += path('M 120 86 L 156 30', c, 1.6, 0.9)
      s += dot(104, 30, 2.2, lite, 0.8)
      s += txt(100, 112, 'prune branches', lite, 8.5, 0.6)
      return s
    }
    case 'projector': {
      let s = dot(36, 60, 4, c, 0.9)
      s += path('M 40 56 L 150 26 L 150 94 L 40 64 Z', lite, 0.9, 0.25, `${c}18`)
      s += seg(150, 26, 172, 26, c, 1.4, 0.8)
      s += seg(150, 94, 172, 94, c, 1.4, 0.8)
      s += `<rect x="160" y="26" width="8" height="68" fill="none" stroke="${lite}" stroke-width="1" opacity="0.7"/>`
      for (let i = 0; i < 5; i++) s += dot(162, 34 + i * 14, 1.4, lite, 0.6)
      s += txt(100, 112, 'bulk → boundary', lite, 8.5, 0.6)
      return s
    }
    case 'ignition': {
      let s = ring(100, 60, 34, lite, 0.9, 0.4, '4 4')
      s += ring(100, 60, 22, c, 1.1, 0.6)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        s += seg(100 + Math.cos(a) * 44, 60 + Math.sin(a) * 44, 100 + Math.cos(a) * 28, 60 + Math.sin(a) * 28, lite, 0.9, 0.45)
      }
      s += dot(100, 60, 5, c, 0.9)
      s += txt(100, 112, 'R → 0', lite, 8.5, 0.6)
      return s
    }
    case 'siphon': {
      let s = ''
      for (let i = 0; i < 4; i++) s += path(`M 30 ${86 + i * 6} Q 100 ${72 + i * 8} 170 ${86 + i * 6}`, lite, 0.8, 0.25)
      s += seg(96, 24, 96, 74, c, 2, 0.8)
      s += seg(104, 24, 104, 74, c, 2, 0.8)
      for (let i = 0; i < 5; i++) s += dot(100 + (i % 2 ? 4 : -4), 66 - i * 8, 1.8, lite, 0.6)
      s += txt(100, 114, 'E₀ ≠ 0', lite, 8.5, 0.65)
      return s
    }
    case 'loop': {
      let s = path('M 100 26 C 136 26 148 46 148 60 C 148 78 128 92 100 92 C 72 92 52 78 52 60 C 52 46 64 26 100 26', c, 1.4, 0.8)
      s += path('M 100 40 C 122 40 132 50 132 60 C 132 72 118 80 100 80 C 82 80 68 72 68 60 C 68 50 78 40 100 40', lite, 1, 0.45)
      s += `<polygon points="100,18 92,30 108,30" fill="${c}" opacity="0.85"/>`
      s += txt(100, 112, 'f(f(f(…)))', lite, 8.5, 0.65)
      return s
    }
    case 'dilation': {
      let s = ring(62, 58, 26, c, 1.2, 0.8)
      s += ring(142, 58, 26, lite, 1.2, 0.6)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2
        s += seg(62 + Math.cos(a) * 20, 58 + Math.sin(a) * 20, 62 + Math.cos(a) * 26, 58 + Math.sin(a) * 26, c, 0.8, 0.6)
      }
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2
        s += seg(142 + Math.cos(a) * 20, 58 + Math.sin(a) * 20, 142 + Math.cos(a) * 26, 58 + Math.sin(a) * 26, lite, 0.9, 0.5)
      }
      s += seg(90, 58, 114, 58, lite, 1, 0.4)
      s += txt(100, 104, 'Δt = γΔτ', lite, 8.5, 0.65)
      return s
    }
    case 'sink': {
      let s = ''
      for (let i = 0; i < 4; i++) s += ring(100, 64, 12 + i * 10, lite, 0.8, 0.3 - i * 0.05)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        const x = 100 + Math.cos(a) * 52
        const y = 64 + Math.sin(a) * 40
        s += seg(x, y, 100 + Math.cos(a) * 22, 64 + Math.sin(a) * 17, lite, 0.9, 0.35)
        s += dot(x, y, 1.6, lite, 0.5)
      }
      s += dot(100, 64, 4, c, 0.8)
      s += txt(100, 112, 'dS > 0', lite, 8.5, 0.65)
      return s
    }
    case 'boundary': {
      let s = `<rect x="30" y="26" width="70" height="68" fill="none" stroke="${lite}" stroke-width="1" opacity="0.5" transform="rotate(-8 65 60)"/>`
      s += seg(100, 60, 156, 60, lite, 0.9, 0.35)
      for (let i = 0; i < 4; i++) s += seg(100, 60, 150, 34 + i * 18, lite, 0.7, 0.25)
      s += `<rect x="150" y="24" width="30" height="72" fill="none" stroke="${c}" stroke-width="1.3" opacity="0.85"/>`
      s += txt(100, 114, 'S = A/4G', lite, 8.5, 0.6)
      return s
    }
    case 'contradiction': {
      let s = path('M 34 40 L 86 60 L 34 80', c, 1.4, 0.8)
      s += path('M 166 40 L 114 60 L 166 80', lite, 1.4, 0.7)
      s += seg(92, 52, 108, 68, c, 1.6, 0.9)
      s += seg(108, 52, 92, 68, c, 1.6, 0.9)
      s += txt(100, 104, 'P ⇒ ⊥', lite, 9, 0.7)
      s += txt(100, 22, '¬P', lite, 9, 0.55)
      return s
    }
    default:
      return ''
  }
}

/** Each key draws the real object, not a decoration. */
function draw(viz: VizKey, ctx: Ctx): string {
  const { r, c, lite, id } = ctx
  if (isGenerative(viz)) return drawGenerative(viz, ctx)
  if (FRONTIER_VIZ.includes(viz)) return drawFrontier(viz, ctx)
  if (BESPOKE_VIZ.includes(viz)) return drawBespoke(viz, ctx)
  switch (viz) {
    case 'uncertainty': {
      let s = grid(ctx, 24, 0.06)
      s += seg(12, 100, 188, 100, lite, 1, 0.35)
      s += seg(20, 112, 20, 10, lite, 1, 0.35)
      s += txt(180, 112, 'x', lite, 9, 0.5, 'end')
      s += txt(10, 16, 'p', lite, 9, 0.5, 'start')
      // hyperbola branches: x*p = const
      for (const sign of [1, -1]) {
        let d = ''
        for (let i = 0; i <= 40; i++) {
          const x = 24 + i * 4
          const p = 60 / (x - 100 + sign * 2) + 62
          if (p > 4 && p < 116) d += (d ? ' L' : 'M') + n(x) + ',' + n(p)
        }
        if (d) s += path(d, lite, 1.6, 0.85)
      }
      // fuzzy blob = a state
      for (let i = 0; i < 34; i++) {
        const a = r() * Math.PI * 2
        const rad = Math.pow(r(), 0.7) * 22
        s += dot(130 + Math.cos(a) * rad * 1.5, 56 + Math.sin(a) * rad * 0.55, 0.9 + r() * 1.4, lite, 0.15 + r() * 0.4)
      }
      s += ring(130, 56, 26, c, 1, 0.5, '3 4')
      s += txt(150, 22, 'Δx·Δp ≥ ħ/2', lite, 8, 0.55)
      return s
    }

    case 'entangle': {
      let s = grid(ctx, 25, 0.05)
      s += ring(48, 62, 20, c, 1.4, 0.9)
      s += ring(152, 62, 20, c, 1.4, 0.9)
      s += dot(48, 62, 4, lite, 1)
      s += dot(152, 62, 4, lite, 1)
      s += seg(48, 50, 48, 34, lite, 2, 0.9)
      s += seg(152, 74, 152, 90, lite, 2, 0.9)
      let wave = 'M48,62'
      for (let x = 48; x <= 152; x += 3) {
        wave += ` L${x},${62 + Math.sin((x - 48) / 8) * 8 * Math.sin(((x - 48) / 104) * Math.PI)}`
      }
      s += path(wave, lite, 1.1, 0.55)
      for (let i = 0; i < 16; i++) {
        s += dot(30 + r() * 140, 30 + r() * 64, 0.8 + r(), c, 0.2 + r() * 0.3)
      }
      s += txt(48, 28, '↑', lite, 11, 0.9)
      s += txt(152, 100, '↓', lite, 11, 0.9)
      s += txt(100, 16, '|↑↓⟩ − |↓↑⟩', lite, 8, 0.5)
      return s
    }

    case 'schrodinger': {
      let s = grid(ctx, 20, 0.06)
      s += `<rect x="42" y="24" width="116" height="76" rx="6" fill="none" stroke="${lite}" stroke-width="1.2" opacity="0.4"/>`
      s += ring(84, 62, 26, c, 1.2, 0.55, '4 4')
      s += ring(116, 62, 26, c, 1.2, 0.55, '4 4')
      s += dot(84, 62, 3.4, lite, 0.8)
      s += dot(116, 62, 3.4, lite, 0.8)
      s += txt(78, 112, 'alive', lite, 8, 0.5)
      s += txt(126, 112, 'dead', lite, 8, 0.5)
      s += `<rect x="66" y="104" width="24" height="3" fill="${c}" opacity="0.8"/>`
      s += `<rect x="108" y="104" width="24" height="3" fill="${c}" opacity="0.35"/>`
      s += txt(100, 16, '|ψ⟩ = α|alive⟩ + β|dead⟩', lite, 8, 0.55)
      return s
    }

    case 'tunneling': {
      let s = grid(ctx, 25, 0.05)
      s += `<rect x="92" y="18" width="16" height="84" fill="${c}" opacity="0.25"/>`
      s += seg(100, 18, 100, 102, c, 1.4, 0.7)
      let w = 'M8,60'
      for (let x = 8; x <= 92; x += 2) {
        w += ` L${x},${60 + Math.sin(x / 5) * 13}`
      }
      s += path(w, lite, 1.6, 0.9)
      let w2 = 'M108,60'
      for (let x = 108; x <= 192; x += 2) {
        const decay = Math.exp(-(x - 108) / 30)
        w2 += ` L${x},${60 + Math.sin(x / 5) * 13 * decay}`
      }
      s += path(w2, lite, 1.4, 0.65)
      s += txt(100, 112, 'T ≈ e^(−2κL)', lite, 8, 0.55)
      return s
    }

    case 'godel': {
      let s = grid(ctx, 22, 0.05)
      for (let i = 0; i < 5; i++) {
        const y = 16 + i * 18
        s += `<rect x="26" y="${y}" width="${120 - i * 12}" height="11" rx="2" fill="${c}" opacity="${0.28 - i * 0.03}"/>`
        s += seg(30, y + 5.5, 30 + 24 + i * 9, y + 5.5, lite, 1, 0.35)
      }
      s += `<rect x="26" y="106" width="30" height="10" rx="2" fill="none" stroke="${lite}" stroke-width="1" stroke-dasharray="3 3" opacity="0.7"/>`
      s += txt(41, 113.5, 'G?', lite, 7, 0.8)
      s += path('M150,100 C176,96 176,32 152,26 C132,22 130,60 148,64', lite, 1.3, 0.7)
      s += `<polygon points="148,64 142,58 154,57" fill="${lite}" opacity="0.7"/>`
      s += txt(164, 46, '¬Prov', lite, 7, 0.6)
      return s
    }

    case 'turing': {
      let s = grid(ctx, 20, 0.05)
      for (let i = 0; i < 9; i++) {
        const x = 20 + i * 18
        s += `<rect x="${x}" y="44" width="18" height="18" fill="none" stroke="${lite}" stroke-width="0.9" opacity="0.45"/>`
        if (i % 3 === 0) s += txt(x + 9, 57, '1', lite, 9, 0.7)
        if (i % 4 === 1) s += txt(x + 9, 57, '0', lite, 9, 0.4)
      }
      s += `<polygon points="74,72 86,72 80,84" fill="${c}" opacity="0.9"/>`
      s += path('M96,53 C124,53 124,33 150,33 C172,33 172,53 156,53', lite, 1.1, 0.5)
      s += txt(150, 28, 'loop', lite, 7, 0.5)
      s += txt(100, 104, 'HALT(P,x) = ?', lite, 9, 0.6)
      return s
    }

    case 'boltzmann': {
      let s = grid(ctx, 22, 0.05)
      for (let i = 0; i < 70; i++) {
        const x = 10 + r() * 120
        const y = 12 + r() * 96
        s += dot(x, y, 0.6 + r() * 1.3, lite, 0.12 + r() * 0.3)
      }
      s += ring(150, 46, 16, c, 1.2, 0.7, '2 3')
      s += ring(150, 46, 9, c, 1.4, 0.9)
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2
        s += seg(150, 46, 150 + Math.cos(a) * 9, 46 + Math.sin(a) * 9, lite, 1, 0.5)
      }
      s += txt(150, 84, 'S = kB ln W', lite, 7.5, 0.6)
      s += txt(60, 108, '∆S ≫ 0', lite, 8, 0.45)
      return s
    }

    case 'decoherence': {
      let s = grid(ctx, 20, 0.05)
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          const diag = i === j
          s += `<rect x="${54 + j * 23}" y="${20 + i * 23}" width="21" height="21" rx="2" fill="${c}" opacity="${diag ? 0.55 : 0.06 + Math.max(0, 0.12 - Math.abs(i - j) * 0.03)}"/>`
          if (!diag) s += seg(56 + j * 23, 21 + i * 23, 73 + j * 23, 39 + i * 23, lite, 0.6, 0.18)
        }
      }
      s += txt(100, 114, 'ρ̂ = Σ pᵢ|i⟩⟨i|', lite, 8, 0.55)
      return s
    }

    case 'manyworlds': {
      let s = grid(ctx, 25, 0.04)
      s += dot(100, 100, 3, lite, 0.9)
      const tips: [number, number][] = []
      for (let i = 0; i < 7; i++) {
        const x = 24 + i * 25
        const y = 18 + (i % 3) * 6
        let d = `M100,100`
        let cx = 100
        let cy = 100
        for (let k = 0; k < 4; k++) {
          const nx = cx + (x - cx) * 0.36 + (r() - 0.5) * 12
          const ny = cy - (cy - y) * 0.34
          d += ` Q${n(cx + (nx - cx) * 0.3)},${n(cy - 8)} ${n(nx)},${n(ny)}`
          cx = nx
          cy = ny
        }
        s += path(d, lite, 0.9, 0.45)
        tips.push([x, y])
      }
      for (const [x, y] of tips) {
        s += dot(x, y, 2, c, 0.85)
        s += ring(x, y, 4.5, c, 0.7, 0.35)
      }
      s += txt(100, 112, 'Σ cᵢ|branchᵢ⟩', lite, 8, 0.5)
      return s
    }

    case 'calabiyau': {
      let s = grid(ctx, 20, 0.04)
      for (let i = 0; i < 4; i++) {
        s += `<ellipse cx="100" cy="62" rx="${58 - i * 8}" ry="${34 - i * 5}" fill="none" stroke="${lite}" stroke-width="${1.1 - i * 0.15}" opacity="${0.5 - i * 0.08}" transform="rotate(${-14 + i * 4} 100 62)"/>`
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2
        const x = 100 + Math.cos(a) * 34
        const y = 62 + Math.sin(a) * 20
        s += ring(x, y, 5, c, 1, 0.7)
        s += dot(x, y, 1.3, lite, 0.8)
      }
      s += ring(100, 62, 6, c, 1.2, 0.9)
      s += txt(100, 114, 'M₁₀ = M₄ × CY₃', lite, 8, 0.55)
      return s
    }

    case 'twistor': {
      let s = grid(ctx, 25, 0.05)
      s += dot(100, 62, 3.2, lite, 1)
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI + 0.2
        s += seg(100 - Math.cos(a) * 90, 62 - Math.sin(a) * 54, 100 + Math.cos(a) * 90, 62 + Math.sin(a) * 54, lite, 0.9, 0.4)
      }
      s += `<ellipse cx="100" cy="62" rx="52" ry="30" fill="none" stroke="${c}" stroke-width="1.2" opacity="0.6" stroke-dasharray="4 4"/>`
      s += txt(100, 114, 'null lines ↔ points', lite, 8, 0.55)
      return s
    }

    case 'ads': {
      let s = grid(ctx, 22, 0.04)
      s += `<circle cx="100" cy="62" r="46" fill="${c}" opacity="0.1"/>`
      s += ring(100, 62, 46, lite, 1.4, 0.8)
      s += ring(100, 62, 30, lite, 0.8, 0.3, '3 4')
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2
        s += seg(100 + Math.cos(a) * 46, 62 + Math.sin(a) * 46, 100 + Math.cos(a) * 16, 62 + Math.sin(a) * 16, c, 0.8, 0.35)
      }
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + 0.3
        s += dot(100 + Math.cos(a) * 46, 62 + Math.sin(a) * 46, 1.8, lite, 0.85)
      }
      s += txt(100, 116, 'bulk ↔ boundary', lite, 8, 0.5)
      return s
    }

    case 'heatdeath': {
      let s = grid(ctx, 24, 0.05)
      s += seg(16, 104, 190, 104, lite, 0.9, 0.4)
      s += seg(20, 108, 20, 10, lite, 0.9, 0.4)
      let p = 'M20,104'
      for (let x = 0; x <= 165; x += 3) {
        const y = 104 - 88 * (1 - Math.exp(-x / 55))
        p += ` L${n(20 + x)},${n(y)}`
      }
      s += path(p, lite, 1.8, 0.9)
      s += seg(20, 20, 190, 20, c, 0.9, 0.4)
      s += txt(168, 24, 'S_max', lite, 7.5, 0.5, 'end')
      for (let i = 0; i < 22; i++) {
        s += dot(22 + r() * 160, 96 - r() * 18, 0.6 + r(), lite, 0.1 + r() * 0.2)
      }
      s += txt(60, 46, 'dS/dt ≥ 0', lite, 8, 0.55, 'start')
      return s
    }

    case 'singularity': {
      let s = ''
      for (let i = 0; i < 7; i++) {
        const scale = Math.pow(0.82, i)
        const w = 184 * scale
        const h = 104 * scale
        const skew = (6 - i) * 1.4
        s += `<rect x="${n(100 - w / 2 + skew)}" y="${n(62 - h / 2)}" width="${n(w)}" height="${n(h)}" fill="none" stroke="${i % 2 ? lite : c}" stroke-width="${1.4 - i * 0.12}" opacity="${0.12 + i * 0.1}" transform="rotate(${(i - 3) * 1.4} 100 62)"/>`
      }
      s += `<circle cx="100" cy="62" r="26" fill="${c}" opacity="0.13"/>`
      s += `<circle cx="100" cy="62" r="9" fill="${lite}" opacity="0.95"/>`
      s += `<circle cx="100" cy="62" r="15" fill="none" stroke="${lite}" stroke-width="0.9" opacity="0.6"/>`
      for (let i = 0; i < 26; i++) {
        const a = r() * Math.PI * 2
        const d = 22 + r() * 70
        s += dot(100 + Math.cos(a) * d, 62 + Math.sin(a) * d * 0.7, 0.6 + r() * 1.2, lite, 0.15 + r() * 0.5)
      }
      s += txt(100, 114, 'd² = 0', lite, 11, 0.75)
      s += txt(34, 24, 'd²', lite, 7, 0.35)
      s += txt(168, 100, 'd²', lite, 7, 0.35)
      return s
    }

    case 'maxwell': {
      let s = grid(ctx, 22, 0.05)
      s += `<rect x="26" y="18" width="148" height="84" rx="4" fill="none" stroke="${lite}" stroke-width="1" opacity="0.4"/>`
      s += seg(100, 18, 100, 46, lite, 1.2, 0.5)
      s += seg(100, 74, 100, 102, lite, 1.2, 0.5)
      s += `<rect x="94" y="46" width="12" height="28" rx="2" fill="${c}" opacity="0.55"/>`
      s += txt(100, 64, 'D', lite, 9, 0.9)
      for (let i = 0; i < 9; i++) {
        s += dot(40 + r() * 48, 26 + r() * 68, 1.6, '#ff7a7a', 0.8)
      }
      for (let i = 0; i < 9; i++) {
        s += dot(112 + r() * 48, 26 + r() * 68, 1.6, lite, 0.5)
      }
      s += txt(60, 112, 'hot', lite, 7, 0.4)
      s += txt(140, 112, 'cold', lite, 7, 0.4)
      return s
    }

    case 'zero': {
      let s = grid(ctx, 16, 0.05)
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 5; j++) {
          const x = 40 + i * 24 + (r() - 0.5) * 2.4
          const y = 26 + j * 17 + (r() - 0.5) * 2.4
          s += dot(x, y, 2.2, lite, 0.55)
          s += ring(x, y, 6, c, 0.6, 0.18)
        }
      }
      s += txt(100, 114, 'T → 0 K : E₀ = ½ħω', lite, 8, 0.55)
      return s
    }

    case 'inflation': {
      let s = grid(ctx, 20, 0.04)
      for (let i = 5; i >= 0; i--) {
        const rad = 12 + i * 14
        s += ring(100 - i * 3, 62, rad, i % 2 ? c : lite, 1.1, 0.16 + i * 0.06)
      }
      s += dot(100, 62, 4, lite, 0.9)
      for (let i = 0; i < 8; i++) {
        const a = r() * Math.PI * 2
        const d = 30 + r() * 55
        s += ring(100 + Math.cos(a) * d, 62 + Math.sin(a) * d * 0.6, 3 + r() * 7, lite, 0.7, 0.3)
      }
      s += txt(100, 116, 'a(t) ∝ e^{Ht}', lite, 8, 0.5)
      return s
    }

    case 'bekenstein': {
      let s = grid(ctx, 18, 0.05)
      for (let i = 0; i < 7; i++) {
        for (let j = 0; j < 5; j++) {
          s += `<rect x="${42 + i * 17}" y="${20 + j * 17}" width="15" height="15" fill="${c}" opacity="${0.06 + r() * 0.28}"/>`
        }
      }
      s += `<rect x="42" y="20" width="117" height="83" fill="none" stroke="${lite}" stroke-width="1.3" opacity="0.8"/>`
      for (let i = 0; i < 5; i++) {
        s += seg(159, 30 + i * 14, 186, 24 + i * 9, lite, 0.7, 0.3)
      }
      s += txt(24, 112, 'S = A/4ℓₚ²', lite, 8, 0.55, 'start')
      return s
    }

    case 'pythagoras': {
      let s = grid(ctx, 20, 0.04)
      // 3-4-5 triangle
      const ax = 66, ay = 90, bx = 126, by = 90, cx = 66, cy = 30
      s += `<polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="${c}" opacity="0.16" stroke="${lite}" stroke-width="1.3"/>`
      s += `<rect x="${ax - 60}" y="${ay}" width="60" height="60" fill="${c}" opacity="0.12" stroke="${lite}" stroke-width="0.8"/>`
      s += `<rect x="${ax}" y="${ay - 60}" width="60" height="60" fill="${c}" opacity="0.12" stroke="${lite}" stroke-width="0.8"/>`
      s += `<polygon points="${bx},${by} ${bx + 42},${by - 48} ${cx + 42},${cy - 48} ${cx},${cy}" fill="${c}" opacity="0.18" stroke="${lite}" stroke-width="0.8"/>`
      s += `<rect x="${ax + 2}" y="${ay - 2}" width="8" height="8" fill="none" stroke="${lite}" stroke-width="0.9" opacity="0.7"/>`
      s += txt(96, 106, 'a² + b² = c²', lite, 8, 0.7)
      return s
    }

    case 'fractal': {
      let s = ''
      const tri = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, depth: number) => {
        if (depth === 0) {
          s += `<polygon points="${n(x1)},${n(y1)} ${n(x2)},${n(y2)} ${n(x3)},${n(y3)}" fill="${c}" opacity="0.22" stroke="${lite}" stroke-width="0.5"/>`
          return
        }
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
        const nx = (x2 + x3) / 2, ny = (y2 + y3) / 2
        const ox = (x1 + x3) / 2, oy = (y1 + y3) / 2
        tri(x1, y1, mx, my, ox, oy, depth - 1)
        tri(mx, my, x2, y2, nx, ny, depth - 1)
        tri(ox, oy, nx, ny, x3, y3, depth - 1)
      }
      tri(100, 14, 22, 106, 178, 106, 4)
      s += txt(100, 118, 'log 3 / log 2 ≈ 1.585', lite, 7, 0.5)
      return s
    }

    case 'mobius': {
      let s = grid(ctx, 25, 0.04)
      let left = ''
      let right = ''
      for (let i = 0; i <= 60; i++) {
        const t = (i / 60) * Math.PI * 2
        const x = 100 + Math.cos(t) * 54
        const y = 62 + Math.sin(t) * 26 + Math.sin(t * 2) * 8
        const w = 12 * Math.cos(t / 2)
        left += (i ? ' L' : 'M') + n(x) + ',' + n(y - w)
        right += (i ? ' L' : 'M') + n(x) + ',' + n(y + w)
      }
      s += path(left, lite, 1.2, 0.8)
      s += path(right, lite, 1.2, 0.8)
      for (let i = 0; i <= 16; i++) {
        const t = (i / 16) * Math.PI * 2
        const x = 100 + Math.cos(t) * 54
        const y = 62 + Math.sin(t) * 26 + Math.sin(t * 2) * 8
        const w = 12 * Math.cos(t / 2)
        s += seg(x, y - w, x, y + w, c, 0.8, 0.4)
      }
      return s
    }

    case 'cantor': {
      let s = ''
      for (let row = 0; row < 5; row++) {
        const count = Math.pow(2, row)
        const segW = 180 / count
        const gap = Math.pow(1 / 3, row) * 180
        for (let i = 0; i < count; i++) {
          const x = 10 + i * segW + (segW - gap) / 2
          s += `<rect x="${n(x)}" y="${n(14 + row * 19)}" width="${n(Math.max(1.2, gap))}" height="8" fill="${c}" opacity="${0.85 - row * 0.1}"/>`
        }
      }
      s += txt(100, 114, 'C = ∩ Cₙ, dim ≈ 0.631', lite, 7.5, 0.55)
      return s
    }

    case 'banach': {
      let s = grid(ctx, 22, 0.04)
      s += ring(52, 62, 24, lite, 1.4, 0.85)
      s += `<circle cx="52" cy="62" r="24" fill="${c}" opacity="0.18"/>`
      s += seg(84, 62, 116, 62, lite, 1.2, 0.6)
      s += `<polygon points="116,62 108,58 108,66" fill="${lite}" opacity="0.8"/>`
      s += ring(146, 44, 18, lite, 1.3, 0.85)
      s += ring(146, 82, 18, lite, 1.3, 0.85)
      s += `<circle cx="146" cy="44" r="18" fill="${c}" opacity="0.18"/>`
      s += `<circle cx="146" cy="82" r="18" fill="${c}" opacity="0.18"/>`
      s += txt(52, 100, '1', lite, 9, 0.6)
      s += txt(146, 114, '2', lite, 9, 0.6)
      return s
    }

    case 'spin': {
      let s = grid(ctx, 25, 0.04)
      const nodes = [
        [100, 60], [60, 34], [140, 34], [46, 82], [154, 82], [100, 98], [76, 14], [124, 14],
      ]
      const edges = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6], [2, 7], [1, 3], [2, 4], [5, 3], [5, 4]]
      for (const [a, b] of edges) {
        s += seg(nodes[a][0], nodes[a][1], nodes[b][0], nodes[b][1], lite, 1, 0.4)
      }
      for (let i = 0; i < nodes.length; i++) {
        s += ring(nodes[i][0], nodes[i][1], i === 0 ? 7 : 4.5, c, 1.2, 0.8)
        s += dot(nodes[i][0], nodes[i][1], i === 0 ? 2.4 : 1.4, lite, 0.9)
      }
      s += txt(100, 116, 'A = 8πγℓₚ²Σ√(j(j+1))', lite, 6.6, 0.5)
      return s
    }

    case 'causal': {
      let s = grid(ctx, 20, 0.04)
      const pts: [number, number][] = []
      for (let i = 0; i < 26; i++) pts.push([20 + r() * 160, 18 + r() * 84])
      for (let i = 0; i < pts.length; i++) {
        for (let j = 0; j < pts.length; j++) {
          if (i === j) continue
          const [x1, y1] = pts[i]
          const [x2, y2] = pts[j]
          if (y2 > y1 + 6 && y2 - y1 < 30 && Math.abs(x2 - x1) < 26) {
            s += seg(x1, y1, x2, y2, lite, 0.5, 0.16)
          }
        }
      }
      for (const [x, y] of pts) s += dot(x, y, 1.3 + r(), c, 0.6)
      s += txt(100, 116, 'locally finite poset', lite, 7.5, 0.45)
      return s
    }

    case 'hilbert': {
      // Hilbert curve, order 3
      const order = 3
      const size = Math.pow(2, order)
      let d = ''
      const step = 180 / size
      const points: [number, number][] = []
      const hilbert = (x: number, y: number, xi: number, yi: number, rot: number) => {
        if (rot === 0) {
          hilbert(x, y, yi, xi, rot + 1)
          hilbert(x + xi, y + yi, xi, yi, rot + 1)
          hilbert(x + xi + yi, y + yi + xi, xi, yi, rot + 1)
          hilbert(x + xi + yi - yi, y + yi + xi - xi, -yi, -xi, rot + 1)
        } else if (rot === 1) {
          hilbert(x, y, xi, yi, rot + 1)
          hilbert(x + xi, y + yi, yi, xi, rot + 1)
          hilbert(x + xi + yi, y + yi + xi, yi, xi, rot + 1)
          hilbert(x + xi + yi - xi, y + yi + xi - yi, -xi, -yi, rot + 1)
        } else {
          points.push([x + xi / 2, y + yi / 2])
        }
      }
      hilbert(0, 0, 1, 1, 0)
      for (let i = 0; i < points.length; i++) {
        const [px, py] = points[i]
        const x = 10 + (px / size) * 180
        const y = 12 + (py / size) * 96
        d += (i ? ' L' : 'M') + n(x) + ',' + n(y)
      }
      let s = grid(ctx, 15, 0.05)
      s += path(d, lite, 1.2, 0.75)
      for (let i = 0; i < 5; i++) {
        s += dot(10 + i * 44, 112, 1.6, c, 0.5)
      }
      s += txt(100, 20, 'ℵ₀ + 1 = ℵ₀', lite, 8, 0.55)
      return s
    }

    case 'zeno': {
      let s = ''
      s += `<rect x="10" y="22" width="180" height="12" fill="${c}" opacity="0.2"/>`
      let x = 10
      let w = 180
      for (let i = 0; i < 7; i++) {
        w /= 2
        s += `<rect x="${n(x)}" y="${n(38 + i * 10)}" width="${n(w)}" height="6" fill="${c}" opacity="${0.9 - i * 0.1}"/>`
        x += w
      }
      s += seg(10, 108, 190, 108, lite, 1, 0.5)
      s += dot(190, 108, 2.4, lite, 0.9)
      s += txt(100, 20, 'Σ 1/2ⁿ = 1', lite, 8, 0.6)
      return s
    }

    case 'russell': {
      let s = grid(ctx, 25, 0.04)
      s += ring(78, 60, 40, lite, 1.2, 0.55)
      s += ring(122, 60, 40, lite, 1.2, 0.55)
      s += `<ellipse cx="100" cy="60" rx="22" ry="40" fill="${c}" opacity="0.22"/>`
      s += txt(100, 58, 'R', lite, 12, 0.8)
      s += txt(100, 74, '∉R', lite, 8, 0.6)
      s += txt(46, 24, 'x ∉ x', lite, 7.5, 0.45)
      s += txt(154, 24, 'x ∈ x', lite, 7.5, 0.45)
      return s
    }

    case 'ackermann': {
      let s = grid(ctx, 22, 0.05)
      s += seg(18, 104, 190, 104, lite, 0.9, 0.4)
      s += seg(20, 108, 20, 10, lite, 0.9, 0.4)
      let p = 'M20,104'
      for (let i = 0; i <= 60; i++) {
        const x = 20 + i * 2.7
        const y = 104 - Math.pow(1.13, i) * 1.1
        if (y < 8) break
        p += ` L${n(x)},${n(y)}`
      }
      s += path(p, lite, 1.8, 0.9)
      s += txt(120, 40, 'A(m,n)', lite, 8, 0.5)
      s += txt(100, 116, 'not primitive recursive', lite, 7.5, 0.5)
      return s
    }

    case 'busybeaver': {
      let s = grid(ctx, 20, 0.05)
      for (let i = 0; i < 6; i++) {
        const h = 10 + Math.pow(1.55, i) * 4
        s += `<rect x="${24 + i * 26}" y="${n(100 - h)}" width="18" height="${n(h)}" fill="${c}" opacity="${0.3 + i * 0.1}"/>`
      }
      s += seg(18, 100, 188, 100, lite, 0.9, 0.5)
      s += txt(100, 116, 'Σ(n) = max halting steps', lite, 7.5, 0.5)
      return s
    }

    case 'prime': {
      let s = ''
      const cols = 10
      let idx = 1
      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < cols; col++) {
          const x = 14 + col * 18
          const y = 14 + row * 16
          const v = idx++
          const isPrime = v > 1 && Array.from({ length: Math.floor(Math.sqrt(v)) }, (_, k) => k + 2).every((d) => v % d !== 0)
          s += `<rect x="${x}" y="${y}" width="14" height="12" rx="1.5" fill="${isPrime ? c : lite}" opacity="${isPrime ? 0.6 : 0.08}"/>`
          s += txt(x + 7, y + 9, String(v), isPrime ? '#fff' : lite, 6.4, isPrime ? 0.9 : 0.35)
        }
      }
      s += txt(100, 118, 'π(x) ~ x / ln x', lite, 7.5, 0.5)
      return s
    }

    case 'lightcone': {
      let s = grid(ctx, 20, 0.04)
      s += seg(20, 60, 180, 60, lite, 0.8, 0.3)
      s += seg(100, 14, 100, 106, lite, 0.8, 0.3)
      s += `<polygon points="100,60 34,14 34,106" fill="${c}" opacity="0.05"/>`
      s += `<polygon points="100,60 166,14 166,106" fill="${c}" opacity="0.05"/>`
      s += seg(100, 60, 34, 14, lite, 1.1, 0.6)
      s += seg(100, 60, 34, 106, lite, 1.1, 0.6)
      s += seg(100, 60, 166, 14, lite, 1.1, 0.6)
      s += seg(100, 60, 166, 106, lite, 1.1, 0.6)
      s += dot(100, 60, 3.4, lite, 1)
      let wl = 'M100,60'
      for (let i = 0; i < 20; i++) {
        wl += ` L${n(100 + i * 2.6)},${n(60 - i * 2.1 + Math.sin(i / 1.6) * 2)}`
      }
      s += path(wl, lite, 1, 0.7)
      s += txt(100, 116, 'ds² = 0 on null rays', lite, 7.4, 0.5)
      return s
    }

    case 'time': {
      let s = grid(ctx, 24, 0.04)
      s += ring(54, 60, 26, lite, 1.2, 0.75)
      s += ring(146, 60, 26, lite, 1.2, 0.75)
      s += seg(54, 60, 54, 42, c, 1.6, 0.9)
      s += seg(54, 60, 68, 66, c, 1.6, 0.9)
      s += seg(146, 60, 146, 46, c, 1.6, 0.9)
      s += seg(146, 60, 154, 62, c, 1.6, 0.9)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2
        s += seg(54 + Math.cos(a) * 22, 60 + Math.sin(a) * 22, 54 + Math.cos(a) * 26, 60 + Math.sin(a) * 26, lite, 0.8, 0.3)
        s += seg(146 + Math.cos(a) * 22, 60 + Math.sin(a) * 22, 146 + Math.cos(a) * 26, 60 + Math.sin(a) * 26, lite, 0.8, 0.3)
      }
      s += txt(54, 100, 't', lite, 8, 0.5)
      s += txt(146, 100, "t'", lite, 8, 0.5)
      s += txt(100, 116, 'γ = 1/√(1−v²/c²)', lite, 7.5, 0.5)
      return s
    }

    case 'supertask': {
      let s = grid(ctx, 22, 0.04)
      s += seg(10, 62, 190, 62, lite, 1, 0.35)
      let x = 10
      let len = 150
      for (let i = 0; i < 8; i++) {
        const half = i % 2 === 0
        len /= 1.55
        s += `<rect x="${n(x)}" y="${half ? 44 : 62}" width="${n(len)}" height="18" fill="${c}" opacity="${half ? 0.7 : 0.25}"/>`
        x += len
      }
      s += dot(190, 62, 2.6, lite, 1)
      s += txt(100, 104, 'lamp: on / off / on / …', lite, 7.5, 0.45)
      return s
    }

    case 'golden': {
      let s = ''
      const ga = Math.PI * (3 - Math.sqrt(5))
      for (let i = 0; i < 120; i++) {
        const rad = Math.sqrt(i / 120) * 52
        const a = i * ga
        s += dot(100 + Math.cos(a) * rad, 60 + Math.sin(a) * rad, 0.9 + (1 - i / 120) * 1.3, i % 3 === 0 ? c : lite, 0.3 + (i / 120) * 0.5)
      }
      s += ring(100, 60, 55, lite, 0.7, 0.2, '2 3')
      s += txt(100, 116, 'φ = (1+√5)/2', lite, 7.5, 0.5)
      return s
    }

    case 'secondlaw': {
      let s = grid(ctx, 24, 0.05)
      s += seg(18, 104, 190, 104, lite, 0.9, 0.4)
      s += seg(20, 108, 20, 10, lite, 0.9, 0.4)
      let p = 'M20,104'
      for (let i = 0; i <= 24; i++) {
        const x = 20 + i * 6.8
        const y = 104 - 12 - i * 3.2
        p += ` L${n(x)},${n(y)}`
      }
      s += path(p, lite, 1.8, 0.9)
      s += path('M150,40 L178,32', c, 2, 0.9)
      s += `<polygon points="178,32 168,29 171,39" fill="${c}" opacity="0.9"/>`
      s += txt(105, 22, 'dS ≥ 0', lite, 9, 0.6)
      s += txt(94, 116, 'no decrease, ever', lite, 6.8, 0.45)
      return s
    }

    case 'entropy': {
      let s = ''
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          s += dot(20 + i * 9, 30 + j * 12, 1.4, lite, 0.5)
        }
      }
      for (let i = 0; i < 40; i++) {
        s += dot(70 + r() * 118, 20 + r() * 80, 0.8 + r() * 1.6, c, 0.2 + r() * 0.5)
      }
      s += seg(58, 18, 58, 102, lite, 0.9, 0.3)
      s += txt(30, 112, 'ordered', lite, 7, 0.4)
      s += txt(140, 112, 'S = kB ln Ω', lite, 7, 0.5)
      return s
    }

    case 'hologram': {
      let s = grid(ctx, 20, 0.04)
      // bulk cube
      s += `<polygon points="70,30 130,30 130,74 70,74" fill="${c}" opacity="0.12" stroke="${lite}" stroke-width="0.9"/>`
      s += `<polygon points="70,30 86,18 146,18 130,30" fill="${c}" opacity="0.06" stroke="${lite}" stroke-width="0.7"/>`
      s += `<polygon points="130,30 146,18 146,62 130,74" fill="${c}" opacity="0.06" stroke="${lite}" stroke-width="0.7"/>`
      // shadow on boundary plane
      s += `<polygon points="30,104 118,104 146,88 58,88" fill="${c}" opacity="0.25" stroke="${lite}" stroke-width="0.9"/>`
      for (let i = 0; i < 5; i++) {
        s += seg(70 + i * 15, 74, 58 + i * 18, 104, lite, 0.5, 0.2)
        s += seg(70 + i * 15, 30, 58 + i * 18, 88, lite, 0.4, 0.12)
      }
      s += txt(100, 114, 'S_bulk = S_boundary', lite, 7.2, 0.5)
      return s
    }

    case 'choice': {
      let s = grid(ctx, 24, 0.04)
      const sets: [number, number][] = [[46, 42], [100, 34], [154, 42], [70, 88], [130, 88]]
      for (const [x, y] of sets) {
        s += ring(x, y, 17, lite, 1, 0.5)
        for (let i = 0; i < 4; i++) {
          s += dot(x + (r() - 0.5) * 20, y + (r() - 0.5) * 20, 1.5, c, 0.5)
        }
      }
      s += dot(100, 34, 3.2, '#fff', 0.95)
      s += path('M100,34 C100,14 130,14 154,26', lite, 1, 0.35)
      s += txt(100, 114, 'AC: ∏ Xᵢ ≠ ∅', lite, 8, 0.55)
      return s
    }

    case 'axiom': {
      let s = grid(ctx, 24, 0.04)
      for (let i = 0; i < 4; i++) {
        s += `<rect x="${40 + i * 8}" y="${86 - i * 18}" width="${120 - i * 16}" height="14" rx="2" fill="${c}" opacity="${0.45 - i * 0.08}" stroke="${lite}" stroke-width="0.6"/>`
      }
      s += `<polygon points="100,10 60,26 100,40 140,26" fill="${c}" opacity="0.35" stroke="${lite}" stroke-width="0.9"/>`
      s += txt(100, 28, '⊢', lite, 12, 0.8)
      s += txt(100, 114, 'axiom → theorem', lite, 7, 0.45)
      return s
    }

    case 'foam': {
      let s = ''
      for (let i = 0; i < 90; i++) {
        const rad = 1 + r() * 7
        s += ring(8 + r() * 184, 8 + r() * 104, rad, i % 4 === 0 ? c : lite, 0.6, 0.12 + r() * 0.3)
      }
      for (let i = 0; i < 18; i++) {
        s += dot(8 + r() * 184, 8 + r() * 104, 0.6, lite, 0.5)
      }
      s += txt(100, 116, 'ℓₚ ≈ 1.6×10⁻³⁵ m', lite, 7, 0.45)
      return s
    }

    case 'planck': {
      let s = grid(ctx, 10, 0.09)
      s += seg(20, 98, 180, 98, lite, 1.2, 0.6)
      for (let i = 0; i < 9; i++) {
        s += seg(20 + i * 20, 94, 20 + i * 20, 102, lite, 1, 0.5)
      }
      s += txt(100, 114, 'Eₚ = √(ħc⁵/G)', lite, 7.5, 0.5)
      return s
    }

    case 'hawking': {
      let s = ''
      s += `<circle cx="100" cy="60" r="30" fill="#05060a" stroke="${c}" stroke-width="1.4"/>`
      s += ring(100, 60, 34, lite, 0.8, 0.35, '3 4')
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2
        const x1 = 100 + Math.cos(a) * 34
        const y1 = 60 + Math.sin(a) * 34
        s += seg(x1, y1, x1 + Math.cos(a) * 22, y1 + Math.sin(a) * 22, lite, 0.9, 0.5)
        s += dot(x1 + Math.cos(a) * 24, y1 + Math.sin(a) * 24, 1.3, lite, 0.7)
      }
      s += txt(100, 116, 'T_H = ħc³/(8πGMkB)', lite, 6.8, 0.5)
      return s
    }

    case 'symmetry': {
      let s = ''
      s += seg(100, 8, 100, 112, lite, 0.9, 0.3)
      s += ring(72, 52, 20, lite, 1.1, 0.6)
      s += ring(128, 52, 20, lite, 1.1, 0.5)
      s += ring(72, 88, 12, c, 1, 0.5)
      s += ring(136, 92, 9, c, 1, 0.35)
      s += `<polygon points="100,20 60,44 60,84 100,60" fill="${c}" opacity="0.1"/>`
      s += txt(30, 30, 'SU(2)×U(1)', lite, 6.8, 0.4, 'start')
      s += txt(100, 116, '→ U(1)_EM', lite, 7, 0.5)
      return s
    }

    case 'brane': {
      let s = grid(ctx, 24, 0.04)
      for (let k = 0; k < 2; k++) {
        const y = 34 + k * 44
        s += `<polygon points="30,${y} 150,${y - 10} 176,${y + 6} 56,${y + 16}" fill="${c}" opacity="${0.18 - k * 0.06}" stroke="${lite}" stroke-width="0.9"/>`
      }
      for (let i = 0; i < 6; i++) {
        const x = 50 + i * 20
        s += seg(x, 34 + (x - 30) * -0.083 + 3, x, 78 + (x - 30) * -0.083 + 3, lite, 0.8, 0.3)
      }
      s += path('M96,34 C96,52 104,60 104,78', c, 1.4, 0.8)
      s += dot(100, 56, 2.2, lite, 0.9)
      s += txt(100, 112, 'open string ends on the brane', lite, 6.8, 0.45)
      return s
    }

    case 'd2': {
      let s = ''
      s += `<polygon points="100,20 34,94 166,94" fill="${c}" opacity="0.1" stroke="${lite}" stroke-width="1.2"/>`
      s += dot(100, 20, 2.4, lite, 0.9)
      s += dot(34, 94, 2.4, lite, 0.9)
      s += dot(166, 94, 2.4, lite, 0.9)
      s += dot(67, 57, 1.8, lite, 0.7)
      s += dot(133, 57, 1.8, lite, 0.7)
      s += dot(100, 94, 1.8, lite, 0.7)
      s += txt(100, 16, '∂', lite, 9, 0.6)
      s += txt(100, 106, '∂∂ = 0', lite, 9, 0.7)
      return s
    }
  }
  return grid(ctx, 24, 0.05)
}

/** House style per expansion set: each cascade gets its own backdrop texture. */
export const SET_META: Record<string, { sigil: string; label: string; accent: string }> = {
  'Base Set': { sigil: '◇', label: 'Base', accent: '#8b94a7' },
  'Infinite Horizons': { sigil: '∞', label: 'Horizons', accent: '#ffc857' },
  'Holographic Boundary': { sigil: '◉', label: 'Holographic', accent: '#5ef0a8' },
  'Multiverse Pruning': { sigil: '⑂', label: 'Pruning', accent: '#c084fc' },
  'Entropy Descent': { sigil: '≋', label: 'Entropy', accent: '#ff8a5c' },
  'Eternal Inflation': { sigil: '✳', label: 'Inflation', accent: '#ff6bd6' },
  'Quantum Geometry': { sigil: '⬡', label: 'Geometry', accent: '#4fc3f7' },
  'Supersymmetry Break': { sigil: '≠', label: 'SUSY', accent: '#a78bfa' },
  'String Landscape': { sigil: '⌥', label: 'LAND', accent: '#34d399' },
  'Brane Worlds': { sigil: '⌸', label: 'BRANE', accent: '#fbbf24' },
  'Loop Quantum Gravity': { sigil: '◈', label: 'AREA', accent: '#38bdf8' },
  'Causal Sets': { sigil: '≺', label: 'ORDER', accent: '#f472b6' },
  'Asymptotic Safety': { sigil: '↗', label: 'SCALE', accent: '#fb923c' },
  'Twistor Theory': { sigil: '✧', label: 'INCIDENCE', accent: '#22d3ee' },
  'Modal HoTT': { sigil: '≡', label: 'PATH', accent: '#a3e635' },
  'Spin Foam': { sigil: '✦', label: 'AMPLITUDE', accent: '#818cf8' },
  'Foam Fluctuations': { sigil: '~', label: 'FLUX', accent: '#22d3ee' },
  'Emergent Life': { sigil: '▦', label: 'GROWTH', accent: '#f472b6' },
  'Supersymmetry Restoration': { sigil: '⇌', label: 'RESTORE', accent: '#c7d2fe' },
  'Landscape Decay': { sigil: '∇', label: 'DECAY', accent: '#d9f99d' },
  'Tensor Networks': { sigil: '⊗', label: 'BOND', accent: '#5eead4' },
  'Error Correction': { sigil: '⌗', label: 'SYNDROME', accent: '#fca5a5' },
  'Renormalization': { sigil: '⤳', label: 'ZOOM', accent: '#fdba74' },
  'Cartan Geometry': { sigil: '⌐', label: 'FRAME', accent: '#a5b4fc' },
  'Modal Type Theory': { sigil: '⊢', label: 'PROVE', accent: '#fca5a5' },
  'Causal Dynamics': { sigil: '◺', label: 'CONE', accent: '#7dd3fc' },
  'Quantum Darwinism': { sigil: '≡', label: 'RECORD', accent: '#86efac' },
  'Cosmic Strings': { sigil: '⌇', label: 'TENSION', accent: '#fbbf24' },
}

const SET_FALLBACK = SET_META['Base Set']

function setTexture(cascade: string | undefined, ctx: Ctx): string {
  const name = cascade ?? 'Base Set'
  const style = SET_META[name] ?? SET_FALLBACK
  const { r, lite } = ctx

  switch (name) {
    case 'Infinite Horizons': {
      let s = ''
      for (let i = 0; i < 9; i++) {
        const y = 16 + i * 11
        s += seg(0, y, 200, y, lite, 0.6, 0.06 + i * 0.012)
      }
      s += seg(100, 56, 200, 120, lite, 0.6, 0.16)
      s += seg(100, 56, 0, 120, lite, 0.6, 0.16)
      s += seg(100, 56, 0, 10, lite, 0.6, 0.1)
      s += seg(100, 56, 200, 10, lite, 0.6, 0.1)
      s += ring(100, 56, 3, style.accent, 1, 0.45)
      return s
    }
    case 'Holographic Boundary': {
      let s = ring(100, 60, 52, lite, 0.8, 0.2, '3 5')
      s += ring(100, 60, 30, lite, 0.6, 0.12, '2 4')
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2
        s += dot(100 + Math.cos(a) * 52, 60 + Math.sin(a) * 52, 1.1, style.accent, 0.45)
      }
      return s
    }
    case 'Multiverse Pruning': {
      let s = ''
      const branch = (x: number, y: number, len: number, ang: number, depth: number) => {
        if (depth === 0) {
          s += dot(x, y, 1.4, style.accent, 0.45)
          return
        }
        const x2 = x + Math.cos(ang) * len
        const y2 = y + Math.sin(ang) * len
        s += seg(x, y, x2, y2, lite, 0.7, 0.2)
        if (depth === 2 && r() > 0.55) return
        branch(x2, y2, len * 0.62, ang - 0.5 - r() * 0.25, depth - 1)
        branch(x2, y2, len * 0.62, ang + 0.45 + r() * 0.25, depth - 1)
      }
      branch(14, 62, 46, 0, 3)
      return s
    }
    case 'Entropy Descent': {
      let s = ''
      for (let i = 0; i < 90; i++) {
        const x = 10 + r() * 180
        const y = 6 + r() * 108
        s += dot(x, y, r() * 0.9 + 0.4, style.accent, x > 120 ? 0.33 : 0.1)
      }
      for (let i = 0; i < 4; i++) {
        s += seg(28 + i * 12, 18 + i * 8, 150 + i * 8, 100 + i * 2, lite, 0.5, 0.1)
      }
      return s
    }
    case 'Eternal Inflation': {
      let s = ''
      for (let i = 0; i < 6; i++) {
        const x = 24 + r() * 152
        const y = 14 + r() * 92
        const rad = 8 + r() * 26
        s += ring(x, y, rad, lite, 0.6, 0.14)
        s += ring(x, y, rad * 1.25, style.accent, 0.5, 0.1, '1 4')
      }
      return s
    }
    case 'Quantum Geometry': {
      let s = ''
      const pts: [number, number][] = []
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 9; col++) {
          const x = 16 + col * 21 + (row % 2 ? 10 : 0)
          const y = 14 + row * 23
          pts.push([x, y])
          s += dot(x, y, 1, style.accent, 0.35)
        }
      }
      for (const [x, y] of pts) {
        const down = pts.find(([px, py]) => py > y && Math.abs(px - x) < 13)
        if (down) s += seg(x, y, down[0], down[1], lite, 0.5, 0.1)
      }
      return s
    }
    case 'Tensor Networks': {
      let s = ''
      const pts: [number, number][] = []
      for (let i = 0; i < 12; i++) {
        pts.push([26 + (i % 4) * 49, 26 + Math.floor(i / 4) * 30])
      }
      for (const [x, y] of pts) {
        for (let j = 0; j < 3; j++) {
          const a = (j / 3) * Math.PI * 2 + 0.6
          s += seg(x, y, x + Math.cos(a) * 8, y + Math.sin(a) * 8, lite, 0.6, 0.16)
        }
        s += dot(x, y, 2, style.accent, 0.4)
      }
      for (let i = 0; i < 8; i++) {
        const a = pts[i]
        const b = pts[i + 4] ?? pts[(i + 1) % pts.length]
        s += seg(a[0], a[1], b[0], b[1], lite, 0.8, 0.14)
      }
      return s
    }
    case 'Quantum Darwinism': {
      let s = ''
      for (let i = 0; i < 5; i++) {
        const x = 34 + i * 33
        const alive = i === 2
        s += ring(x, 66, alive ? 9 : 6, style.accent, alive ? 1.4 : 0.8, alive ? 0.4 : 0.18)
        s += dot(x, 66, alive ? 2.4 : 1.6, style.accent, alive ? 0.6 : 0.25)
        if (!alive) s += seg(x - 6, 60, x + 6, 72, lite, 0.6, 0.15)
      }
      return s
    }
    case 'Causal Dynamics': {
      let s = ''
      const apex: [number, number] = [100, 70]
      for (const dir of [-1, 1]) {
        s += seg(apex[0], apex[1], apex[0] + dir * 40, 26, style.accent, 1, 0.35)
        s += seg(apex[0], apex[1], apex[0] + dir * 16, 104, style.accent, 0.7, 0.18)
      }
      s += dot(apex[0], apex[1], 2.6, style.accent, 0.6)
      for (let i = 0; i < 5; i++) {
        const y = 96 - i * 12
        const x = apex[0] + (i % 2 ? 1 : -1) * (8 + i * 4)
        s += dot(x, y, 2, style.accent, 0.45)
      }
      return s
    }
    case 'Modal Type Theory': {
      let s = ''
      // a stack of inference bars with their terms below
      const rows: [number, number][][] = []
      for (let l = 0; l <= 3; l++) {
        const count = Math.min(4, l + 1)
        const y = 96 - l * 18
        const row: [number, number][] = []
        for (let i = 0; i < count; i++) {
          const t = count === 1 ? 0.5 : i / (count - 1)
          row.push([100 + (t - 0.5) * (26 * l), y])
        }
        rows.push(row)
      }
      for (let l = 0; l < rows.length - 1; l++) {
        for (const [ux, uy] of rows[l + 1]) {
          let best = rows[l][0]
          for (const n of rows[l]) if (Math.abs(n[0] - ux) < Math.abs(best[0] - ux)) best = n
          s += seg(ux, uy, best[0], best[1], lite, 0.6, 0.2)
        }
      }
      for (const row of rows) {
        for (const [x, y] of row) {
          s += seg(x - 7, y, x + 7, y, style.accent, 0.8, 0.3)
          s += dot(x, y + 3, 1.8, style.accent, 0.3)
        }
      }
      return s
    }
    case 'Cartan Geometry': {
      let s = ''
      const pts: [number, number][] = []
      for (let i = 0; i < 7; i++) {
        const t = i / 6
        pts.push([20 + t * 160, 74 - Math.sin(t * Math.PI) * 34])
      }
      for (let i = 0; i < pts.length - 1; i++) {
        s += seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], lite, 0.7, 0.18)
      }
      for (let i = 0; i < pts.length; i++) {
        const [x, y] = pts[i]
        const a = (i / 6) * 0.9
        const bx = Math.cos(a) * 7
        const by = Math.sin(a) * 7
        s += seg(x - bx, y - by, x + bx, y + by, style.accent, 0.8, 0.22)
        s += seg(x + by, y - bx, x - by, y + bx, style.accent, 0.8, 0.22)
      }
      return s
    }
    case 'Renormalization': {
      let s = ''
      // three scales of the same lattice, drawn at three cell sizes
      for (let level = 0; level < 3; level++) {
        const side = 4 - level
        const cell = 8 + level * 9
        const x = 22 + level * 56
        for (let j = 0; j <= side; j++) {
          s += seg(x, 26 + j * cell, x + side * cell, 26 + j * cell, lite, 0.6, 0.18)
          s += seg(x + j * cell, 26, x + j * cell, 26 + side * cell, lite, 0.6, 0.18)
        }
        for (let j = 0; j < side; j++) {
          for (let i = 0; i < side; i++) s += dot(x + (i + 0.5) * cell, 26 + (j + 0.5) * cell, 1.2, style.accent, 0.22)
        }
      }
      s += seg(28, 86, 170, 86, lite, 0.7, 0.2)
      return s
    }
    case 'Error Correction': {
      let s = ''
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 7; col++) {
          const x = 24 + col * 26
          const y = 20 + row * 26
          s += `<rect x="${n(x - 6)}" y="${n(y - 6)}" width="12" height="12" rx="2" fill="none" stroke="${lite}" stroke-width="0.7" opacity="0.22"/>`
          if (row === 1 && col % 3 === 1) s += seg(x - 3, y - 3, x + 3, y + 3, style.accent, 1, 0.35)
        }
      }
      for (let col = 0; col < 7; col++) s += seg(24 + col * 26, 20, 24 + col * 26, 98, lite, 0.5, 0.07)
      return s
    }
    case 'Landscape Decay': {
      let s = ''
      for (let i = 0; i < 5; i++) {
        const y = 22 + i * 20
        s += ring(96, y, 18 + i * 4, lite, 0.6, 0.1, '2 7')
        s += dot(96, y, 1.4, style.accent, 0.35)
      }
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2
        s += dot(96 + Math.cos(a) * (22 + (i % 4) * 12), 62 + Math.sin(a) * (16 + (i % 3) * 9), 1.2, lite, 0.3)
      }
      return s
    }
    case 'Supersymmetry Restoration': {
      let s = ''
      for (let i = 0; i < 6; i++) {
        const y = 18 + i * 15
        s += seg(8, y - 3, 62, y, lite, 0.6, 0.14)
        s += seg(8, y + 3, 62, y, lite, 0.6, 0.14)
        s += seg(62, y, 192, y, style.accent, 0.7, 0.16)
      }
      s += ring(62, 56, 28, lite, 0.6, 0.09, '2 6')
      return s
    }
    case 'Emergent Life': {
      let s = ''
      let row = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
      for (let y = 0; y < 9; y++) {
        for (let x = 0; x < row.length; x++) {
          if (!row[x]) continue
          const age = y / 9
          s += dot(16 + x * 11, 14 + y * 11, 1.6 - age * 0.6, age < 0.4 ? style.accent : lite, 0.8 - age * 0.5)
        }
        const next: number[] = []
        for (let x = 0; x < row.length; x++) {
          const sum =
            row[(x - 1 + row.length) % row.length] + row[x] + row[(x + 1) % row.length]
          next.push(row[x] ? (sum === 2 || sum === 3 ? 1 : 0) : sum === 3 ? 1 : 0)
        }
        row = next
      }
      return s
    }
    case 'Foam Fluctuations': {
      let s = ''
      let r = 41
      for (let i = 0; i < 120; i++) {
        r = (r * 16807) % 2147483647
        const x = (r / 2147483647) * 180 + 10
        r = (r * 16807) % 2147483647
        const y = (r / 2147483647) * 104 + 8
        s += dot(x, y, i % 9 === 0 ? 1.6 : 0.9, i % 9 === 0 ? style.accent : lite, i % 9 === 0 ? 0.5 : 0.28)
      }
      return s
    }
    case 'Spin Foam': {
      let s = ''
      for (let i = 0; i < 14; i++) {
        const cx = 20 + (i % 4) * 52
        const cy = 22 + Math.floor(i / 4) * 30
        s += ring(cx, cy, 12, i % 5 === 0 ? style.accent : lite, 0.6, i % 5 === 0 ? 0.22 : 0.1)
        s += seg(cx - 12, cy, cx + 12, cy, lite, 0.4, 0.07)
        s += seg(cx, cy - 12, cx, cy + 12, lite, 0.4, 0.07)
      }
      return s
    }
    case 'Modal HoTT': {
      let s = ''
      for (let i = 0; i < 5; i++) {
        const y = 18 + i * 20
        s += seg(12, y, 188, y, i % 2 === 0 ? lite : style.accent, 0.6, i % 2 === 0 ? 0.1 : 0.16)
        for (let j = 0; j < 4; j++) {
          const x = 30 + j * 46
          s += seg(x, y, x + 18, y + (i % 2 === 0 ? 12 : -12), lite, 0.5, 0.1)
        }
      }
      return s
    }
    case 'Twistor Theory': {
      let s = ring(100, 74, 34, lite, 0.7, 0.18)
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2
        const x = 100 + Math.cos(a) * 34
        const y = 74 + Math.sin(a) * 34
        s += seg(x, y, x + 16, y - 48, i % 3 === 0 ? style.accent : lite, 0.6, i % 3 === 0 ? 0.28 : 0.1)
        s += dot(x, y, 1.2, style.accent, 0.4)
      }
      s += seg(100, 90, 100, 12, lite, 0.5, 0.08)
      return s
    }
    case 'Asymptotic Safety': {
      let s = ''
      for (let i = 0; i < 6; i++) {
        const w = 168 * Math.pow(0.78, i)
        const y = 100 - i * 16
        const x = 100 + i * 4
        s += seg(x - w / 2, y, x + w / 2, y, i === 5 ? style.accent : lite, 0.9, i === 5 ? 0.3 : 0.12)
        s += dot(x - w / 2, y, 1.2, style.accent, 0.35)
      }
      for (let i = 0; i < 5; i++) s += seg(100 + i * 4, 100 - i * 16, 100 + (i + 1) * 4, 84 - i * 16, lite, 0.5, 0.1)
      return s
    }
    case 'Causal Sets': {
      // A sprinkle of events joined by forward-in-time links: a Hasse diagram.
      let s = grid(ctx, 24, 0.03)
      const pts: [number, number][] = []
      for (let i = 0; i < 24; i++) {
        const x = 10 + r() * 180
        const y = 8 + r() * 104
        pts.push([x, y])
        s += dot(x, y, 1.1, style.accent, 0.3)
      }
      for (let i = 0; i < 16; i++) {
        const a = pts[Math.floor(r() * pts.length)]
        const b = pts[Math.floor(r() * pts.length)]
        if (a && b && b[1] > a[1] + 8) s += seg(a[0], a[1], b[0], b[1], lite, 0.5, 0.09)
      }
      return s
    }
    default:
      return grid(ctx, 16, 0.05) + seg(0, 60, 200, 60, lite, 0.5, 0.06)
  }
}

const ART_CACHE = new Map<string, string>()
const RASTER_CACHE = new Map<string, string>()

/** Warm the decode cache so a card never decodes its art mid-scroll. */
export function artRasterUri(viz: VizKey, seed: string, color: string, cascade?: string) {
  const key = `${viz}|${seed}|${color}|${cascade ?? ''}`
  let inner = ART_CACHE.get(key)
  if (!inner) {
    const h = hash(seed)
    const ctx: Ctx = {
      r: mulberry32(h),
      c: color,
      lite: lighten(color, 0.55),
      dark: color,
      id: String(h % 100000),
    }
    inner = setTexture(cascade, ctx) + draw(viz, ctx)
    ART_CACHE.set(key, inner)
  }
  return rasterUri(inner, seed, color, cascade)
}

/** Inline SVG is re-rasterized on every scroll frame; a data URI is decoded once
 *  and then painted as a cached bitmap. Only used where scrolling is constant. */
function rasterUri(inner: string, seed: string, color: string, cascade?: string) {
  const key = `${hash(inner)}|${seed}|${color}|${cascade ?? ''}`
  const hit = RASTER_CACHE.get(key)
  if (hit) return hit
  const meta = SET_META[cascade ?? 'Base Set'] ?? SET_FALLBACK
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice">` +
    `<defs><radialGradient id="v" cx="50%" cy="45%" r="72%">` +
    `<stop offset="0%" stop-color="${color}" stop-opacity="0.16"/>` +
    `<stop offset="100%" stop-color="#04050a" stop-opacity="0"/>` +
    `</radialGradient></defs>` +
    `<rect width="200" height="120" fill="url(#v)"/>` +
    inner +
    `<text x="8" y="113" fill="${meta.accent}" opacity="0.45" font-size="9" font-weight="700" font-family="ui-monospace, monospace">${meta.sigil}</text>` +
    `</svg>`
  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  RASTER_CACHE.set(key, uri)
  return uri
}

function ConjectureArt({
  viz,
  seed,
  color,
  cascade,
  className = '',
  compact = false,
  raster = false,
}: {
  viz: VizKey
  seed: string
  color: string
  cascade?: string
  className?: string
  compact?: boolean
  raster?: boolean
}) {
  const inner = useMemo(() => {
    // Scroll virtualization mounts and unmounts the same cards repeatedly;
    // rebuilding ~1 KB of markup for each was a visible hitch at row swaps.
    const key = `${viz}|${seed}|${color}|${cascade ?? ''}`
    const cached = ART_CACHE.get(key)
    if (cached) return cached
    const h = hash(seed)
    const r = mulberry32(h)
    const ctx: Ctx = {
      r,
      c: color,
      lite: lighten(color, 0.55),
      dark: color,
      id: String(h % 100000),
    }
    const markup = setTexture(cascade, ctx) + draw(viz, ctx)
    ART_CACHE.set(key, markup)
    return markup
  }, [viz, seed, color, cascade])

  if (raster) {
    return (
      <img
        className={`conj-art ${className}`}
        src={rasterUri(inner, seed, color, cascade)}
        alt=""
        aria-hidden="true"
        draggable={false}
        decoding="async"
      />
    )
  }

  return (
    <svg
      className={`conj-art ${className}`}
      viewBox="0 0 200 120"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      style={compact ? { opacity: 0.95 } : undefined}
    >
      <defs>
        <radialGradient id={`vign-${hash(seed) % 9999}`} cx="50%" cy="45%" r="72%">
          <stop offset="0%" stopColor={color} stopOpacity="0.16" />
          <stop offset="100%" stopColor="#04050a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="120" fill={`url(#vign-${hash(seed) % 9999})`} />
      <g dangerouslySetInnerHTML={{ __html: inner }} />
      <text
        x="8"
        y="113"
        fill={(SET_META[cascade ?? 'Base Set'] ?? SET_FALLBACK).accent}
        opacity="0.45"
        fontSize="9"
        fontWeight="700"
        fontFamily="ui-monospace, monospace"
      >
        {(SET_META[cascade ?? 'Base Set'] ?? SET_FALLBACK).sigil}
      </text>
    </svg>
  )
}

function lighten(hex: string, amount: number): string {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  const mix = (v: number) => Math.round(v + (255 - v) * amount)
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`
}

export { lighten }

// The art is deterministic per (viz, seed, colour, set), so a parent re-render
// should never rebuild the same SVG tree.
export default memo(ConjectureArt)
