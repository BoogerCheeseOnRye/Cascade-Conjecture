import type {
  Aura, CardDef, CardType, Cost, Effect, Field, Keyword, Pick, Rarity,
} from '../../types'
import { genViz } from '../../art/generative'

/** Micro-code for abilities, so 700 rows never spell out the engine's unions. */
export type Op =
  | ['draw', number]
  | ['damagePlayer', number, ('opponent' | 'self')?]
  | ['damageAll', number, ('opponent' | 'self' | 'both')?]
  | ['damageAnomaly', number, Pick]
  | ['freeze', Pick]
  | ['bounce', Pick]
  | ['destroy', Pick, number?]
  | ['buffSelf', number, number]
  | ['buffAll', number, number]
  | ['heal', number]
  | ['token', number, number, number, string]
  | ['untapFields', number]
  | ['boundary', number, number]
  | ['ignite', Pick]

function op(o: Op): Effect {
  switch (o[0]) {
    case 'draw':
      return { kind: 'draw', n: o[1] }
    case 'damagePlayer':
      return { kind: 'damagePlayer', amount: o[1], who: o[2] ?? 'opponent' }
    case 'damageAll':
      return { kind: 'damageAll', amount: o[1], side: o[2] ?? 'opponent' }
    case 'damageAnomaly':
      return { kind: 'damageAnomaly', amount: o[1], pick: o[2] }
    case 'freeze':
      return { kind: 'freeze', pick: o[1] }
    case 'bounce':
      return { kind: 'bounce', pick: o[1] }
    case 'destroy':
      return { kind: 'destroy', pick: o[1], maxPower: o[2] }
    case 'buffSelf':
      return { kind: 'buffSelf', power: o[1], toughness: o[2] }
    case 'buffAll':
      return { kind: 'buff', power: o[1], toughness: o[2], pick: 'all', side: 'self' }
    case 'heal':
      return { kind: 'heal', amount: o[1] }
    case 'token':
      return { kind: 'token', n: o[1], power: o[2], toughness: o[3], name: o[4] }
    case 'untapFields':
      return { kind: 'untapFields', n: o[1] }
    case 'boundary':
      return { kind: 'boundary', amount: o[1], need: o[2] }
    case 'ignite':
      return { kind: 'ignite', pick: o[1] }
  }
}

export const ops = (list: Op[] | undefined): Effect[] | undefined =>
  list ? list.map(op) : undefined

/** One authored card. Kept terse on purpose: 30 of these per set, 24 sets. */
export interface Row {
  id: string
  name: string
  field: Field
  type: CardType
  cost: Cost
  pt?: [number, number]
  text: string
  flavor: string
  rarity: Rarity
  cascade: string
  /** [family, ...params] — becomes `gen:family:p1:p2:p3` */
  art: [string, ...number[]]
  formula: string
  note: string
  play?: Op[]
  death?: Op[]
  upkeep?: Op[]
  infinite?: Op[]
  backlash?: Op[]
  keywords?: Keyword[]
  aura?: Aura
  decode?: { cost: number; effect: Op[] }
  encode?: boolean
  /** Brane Worlds: this Anomaly absorbs damage from your Coherence. */
  brane?: boolean
  /** Loop Quantum Gravity: banks Area on arrival, and/or spends it to be played. */
  area?: number
  areaCost?: number
  /** Set-3 anomalies pair with any other anomaly of the same field. */
  partnerField?: boolean
  /** Branching card: label + micro-code per mode. Mode 1 costs a Vacua. */
  modes?: { label: string; effect: Op[] }[]
  /** Causal Sets: needs this many earlier plays this turn before it can arrive. */
  order?: number
  /** Causal Sets: arrives with +1/+1 per earlier play this turn, up to this much. */
  chain?: number
  /** Asymptotic Safety: pushes your Scale up by this much on arrival (max 4). */
  climb?: number
  /** Asymptotic Safety: +1/+1 for each rung of Scale. */
  scaled?: boolean
  /** Twistor Theory: +1/+1 per distinct colour you control, capped at this. */
  span?: number
  /** Twistor Theory: incident on this field — pairs with one of its cards. */
  line?: Field
  /** Modal HoTT: +1/+1 per other Anomaly of the same total cost, capped. */
  equal?: number
  /** Spin Foam: +1/+1 per distinct non-Field card type you control, capped. */
  vertex?: number
  /** Spin Foam: taps this many of your untapped Lab Techs/Theorems. */
  faceCost?: number
  /** Foam Fluctuations: fluctuation counters on arrival, +1/+1 each, decaying. */
  fluct?: number
  /** Foam Fluctuations: while you control this, counters do not decay. */
  steady?: boolean
  /** Emergent Life: +1/+1 per adjacent non-Field permanent at your upkeep, capped. */
  grow?: number
  /** Supersymmetry Restoration: the arrival stresses the vacuum by this much Break. */
  breakCost?: number
  /** Supersymmetry Restoration: removes up to this much Break, and bursts for each one. */
  repair?: number
  /** Landscape Decay: a front that walks the enemy line at this damage per upkeep. */
  decay?: number
  /** Landscape Decay: the arrival opens this many branches. */
  vacuaGain?: number
  /** Tensor Networks: absorb the previous non-Field permanent, gaining its body plus this. */
  contract?: number
  /** Error Correction: this arrival measures this many errors onto you. */
  syndrome?: number
  /** Error Correction: this arrival clears up to this much Syndrome, and cantrips if it did. */
  stabilize?: number
  /** Renormalization: +n/+n per non-Field permanent you are behind, capped at +2n. */
  zoom?: number
  /** Renormalization: +n/+n each upkeep while you are behind on non-Field permanents. */
  flow?: number
  /** Cartan Geometry: untap this many of your Fields on arrival. */
  holonomy?: number
  /** Modal Type Theory: spend this many Term tokens on arrival to arrive proved. */
  prove?: number
  /** Causal Dynamics: damage to the nearest enemy Anomaly on arrival. */
  cone?: number
  /** Causal Dynamics: damage to the furthest enemy Anomaly on arrival. */
  breach?: number
  /** Quantum Darwinism: Record counters that each absorb one lethal hit. */
  redundant?: number
  /** Cosmic Strings: Tension threshold; the card gains one counter per upkeep. */
  tension?: number
  /** What happens when the string snaps. */
  burst?: Op[]
  /** Black Hole Information: Information counters, paid out as Coherence when it collapses. */
  info?: number
}

