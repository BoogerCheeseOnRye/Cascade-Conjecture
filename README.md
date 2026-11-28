# Conjecture Cascade

A card game about mathematics that refuses to sit still. Two players cast Anomalies,
Equations, Theorems and Lab Techs, fight over Coherence, and race to Ascension — with
every card drawn from real mathematics, from Hilbert's hotel to loop quantum gravity.

Built with React + TypeScript + Vite. No backend, no accounts: a match runs entirely in
the browser, and saved runs, replays and the daily duel live in local storage.

## Run it

```bash
npm ci
npm run dev        # http://localhost:3000
npm run build      # production bundle in dist/
npm run typecheck  # tsc --noEmit
```

## Play it online

**https://boogercheeseonrye.github.io/Cascade-Conjecture/**

GitHub Pages serves the built game straight out of `docs/` on `main`, so the folder holds both
the design docs and the playable build (`docs/index.html` + `docs/assets/`). After changing the
game, republish with:

```bash
npm run build:pages   # rewrites docs/index.html and docs/assets, keeps the docs
```

Asset paths are relative, so the same build works at `/Cascade-Conjecture/` and at a custom
domain. Pages settings: *Deploy from a branch → `main` → `/docs`*.

## What is in here

```
src/data/cards.ts        base set (68 cards), hand-authored
src/data/expansions/     one module per set, 30 cards each, plus the shared schema
src/data/decks.ts        curated decks, including one per expansion set
src/engine/engine.ts     the reducer: turns, combat, and every set mechanic
src/engine/ai.ts         the opponent's decision policy
src/art/                  hand-drawn visuals plus parametric generative families
src/components/           menu, draft, run, codex, how-to-play and the match board
docs/                    design bible, expansion plan, report index
```

## Cards are data

Expansion cards are authored as compact rows (`src/data/expansions/set08.ts`) and compiled
by one builder into the engine's `CardDef`. Three rules are enforced rather than trusted:

- every card needs text, flavour, a formula and a mathematical note;
- no two cards may share a graphic — each names a generative family plus parameters taken
  from its own mathematics, and the uniqueness check renders every card to be sure;
- each set is exactly 30 cards, and its deck must be able to pay its own colour costs.

## Balance is measured, not asserted

Each expansion set ships with a deck and is measured over hundreds of AI-vs-AI games, both
seats, against every other deck. A set is finished when it lands between 45% and 55%. The
measurements, and the probes used to find out *why* a deck is off, are recorded per set in
[`docs/DESIGN_BIBLE.md`](docs/DESIGN_BIBLE.md).

## Docs

- [`docs/DESIGN_BIBLE.md`](docs/DESIGN_BIBLE.md) — the rules, the set mechanics, the measured numbers.
- [`docs/EXPANSION_PLAN.md`](docs/EXPANSION_PLAN.md) — the 24-set plan, architecture and phases.
- [`docs/REPORTS.md`](docs/REPORTS.md) — index of the source design corpus.
- [`docs/ARCHIVE_AUDIT.md`](docs/ARCHIVE_AUDIT.md) — what the corpus actually contains, measured.
- [`docs/POLISH_PLAN.md`](docs/POLISH_PLAN.md) — collection, monetisation and online-play plan.
