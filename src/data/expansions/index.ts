import type { CardDef } from '../../types'
import { SET03 } from './set03'
import { SET04 } from './set04'
import { SET05 } from './set05'
import { SET06 } from './set06'
import { SET07 } from './set07'
import { SET08 } from './set08'
import { SET09 } from './set09'
import { SET10 } from './set10'
import { SET11 } from './set11'
import { SET12 } from './set12'
import { SET13 } from './set13'
import { SET14 } from './set14'
import { SET15 } from './set15'
import { SET16 } from './set16'
import { SET17 } from './set17'
import { SET18 } from './set18'
import { SET19 } from './set19'
import { SET20 } from './set20'
import { SET21 } from './set21'
import { SET22 } from './set22'
import { SET23 } from './set23'
import { SET24 } from './set24'
import { SET25 } from './set25'
import { buildCard, validate, type Problem } from './schema'

export const EXPANSION_SETS = [
  { name: 'Supersymmetry Break', rows: SET03 },
  { name: 'String Landscape', rows: SET04 },
  { name: 'Brane Worlds', rows: SET05 },
  { name: 'Loop Quantum Gravity', rows: SET06 },
  { name: 'Causal Sets', rows: SET07 },
  { name: 'Asymptotic Safety', rows: SET08 },
  { name: 'Twistor Theory', rows: SET09 },
  { name: 'Modal HoTT', rows: SET10 },
  { name: 'Spin Foam', rows: SET11 },
  { name: 'Foam Fluctuations', rows: SET12 },
  { name: 'Emergent Life', rows: SET13 },
  { name: 'Supersymmetry Restoration', rows: SET14 },
  { name: 'Landscape Decay', rows: SET15 },
  { name: 'Tensor Networks', rows: SET16 },
  { name: 'Error Correction', rows: SET17 },
  { name: 'Renormalization', rows: SET18 },
  { name: 'Cartan Geometry', rows: SET19 },
  { name: 'Modal Type Theory', rows: SET20 },
  { name: 'Causal Dynamics', rows: SET21 },
  { name: 'Quantum Darwinism', rows: SET22 },
  { name: 'Black Hole Information', rows: SET23 },
  { name: 'Cartan Completion', rows: SET24 },
  { name: 'Cosmic Strings', rows: SET25 },
]

export const EXPANSION_CARDS: CardDef[] = EXPANSION_SETS.flatMap((s) => s.rows.map(buildCard))

export function expansionProblems(): Problem[] {
  const seen = new Set<string>()
  const problems = EXPANSION_SETS.flatMap((s) => validate(s.rows, seen))
  for (const set of EXPANSION_SETS) {
    if (set.rows.length !== 30) {
      problems.push({ id: set.name, reason: `${set.rows.length} cards, a set is exactly 30` })
    }
  }
  if (new Set(EXPANSION_SETS.map((s) => s.name)).size !== EXPANSION_SETS.length) {
    problems.push({ id: 'sets', reason: 'duplicate set name' })
  }
  return problems
}
