/**
 * Parametric card art. Every expansion card names a family plus parameters that
 * describe its own mathematics, e.g. `gen:lattice:6:5:2`. Keys are unique per
 * card and the renderer is a pure function of them, so no two cards can share a
 * picture.
 */

export interface GenCtx {
  c: string
  lite: string
  r: () => number
}

const n = (v: number) => Math.round(v * 10) / 10

const seg = (x1: number, y1: number, x2: number, y2: number, stroke: string, w = 1, op = 0.7) =>
  `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${stroke}" stroke-width="${w}" opacity="${op}" stroke-linecap="round"/>`

const ring = (x: number, y: number, rad: number, stroke: string, w = 1, op = 0.7, dash = '') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rad)}" fill="none" stroke="${stroke}" stroke-width="${w}" opacity="${op}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`

const dot = (x: number, y: number, rad: number, fill: string, op = 0.8) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(rad)}" fill="${fill}" opacity="${op}"/>`

const path = (d: string, stroke: string, w = 1, op = 0.8, fill = 'none') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" opacity="${op}" stroke-linejoin="round" stroke-linecap="round"/>`

const txt = (x: number, y: number, s: string, fill: string, size = 8.5, op = 0.65) =>
  `<text x="${n(x)}" y="${n(y)}" fill="${fill}" font-size="${size}" opacity="${op}" text-anchor="middle" font-family="ui-monospace, monospace" font-weight="700">${s}</text>`

function grid(ctx: GenCtx, step = 24, op = 0.05) {
  let out = ''
  for (let x = step; x < 200; x += step) out += seg(x, 0, x, 120, ctx.lite, 0.5, op)
  for (let y = step; y < 120; y += step) out += seg(0, y, 200, y, ctx.lite, 0.5, op)
  return out
}

/** Crystal with a defect: folds decide the cell shape, cells the count, defect the hole. */
function lattice(ctx: GenCtx, folds: number, cells: number, defect: number) {
  let s = grid(ctx, 24, 0.03)
  const cols = Math.round(cells)
  const rows = 4
  const w = 150 / cols
  const h = 76 / rows
  const pts: [number, number][][] = []
  for (let r = 0; r < rows; r++) {
    const row: [number, number][] = []
    for (let c = 0; c < cols; c++) {
      const x = 26 + c * w + (r % 2 ? w / 2 : 0)
      const y = 24 + r * h
      row.push([x, y])
      s += dot(x, y, 1.6, ctx.lite, 0.55)
    }
    pts.push(row)
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const [x, y] = pts[r][c]
      if (c + 1 < cols) s += seg(x, y, pts[r][c + 1][0], pts[r][c + 1][1], ctx.lite, 0.6, 0.22)
      const below = pts[r + 1]?.[c]
      if (below) s += seg(x, y, below[0], below[1], ctx.lite, 0.6, 0.22)
    }
  }
  const hole = Math.max(0, Math.min(cols * rows - 1, Math.round(defect)))
  const hr = Math.floor(hole / cols)
  const hc = hole % cols
  const hp = pts[hr]?.[hc]
  if (hp) {
    s += ring(hp[0], hp[1], 7, ctx.c, 1.2, 0.8)
    s += seg(hp[0] - 4, hp[1] - 4, hp[0] + 4, hp[1] + 4, ctx.c, 1.2, 0.7)
    s += seg(hp[0] + 4, hp[1] - 4, hp[0] - 4, hp[1] + 4, ctx.c, 1.2, 0.7)
  }
  for (let i = 0; i < Math.max(2, Math.round(folds)); i++) {
    const a = (i / Math.max(2, Math.round(folds))) * Math.PI
    s += seg(100, 60, 100 + Math.cos(a) * 74, 60 + Math.sin(a) * 42, ctx.c, 0.6, 0.12)
  }
  return s + txt(100, 112, `${cols}×${rows} · ${Math.round(folds)}-fold`, ctx.lite, 8)
}

/** Vector field with sources and sinks. */
function flow(ctx: GenCtx, sinks: number, swirl: number, density: number) {
  let s = grid(ctx, 30, 0.03)
  const k = Math.max(1, Math.round(sinks))
  const points: [number, number][] = Array.from({ length: k }, (_, i) => [
    50 + (i % 2) * 100 + (i > 1 ? 20 : -20),
    40 + Math.floor(i / 2) * 40,
  ])
  const lines = 14 + Math.round(density * 10)
  for (let i = 0; i < lines; i++) {
    const a = (i / lines) * Math.PI * 2
    let x = 100 + Math.cos(a) * 84
    let y = 60 + Math.sin(a) * 48
    let d = `M ${n(x)} ${n(y)}`
    for (let step = 0; step < 18; step++) {
      let vx = 0
      let vy = 0
      for (const [px, py] of points) {
        const dx = px - x
        const dy = py - y
        const r2 = dx * dx + dy * dy + 40
        vx += dx / r2
        vy += dy / r2
      }
      vx += -Math.sin(a) * swirl * 0.02
      vy += Math.cos(a) * swirl * 0.02
      const len = Math.hypot(vx, vy) || 1
      x += (vx / len) * 7
      y += (vy / len) * 7
      d += ` L ${n(x)} ${n(y)}`
    }
    s += path(d, i % 4 === 0 ? ctx.c : ctx.lite, 0.7, i % 4 === 0 ? 0.5 : 0.22)
  }
  for (const [px, py] of points) {
    s += dot(px, py, 3, ctx.c, 0.85)
    s += ring(px, py, 8, ctx.c, 0.8, 0.35, '3 4')
  }
  return s + txt(100, 112, `∇·v = ${swirl > 0 ? '+' : ''}${n(swirl)}`, ctx.lite, 8)
}

