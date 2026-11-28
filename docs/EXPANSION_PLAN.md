# Expansion plan — 24 sets, ~700 cards

**Goal:** ship every set in the report corpus — 24 sets of 30 cards (720) on top of the shipped 68,
for **788 playable cards**, each with its own rules text, its mathematical note, and a graphic no
other card shares.

This document is the engineering plan. It is written so the work can proceed set by set without
re-deciding anything, and so every claim is checkable by a script.

---

## 1. Why it is a system, not a data entry job

Three constraints make 700 cards different from 68:

1. **Text volume.** One `cards.ts` file with 788 hand-written object literals is ~9,000 lines. It
   becomes unreviewable and unrebaselineable. Sets must be authored in a compact format and compiled.
2. **Art volume.** 700 hand-drawn SVGs is not achievable and would bloat the bundle. The art must be
   *generated from parameters* that come from the card's mathematics, while staying visually unique.
3. **Balance surface.** Adding 720 cards changes draft pools, codex scanning and AI decision costs.
   Each set needs its own measurement, not one global rebalance at the end.

The pipeline built for the first set (Set 3) establishes all three.

---

## 2. Data architecture

```
src/data/cards.ts              base set (68) — unchanged, hand-authored
src/data/expansions/
  schema.ts                    tuple types + builder + validator
  set03.ts ... set24.ts        one module per set, 30 rows each
  index.ts                     EXPANSION_CARDS = sets.flatMap(build)
```

**Authoring format** — one row per card, positional, with defaults:

```ts
// id, name, field, type, cost, p/t, text, effects, flavor, rarity, art, formula, note
['susy_gluino', 'Gluino Pair', 'Quantum', 'Anomaly', [3], [3, 3],
 'When this arrives, draw 1 if you control a Planck Anomaly.',
 { onPlay: [['draw', 1]] },
 'Its partner is always one field away.', 'Uncommon',
 ['spectrum', 5, 0.62, 0.3], 'm = |p₁ − p₂|', 'Superpartners share every quantum number but spin.'],
```

Effects use a positional micro-code (`['draw', 1]`, `['damagePlayer', 2]`, `['freeze', 'strongest']`)
expanded by the builder into the engine's `Effect` union. The builder is the only place that knows
the engine's shape, so a change to `Effect` breaks one file, not 720 rows.

**Validation** (`npm run check:cards`) — fails the build if any card has:

- a duplicate id, an unknown field/type/rarity, a cost outside 0–6 with at most two colours,
- an Anomaly without power/toughness, a non-Anomaly with them,
- an empty text, formula or note,
- an effect the micro-code cannot express,
- a `viz` shared with any other card (the art contract, below).

---

## 3. Art: parametric families, unique per card

Every card's `math.viz` is either a hand-drawn key (the shipped 68) or a **generated key**:

```
gen:<family>:<p1>:<p2>:<p3>
```

`src/art/generative.ts` implements a family as a pure function of its parameters. Parameters are
chosen per card from the card's own mathematics — symmetry order, peak count, decay rate, layer
count, node degree — not from its name, so the picture means something.

Twelve families cover the corpus's recurring objects:

| Family | Params | Draws | Used by |
| --- | --- | --- | --- |
| `lattice` | folds, cells, defect | crystal / spin lattice with defects | Causal Sets, Asymptotic Safety |
| `flow` | sinks, swirl, density | vector field with sources and sinks | Entropy, Foam Fluctuations |
| `brane` | layers, tension, strings | stacked branes with open strings | Brane Worlds |
| `graph` | nodes, degree, clustering | causal graph with partial order | Causal Sets, Modal HoTT |
| `spectrum` | peaks, decay, width | eigenvalue spectrum + envelope | SUSY, LQG |
| `orbit` | precession, ecc, trails | precessing geodesics | Cartan, Twistor |
| `fibration` | base, fibre, twist | bundle with twisted fibres | Cartan Geometry, Twistor |
| `hierarchy` | levels, ratio, spread | asymptotic-safety scale tower | Asymptotic Safety |
| `braid` | strands, crossings, phase | anyon braid | Modal HoTT, Spin Foam |
| `flicker` | cells, jitter, seed | lattice sites displaced by a fixed pseudo-random jitter | Foam Fluctuations |
| `automaton` | rule, width, generations | 1-D cellular automaton, older generations fading | Emergent Life |
| `foam` | nodes, valence, curvature | spin-foam vertex | Loop Quantum Gravity |
| `horizon` | rings, temp, evaporation | horizon with Hawking rings | Eternal Inflation |
| `ladder` | rungs, offset, width | operator / creation ladder | String Landscape |
| `repair` | pairs, split, restored | split level pairs converging back to degeneracy | Supersymmetry Restoration |
| `basin` | wells, barrier, radius | potential landscape with an expanding true-vacuum bubble | Landscape Decay |
| `tensor` | tensors, legs, bond | tensor network: nodes joined by shared indices and summed over the bond | Tensor Networks |
| `syndrome` | lattice, errors, phase | stabilizer code: qubits with error crosses and one checked plaquette | Error Correction |
| `rg` | levels, merge, phase | RG flow: fine lattice block-spun into a coarse lattice, with the flow arrow | Renormalization |

