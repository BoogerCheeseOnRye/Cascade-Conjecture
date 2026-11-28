import { FIELD_COLORS, CARD_TYPES } from '../game/cards.js'

function hash(s) {
  let h = 0
  for (let i = 0; i < s.length; i++) { h = ((h << 5) - h) + s.charCodeAt(i); h |= 0 }
  return Math.abs(h)
}

function lerpColor(c1, c2, t) {
  const r1 = parseInt(c1.slice(1,3), 16), g1 = parseInt(c1.slice(3,5), 16), b1 = parseInt(c1.slice(5,7), 16)
  const r2 = parseInt(c2.slice(1,3), 16), g2 = parseInt(c2.slice(3,5), 16), b2 = parseInt(c2.slice(5,7), 16)
  const r = Math.round(r1 + (r2 - r1) * t), g = Math.round(g1 + (g2 - g1) * t), b = Math.round(b1 + (b2 - b1) * t)
  return `#${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b.toString(16).padStart(2,'0')}`
}

function generateArt(card) {
  const color = FIELD_COLORS[card.field] || '#888'
  const darker = lerpColor(color, '#000', 0.4)
  const lighter = lerpColor(color, '#fff', 0.3)
  const h = hash(card.name || card.id || 'default')
  const seed = (v) => ((h >> v) & 0xff) / 255

  switch (card.type) {
    case CARD_TYPES.FIELD: return fieldArt(color, lighter, darker, seed, h)
    case CARD_TYPES.ANOMALY: return anomalyArt(color, lighter, darker, seed, h)
    case CARD_TYPES.LAB_TECH: return labTechArt(color, lighter, darker, seed, h)
    case CARD_TYPES.THEOREM: return theoremArt(color, lighter, darker, seed, h)
    case CARD_TYPES.AXIOM: return axiomArt(color, lighter, darker, seed, h)
    default: return anomalyArt(color, lighter, darker, seed, h)
  }
}

function svgWrap(inner) {
  return `<svg class="card-art-svg" viewBox="0 0 100 60" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`
}

function anomalyArt(color, lighter, darker, seed, h) {
  const cx = 30 + seed(0) * 40, cy = 20 + seed(1) * 20
  const r = 12 + seed(2) * 10
  const r2 = 6 + seed(3) * 8
  const swirls = Math.floor(3 + seed(4) * 4)
  const dots = Math.floor(8 + seed(5) * 12)
  let paths = ''
  for (let i = 0; i < swirls; i++) {
    const a = i / swirls * Math.PI * 2 + seed(6) * 0.5
    const a2 = a + 0.8 + seed(7) * 0.6
    const len = 15 + seed(8 + i) * 25
    const x1 = cx + Math.cos(a) * r, y1 = cy + Math.sin(a) * r
    const x2 = cx + Math.cos(a2) * (r + len), y2 = cy + Math.sin(a2) * (r + len)
    const cp1x = cx + Math.cos(a + 0.3) * (r + len * 0.4), cp1y = cy + Math.sin(a + 0.3) * (r + len * 0.4)
    paths += `<path d="M${x1.toFixed(0)},${y1.toFixed(0)} Q${cp1x.toFixed(0)},${cp1y.toFixed(0)} ${x2.toFixed(0)},${y2.toFixed(0)}" stroke="${lighter}" stroke-width="${0.8 + seed(10+i)*0.6}" fill="none" opacity="${0.3 + seed(12+i)*0.4}"/>`
  }
  let dotsHtml = ''
  for (let i = 0; i < dots; i++) {
    const dx = 5 + seed(16 + i * 2) * 90, dy = 5 + seed(17 + i * 2) * 50
    const dr = 1 + seed(18 + i * 2) * 2.5
    dotsHtml += `<circle cx="${dx.toFixed(0)}" cy="${dy.toFixed(0)}" r="${dr.toFixed(1)}" fill="${lighter}" opacity="${0.2 + seed(19+i)*0.5}"/>`
  }
  return svgWrap(`
    <defs>
      <radialGradient id="ag${h&0xfff}" cx="50%" cy="50%" r="60%">
        <stop offset="0%" stop-color="${lighter}" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="${darker}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="100" height="60" fill="${darker}" opacity="0.3" rx="2"/>
    <circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(0)}" fill="none" stroke="${lighter}" stroke-width="1" opacity="0.5"/>
    <circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r2.toFixed(0)}" fill="url(#ag${h&0xfff})" opacity="0.6"/>
    <circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${(r2*0.5).toFixed(0)}" fill="${lighter}" opacity="0.4"/>
    ${paths}
    ${dotsHtml}
  `)
}