/** Stacked branes with open strings terminating on them. */
function brane(ctx: GenCtx, layers: number, tension: number, strings: number) {
  let s = grid(ctx, 30, 0.02)
  const k = Math.max(2, Math.round(layers))
  for (let i = 0; i < k; i++) {
    const y = 22 + (i * 74) / (k - 1)
    const bow = 10 + tension * 6
    s += path(`M 16 ${y} Q 100 ${y - bow} 184 ${y}`, i === 0 ? ctx.c : ctx.lite, 1.1 - i * 0.1, 0.6 - i * 0.05)
  }
  const count = Math.max(1, Math.round(strings))
  for (let i = 0; i < count; i++) {
    const x = 40 + (i * 120) / Math.max(1, count - 1)
    const y0 = 22 + tension * 6
    const y1 = 96 - tension * 4
    s += path(`M ${x} ${y0} C ${x + 16} ${(y0 + y1) / 2} ${x - 16} ${(y0 + y1) / 2} ${x} ${y1}`, ctx.lite, 1, 0.5)
    s += dot(x, y0, 2, ctx.c, 0.8)
    s += dot(x, y1, 2, ctx.c, 0.8)
  }
  return s + txt(100, 114, `${k} branes`, ctx.lite, 8)
}

/** Causal graph: nodes on a ring, edges respect a partial order. */
function graph(ctx: GenCtx, nodes: number, degree: number, clustering: number) {
  let s = ''
  const k = Math.max(4, Math.round(nodes))
  const pts: [number, number][] = Array.from({ length: k }, (_, i) => {
    const a = -Math.PI / 2 + (i / k) * Math.PI * 2
    const rad = 40 + (i % 3) * 6
    return [100 + Math.cos(a) * rad * 1.3, 60 + Math.sin(a) * rad]
  })
  const links = Math.max(1, Math.round(degree))
  for (let i = 0; i < k; i++) {
    for (let d = 1; d <= links; d++) {
      const j = (i + d) % k
      if (clustering > 0.5 && d > 1) continue
      s += seg(pts[i][0], pts[i][1], pts[j][0], pts[j][1], ctx.lite, 0.6, 0.2 + 0.1 * (d === 1 ? 1 : 0))
    }
  }
  for (const [x, y] of pts) {
    s += ring(x, y, 3.4, ctx.lite, 1, 0.6)
    s += dot(x, y, 1.6, ctx.c, 0.8)
  }
  return s + txt(100, 114, `${k} events · deg ${links}`, ctx.lite, 8)
}

/** Eigenvalue spectrum: bars at peaks under a decay envelope. */
function spectrum(ctx: GenCtx, peaks: number, decay: number, width: number) {
  let s = grid(ctx, 30, 0.03)
  const k = Math.max(3, Math.round(peaks))
  for (let i = 0; i < k; i++) {
    const x = 24 + (i * 152) / Math.max(1, k - 1)
    const amp = Math.exp(-decay * i) * 62 + 6
    s += seg(x, 96, x, 96 - amp, i % 2 === 0 ? ctx.c : ctx.lite, Math.max(1.5, width * 6), i % 2 === 0 ? 0.8 : 0.5)
  }
  let d = ''
  for (let i = 0; i <= 60; i++) {
    const x = 20 + i * 2.6
    const y = 96 - Math.exp(-decay * (i / 8)) * 56
    d += `${i === 0 ? 'M' : 'L'} ${n(x)} ${n(y)} `
  }
  s += path(d, ctx.lite, 1, 0.4, `${ctx.c}14`)
  s += seg(16, 96, 184, 96, ctx.lite, 0.8, 0.3)
  return s + txt(100, 112, `Eₙ ∝ e^(−${n(decay)}n)`, ctx.lite, 8)
}

/** Asymptotic-safety scale tower: each rung narrows, nodes thin with the ratio. */
function hierarchy(ctx: GenCtx, levels: number, ratio: number, spread: number) {
  let s = grid(ctx, 30, 0.02)
  const k = Math.max(3, Math.min(6, Math.round(levels)))
  const shrink = Math.max(0.35, Math.min(0.95, ratio))
  const drift = Math.max(-1, Math.min(1, spread))
  const dy = 74 / Math.max(1, k - 1)
  const width = 152
  for (let i = 0; i < k; i++) {
    const y = 96 - i * dy
    const w = width * Math.pow(shrink, i)
    const x = 100 + drift * i * 6
    const count = Math.max(2, Math.round(2 + (k - i) * 1.6))
    s += seg(x - w / 2, y, x + w / 2, y, i === k - 1 ? ctx.c : ctx.lite, 1.1 - i * 0.1, 0.55 - i * 0.06)
    for (let j = 0; j < count; j++) {
      const px = x - w / 2 + (j * w) / (count - 1)
      s += ring(px, y, 2.2, ctx.lite, 0.8, 0.45)
      if (i < k - 1) {
        const next = Math.max(2, Math.round(2 + (k - i - 1) * 1.6))
        const w2 = w * shrink
        const x2 = 100 + drift * (i + 1) * 6
        const q = Math.min(next - 1, Math.round((j / (count - 1)) * (next - 1)))
        const px2 = x2 - w2 / 2 + (q * w2) / (next - 1)
        s += seg(px, y, px2, y - dy, ctx.lite, 0.5, 0.18)
      }
    }
  }
  s += dot(100 + drift * (k - 1) * 6, 96 - (k - 1) * dy, 3, ctx.c, 0.9)
  return s + txt(100, 112, `Λ: ${k} · λ ${n(shrink)}`, ctx.lite, 8)
}

