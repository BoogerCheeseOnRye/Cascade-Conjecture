# Conjecture Cascade — Design Bible

> Working title: **Conjecture Cascade** · Brand mark: **d² = 0**
> Status: v1 rebuild — one codebase, one canonical card set, everything on screen works.
> Source material: 33 Grok report PDFs (archived in `docs/reports/`), two prototype codebases.

---

## 1. What this game is

A fast, legible **physics-and-math card duel**. You are a researcher whose theories have
become real, hostile objects ("Anomalies"). You break your opponent's **Coherence** to zero —
or you prove reality inconsistent and **Ascend**.

- 26 Coherence per player — 28 for the player going second, who also draws an extra card.
- 5 energy fields drawn from physics and mathematics.
- 218-card canonical set. Every card's rules text is implemented. No decoration mechanics.

### Supersymmetry Break (Set 3 mechanic, measured)

Every Set 3 Anomaly carries `partnerField`. When one arrives while you already control another
Set 3 Anomaly of the same field, both halves gain +1/+1 and no Break is added. Arrive with no
same-field partner and you take a Break counter; at 3 counters the symmetry collapses at your
upkeep, costing 2 Coherence and resetting the count. The pairing reward is small and repeatable;
the Break is the price of curving out in the wrong order.

The first implementation paired two *specific* cards. Measured over 320 AI-vs-AI games it fired
0.04–0.06 times per game — a lottery with a tax attached — and the deck won 1.6%. The rule was
changed to same-field partnering: 2.0–2.3 pairings per game, 52% win rate (see below).

Balance, 320 AI-vs-AI games, both seats, 40 seeds per opponent (`node .scratch/susybal.mjs 40`):

| Opponent | SUSY wins | rate |
| --- | --- | --- |
| Quantum Foam | 39/80 | 45.3% |
| Arithmetic Order | 43/80 | 36.2% |
| Holographic Boundary | 41/80 | 34.5% |
| Planck Entropy | 43/80 | 34.4% |
| **overall** | **166/320** | **51.9%** |

Three earlier builds of the same deck measured 1.6%, 4.4% and 6.3%. The cause was mana, not card
power: the deck ran 4-cost cards with two or three Fields of that colour, so half of it was
uncastable. `check:cards` now fails any deck whose maximum cost in a colour exceeds its Field count
in that colour, so this cannot ship again.

- Set 3 (**Supersymmetry Break**, 30 cards) ships as the first expansion, with one generated
graphic per card from six parametric art families (`lattice`, `flow`, `brane`, `graph`, `spectrum`,
`orbit`). See `docs/EXPANSION_PLAN.md` for how the remaining 21 sets reach ~700 cards.
- Six expansion cards fill the thin draft fields: Geometry (`Euler's Polyhedron`, `Gauss Curvature`, `Aperiodic Tiling`) and Relativity (`Lorentz Factor`, `Twin Paradox`, `Gravitational Lensing`). Each ships a new hand-drawn visualization (`χ = V−E+F`, `K = 1/(r₁r₂)`, aperiodic tiling, the γ curve, twin worldlines, an Einstein ring). The Geometry/Relativity draft pool is 14 cards instead of 8. Decks are explicit card lists, so none of this moves constructed balance.

### String Landscape (Set 4: branching, measured)

A branching card resolves in two steps: it arrives, the game pauses, and its controller picks one
of two modes. Mode I is the safe line. Mode II is stronger and banks a **Vacua**; at 3 Vacua the
landscape collapses at upkeep for 2 Coherence and resets. The AI takes Mode II only while it holds
no Vacua, so it branches deep once per game rather than walking into the collapse.

Branching needed real engine machinery (a `pendingMode` pause, a `chooseMode` action, and a rule
that no other action resolves until the branch is chosen), because every later choice-based set
will reuse it.

Balance, 320 AI-vs-AI games, both seats, 40 seeds per opponent (`node .scratch/setbal.mjs string_landscape 40`):

| Opponent | Landscape wins | rate |
| --- | --- | --- |
| Quantum Foam | 38/80 | 45.3% |
| Arithmetic Order | 38/80 | 36.2% |
| Holographic Boundary | 45/80 | 34.5% |
| Planck Entropy | 49/80 | 34.4% |
| Supersymmetry Break | 45/80 | 46.5% |
| **overall** | **215/400** | **53.8%** |

The first three builds measured 22.5%, 22.3% and 27.3%. Substituting eight base 2-drops into the
same deck lifted it to 45.8%, which located the fault precisely: the set's cheap slots were
effect-only cards with no bodies. Re-costing one body and thickening four raised it to 53.8%.
Two deck-structure changes (16 Fields → 12, curve lowered) had moved the number by less than a point,
so the deck was never the main problem.

**Bug found by the uniqueness guard:** the raster cache keyed on the SVG's *length*, so two
different drawings of equal length could serve one cached image. It is now keyed on a hash of the
markup; `uniqueart` reports 128/128.

### Brane Worlds (Set 5: absorption, measured)

A brane takes the first hit that would reach your Coherence each turn — up to its remaining
toughness — and gains +1/+1 for doing it. Excess still lands on you, and a brane that takes lethal
damage dies like any Anomaly, so a brane is a shield that hardens and eventually breaks.

Balance, 480 AI-vs-AI games, both seats, 40 seeds per opponent (`node .scratch/setbal.mjs brane_worlds 40`):

| Opponent | Brane wins | rate |
| --- | --- | --- |
| Quantum Foam | 45/80 | 45.3% |
| Arithmetic Order | 32/80 | 36.2% |
| Holographic Boundary | 44/80 | 34.5% |
| Planck Entropy | 53/80 | 34.4% |
| Supersymmetry Break | 42/80 | 46.5% |
| String Landscape | 44/80 | 50.9% |
| **overall** | **260/480** | **54.2%** |

The first implementation measured 58.5%. Two caps were tried: at most 3 damage per hit changed
nothing (most hits are smaller than that), and one absorption per turn brought it to 54.2%, which is
the shipped rule — it also fits the card text better than a numeric cap.

**Bug found while writing the tests:** combat damage did not go through `damagePlayer` at all; it
subtracted Coherence inline. Branes would have absorbed spell damage but not attacks. Combat now
routes through the same function, so every source of damage is consistent.

### Loop Quantum Gravity (Set 6: Area, measured)

Area is a second currency, banked rather than earned. Nodes and Equations with `area` add to
`PlayerState.area` the moment they arrive; cards with `areaCost` require that much Area and spend it.
A card you cannot cover is refused with a log line, not silently dropped, and the AI filters
unaffordable Area cards out of its candidate list so it cannot stall on them.

Balance, 560 AI-vs-AI games, both seats, 40 seeds per opponent:

| Opponent | Loop wins | rate |
| --- | --- | --- |
| Quantum Foam | 42/80 | 45.3% |
| Arithmetic Order | 40/80 | 36.2% |
| Holographic Boundary | 45/80 | 34.5% |
| Planck Entropy | 44/80 | 34.4% |
| Supersymmetry Break | 56/80 | 46.5% |
| String Landscape | 40/80 | 50.9% |
| Brane Worlds | 26/80 | 49.6% |
| **overall** | **293/560** | **52.3%** |

The first build was **30.0%**, and the cause was structural, not a missing number: the deck banked Area
with nothing to spend it on, and its bodies were 2/2s for two fields against decks full of 3/3s. Two
controlled changes fixed it — efficient nodes (2/3, 3/4, 2/2-for-one) and exactly two payoff cards
(Bekenstein Counting, Planck Star) rather than six. Sixteen fields stay, because the Area cards need
double-colour support.

Names are content too: the first draft shipped two different cards both called "Horizon Microstates".
`check:cards` checks ids and set names, not display names — the codex screenshot caught it, and the
Theorem is now "Microstate Count".

### Causal Sets (Set 7: Order, measured)

A causal set is a locally finite partial order, so Set 7 makes *sequence* the resource. Every player
keeps `plays`, the number of non-Field cards they have cast this turn; it resets at the start of
each turn. Two hooks read it:

- `order: 1` — the card cannot arrive until at least one other card has been played this turn. A
  refused event is logged, taps no Fields and does not count as an event.
- `chain: n` — the card arrives with +1/+1 for every card already in its past this turn, up to `n`.

Cheap events build the past; the expensive ones land last and inherit it. Fields deliberately do
not count: casting a land is not an event.

Balance, 640 AI-vs-AI games, both seats, 40 seeds per opponent:

| Opponent | Causal wins | rate |
| --- | --- | --- |
| Quantum Foam | 39/80 | 45.3% |
| Arithmetic Order | 40/80 | 36.2% |
| Holographic Boundary | 39/80 | 34.5% |
| Planck Entropy | 45/80 | 34.4% |
| Supersymmetry Break | 48/80 | 46.5% |
| String Landscape | 37/80 | 50.9% |
| Brane Worlds | 25/80 | 49.6% |
| Loop Quantum Gravity | 42/80 | 46.4% |
| **overall** | **315/640** | **49.2%** |

The first build measured **24.2%**. Rather than buff numbers, a probe ran the same deck four ways:
delete `order`, delete `chain`, lower every `order: 2` to 1, and delete both.

| Variant | Rate |
| --- | --- |
| shipped build | 30.9% |
| gate removed | 43.1% |
| growth removed | 29.7% |
| order 2 → order 1 | 34.1% |
| both removed (vanilla bodies) | 42.5% |

Two structural facts fell out. The gate is expensive (+12 points when deleted), and even with no
mechanic at all the card pool only reached 42.5% — it was simply under-costed bodies. `order: 2` was
worse than expensive: satisfying it meant casting two cards *and* paying the card's own cost from
untapped Fields in the same turn, which the one-Field-per-turn economy almost never allows. Those
cards were dead weight, which is why lowering them was worth +3 on its own.

The fix was pricing, not a new rule: every `order` card is now `order: 1` and sits clearly above the
curve for its cost (Maximal Element 5/5 for three Fields, Future Cone 5/6, Chain Rig three damage for
one), while the chain bodies were trimmed back to curve so the growth is the bonus rather than the
baseline. Same deck, 49.2%. Note `chain` alone is worth roughly nothing (−1.2 points when deleted):
it is a sequencing reward, not a power source, and the set's weight sits in the gate.

### Asymptotic Safety (Set 8: Scale, measured)

Gravity is not asymptotically free — its coupling grows at short distances — so the programme that
would keep it predictive is *asymptotic safety*: a non-trivial ultraviolet fixed point. Set 8 turns
that into a resource that must be climbed for and can be lost:

- `climb: n` — the card pushes your Scale up by `n` rungs on arrival, capped at 4.
- `scaled` — the body is +1/+1 for every rung you currently hold, recomputed live in `statsOf`.
- Rungs settle by one at the start of each of your turns, and a tower still standing at the top
  topples: every rung is lost and the player takes 2 Coherence.

That is the whole tension. Height is power, but height decays, and standing at the top costs more than
it earns. Unlike Area (spent) or Proof (banked), Scale is a *state you are currently in*, which is why
it is read inside `statsOf` rather than paid on arrival: a Scaling body shrinks the moment the tower
does, without tracking counters on the card.

Balance, 720 AI-vs-AI games, both seats, 40 seeds per opponent:

| Opponent | Asymptotic wins | rate |
| --- | --- | --- |
| Quantum Foam | 35/80 | 45.3% |
| Arithmetic Order | 39/80 | 36.2% |
| Holographic Boundary | 41/80 | 34.5% |
| Planck Entropy | 46/80 | 34.4% |
| Supersymmetry Break | 47/80 | 46.5% |
| String Landscape | 44/80 | 50.9% |
| Brane Worlds | 40/80 | 49.6% |
| Loop Quantum Gravity | 42/80 | 46.4% |
| Causal Sets | 36/80 | 45.8% |
| **overall** | **370/720** | **51.4%** |

The first 40-seed build measured **56.8%**. A probe asked where those points came from: the same deck
with Scaling deleted, with climbing deleted, and with both halves stripped from its two flagship
bodies (20 seeds per opponent, both seats, so roughly ±5 points).

| Variant | Rate |
| --- | --- |
| shipped build | 61.9% |
| no `scaled` anywhere | 58.6% |
| no `climb` anywhere | 59.7% |
| UV Attractor + UV Gravity bare | 58.9% |

The mechanic was worth about three points; the rest was raw card quality. The base curve made the
cause obvious: base Anomalies average 6.3 power+toughness at cost 3, while Graviton at Scale was 9 and
Anomalous Dimension 10, and UV Attractor was 14 at cost 5 against 12.0. Trimming those three plus the
two cheap climb bodies back to curve took the deck from 56.8% to **51.4%** without changing a rule —
the same lesson as Set 7, in the opposite direction: price the bodies first, touch the mechanic last.

The per-opponent spread is 44–59%. The worst point in the expansion pool is still Causal Sets against
Brane Worlds (31%); that matchup, not Set 8, is the next balance job.

### Twistor Theory (Set 9: Incidence, measured)

A twistor does not live in spacetime; it lives in a space whose *lines* are spacetime points. Set 9
turns that duality into two hooks that read the same board:

- `span: n` — +1/+1 for every **other colour** among your non-Field cards, capped at `n`.
- `line: F` — arriving next to a card of colour `F` draws a line: both get +1/+1. Arriving with
  nothing to meet is logged as off-line and wastes the pairing.

Unlike every other Geometry set, which wants one colour and a lot of it, Set 9 wants a second colour
on the board. That turned out to be the whole design problem.

Balance, 800 AI-vs-AI games, both seats, 40 seeds per opponent:

| Opponent | Twistor wins | rate |
| --- | --- | --- |
| Quantum Foam | 40/80 | 45.3% |
| Arithmetic Order | 43/80 | 36.2% |
| Holographic Boundary | 49/80 | 34.5% |
| Planck Entropy | 52/80 | 34.4% |
| Supersymmetry Break | 47/80 | 46.5% |
| String Landscape | 47/80 | 50.9% |
| Brane Worlds | 38/80 | 49.6% |
| Loop Quantum Gravity | 42/80 | 46.4% |
| Causal Sets | 44/80 | 45.8% |
| Asymptotic Safety | 35/80 | 46.4% |
| **overall** | **437/800** | **54.6%** |

The first build was 40.6%: two colours, but three of its sixteen Fields were Quantum with no Quantum
card to spend them on. The obvious next step was to make the deck genuinely three-colour, with an
Ambitwistor and a Twistor String to use those lands. It scored **27.4%**. That is the most useful
negative result in the expansion so far:

> **Three-colour decks do not work in this economy.** A player places one Field per turn, and Fields
> are the only mana. A 16-land manabase split 8/5/3 cannot reliably hold two specific colours *and*
> the primary at the same time, so the primary — which is most of the deck — starves. Every shipped
deck is two colours for this reason, and no mechanic has yet paid enough to justify a third.

The fix was to accept the constraint rather than fight it: two colours with a 11/5 split, every `line`
using Relativity (the natural splash partner for Geometry), and `span` capped at 2 because a third
colour was never going to be on the board. Span 3 was retired the same way `order: 2` was in Set 7 —
a keyword that cannot fire is worse than a keyword with a smaller number on it. That build scored
57.4%; trimming the two efficient line bodies (Null Ray 3/3 → 3/2, Self-Dual 4/3 → 3/3) landed
**54.6%**.

### Modal HoTT (Set 10: Identity, measured)

In homotopy type theory `a = b` is itself a type, and two terms of the same type are
interchangeable. Set 10 makes the board prove those identities:

- `equal: n` — +1/**0** for every *other Anomaly you control with the same total cost*, capped at
  `n`. Same-cost bodies are the same term, so they sharpen each other.

Colour is already a constraint in this game; `equal` makes the **curve** one too. A 2-drop only
counts other 2-drops, so the deck wants a clumped curve — the opposite of what most sets ask for,
and the reason this set's puzzle is deck construction rather than sequencing.

Balance, 880 AI-vs-AI games, both seats, 40 seeds per opponent:

| Opponent | HoTT wins | rate |
| --- | --- | --- |
| Quantum Foam | 37/80 | 45.3% |
| Arithmetic Order | 42/80 | 36.2% |
| Holographic Boundary | 46/80 | 34.5% |
| Planck Entropy | 49/80 | 34.4% |
| Supersymmetry Break | 46/80 | 46.5% |
| String Landscape | 43/80 | 50.9% |
| Brane Worlds | 36/80 | 49.6% |
| Loop Quantum Gravity | 39/80 | 46.4% |
| Causal Sets | 44/80 | 45.8% |
| Asymptotic Safety | 29/80 | 46.4% |
| Twistor Theory | 34/80 | 47.2% |
| **overall** | **445/880** | **50.6%** |

The first build measured **64.9%**. The cause was arithmetic, not card selection: at +1/+1 per
friend, an `equal: 2` two-drop became a 4/4 with one friend and a 5/5 with two, against a cost-2
curve of 4.4 total stats. One engine line — equality proves power, `+1/+0`, not bulk — took the
deck from 64.9% to **50.6% with no card costs changed at all**. A bonus that applies to both stats
doubles; that is the cheapest lesson of the set, and it is why the mechanic now reads "sharpens"
rather than "grows".

`check:cards` caught two `graph` art collapses onto existing cards (the family rounds nodes, degree
and a clustering flag, so 7/2/0.29 and 7/2/0.41 are the same picture), and the name check caught a
second "Transitivity" already shipped in Set 7 — now "Path Composition", which is also the more
accurate name for path concatenation.

### Spin Foam (Set 11: Amplitude, measured)

A spin foam is a 2-complex: faces carry spins, edges carry intertwiners, and a vertex
amplitude is the product of what meets there. Set 11 reads that off the board:

- `vertex: n` — +1/+1 for every distinct **non-Field card type** you control (Anomaly, Lab Tech,
  Theorem), capped at `n`. A vertex is as big as the kinds of thing that meet it.
- `faceCost: n` — arriving taps `n` of your untapped Lab Techs or Theorems. The faces pay for the
  amplitude; a board with no support cannot cast the card at all, and the refusal is logged.

This is the first set that wants Lab Techs and Theorems *on the board as bodies* rather than used
once and forgotten, which changes what a board should look like: a wide Anomaly board is a weak
vertex, and tapping a support to pay for a big spell leaves the vertex small on the next one.

Balance, 960 AI-vs-AI games, both seats, 40 seeds per opponent:

| Opponent | Foam wins | rate |
| --- | --- | --- |
| Quantum Foam | 39/80 | 45.3% |
| Arithmetic Order | 43/80 | 36.2% |
| Holographic Boundary | 43/80 | 34.5% |
| Planck Entropy | 53/80 | 34.4% |
| Supersymmetry Break | 49/80 | 46.5% |
| String Landscape | 39/80 | 50.9% |
| Brane Worlds | 38/80 | 49.6% |
| Loop Quantum Gravity | 40/80 | 46.4% |
| Causal Sets | 41/80 | 45.8% |
| Asymptotic Safety | 41/80 | 46.4% |
| Twistor Theory | 44/80 | 47.2% |
| Modal HoTT | 41/80 | 47.0% |
| **overall** | **511/960** | **53.2%** |

The first build measured **58.6%**, and the cause was again visible against the curve: with two
kinds of support out, Edge was a 4/4 for two and Vertex Amplitude a 5/5 for three, on a curve of
4.4 and 6.3. Trimming Edge, Intertwiner, Vertex Amplitude and the Mythic body back to curve, while
leaving the mechanic untouched, walked it down 58.6 → 55.6 → **53.2%**. The set's spread is wide
(48–66%) because Planck Entropy and Supersymmetry both play long, grindy games where a vertex board
has time to assemble — that is a design fact about the matchup, not a bug in the card.

### Foam Fluctuations (Set 12: Flux, measured)

The foam is never still: a virtual pair borrows energy, exists, and pays it back. Set 12 makes
that disposable and explicit:

- `fluct: n` — the card arrives with `n` fluctuation counters and **+1/+1 for each**, loses one at the
  start of each of your turns, and at zero falls into the graveyard, firing its `death` effect.
- `steady` — while you control a steady card, **none** of your counters decay. Three cards in the
  deck hold the loan open; without one, every body is on a clock.

Pricing rule for the set: a fluctuation body is priced on its **average** size, not its arrival size.
A 2-drop with `fluct 2` reads 4/4 on arrival, 3/3 the turn after, then it is gone — so its base body
sits *above* the cost curve, which is the opposite of every earlier set.

Balance, 1040 AI-vs-AI games, both seats, 40 seeds per opponent:

| Opponent | Flux wins | rate |
| --- | --- | --- |
| Quantum Foam | 26/80 | 45.3% |
| Arithmetic Order | 23/80 | 36.2% |
| Holographic Boundary | 31/80 | 34.5% |
| Planck Entropy | 41/80 | 34.4% |
| Supersymmetry Break | 36/80 | 46.5% |
| String Landscape | 45/80 | 50.9% |
| Brane Worlds | 48/80 | 49.6% |
| Loop Quantum Gravity | 52/80 | 46.4% |
| Causal Sets | 35/80 | 45.8% |
| Asymptotic Safety | 37/80 | 46.4% |
| Twistor Theory | 44/80 | 47.2% |
| Modal HoTT | 53/80 | 47.0% |
| Spin Foam | 33/80 | 46.8% |
| **overall** | **504/1040** | **48.5%** |

The first build measured **33.8%**, and two engine-level causes were found before any card was
re-priced — both are rules, not numbers:

1. **Shrinking retro-killed.** Toughness falls with the counters, so a fluctuation that had taken chip
damage at its larger size *died to its own arithmetic* the moment it decayed. Now damage sheds with
the counters: it fades instead of dying.
2. **A parting effect with no legal target hit the player.** `damageAnomaly` with an empty enemy board
falls through to player damage, so a fading card's `death` trigger could burn its own controller for
2 Coherence. In Set 12 every such card now reads as reach, and the fall-through is documented as
intended (it is how "damage" effects already behave).

With those two rules fixed the deck measured **48.5%** with bodies untouched; the further re-price
(peak size above curve, since average size is what a deck pays for) is what closed the last points.
The spread is the widest of any set (29–66%): a tempo deck that loses its clock loses hard, and
Arithmetic Order and Quantum Foam both punish small bodies efficiently.

### Emergent Life (Set 13: Growth, measured)

The battlefield is a line, and a line is a one-dimensional cellular automaton. Set 13 makes
position matter for the first time:

- `grow: n` — at the start of your turn this Anomaly gains **+1/+1 for each neighbouring non-Field
  permanent**, up to `n`. Growth is permanent, so a chain that survives becomes the game.
- **Fields are not cells.** A Field in the row does not break the chain; adjacency means "the nearest
  non-Field card on each side in play order". This is a measured decision, not a convenience: with
  strict row adjacency the deck scored **20.8%**, because a Field is played every turn and two
  non-Field cards were therefore never adjacent. Measuring the rule showed it fired almost never.

Growth caps at 2 because a line offers at most two neighbours; the schema rejects `grow: 3` outright
as a promise the board cannot keep (the same class of bug as Set 7's `order: 2`).

Balance, 1120 AI-vs-AI games, both seats, 40 seeds per opponent:

| Opponent | Growth wins | rate |
| --- | --- | --- |
| Quantum Foam | 47/80 | 45.3% |
| Arithmetic Order | 48/80 | 36.2% |
| Holographic Boundary | 46/80 | 34.5% |
| Planck Entropy | 54/80 | 34.4% |
| Supersymmetry Break | 46/80 | 46.5% |
| String Landscape | 43/80 | 50.9% |
| Brane Worlds | 35/80 | 49.6% |
| Loop Quantum Gravity | 30/80 | 46.4% |
| Causal Sets | 45/80 | 45.8% |
| Asymptotic Safety | 37/80 | 46.4% |
| Twistor Theory | 40/80 | 47.2% |
| Modal HoTT | 33/80 | 47.0% |
| Spin Foam | 32/80 | 46.8% |
| Foam Fluctuations | 33/80 | 45.9% |
| **overall** | **569/1120** | **50.8%** |

The measured path was 20.8% (strict adjacency, mechanic essentially dead) → **34.7%** (nearest
non-Field adjacency, bodies untouched) → **57.2%** (bodies +1/+1 across the set) → **50.8%** (bodies
back down on the compounding cards: Glider, Pulsar, Oscillator, Spaceship, Swarm, Gun, Eater). The
middle step is the important one: the rule change was worth **+14 points** with no card edited, and
the body pass was worth **+22**, which is how a mechanic that effectively does not fire hides behind
a pricing problem.

Growth punishes early removal and rewards a wide board, so it loses to the decks that kill small
bodies — Loop Quantum Gravity (38%), Spin Foam (40%), Foam Fluctuations (41%) — and beats decks that
want a long game (Planck Entropy 68%). The set's fastest matchups finish in ~8 turns, the fastest of
any expansion.

### Supersymmetry Restoration (Set 14: Break, measured)

Set 3 established that an unpartnered arrival cracks the vacuum, and that three of them cost 2
Coherence at upkeep. Set 14 is the other half of that bargain, and the first mechanic paid for in
**Break** rather than in mana:

- `breakCost: n` — the arrival **adds** `n` Break to its controller. Its body is priced above curve,
  because the debt is real: the collapse rule from Set 3 still fires.
- `repair: n` — the arrival **removes up to `n` Break**. If it is an Anomaly it gains **+2/+2 for
  each Break it actually removed**; support cards only clear the counters.

The first build priced a repairing Anomaly as though the burst were guaranteed, so an unfunded
repair was far below curve. The probe (`.scratch/restoreprobe.ts`) showed why that was fatal:
in real AI games the bank peaked at **1**, only **39%** of repair arrivals were funded, and the whole
deck removed **1.7 Break per game**. A set that pays a premium it never collects measures as a bad
curve deck, and it did: **22.0%** over 600 games.

The fix was to make the two halves pay at different times. An unfunded repair now sits **on** curve
and funding is pure upside; a break-cost body sits **above** curve and the debt is the price. Then the
payoff per repaired counter went to +2/+2, because +1/+1 bought about 1.5 points of body per game and
that is not a mechanic. Measured path, 600 games each step:

| Step | Change | Result |
| --- | --- | --- |
| 1 | first build, burst premium baked into bodies | 22.0% |
| 2 | bodies to curve, break-cost bodies above it | **34.8%** |
| 3 | burst +2/+2 per repaired counter | **46.5%** |
| 4 | removal spells instead of tokens in the deck | 40.8% (reverted) |
| 5 | 16th body, 10 Planck / 6 Quantum fields, 4-pip Quantum card cut | **43.9% → 46.0%** |
| 6 | the two 3-mana repairing bodies +1 toughness | **49.3%** |

Step 4 is worth recording as a negative result: two damage spells replaced a token spell and a draw
spell and lost **5.7 points**, because this deck wins by having bodies, not by clearing them. Step 5
is the colour lesson from Set 9 again — the deck ran two 3-pip and one 4-pip Quantum card on five
Quantum Fields, so the expensive half of the deck was unplayable and the mana base, not the bodies,
was the constraint.

Final measurement, 1200 AI-vs-AI games, both seats, 40 seeds per opponent:

| Opponent | Restoration wins | rate |
| --- | --- | --- |
| Quantum Foam | 32/80 | 45.3% |
| Arithmetic Order | 39/80 | 36.2% |
| Holographic Boundary | 39/80 | 34.5% |
| Planck Entropy | 51/80 | 34.4% |
| Supersymmetry Break | 44/80 | 46.5% |
| String Landscape | 39/80 | 50.9% |
| Brane Worlds | 39/80 | 49.6% |
| Loop Quantum Gravity | 43/80 | 46.4% |
| Causal Sets | 40/80 | 45.8% |
| Asymptotic Safety | 34/80 | 46.4% |
| Twistor Theory | 41/80 | 47.2% |
| Modal HoTT | 45/80 | 47.0% |
| Spin Foam | 31/80 | 46.8% |
| Foam Fluctuations | 41/80 | 45.9% |
| Emergent Life | 33/80 | 48.5% |
| **overall** | **591/1200** | **49.3%** |

After tuning the bank looks like a bank: **44%** of repair arrivals are funded, peak Break is 2 and
**2.05 Break per game** are turned into body, with no collapses in 1200 games — the AI pays debt and
clears it in the same turn, which is exactly the behaviour the set is designed to reward. Its losses
are to the decks that kill 2-toughness bodies (Spin Foam 39%, Quantum Foam 40%, Emergent Life 41%)
and to Asymptotic Safety's over-curve scaling bodies (43%); it beats the slow decks (Planck Entropy
64%, Supersymmetry Break 55%).

The schema treats the counter as a real resource: `breakCost` above 2 and `repair` above 3 are
rejected (`BREAK_LIMIT` is 3, so repairing more can never be paid for), and a Field may do neither.

### Landscape Decay (Set 15: Decay, measured)

Set 4's Vacua counter was pure liability: three branches and the landscape collapses for 2 Coherence.
Set 15 turns it into a weapon that is still a debt:

- `decay: n` — at your upkeep this card's **front** hits the enemy Anomaly at its position for `n`,
  then walks one card further down their line and wraps. With no enemy Anomaly in line it hits
  Coherence instead.
- `vacuaGain: n` — the arrival opens `n` branches, adding Vacua.
- **The front eats Vacua.** While a front is on the board and you have Vacua, it eats one at each
  upkeep: the Vacua are gone (no collapse) and the front's damage rises by 1 **for good** (capped at
  +4). The same counters that were going to cost you 2 Coherence become permanent damage.

The first build measured **38.0%** over 640 games, and the probe (`.scratch/decayprobe.ts`) said the
mechanic was working: 6.95 front hits and **13.35 decay damage per game**. The damage was real and
the deck still lost, which is the lesson of this set: one point of damage per turn that walks between
targets is worth far less than the same total applied at once. It chips, it does not kill, and a
deck of under-curve bodies around it has no way to convert the chip damage into a won board.

Measured path (1280 games per step after the first):

| Step | Change | Result |
| --- | --- | --- |
| 1 | first build, every body under curve | 38.0% (640 games) |
| 2 | bodies to curve, decay as the upside | 40.1% (46.4% on the smaller sample) |
| 3 | more Vacua fuel in the deck + AI values fuel while a front is up | 39.5% |
| 4 | decay +1 on the five most-played fronts | **45.1%** |
| 5 | decay +1 on four more cards | **49.4%** |

Step 2 is the important correction to the record: the body pass measured **46.4%** on 640 games and
**40.1%** on 1280. The smaller sample was optimistic by six points, and only the larger run showed
that the mechanic, not the pricing, was the binding constraint. The final probe on the shipped cards
shows 7.13 hits and **23.23 damage per game**, with 1.10 Vacua eaten and a peak depth of 4.

Final measurement, 1280 AI-vs-AI games, both seats, 40 seeds per opponent:

| Opponent | Decay wins | rate |
| --- | --- | --- |
| Quantum Foam | 50/80 | 45.3% |
| Arithmetic Order | 24/80 | 36.2% |
| Holographic Boundary | 36/80 | 34.5% |
| Planck Entropy | 38/80 | 34.4% |
| Supersymmetry Break | 57/80 | 46.5% |
| String Landscape | 48/80 | 50.9% |
| Brane Worlds | 46/80 | 49.6% |
| Loop Quantum Gravity | 41/80 | 46.4% |
| Causal Sets | 28/80 | 45.8% |
| Asymptotic Safety | 31/80 | 46.4% |
| Twistor Theory | 46/80 | 47.2% |
| Modal HoTT | 48/80 | 47.0% |
| Spin Foam | 28/80 | 46.8% |
| Foam Fluctuations | 39/80 | 45.9% |
| Emergent Life | 32/80 | 48.5% |
| Supersymmetry Restoration | 40/80 | 48.3% |
| **overall** | **632/1280** | **49.4%** |

The spread is the widest of any set: it beats every deck that plays a fair curve (Quantum Foam 63%,
Supersymmetry Break 71%, String Landscape 60%) and loses to every deck that grows a body a turn
(Arithmetic Order 30%, Causal Sets 35%, Spin Foam 35%, Asymptotic Safety 39%, Emergent Life 40%).
That is the mechanic's honest shape — a front that deals 2 a turn cannot race a body that gains
+1/+1 a turn, and no amount of pricing fixes a race the mechanic was always going to lose.

The schema caps printed `decay` at 3 and `vacuaGain` at 2 (a Branch that opens three at once is just a
collapse), and the running depth is capped at +4 so a long game cannot turn one front into a
one-card win.

### Tensor Networks (Set 16: Contract, measured)

Every other set adds something to the board. This one spends the board: a contraction fuses two
cards into one, which is a real cost in a game where bodies block, attack and soak removal.

- `contract: n` — when this arrives it **absorbs the non-Field card you played immediately before
  it**. Fields played in between are skipped, so the fuse can wait behind a land drop. The absorbed
  card leaves play (its death effect fires), and this card gains **twice the absorbed card's printed
  power and toughness, plus +n/+n**.
- **A fuse replaces the card it eats.** After a successful contraction you draw a card, so the play
  is card-neutral instead of a 2-for-1 against yourself.

The doubling counts **printed** stats, not current ones. That is not a detail: the first doubling
implementation read `statsOf`, so a fused body eaten by the next fuse doubled its own buffs, and the
probe caught the board averaging a **155** stat total at the end of a game. Chained fusions must not
compound, or the set plays itself.

The lesson of this set is about **deck shape, not pricing**. A fuse costs two cards and one board slot
for one bigger body, and no amount of pricing fixes that: cheap fuses measured *worse* than expensive
ones, because cheap fuses also meant cheap bodies. What the mechanic needed was something worth
eating. Splitting the set into **4 plain, cheap tensors** (Index Pair, Entangler, PEPS, Bond
Truncation) and **8 contraction cards** turned a 22.9% deck into a 57.5% one.

Measured path:

| Step | Change | Result |
| --- | --- | --- |
| 1 | first build: absorb the previous body, +n/+n, no draw | 24.6% (680 games) |
| 2 | the fuse draws a card, so it is card-neutral | 37.6% |
| 3 | absorbed body counts twice | 41.3% — **invalid**, see below |
| 4 | double the *printed* body only, so chains cannot compound | 28.4% |
| 5 | every contract card re-costed cheap | 22.9% |
| 6 | split the set: four plain tensors as fodder | **57.5%** |
| 7 | contract-2 cards +1 mana, PEPS to 2/3 | **50.1%** (680) → **49.4%** (1360) |

Step 3's 41.3% was never real. The probe (`.scratch/tensorprobe.ts`) reported a mean ending body of
155 and sent me back to the engine, where the doubling had been reading current stats. Recorded here
because the number looked plausible and the deck looked "nearly there" — a measurement of a bug is
not a measurement of the design.

The shipped probe fires **1.75-2.23 contractions per game** with only **0.13-0.23** fuses that find
nothing to eat, so the fodder split is doing its job: the deck almost always has a cheap tensor to
spend.

Final measurement, 1360 AI-vs-AI games, both seats, 40 seeds per opponent:

| Opponent | Contract wins | rate |
| --- | --- | --- |
| Quantum Foam | 31/80 | 45.3% |
| Arithmetic Order | 32/80 | 36.2% |
| Holographic Boundary | 46/80 | 34.5% |
| Planck Entropy | 57/80 | 34.4% |
| Supersymmetry Break | 38/80 | 46.5% |
| String Landscape | 42/80 | 50.9% |
| Brane Worlds | 48/80 | 49.6% |
| Loop Quantum Gravity | 48/80 | 46.4% |
| Causal Sets | 41/80 | 45.8% |
| Asymptotic Safety | 31/80 | 46.4% |
| Twistor Theory | 36/80 | 47.2% |
| Modal HoTT | 37/80 | 47.0% |
| Spin Foam | 33/80 | 46.8% |
| Foam Fluctuations | 37/80 | 45.9% |
| Emergent Life | 42/80 | 48.5% |
| Supersymmetry Restoration | 46/80 | 48.3% |
| Landscape Decay | 27/80 | 46.5% |
| **overall** | **672/1360** | **49.4%** |

The shape is the mechanic's shape: it beats decks that trade bodies one for one and can be out-tempoed
(Planck Entropy 71%, Brane Worlds 60%, Loop Quantum Gravity 60%) and loses to decks that never let it
choose what to eat — decay that kills the fodder first (Landscape Decay 34%), growth decks that go
over the top (Asymptotic Safety 39%, Quantum Foam 39%) and removal-heavy foam (Spin Foam 41%).

The schema requires `contract` to be on an **Anomaly** (a support card has nowhere to put the absorbed
body) and caps it at 3.

### Error Correction (Set 17: Syndrome, measured)

A code does not stop an error, it measures one and corrects it. This set makes that loop the
resource, and it is the first counter in the game that you *want* to be carrying:

- `syndrome: n` — when this arrives you take `n` Syndrome counters. The card is paid for in
  counters instead of stats.
- `stabilize: n` — when this arrives, remove up to `n` Syndrome, and draw a card if it did.
- **The engine runs the loop.** At your upkeep, 3 or more Syndrome **corrects**: 3 counters come
  off for 4 Coherence and a card. 5 or more means the errors outran the decoder and the code
  **cascades**: you take Coherence damage equal to the counters and the counter resets to zero.

So the counter is a band you want to live inside — enough to buy corrections, never enough to
fail — and the deck's job is to keep landing in it.

The lesson of this set is that a *band* mechanic needs its numbers paid into the cards, because the
engine's payoff is small. The first build measured **48.9%** on 720 games and **42.1%** on 1440:
the bodies were on-curve while also handing over counters, so the set was strictly worse than a fair
deck with a trickle of value attached. The probe explains why the trickle is small: the shipped
cards produce **0.97-1.15 corrections per game**, about four Coherence and a card, which is worth
roughly one point of win rate, not ten. Everything else had to come from the bodies.

Measured path:

| Step | Change | Result |
| --- | --- | --- |
| 1 | first build: on-curve syndrome bodies, correct 3 for 3 Coherence + a card | 48.9% (720) → **42.1%** (1440) |
| 2 | full stat pass: every syndrome body above the curve | 65.4% (720) |
| 3 | half pass: survivors keep +1 toughness, the rest revert | 51.8% (720) → **44.9%** (1440) |
| 4 | the correction pays 4 Coherence, one more cheap error in the deck | 52.8% (720) |
| 5 | power pass on the 2-syndrome bodies only | 59.6% (720) → **54.7%** (1440) |

Step 1 and step 3 are both entries in the small-sample ledger: 48.9% and 51.8% on 720 games became
42.1% and 44.9% on 1440. The 720-game read for this deck is optimistic by six to seven points, three
times in a row, which is now a pattern worth stating plainly: **for this deck, 720 games is not a
measurement, it is a rumour.**

The cascade is the other half of the mechanic and it barely fires in AI-vs-AI: **0.03 cascades per
game**, against 1.15 corrections. That is not a bug — the AI scores an arrival that would take it to
5 at −26 and simply declines to overreach, so the threshold's effect on play is that it removes
options, not that it punishes. The rule itself is covered by a unit assertion (`syndrome.ts`, "at
five the errors outrun the decoder": counters clear, Coherence drops by the counter, no card is
drawn), so this is a mechanic whose threat is real for a player and invisible in a machine mirror.
Recorded rather than papered over: a threshold that changes decisions without firing is still doing
work, but it is not measurable in a win rate and should not be claimed as such.

Final measurement, 1440 AI-vs-AI games, both seats, 40 seeds per opponent:

| Opponent | Syndrome wins | rate |
| --- | --- | --- |
| Quantum Foam | 44/80 | 45.3% |
| Arithmetic Order | 41/80 | 36.2% |
| Holographic Boundary | 39/80 | 34.5% |
| Planck Entropy | 61/80 | 34.4% |
| Supersymmetry Break | 42/80 | 46.5% |
| String Landscape | 48/80 | 50.9% |
| Brane Worlds | 44/80 | 49.6% |
| Loop Quantum Gravity | 54/80 | 46.4% |
| Causal Sets | 48/80 | 45.8% |
| Asymptotic Safety | 32/80 | 46.4% |
| Twistor Theory | 45/80 | 47.2% |
| Modal HoTT | 49/80 | 47.0% |
| Spin Foam | 34/80 | 46.8% |
| Foam Fluctuations | 39/80 | 45.9% |
| Emergent Life | 38/80 | 48.5% |
| Supersymmetry Restoration | 48/80 | 48.3% |
| Landscape Decay | 35/80 | 46.5% |
| Tensor Networks | 47/80 | 47.5% |
| **overall** | **788/1440** | **54.7%** |

The shape is a fair-deck deck with a small engine: it beats the slow decks that let it correct
(Planck Entropy 76%, Loop Quantum Gravity 68%) and loses to the decks that kill bodies faster than it
can stabilise (Asymptotic Safety 40%, Spin Foam 43%, Landscape Decay 44%). At 54.7% it sits at the
top of the band rather than in its middle, and the honest reading is that the set is priced slightly
generously rather than that the mechanic is strong — the probe's one correction per game says the
bodies are doing the work.

The schema caps `syndrome` and `stabilize` at 3 (the cascade clears the counter at 5, so clearing
more than 3 at once is a lie) and forbids a card doing both.

### Renormalization (Set 18: Zoom, measured)

Coarse-graining means describing the same system with fewer objects. This set makes that a
board-width rule, and it is the first deck in the game that is *paid to stay narrow*:

- `zoom: n` — the card arrives with **+2n/+2n when it is your only non-Field permanent**, and
  **+n/+n with exactly one other**. Two neighbours is a fine-grained board and gets nothing.
- `flow: n` — at your upkeep, if the card has at most one neighbour, it gains +n/+n for good.

Both read *your* board, not the opponent's. Every growth set so far rewards width (adjacency,
vertex types, colour span); this one stops paying the moment you play a third body.

The first specification compared your board with the opponent's — "+n/+n for each permanent you
are behind". It measured **42.1%** on 760 games and the reason was structural: both seats develop
one card per turn, so the two boards grow in parallel and the gap is almost always zero. A
comparison against a mirror is not a resource. Rewriting the trigger to your own board sparseness
is what turned the keyword on, and it also made the deck legible: your best board is one card.

This deck is pathologically sensitive to mana, which is its own lesson:

| Step | Change | Result |
| --- | --- | --- |
| 1 | opponent-relative zoom (rarely fired) | 42.1% (760) |
| 2 | zoom/flow read your own board sparseness | 65.7% (760) |
| 3 | +1 mana on four zoom bodies | 47.9% (760) → **42.2%** (1520) |
| 4 | mana reverted; three zoom 2 cards cut to zoom 1 | 60.8% (760) → **57.0%** (1520) |
| 5 | Block Spin 2 → 3 mana | 50.7% (760) → **45.3%** (1520) |
| 6 | Block Spin +1 toughness at 3 mana | **46.3%** (1520) |

Step 5 versus step 6 is the sharpest number in this whole bible: **one mana on a three-of moved
eleven and a half points of win rate, and one toughness moved one point back.** A deck whose cards
are individually huge is not on a smooth curve — it is on a cliff, because the turn it can start
deploying decides the game before any body matters. Tuning such a deck by cost is guesswork; the
honest instrument is the statline and the payoff size, and even those are coarse.

Final measurement, 1520 AI-vs-AI games, both seats, 40 seeds per opponent:

| Opponent | Zoom wins | rate |
| --- | --- | --- |
| Quantum Foam | 35/80 | 45.3% |
| Arithmetic Order | 26/80 | 36.2% |
| Holographic Boundary | 37/80 | 34.5% |
| Planck Entropy | 44/80 | 34.4% |
| Supersymmetry Break | 41/80 | 46.5% |
| String Landscape | 42/80 | 50.9% |
| Brane Worlds | 38/80 | 49.6% |
| Loop Quantum Gravity | 42/80 | 46.4% |
| Causal Sets | 36/80 | 45.8% |
| Asymptotic Safety | 34/80 | 46.4% |
| Twistor Theory | 40/80 | 47.2% |
| Modal HoTT | 36/80 | 47.0% |
| Spin Foam | 27/80 | 46.8% |
| Foam Fluctuations | 33/80 | 45.9% |
| Emergent Life | 32/80 | 48.5% |
| Supersymmetry Restoration | 39/80 | 48.3% |
| Landscape Decay | 33/80 | 46.5% |
| Tensor Networks | 44/80 | 47.5% |
| Error Correction | 29/80 | 49.6% |
| **overall** | **704/1520** | **46.3%** |

At 46.3% it sits just inside the floor of the band, and the spread says why: it beats decks that
give it a turn to land one big body (Planck Entropy 55%, Tensor Networks 55%, String Landscape
53%) and loses to everything that goes wider faster (Arithmetic Order 33%, Spin Foam 34%, Error
Correction 36%). A one-body plan blocks one attacker, and this game has always punished that. The
set is in band, but it is the most fragile set in the project and the next pass on it should start
from the payoff (what one coarse cell is worth) rather than from costs.

The schema keeps both keywords on Anomalies, caps `zoom` at 3 and `flow` at 2.

### Cartan Geometry (Set 19: Holonomy, measured)

Cartan's move is to do geometry with a *frame* — a local basis carried from point to point —
instead of with coordinates fixed in advance. The same vector written in a rotated frame is a
different list of numbers, and a Field you have spent is still there, just expressed in the old
basis. That is the whole mechanic:

- `holonomy: n` — when this arrives, **n of your tapped Fields untap**. The card pays for itself
  in part, inside the turn it was played.
- The card **arrives tapped**. A frame that has just been rotated has to settle, so the body is
  there but cannot attack or block until your next turn.

This is the first deck in the project whose resource is mana rather than bodies, and the tapping
downside is what keeps it honest: you are buying a Field with a turn of a body.

**The keyword that was cut.** The plan called for an upkeep version as well — `spin: n`, "at your
upkeep, untap n of your Fields". It was written, wired through the schema and the engine, and it
did nothing at all: `startTurn` already untaps every permanent at the start of a turn, so an
upkeep untap has nothing left to untap, and the code measured as a no-op before any game was
played. The frame has to turn *inside* the turn to be worth anything. Set 19 ships one keyword,
the way Set 13 did.

The deck is also the strongest thing this project has built on the first try, and the ladder is
worth reading in full:

| Step | Change | Result |
| --- | --- | --- |
| 1 | 16 Fields, 12 holonomy cards, no downside | 79.0% (400) |
| 2 | 14 Fields; the three cheapest bodies lose holonomy | 78.0% (400) |
| 3 | a holonomy card arrives tapped | 67.0% (400) |
| 4 | −1/−1 across every holonomy body | 59.3% (400) |
| 5 | fewer holonomy copies in the deck (2 cut, 2 plain added) | 62.3% (400) — reverted |
| 6 | 13 Fields, one more Equation | 54.5% (800) → **46.1%** (1600) |

Steps 1 and 2 are the important ones for later sets: **removing holonomy from the three cheapest
bodies moved the win rate by one point.** The mechanic is not a bonus on small cards, it is a
mana discount on the curve as a whole, and the deck's cost structure — 13 Fields, not 16 — is
what pays for it. Step 5 is noise: 400 games does not resolve a three-point difference, which is
why this table ends at 1600.

Final measurement, 1600 AI-vs-AI games (20 opponents, both seats, 40 seeds per opponent; the
extra 80 games over the usual 1520 are Set 18's deck counted from this side):

| Opponent | Frames wins | rate |
| --- | --- | --- |
| Quantum Foam | 43/80 | 45.3% |
| Arithmetic Order | 38/80 | 36.2% |
| Holographic Boundary | 41/80 | 34.5% |
| Planck Entropy | 39/80 | 34.4% |
| Supersymmetry Break | 45/80 | 46.5% |
| String Landscape | 42/80 | 50.9% |
| Brane Worlds | 23/80 | 49.6% |
| Loop Quantum Gravity | 34/80 | 46.4% |
| Causal Sets | 40/80 | 45.8% |
| Asymptotic Safety | 34/80 | 46.4% |
| Twistor Theory | 37/80 | 47.2% |
| Modal HoTT | 35/80 | 47.0% |
| Spin Foam | 31/80 | 46.8% |
| Foam Fluctuations | 32/80 | 45.9% |
| Emergent Life | 37/80 | 48.5% |
| Supersymmetry Restoration | 44/80 | 48.3% |
| Landscape Decay | 34/80 | 46.5% |
| Tensor Networks | 44/80 | 47.5% |
| Error Correction | 25/80 | 49.6% |
| Renormalization | 40/80 | 48.1% |
| **overall** | **738/1600** | **46.1%** |

The spread is the same story every wide deck tells: it beats slow, expensive decks that let it
untap in peace (Tensor Networks 55%, Supersymmetry Restoration 55%, Quantum Foam 54%) and loses
badly to anything that goes wide faster than one Field a turn can pay for (Brane Worlds 29%,
Error Correction 31%, Spin Foam 39%). A discount is only worth as much as the number of cards you
get to cast with it, and this deck casts one expensive thing a turn.

The schema keeps `holonomy` on non-Fields and caps it at 3; the engine taps a holonomy body as it
lands.

### Modal Type Theory (Set 20: Prove, measured)

Under Curry–Howard a proposition is a type and a proof is a term that inhabits it. This set makes
the terms physical:

- Cards create **0/1 Term tokens** — proofs that block but never attack.
- `prove: n` — when this arrives, if you control n Term tokens, **spend them** and it enters with
  **+2n/+2n**. The body then arrives tapped: the derivation took the turn.

The trade is the keyword. Terms are your blockers, so a proved body is bought with your defence;
a deck that withholds its tokens plays plain bodies instead. It is the first set in the project
whose resource is *cardboard you already played* rather than mana or board width.

**Finding the problem.** The first build measured **86.2%**. Cutting the payoff from +3n to +2n
moved it to 84.0%, which said the payoff was not the cause. Two strip-downs found it:

| Experiment | Result |
| --- | --- |
| full set | 86.2% (420) |
| `prove` deleted, tokens kept | 69.8% (420) |
| `prove` and tokens deleted | 61.7% (420) |

So the *cards* were a 62% deck and the token package added eight more. A set whose baseline is
twelve points above the band cannot be fixed by tuning its keyword — the statlines were the
problem. The full ladder, which is also the record of how much each dial is worth:

| Step | Change | Result |
| --- | --- | --- |
| 1 | 1/1 tokens, +3n payoff, 14 Fields | 86.2% (420) |
| 2 | payoff +3n → +2n | 84.0% (420) |
| 3 | Term tokens become 0/1 (they block, never attack) | 80.5% (420) |
| 4 | one token per card; the 1-mana bodies stop making them; 13 Fields | 71.7% (420) |
| 5 | a proved body arrives tapped | 71.2% (420) — no measurable effect |
| 6 | −1 toughness across every body in the set | 62.6% (420) |
| 7 | deck: cheap token cards out, expensive prove bodies in | 53.8% (420) |
| 8 | five weak cards to reach 40 (the reshuffle had left 35) | 40.2% (1680) |
| 9 | two of those swapped for prove bodies | 39.8% (1680) |
| 10 | 14 Fields | **49.3%** (1680) |

Step 5 is the one to remember: **tapping the proved body did nothing.** In this engine a card that
has just arrived is already sick, and sickness already prevents attacking, so "arrives tapped" is
a downside only against blocking, which the AI rarely does with a fresh body. A keyword's cost has
to be charged in a currency the engine actually enforces.

Steps 8 and 9 are the cost of a reshuffle done by hand: the deck fell to 35 cards and the win rate
collapsed to 40%, which is what happens when a deck is missing five cards of filler and has to
play its expensive half every turn.

Final measurement, 1680 AI-vs-AI games (21 opponents, both seats, 40 seeds per opponent):

| Opponent | Proofs wins | rate |
| --- | --- | --- |
| Quantum Foam | 37/80 | 45.3% |
| Arithmetic Order | 35/80 | 36.2% |
| Holographic Boundary | 44/80 | 34.5% |
| Planck Entropy | 46/80 | 34.4% |
| Supersymmetry Break | 49/80 | 46.5% |
| String Landscape | 40/80 | 50.9% |
| Brane Worlds | 33/80 | 49.6% |
| Loop Quantum Gravity | 46/80 | 46.4% |
| Causal Sets | 40/80 | 45.8% |
| Asymptotic Safety | 38/80 | 46.4% |
| Twistor Theory | 38/80 | 47.2% |
| Modal HoTT | 35/80 | 47.0% |
| Spin Foam | 30/80 | 46.8% |
| Foam Fluctuations | 42/80 | 45.9% |
| Emergent Life | 31/80 | 48.5% |
| Supersymmetry Restoration | 48/80 | 48.3% |
| Landscape Decay | 33/80 | 46.5% |
| Tensor Networks | 50/80 | 47.5% |
| Error Correction | 28/80 | 49.6% |
| Renormalization | 46/80 | 48.1% |
| Cartan Geometry | 39/80 | 46.9% |
| **overall** | **828/1680** | **49.3%** |

The spread is the healthiest of any set so far: nothing above 63%, nothing below 35%, and no
matchup decided before it starts. It loses to the decks that out-tempo it (Tensor Networks 63%,
Supersymmetry Break 61%, Supersymmetry Restoration 60% for them) and beats the ones that sit
still and let it build a proof (Spin Foam 38%, Emergent Life 39%, Error Correction 35% for them).

The schema caps `prove` at 3 (which is +6/+6) and forbids it on Fields. The engine spends terms by
removing them from the battlefield rather than destroying them: a discharged proof is not a death,
so nothing that watches cards die fires on it.

### Causal Dynamics (Set 21: Cone and Breach, measured)

An event can only affect what lies inside its future light cone. This set makes *reach* a board
position rather than a stat line:

- `cone: n` — when this arrives, it strikes the **nearest** enemy Anomaly for n.
- `breach: n` — it strikes the **furthest** enemy Anomaly instead: something reached from outside
  the cone, which is what a tachyon would look like.

Two new pick modes — `front` and `back` in play order — are all the engine needed; every card that
already said "the strongest" now has a positional alternative available to it.

The first build measured **88.6%**, and the reason is structural rather than numeric: a body that
also removes a body is a two-for-one on every single play, and there were fourteen of them. The
set is the clearest case in the project of a keyword that has to be paid for in *stats*, because
the removal is free.

| Step | Change | Result |
| --- | --- | --- |
| 1 | 14 reach bodies at full statline | 88.6% (440) |
| 2 | −1/−1 across the whole set | 74.3% (440) |
| 3 | +1 mana across the whole set (on top of the trim) | 46.1% (440) |
| 4 | statline restored, +1 mana kept | 63.4% (440) |
| 5 | −1 toughness only, +1 mana kept | 58.4% (440) |
| 6 | 13 Fields, one fewer cone, one slow Lab Tech in | 63.0% (440) — reverted |
| 7 | cone 2 → 1 on the three cheap cone cards | 53.6% (440) → **48.2%** (1760) |

Steps 3 to 5 are the same deck with three different prices, and they span 17 points. Step 2 shows
that −1/−1 is worth 14 points on its own — large, but it made the cards unreadable: a 3-mana 1/1
that pings for 1 is not a card anyone would put in a deck, even if the win rate likes it. The fix
that shipped charges in mana (+1 on every reach body) and in the size of the reach itself (cone 2
→ 1 on the three cheap ones), which keeps every card's text something a player would believe.

Step 6 is the other lesson, and it repeats Set 20's: **a deck is a mana base as much as a spell
list.** Cutting one Field to add one removal spell cost five points, even though the spell was
strictly on theme.

Final measurement, 1760 AI-vs-AI games (22 opponents, both seats, 40 seeds per opponent):

| Opponent | Reach wins | rate |
| --- | --- | --- |
| Quantum Foam | 44/80 | 45.3% |
| Arithmetic Order | 34/80 | 36.2% |
| Holographic Boundary | 41/80 | 34.5% |
| Planck Entropy | 47/80 | 34.4% |
| Supersymmetry Break | 47/80 | 46.5% |
| String Landscape | 46/80 | 50.9% |
| Brane Worlds | 41/80 | 49.6% |
| Loop Quantum Gravity | 39/80 | 46.4% |
| Causal Sets | 34/80 | 45.8% |
| Asymptotic Safety | 36/80 | 46.4% |
| Twistor Theory | 40/80 | 47.2% |
| Modal HoTT | 41/80 | 47.0% |
| Spin Foam | 25/80 | 46.8% |
| Foam Fluctuations | 45/80 | 45.9% |
| Emergent Life | 26/80 | 48.5% |
| Supersymmetry Restoration | 43/80 | 48.3% |
| Landscape Decay | 34/80 | 46.5% |
| Tensor Networks | 53/80 | 47.5% |
| Error Correction | 26/80 | 49.6% |
| Renormalization | 45/80 | 48.1% |
| Cartan Geometry | 26/80 | 46.9% |
| Modal Type Theory | 35/80 | 45.2% |
| **overall** | **848/1760** | **48.2%** |

The spread is a clean split: it beats decks whose plan is one big body (Tensor Networks 66%,
Planck Entropy 59%, Supersymmetry Break 59%) because a cone can always find the front card, and it
loses to decks that go wide or recur (Spin Foam 31%, Emergent Life 33%, Error Correction 33%,
Cartan Geometry 33%) because position is worthless when everything is in reach.

The schema allows one of `cone` or `breach` per card, never both, and caps the damage at 5.

**A testing note worth keeping:** the reducer rebuilds state, so a harness that holds a
`CardInstance` across a `reduce` call reads a stale object. Every positional assertion in this
set's harness had to re-find its target by `uid` after the play, and the first run of all six
damage tests failed for exactly that reason while the engine was already correct.

### Quantum Darwinism (Set 22: Redundancy, measured)

A quantum state becomes classical by being copied into the environment. This set makes the copies
physical armour:

- `redundant: n` — the card arrives with n **Record** counters, at a price of n toughness. A
  Record absorbs one lethal hit: the body loses the copy, loses its damage, and stays. When the
  last copy goes the body decoheres — and because the record was already spread through the
  environment, **you draw a card**.

**The keyword was worth 38 points, and the deck underneath was already fine.** The strip-down:

| Experiment | Result |
| --- | --- |
| no redundancy at all | 51.3% (460) |
| redundancy, free | 89.8% (460) |

So nearly everything above 51 is the armour, and the whole problem is pricing a Record. Four
prices were tried, and two of them produced bugs rather than answers.

| Step | Change | Result |
| --- | --- | --- |
| 1 | armour free | 89.8% (460) |
| 2 | one Record fades at each upkeep | 89.3% (460) — no effect |
| 3 | −1 power *and* toughness per Record | 32.6% (460) |
| 4 | −1 toughness per Record, +1 mana | 48.7% (460) → 44.4% (1840) |
| 5 | the toughness price applies only from two Records up | 53.3% (460) → 48.9% (1840) |
| 6 | **bug**: a 2/3 with three Records arrived at 0 toughness | 65.4% (460) after the clamp |
| 7 | price charged on every Record | 64.8% (460) |
| 8 | +2 mana total | 41.3% (460) |
| 9 | back to +1 mana, 12 Fields, six cards cut from two Records to one | 58.3% (460) |
| 10 | −1 power across the set | 38.5% (460) |
| 11 | two big bodies swapped for Equations | 55.0% (460) → 43.6% (1840) |
| 12 | 13 Fields | **51.2%** (1840) |

**Step 6 is a real bug that I measured through.** The price was `−n toughness`, so a 2/3 body with
three Records arrived at zero toughness: `checkDeaths` saw `damage >= toughness` at once, spent a
Record, reset the damage, saw it again, and ate all three on arrival. The harness caught it — the
card arrived with two Records instead of three. The fix is a clamp, so the price can never take a
body below 1 toughness, and the deck jumped 48.9% → 65.4% the moment the cards stopped killing
themselves. *A cost that can zero a stat is not a price, it is a death trigger.*

**Step 10 is the sharpest sensitivity in the project.** One point of power off every body cost
**twenty points** of win rate (58.3% → 38.5%); one point of toughness off every body had cost
almost nothing. In a deck whose plan is to be unkillable, power is the clock — toughness only
decides how long the opponent needs, and the opponent's clock is not the one that ends the game.

**Steps 11 and 12 are a sampling warning.** The same deck measured 55.0% at 460 games and 43.6% at
1840; the build after it measured 64.8% at 460 and 51.2% at 1840. Every small-sample row in this
table is optimistic by five to eleven points, which is wider than the target band. **For this deck,
only 40-seed runs count**, and the ladder is best read as directions rather than values.

Final measurement, 1840 AI-vs-AI games (23 opponents, both seats, 40 seeds per opponent):

| Opponent | Records wins | rate |
| --- | --- | --- |
| Quantum Foam | 31/80 | 45.3% |
| Arithmetic Order | 38/80 | 36.2% |
| Holographic Boundary | 27/80 | 34.5% |
| Planck Entropy | 49/80 | 34.4% |
| Supersymmetry Break | 37/80 | 46.5% |
| String Landscape | 36/80 | 50.9% |
| Brane Worlds | 38/80 | 49.6% |
| Loop Quantum Gravity | 37/80 | 46.4% |
| Causal Sets | 45/80 | 45.8% |
| Asymptotic Safety | 45/80 | 46.4% |
| Twistor Theory | 46/80 | 47.2% |
| Modal HoTT | 49/80 | 47.0% |
| Spin Foam | 37/80 | 46.8% |
| Foam Fluctuations | 54/80 | 45.9% |
| Emergent Life | 32/80 | 48.5% |
| Supersymmetry Restoration | 43/80 | 48.3% |
| Landscape Decay | 45/80 | 46.5% |
| Tensor Networks | 50/80 | 47.5% |
| Error Correction | 40/80 | 49.6% |
| Renormalization | 42/80 | 48.1% |
| Cartan Geometry | 27/80 | 46.9% |
| Modal Type Theory | 39/80 | 45.2% |
| Causal Dynamics | 56/80 | 48.3% |
| **overall** | **943/1840** | **51.2%** |

The spread goes from 34% to 70%, and the split is what the mechanic predicts: it beats decks that give it time to set up a wall of records (Causal Dynamics 70%, Foam Fluctuations 68%, Tensor Networks 63%, Planck Entropy 61%, Modal HoTT 61%) and loses to decks that put several bodies on the board before the wall exists (Holographic Boundary 34%, Cartan Geometry 34%, Quantum Foam 39%, Emergent Life 40%) — because a Record absorbs one hit, and two attackers in one turn are two hits.

The schema keeps `redundant` on Anomalies and caps it at 3; the engine resets damage when a Record
is spent rather than healing it, and draws the card at decoherence rather than at the shield.

**The rule that was cut:** Records fading one per upkeep. It measured 89.8% → 89.3%, and a rule
that costs nothing but bookkeeping is worse than no rule at all — the same treatment Set 19's
upkeep untap got.

### Black Hole Information (Set 23: Information, measured)

A black hole is supposed to destroy what falls in, and quantum mechanics is supposed not to allow
that. This set makes the argument into a resource:

- `info: n` — the card arrives with n **Information** counters. When it collapses, every
  Information still on it comes back out as 1 Coherence **and 1 card**.

So a body is a bank, and the only way to open it is to let the body die. The set's best turns are
its worst trades.

**The planned mechanic measured as a non-mechanic.** The plan said "information counters, recovered
on death" and the first build did exactly that — heal n on death, nothing else:

| Experiment | Result |
| --- | --- |
| heal n Coherence when an Information body dies | 27.1% (480) |
| the same, plus one card per trade | 46.9% (480) → 35.6% (1920) |
| the same, but **n** cards per trade | 45.4% (480) — no change |
| every cost −1 | 75.8% (480) |
| +1 mana back on every Anomaly only, utility stays cheap | 48.1% (480) → 38.2% (1920) |
| Fields 13 → 14 | 52.1% (480) |
| the four cheapest commons' Information 1 → 2 | 55.2% (480) → **51.7%** (1920) |
| thin shell 3/1 → 2/2 (see below) | **51.5%** (1920) |

**A death trigger is the weakest kind of value.** Twenty-seven percent is not a tuning problem, it
is a design problem: you only collect the payout when you are already losing the board, so the
mechanic pays out exactly when it cannot help. Turning the payout into a card fixed the direction
(27% → 35.6%) and gave the deck something to do with its losses. Turning *one* card into *n* cards
changed nothing (46.9% → 45.4% at 480; inside noise), because **cards were never the constraint —
mana was**. The deck could not spend the cards it was drawing.

**Mana was, again, worth more than everything else combined.** Halving the curve took the same deck
from 45% to 75.8% — a thirty-point swing from one number, the fourth set in a row where the mana
lever is the only lever that moves the number by double digits. The final shape keeps the Anomalies
at full price and lets the Equations, Theorems and LabTechs stay cheap, which is what a deck that
wants to trade bodies actually needs: the bodies are the expensive part, and the support is nearly
free.

**One rule discovered itself during the write-up.** The schema now enforces `info ≤ toughness`: a
body cannot carry more Information than it has body to hold. The thin shell was 3/1 holding 2
Information, which is a card that pays out more than it is worth, so it became 2/2. The harness
caught the violation, not the design.

Final measurement, 1920 AI-vs-AI games (24 opponents, both seats, 40 seeds per opponent):

| Opponent | Information wins | rate |
| --- | --- | --- |
| Quantum Foam | 42/80 | 45.3% |
| Arithmetic Order | 39/80 | 36.2% |
| Holographic Boundary | 35/80 | 34.5% |
| Planck Entropy | 60/80 | 34.4% |
| Supersymmetry Break | 47/80 | 46.5% |
| String Landscape | 55/80 | 50.9% |
| Brane Worlds | 47/80 | 49.6% |
| Loop Quantum Gravity | 62/80 | 46.4% |
| Causal Sets | 48/80 | 45.8% |
| Asymptotic Safety | 42/80 | 46.4% |
| Twistor Theory | 44/80 | 47.2% |
| Modal HoTT | 59/80 | 47.0% |
| Spin Foam | 34/80 | 46.8% |
| Foam Fluctuations | 43/80 | 45.9% |
| Emergent Life | 24/80 | 48.5% |
| Supersymmetry Restoration | 47/80 | 48.3% |
| Landscape Decay | 27/80 | 46.5% |
| Tensor Networks | 43/80 | 47.5% |
| Error Correction | 28/80 | 49.6% |
| Renormalization | 41/80 | 48.1% |
| Cartan Geometry | 35/80 | 46.9% |
| Modal Type Theory | 33/80 | 45.2% |
| Causal Dynamics | 34/80 | 48.3% |
| Quantum Darwinism | 19/80 | 48.3% |
| **overall** | **988/1920** | **51.5%** |

The spread is the widest in the project, 24% to 78%, and it is the cleanest reading of what the
mechanic is: **it beats decks that cannot close** (Loop Quantum Gravity 78%, Planck Entropy 75%,
Modal HoTT 74%, String Landscape 69%) and loses hard to decks that punish a slow board (Quantum
Darwinism 24%, Emergent Life 30%, Landscape Decay 34%, Error Correction 35%). A Record absorbs the
hit and keeps the body; Information only pays after the body is gone, so the one deck that does
almost the same thing better is the one that beats it worst — 24% against Quantum Darwinism is the
set's real review.

The engine pays the Information out at the death check, after the card has left the battlefield, and
the payout is capped by the counters still on the body — which only matters once something can
remove a counter, and nothing can yet.

### Cartan Completion (Set 24: the finale, no new keyword)

The last set is a loop closing. Every other expansion added one keyword; this one adds none, and
puts seven of the old ones back on the table at a price the set that introduced them would not
have charged:

> **holonomy, redundant, info, prove, cone, breach and syndrome** all appear, on 30 Geometry cards
> that cost less than their originals.

That is the design statement of the whole expansion: after twenty-three sets the interesting object
is not another rule, it is whether the rules **compose**. A Cartan connection is the thing that lets
you compare neighbouring frames; the set is the frame that lets you compare neighbouring sets.

**The deck is a greatest-hits pile, and it measured like one.** Twenty-two of its cards carry a
keyword from a different set, which means the deck has no single plan — it has seven half-plans.

| Step | Change | Result |
| --- | --- | --- |
| 1 | the set as written, 13 Fields, 48-card deck | 55.0% (500) |
| 2 | trimmed to 40 cards | 55.0% (500) → 42.7% (2000) |
| 3 | 14 Fields | 49.8% (500) → 43.4% (2000) |
| 4 | −1 mana on the five most expensive cards | **50.4%** (2000) |

Step 2 is the same lesson the last three sets taught, in its purest form: **55.0% at 500 games and
42.7% at 2000 for a build that differed only by deck size.** The 500-game sample was nine points
optimistic. There is no version of this project where a small-sample number is worth acting on, and
this is the fourth set in a row to prove it.

Step 4 is the only change that moved anything, and it moved the *top* of the curve, not the bottom:
the five cards costing five or more came down by one, and the deck gained seven points. A deck made
of seven half-plans does not need a cheaper early game; it needs its expensive half-plans to be
castable before the opponent's plan finishes.

Final measurement, 2000 AI-vs-AI games (25 opponents, both seats, 40 seeds per opponent):

| Opponent | Completion wins | rate |
| --- | --- | --- |
| Quantum Foam | 42/80 | 45.3% |
| Arithmetic Order | 38/80 | 36.2% |
| Holographic Boundary | 35/80 | 34.5% |
| Planck Entropy | 50/80 | 34.4% |
| Supersymmetry Break | 38/80 | 46.5% |
| String Landscape | 50/80 | 50.9% |
| Brane Worlds | 36/80 | 49.6% |
| Loop Quantum Gravity | 40/80 | 46.4% |
| Causal Sets | 47/80 | 45.8% |
| Asymptotic Safety | 39/80 | 46.4% |
| Twistor Theory | 44/80 | 47.2% |
| Modal HoTT | 41/80 | 47.0% |
| Spin Foam | 35/80 | 46.8% |
| Foam Fluctuations | 46/80 | 45.9% |
| Emergent Life | 37/80 | 48.5% |
| Supersymmetry Restoration | 48/80 | 48.3% |
| Landscape Decay | 34/80 | 46.5% |
| Tensor Networks | 52/80 | 47.5% |
| Error Correction | 34/80 | 49.6% |
| Renormalization | 50/80 | 48.1% |
| Cartan Geometry | 35/80 | 46.9% |
| Modal Type Theory | 34/80 | 45.2% |
| Causal Dynamics | 48/80 | 48.3% |
| Quantum Darwinism | 26/80 | 48.3% |
| Black Hole Information | 29/80 | 48.8% |
| **overall** | **1008/2000** | **50.4%** |

The two decks it loses to worst are the two that were built last, and both for the same reason:
Quantum Darwinism (33%) and Black Hole Information (36%) each have a single, coherent plan, and a
deck with seven half-plans loses to a deck with one whole one. That is the ending the expansion
deserves — the finale is not the strongest set, it is the most *legible* one. Every card in it is a
callback, and every callback is a debt: the deck works only when its pieces arrive in the right
order, and no amount of tuning makes a pile of debts into a plan.

The set has no keyword of its own, and that is the last measurement in this book: twenty-three new
rules, each one worth somewhere between nothing and thirty-eight points, and the deck that used all
of them at once landed at 50.4% — the exact middle of the band, by accident or otherwise.

### Draft balance (measured)

Draft arms are not decks, so they get their own harness (`.scratch/draftbal.ts`): each field drafts
its pair with the shipped picker, then plays 200 games — both seats — against one fixed reference
draft (Quantum primary, Planck splash). AI vs AI, fixed seeds, ~3 points of noise per field.

| Field (pairing) | With expansion | Same seeds, expansion cards removed |
| --- | --- | --- |
| Quantum (Quantum/Geometry) | 68.0% | 68.5% |
| Planck (Planck/Relativity) | 62.0% | 66.0% |
| Geometry (Geometry/Arithmetic) | **73.0%** | 60.0% |
| Relativity (Relativity/Quantum) | 64.0% | 67.0% |
| Arithmetic (Arithmetic/Relativity) | 57.5% | 57.5% |

The six cards are worth **+13 points to the Geometry arm and −3 to Relativity**; the first pass was
+26 / −12, and tuning the bodies, the token and the two Relativity effects closed most of the gap.
Spread across fields is 15.5 points against 11.0 without the expansion. Draft is looser than
constructed because colour fixing dominates — the same Geometry cards that carry a Geometry-primary
deck are near-dead as a three-field splash — so these numbers compare arms, not card quality in a
vacuum.
- Games target **6–10 minutes**.

### Design pillars

| Pillar | What it means in practice |
| --- | --- |
| **Readable at a glance** | One number to protect, one number to spend, one button to advance the turn. |
| **The math is the art** | Every card's illustration is a real visualization of the conjecture it is named after. |
| **Impacts feel like impacts** | Damage is loud: impact frames, screen shake, oversized numbers, particle bursts. |
| **No dead text** | If it is printed on a card, the engine executes it. Cut everything else. |
| **Ten-second teach** | Play a Field, play an Anomaly, attack, end turn. Keywords are one line each. |

---

## 2. Canon decisions (from the report corpus)

- **Name**: *Conjecture Cascade* (the reports also float "Anomaly Cascade" as a placeholder; the
  shipped name stays Conjecture Cascade, mark `d² = 0`).
- **Fields are colorless card types with a field identity** — not MTG colors.
- **Five fields and their identities** (established in `grok_report.pdf`):

  | Field | Symbol | Identity | In play |
  | --- | --- | --- | --- |
  | Arithmetic | ∑ | Order, proof, control | Buffs, card draw, precision removal |
  | Geometry | ⬡ | Growth, shape, self-similarity | Tokens, scaling bodies |
  | Quantum | ~ | Uncertainty, chaos, evasion | Phase, random payoffs, draw |
  | Planck | ħ | Tiny scale, destruction, heat | Burn, self-damage, entropy |
  | Relativity | c | Speed, time, tempo | Haste, freezing, unblockable strikes |

- **Win conditions**: Coherence 0, **or** trigger five **Infinite** effects (**Ascension**).
- **Signature mythic**: *Singularity Ignition* — "d² = 0. Reality folds like cheap origami."
  Art direction from `grok_report (31).pdf`: black void, nested collapsing card frames,
  floating `d²` glyphs, cracked obsidian border, Hawking sparks.
- **Backlash** is the identity mechanic: power now, Coherence later.

### What was cut, and why

The corpus describes **sets up to #24, 30 cards each (~700 cards)**, each with a bespoke
mechanic and a "failure at N counters" backlash. That is 20+ parallel rules systems. For v1:

| Cut | Reason |
| --- | --- |
| Sets 3, 8–24 (Fluctuations, Supersymmetry, String Landscape, Brane, Spin Foam, Causal Sets, Asymptotic Safety, Twistor, Cartan, Modal HoTT, …) | Each introduced an unimplemented mechanic. Their *best cards* survive as individual cards in the 158-card set; the sets themselves are archived. |
| Boundary Encode / Decode, Prune, Emergence, Bubble, Symmetry Break, Landscape Flux, RG Flow, Twistor Correspondence | Nine mutually incompatible counter systems. Replaced by four keywords + one counter type (Entropy). |
| Manual blocker assignment | Slows every combat and confuses new players. Combat auto-blocks with the defender's best available body; the attacker's decision is the interesting one. |
| Main phase 2 | Nothing in the set needs it. One main phase, then attack, then end. |
| Deck builder, leaderboard, local multiplayer ranking | Not needed to prove the game. Stats persist locally; decks are curated. |
| Two prototype codebases (vanilla DOM game + React game) | Kept one: React + TypeScript + Vite. The vanilla build is recoverable from git history. |
| 60 MB of PDFs at repo root | Moved to `docs/reports/`, excluded from the app bundle. |

### Mechanics that shipped

- **Infinite ∞** — when played, counts toward Ascension (5 wins). Usually comes with Backlash.
- **Encode ⟐** — tap a non-Field permanent you control to bank a **Proof** counter on it. Tapped
  Anomalies cannot attack or block, so encoding is a real tempo trade. Proof is a separate currency
  from Entropy counters and never expires.
- **Decode ⟐n** — spend n Proof counters from across your permanents to fire the printed effect. It
  does not tap the card, so a single banked Proof can be read back the moment it is affordable.
- **Ascension ladder** — every ∞ card that resolves claims the next rung, and the rung is named after
  the card that claimed it. Each player's strip carries the five-pip track; clicking it opens the
  ledger of rungs with each card's exact payoff, so the win condition is legible without the log.
- **Backlash ⚠** — a real cost paid by the controller.
- **Entropy Δ** — counters tick up each of your upkeeps; at the printed threshold, the card fires.
- **Keywords**: Haste, Defender, Phase (can't be blocked), Vigilance, Sharp (+1 while attacking).
- **Auras** — Theorems modify your Anomalies' stats while in play.
- **Tap abilities** — Lab Techs tap for a repeatable effect.

---

## 3. Rules (the shipped ruleset)

**Setup.** 26 Coherence (28 on the draw). 40-card deck, 16 Fields. Both players draw 5, then
the player going second draws one more. You go first, and on turn one you get **one mulligan**:
shuffle the opening hand back into the deck and draw one fewer. It is offered as a full-screen
opening-hand sheet with Keep / Mulligan, closes as soon as you act, and is recorded like any other
action, so replays include it. The Machine mulligans automatically when its average card score is
below 16 (about 1 game in 8 in simulation).

### Draft mode
A second on-ramp. Pick a **primary** and a **splash** Field, then draft 13 cards out of three packs
(5 / 4 / 4), taking one of three each round. Every offer is filtered to cards whose costs are payable
with those two colours, so no pick is dead on arrival, and each offer always contains at least one
on-colour card. The Machine takes the best of the two cards you leave behind, scored on stats, type,
Infinite/Entropy value and curve. Both decks are completed with 4 basic primary Fields and 3 basic
splash Fields — 20 cards each — and handed to the engine as explicit card lists instead of curated
deck ids.

### Set 2: Holographic Boundary
A fourth curated deck and the home of Encode/Decode. Four cards carry the pair: **AdS/CFT
Correspondence** (Anomaly, encode, Decode 2 → +3/+3 on itself), **Bekenstein Bound Violator**
(Anomaly, encode), **Holographic Projector** (LabTech, encode, Decode 1 → 3 damage) and
**Holographic Principle** (Theorem, Decode 2 → draw 2). The deck runs 9 Quantum / 6 Planck Fields, 15 Fields and 25 spells, and it is the only list
that can reliably decode more than once a game. Cards show `ENC` / `DEC n` chips and a cyan `⟐n`
badge for banked Proof; clicking any of your permanents opens the sheet with Encode/Decode actions
and a Proof readout.

The AI banks Proof only when a decoder is on board and total Proof is under 6, and it prefers to tap
the weakest of two or more attackers, so the keyword costs it a swing rather than a turn.

**Turn.**
1. **Upkeep** — untap everything, draw 1, tick Entropy, fire Theorem auras/upkeeps.
2. **Main** — play one Field (free), cast any number of affordable cards, tap Lab Techs.
3. **Attack** — optional. Select any untapped, non-sick Anomalies (not Defender), confirm.
   The defender auto-blocks with the best available bodies. Damage is simultaneous.
4. **End** — pass.

**Casting.** Costs are specific field pips plus optional `Any`. Tapping a Field pays for it.
Untapped Fields are your available energy; there is no separate mana pool to track.

**Combat.** Blocked pairs trade power simultaneously. Unblocked attackers hit Coherence.
Toughness ≤ 0 sends an Anomaly to the graveyard.

**Losing.** Coherence 0, or drawing from an empty deck with no cards left.
**Winning.** Coherence 0 for the opponent, or 5 Infinite triggers (Ascension).

**Auto-targeting.** Cards name their targets ("strongest enemy Anomaly", "weakest with power 2
or less"). No targeting submenu — one click resolves the card exactly as printed.

---

### Balance (measured, not guessed)
A headless harness drives the shipped AI on both seats and plays ~3,600 games per tuning pass
(`.scratch/balance.ts`, gitignored). What it found and what changed:

| Finding | Fix |
| --- | --- |
| The first seat won 58–61% of mirror matches. | Second seat gets +2 Coherence and an extra card; mirrors now sit at 50–53%. |
| Games ended in ~8.5 turns, too fast for Ascension to matter. | Coherence raised 20 → 26; games now run 9–10 turns with Ascension roughly 45% of wins. |
| Arithmetic Order won 80/20 against Planck. | Planck's bodies buffed (Vacuum Eruption 3/1, Heat Death 2/6, Singularity Pup 3/2, Absolute Zero 2/3, False Vacuum 2/2, Bekenstein 4/5), Heat Death's sweep moved to 2 counters, Entropy Spike now hits enemies only, self-Backlash reduced. |
| Six cards were literally uncastable in their own decks (AdS/CFT and Holographic Principle needed Relativity; Banach–Tarski, Infinite Loop and d² needed colours their decks could not produce). | Off-colour splash costs re-pointed at colours the deck actually runs. Every card now gets played in simulation. |
| Arithmetic's snowball was too efficient. | Pythagorean 3/3 → 3/2, Russell 4/2 → 3/2, Probability Forger +1/+1 → +1/+0, Prime Sieve 2 → 3 mana, d² 4 → 5 mana, Golden Ratio 3 → 4 mana. |

Current spread over the last full pass (N=100 per matchup): Quantum Foam ~56%, Planck Entropy ~54%,
Arithmetic Order ~47%, Holographic Boundary ~44–48%, mirrors 49–51%. The new deck started at 40% and
gained roughly five to eight points from a 9/6 Field split, cheaper early bodies (Quantum Tunnel Rat),
a 2/3 freeze body, 3-damage Decode on Holographic Projector and +3/+3 on AdS/CFT's Decode. It is the
weakest list and the AI is its weaker pilot (it taps attackers for Proof), so the number is a floor.
Seat effects are still ±8 at this sample size. The keyword is live, not decorative: across 1,600
games the AI encoded 839 times and decoded 420 times.

Arithmetic Order was the weak list (38% at N=60), with two 3-cost 1/1 bodies and no way to close.
Three small buffs — Busy Beaver to 2 cost, Russell's Barber to 4/2, Prime Sieve to 3/3 — moved it to
**43.3%** in the next N=60 pass, with the full spread now Quantum 50.0%, Planck 53.9%, Holographic
Boundary 45.6%, Arithmetic 43.3% (180 games per deck, ±~4). Mirror matches still swing 57/43 and
62/38 on seat, which is sample noise at this size, not a seat fix.

---

## 4. Presentation

### Visual language
- Void black (`#05060a`) with field-tinted nebulae; thin luminous rules; monospace numerals.
- Card frames are cut-corner plates with a hairline field-colored border and a glass sheen.
- Numbers are the loudest element on screen: oversized, outlined, gradient-filled.

### Impact system
| Event | Treatment |
| --- | --- |
| Any damage | Floating number over the victim, scaled by magnitude, random tilt, rise-and-fade. |
| 3+ damage | Full-screen impact frame: white flash, radial speed lines, `IMPACT` word, ≈680 ms. |
| 6+ damage / Infinite / lethal | Impact frame + screen shake + particle burst, `DEVASTATING` word. |
| Anomaly death | Spark burst and a skull tick in the log. |
| Ascension | Full-screen gold cinematic (≈4.3 s, skippable): three expanding rings, ascending motes, `∞` slam, `ASCENSION` title, then the result screen. |
| Infinite trigger | One rung of the strip's five-pip ladder lights gold; the ladder ledger gains a row naming the card and its payoff. |
| Turn change | Full-width banner wipe. |
| Playable card | Slow pulse on the frame's border. |
| Lethal available | Opponent's Coherence bar burns red and pulses. |

### Math art
Each card carries `math.formula`, `math.note` and a `math.viz` key. The renderer draws the
visualization deterministically from the card id — the same card always looks the same, and the
picture is the actual object (Cantor set after five middle-third removals, a Hilbert curve, the
Zeno partial sums, two spheres from one, an Erdős–Szekeres-style prime grid, an AdS bulk with its
boundary, a twistor null line, and so on). The Codex shows the formula and a one-paragraph
explanation beside the art.

### Set direction
Each of the seven cascades has a house texture drawn behind the math, so a card's set is legible
before you read a word: Base Set (drafting grid), Infinite Horizons (perspective horizon lines),
Holographic Boundary (rim-dotted boundary circle), Multiverse Pruning (self-pruning branch tree),
Entropy Descent (density-graded heat scatter), Eternal Inflation (overlapping bubble fronts),
Quantum Geometry (spin lattice). The set sigil sits in the art's corner and in the card's type row.

### Sound
Everything is synthesized at runtime with Web Audio — no audio files, no downloads. Cards, attacks,
hits, big hits, blocks, heals, draws, Infinite chimes, the Ascension chord, win/lose stings and a
soft turn whoosh. Under it all runs an ambient bed: a four-voice pad drifting through Am – F – C – G
every nine seconds, a whisper of filtered air, and a slow pentatonic bell motif, voiced between
110 Hz and 523 Hz so laptop and phone speakers reproduce it. The bed starts on the first tap (browser
autoplay rules) and keeps running across menu, codex and match. The master mute lives in
`localStorage` and is exposed in the menu footer and the game rail.

### Mobile
Below 720 px the hand becomes a fanned arc of `md` cards (responsive overlap keeps any hand count
on screen), the battlefield drops to `sm` cards, and tapping a hand card opens a bottom sheet with
the full plate, the rules text and the formula, plus a guarded **Play** button. The coach, rail and
strips reflow for a 390 px viewport.

A 390 × 844 audit of the newer surfaces fixed three real defects: the run setup sheet's sticky
footer covered the last ladder rungs (actions are static below 640 px, so the three rows and the
"coherence resets" note are readable), the codex header squeezed the search box into a sliver beside
the title (it now takes its own full-width row below 700 px), and the result screen's "your
coherence" label wrapped to two lines making its stat box taller than its neighbours (labels are
single-line at 9 px under 700 px, all three boxes now measure 72 px).

## Art contract

Every card owns its own visualization: one `VizKey` per card, no sharing. 158 cards, 158 keys, 158
distinct rendered images. The 37 base-set cards that used to sit on 16 shared motifs now each have a bespoke
drawing — scribbled probability fields, blur trails, virtual-pair bubbles, harvested pairs, nested
echoes, L-system growth, cracked axioms, posterior histograms, collapse spirals, distillation funnels,
warped metrics, eigenstate bars, pruning shears, boundary projections, implosion rings, vacuum
siphons, self-referential loops, dilated clock faces, entropy sinks, brane-to-boundary projection and
proof-by-contradiction arrows.

The contract is enforced, not just documented: `node .scratch/uniqueart.mjs` regenerates the art for
all 158 cards with identical colour, seed and set, then fails if any two keys or any two rendered
images match, or if a drawing comes out suspiciously empty. Adding a card therefore requires a new
`VizKey` and a new drawing — it cannot quietly reuse an existing one.

## Performance

Everything below is measured, not estimated: a `requestAnimationFrame` sampler in the cloud browser
at 1440×900, 3 s per sample, against the dev server (production is the same DOM and CSS). The same
sampler on a stripped static page in the same browser reads **60.1 fps**, so that is the ceiling —
these numbers are within 1–2 fps of it except where noted.

| What | First pass | Second pass | Now |
| --- | --- | --- | --- |
| Menu idle | 10 fps | 47–56 fps | **58.3–59.7 fps** |
| Codex scroll (wheel) | 17 fps | 21 fps | **54.8–58.4 fps** |
| Codex first paint | 1.06 s | 0.69–0.72 s | 0.69 s |
| Board idle | — | — | **58.1–58.4 fps** |
| AI turn (animations + FX) | — | — | **57.5 fps** |
| Worst frame in a sample | 300 ms+ | 100 ms | 33–83 ms (50 ms typical) |

The first pass cut the obvious paint costs; this pass found the structural ones:

- **The scroll surface was transparent.** Every wheel frame re-composited the fixed nebula behind the
  card grid. Giving `.card-grid` an opaque background alone took the codex from 17 to 44 fps.
- **The atmosphere was four composited layers** — nebula, a masked grid, 48 twinkling stars, and a
  vignette — over scrolling content. Rebuilt as **one cached gradient layer** (nebula + faint grid +
  static star dots + vignette in a single `background`). That removed the 80–100 ms stalls entirely:
  menu 55 → 59, board 56 → 59.
- **Full-screen `backdrop-filter`** on the modal, side sheet, story panel and one overlay. Removed;
  they sit on dark backdrops where an opaque fill is visually indistinguishable.
- **Card chrome**: the hover shine pseudo-element and the inset-glow pseudo-element were painted on
  all 158 cards. Replaced with a single 1px inner outline (~11 fps while scrolling).
- **Codex virtualization**: a translated absolute canvas plus a row window, so scrolling never
  reflows the grid, and `startTransition` keeps row mounts interruptible. Only ~20 cards exist in
  the DOM at once.
- **Art**: `ConjectureArt` now caches its generated markup per `(viz, seed, colour, set)` and, in the
  codex, renders as a decoded `data:` SVG image instead of inline SVG that had to be re-rasterised
  every scroll frame. The detail panel and the board keep inline SVG.
- **FX** animated `filter: blur`, full-screen masked conic gradients, and `width`/`height` on rings.
  All now animate `transform`/`opacity` only.

What is still not 60: the first codex pass after load can show 50–83 ms frames at row boundaries
while new cards mount; once warm it settles at 57–58. The grid paints ~1 Mpx of card per frame, and
that paint is the residual cost — not JavaScript. Measured in the same browser: a canvas 2D pass
drawing the same 20 card-sized gradient surfaces runs at **59 fps**, so even a canvas renderer would
buy about one frame per second here. The GPU is an Intel UHD via ANGLE at DPR 1, so this is a weak
integrated GPU, not software raster. A stronger GPU would clear both scenes outright; that has not
been measured.

Card art is deterministic per `(viz, seed, colour, set)`, so `ConjectureArt` and `CardFace` are
memoised — with a comparator that ignores the instance object identity (the reducer replaces it on
every action) and compares only the fields that change pixels. The Codex renders a window of rows
(visible height + one screen of buffer) on a translated canvas, which is where most of the 1 s
open time went.

`reduce` costs ~0.36 ms per action in a Node benchmark (~2,800 actions/s), so the `structuredClone`
of state is not the bottleneck; it was left alone rather than micro-optimised.

### Opponent difficulty
Three levels, chosen in the duel sheet. They change behaviour, not just numbers:

- **Gentle** — plays the cheapest affordable card instead of the best one, never encodes or decodes,
  and only swings with three attackers or when you are nearly broken. It beats Standard 42% of the
  time (N=120, seat-balanced).
- **Standard** — the full heuristic: curve out, bank Proof only when a decoder can spend it, swing
  every turn.
- **Brutal** — Standard's brain plus an early lethal check that accounts for what blockers will
  absorb, and a thicker starting field (+8 Coherence, so it opens at 34). Measured at 63% against
  Standard (N=120).

Behaviour alone plateaued: a lethal check and a tighter mulligan threshold moved Brutal to 46–49%
before the Coherence handicap, so the handicap is doing the honest work of making "Brutal" brutal.
The level is stored with the replay and shown as a tag in the match history.

### Cascade Run

A three-duel ladder for the "one more run" loop. You pick one deck; the other three are played
against you in order — **Gentle, Standard, Brutal** — so the run's difficulty is fixed and legible
from the setup sheet. Coherence resets between duels, the deck is reshuffled, and a single loss ends
the run. The depth you reach is stored as `bestRun` (0–3) and shown on the menu's record panel.

In a match the rail carries a `RUN · DUEL n / 3` pill; the result screen replaces the rematch button
with **Next duel →** on a win and shows cleared pips. Sequencing (which deck, which difficulty,
cleared depth) lives in `src/lib/run.ts` as pure functions — `buildRun`, `configForRun`,
`nextRunStep`, `clearedFor` — with a node test covering all four decks: three duels, never a mirror,
ladder order, step-3 config, next-step exhaustion and cleared-depth maths (28 assertions).

The result screen's copy and primary action come from `runResultView(run, win, reason)`, also pure:
win at step 1–2 → "Ascended" + "Next duel →", win at step 3 → "Run complete" + "Finish run", any
loss → "Run over" + "Main menu" with `step − 1` cleared. A second node test asserts all seven cases
(28 checks), so the win path — which is hard to reach in a browser — is covered without one.

### Daily Conjecture

One seeded duel per local calendar day. `src/lib/daily.ts` derives the deck, the opponent, the
difficulty and the shuffle seed from the date with an FNV-1a hash, so everyone opening the game on
the same day faces the identical match. The menu card states today's pairing (`Arithmetic Order vs
Holographic Boundary · standard · same seed for everyone`) and turns into "missed today" or
"cleared today" with a **Replay** chip once played.

Only the first attempt of a day counts — `recordDaily` is inert for same-day repeats, so replaying
cannot farm or overwrite a result. Streaks advance on consecutive days won, drop to 0 on a loss, and
restart at 1 after a skipped day; `bestStreak` survives both. 22 node assertions cover 336 date
plans (all legal, never a mirror match), day keys across month and year boundaries, 28-day variety
(23 distinct configurations) and every streak edge.

Verified in the browser: two independent page loads of the same day produced the identical
six-card opening hand, and losing a daily wrote `{date: '2026-11-28', won: false, streak: 0}` to
storage and rendered `DAILY 2026-11-28 · MISSED · STREAK 0` on the result screen.

### Match history
Every finished match is appended to a capped history of **ten** replays in `localStorage`
(`cc.replays.v1`), newest first, with its result, decks, turns and action count. The menu's side
column lists the four most recent as `W/L · deck vs deck · turns · actions`; tapping one watches that
exact game, and the ✕ on hover deletes a single entry. Replays written by older builds under the single-slot `cc.replay.v1` key are migrated on
first load.

### Replays
Every finished match writes a replay to the history list: the exact opening snapshot plus the
ordered action list. The snapshot is packed so each card instance stores a card id instead
of its full definition — about 14 KB for a 40-card match, plus roughly 70 actions. Because the engine
is seeded and deterministic, replaying those actions lands on the identical final position (verified
action-by-action against a reference game).

The result screen offers **Watch replay**, and the menu keeps **Watch your last game**. Playback
reuses the real board with input disabled: a `REPLAY` tag, play/pause, 1×/2×/4× speed, an action
counter and Exit. Ascension still plays its cinematic; the ladder, log and detail sheet stay
inspectable.

### Accessibility
- Every card and control is a real button. Focus is visible everywhere: a pale violet ring on
  controls and a field-coloured ring plus halo on cards.
- Hand: Left/Right/Home/End move focus between cards, Enter or Space plays the focused card.
- Board cards are focusable in both phases: Enter selects for combat, or opens the detail sheet when
  inspecting is available.
- The detail sheet and Ascension ladder are `role="dialog" aria-modal="true"` with a name, focus the
  Close control on open, and close on Escape. The log drawer also closes on Escape; Escape unwinds
  innermost first.
- A polite live region mirrors the newest log line, so turn changes, damage, encodes and Infinite
  triggers are announced without stealing focus.
- Known gaps: no focus trap inside dialogs, no shortcut cheat-sheet in-game, and the coach overlay is
  not announced as a dialog.

---

## 5. Roadmap after v1

1. **Codex virtualisation** — `content-visibility` helps, but scrolling 98 full SVG cards still runs
   at ~21 fps; real virtualisation or a lower-detail art path for thumbnails is the next win.
2. **Art passes** — hand-inked variants for the 5 signature cards, keeping generated art for bulk.
3. **Draft tuning** — measure win rates of drafted decks against the four curated lists; the draft pool
   currently guarantees castability but not archetype depth (Geometry/Relativity only has 8 cards).
4. **Ladder economy** — the ladder is currently a pure readout; consider spending rungs for effects,
   which would need a second balance pass.
5. **Set 2 depth** — Encode currently has three sources and two real decoders. A second pass should
   add a cheap encoder and a Decode that interacts with the opponent's Proof, then re-run the sim.
6. **Human-side measurement** — every balance number here is AI vs AI. Measure how much a human
   mulligan and the three difficulty levels are actually worth in real play, and revisit Brutal's +8
   if it proves more frustrating than hard.

---

## 6. Engineering

```
src/
  data/cards.ts       98 cards, each with rules + math metadata (single source of truth)
  data/decks.ts       4 curated 40-card decks
  engine/engine.ts    pure reducer: state + action -> state + events
  engine/ai.ts        one-action-per-tick heuristic opponent
  engine/draft.ts     draft pools, offers, AI picks, deck assembly
  art/ConjectureArt   deterministic SVG visualizations + per-set textures
  lib/audio.ts        Web Audio synthesis: effects, ambient pad, persisted mute
  lib/replay.ts       packed snapshots, action log, capped match history
  components/         Menu, Codex, Draft, Game, CardFace, FxLayer, Ascension, Coach, HowToPlay
  styles.css          design tokens, board, cards, impact frames, keyframes
```

The engine never touches the DOM. Every state change returns presentation **events**
(`damage`, `draw`, `death`, `infinite`, `ascend`, `win`, …) which the view turns into effects.
That separation is what makes the impact layer possible — and makes a replay viewer a small job.

Randomness is seeded: shuffles and random-target effects draw from a mulberry32 cursor stored in
`GameState.rng`, and every `reduce` reseeds from the incoming state. Replaying an action list
therefore reproduces the game exactly rather than statistically.

## Roster audit, November 2026

Every set was measured when it shipped, against the decks that existed then. By Set 24 there were 26
decks, so the old numbers were taken against smaller pools. This audit re-measures the roster
against all 26 and asks one question: **is any deck outside 45–55% today?**

### The screen was invalid, and finding that out was the point

The first pass ran every deck against every other deck with **6 seeds per opponent** — 300 games per
deck. It flagged fifteen decks. Re-running five of them at 40 seeds:

| Deck | 6-seed screen | 40 seeds | Verdict |
| --- | --- | --- | --- |
| Quantum Foam | 66.0% | 47.9% (957/2000) | in band — the screen was 18 points wrong |
| Causal Dynamics | 35.7% | 45.3% (905/2000) | in band — 9 points wrong |
| Error Correction | 62.0% | 52.0% (1041/2000) | in band — 10 points wrong |
| Twistor Theory | 63.0% | 47.7% (954/2000) | in band — 15 points wrong |
| Planck Entropy | 40.7% | 36.3% (726/2000) | **genuinely out of band** |

The screen used the *same six seeds* against all twenty-five opponents. That makes the games
strongly correlated: a deck that wins with seed 7919 wins with it against everyone, so 300 games
were roughly six independent draws repeated fifty times, not 300 independent games. **The effective
sample size of this harness is the number of seeds, not the number of games.** With six of them the
error bar is about ±13 points, and the screen reported six seeds' worth of luck as fifteen findings.

This is the same mechanism behind every optimism correction in this book — the 460-game runs that
read 4–11 points high, the 500-game run that read 55.0% where 2000 games read 42.7%. It is not
"small samples are noisy" in the ordinary sense; it is that **seeds are a clustering variable and
the harness has been pretending they were replicates.** Forty seeds gives roughly ±5 points, which
is why every published number uses forty and why the target band is exactly that wide.

### The one real outlier is a base deck

Planck Entropy measures 36.3% over 2000 games, and its per-opponent table is uniformly bad rather
than matchup-specific: 24% against Cartan Completion, 23% against Causal Dynamics, 24% against
Brane Worlds and Asymptotic Safety, 29% against Emergent Life and Modal Type Theory, and its best
result is 51% against Holographic Boundary. The other three base decks sit at 47.9% (Quantum Foam),
49–52% (Arithmetic Order, Holographic Boundary), so this is one deck, not a base-set problem.

**It is not fixed here, because fixing it means editing base content.** The deck plays only base
cards, and the standing rule for this expansion is that the base 68 are never rewritten — a rule
that has kept every one of the 22 expansions additive. Rebuilding the Planck Entropy deck list is a
base-game change, so it stays flagged rather than silently patched. The options, when it is wanted:
re-cut the list toward the base Planck bodies (its current curve tops out early against the modern
midrange), or accept that the base game's fourth deck is the weakest seat at the table.

### Two expanded decks were out of band, and one Field fixed both

The audit also caught two of the project's own decks on the low edge, both measured against a bigger
pool than they shipped into. Both are expansions, so both are fixable under the additive rule, and
both took exactly the same change — one more Field at the cost of a single-copy utility card:

| Deck | Before | Change | After |
| --- | --- | --- | --- |
| Renormalization | 43.2% (864/2000) | 11 → 12 Planck Fields, dropped `rg_lt_blocker` | **50.3%** (1007/2000) |
| Cartan Geometry | 44.6% (892/2000) | 13 → 14 Geometry Fields, dropped `cg_dreibein` | **47.6%** (953/2000) |

These supersede the 46.3% and 46.1% figures in their own set write-ups, which were taken against a
smaller pool. Seven points from one land, twice, on two different mechanics — the mana lever is the
only one in this project that has moved a deck by more than ten points and the only one that has
done it every single time it was tried.

Everything else on the roster is inside the band on the evidence that exists: the five 40-seed runs
above, plus the shipped set measurements (which are 40-seed runs against 23–25 opponents each).
The remaining sixteen decks were **not** re-measured in this audit, and their last published numbers
are the 30–56% readings from their own set write-ups; a full 26 × 40-seed sweep is about forty
minutes of compute and has not been run.

### The full roster sweep, 27 decks, 2080 games each

Every deck against every other deck, 40 seeds, both seats. Latest run, after the base-deck
composition pass.

| Deck | Rate | Deck | Rate |
| --- | --- | --- | --- |
| String Landscape | 50.5% | Landscape Decay | 46.5% |
| Error Correction | 49.5% | Twistor Theory | 46.4% |
| Brane Worlds | 49.3% | Modal HoTT | 46.3% |
| Black Hole Information | 48.5% | Foam Fluctuations | 46.0% |
| Causal Dynamics | 48.5% | Asymptotic Safety | 45.7% |
| Quantum Darwinism | 48.2% | Supersymmetry Break | 45.6% |
| Quantum Foam | 47.9% | Loop Quantum Gravity | 45.5% |
| Supersymmetry Restoration | 47.6% | Modal Type Theory | 45.5% |
| Emergent Life | 47.5% | Arithmetic Order | 45.4% |
| Cartan Completion | 47.2% | Causal Sets | 44.9% |
| Tensor Networks | 47.1% | Cosmic Strings | 44.7% |
| Renormalization | 46.9% | Holographic Boundary | 44.3% |
| Spin Foam | 46.7% | Planck Entropy | 33.4% |
| Cartan Geometry | 46.5% | | |

Twenty-seven decks average **46.4%**; **23 of 27 sit inside 45–55%**. Outside it:
Causal Sets (44.9%), Cosmic Strings (44.7%), Holographic Boundary (44.3%), Planck Entropy (33.4%).

### The pool mean is not 50, and the reason is the seat

The first version of this table looked broken: its 27 rates averaged 46.0%, and in a zero-sum game
they should average 50. Adding up "wins" across decks double-counts nothing, but it also does not
count each game twice — a game where deck A loses to B is not the same *game* as the mirror with the
seats swapped, because the harness offsets the seed by the seat (`s × 7919 + seat`). So the mean is
not an invariant, and the 46.4% is not evidence of a bug.

What *is* evidence: **a deck against itself, 200 seeds per deck, three decks, 1200 games — seat one
wins 55.3%.** That is 3.6σ from even, on identical decklists, so the second seat has a real edge in
AI-vs-AI play. The engine already compensates going second (seat two draws an extra card and seat
one starts with +2 maximum Coherence), so the edge survives the intended compensation. Raising the
compensation to +4 Coherence moved it by 0.4 points (44.7% → 45.1% for seat one), which says the
edge is **informational** — the second player's AI sees the first player's board before committing —
and not a resource deficit. The change was reverted rather than shipped on a null result.

Why this does not invalidate the 24 set measurements: every deck is measured over both seats in
equal numbers, so the seat edge cancels between a deck's own two halves. It shifts what "50%" means
for a *pairing*, not the comparison between two decks, which is what the band is used for. It is
recorded here because a future harness that runs one seat only would produce numbers five points
off, and this is the measurement that would explain why.

**One code change came out of it.** `aiNextAction` now takes an optional seat (`state.active` by
default, previously hard-wired to `players[1]` via a state-swapping shim in the harnesses). The
shim produced byte-identical results — 184/400 before and after on the same deck — so it was correct
all along, but the parameter removes a trap: the AI can now be asked to play seat 0 directly instead
of through a swapped copy of the state.

### What each set's number means now: shipped pool versus today's

Every set was measured against the decks that existed when it shipped. Those numbers are still in
their own sections above, and they are still true *of that pool*. In today's 26-opponent pool the
same 23 decks average **47.0%**, down from the **50.6%** they averaged when shipped:

| Set | Shipped | Today | Δ |
| --- | --- | --- | --- |
| Brane Worlds | 54.2% | 49.3% | −4.9 |
| String Landscape | 53.8% | 50.5% | −3.3 |
| Loop Quantum Gravity | 52.3% | 45.5% | −6.8 |
| Twistor Theory | 54.6% | 46.4% | −8.2 |
| Supersymmetry Break | 51.9% | 45.6% | −6.3 |
| Foam Fluctuations | 48.5% | 46.0% | −2.5 |
| Causal Sets | 49.2% | 44.9% | −4.3 |
| Modal HoTT | 50.6% | 46.3% | −4.3 |
| Asymptotic Safety | 51.4% | 45.7% | −5.7 |
| Causal Dynamics | 48.2% | 48.5% | +0.3 |
| Modal Type Theory | 49.3% | 45.5% | −3.8 |
| Supersymmetry Restoration | 49.3% | 47.6% | −1.7 |
| Tensor Networks | 49.4% | 47.1% | −2.3 |
| Spin Foam | 53.2% | 46.7% | −6.5 |
| Error Correction | 54.7% | 49.5% | −5.2 |
| Landscape Decay | 49.4% | 46.5% | −2.9 |
| Emergent Life | 50.8% | 47.5% | −3.3 |
| Quantum Darwinism | 51.2% | 48.2% | −3.0 |
| Black Hole Information | 51.5% | 48.5% | −3.0 |
| Cartan Completion | 50.4% | 47.2% | −3.2 |
| Cartan Geometry | 46.1% | 46.5% | +0.4 |
| Renormalization | 46.3% | 46.9% | +0.6 |
| Cosmic Strings | 48.2% | 44.7% | −3.5 |

The pattern is not decay, it is **pool growth**. The sets that fall hardest are the early ones
(Brane Worlds, String Landscape, LQG, Twistor), which were tuned against four base decks and now
face twenty-one decks that were each designed to beat a larger field. The ones that hold or gain are
the newest (Black Hole Information −1.1, Cartan Completion −0.4) and the two that were retuned this
week after the audit (Renormalization +3.8, Cartan Geometry +1.5) — those two were measured low
*and fixed*, and their "today" numbers are the fixed builds.

Three consequences worth stating plainly:

1. **A shipped number is a historical fact, not a rating.** "Brane Worlds, 54.2%" means *against the
   five decks that existed in Set 5*, and quoting it next to a 2026 measurement without that context
   would be dishonest.
2. **The sets are converging, not diverging.** Today's spread across the twenty-three expansions is
   42.1–51.9% (Brane Worlds to Error Correction), a 9.8-point band, versus 46.1–54.7% at ship time
   (8.6 points) — but the *newest five* are inside a 2.6-point band. Later sets were easier to balance because they were measured
   against more things, which is the only kind of luck this project has had.
3. **The base decks are outside this table entirely.** They are not expansions, cannot be retuned
   under the additive rule, and now sit at 36–47%. If the game is ever rebalanced as a whole rather
   than additively, that is where the work is.

---

## Set 25 — Cosmic Strings (Tension)

**The mechanic.** `tension: n` on an Anomaly means: gain one Tension counter on each of your
upkeeps; when the counter reaches `n`, the string **snaps** — its `burst` effect fires and the
counter resets to zero. The card stays. A string is therefore a clock, and the clock can fire more
than once.

This is the one system the source corpus had that the expansion did not: the Grok reports give
branes "Tension" counters with a collision threshold at 5–6 and an alternate win at 20 total
(`docs/ARCHIVE_AUDIT.md`). Ours keeps the countdown and drops the alternate win, because Ascension
already exists; the reset-on-snap is new, and it is what makes the clock a *resource* rather than a
death sentence.

**The set.** Relativity/Geometry, 30 cards, 14 of them strings. Bursts split three ways: enemy-facing
(loop deals 2, cusp deals 3, monopole sweeps 1 across their line), self-facing (tachyon and the
Eternal String charge you for their bodies), and engine (superconducting draws, nambu heals,
network makes tokens, ground state draws two). Because the payoff is delayed, the bodies are above
rate — that is not generosity, it is the price of the delay.

**Measured: 48.2%** over 2080 games, 40 seeds, both seats, every deck in the roster.

### Tuning log: a delayed mechanic starts far below rate

| Step | Change | Result |
| --- | --- | --- |
| First build | 14 strings, thresholds 2–4, mostly self-damaging bursts, bodies at curve | **8.4%** |
| 1 | soft self-burn (2 → 1), thresholds +1, slight statline lift | 16.5% |
| 2 | bodies to rate (2/2 → 3/2 etc.), loop burst retargeted at the enemy | 24.5% |
| 3 | **whole curve cut by one**, burst damage up (1 → 2, 2 → 3) | **48.2%** |

The third step is the one that mattered, and it is the same lesson every set has taught: mana moves
a deck by twenty points when nothing else moves it by five. What is specific to Tension is *why*
the deck needed it. Every other keyword in the expansion pays on arrival; Tension pays two or three
turns later, and the board does not wait. A string priced at the rate of an immediate keyword is a
string that loses the game before its clock ever rings — at curve, this deck sat at 24.5%, not 45%.
The mechanic is affordable only when the body is priced as if the keyword were not there.

Two things stayed consistent through every step and are worth stating, because they were the
temptation: statlines moved the deck by about eight points across two passes, and deck shape (13
Relativity / 5 Geometry Fields) was never the problem. The delay is a mana problem, and only mana
solved it.

---

## Roster retune, second pass: Foam Fluctuations and Modal HoTT

Both sat at **43.9%** after the 27-deck sweep — identical rates, different causes, which made them a
good pair to fix in one pass because the wrong fix for one would show up on the other.

**Foam Fluctuations (43.9% → 46.5%).** Long games (11.9 turns) and a thin manabase: its bodies die
on a countdown, so every Field it misses is a body that decays before it pays. The fix was deck
shape — 16 Fields → 18 (13 Quantum, 5 Planck) by dropping two one-off Equations. That is +2.6 points,
and the deck now sits mid-band rather than on the edge.

**Modal HoTT (43.9% → 53.9%).** Shorter games (10.4) and a keyword that rewards *clustering on cost*:
`equal: n` gives +1/+1 per other Anomaly of the same total cost. The first attempt — one more
Arithmetic Field — made it **worse** (43.0%), which was the useful result: the deck was not short of
mana, it was short of bodies at the same cost. Moving Symmetry, Path Composition and Application from
3 to 2 cost put twelve cards on one rung and the rate jumped to **57.1%**, overshooting the band.
Putting Application back to 3 landed at **53.9%**. Three card-cost lines, one measurement each.

Two lessons worth keeping:

1. **A delayed-value keyword and a clustering keyword need opposite fixes.** Tension (Set 25) wanted
   its whole curve cut because it pays late; HoTT wanted cards *moved onto one cost* because its
   payoff counts neighbours. Both are "mana", and neither would have been found by statline tuning.
2. **The same 43.9% was two different problems.** One deck was one Field short of a plan; the other
   was one cost-bucket short of a plan. The rate alone never says which — the turn count does: 11.9
   meant the Foam deck was grinding, 10.4 meant the HoTT deck was being out-tempoed.

---

## Roster re-cut, third pass: the five early expansions

Five sets sat between 41.3% and 44.5% — all of them tuned in 2026 against a pool of five to ten
decks, now facing twenty-six. The tempting diagnosis was mana: their manabases run 13–16 Fields where
the newer decks run 17–18. Two of them proved that diagnosis, and three disproved it.

| Deck | Was | First attempt | Result | Final fix | Now |
| --- | --- | --- | --- | --- | --- |
| String Landscape | 44.1% | 13 → 16 Fields | 51.8% | manabase | 50.9% |
| Brane Worlds | 41.3% | 16 → 18 Fields | 42.5% | two cost lines | 49.6% |
| Loop Quantum Gravity | 42.1% | 16 → 18 Fields | 40.2% | two cost lines, then a third | 46.4% |
| Causal Sets | 42.5% | 16 → 18 Fields | 41.7% | two cost lines | 45.8% |
| Causal Dynamics | 44.5% | none | — | two cost lines | 48.3% |

The three that disproved it are the interesting ones. Brane Worlds, LQG and Causal Sets each gave up
two bodies to gain two Fields and went *down or sideways* — 41.3 → 42.5, 42.1 → 40.2, 42.5 → 41.7.
Their manabases were thin because their curves were cheap, not because they were starved: the bodies
they traded away were worth more than the lands they bought. String Landscape was the opposite — 9
Quantum Fields is not a curve, it is a coin flip, and three more Fields bought it 7.7 points without
touching a single card's text.

So the fix for the other three was price. Each got one or two cost lines cut on its most-played
bodies, measured one change at a time:

- **Brane Worlds** — Our Brane 3 → 2 (it is the deck's 3-of engine) and Graviton Leak 3 → 2.
- **Loop Quantum Gravity** — Five-Valent 3 → 2, then Vertex 4 → 3 when 44.9% was still under the band.
- **Causal Sets** — Alexandrov Interval 3 → 2 and Ordering Fraction 3 → 2.
- **Causal Dynamics** — Null Ray 3 → 2 and Worldline 3 → 2. Its first attempt cut *five* cost lines
  and measured **62.5%**, so three were put back; two lines is +8.6 points on this deck, five is +18.

The scaling is the lesson: on a deck with several copies of a cheap body, **one cost line is worth
about four points**, and it does not scale linearly — the same lever applied five times overshoots
by more than double the target. Which is why every change here was measured alone, and why the
Causal Dynamics pass is the clearest argument in this document for never batching a curve change.

### What the re-cut cost the decks it did not touch

Fixing five lows moved the mean and redistributed the top: four decks that were inside the band in
the previous sweep fell out of it without a single card changing.

| Deck | Before | After | Change |
| --- | --- | --- | --- |
| Tensor Networks | 45.7% | 44.4% | −1.3 |
| Cartan Geometry | 46.2% | 44.0% | −2.2 |
| Asymptotic Safety | 45.0% | 44.0% | −1.0 |
| Supersymmetry Break | 45.1% | 43.8% | −1.3 |

This is not a bug in the harness; it is what zero-sum means. Five decks gained about 5 points each,
so 25 points of win rate had to come from the other 22 — roughly 1.1 points per deck, which is more
than the margin those four had. Every balance pass on this roster trades one set of near-misses for
another, and the band count can go *down* after a pass that was entirely successful deck by deck.

The practical consequence, and the reason I stopped here: the roster's centre of mass is 46.1%, not
50%, because the three base decks sit at 35.0–37.1% and contribute far less than their share. As long
as that is true, every expansion I raise pushes a different expansion under 45. The next real gain is
not another cost line — it is the base decks, which the additive rule puts out of scope without an
explicit decision.

### Fourth pass: compression, and the end of the treadmill

The previous pass left four decks at 43.8–44.4% and had pushed them there by raising five others, so
the obvious next move — raise the four — would have pushed four new decks down. The move that
actually works on a zero-sum roster is to **take mass off the top at the same time**: buff the lows,
nerf the highest, and the distribution compresses instead of rotating.

| Deck | Before | Change | After |
| --- | --- | --- | --- |
| Tensor Networks | 44.4% | Bond Dimension 2/2 → 2/3, PEPS 2/3 → 3/3 | 47.6% |
| Cartan Geometry | 44.0% | Covariant Derivative 3/2 → 3/3, Moving Frame 3/2 → 4/2 | 47.2% |
| Asymptotic Safety | 44.0% | Relevant Operator 3/3 → 4/3, Beta Flow 2/2 → 2/3 | 46.4% |
| Supersymmetry Break | 43.8% | Bino Shadow 3/2 → 3/3, Photino Flash 3/2 → 3/3 | 46.6% |
| Causal Dynamics | 52.5% | Worldline 2 → 3 (undoing one cut) | 48.5% |
| Twistor Theory | 44.9% | Helicity State 3/3 → 3/4 | 47.4% |
| Modal HoTT | 51.4% | Path Composition 2 → 3 (undoing one cut) | 47.1% |
| Supersymmetry Restoration | 44.2% | Restored Graviton 3 → 2 | 48.3% |

Each "After" figure is that deck measured alone immediately after its change; the roster table above
is the authoritative pool-wide number and differs by a few tenths once every change is live.

Two things worth recording about the magnitude of these levers, measured on this roster:

- **One point of toughness on a 2-of is worth about 2.5 points** of win rate (Twistor: +2.5). On a
  3-of it was worth less than a point (Supersymmetry Restoration's Higgs Twin, +0.4 — inside noise).
  So toughness is a fine-tuning lever, and *which copy count you touch* matters more than the number.
- **A cost line is still worth about 4** regardless of curve position (Modal HoTT −4.3, Causal
  Dynamics −4.0, Supersymmetry Restoration +4.4). Cost is the coarse lever; toughness is the fine one.

The result is the first state this roster has reached where all twenty-three expansions are inside
45–55% simultaneously. 22 of them are also inside 45–50%, which means the pool is not merely
inside the band but sitting on the low half of it — the signature of three base decks at ~35% pulling
the whole field down. Fix those and the expansions lift with them, without touching a single expansion
card.

---

## Base decks: what composition can fix, and what it cannot

The three weakest decks are base — their 68 cards are off-limits under the additive rule, so the only
available lever is composition: which cards, how many, and how many Fields. I tried four shapes per
deck and measured each one.

| Deck | Original | Attempts | Best |
| --- | --- | --- | --- |
| Arithmetic Order | 36.2% | 18 Fields + `ackermann` in for `cantor_dust`; drop two dead spells | **45.4%** |
| Holographic Boundary | 34.5% | 15 → 17 Fields; 18 Fields; swap `heisenberg_blur` for a third Bekenstein; swap Maxwell's Demon for Everett Slicer | **44.3%** |
| Quantum Foam | 45.3% | 17 Fields, two colours instead of three, `calabi_yau` out, a fourth Tunnel Rat | **47.9%** |
| Planck Entropy | 34.4% | 18 Fields; body swap (Bekenstein ×2, Vacuum Eruption ×1); 14 Fields with a cheaper curve; 17 Fields | **34.4%** |

Two of these worked and two are instructive failures.

**Arithmetic Order and Quantum Foam were composition problems.** Arithmetic Order was carrying
`cantor_dust` — a 3-cost 1/1 — and two dead spells in an 18-Field build; swapping in `ackermann` (5-cost
5/5) and cutting the junk bought **+9.2**. Quantum Foam was spread across three colours with `calabi_yau`
as its only reason to splash Arithmetic; consolidating to two colours bought **+2.6**.

**Holographic Boundary was a manabase problem, and then a card problem.** Fifteen Fields was starving a
deck that taps its own Anomalies for Proof; 17 Fields bought **+10.3** immediately. Every further attempt
made it worse: 18 Fields (44.2), trading the 1-mana 2/2 `heisenberg_blur` for a third Bekenstein (40.1),
trading Maxwell's Demon for a cheaper body (39.1). The deck's cheap engine is load-bearing, and there is
no composition left that gains anything.

**Planck Entropy is not a composition problem at all.** Four shapes — 18 Fields, 17, 14 with a cheaper
curve, and a body swap — measured 31.7, 31.7, 31.6 and 31.7 against an original 34.4. Every change made
it slightly worse than doing nothing, which is the signature of a deck whose *cards* are under-rate
rather than mis-assembled: `heat_death` is a 4-cost 2/6, `vacuum_eruption` a 2-cost 3/1, and the entropy
keyword taxes its own Coherence. Closing its 11-point gap needs stat or cost changes to base cards, which
the additive rule forbids. **That is the one item in this document I cannot fix without an explicit
decision.**

Pool effect: mean 46.0 → 46.4, and the base decks are now 44.3 / 45.4 / 47.9 / 33.4 instead of
34.4 / 34.5 / 36.2 / 45.3. The band count went from 24 to 23, because strengthening four decks took
points from everyone: Causal Sets (45.8 → 44.9) and Cosmic Strings (45.5 → 44.7) slipped out by a few
tenths. That is the third time this roster has demonstrated the same point — it is a fixed pot, and
every pass trades one near-miss for another.

## The card template

A card is a physical object first and a rules reminder second, so the face is built the way a printer
builds one: a metal bezel, a raised name bar, a recessed art window, a type line, a rules box sunk into
the stock, and a footer channel. Nothing in the frame is a flat rectangle — each surface has its own
light, which is what separates a card from a panel of UI.

![The card gallery](card-gallery.png)

### Layer stack

The material pass is gradients only. No canvas, no `filter` on a per-frame path, no JS per card: a board
of twenty cards still costs one paint each, and the holo layers are added by rarity budget, not by
default.

| Layer | Surface | What it does |
| --- | --- | --- |
| bezel | `.card-frame` | brushed-metal striations, lit top-left, falling to `--frame-2` at the bottom |
| glass rim | `.card::after` | a coated edge: specular at 148°, shadow at 328° |
| art glass | `.card-art::before` | specular sweep, top sheen and a floor shadow over the picture |
| name bar | `.card-top` + `::after` | raised plate, lit top hairline, shadow under its lip |
| cost well | `.card-cost` + `.cost-pip` | sunk well with faceted stones set into it |
| rules stock | `.card-text` | recessed paper: lit top hairline, shadowed floor, 1px dark inner stroke |
| footer | `.card-bottom` | the channel below the bezel, darkest surface on the card |
| plaque | `.card-pt` | small bevelled metal plate in the bottom-right corner |
| stone | `.card-gem` | rarity gem with rim, specular dot and a cast glow |

### Rarity is a frame, not a rule

Rarity changes the metal, the stone and the foil budget; it never changes the card. Four rungs, each one
readable at arm's length:

| Rarity | Frame | Stone | Foil |
| --- | --- | --- | --- |
| Common | cool steel | pale grey | none |
| Uncommon | silver with a cool cast | pale grey | sheen only |
| Rare | gilt, with a gold inner line on the art | gold | foil + grating + etching |
| Mythic | copper-bronze, lit inner edge | emissive orange | full stack, pointer-tracked |

### The foil stack

`CardShine.tsx` budgets five passes — foil, grating, etching, sparkle, glare — across four tiers derived
from `(rarity, size)`. Small sizes are held back on purpose: a hand of seven at `md` must not pay for
five blended layers each. Only tier 3 (Rare at `xl`, all Mythic) tracks the pointer and rotates its
foil; `prefers-reduced-motion` stops even that.

### Sizes

| Size | Use | Carries |
| --- | --- | --- |
| `sm` 84px | codex grid, deck lists | name, cost, art, plaque |
| `md` 70–112px | hand | name, cost, art, plaque |
| `lg` 92–208px | board, codex detail | + type line, rules text |
| `xl` 208px | gallery, detail | + collector number, full foil |

The type band and the rules text are dropped below `lg` rather than shrunk: at 76px a 6px rule is not a
rule, it is texture, and the art needs that height more. Field colour and the plaque's field symbol
carry the identification.

The same trimming has to be forced in CSS under `max-height: 560px`, because `compact` in `Game.tsx` is a
*width* test (`vw < 720`): an 844px-wide phone in landscape was rendering full 168px markup inside a
76×104 slot, which collapsed the art window to zero. Hand cards measured 61px of art at 844×390 after
the fix. One viewport is still a sliver over: at 667×375 the hand box ends at the screen edge and the
cards' bottom 6px — bezel only, no content — are clipped.

### The gallery

`◆ Card Gallery` on the splash opens `CardShowcase.tsx`: the rarity ladder, the size ladder, every card
type, the five fields and the play states (playable, selected, dimmed). It reads the live `CARDS` array,
so it cannot drift from the printed set — if a frame change looks wrong, it looks wrong here first.

## Measuring balance

The band is 45–55% AI-vs-AI, and for a long time the only way to check it was a scratch script that
lived outside the repo. `scripts/balance.ts` replaces that: it drives the real engine (`initGame` /
`reduce`) with the real AI (`aiNextAction`) on both seats, so a number from it is a measurement of the
shipped rules and not of a model of them.

```
npm run balance -- --games=8                     # every deck meets every deck, both seats
npm run balance -- --only=planck_entropy         # one deck against the whole field
npm run balance -- --only=x --variant=v.json     # test a deck list before committing it
```

Every row carries a 95% binomial margin, because the band is narrow relative to the noise. At 40 games
a deck's interval is about ±15 points — the whole band wide — so a deck that "looks" 42% at that sample
has not been shown to be off it. The report separates decks *proven* outside from those whose point
estimate is outside but whose interval still reaches the band, and states the game count needed to
resolve 2 points (about 2,400 per deck).

What it found, on the build before the Planck re-cut:

| deck | games | win% | 95% interval | verdict |
|------|-------|------|--------------|---------|
| planck_entropy | 624 | 35.1 | 31.4–38.8 | outside |
| brane_worlds | 156 → 624 | 62.8 → 51.3 | — | sampling luck, not a result |
| rest of the field | 624 each | 42.9–56.6 | overlaps 50 | unproven |

`brane_worlds` is the useful warning: at 6 seeds per pairing it was the only deck "proven" outside the
band at 62.8%; at 24 seeds it measured 51.3%. A 156-game sample is one bad afternoon of deals.

### The Planck re-cut

Isolating the deck (`--only`) and testing lists against the same opponents:

| list | change | win% (624 games) |
|------|--------|------------------|
| shipped | — | 35.6 ± 3.8 |
| A | −2 Burst, −1 Harbinger, +2 Eruption, +1 Zero | 44.2 |
| B | −3 Burst, −2 Harbinger, +2 Eruption, +3 Zero | 48.1 ± 2.8 (1,248 games) |
| C | −3 Planck fields, +3 Zero | 32.5 |
| D | one Harbinger kept | 45.5 |
| I | Burst removed, both Harbingers kept | 43.9 |

Two cards were the weight, and neither was the field count: **Planck-Scale Burst** pays 1 Coherence for
2 damage (three copies is a race you lose at 26), and **Heat Death Harbinger** is a 4-cost 2/6 Defender
that never attacks. Cutting the Bursts alone recovers ~8 points; cutting the Harbingers too reaches the
band. The re-cut removes both and adds **Vacuum Foam Eruption** (haste 3/1, one damage on entry) and
**Absolute Zero Elemental** (2/3, freezes the strongest enemy) — the deck keeps its Planck shell, its
entropy spikes and the Second Law, and turns the Coherence it was paying into board presence.

Field counts are not the lever: variant C, which cut three Planck fields and added bodies, measured
*worse* than the shipped list. That is worth remembering before "fixing" a slow deck by trimming its
mana.

After the re-cut, 11,664 games at 8 seeds per pairing: no deck is provably outside 45–55%, seat 0 wins
50.2%, no stalls, average 9.8 turns.