function labTechArt(color, lighter, darker, seed, h) {
  const cols = 3 + Math.floor(seed(0) * 4)
  const rows = 2 + Math.floor(seed(1) * 3)
  const lines = Math.floor(6 + seed(2) * 8)
  let html = `<rect width="100" height="60" fill="${darker}" opacity="0.3" rx="2"/>`
  for (let i = 0; i < lines; i++) {
    const x1 = 10 + seed(10 + i * 2) * 80, y1 = 5 + seed(11 + i * 2) * 50
    const x2 = x1 + (seed(12 + i * 2) - 0.5) * 40, y2 = y1 + (seed(13 + i * 2) - 0.5) * 30
    html += `<line x1="${x1.toFixed(0)}" y1="${y1.toFixed(0)}" x2="${x2.toFixed(0)}" y2="${y2.toFixed(0)}" stroke="${lighter}" stroke-width="0.6" opacity="${0.3 + seed(14+i)*0.4}"/>`
  }
  const dotCount = Math.floor(4 + seed(3) * 6)
  for (let i = 0; i < dotCount; i++) {
    const cx = 10 + seed(20 + i * 2) * 80, cy = 10 + seed(21 + i * 2) * 40
    html += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="2.5" fill="none" stroke="${lighter}" stroke-width="0.8" opacity="0.6"/>`
    html += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="1" fill="${lighter}" opacity="0.5"/>`
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = 15 + c * (70 / (cols - 1 || 1)), cy = 15 + r * (30 / (rows - 1 || 1))
      html += `<rect x="${(cx-3).toFixed(0)}" y="${(cy-3).toFixed(0)}" width="6" height="6" fill="none" stroke="${lighter}" stroke-width="0.6" opacity="0.4" rx="1"/>`
    }
  }
  html += `<circle cx="50" cy="30" r="8" fill="none" stroke="${lighter}" stroke-width="0.8" opacity="0.3"/>`
  html += `<line x1="42" y1="30" x2="58" y2="30" stroke="${lighter}" stroke-width="0.6" opacity="0.3"/>`
  html += `<line x1="50" y1="22" x2="50" y2="38" stroke="${lighter}" stroke-width="0.6" opacity="0.3"/>`
  return svgWrap(html)
}

function theoremArt(color, lighter, darker, seed, h) {
  const rings = Math.floor(3 + seed(0) * 4)
  const rays = Math.floor(6 + seed(1) * 8)
  let html = `<rect width="100" height="60" fill="${darker}" opacity="0.3" rx="2"/>`
  for (let i = 0; i < rings; i++) {
    const r = 10 + i * 7 + seed(5 + i) * 5
    html += `<circle cx="50" cy="30" r="${r.toFixed(0)}" fill="none" stroke="${lighter}" stroke-width="${0.4 + i * 0.3}" opacity="${0.4 - i * 0.08}"/>`
    if (i % 2 === 0) {
      html += `<circle cx="50" cy="30" r="${(r-1).toFixed(0)}" fill="none" stroke="${lighter}" stroke-width="0.3" opacity="${0.15}" stroke-dasharray="3,4"/>`
    }
  }
  for (let i = 0; i < rays; i++) {
    const angle = i / rays * Math.PI * 2 + seed(10) * 0.3
    const len = 15 + seed(12 + i) * 15
    const x1 = 50 + Math.cos(angle) * 4, y1 = 30 + Math.sin(angle) * 4
    const x2 = 50 + Math.cos(angle) * len, y2 = 30 + Math.sin(angle) * len
    html += `<line x1="${x1.toFixed(0)}" y1="${y1.toFixed(0)}" x2="${x2.toFixed(0)}" y2="${y2.toFixed(0)}" stroke="${lighter}" stroke-width="0.5" opacity="0.35"/>`
  }
  const glyphs = ['∑', 'π', '∫', 'Δ', '∞', '√', 'θ', 'λ']
  const gi = Math.floor(seed(3) * glyphs.length)
  html += `<text x="50" y="38" text-anchor="middle" fill="${lighter}" font-size="18" font-weight="700" opacity="0.25" font-family="serif">${glyphs[gi]}</text>`
  const dots = Math.floor(4 + seed(4) * 6)
  for (let i = 0; i < dots; i++) {
    const dx = seed(20 + i * 2) * 80 + 10, dy = seed(21 + i * 2) * 40 + 10
    html += `<circle cx="${dx.toFixed(0)}" cy="${dy.toFixed(0)}" r="0.8" fill="${lighter}" opacity="0.3"/>`
  }
  return svgWrap(html)
}