/** A fibration: fibres hung over a base circle, twisted by the connection. */
function fibration(ctx: GenCtx, base: number, fibre: number, twist: number) {
  let s = grid(ctx, 30, 0.02)
  const k = Math.max(3, Math.round(base))
  const f = Math.max(2, Math.round(fibre))
  const tw = Math.max(-1, Math.min(1, twist))
  const rad = 32
  s += ring(100, 70, rad, ctx.lite, 0.9, 0.4)
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2
    const x = 100 + Math.cos(a) * rad
    const y = 70 + Math.sin(a) * rad
    s += dot(x, y, 1.9, ctx.c, 0.75)
    for (let j = 1; j <= f; j++) {
      const t = j / f
      const drift = tw * 26 * t
      s += path(
        `M ${n(x)} ${n(y)} Q ${n(x + drift * 0.5)} ${n(y - 20 * t)} ${n(x + drift)} ${n(y - 38 * t)}`,
        j === f ? ctx.c : ctx.lite,
        0.7,
        0.16 + 0.22 * t,
      )
    }
  }
  return s + txt(100, 112, `S¹ ↪ ${k} · ${f} fibres`, ctx.lite, 8)
}

/** A braid: strands that cross, with the crossings marked where they meet. */
function braid(ctx: GenCtx, strands: number, crossings: number, phase: number) {
  let s = grid(ctx, 30, 0.02)
  const k = Math.max(2, Math.min(6, Math.round(strands)))
  const c = Math.max(1, Math.round(crossings))
  const ph = Math.max(0, Math.min(1, phase))
  for (let i = 0; i < k; i++) {
    let d = ''
    for (let j = 0; j <= 48; j++) {
      const t = j / 48
      const centre = 60 + (i - (k - 1) / 2) * 13
      const amp = (16 - i * 1.2) * Math.sin(t * Math.PI * 2 + ph * Math.PI) * (i % 2 === 0 ? 1 : -1)
      d += `${j === 0 ? 'M' : 'L'} ${n(16 + t * 168)} ${n(centre + amp)} `
    }
    s += path(d, i % 2 === 0 ? ctx.c : ctx.lite, 1, i % 2 === 0 ? 0.5 : 0.24)
  }
  for (let j = 0; j < c; j++) {
    const x = 28 + (j * 146) / Math.max(1, c)
    const y = 60 + (j % 2 === 0 ? 4 : -4)
    s += ring(x, y, 2.6, ctx.c, 0.8, 0.45)
  }
  return s + txt(100, 112, `${k} strands · ${c} crossings`, ctx.lite, 8)
}

/** One-dimensional cellular automaton run forward: older generations fade upward. */
function automaton(ctx: GenCtx, rule: number, width: number, generations: number) {
  let s = grid(ctx, 30, 0.02)
  const w = Math.max(8, Math.min(23, Math.round(width)))
  const g = Math.max(4, Math.min(12, Math.round(generations)))
  const bits = Math.round(rule) % 256
  const cellW = 176 / w
  const cellH = 92 / g
  let row: number[] = Array(w).fill(0)
  row[Math.floor(w / 2)] = 1
  for (let y = 0; y < g; y++) {
    for (let x = 0; x < w; x++) {
      if (!row[x]) continue
      const cx = 12 + x * cellW + cellW / 2
      const cy = 12 + y * cellH + cellH / 2
      const age = y / g
      s += dot(cx, cy, 1 + (1 - age) * 1.6, ctx.c, 0.85 - age * 0.55)
    }
    const next: number[] = []
    for (let x = 0; x < w; x++) {
      const l = row[(x - 1 + w) % w]
      const c = row[x]
      const r = row[(x + 1) % w]
      next.push((bits >> ((l << 2) | (c << 1) | r)) & 1)
    }
    row = next
  }
  return s + txt(100, 118, `rule ${bits}`, ctx.lite, 8)
}

/**
 * A stabilizer code: qubits on a square lattice, error crosses on the sites that flipped,
 * and the check plaquette that measures them. `cells` is the lattice width, `errors` the
 * number of flipped qubits, `phase` slides the pattern across the code.
 */
function syndrome(ctx: GenCtx, cells: number, errors: number, phase: number) {
  let s = grid(ctx, 26, 0.02)
  const k = Math.max(3, Math.min(6, Math.round(cells)))
  const want = Math.max(1, Math.min(k * k - 2, Math.round(errors)))
  const ph = Math.max(0, Math.min(1, phase))
  const x0 = 30
  const y0 = 18
  const stepX = 140 / (k - 1)
  const stepY = 80 / (k - 1)
  const px = (i: number) => x0 + i * stepX
  const py = (j: number) => y0 + j * stepY
  for (let j = 0; j < k; j++) {
    for (let i = 0; i < k; i++) {
      if (i + 1 < k) s += seg(px(i), py(j), px(i + 1), py(j), ctx.lite, 0.7, 0.2)
      if (j + 1 < k) s += seg(px(i), py(j), px(i), py(j + 1), ctx.lite, 0.7, 0.2)
    }
  }
  const errs: [number, number][] = []
  for (let m = 0; m < want * 4 && errs.length < want; m++) {
    // Mixed steps so the flips spread over the whole lattice instead of walking one row.
    const i = (m * 7 + 1 + Math.round(ph * 6)) % k
    const j = (m * 5 + Math.floor((m * 3) / k) + Math.round(ph * 3)) % k
    if (!errs.some(([a, b]) => a === i && b === j)) errs.push([i, j])
  }
  for (const [i, j] of errs) {
    const cx = px(i)
    const cy = py(j)
    s += seg(cx - 3.6, cy - 3.6, cx + 3.6, cy + 3.6, ctx.c, 1.3, 0.85)
    s += seg(cx - 3.6, cy + 3.6, cx + 3.6, cy - 3.6, ctx.c, 1.3, 0.85)
  }
  // The check operator: the plaquette whose parity the decoder reads off.
  const qi = Math.min(k - 2, Math.max(0, errs[0][0]))
  const qj = Math.min(k - 2, Math.max(0, errs[0][1]))
  const w = stepX * 0.7
  const h = stepY * 0.7
  s += `<rect x="${n(px(qi) - w / 2)}" y="${n(py(qj) - h / 2)}" width="${n(w)}" height="${n(h)}" rx="3" fill="none" stroke="${ctx.c}" stroke-width="1.1" opacity="0.5" stroke-dasharray="4 3"/>`
  for (let j = 0; j < k; j++) {
    for (let i = 0; i < k; i++) s += dot(px(i), py(j), 1.5, ctx.c, 0.5)
  }
  return s + txt(100, 118, `${k * k} qubits · ${errs.length} flipped`, ctx.lite, 8)
}