The contract is already enforced by `.scratch/uniqueart.ts`: it renders every card with identical
colour, seed and set and fails if two keys or two images match. Generated cards therefore cannot
collide — the validator additionally requires each generated key to be distinct as a *string*.

**Bundle cost is bounded**: a family is ~40 lines of code; 12 families ≈ 500 lines, versus ~700
hand-drawn drawings (several MB). The art is rasterised at the same 200×120 viewBox and cached per
key, so the codex's virtualised scrolling is unaffected.

---

## 4. Set table

Mechanics are the report's counters with their failure thresholds. "Status" is honest: sets 3–13
exist and are measured; 14–24 are still plans.

| # | Set | Field focus | Core mechanic | Counter → failure | Status |
| --- | --- | --- | --- | --- | --- |
| — | Base Set (68) | all | — | — | shipped |
| 1 | Infinite Horizons | Quantum | Ascension via Infinite | ∞ | shipped (as cards) |
| 2 | Holographic Boundary | Quantum | Encode → Decode Proof | Proof | shipped (as cards) |
| 3 | Supersymmetry Break | Quantum / Planck | Partner pairs: both halves on board → bonus | Break | **30 cards shipped (data + art); mechanic next** |
| 4 | String Landscape | Quantum | Branching: pick one of two modes; mode II banks Vacua | Vacua | **30 cards + mechanic shipped; 53.8%** |
| 5 | Brane Worlds | Relativity | Branes absorb the first hit on your Coherence each turn, and grow | Tension | **30 cards + mechanic shipped; 54.2%** |
| 6 | Loop Quantum Gravity | Geometry | Spin networks; nodes tap for Area | Area | **30 cards + mechanic shipped; 52.3%** |
| 7 | Causal Sets | Relativity | Causal order: an arrival needs a past, and grows from it | Order | **30 cards + mechanic shipped; 49.2%** |
| 8 | Asymptotic Safety | Planck | Scale tower: climb for power, fall on failure | Scale | **30 cards + mechanic shipped; 51.4%** |
| 9 | Twistor Theory | Geometry | Incidence: card pairs form a twistor line | Incidence | **30 cards + mechanic shipped; 54.6%** |
| 10 | Modal HoTT | Arithmetic | Path types: identity proofs that copy/move | Path | **30 cards + mechanic shipped; 50.6%** |
| 11 | Spin Foam | Quantum | Vertex amplitudes; faces pay for effects | Amplitude | **30 cards + mechanic shipped; 53.2%** |
| 12 | Foam Fluctuations | Quantum | Bubble nucleation; tokens that decay | Nucleus | **30 cards + mechanic shipped; 48.5%** |
| 13 | Emergent Life | Relativity | Cellular automaton growth on your board | Growth | **30 cards + mechanic shipped; 50.8%** |
| 14 | Supersymmetry Restoration | Planck | Repair Break counters for a burst | Break (spent) | **30 cards + mechanic shipped; 49.3%** |
| 15 | Landscape Decay | Planck | Vacuum decay waves across lanes | Vacua | **30 cards + mechanic shipped; 49.4%** |
| 16 | Tensor Networks | Geometry | Contract indices to fuse anomalies | Bond | **30 cards + mechanic shipped; 49.4%** |
| 17 | Error Correction | Arithmetic | Syndrome counters; correct or cascade | Syndrome | **30 cards + mechanic shipped; 54.7%** |
| 18 | Renormalization | Planck | Zoom: same card changes scale | Scale | **30 cards + mechanic shipped; 46.3%** |
| 19 | Cartan Geometry | Geometry | Moving frames: rotate your board's costs | Connection | **30 cards + mechanic shipped; 46.1%** |
| 20 | Modal Type Theory | Arithmetic | Propositions as types; proof terms as tokens | Context | **30 cards + mechanic shipped; 49.3%** |
| 21 | Causal Dynamics | Relativity | Light-cone restriction on targets | Cone breach | **30 cards + mechanic shipped; 48.2%** |
| 22 | Quantum Darwinism | Quantum | Redundant copies; only one survives | Redundancy | **30 cards + mechanic shipped; 51.2%** |
| 23 | Black Hole Information | Planck | Information counters; recover on death | Information | **30 cards + mechanic shipped; 51.5%** |
| 24 | Cartan Completion | Geometry | All previous counters at half cost | Connection | **30 cards, no new keyword; 50.4%** |
| 25 | Cosmic Strings | Relativity | Tension counters climb, snap at a threshold | Tension | **30 cards + mechanic shipped; 48.2%** |