function axiomArt(color, lighter, darker, seed, h) {
  let html = `
    <defs>
      <radialGradient id="axg${h&0xfff}" cx="50%" cy="50%" r="60%">
        <stop offset="0%" stop-color="${lighter}" stop-opacity="0.35"/>
        <stop offset="60%" stop-color="${color}" stop-opacity="0.1"/>
        <stop offset="100%" stop-color="${darker}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="100" height="60" fill="${darker}" opacity="0.3" rx="2"/>
    <rect x="15" y="8" width="70" height="44" fill="none" stroke="${lighter}" stroke-width="0.8" opacity="0.35" rx="3"/>
    <circle cx="50" cy="30" r="18" fill="url(#axg${h&0xfff})" opacity="0.7"/>
  `
  const bands = Math.floor(3 + seed(0) * 4)
  for (let i = 0; i < bands; i++) {
    const y = 12 + i * (36 / (bands + 1))
    html += `<line x1="20" y1="${y.toFixed(0)}" x2="80" y2="${y.toFixed(0)}" stroke="${lighter}" stroke-width="0.4" opacity="0.2" stroke-dasharray="${2 + i},${3 + i}"/>`
  }
  const diamonds = Math.floor(2 + seed(1) * 4)
  for (let i = 0; i < diamonds; i++) {
    const dx = 20 + seed(10 + i * 2) * 60, dy = 15 + seed(11 + i * 2) * 30
    const ds = 3 + seed(12 + i) * 4
    html += `<polygon points="${dx},${dy-ds} ${dx+ds},${dy} ${dx},${dy+ds} ${dx-ds},${dy}" fill="none" stroke="${lighter}" stroke-width="0.5" opacity="0.3"/>`
  }
  const glowDots = Math.floor(5 + seed(2) * 7)
  for (let i = 0; i < glowDots; i++) {
    const dx = 15 + seed(20 + i * 2) * 70, dy = 10 + seed(21 + i * 2) * 40
    const dr = 1 + seed(22 + i) * 2
    html += `<circle cx="${dx.toFixed(0)}" cy="${dy.toFixed(0)}" r="${dr.toFixed(1)}" fill="${lighter}" opacity="${0.15 + seed(23+i)*0.25}"/>`
  }
  return svgWrap(html)
}

function fieldArt(color, lighter, darker, seed, h) {
  let html = `
    <defs>
      <radialGradient id="fg${h&0xfff}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${lighter}" stop-opacity="0.25"/>
        <stop offset="100%" stop-color="${darker}" stop-opacity="0.1"/>
      </radialGradient>
    </defs>
    <rect width="100" height="60" fill="${darker}" opacity="0.2" rx="2"/>
    <circle cx="50" cy="30" r="20" fill="url(#fg${h&0xfff})" opacity="0.5"/>
  `
  const waves = Math.floor(3 + seed(0) * 3)
  for (let i = 0; i < waves; i++) {
    const y = 18 + i * 12
    const phase = seed(5 + i) * Math.PI * 2
    let path = `M0,${y}`
    for (let x = 0; x <= 100; x += 4) {
      const waveY = y + Math.sin(x * 0.1 + phase) * (4 + seed(10 + i) * 3)
      path += ` L${x},${waveY.toFixed(0)}`
    }
    html += `<path d="${path}" fill="none" stroke="${lighter}" stroke-width="0.5" opacity="${0.2 + i * 0.1}"/>`
  }
  const dots = Math.floor(6 + seed(2) * 8)
  for (let i = 0; i < dots; i++) {
    const dx = 10 + seed(20 + i * 2) * 80, dy = 10 + seed(21 + i * 2) * 40
    html += `<circle cx="${dx.toFixed(0)}" cy="${dy.toFixed(0)}" r="${0.5 + seed(22+i)*1.2}" fill="${lighter}" opacity="0.25"/>`
  }
  html += `<text x="50" y="35" text-anchor="middle" fill="${lighter}" font-size="14" opacity="0.2" font-weight="700">⬡</text>`
  return svgWrap(html)
}

export { generateArt }