/**
 * An RG flow: a fine lattice on the left, its block-spin coarse-graining in the middle, and
 * the effective lattice on the right, one block per coarse cell. `levels` sets the side of the
 * fine grid, `merge` the block size, `phase` shifts the flow arrow.
 */
function rg(ctx: GenCtx, levels: number, merge: number, phase: number) {
  let s = grid(ctx, 26, 0.02)
  const n0 = Math.max(3, Math.min(6, Math.round(levels)))
  const m = Math.max(2, Math.min(3, Math.round(merge)))
  const ph = Math.max(0, Math.min(1, phase))
  const x0 = 16
  const y0 = 22
  const cell = 46 / Math.max(3, n0)
  const top = y0
  const bottom = y0 + 46
  // fine lattice, left
  for (let j = 0; j <= n0; j++) {
    s += seg(x0, top + j * cell, x0 + n0 * cell, top + j * cell, ctx.lite, 0.55, 0.2)
    s += seg(x0 + j * cell, top, x0 + j * cell, bottom, ctx.lite, 0.55, 0.2)
  }
  // coarse lattice, right: one node per merge x merge block
  const k = Math.max(2, Math.round(n0 / m))
  const x1 = 128
  const step = 46 / Math.max(2, k)
  for (let j = 0; j <= k; j++) {
    s += seg(x1, top + j * step, x1 + k * step, top + j * step, ctx.lite, 0.9, 0.3)
    s += seg(x1 + j * step, top, x1 + j * step, bottom, ctx.lite, 0.9, 0.3)
  }
  for (let j = 0; j < k; j++) {
    for (let i = 0; i < k; i++) s += dot(x1 + (i + 0.5) * step, top + (j + 0.5) * step, 2, ctx.c, 0.75)
  }
  // the arrow: a flow line with a decaying ripple, the scale change made visible
  const ay = 82 + ph * 6
  s += seg(x0 + 2, ay, x1 + 44, ay, ctx.c, 1.1, 0.5)
  s += path(`M ${n(x1 + 38)} ${n(ay - 4)} L ${n(x1 + 44)} ${n(ay)} L ${n(x1 + 38)} ${n(ay + 4)}`, ctx.c, 1.1, 0.6)
  for (let i = 0; i < 3; i++) {
    s += dot(x0 + 6 + i * 5, ay - 7, 1.4 - i * 0.3, ctx.c, 0.5 - i * 0.1)
  }
  return s + txt(100, 114, `${n0}² → ${k}² · b = ${m}`, ctx.lite, 8)
}

/**
 * A moving frame: a local basis carried along a curved path, drawn at every step, with the
 * frame it started from left dotted. `steps` is how many frames are drawn, `curve` bends the
 * path, `twist` sets how far the basis rotates along it.
 */
function frame(ctx: GenCtx, steps: number, curve: number, twist: number) {
  let s = grid(ctx, 26, 0.02)
  const k = Math.max(3, Math.min(7, Math.round(steps)))
  const bend = Math.max(0, Math.min(1, curve))
  const turn = Math.max(0, Math.min(1, twist))
  const arm = 8 + Math.round(bend * 8)
  const ang = (i: number) => (i / (k - 1)) * turn * Math.PI
  const pts: [number, number][] = []
  for (let i = 0; i < k; i++) {
    const t = i / (k - 1)
    pts.push([24 + t * 152, 66 - Math.sin(t * Math.PI) * bend * 40])
  }
  // the path the frame is carried along
  for (let i = 0; i < pts.length - 1; i++) {
    s += seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ctx.lite, 2, 0.55)
  }
  // the local basis at each step, turning as the path bends
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i]
    const a = ang(i)
    const bx = Math.cos(a) * arm
    const by = Math.sin(a) * arm
    const last = i === pts.length - 1
    s += seg(x - bx, y - by, x + bx, y + by, ctx.c, last ? 2.4 : 1.6, last ? 1 : 0.8)
    s += seg(x + by, y - bx, x - by, y + bx, ctx.c, last ? 2.4 : 1.6, last ? 1 : 0.8)
    s += ring(x, y, last ? 4 : 2.4, ctx.c, last ? 2 : 1.2, last ? 1 : 0.7)
  }
  // the closing comparison: where the frame started, and the angle it came back turned
  const [x0, y0] = pts[0]
  const [x1, y1] = pts[pts.length - 1]
  s += seg(x0, y0 - arm, x0, y0 + arm, ctx.c, 1.2, 0.3)
  s += ring(x1, y1, arm + 4, ctx.c, 1.2, 0.35, '3 5')
  const deg = Math.round(turn * 180)
  s += txt(100, 118, `${deg}° after ${k - 1} steps`, ctx.lite, 9)
  return s
}

/**
 * A proof tree: premises above, inference bars, one conclusion below. `depth` is how many
 * rules are stacked, `width` how far the premises spread, `lean` shifts the stack sideways.
 */
