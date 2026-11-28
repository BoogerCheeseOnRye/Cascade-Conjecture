# Archive audit: what the source corpus actually contains

The 33 PDFs in `docs/reports/` are the only original material for this game. This note records
what they hold, measured on one set end to end, so nobody plans future content on a wrong assumption
about their density.

## Method

`docs/reports/` is 60 MB across 33 files. **Every file is image-only**: PyMuPDF returns zero
extractable characters for all 33, so `pdftotext`-style tooling sees nothing. Each page was rendered
at 2.1× (1286×1664) and read as an image. Reading one set end to end costs four to six page reads.

## What a report is: a sketch, not a card list

`grok_report (12).pdf` is *Conjecture Cascade 10: Brane Worlds* — five pages, and its own headings
give the real card count:

| Section | Header says | Actually written out |
| --- | --- | --- |
| Anomalies | "(14)" | **7 named cards**, then "8–14. **Brane World Variants ×7**" as a single line |
| Lab Tech | "(8)" | **4 named cards** |
| Theorems / Instant Equations | "(6)" | **2 named cards** |
| Axioms | "(2)" | **2 named cards** |

So the report names **15 of its 30 cards**. Seven are collapsed into one "variants ×7" line with a
shared stat range and a shared flavour joke; four theorems exist only as a section header. There is
also **no rarity field anywhere** in the document — no Common/Uncommon/Rare/Mythic, no Mythic
designation, no chase card. That is true of the format itself, not just this page.

The one exception in the whole archive is `grok_report (31).pdf`, a single page titled **Signature
mythic: Singularity Ignition**, which is already a base-set Mythic in `src/data/cards.ts` with its
art brief implemented.

## Brane Worlds: archive versus shipped

Our `set05.ts` has 30 cards, all named, all with implemented abilities:

| Archive names | Our nearest card | Same name? | Same mechanic? |
| --- | --- | --- | --- |
| D-Brane Stack Clinger | Brane Stack | no | no — ours absorbs, theirs warps and takes tension |
| Randall-Sundrum Warped Extra Dimension | Randall–Sundrum (Equation) | no | partly — same physics, different card type |
| Braneworld Collision Shredder | Ekpyrotic Collision | no | no |
| Open String Endpoint Ghost | Bulk Wanderer | no | no |
| Baby Brane Spawner | Brane Forge | no | no — spawns tokens in both, different triggers |
| Bulk Gravity Mediator | Graviton Leak | no | close |
| Interbrane Tension Cable | Tension Wave | no | no |
| Brane Tension Stabilizer | Tension Meter | no | no |
| Bulk Leak Valve | — | no | no |
| Randall-Sundrum Throat | — | no | no |
| Brane Collision Simulator | Brane Collider | no | close |
| Brane Warp Burst | Warp Lens | no | no |
| Gravity Leak Cascade | — | no | no |
| Brane World Axiom | Brane-World Scenario | no | close |
| Bulk Overrun | — | no | no |

**Name overlap across the whole set: zero.** Thematic overlap: high — both are built on the same
physics vocabulary, which is why the two sets read as cousins rather than copies.

## What the archive has that we do not

1. **Tension as a resource with a failure threshold.** Cards accumulate Tension per turn; at 5–6 the
   brane *collides* (damage to both, or exile). Our Brane set models branes as absorbers (`brane`
   flag) and has no accumulating risk. This is a genuinely different, and better, tension curve: it
   makes every permanent a countdown you can defuse.
2. **An alternate win condition.** *Bulk Overrun*: "If tension total ≥ 20: instant win." We have
   Ascension, but not a second win route per set.
3. **Flavour voice.** "Brane stack. Bulk poke. Reality ripple. You cry." Our cards are drier. This is
   the single cheapest thing to import and the one players notice most.
4. **A suggested 60-card hybrid deck per set** (base + prior sets + this one) — a deck-building
   template we have not used; our decks are 40 cards built by hand.

## What we have that the archive does not

- **All 30 cards per set, named and distinct** — the archive averages 15 named of 30.
- **Costs converted to the five-Field mana system** rather than the sketch's mixed shorthand.
- **Implemented abilities.** The archive's text is aspirational: "untargetable", "damage shared
  across branes" and "instant win" have no engine support in the sketch's own terms.
- **Measured balance.** Every set has a 2,000-game number; the archive has no play data at all.

## Conclusion and how to use the corpus

The corpus is a **naming and flavour quarry plus a mechanic idea bank**, exactly as
`docs/REPORTS.md` already claims — but the density is half what "~700 cards of source material"
suggests, because **roughly 15 cards per set are named, and half the sections are headers with a
count**. Transcribing the archive cannot fill a set; it can only rename or inspire one.

Practical use, in order of value:

1. **Adopt the flavour voice** for the 13 new Mythics and any future set intros (free, high impact).
2. **Import Tension** as the mechanic for a future set, with collision at a threshold — it is the one
   system in the archive we have no equivalent for, and it is fully expressible in the current engine
   (counters, upkeep triggers, a threshold check).
3. **Mine the 15 names per set** for future sets, so long as no ability is copied blind — every
   ability must be re-derived to fit the engine and then measured.
4. **Do not plan** on the archive supplying 30 cards per set. It does not, and its 30-card claim is a
   header, not content.

## Remaining work if you want the whole corpus read

32 reports at 4–6 pages each: about **150 page reads**, one set per pass. The output would be a
15-card name/flavour list per set — enough to rename future sets and seed mechanics, not enough to
ship a set without design and measurement.