export function buildCard(r: Row): CardDef {
  const [family, ...params] = r.art
  return {
    id: r.id,
    name: r.name,
    type: r.type,
    field: r.field,
    cost: r.cost,
    power: r.pt?.[0],
    toughness: r.pt?.[1],
    keywords: r.keywords,
    text: r.partnerField ? `${r.text} Partner: another ${r.field} Anomaly.` : r.text,
    flavor: r.flavor,
    rarity: r.rarity,
    cascade: r.cascade,
    math: { viz: genViz(family, ...params), formula: r.formula, note: r.note },
    onPlay: ops(r.play),
    onDeath: ops(r.death),
    upkeep: ops(r.upkeep),
    infinite: r.infinite ? { effect: ops(r.infinite)!, backlash: ops(r.backlash) } : undefined,
    aura: r.aura,
    decode: r.decode ? { cost: r.decode.cost, effect: ops(r.decode.effect)! } : undefined,
    encode: r.encode,
    brane: r.brane,
    area: r.area,
    areaCost: r.areaCost,
    partnerField: r.partnerField ? r.field : undefined,
    modes: r.modes?.map((m) => ({ label: m.label, effects: ops(m.effect)! })),
    order: r.order,
    chain: r.chain,
    climb: r.climb,
    scaled: r.scaled,
    span: r.span,
    line: r.line,
    equal: r.equal,
    vertex: r.vertex,
    faceCost: r.faceCost,
    fluct: r.fluct,
    steady: r.steady,
    grow: r.grow,
    breakCost: r.breakCost,
    repair: r.repair,
    decay: r.decay,
    vacuaGain: r.vacuaGain,
    contract: r.contract,
    syndrome: r.syndrome,
    stabilize: r.stabilize,
    zoom: r.zoom,
    flow: r.flow,
    holonomy: r.holonomy,
    prove: r.prove,
    cone: r.cone,
    breach: r.breach,
    redundant: r.redundant,
    tension: r.tension ? { at: r.tension, effect: ops(r.burst) ?? [] } : undefined,
    info: r.info,
  }
}

export interface Problem {
  id: string
  reason: string
}

const FIELDS: Field[] = ['Quantum', 'Planck', 'Geometry', 'Relativity', 'Arithmetic']
const TYPES: CardType[] = ['Anomaly', 'Field', 'LabTech', 'Equation', 'Theorem']
const RARITIES: Rarity[] = ['Common', 'Uncommon', 'Rare', 'Mythic']