function proof(ctx: GenCtx, depth: number, width: number, lean: number) {
  let s = grid(ctx, 26, 0.02)
  const rules = Math.max(2, Math.min(5, Math.round(depth)))
  const spread = 0.3 + 0.65 * Math.max(0, Math.min(1, width))
  const leanN = (Math.max(0, Math.min(1, lean)) - 0.5) * 30
  const baseY = 110
  const rows: [number, number][][] = []
  for (let l = 0; l <= rules; l++) {
    const count = Math.max(1, Math.min(5, l + 1))
    const y = baseY - l * (66 / rules)
    const half = (spread * 84 * l) / rules
    const row: [number, number][] = []
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1)
      row.push([102 + (t - 0.5) * 2 * half + (leanN * l) / rules, y])
    }
    rows.push(row)
  }
  // links: each premise feeds the nearest conclusion below it
  for (let l = 0; l < rows.length - 1; l++) {
    const lower = rows[l]
    for (const [ux, uy] of rows[l + 1]) {
      let best = lower[0]
      for (const n of lower) if (Math.abs(n[0] - ux) < Math.abs(best[0] - ux)) best = n
      s += seg(ux, uy, best[0], best[1], ctx.lite, 1.4, 0.45)
    }
  }
  // the bars and the terms
  for (let l = 0; l < rows.length; l++) {
    for (const [x, y] of rows[l]) {
      const halfBar = l === rows.length - 1 ? 22 : 11 + l * 2
      s += seg(x - halfBar, y - 2, x + halfBar, y - 2, ctx.c, l === rows.length - 1 ? 2.4 : 1.5, l === rows.length - 1 ? 1 : 0.8)
      s += dot(x, y + 3, l === rows.length - 1 ? 4 : 3, ctx.c, 0.9)
    }
  }
  return s + txt(102, 118, `⊢ ${rules} rules`, ctx.lite, 8)
}

/**
 * A light cone from one event: the two null rays, the future cone they bound, and events
 * scattered inside it (reachable) and outside it (not). `slant` tilts the frame, `count` is
 * how many events are plotted, `spread` is how far they scatter.
 */
function cone(ctx: GenCtx, slant: number, count: number, spread: number) {
  let s = grid(ctx, 26, 0.02)
  const tilt = (Math.max(0, Math.min(1, slant)) - 0.5) * 0.7
  const k = Math.max(2, Math.min(9, Math.round(count)))
  const wide = 0.35 + 0.6 * Math.max(0, Math.min(1, spread))
  const apex: [number, number] = [100, 74]
  const up = -46
  const dx = (y: number) => Math.tan(Math.PI / 4 + tilt) * (apex[1] - y)
  // the null rays: past and future cones
  for (const dir of [-1, 1]) {
    s += seg(apex[0], apex[1], apex[0] + dir * dx(apex[1] + up * 0.9), apex[1] + up * 0.9, ctx.c, 2, 0.9)
    s += seg(apex[0], apex[1], apex[0] + dir * dx(apex[1] - up * 0.55), apex[1] - up * 0.55, ctx.c, 1.2, 0.35)
  }
  s += ring(apex[0], apex[1], 3.4, ctx.c, 2, 1)
  // events: inside the future cone are solid, outside are hollow
  for (let i = 0; i < k; i++) {
    const t = (i + 1) / (k + 1)
    const y = apex[1] + up * (0.15 + 0.7 * t)
    const reach = Math.abs(dx(y)) * wide
    const x = apex[0] + (i % 2 === 0 ? 1 : -1) * reach * (0.35 + 0.6 * ((i * 7) % 5) / 5)
    const inside = Math.abs(x - apex[0]) <= Math.abs(dx(y))
    if (inside) s += dot(x, y, 3, ctx.c, 0.95)
    else s += ring(x, y, 3, ctx.c, 1.4, 0.55)
  }
  return s + txt(100, 118, `${k} events · ${Math.round(Math.tan(Math.PI / 4 + tilt) * 45)}° cone`, ctx.lite, 8)
}

/**
 * Redundant copies: the same imprint repeated across the environment, all fading but one, which
 * is the copy the observer actually reads. `copies` is how many are drawn, `fade` how fast the
 * decohered ones disappear, `tilt` skews the row.
 */
function copies(ctx: GenCtx, count: number, fade: number, tilt: number) {
  let s = grid(ctx, 26, 0.02)
  const k = Math.max(2, Math.min(9, Math.round(count)))
  const dim = Math.max(0, Math.min(1, fade))
  const skew = (Math.max(0, Math.min(1, tilt)) - 0.5) * 36
  const cx = 100
  const cy = 58
  const rx = 62
  const ry = 30 + dim * 10
  const survivor = Math.floor(k / 2)
  // The environment is a ring of copies of one state; the survivor is the one the observer reads.
  const at = (i: number) => {
    const a = (i / k) * Math.PI * 2 - Math.PI / 2 + (skew * Math.PI) / 180
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as const
  }
  const [sx, sy] = at(survivor)
  for (let i = 0; i < k; i++) {
    const [x, y] = at(i)
    if (i !== survivor) {
      s += seg(sx, sy, x, y, ctx.lite, 0.9, 0.3)
      s += seg(x - 5.2, y - 5.2, x + 5.2, y + 5.2, ctx.lite, 1.1, 0.6)
    }
  }
  for (let i = 0; i < k; i++) {
    const [x, y] = at(i)
    const alive = i === survivor
    const alpha = alive ? 1 : Math.max(0.55, 0.9 - dim * 0.2 * Math.abs(i - survivor))
    s += ring(x, y, alive ? 11 : 7, ctx.c, alive ? 2.8 : 1.9, alpha)
    s += dot(x, y, alive ? 3.6 : 2.1, ctx.c, alpha)
  }
  // The record behind the read: the same state written three times, one per subsystem.
  const baseY = 104
  for (let i = 0; i < 3; i++) {
    const x = 62 + i * 38
    s += seg(x - 10, baseY + 6, x + 10, baseY + 6, ctx.c, 1.8, 0.6)
    s += dot(x, baseY + 6, 2.4, ctx.c, 0.7)
  }
  return s + txt(100, 122, `${k} copies · 1 read`, ctx.lite, 9)
}

