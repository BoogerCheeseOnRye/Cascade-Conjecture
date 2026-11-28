# Grok report archive — index

**Location:** `docs/reports/` (33 PDFs, ~60 MB)
**Nature:** image-only exports of Grok design conversations. They have no text layer — every page is a
screenshot — so they are archived source material, not readable documentation.

## What they are

Each report is a **set-design document** for a *Conjecture Cascade* expansion. The repeating format is:

1. A flavour intro for the set (e.g. "Conjecture Cascade 24: Cartan Geometry rolling in like a moving
   frame on fire — 30 cards, text-only, Anomalies-first…").
2. A **core mechanic** with a counter that grants bonuses and a **failure threshold** that punishes
   over-use ("Alignment gives bonuses… parallel transport failure builds = connection singularity").
3. **14 Anomalies**, then the rest of a 30-card list, each with cost, P/T, ability and a flavour line.

The set numbers run into the 20s, and each report *claims* 30 cards — but the claim is a header, not
content. Read end to end, `grok_report (12)` names **15 of its 30 cards**; the other seven Anomalies
are one line ("Brane World Variants ×7") and four of its six Theorems are a section count with no
text. It also has **no rarity field at all**, so the corpus does not designate a Mythic for any set.
Measured detail and the full card-by-card comparison against our shipped Brane Worlds set:
[`ARCHIVE_AUDIT.md`](./ARCHIVE_AUDIT.md).

## Index (sampled; the archive is not fully transcribed)

| File | Pages | Subject |
| --- | --- | --- |
| `grok_report.pdf` | 5 | **Naming + field identity + first starter deck.** Renames the game away from "Paradox"/"MSPaint"; defines Fields as colourless-but-identified; Quantum Foam Starter at 60 cards. |
| `grok_report (1).pdf` | 6 | Base-set card text (Heisenberg, Entangled Echo, Schrödinger's Glitch, Pythagorean…). |
| `grok_report (2)–(9).pdf` | 4–5 ea. | Base set + early cascades (Infinite Horizons, Holographic Boundary, Foam Fluctuations, Emergent Life). |
| `grok_report (10)–(20).pdf` | 5 ea. | Mid cascades: Pruning, Entropy Descent, Eternal Inflation, Supersymmetry Break, String Landscape, Brane Worlds, Loop Quantum Gravity, Causal Sets, Asymptotic Safety, Twistor, Modal HoTT. |
| `grok_report (21)–(26).pdf` | 5–6 ea. | Later cascades (19–24), incl. **Conjecture Cascade 20: Modal Homotopy Type Theory** and **24: Cartan Geometry**. |
| `grok_report (27)–(30).pdf` | 2–3 ea. | Short set notes / card batches. |
| `grok_report (31).pdf` | 1 | **Signature mythic: Singularity Ignition**, plus a detailed art brief (black void, nested folding frames, floating `d²` glyphs, cracked obsidian border, Hawking sparks). |
| `grok_report (32).pdf` | 1 | Duplicate of (31) (identical size). |

## How this archive is used

- The **canon** extracted from it (naming, five field identities, win conditions, Backlash/Ascension,
  the Singularity Ignition art brief) is written up in [`DESIGN_BIBLE.md`](./DESIGN_BIBLE.md).
- The best cards from these sets were pulled into the shipped 68-card set (`src/data/cards.ts`), where
  **every ability is implemented**. The rest of the corpus is retained here as a design quarry for
  future sets — not as shipped content.
- The PDFs are excluded from the app bundle: nothing in `src/` references this folder.

## Recommended cleanup (not done, because it destroys source material)

If you want the repo small, the options in order of safety are:
1. Keep as-is (current state) — 60 MB, ignored by the build.
2. Re-encode each page as WebP at ~1200px (`pymupdf` + Pillow) — roughly 8–12 MB total.
3. Keep only the base-set reports, the setName indexes and the art brief; drop the duplicate (32).