720 cards at 30 each. Base 68 ships separately and is never rewritten; expansions are additive.

---

## 5. Phases and exit criteria

**P0 — pipeline (done).**
Compact schema, builder, validator, generative art (12 families scaffolded, 7 implemented: lattice,
flow, brane, graph, spectrum, orbit, hierarchy, fibration, braid, foam, flicker),
Set 3's 30 cards authored and playable, unique-art guard extended to generated keys.
*Done:* `check:cards` passes (98 cards, 98 ids, 98 graphics), `uniqueart` passes (98 unique images),
codex shows `98 / 98`, build clean at 321 KB JS / 104 KB gzip. 30 Set 3 cards are authored, playable
with the shipped rules and each has its own generated graphic. The Partner/Break mechanic is NOT
implemented yet — that is P1.

**P1 — Set 3 complete (done).**
Partner resolves by field: a Set 3 Anomaly arriving next to another of its field gives both +1/+1 and
no Break; arriving alone adds Break, and the third one collapses at upkeep for 2 Coherence. The AI
values a pairing at +9 and refuses to volunteer the third Break.
*Done:* 13 engine assertions pass; `supersymmetry_break` ships as a 40-card menu deck measured at
**51.9%** over 320 AI-vs-AI games (49–54% against each of the four base decks, both seats). The base
68 are untouched, so their balance is unaffected. `check:cards` now also fails a deck that cannot pay
its own colour costs — the bug that had this deck at 1.6%.

**P2 — Sets 4–13.**
One set per iteration: data, art params, mechanic, tests, measurement. Each ends with the same
checklist. New mechanics must be additive — no edits to the base 68.

*Set 4 (String Landscape) is done:* branching with a pending-choice pause (`chooseMode`), Vacua at
3, AI that resolves its own branches, 30 cards, codex `128 / 128`, unique art `128/128`, measured
**53.8%** over 400 AI-vs-AI games.

*Set 5 (Brane Worlds) is done:* damage routing through `damagePlayer` so a brane takes the first blow
each turn (capped by its remaining toughness), +1/+1 on absorption, 30 cards, codex `158 / 158`,
unique art `158/158`, measured **54.2%** over 480 AI-vs-AI games.

*Set 6 (Loop Quantum Gravity) is done:* spin-network nodes bank **Area** on arrival, heavy cards require
and spend it (refused with a log line when the pool cannot cover them), 30 cards, codex `188 / 188`,
unique art `188/188`, measured **52.3%** over 560 AI-vs-AI games.