/** A horizon with Hawking pairs straddling it: one quantum in, one out, same information. */
function information(ctx: GenCtx, horizon: number, pairs: number, lean: number) {
  let s = grid(ctx, 26, 0.02)
  const hx = 30 + Math.max(0, Math.min(1, horizon)) * 60
  const k = Math.max(2, Math.min(7, Math.round(pairs)))
  const tilt = (Math.max(0, Math.min(1, lean)) - 0.5) * 26
  // The horizon: a vertical line, drawn heavy, because everything here is decided at it.
  s += seg(hx, 8, hx, 112, ctx.c, 2.2, 0.85)
  s += seg(hx - 6, 8, hx + 6, 8, ctx.c, 1.2, 0.5)
  s += seg(hx - 6, 112, hx + 6, 112, ctx.c, 1.2, 0.5)
  for (let i = 0; i < k; i++) {
    const y = 20 + (i * 88) / Math.max(1, k - 1)
    const r = 7 + (k - i) * 0.5
    const inbox = hx - 16 - (i % 3) * 4
    const out = hx + 16 + (i % 2) * 8
    // outgoing quantum, brighter: it is the one that carries the information away
    s += ring(out, y + tilt * (i % 2 ? 1 : -1), r * 0.7, ctx.c, 1.8, 0.9)
    s += dot(out, y + tilt * (i % 2 ? 1 : -1), 2.2, ctx.c, 0.85)
    // infalling partner, dimmer and crossed out: nobody outside ever sees it again
    s += ring(inbox, y, r, ctx.lite, 1.3, 0.45)
    s += seg(inbox - r * 0.7, y - r * 0.7, inbox + r * 0.7, y + r * 0.7, ctx.lite, 0.9, 0.4)
    // the entanglement between them, drawn across the horizon itself
    s += seg(inbox + r, y, out - r * 0.7, y + tilt * (i % 2 ? 1 : -1), ctx.c, 0.8, 0.35)
  }
  return s + txt(100, 120, `${k} pairs · 1 horizon`, ctx.lite, 8.5)
}

/** A fluctuating foam: lattice sites displaced by a fixed pseudo-random jitter. */
function flicker(ctx: GenCtx, cells: number, jitter: number, seed: number) {
  let s = grid(ctx, 30, 0.02)
  const k = Math.max(2, Math.min(6, Math.round(cells)))
  const j = Math.max(0, Math.min(1, jitter))
  let r = Math.round(seed * 1000) || 7
  const rnd = () => {
    r = (r * 16807) % 2147483647
    return r / 2147483647
  }
  const stepX = 156 / k
  const stepY = 92 / Math.max(2, k - 1)
  for (let i = 0; i <= k; i++) {
    for (let row = 0; row < k; row++) {
      const x0 = 22 + i * stepX
      const y0 = 16 + row * stepY
      const dx = (rnd() - 0.5) * 24 * j
      const dy = (rnd() - 0.5) * 24 * j
      s += seg(x0, y0, x0 + dx, y0 + dy, ctx.lite, 0.8, 0.32)
      s += dot(x0 + dx, y0 + dy, 1.3 + rnd() * 1.7, ctx.c, 0.75)
    }
  }
  return s + txt(100, 118, `⟨Δx²⟩ ${n(j)}`, ctx.lite, 8)
}

/** A spin-foam vertex: spokes to a central node, faces stitched between them. */
function foam(ctx: GenCtx, nodes: number, valence: number, curvature: number) {
  let s = grid(ctx, 30, 0.02)
  const k = Math.max(2, Math.round(nodes))
  const v = Math.max(2, Math.min(8, Math.round(valence)))
  const cur = Math.max(0, Math.min(1, curvature))
  const pts: [number, number][] = []
  for (let i = 0; i < v; i++) {
    const a = (i / v) * Math.PI * 2 - Math.PI / 2
    pts.push([100 + Math.cos(a) * (48 - cur * 9), 62 + Math.sin(a) * (36 - cur * 7)])
  }
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length
    s += seg(100, 62, pts[i][0], pts[i][1], i % 2 ? ctx.c : ctx.lite, 0.9, 0.38)
    const mx = (pts[i][0] + pts[j][0]) / 2 + cur * 10
    const my = (pts[i][1] + pts[j][1]) / 2 - cur * 8
    s += path(`M ${n(pts[i][0])} ${n(pts[i][1])} Q ${n(mx)} ${n(my)} ${n(pts[j][0])} ${n(pts[j][1])}`, ctx.lite, 0.7, 0.22)
  }
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2 + 0.4
    s += dot(100 + Math.cos(a) * 68, 62 + Math.sin(a) * 44, 2, ctx.c, 0.55)
  }
  s += dot(100, 62, 3, ctx.c, 0.9)
  return s + txt(100, 112, `${v}-valent · Δ ${n(cur)}`, ctx.lite, 8)
}

/** Precessing geodesics. */
function orbit(ctx: GenCtx, precession: number, ecc: number, trails: number) {
  let s = ''
  const k = Math.max(1, Math.round(trails))
  for (let i = 0; i < k; i++) {
    const rot = i * precession * 14
    const ry = 20 + ecc * 26
    s += `<ellipse cx="100" cy="60" rx="${n(62 - i * 3)}" ry="${n(ry)}" fill="none" stroke="${i === 0 ? ctx.c : ctx.lite}" stroke-width="${1.2 - i * 0.12}" opacity="${0.7 - i * 0.12}" transform="rotate(${n(rot)} 100 60)"/>`
  }
  s += dot(100, 60, 4, ctx.c, 0.9)
  s += ring(100, 60, 8, ctx.c, 0.7, 0.3, '2 4')
  return s + txt(100, 114, `Δφ = ${n(precession * Math.PI * 6)}/orbit`, ctx.lite, 8)
}