/** Structural checks that must hold for every authored row. */
export function validate(rows: Row[], seenIds = new Set<string>()): Problem[] {
  const problems: Problem[] = []
  const viz = new Map<string, string>()
  for (const r of rows) {
    const bad = (reason: string) => problems.push({ id: r.id, reason })
    if (seenIds.has(r.id)) bad('duplicate id')
    seenIds.add(r.id)
    if (!FIELDS.includes(r.field)) bad(`unknown field ${r.field}`)
    if (!TYPES.includes(r.type)) bad(`unknown type ${r.type}`)
    if (!RARITIES.includes(r.rarity)) bad(`unknown rarity ${r.rarity}`)
    if (!r.name || !r.text || !r.flavor || !r.formula || !r.note) bad('empty required text')
    if (!r.cost || Object.keys(r.cost).length === 0) bad('missing cost')
    const pips = Object.values(r.cost).reduce((a, b) => a + (b ?? 0), 0)
    if (pips < 0 || pips > 8) bad(`implausible cost ${pips}`)
    if (Object.keys(r.cost).length > 2) bad('cost uses more than two colours')
    if (Object.keys(r.cost).some((k) => !FIELDS.includes(k as Field) && k !== 'Any')) bad('cost uses unknown colour')
    if (r.type === 'Anomaly' && (!r.pt || r.pt[0] === undefined)) bad('Anomaly without power/toughness')
    if (r.type !== 'Anomaly' && r.pt) bad('non-Anomaly with power/toughness')
    if (r.modes) {
      if (r.modes.length !== 2) bad('a branching card needs exactly two modes')
      if (r.modes.some((m) => !m.label || !m.effect.length)) bad('branching mode without label or effect')
    }
    if (r.brane && r.type !== 'Anomaly') bad('branes must be Anomalies')
    if (r.brane && (!r.pt || r.pt[1] < 3)) bad('a brane needs toughness 3 or more to absorb anything')
    if (r.partnerField && r.type !== 'Anomaly') bad('partner rule only applies to Anomalies')
    if (r.partnerField && r.type === 'Anomaly' && !r.pt) bad('partnered Anomaly without P/T')
    if (r.order !== undefined) {
      if (!Number.isInteger(r.order) || r.order < 1 || r.order > 2) bad(`implausible order ${r.order}`)
      if (r.type === 'Field') bad('a Field cannot wait for a causal past')
    }
    if (r.chain !== undefined) {
      if (r.type !== 'Anomaly') bad('chain growth only applies to Anomalies')
      if (!Number.isInteger(r.chain) || r.chain < 1 || r.chain > 3) bad(`implausible chain ${r.chain}`)
    }
    if (r.order !== undefined && r.chain !== undefined) bad('a card cannot be both late and growing')
    if (r.climb !== undefined && (!Number.isInteger(r.climb) || r.climb < 1 || r.climb > 2)) {
      bad(`implausible climb ${r.climb}`)
    }
    if (r.scaled && r.type !== 'Anomaly') bad('scaling only applies to Anomalies')
    if (r.span !== undefined) {
      if (r.type !== 'Anomaly') bad('span only applies to Anomalies')
      if (!Number.isInteger(r.span) || r.span < 1 || r.span > 3) bad(`implausible span ${r.span}`)
    }
    if (r.line !== undefined) {
      if (r.type === 'Field') bad('a Field cannot be incident on a colour')
      if (!FIELDS.includes(r.line)) bad(`unknown line colour ${r.line}`)
    }
    if (r.equal !== undefined) {
      if (r.type !== 'Anomaly') bad('equality only applies to Anomalies')
      if (!Number.isInteger(r.equal) || r.equal < 1 || r.equal > 3) bad(`implausible equal ${r.equal}`)
    }
    if (r.vertex !== undefined) {
      if (r.type !== 'Anomaly') bad('a vertex only applies to Anomalies')
      if (!Number.isInteger(r.vertex) || r.vertex < 1 || r.vertex > 3) bad(`implausible vertex ${r.vertex}`)
    }
    if (r.grow !== undefined) {
      if (r.type !== 'Anomaly') bad('growth only applies to Anomalies')
      // Two live neighbours is the most a line can offer, so a cap above 2 is a lie.
      if (!Number.isInteger(r.grow) || r.grow < 1 || r.grow > 2) bad(`implausible grow ${r.grow}`)
    }
    if (r.fluct !== undefined) {
      if (r.type !== 'Anomaly') bad('fluctuations only apply to Anomalies')
      if (!Number.isInteger(r.fluct) || r.fluct < 1 || r.fluct > 4) bad(`implausible fluct ${r.fluct}`)
    }
    if (r.steady !== undefined && r.steady) {
      if (r.type !== 'Theorem' && r.type !== 'LabTech') bad('only support can be steady')
      if (r.fluct !== undefined) bad('a steady card cannot also fluctuate')
    }
    if (r.breakCost !== undefined) {
      if (r.type === 'Field') bad('a Field cannot add Break')
      if (!Number.isInteger(r.breakCost) || r.breakCost < 1 || r.breakCost > 2) {
        bad(`implausible break cost ${r.breakCost}`)
      }
    }
    if (r.repair !== undefined) {
      // Break maxes at BREAK_LIMIT (3), and the collapse clears it, so repairing
      // more than 3 is a lie for the same reason a grow cap above 2 is.
      if (!Number.isInteger(r.repair) || r.repair < 1 || r.repair > 3) bad(`implausible repair ${r.repair}`)
      if (r.type === 'Field') bad('a Field cannot repair Break')
    }
    if (r.decay !== undefined) {
      if (r.type === 'Field') bad('a Field cannot carry a decay front')
      if (!Number.isInteger(r.decay) || r.decay < 1 || r.decay > 3) bad(`implausible decay ${r.decay}`)
    }
    if (r.vacuaGain !== undefined) {
      if (r.type === 'Field') bad('a Field cannot open a branch')
      if (!Number.isInteger(r.vacuaGain) || r.vacuaGain < 1 || r.vacuaGain > 2) bad(`implausible vacua gain ${r.vacuaGain}`)
    }
    if (r.contract !== undefined) {
      if (r.type !== 'Anomaly') bad('only an Anomaly can contract: the absorbed body has to land on something')
      if (!Number.isInteger(r.contract) || r.contract < 1 || r.contract > 3) bad(`implausible contract ${r.contract}`)
    }
    if (r.syndrome !== undefined) {
      if (r.type === 'Field') bad('a Field cannot measure errors')
      if (!Number.isInteger(r.syndrome) || r.syndrome < 1 || r.syndrome > 3) bad(`implausible syndrome ${r.syndrome}`)
    }
    if (r.stabilize !== undefined) {
      if (r.type === 'Field') bad('a Field cannot stabilize a code')
      // The cascade clears the counter at 5, so clearing more than 3 at once is a lie.
      if (!Number.isInteger(r.stabilize) || r.stabilize < 1 || r.stabilize > 3) bad(`implausible stabilize ${r.stabilize}`)
      if (r.syndrome !== undefined) bad('a card cannot both measure and stabilize')
    }
    if (r.zoom !== undefined) {
      if (r.type !== 'Anomaly') bad('only an Anomaly has a body to zoom')
      if (!Number.isInteger(r.zoom) || r.zoom < 1 || r.zoom > 3) bad(`implausible zoom ${r.zoom}`)
    }
    if (r.flow !== undefined) {
      if (r.type !== 'Anomaly') bad('only an Anomaly has a body to flow')
      if (!Number.isInteger(r.flow) || r.flow < 1 || r.flow > 2) bad(`implausible flow ${r.flow}`)
    }
    if (r.info !== undefined) {
      if (r.type !== 'Anomaly') bad('only an Anomaly carries information')
      // Four Information is a body worth four Coherence when it dies: a whole card's worth.
      if (!Number.isInteger(r.info) || r.info < 1 || r.info > 4 || r.info > (r.pt?.[1] ?? 0))
        bad(`implausible info ${r.info}`)
    }
    if (r.redundant !== undefined) {
      if (r.type !== 'Anomaly') bad('only an Anomaly can be copied into the environment')
      // Three records is a card that must be killed four times.
      if (!Number.isInteger(r.redundant) || r.redundant < 1 || r.redundant > 3) bad(`implausible redundant ${r.redundant}`)
    }
    if (r.cone !== undefined || r.breach !== undefined) {
      if (r.type === 'Field') bad('a Field does not reach anything')
      if (r.cone !== undefined && r.breach !== undefined) bad('one card cannot strike both ends of the cone')
      const n = r.cone ?? r.breach
      if (!Number.isInteger(n) || (n as number) < 1 || (n as number) > 5) bad(`implausible cone damage ${n}`)
    }
    if (r.prove !== undefined) {
      if (r.type === 'Field') bad('a Field cannot be proved')
      // Three terms is +6/+6, which is already a two-card swing on one body.
      if (!Number.isInteger(r.prove) || r.prove < 1 || r.prove > 3) bad(`implausible prove ${r.prove}`)
    }
    if (r.holonomy !== undefined) {
      if (r.type === 'Field') bad('a Field cannot rotate a frame')
      if (!Number.isInteger(r.holonomy) || r.holonomy < 1 || r.holonomy > 3) bad(`implausible holonomy ${r.holonomy}`)
    }
    if (r.faceCost !== undefined) {
      if (r.type === 'Field') bad('a Field cannot be paid for with faces')
      if (!Number.isInteger(r.faceCost) || r.faceCost < 1 || r.faceCost > 3) bad(`implausible face cost ${r.faceCost}`)
    }
    const key = genViz(String(r.art[0]), ...r.art.slice(1).map(Number))
    const prev = viz.get(key)
    if (prev) bad(`shares art key with ${prev} (${key})`)
    else viz.set(key, r.id)
  }
  return problems
}