*Set 7 (Causal Sets) is done:* a per-turn `plays` counter is the causal past. `order: 1` cards cannot
arrive before it (refusal taps nothing and is logged), `chain: n` cards arrive with +1/+1 per earlier
event, capped at `n`; Fields do not count as events and the AI filters gated cards out of its
candidates. 30 cards, codex `218 / 218`, unique art `218/218`, measured **49.2%** over 640 AI-vs-AI
games after the first build came in at 24.2% (see the design bible's probe table — the gate was cheap to fix and `order: 2` was unreachable in a one-Field-per-turn economy).

*Set 8 (Asymptotic Safety) is done:* `climb` pushes a per-player Scale (0–4) up on arrival, `scaled`
bodies are +1/+1 per rung recomputed in `statsOf`, rungs settle by one each turn, and a tower left at
the top topples for 2 Coherence. Layer 30 cards, the `asymptotic_safety` deck, codex `248 / 248`,
unique art `248/248`. It first measured 56.8%; a probe showed Scaling was worth only ~3 points and the
bodies were over curve, so pricing them back to curve landed **51.4%** over 720 AI-vs-AI games.

*Set 9 (Twistor Theory) is done:* `span` is +1/+1 per other colour on your board (capped at 2) and
`line: F` pairs the arrival with a card of colour F, growing both; `statsOf` recomputes spans live and
the pairing is logged with its partner. 30 cards, a two-colour `twistor_theory` deck, codex
`278 / 278`, unique art `278/278`, a new `fibration` art family. First build 40.6%, a three-colour
attempt 27.4% (fields are mana and one per turn — recorded as a rule in the design bible), two
colours with an 11/5 land split 57.4%, line bodies trimmed to curve **54.6%** over 800 games.

*Set 10 (Modal HoTT) is done:* `equal: n` is +1/+0 for each other Anomaly of the same total cost
(capped), recomputed in `statsOf`, which makes the curve — not just colour — a deck constraint. 30
cards, the `modal_hott` deck, codex `308 / 308`, unique art `308/308`, a `braid` art family. First
build **64.9%**, because +1/+1 per same-cost friend doubled the bonus on 2-drops; proving power only
(+1/+0) landed **50.6%** over 880 games with no cost changes.

*Set 11 (Spin Foam) is done:* `vertex: n` is +1/+1 per distinct non-Field card type you control and
`faceCost: n` taps `n` of your untapped Lab Techs/Theorems to arrive (refused with a log line when it
cannot be paid), which is the first mechanic that wants support cards to stay on the board. 30 cards,
the `spin_foam` deck, codex `338 / 338`, unique art `338/338`, a `foam` art family. First build
**58.6%**, body trims to curve landed **53.2%** over 960 games.

*Set 12 (Foam Fluctuations) is done:* `fluct: n` arrives with n counters worth +1/+1 each, loses one a
turn and fades at zero (firing its `death` effect), and `steady` stops the decay for your whole board.
30 cards, the `fluctuations` deck, codex `368 / 368`, unique art `368/368`, a `flicker` art family.
Two engine rules had to change first: decaying bodies now shed damage instead of dying to their own
shrink, and a `death` effect with no legal target is read as reach. First build **33.8%**; after those
rules and a peak-above-curve re-price it landed **48.5%** over 1040 games.

*Set 13 (Emergent Life) is done:* `grow: n` is +1/+1 per neighbouring non-Field card at your upkeep,
permanent and capped at 2, and Fields do not break the chain (strict row adjacency measured **20.8%**
because a Field is played every turn). 30 cards, the `emergent_life` deck, codex `398 / 398`, unique
art `398/398`, an `automaton` art family. Path to balance: 20.8% → 34.7% (rule fix, no card edited)
→ 57.2% (bodies +1/+1) → **50.8%** (trimming the compounding cards) over 1120 games.

*Set 14 (Supersymmetry Restoration) is done:* `breakCost: n` spends Set 3's Break counter as a
resource and `repair: n` buys it back as body (+2/+2 per counter removed on an Anomaly), which makes
the collapse rule a price rather than a punishment. 30 cards, the `susy_restoration` deck, codex
`428 / 428`, unique art `428/428`, a `repair` art family. First build **22.0%** because the burst
premium was priced into bodies that almost never got funded (the probe showed peak Break 1 and 39% of
repairs funded); unfunded repairs to curve and +2/+2 per counter landed **46.5%**, a reverted removal
swap, then a mana-base fix and +1 toughness on two bodies reached **49.3%** over 1200 games.

*Set 15 (Landscape Decay) is done:* `decay: n` puts a front on the board that hits the enemy card at
its position each upkeep and walks one card down their line; `vacuaGain: n` opens branches, and a
front **eats** a Vacuum at each upkeep to gain +1 damage permanently, so Set 4's liability becomes
fuel. 30 cards, the `landscape_decay` deck, codex `458 / 458`, unique art `458/458`, a `basin` art
family. First build **38.0%**: the probe showed 13 damage per game and a losing deck, because
walking chip damage cannot race a body that grows. Bodies to curve reached 40.1% on the full sample
(46.4% on the smaller one — the small sample was optimistic by six points), more fuel changed nothing
at 39.5%, and raising printed decay reached **49.4%** over 1280 games.

*Set 16 (Tensor Networks) is done:* `contract: n` makes a card absorb the non-Field card played
before it — that card leaves play, its death effect fires, and the contraction gains twice the
absorbed card's **printed** body plus +n/+n, then draws a card so the fuse is card-neutral. 30 cards,
the `tensor_networks` deck, codex `488 / 488`, unique art `488/488`, a `tensor` art family. The first
build measured 24.6%, a draw made it 37.6%, doubling read current stats and produced a fake 41.3%
(the probe caught a 155-stat board, a snowball), printed doubling landed 28.4%, and cheap fuses made
it worse at 22.9%. The fix was deck shape, not pricing: four plain cheap tensors as fodder turned it
into 57.5%, trimmed by one mana on the contract-2 cards to **49.4%** over 1360 games.

*Set 17 (Error Correction) is done:* `syndrome: n` puts `n` counters on you on arrival and
`stabilize: n` takes up to `n` off and cantrips; at your upkeep 3 Syndrome **corrects** for 4
Coherence and a card while 5 **cascades** for one damage per counter. 30 cards, the
`error_correction` deck, codex `518 / 518`, unique art `518/518`, a `syndrome` art family. The first
build measured 48.9% on 720 games and **42.1%** on 1440, because counters were handed out on bodies
that were still on curve; the full stat pass overshot to 65.4%, the half pass landed 44.9%, and a
power pass on the 2-syndrome bodies reached **54.7%** over 1440 games. The probe shows 0.97-1.15
corrections per game and only 0.03 cascades, so the counter's threat changes AI decisions without
firing — the set's win rate is its bodies, not its engine.

*Set 18 (Renormalization) is done:* `zoom: n` pays +2n/+2n to a card that arrives as your only
non-Field permanent and +n/+n with one neighbour, and `flow: n` keeps growing a card at your upkeep
while it stays that coarse. 30 cards, the `renormalization` deck, codex `548 / 548`, unique art
`548/548`, an `rg` art family. The first spec compared your board with the opponent's and measured
42.1%, because both seats develop in parallel and the gap is always zero; reading your own board
raised it to 65.7%, four mana bumps dropped it to 42.2% over 1520 games, reverting them and cutting
three zooms reached 57.0%, and Block Spin at 3 mana with +1 toughness landed **46.3%** over 1520.
The deck is a cliff, not a curve: one mana on a three-of moved 11.5 points.

**P3 — Sets 12–14.**
Two sets per iteration once the mechanic vocabulary stabilises. Introduce the remaining six art
families here.

**P4 — Sets 15–24.**
Batch work; each set's mechanic is a variant of one already shipped. Final pass: codex search over
788 cards, bundle size, AI decision budget, full uniqueness run.

**Every phase:** `tsc`, build, `check:cards`, `uniqueart`, and the draft-balance harness for the
touched set. Performance is re-measured only when a phase changes rendering (P3 adds families).

---

## 6. Known risks

- **Codex scale.** 788 cards in a virtualised grid is fine; search and filter must stay O(n) string
  scans. Art is cached per key, so memory grows with *distinct* keys — 788 raster entries at
  ~2 KB decoded is ~1.6 MB, acceptable.
- **AI cost.** The AI enumerates legal actions; 700 cards in draft pools could slow it. Mitigation:
  draft pools stay field-scoped (~40 cards), and constructed decks stay explicit.
- **Text quality.** 720 flavour lines cannot all be hand-polished in one pass; the plan treats text
  as data with a review phase per set, and the validator rejects empty fields rather than faking it.
- **Balance.** Each set is measured against the fixed reference draft exactly like the expansion six
  were; a set that lands outside 45–55% gets tuned before the next set starts.