/**
 * Split then restored: two level towers. Each level shows its boson and fermion lines
 * at the left, separated by `split`, and they converge onto one degenerate line at the
 * right. The merge point is `restored`: 0 is an untouched splitting, 1 is exact
 * degeneracy for the whole spectrum.
 */
function repair(ctx: GenCtx, pairs: number, split: number, restored: number) {
  let s = grid(ctx, 30, 0.02)
  const k = Math.max(2, Math.min(7, Math.round(pairs)))
  const gap = Math.max(1, Math.min(18, Math.round(split)))
  const heal = Math.max(0, Math.min(1, restored))
  const x0 = 30
  const x1 = 170
  const xc = x0 + (x1 - x0) * heal
  const top = 20
  const bottom = 88
  const step = (bottom - top) / Math.max(1, k - 1)
  for (let i = 0; i < k; i++) {
    const y = top + i * step
    s += seg(x0, y - gap / 2, xc, y, ctx.lite, 0.9, 0.5)
    s += seg(x0, y + gap / 2, xc, y, ctx.lite, 0.9, 0.5)
    s += seg(xc, y, x1, y, ctx.c, 1.5, 0.85)
    s += dot(x0, y - gap / 2, 1.5, ctx.lite, 0.65)
    s += dot(x0, y + gap / 2, 1.5, ctx.lite, 0.65)
    s += ring(x1, y, 2.2, ctx.c, 0.8, 0.6)
  }
  s += seg(x0, top - 8, x0, bottom + 8, ctx.lite, 0.7, 0.22)
  s += seg(x1, top - 8, x1, bottom + 8, ctx.c, 0.7, 0.28)
  s += txt(x0 + 12, bottom + 16, 'split', ctx.lite, 7)
  s += txt(x1 - 20, bottom + 16, 'restored', ctx.c, 7)
  return s + txt(100, 114, `${k} pairs · Δ ${gap} → 0`, ctx.lite, 8)
}

/**
 * A potential landscape and the bubble eating it. The curve is a periodic potential
 * with `wells` minima; `barrier` sets how deep the wells are; `radius` is how far the
 * true-vacuum bubble has already grown out of the false one.
 */
function basin(ctx: GenCtx, wells: number, barrier: number, radius: number) {
  let s = grid(ctx, 30, 0.02)
  const k = Math.max(2, Math.min(6, Math.round(wells)))
  const amp = Math.max(0.15, Math.min(1, barrier))
  const r = Math.max(0.1, Math.min(1, radius))
  const x0 = 18
  const x1 = 182
  const base = 100
  const depth = 14 + amp * 34
  const yAt = (t: number) => base - depth * (0.5 - 0.5 * Math.cos(t * Math.PI * 2 * k))
  let d = ''
  for (let i = 0; i <= 140; i++) {
    const t = i / 140
    const x = x0 + t * (x1 - x0)
    d += `${i === 0 ? 'M' : 'L'} ${n(x)} ${n(yAt(t))} `
  }
  s += path(d.trim(), ctx.lite, 1.4, 0.8)
  s += seg(x0, base + 6, x1, base + 6, ctx.lite, 0.6, 0.22)
  // the false vacuum the bubble sits in
  const ft = 1 / (2 * k)
  const fx = x0 + ft * (x1 - x0)
  const fy = yAt(ft)
  const rad = 5 + r * 26
  s += `<circle cx="${n(fx)}" cy="${n(fy - rad * 0.35)}" r="${n(rad)}" fill="${ctx.c}" opacity="0.1"/>`
  s += ring(fx, fy - rad * 0.35, rad, ctx.c, 1.2, 0.75, '3 3')
  s += dot(fx, fy, 2.4, ctx.c, 0.95)
  // the true vacuum: the deepest well the bubble is heading for
  const tt = 3 / (2 * k)
  const tx = x0 + tt * (x1 - x0)
  const ty = yAt(tt)
  s += dot(tx, ty, 2.4, ctx.lite, 0.85)
  s += seg(fx, fy, tx, ty, ctx.c, 0.9, 0.4)
  s += txt(tx, ty + 13, 'V_min', ctx.lite, 7)
  s += txt(fx, fy - rad * 0.35 - 4, 'V_false', ctx.c, 7)
  return s + txt(100, 114, `${k} vacua · barrier ${n(amp)}`, ctx.lite, 8)
}

/**
 * A tensor network: one node per tensor, each with open legs, and some pairs joined by a
 * contracted bond. `legs` sets the rank, `bond` how much of the graph is already
 * contracted.
 */
function tensor(ctx: GenCtx, tensors: number, legs: number, bond: number) {
  let s = grid(ctx, 30, 0.02)
  const k = Math.max(2, Math.min(8, Math.round(tensors)))
  const rank = Math.max(1, Math.min(8, Math.round(legs)))
  const b = Math.max(0, Math.min(4, Math.round(bond)))
  const pts: [number, number][] = []
  const cols = Math.min(4, k)
  for (let i = 0; i < k; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    pts.push([36 + col * (128 / Math.max(1, cols - 1)), 30 + row * 32])
  }
  // open legs, evenly spread around each node
  for (const [x, y] of pts) {
    for (let j = 0; j < rank; j++) {
      const a = (j / rank) * Math.PI * 2 + 0.5
      s += seg(x, y, x + Math.cos(a) * 12, y + Math.sin(a) * 12, ctx.lite, 0.8, 0.3)
    }
  }
  // contracted bonds: a doubled line between neighbouring nodes
  const pairs = Math.min(b, Math.max(0, k - 1))
  for (let i = 0; i < pairs; i++) {
    const a = pts[i]
    const c = pts[i + 1]
    s += seg(a[0], a[1], c[0], c[1], ctx.c, 2.2, 0.2)
    s += seg(a[0], a[1] + 2.5, c[0], c[1] + 2.5, ctx.c, 1.1, 0.85)
  }
  for (const [x, y] of pts) {
    s += dot(x, y, 3.2, ctx.c, 0.85)
    s += ring(x, y, 5, ctx.lite, 0.7, 0.25)
  }
  return s + txt(100, 116, `${k} tensors · rank ${rank} · χ ${b + 1}`, ctx.lite, 8)
}

/**
 * Cosmic Strings: one string under tension, drawn as a standing wave. `phase`
 * sets the tension (amplitude), `kinks` how many cusps it carries, and the
 * dashed ellipse is the loop the string can close into.
 */
function tension(ctx: GenCtx, phase = 0.4, kinks = 2, amp = 20): string {
  let s = ''
  const N = 64
  const A = amp * (0.3 + 0.7 * phase)
  const yAt = (u: number) => 70 + Math.sin(u * Math.PI * kinks + phase * 6) * A * Math.sin(u * Math.PI)
  for (let i = 0; i < N; i++) {
    const u0 = i / N
    const u1 = (i + 1) / N
    s += seg(14 + u0 * 172, yAt(u0), 14 + u1 * 172, yAt(u1), ctx.c, 1.7, 0.85)
  }
  // Cusps: the points where a cosmic string momentarily approaches light speed.
  for (let k = 0; k < kinks; k++) {
    const u = (k + 0.5) / kinks
    s += ring(14 + u * 172, yAt(u), 4.6, ctx.lite, 0.8, 0.3)
    s += dot(14 + u * 172, yAt(u), 1.7, ctx.lite, 0.9)
  }
  // The loop the string can close into, and the weight of the string itself.
  s += `<ellipse cx="100" cy="70" rx="${28 + kinks * 7}" ry="${9 + phase * 9}" fill="none" stroke="${ctx.c}" stroke-width="1" opacity="0.32" stroke-dasharray="3 4"/>`
  for (let k = 0; k < 3; k++) s += dot(100 + (k - 1) * 9, 112, 1.3, ctx.c, 0.5)
  return s + txt(100, 124, `${kinks} cusps · μ ${(0.2 + phase).toFixed(2)}`, ctx.lite, 8)
}

export function isGenerative(viz: string): boolean {
  return viz.startsWith('gen:')
}

export function drawGenerative(viz: string, ctx: GenCtx): string {
  const parts = viz.split(':')
  const family = parts[1]
  const p = parts.slice(2).map((v) => Number(v) || 0)
  switch (family) {
    case 'lattice':
      return lattice(ctx, p[0] ?? 6, p[1] ?? 5, p[2] ?? 0)
    case 'flow':
      return flow(ctx, p[0] ?? 2, p[1] ?? 0.5, p[2] ?? 0.5)
    case 'brane':
      return brane(ctx, p[0] ?? 3, p[1] ?? 0.4, p[2] ?? 4)
    case 'graph':
      return graph(ctx, p[0] ?? 7, p[1] ?? 2, p[2] ?? 0.3)
    case 'spectrum':
      return spectrum(ctx, p[0] ?? 6, p[1] ?? 0.5, p[2] ?? 0.4)
    case 'orbit':
      return orbit(ctx, p[0] ?? 0.4, p[1] ?? 0.5, p[2] ?? 3)
    case 'hierarchy':
      return hierarchy(ctx, p[0] ?? 5, p[1] ?? 0.7, p[2] ?? 0.2)
    case 'fibration':
      return fibration(ctx, p[0] ?? 6, p[1] ?? 4, p[2] ?? 0.3)
    case 'braid':
      return braid(ctx, p[0] ?? 3, p[1] ?? 3, p[2] ?? 0.3)
    case 'foam':
      return foam(ctx, p[0] ?? 3, p[1] ?? 5, p[2] ?? 0.3)
    case 'flicker':
      return flicker(ctx, p[0] ?? 3, p[1] ?? 0.4, p[2] ?? 0.3)
    case 'automaton':
      return automaton(ctx, p[0] ?? 110, p[1] ?? 18, p[2] ?? 9)
    case 'repair':
      return repair(ctx, p[0] ?? 4, p[1] ?? 8, p[2] ?? 0.5)
    case 'basin':
      return basin(ctx, p[0] ?? 4, p[1] ?? 0.6, p[2] ?? 0.4)
    case 'info':
      return information(ctx, p[0] ?? 0.3, p[1] ?? 3, p[2] ?? 0.3)
    case 'copy':
      return copies(ctx, p[0] ?? 4, p[1] ?? 0.5, p[2] ?? 0.5)
    case 'cone':
      return cone(ctx, p[0] ?? 0.5, p[1] ?? 4, p[2] ?? 0.5)
    case 'type':
      return proof(ctx, p[0] ?? 3, p[1] ?? 0.5, p[2] ?? 0.5)
    case 'frame':
      return frame(ctx, p[0] ?? 4, p[1] ?? 0.5, p[2] ?? 0.4)
    case 'rg':
      return rg(ctx, p[0] ?? 4, p[1] ?? 2, p[2] ?? 0.3)
    case 'syndrome':
      return syndrome(ctx, p[0], p[1], p[2])
    case 'tensor':
      return tensor(ctx, p[0] ?? 5, p[1] ?? 4, p[2] ?? 2)
    case 'tension':
      return tension(ctx, p[0] ?? 0.4, p[1] ?? 2, p[2] ?? 20)
    default:
      return grid(ctx, 20, 0.06) + txt(100, 62, '?', ctx.c, 18, 0.6)
  }
}

/** Builds a canonical generated key. Parameters are rounded so keys stay stable. */
export function genViz(family: string, ...params: number[]): `gen:${string}` {
  return `gen:${family}:${params.map((v) => Math.round(v * 100) / 100).join(':')}`
}
